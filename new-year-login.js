/* 登录成功且设备本地年份为 2027 时，彩色光点聚成球升起，再向四周散开。 */
window.playNewYearLoginEffect = () => {
    if (new Date().getFullYear() !== 2027 ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) return Promise.resolve();

    const effect = document.createElement('div');
    effect.className = 'new-year-login-effect';
    effect.setAttribute('aria-hidden', 'true');
    const cluster = document.createElement('div');
    cluster.className = 'new-year-login-cluster';

    const colors = ['#ff4757', '#ffd166', '#34c759', '#50c5ff', '#9b59b6', '#ff86c8'];
    const count = 216;
    const burstRadius = Math.min(window.innerWidth * 0.45, window.innerHeight * 0.35, 260);
    const dots = document.createDocumentFragment();
    for (let index = 0; index < count; index++) {
        // 黄金角让光点均匀但不排成整齐的圈；大小和散开距离略有差异。
        const angle = index * 2.399963229728653;
        const radius = Math.sqrt((index + 0.5) / count) * 37;
        const distance = burstRadius * (0.65 + (index * 37 % 101) / 290);
        const dot = document.createElement('span');
        dot.className = 'new-year-login-dot';
        dot.style.setProperty('--dot-color', colors[index % colors.length]);
        dot.style.setProperty('--dot-size', `${2 + index % 4}px`);
        dot.style.setProperty('--start-x', `${Math.cos(angle) * radius}px`);
        dot.style.setProperty('--start-y', `${Math.sin(angle) * radius}px`);
        dot.style.setProperty('--end-x', `${Math.cos(angle) * distance}px`);
        dot.style.setProperty('--end-y', `${Math.sin(angle) * distance}px`);
        dots.append(dot);
    }
    cluster.append(dots);
    effect.append(cluster);

    document.body.append(effect);
    return new Promise(resolve => {
        window.setTimeout(() => {
            effect.remove();
            resolve();
        }, 1550);
    });
};
