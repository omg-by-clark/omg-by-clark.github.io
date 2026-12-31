/* 使用本地简笔画灯笼的轮廓；内联发布，原 lantern.svg 继续保持忽略。 */
(() => {
    const row = document.querySelector('.new-year-lanterns');
    if (!row) return;
    const template = document.createElement('template');
    template.innerHTML = `<span class="new-year-lantern"><svg xmlns="http://www.w3.org/2000/svg" viewBox="12.5 0 155 192" fill="none" aria-hidden="true" focusable="false">
        <g stroke="#493535" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <path d="M90 6V28"/>
            <path class="lantern-body" d="M90 36C48 36 14 54 14 82C14 110 48 130 90 130C132 130 166 110 166 82C166 54 132 36 90 36Z"/>
            <path stroke-width="2" d="M70 39C44 58 44 107 70 127M110 39C136 58 136 107 110 127"/>
            <rect class="lantern-trim" x="62" y="27" width="56" height="13" rx="4"/>
            <rect class="lantern-trim" x="64" y="126" width="52" height="13" rx="4"/>
            <path d="M90 139V150"/>
            <circle class="lantern-trim" cx="90" cy="154" r="5"/>
            <path class="lantern-thread" stroke-width="4" d="M85 164L81 184M90 164V190M95 164L99 184"/>
        </g>
    </svg></span>`;
    let previousCount = -1;
    const resize = () => {
        const count = Math.max(1, Math.floor((row.clientWidth + 5) / 41));
        if (count === previousCount) return;
        previousCount = count;
        row.style.setProperty('--lantern-count', count);
        const lanterns = document.createDocumentFragment();
        for (let index = 0; index < count; index++) lanterns.append(template.content.cloneNode(true));
        row.replaceChildren(lanterns);
    };
    resize();
    new ResizeObserver(resize).observe(row);
})();
