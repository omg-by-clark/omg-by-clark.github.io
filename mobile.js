/* 原生折叠区保留键盘操作；收起不会清除关键词选择。 */
(() => {
    document.documentElement.dataset.mobileNav = localStorage.getItem('mobileNavMode') === 'icons' ? 'icons' : 'labels';
    const narrowScreen = window.matchMedia('(max-width: 768px)');
    const panels = ['hot-posts', 'keyword-picker'].map(id => document.getElementById(id)).filter(Boolean);
    const syncLayout = () => panels.forEach(panel => { panel.open = !narrowScreen.matches; });
    syncLayout();
    narrowScreen.addEventListener('change', syncLayout);
    const keywords = document.getElementById('kw-area');
    const count = document.getElementById('keyword-count');
    if (keywords && count) {
        const updateCount = () => {
            const selected = keywords.querySelectorAll('.kw-btn.active').length;
            count.textContent = selected ? `(${selected})` : '';
        };
        new MutationObserver(updateCount).observe(keywords, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
        updateCount();
    }
})();
