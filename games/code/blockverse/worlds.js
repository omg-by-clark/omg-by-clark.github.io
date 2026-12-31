const WORLD_STORAGE_KEY = 'blockverse.worlds.v1';
const WORLD_STORAGE_VERSION = 1;
const INVENTORY_VERSION = 3;
const MAX_HEALTH = 10;
const DEFAULT_HUNGER = 10;
const GAME_MODES = { survival: '生存模式', creative: '创造模式' };

const form = document.getElementById('create-world-form');
const nameInput = document.getElementById('world-name');
const seedInput = document.getElementById('world-seed');
const modeInput = document.getElementById('world-mode');
const typeInput = document.getElementById('world-type');
const statusLabel = document.getElementById('world-storage-status');
const countLabel = document.getElementById('saved-world-count');
const list = document.getElementById('saved-world-list');

function hasStorageConsent() {
    return !('localDataConsent' in window) || window.localDataConsent === 'granted';
}

function readWorlds() {
    if (!hasStorageConsent()) return [];
    try {
        const data = JSON.parse(localStorage.getItem(WORLD_STORAGE_KEY) || 'null');
        return data?.v === WORLD_STORAGE_VERSION && Array.isArray(data.w) ? data.w : [];
    } catch { return []; }
}

function writeWorlds(worlds) {
    if (!hasStorageConsent()) return false;
    try {
        localStorage.setItem(WORLD_STORAGE_KEY, JSON.stringify({ v: WORLD_STORAGE_VERSION, w: worlds }));
        return true;
    } catch { return false; }
}

function randomSeed() {
    const value = new Uint32Array(1);
    crypto.getRandomValues(value);
    return String(value[0]);
}

function worldId() {
    return `${Date.now().toString(36)}${Math.floor(Math.random() * 0xFFFFFF).toString(36)}`;
}

function openWorld(id) {
    location.href = `game.html?world=${encodeURIComponent(id)}`;
}

function renderWorlds() {
    const worlds = readWorlds().sort((a, b) => (b.u || 0) - (a.u || 0));
    countLabel.textContent = `${worlds.length} 个世界`;
    list.replaceChildren();
    if (!worlds.length) {
        const empty = document.createElement('p');
        empty.className = 'saved-world-empty';
        empty.textContent = hasStorageConsent() ? '还没有世界。输入种子，生成第一个世界吧。' : '本地世界存储尚未启用。';
        list.append(empty);
        return;
    }
    for (const world of worlds) {
        const card = document.createElement('article');
        card.className = 'saved-world-card';
        const info = document.createElement('div');
        const title = document.createElement('h3');
        title.textContent = world.n || '未命名世界';
        const details = document.createElement('p');
        details.textContent = `${GAME_MODES[world.m] || GAME_MODES.survival} · 种子 ${world.s} · ${new Date(world.u || 0).toLocaleString('zh-CN')}`;
        info.append(title, details);
        const actions = document.createElement('div');
        actions.className = 'saved-world-actions';
        const play = document.createElement('button');
        play.className = 'text-button';
        play.type = 'button';
        play.textContent = '进入';
        play.addEventListener('click', () => openWorld(world.i));
        const remove = document.createElement('button');
        remove.className = 'text-button saved-world-delete';
        remove.type = 'button';
        remove.textContent = '删除';
        remove.addEventListener('click', () => {
            if (!confirm(`确定删除世界“${world.n || '未命名世界'}”吗？此操作无法撤销。`)) return;
            writeWorlds(readWorlds().filter((item) => item.i !== world.i));
            renderWorlds();
        });
        actions.append(play, remove);
        card.append(info, actions);
        list.append(card);
    }
}

form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!hasStorageConsent()) return;
    const worlds = readWorlds();
    const world = {
        i: worldId(),
        n: nameInput.value.trim() || `世界 ${worlds.length + 1}`,
        s: seedInput.value.trim() || randomSeed(),
        m: GAME_MODES[modeInput.value] ? modeInput.value : 'survival',
        t: typeInput.value === 'building' ? 'building' : 'normal',
        g: 2,
        u: Date.now(), e: '', h: MAX_HEALTH, f: DEFAULT_HUNGER,
        p: { v: INVENTORY_VERSION, a: Array(10).fill(null), b: [], q: {} }
    };
    worlds.push(world);
    if (!writeWorlds(worlds)) {
        statusLabel.textContent = '创建失败：浏览器无法写入本地存储。';
        statusLabel.classList.add('error');
        return;
    }
    openWorld(world.i);
});

if (!hasStorageConsent()) {
    statusLabel.textContent = '保存世界需要允许“全部本地数据”。';
    statusLabel.classList.add('error');
    form.querySelector('button[type="submit"]').disabled = true;
} else {
    statusLabel.textContent = '世界仅保存在这台设备的这个浏览器中。';
}
renderWorlds();
