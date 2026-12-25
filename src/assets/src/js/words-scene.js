/* Words become a site (widgets/WordsScene). The example runs while the section is on screen (DemoAsset); as soon as the
   visitor comes into the field, the window draws a sketch of his own words. The sketch never leaves the browser. */
(function () {
    'use strict';
    var mini = window.sxMiniSite;
    var LETTERS = {'а':'a','б':'b','в':'v','г':'g','д':'d','е':'e','ё':'e','ж':'zh','з':'z','и':'i','й':'y','к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f','х':'h','ц':'c','ч':'ch','ш':'sh','щ':'sch','ъ':'','ы':'y','ь':'','э':'e','ю':'yu','я':'ya'};

    function capital(text) { return text.charAt(0).toUpperCase() + text.slice(1); }
    function address(name) {
        return name.toLowerCase().split('').map(function (c) { return c in LETTERS ? LETTERS[c] : /[a-z0-9]/.test(c) ? c : '-'; }).join('').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 28);
    }
    /* What can be told from the words without guessing: a name in quotes, prices, hours, a phone, the first sentence. */
    function read(text, own) {
        var name = (text.match(/[«"“]([^»"”]{1,40})/) || [])[1] || '';
        var prices = [], price = /([А-Яа-яЁёA-Za-z][А-Яа-яЁёA-Za-z\- ]{1,24}?)\s+(\d[\d ]*)\s?(?:₽|руб|р\.)/g, found;
        while ((found = price.exec(text)) && prices.length < 3) prices.push(capital(found[1].trim()) + ' ' + found[2].trim() + ' ₽');
        var hours = text.match(/(?:^|[^а-яё])с\s*(\d{1,2})(?:[:.]\d\d)?\s*до\s*(\d{1,2})/i), phone = text.match(/\+?[78][\d\s()\-]{9,16}\d/);
        var rest = text.replace(/^[^.!?\n«"“]*[«"“][^»"”]*[»"”]?[.,:]?\s*/, '');
        var head = (rest.split(/[.!?\n]/)[0] || '').trim() || text.trim();
        return {
            address: address(name) || own.address,
            slots: {name: name.trim() || own.name, head: head ? capital(head.length > 64 ? head.slice(0, 62).replace(/\s+\S*$/, '') + '…' : head) : own.head, cta: own.cta,
                hours: hours ? 'Открыто ' + hours[1] + ':00–' + hours[2] + ':00' : '', phone: phone ? phone[0].trim() : '', price1: prices[0] || '', price2: prices[1] || '', price3: prices[2] || ''}
        };
    }

    function init(root) {
        var data = mini.data(root), box = root.querySelector('.sx-words__window'), badge = root.querySelector('.sx-window__badge');
        var field = root.querySelector('[data-sx-words-text]'), ghost = root.querySelector('.sx-words__ghost'), example = field.placeholder;
        var words = badge ? badge.textContent : '', run = 0, h = null;

        function light(text) { if (badge) { badge.textContent = text || words; badge.classList.toggle('is-on', !!(text || words).trim()); } }
        function sketch() {
            run++;
            ghost.hidden = true;
            field.placeholder = example;
            box.classList.remove('is-lying');
            var own = read(field.value, data.own);
            mini.dress(box, {look: 'plain', slots: own.slots});
            mini.SLOTS.concat('photo').forEach(function (slot) { mini.show(box, slot, slot === 'photo' || !!own.slots[slot]); });
            mini.address(box, own.address);
            light(data.own.badge);
        }
        function grow() { field.style.height = 'auto'; field.style.height = field.scrollHeight + 'px'; }

        function fly(from, to) {
            if (!from.animate) { to.classList.remove('is-off'); return; }
            var a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), word = document.createElement('span'), wide = window.innerWidth;
            word.className = 'sx-words-fly'; word.textContent = from.textContent; word.setAttribute('aria-hidden', 'true');
            document.body.appendChild(word);
            var w = word.offsetWidth, keep = function (x) { return Math.max(8, Math.min(wide - w - 8, x)); };
            var ax = keep(a.left), x = keep(b.left + b.width / 2 - w / 2), y = b.top + b.height / 2 - word.offsetHeight / 2;
            word.animate([
                {transform: 'translate(' + ax + 'px,' + a.top + 'px)', opacity: 0},
                {transform: 'translate(' + ax + 'px,' + (a.top - 26) + 'px) scale(1.12)', opacity: 1, offset: .2},
                {transform: 'translate(' + keep((ax + x) / 2 + (wide > 600 ? 90 : 0)) + 'px,' + (Math.min(a.top, y) - 60) + 'px) scale(1.2) rotate(-3deg)', opacity: 1, offset: .6},
                {transform: 'translate(' + x + 'px,' + y + 'px)', opacity: .9, offset: .93},
                {transform: 'translate(' + x + 'px,' + y + 'px) scale(1.2)', opacity: 0}
            ], {duration: 1050, easing: 'cubic-bezier(.45,.05,.25,1)'}).onfinish = function () { word.remove(); };
        }

        async function play() {
            var id = ++run;
            // A pause of the scene; the visitor has come into the field meanwhile — the scene is over.
            async function wait(ms) { await h.wait(ms); if (id !== run) throw null; }
            try {
                for (var i = 0; ; i = (i + 1) % data.examples.length) {
                    var site = data.examples[i], all = mini.SLOTS.concat('photo');
                    all.forEach(function (slot) { mini.show(box, slot, false); });
                    if (badge) badge.classList.remove('is-on');
                    await wait(i || id > 1 ? 450 : 100);
                    mini.dress(box, site);
                    mini.address(box, '…');
                    field.placeholder = ''; ghost.textContent = ''; ghost.hidden = false;
                    box.classList.add('is-lying');
                    var spans = site.words.map(function () { var s = document.createElement('span'); ghost.appendChild(s); return s; });
                    for (var n = 0; n < spans.length; n++) {
                        var text = site.words[n][0], slot = site.words[n][1];
                        for (var j = 0; j < text.length; j += 2) { spans[n].textContent += text.slice(j, j + 2); await wait(40); }
                        if (!slot) continue;
                        await wait(80);
                        spans[n].classList.add('is-gone');
                        fly(spans[n], mini.slot(box, slot));
                        (function (slot) { setTimeout(function () { if (id === run) mini.show(box, slot, true); }, 930); }(slot));
                        if (slot === 'name') { mini.address(box, site.address); mini.show(box, 'photo', true); mini.show(box, 'phone', !!site.slots.phone); }
                    }
                    await wait(1300);
                    box.classList.remove('is-lying');
                    spans.forEach(function (s) { s.classList.remove('is-gone'); });
                    await wait(900);
                    light();
                    await wait(4200);
                }
            } catch (stopped) { if (stopped) throw stopped; }
        }

        // The words fly over the page itself: scrolled away, they would hang over other sections.
        window.addEventListener('scroll', function () { document.querySelectorAll('.sx-words-fly').forEach(function (word) { word.remove(); }); }, {passive: true});
        field.addEventListener('focus', sketch);
        field.addEventListener('input', function () { sketch(); grow(); });
        field.addEventListener('blur', function () { if (!field.value.trim() && h) play(); });
        voice(root, field);
        if (field.value.trim()) { sketch(); grow(); }
        window.sxDemo.register('sx-words', async function (helpers) {
            if (helpers.root !== root) return;
            h = helpers;
            if (document.activeElement !== field && !field.value.trim()) play();
        });
    }

    /* The voice is recognised by the browser; where it cannot, the button stays hidden. */
    function voice(root, field) {
        var button = root.querySelector('[data-sx-words-voice]'), Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!button || !Recognition) return;
        var label = button.querySelector('span'), start = label.textContent, status = root.querySelector('.sx-words__status'), before = '', on = false, ear = new Recognition();
        ear.lang = document.documentElement.lang || 'ru-RU'; ear.continuous = true; ear.interimResults = true;
        function set(state) { on = state; button.classList.toggle('is-on', on); button.setAttribute('aria-pressed', String(on)); label.textContent = on ? button.dataset.stop : start; }
        ear.onresult = function (event) {
            var said = '';
            for (var i = 0; i < event.results.length; i++) said += event.results[i][0].transcript;
            field.value = (before + said).slice(0, field.maxLength > 0 ? field.maxLength : undefined);
            field.dispatchEvent(new Event('input', {bubbles: true}));
        };
        ear.onerror = function (event) { if (event.error !== 'no-speech' && event.error !== 'aborted') { status.textContent = button.dataset.denied; status.hidden = false; } };
        ear.onend = function () { set(false); };
        button.addEventListener('click', function () {
            if (on) { ear.stop(); return; }
            before = field.value.trim() ? field.value.replace(/\s*$/, ' ') : '';
            status.hidden = true;
            try { ear.start(); set(true); field.dispatchEvent(new Event('input', {bubbles: true})); } catch (busy) { /* it is still finishing the last time */ }
        });
        if (field.form) field.form.addEventListener('submit', function () { if (on) ear.stop(); });
        button.setAttribute('aria-pressed', 'false');
        button.hidden = false;
    }

    function scan() { document.querySelectorAll('.sx-words').forEach(init); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); else scan();
}());
