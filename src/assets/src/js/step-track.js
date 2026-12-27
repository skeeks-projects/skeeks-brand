/* The wave of StepTrack: 1 → 2 → 3 and again, while the block holds the middle of the screen. A pointer or the focus keeps it on a card. */
(function () {
    'use strict';
    function init(root) {
        if (matchMedia('(prefers-reduced-motion:reduce)').matches || !window.IntersectionObserver) return;
        var steps = Array.prototype.slice.call(root.children), now = -1, held = -1, seen = false, left = 0, STEP = 3300;
        function show(n) { now = n; left = STEP + (n === steps.length - 1 ? 1200 : 0); steps.forEach(function (step, i) { step.classList.toggle('is-active', i === n); step.classList.toggle('is-past', i < n); }); }
        function hold(n) { held = n; root.classList.toggle('is-held', n >= 0); if (n >= 0 && n !== now) show(n); }
        function live() { return seen && !document.hidden && !document.querySelector('dialog[open]'); }
        root.classList.add('is-live');
        new IntersectionObserver(function (entries) { seen = entries[entries.length - 1].isIntersecting; if (seen && now < 0) show(0); }, {rootMargin: '-48% 0px -48% 0px'}).observe(root);
        steps.forEach(function (step, n) {
            step.addEventListener('pointerenter', function (event) { if (event.pointerType === 'mouse') hold(n); });
            step.addEventListener('pointerleave', function () { hold(-1); });
            step.addEventListener('focusin', function () { hold(n); });
            step.addEventListener('focusout', function () { hold(-1); });
        });
        setInterval(function () {
            root.classList.toggle('is-still', !live());
            if (!live() || held >= 0 || now < 0) return;
            left -= 100;
            if (left <= 0) show((now + 1) % steps.length);
        }, 100);
    }
    function scan() { document.querySelectorAll('[data-sx-step-track]').forEach(init); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); else scan();
}());
