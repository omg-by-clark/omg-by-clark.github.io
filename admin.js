
const SUSPECTED_REPOST_TAG = '#疑似搬运 Suspected Repost';
const ADMIN_SESSION_STORAGE_KEY = 'omg_admin_session_v1';
const state = { posts: [], users: [], postsLoaded: false, usersLoaded: false, adminUsername: '', adminSession: null, activePanel: 'posts' };
let dashboardRequest = null;

function selectAdminPanel(name, focus = false) {
    if (name !== 'posts' && name !== 'users') return;
    state.activePanel = name;
    for (const panel of ['posts', 'users']) {
        const button = document.getElementById(`tab-${panel}`);
        const selected = panel === name;
        button.setAttribute('aria-selected', String(selected));
        button.tabIndex = selected ? 0 : -1;
        document.getElementById(panel === 'posts' ? 'post-management' : 'user-management').hidden = !selected;
        if (selected && focus) button.focus();
    }
}

function lang() { return localStorage.getItem('lang') || 'zh'; }
function zh(cn, en) { return lang() === 'zh' ? cn : en; }
function esc(value) { const div = document.createElement('div'); div.textContent = value == null ? '' : String(value); return div.innerHTML; }
function row(data) { return Array.isArray(data) ? (data[0] || null) : (data || null); }
function bool(data, keys = []) {
    const value = row(data);
    if (typeof value === 'boolean') return value;
    if (value && typeof value === 'object') {
        for (const key of keys) if (key in value) return Boolean(value[key]);
        const first = Object.keys(value)[0];
        if (first) return Boolean(value[first]);
    }
    return Boolean(value);
}
function isMissingRpcError(error) {
    if (!error) return false;
    const message = String(error.message || '');
    return error.code === 'PGRST202' || message.includes('Could not find') || message.includes('not found');
}
function toast(message, tone = 'success') {
    const region = document.getElementById('toast-region');
    const item = document.createElement('div');
    item.className = `toast ${tone}`;
    item.textContent = message;
    region.appendChild(item);
    setTimeout(() => { item.style.opacity = '0'; item.style.transform = 'translateY(8px)'; }, 2600);
    setTimeout(() => item.remove(), 3000);
}
function applyStaticI18n() {
    document.querySelectorAll('[data-zh]').forEach(el => { el.innerText = lang() === 'zh' ? el.getAttribute('data-zh') : el.getAttribute('data-en'); });
    document.querySelectorAll('[data-zh-ph]').forEach(el => { el.placeholder = lang() === 'zh' ? el.getAttribute('data-zh-ph') : el.getAttribute('data-en-ph'); });
}
function readAdminSession() {
    try {
        const raw = sessionStorage.getItem(ADMIN_SESSION_STORAGE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        return parsed && parsed.username && parsed.sessionToken ? parsed : null;
    } catch { return null; }
}
function saveAdminSession(session) {
    state.adminSession = session;
    sessionStorage.setItem(ADMIN_SESSION_STORAGE_KEY, JSON.stringify(session));
}
function clearAdminSession() {
    state.adminSession = null;
    sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
}
function updateSummary() {
    document.getElementById('summary-posts').textContent = state.postsLoaded ? String(state.posts.length) : '-';
    document.getElementById('summary-users').textContent = state.usersLoaded ? String(state.users.length) : '-';
    document.getElementById('summary-admin').textContent = state.adminUsername || '-';
}
function setAuthCopy(text, isError = false) {
    const el = document.getElementById('auth-copy');
    el.textContent = text;
    el.style.color = isError ? 'var(--danger)' : 'var(--muted)';
}
function setAuthError(text = '') { document.getElementById('auth-error').textContent = text; }
function setAuthStatus(text = '') { document.getElementById('auth-status').textContent = text; }
function showCheckingGate() {
    document.getElementById('auth-gate').classList.add('visible');
    document.getElementById('auth-form').hidden = true;
    document.getElementById('admin-main').hidden = true;
    setAuthCopy(zh('查一下身份…', 'Checking access...'));
    setAuthStatus('');
    setAuthError('');
}
function showPasswordGate(message = '', isError = false) {
    document.getElementById('auth-gate').classList.add('visible');
    document.getElementById('auth-form').hidden = false;
    document.getElementById('admin-main').hidden = true;
    setAuthCopy(message || zh('再输一次密码，确认是你本人。', 'One more password check, please.'), isError);
    setAuthStatus('');
    setAuthError('');
    document.getElementById('admin-password').value = '';
    document.getElementById('admin-password').focus();
}
function hidePasswordGate() {
    document.getElementById('auth-gate').classList.remove('visible');
    document.getElementById('auth-form').hidden = true;
    setAuthError('');
    setAuthStatus('');
}
async function fetchAdminGateStatus(username) {
    if (!username) return { isAdmin: false, error: null };
    const { data, error } = await _supabase.rpc('get_admin_gate_status', { p_username: username });
    return { isAdmin: bool(data, ['is_admin', 'allowed', 'value']), error };
}
async function startAdminSession(username, password) {
    const { data, error } = await _supabase.rpc('omg_password_admin_session', { p_username: username, p_password: password });
    if (data && data.auth_error) return { session: null, error: { message: data.auth_error } };
    const info = row(data);
    if (!info || !info.session_token) return { session: null, error };
    return { session: { username: info.username || username, sessionToken: String(info.session_token), expiresAt: info.expires_at || '' }, error: null };
}
async function verifyAdminSession(session) {
    if (!session || !session.username || !session.sessionToken) return { valid: false, error: null };
    const { data, error } = await _supabase.rpc('verify_admin_session', { p_username: session.username, p_session_token: session.sessionToken });
    return { valid: bool(data, ['valid', 'ok', 'value']), error };
}
function isSessionError(error) {
    const message = String(error && error.message ? error.message : '');
    return /admin session|required|expired|invalid session|not authorized|forbidden/i.test(message);
}
function handleSessionLoss() {
    clearAdminSession();
    showPasswordGate(zh('管理员会话已失效，请重新输入密码。', 'The admin session expired. Please enter your password again.'), true);
    toast(zh('管理员会话已失效，请重新输入密码。', 'The admin session expired. Please enter your password again.'), 'error');
}
async function adminRpc(name, payload = {}) {
    const session = state.adminSession || readAdminSession();
    if (!session) return { data: null, error: { message: zh('管理员会话不存在，请重新输入密码。', 'The admin session is missing. Please enter your password again.') }, sessionInvalid: true };
    const { data, error } = await _supabase.rpc(name, { p_username: session.username, p_session_token: session.sessionToken, ...payload });
    return { data, error, sessionInvalid: Boolean(error && isSessionError(error)) };
}
function formatUtc(isoString) {
    if (!isoString) return '-';
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return String(isoString);
    return date.toISOString().replace('T', ' ').replace('.000Z', ' UTC').replace('Z', ' UTC');
}
function parseBanInfo(raw) {
    if (!raw || typeof raw !== 'object') return { active: false, permanent: false, bannedAtUtc: '', expiresAtUtc: '' };
    const bannedAtUtc = raw.banned_at_utc || raw.banned_at || raw.started_at_utc || '';
    const permanent = Boolean(raw.permanent);
    const hours = raw.duration_hours == null ? null : Number(raw.duration_hours);
    const expiresAtUtc = raw.expires_at_utc || (!permanent && bannedAtUtc && Number.isFinite(hours) ? new Date(new Date(bannedAtUtc).getTime() + hours * 3600000).toISOString() : '');
    const active = permanent ? Boolean(bannedAtUtc) : (expiresAtUtc ? new Date(expiresAtUtc).getTime() > Date.now() : false);
    return { active, permanent, bannedAtUtc, expiresAtUtc };
}
function renderUserStatus(user) {
    const ban = parseBanInfo(user.ban_info);
    if (!ban.bannedAtUtc) return `<span class="status-chip idle-status">${esc(zh('正常', 'Normal'))}</span>`;
    if (ban.active && ban.permanent) return `<span class="status-chip active-ban">${esc(zh('永久封禁', 'Permanent ban'))}</span>`;
    if (ban.active) return `<span class="status-chip active-ban">${esc(zh('封禁中', 'Banned'))}</span>`;
    return `<span class="status-chip expired-ban">${esc(zh('封禁已过期', 'Ban expired'))}</span>`;
}
function renderBanMeta(user) {
    const ban = parseBanInfo(user.ban_info);
    if (!ban.bannedAtUtc) return esc(zh('暂无封禁记录', 'No ban record'));
    if (ban.permanent) return `${esc(formatUtc(ban.bannedAtUtc))} / ${esc(zh('永久封禁', 'Permanent ban'))}`;
    if (ban.expiresAtUtc) return `${esc(zh('最近一次封禁', 'Latest ban'))}: ${esc(formatUtc(ban.bannedAtUtc))} → ${esc(formatUtc(ban.expiresAtUtc))}`;
    return `${esc(zh('最近一次封禁', 'Latest ban'))}: ${esc(formatUtc(ban.bannedAtUtc))}`;
}
function renderPosts() {
    const grid = document.getElementById('post-grid');
    if (!state.posts.length) { grid.innerHTML = `<div class="empty-card">${esc(zh('还没有帖子，先歇会儿。', 'No posts yet. Take a breather.'))}</div>`; return; }
    grid.innerHTML = state.posts.map(post => {
        const keywords = Array.isArray(post.keywords) ? post.keywords : [];
        const isFlagged = keywords.includes(SUSPECTED_REPOST_TAG);
        return `
            <article class="admin-card post-row">
                <div class="card-main">
                    <h3 class="card-title"><a class="post-title-link" href="content.html?id=${encodeURIComponent(String(post.id))}">${esc(post.title || zh('无题', 'Untitled'))}</a></h3>
                </div>
                <div class="card-actions">
                    <button class="btn-danger" type="button" data-action="delete-post" data-post-id="${esc(String(post.id))}">${esc(zh('删除', 'Delete'))}</button>
                    <button class="btn-warning" type="button" data-action="flag-post" data-post-id="${esc(String(post.id))}" ${isFlagged ? 'disabled' : ''}>${esc(isFlagged ? zh('已标记', 'Flagged') : zh('疑似搬运', 'Flag repost'))}</button>
                </div>
            </article>`;
    }).join('');
}
function renderUsers() {
    const grid = document.getElementById('user-grid');
    if (!state.users.length) { grid.innerHTML = `<div class="empty-card">${esc(zh('还没有用户。', 'No users yet.'))}</div>`; return; }
    grid.innerHTML = state.users.map(user => {
        const level = typeof getLevelInfo === 'function' ? getLevelInfo(Number(user.points || 0)) : { name: '-', class: '' };
        const moderatorBadge = typeof getModeratorBadgeHTML === 'function' ? getModeratorBadgeHTML(user.username) : '';
        return `
            <article class="admin-card user-row">
                <div class="card-main">
                    <div class="card-title-row">
                        <h3 class="card-title">${esc(user.username || '-')}</h3>
                        <span class="lv-badge ${esc(level.class)}">${esc(level.name)}</span>${moderatorBadge}
                        ${renderUserStatus(user)}
                    </div>
                    <div class="card-meta">
                        <span>ID: ${esc(String(user.id))}</span>
                        <span>${esc(zh('积分', 'Points'))} ${Number(user.points || 0)}</span>
                        ${user.ban_info && parseBanInfo(user.ban_info).bannedAtUtc ? `<span>${renderBanMeta(user)}</span>` : ''}
                    </div>
                </div>
                <div class="card-actions">
                    <button class="btn-danger" type="button" data-action="delete-user" data-user-id="${esc(String(user.id))}">${esc(zh('删除', 'Delete'))}</button>
                    <button class="btn-warning" type="button" data-action="ban-user" data-user-id="${esc(String(user.id))}">${esc(zh('封禁', 'Ban'))}</button>
                    <button class="btn-soft" type="button" data-action="deduct-points" data-user-id="${esc(String(user.id))}">${esc(zh('扣分', 'Deduct'))}</button>
                    <button class="btn-soft" type="button" data-action="rename-user" data-user-id="${esc(String(user.id))}">${esc(zh('改名', 'Rename'))}</button>
                </div>
            </article>`;
    }).join('');
}
async function loadDashboard(showNotice = false) {
    if (dashboardRequest) return dashboardRequest;
    const refresh = document.getElementById('btn-refresh');
    refresh.disabled = true;
    const collections = [
        { key: 'posts', rpc: 'admin_list_posts', grid: 'post-grid', render: renderPosts },
        { key: 'users', rpc: 'admin_list_users', grid: 'user-grid', render: renderUsers }
    ];
    for (const collection of collections) {
        state[`${collection.key}Loaded`] = false;
        document.getElementById(collection.grid).innerHTML = `<div class="loading-card">${esc(zh('正在查库…', 'Loading...'))}</div>`;
    }
    updateSummary();
    dashboardRequest = (async () => {
        // 真实管理员会话随每个查询发送，由数据库验证权限；不使用示例数据或无会话的回退入口。
        const results = await Promise.all(collections.map(collection =>
            adminRpc(collection.rpc).catch(error => ({ error }))
        ));
        if (results.some(result => result.sessionInvalid)) { handleSessionLoss(); return; }
        let failed = false;
        collections.forEach((collection, index) => {
            const result = results[index];
            if (result.error || !Array.isArray(result.data)) {
                failed = true;
                state[collection.key] = [];
                const message = result.error?.message || zh('数据没读完整，刷新试试。', 'Could not load this list. Try refreshing.');
                document.getElementById(collection.grid).innerHTML = `<div class="empty-card">${esc(message)}</div>`;
                console.error(collection.rpc, result.error || message);
                return;
            }
            state[collection.key] = result.data;
            state[`${collection.key}Loaded`] = true;
            collection.render();
        });
        updateSummary();
        if (failed) toast(zh('有个列表没读出来，点刷新再试试。', 'A list failed to load. Try refreshing.'), 'error');
        else if (showNotice) toast(zh('刷新好了。', 'Refreshed.'), 'info');
    })().finally(() => {
        refresh.disabled = false;
        dashboardRequest = null;
    });
    return dashboardRequest;
}
function getPostById(postId) { return state.posts.find(post => String(post.id) === String(postId)) || null; }
function getUserById(userId) { return state.users.find(user => String(user.id) === String(userId)) || null; }
function showModal(config) {
    const overlay = document.getElementById('modal-overlay');
    const titleEl = document.getElementById('modal-title');
    const descEl = document.getElementById('modal-desc');
    const bodyEl = document.getElementById('modal-body');
    const cancelBtn = document.getElementById('modal-cancel');
    const confirmBtn = document.getElementById('modal-confirm');
    titleEl.textContent = config.title || '';
    descEl.textContent = config.description || '';
    bodyEl.innerHTML = config.bodyHtml || '';
    cancelBtn.textContent = config.cancelText || zh('取消', 'Cancel');
    confirmBtn.textContent = config.confirmText || zh('确认', 'Confirm');
    confirmBtn.className = config.confirmClass || 'btn-common';
    cancelBtn.className = 'btn-soft';
    cancelBtn.onclick = closeModal;
    document.getElementById('modal-close').onclick = closeModal;
    overlay.hidden = false;
    if (typeof config.onMount === 'function') config.onMount();
    confirmBtn.onclick = async () => {
        confirmBtn.disabled = true;
        cancelBtn.disabled = true;
        try {
            const result = config.onConfirm ? await config.onConfirm() : true;
            if (result !== false) closeModal();
        } catch (error) {
            console.error(error);
            toast(error && error.message ? error.message : zh('操作失败，请稍后再试。', 'The operation failed. Please try again later.'), 'error');
        } finally {
            confirmBtn.disabled = false;
            cancelBtn.disabled = false;
        }
    };
}
function closeModal() { document.getElementById('modal-overlay').hidden = true; }
function confirmModal(title, description, confirmClass, onConfirm) {
    showModal({ title, description, confirmText: zh('确认', 'Confirm'), confirmClass, onConfirm });
}
function deletePost(postId) {
    const post = getPostById(postId);
    if (!post) return;
    confirmModal(zh('删除这篇帖子？', 'Delete this post?'), zh('帖子和评论都会删除，也会尝试清理配图。', 'Deletes this post and its comments, and attempts to remove its image.'), 'btn-danger', async () => {
        const result = await adminRpc('admin_delete_post', { p_post_id: post.id });
        if (result.sessionInvalid) { handleSessionLoss(); return false; }
        if (result.error) throw result.error;
        try { await _supabase.storage.from('photos').remove([`${post.id}.webp`]); } catch {}
        state.posts = state.posts.filter(item => String(item.id) !== String(post.id));
        renderPosts(); updateSummary(); toast(zh('帖子已删除。', 'Post deleted.')); return true;
    });
}
function flagPost(postId) {
    const post = getPostById(postId);
    if (!post) return;
    confirmModal(zh('标记疑似搬运', 'Flag as Repost'), post.title || '', 'btn-warning', async () => {
        const result = await adminRpc('admin_mark_post_suspected_repost', { p_post_id: post.id });
        if (result.sessionInvalid) { handleSessionLoss(); return false; }
        if (result.error) throw result.error;
        const changed = row(result.data);
        post.keywords = Array.isArray(changed && changed.keywords) ? changed.keywords : [...new Set([...(Array.isArray(post.keywords) ? post.keywords : []), SUSPECTED_REPOST_TAG])];
        renderPosts(); toast(zh('已追加疑似搬运标签。', 'The suspected repost tag was added.')); return true;
    });
}
function deleteUser(userId) {
    const user = getUserById(userId);
    if (!user) return;
    confirmModal(zh('删除这个用户？', 'Delete this user?'), zh('账号会删除，旧帖子和评论会留下。', 'Deletes the account. Existing posts and comments stay.'), 'btn-danger', async () => {
        const result = await adminRpc('admin_delete_user', { p_user_id: user.id });
        if (result.sessionInvalid) { handleSessionLoss(); return false; }
        if (result.error) throw result.error;
        state.users = state.users.filter(item => String(item.id) !== String(user.id));
        renderUsers(); updateSummary();
        if (localStorage.getItem('username') === user.username) {
            localStorage.removeItem('username'); localStorage.removeItem('userPoints'); clearAdminSession(); window.location.replace('index.html'); return true;
        }
        toast(zh('用户已删除。', 'User deleted.')); return true;
    });
}
function banUser(userId) {
    const user = getUserById(userId);
    if (!user) return;
    showModal({
        title: `${zh('封禁用户', 'Ban User')} @${user.username}`,
        description: zh('封多久，你说了算。时间按 UTC 记。', 'Choose the duration. Times use UTC.'),
        confirmText: zh('确认封禁', 'Apply Ban'),
        confirmClass: 'btn-danger',
        bodyHtml: `<div class="switch-row"><div><div class="switch-title">${esc(zh('永久封禁', 'Permanent ban'))}</div><div class="switch-desc">${esc(zh('打开后不再输入持续时间。', 'When enabled, the duration fields disappear.'))}</div></div><label class="switch"><input id="ban-permanent" type="checkbox"><span class="slider"></span></label></div><div id="ban-duration-box"><label class="field-label" for="ban-duration-value">${esc(zh('封禁时长', 'Ban duration'))}</label><div class="form-row"><input class="form-field" id="ban-duration-value" type="number" min="1" step="1" value="1"><select class="form-select" id="ban-duration-unit"><option value="hours">${esc(zh('小时', 'Hours'))}</option><option value="days">${esc(zh('天', 'Days'))}</option></select></div><p class="soft-note">${esc(zh('从现在开始计时。', 'The timer starts now.'))}</p></div>`,
        onMount: () => {
            const toggle = document.getElementById('ban-permanent');
            const box = document.getElementById('ban-duration-box');
            const sync = () => { box.style.display = toggle.checked ? 'none' : 'block'; };
            toggle.addEventListener('change', sync); sync();
        },
        onConfirm: async () => {
            const permanent = document.getElementById('ban-permanent').checked;
            let durationHours = null;
            if (!permanent) {
                const value = Number(document.getElementById('ban-duration-value').value);
                const unit = document.getElementById('ban-duration-unit').value;
                if (!Number.isFinite(value) || value <= 0) { toast(zh('请输入大于 0 的封禁时长。', 'Enter a ban duration greater than 0.'), 'error'); return false; }
                durationHours = unit === 'days' ? value * 24 : value;
            }
            const banInfo = { banned_at_utc: new Date().toISOString(), duration_hours: permanent ? null : durationHours, permanent };
            if (!permanent && durationHours !== null) banInfo.expires_at_utc = new Date(Date.now() + durationHours * 3600000).toISOString();
            const result = await adminRpc('admin_ban_user', { p_user_id: user.id, p_ban_info: banInfo });
            if (result.sessionInvalid) { handleSessionLoss(); return false; }
            if (result.error) throw result.error;
            const changed = row(result.data); user.ban_info = changed && changed.ban_info ? changed.ban_info : banInfo;
            renderUsers(); toast(zh('封禁信息已更新。', 'Ban info updated.')); return true;
        }
    });
}
function deductPoints(userId) {
    const user = getUserById(userId);
    if (!user) return;
    showModal({
        title: `${zh('扣除积分', 'Deduct Points')} @${user.username}`,
        description: zh('输入要扣除的积分数量，最低只会扣到 0。', 'Enter how many points to deduct. The value bottoms out at 0.'),
        confirmText: zh('确认扣分', 'Deduct Points'),
        confirmClass: 'btn-warning',
        bodyHtml: `<label class="field-label" for="deduct-points-value">${esc(zh('扣除积分', 'Points to deduct'))}</label><input class="form-field" id="deduct-points-value" type="number" min="1" step="1" value="1">`,
        onMount: () => { const input = document.getElementById('deduct-points-value'); input.focus(); input.select(); },
        onConfirm: async () => {
            const amount = Number(document.getElementById('deduct-points-value').value);
            if (!Number.isInteger(amount) || amount <= 0) { toast(zh('请输入大于 0 的整数积分。', 'Enter a positive whole number of points.'), 'error'); return false; }
            const result = await adminRpc('admin_deduct_user_points', { p_user_id: user.id, p_points_to_deduct: amount });
            if (result.sessionInvalid) { handleSessionLoss(); return false; }
            if (result.error) throw result.error;
            const changed = row(result.data); user.points = Number.isFinite(Number(changed && changed.points)) ? Number(changed.points) : Math.max(0, Number(user.points || 0) - amount);
            renderUsers();
            if (localStorage.getItem('username') === user.username) localStorage.setItem('userPoints', String(user.points));
            toast(zh('积分已扣除。', 'Points deducted.')); return true;
        }
    });
}
function renameUser(userId) {
    const user = getUserById(userId);
    if (!user) return;
    showModal({
        title: `${zh('修改用户名', 'Rename Username')} @${user.username}`,
        description: zh('会同步更新这个用户已发布的帖子和评论作者名。', 'This also updates the author name on this user\'s posts and comments.'),
        confirmText: zh('确认改名', 'Rename User'),
        confirmClass: 'btn-common',
        bodyHtml: `<label class="field-label" for="rename-user-value">${esc(zh('新用户名', 'New username'))}</label><input class="form-field" id="rename-user-value" type="text" value="${esc(user.username || '')}">`,
        onMount: () => { const input = document.getElementById('rename-user-value'); input.focus(); input.select(); },
        onConfirm: async () => {
            const newName = document.getElementById('rename-user-value').value.trim();
            const oldName = user.username;
            if (!newName) { toast(zh('请输入新的用户名。', 'Enter a new username.'), 'error'); return false; }
            if (newName === oldName) { toast(zh('新用户名和旧用户名相同。', 'The new username matches the current one.'), 'error'); return false; }
            if (state.users.some(other => other.username === newName && String(other.id) !== String(user.id))) { toast(zh('这个用户名已经被占用了。', 'That username is already taken.'), 'error'); return false; }
            const result = await adminRpc('admin_rename_user', { p_user_id: user.id, p_new_username: newName });
            if (result.sessionInvalid) { handleSessionLoss(); return false; }
            if (result.error) throw result.error;
            user.username = newName;
            state.posts.forEach(post => { if (post.nickname === oldName) post.nickname = newName; });
            if (localStorage.getItem('username') === oldName) {
                localStorage.setItem('username', newName);
                state.adminUsername = newName;
                renderPosts(); renderUsers(); updateSummary(); clearAdminSession(); handleSessionLoss(); return true;
            }
            renderPosts(); renderUsers(); updateSummary(); toast(zh('用户名已更新。', 'Username updated.')); return true;
        }
    });
}
function handleActionClick(event) {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const { action, postId, userId } = button.dataset;
    if (action === 'delete-post') return deletePost(postId);
    if (action === 'flag-post') return flagPost(postId);
    if (action === 'delete-user') return deleteUser(userId);
    if (action === 'ban-user') return banUser(userId);
    if (action === 'deduct-points') return deductPoints(userId);
    if (action === 'rename-user') return renameUser(userId);
}
async function submitAdminPassword() {
    const input = document.getElementById('admin-password');
    const button = document.getElementById('btn-admin-auth');
    if (!input.value) { setAuthError(zh('请输入当前密码。', 'Enter your current password.')); input.focus(); return; }
    button.disabled = true; setAuthError(''); setAuthStatus(zh('正在验证密码…', 'Verifying password...'));
    try {
        const { session, error } = await startAdminSession(state.adminUsername, input.value);
        if (error) { console.error(error); setAuthError(error.message || zh('操作失败，请稍后再试。', 'The operation failed. Please try again later.')); return; }
        if (!session) { setAuthError(zh('密码不对，或者当前账号不再是管理员。', 'The password is incorrect, or this account is no longer an admin.')); return; }
        saveAdminSession(session); hidePasswordGate(); document.getElementById('admin-main').hidden = false; toast(zh('管理员验证通过。', 'Admin verification passed.')); await loadDashboard(false);
    } finally {
        button.disabled = false; setAuthStatus('');
    }
}
function bindEvents() {
    document.addEventListener('click', handleActionClick);
    document.getElementById('btn-refresh').addEventListener('click', () => { if (!document.getElementById('admin-main').hidden) loadDashboard(true); });
    document.querySelectorAll('[data-panel]').forEach(button => button.addEventListener('click', () => selectAdminPanel(button.dataset.panel)));
    const navigation = document.querySelector('.admin-nav');
    const narrowScreen = window.matchMedia('(max-width: 720px)');
    const syncOrientation = () => navigation.setAttribute('aria-orientation', narrowScreen.matches ? 'horizontal' : 'vertical');
    syncOrientation();
    narrowScreen.addEventListener('change', syncOrientation);
    navigation.addEventListener('keydown', event => {
        const horizontal = narrowScreen.matches;
        const previous = horizontal ? 'ArrowLeft' : 'ArrowUp';
        const next = horizontal ? 'ArrowRight' : 'ArrowDown';
        if (![previous, next, 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const name = event.key === 'Home' ? 'posts' : event.key === 'End' ? 'users' : state.activePanel === 'posts' ? 'users' : 'posts';
        selectAdminPanel(name, true);
    });
    selectAdminPanel(state.activePanel);
    document.getElementById('btn-admin-auth').addEventListener('click', submitAdminPassword);
    document.getElementById('admin-password').addEventListener('keydown', event => { if (event.key === 'Enter') submitAdminPassword(); });
    document.getElementById('modal-overlay').addEventListener('click', event => { if (event.target.id === 'modal-overlay') closeModal(); });
    document.addEventListener('keydown', event => { if (event.key === 'Escape' && !document.getElementById('modal-overlay').hidden) closeModal(); });
}
async function initAdminPage() {
    if (localStorage.getItem('theme') === 'dark') document.body.classList.add('dark');
    applyStaticI18n(); bindEvents();
    state.adminUsername = localStorage.getItem('username') || '';
    updateSummary();
    if (!state.adminUsername) { window.location.replace('index.html'); return; }
    showCheckingGate();
    const gate = await fetchAdminGateStatus(state.adminUsername);
    if (gate.error) {
        console.error(gate.error);
        clearAdminSession();
        toast(zh('无法确认管理员身份，正在返回首页。', 'Unable to verify admin access. Redirecting home.'), 'error');
        setTimeout(() => window.location.replace('index.html'), 120);
        return;
    }
    if (!gate.isAdmin) { clearAdminSession(); toast(zh('你不是管理员，正在返回首页。', 'You are not an admin. Redirecting home.'), 'error'); setTimeout(() => window.location.replace('index.html'), 120); return; }
    const session = readAdminSession();
    if (session && session.username === state.adminUsername) {
        const verified = await verifyAdminSession(session);
        if (!verified.error && verified.valid) { state.adminSession = session; hidePasswordGate(); document.getElementById('admin-main').hidden = false; await loadDashboard(false); return; }
        clearAdminSession();
    }
    showPasswordGate();
}
initAdminPage();
