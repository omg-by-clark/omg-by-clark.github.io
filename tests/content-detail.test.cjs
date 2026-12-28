const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

async function loadDetail({ reads = 7, offline = false, readFailure, missing = false } = {}) {
    const nodes = new Map();
    const element = () => ({ innerText: '', innerHTML: '', style: {}, disabled: true,
        classList: { add() {}, remove() {}, toggle() {} } });
    const get = id => { if (!nodes.has(id)) nodes.set(id, element()); return nodes.get(id); };
    const calls = [];
    const context = vm.createContext({
        URLSearchParams, Date, URL,
        localStorage: { getItem: () => null },
        console: { warn() {}, error() {} },
        document: { getElementById: get, createElement: () => {
            const div = { textContent: '' };
            Object.defineProperty(div, 'innerHTML', { get: () => div.textContent });
            return div;
        } },
        window: { location: { search: '?id=400' }, addEventListener() {},
            omgRender: { renderPost: text => ({ html: `<p>${text}</p>` }) },
            omgVote: { getLocalVoteState: () => ({ hasLiked: false, hasDisliked: false }) } },
        isOfflineTestMode: () => offline,
        getLevelInfo: () => ({ class: 'level-1', name: 'Level 1' }),
        getModeratorBadgeHTML: () => '',
        fetchPublicUserProfileWithRpc: async () => ({ data: { points: 0 } }),
        fetchPublicUserProfilesWithRpc: async () => ({ data: [] }),
        _supabase: {
            from: table => ({ select() { return this; }, eq() { return this; },
                single: async () => missing ? { error: new Error('Not found') } : { data: {
                    id: 400, nickname: 'Author', title: 'New post', content: 'New post body',
                    reads, keywords: [], likes: 0, dislike: 0, created_at: new Date().toISOString()
                } }, order: async () => ({ data: [] }) }),
            rpc: async (name, args) => {
                calls.push({ name, args });
                if (readFailure === 'network') throw new Error('Network failure');
                return { error: readFailure === 'permission' ? { message: 'Denied' } : null };
            },
            storage: { from: () => ({ download: async () => ({ data: null }) }) }
        }
    });
    const source = fs.readFileSync('content.js', 'utf8').replace(/loadPostDetails\(\);\s*$/, 'globalThis.detailLoad = loadPostDetails();');
    vm.runInContext(source, context);
    await context.detailLoad;
    await new Promise(resolve => setImmediate(resolve));
    return { get, calls };
}

test('new post detail renders body, metadata and enables voting after recording a read', async () => {
    const { get, calls } = await loadDetail();
    assert.equal(get('t').innerText, 'New post');
    assert.equal(get('post-content-text').innerHTML, '<p>New post body</p>');
    assert.equal(get('post-content-text').innerText, '');
    assert.match(get('info').innerHTML, /8$/);
    assert.equal(get('btn-like').disabled, false);
    assert.equal(get('btn-dislike').disabled, false);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].name, 'omg_record_read');
    assert.equal(calls[0].args.p_post_id, '400');
});

for (const readFailure of ['permission', 'network']) {
    test(`read counter ${readFailure} failure does not replace a valid post with an error`, async () => {
        const { get } = await loadDetail({ readFailure });
        assert.equal(get('post-content-text').innerHTML, '<p>New post body</p>');
        assert.equal(get('post-content-text').innerText, '');
        assert.match(get('info').innerHTML, /7$/);
        assert.equal(get('btn-like').disabled, false);
    });
}

test('offline detail retains its saved read count without sending a write', async () => {
    const { get, calls } = await loadDetail({ offline: true });
    assert.match(get('info').innerHTML, /7$/);
    assert.equal(calls.length, 0);
    assert.equal(get('post-content-text').innerText, '');
});

test('a missing post still displays the load error', async () => {
    const { get } = await loadDetail({ missing: true });
    assert.notEqual(get('post-content-text').innerText, '');
    assert.equal(get('btn-like').disabled, true);
});
