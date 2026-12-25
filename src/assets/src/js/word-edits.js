/* Edits of a site by words (widgets/WordEdits), a scenario of DemoAsset. Without motion the page stays as the server made it. */
window.sxDemo.register('sx-word-edits', async function (h) {
    'use strict';
    var mini = window.sxMiniSite, data = mini.data(h.root), box = h.root.querySelector('.sx-word-edits__window'), talk = h.root.querySelector('.sx-talk');
    // The talk repeats for ever: a screen reader has read it once, as the server made it.
    talk.setAttribute('aria-hidden', 'true');
    function say(kind, words) {
        var line = document.createElement('p');
        line.className = 'sx-talk__' + kind; line.textContent = words;
        talk.appendChild(line);
        while (talk.children.length > 6) talk.removeChild(talk.firstChild);
    }
    for (;;) {
        mini.dress(box, data.site);
        mini.SLOTS.forEach(function (slot) { mini.show(box, slot, !!data.site.slots[slot] && !data.steps.some(function (step) { return step.show === slot; })); });
        talk.textContent = '';
        await h.wait(900);
        for (var i = 0; i < data.steps.length; i++) {
            var step = data.steps[i], mark = step.mark ? mini.slot(box, step.mark) : null;
            say('ask', step.ask);
            await h.wait(1000);
            if (step.vars) mini.vars(box, step.vars);
            if (step.show) mini.show(box, step.show, true);
            if (mark) { mark.classList.remove('is-marked'); void mark.offsetWidth; mark.classList.add('is-marked'); }
            say('answer', step.answer);
            await h.wait(i === data.steps.length - 1 ? 4200 : 2300);
        }
    }
});
