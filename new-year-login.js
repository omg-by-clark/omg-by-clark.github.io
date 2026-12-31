/* 登录成功且设备本地年份为 2027 时，播放一次新年彩光。 */
window.playNewYearLoginEffect = () => {
    if (new Date().getFullYear() !== 2027 ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) return Promise.resolve();

    const effect = document.createElement('div');
    effect.className = 'new-year-login-effect';
    effect.setAttribute('aria-hidden', 'true');
    const orb = document.createElement('span');
    orb.className = 'new-year-login-orb';
    effect.append(orb);

    const colors = ['#ff4757', '#ffd166', '#34c759', '#50c5ff', '#9b59b6', '#ff86c8'];
    for (let index = 0; index < 18; index++) {
        const angle = 2 * Math.PI * index / 18;
        const distance = 95 + (index % 3) * 30;
        const spark = document.createElement('span');
        spark.className = 'new-year-login-spark';
        spark.style.setProperty('--spark-color', colors[index % colors.length]);
        spark.style.setProperty('--spark-x', `${Math.cos(angle) * distance}px`);
        spark.style.setProperty('--spark-y', `${Math.sin(angle) * distance}px`);
        effect.append(spark);
    }

    document.body.append(effect);
    return new Promise(resolve => {
        window.setTimeout(() => {
            effect.remove();
            resolve();
        }, 1700);
    });
};
