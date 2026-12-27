/* The mascot goes with the visitor down the page (widgets/Companion). Out of TalkScene — when it is almost gone from the screen, back into it — when it returns.
   One place at a time: the box of a section that is wholly on the screen, else the corner. A word about every section, once, when the page has stopped.
   Events on document: `sx-companion` {away} — he has left the scene; `sx-scene-sound` {on, by} — the sound is turned on or off, by the scene or by him;
   `sx-companion-act` {in, clip} — a section asks him to do something while it goes on by itself: his own words come first. `data-saying` — the section he speaks of now, `data-line` — which of his phrases, from 0, `data-told` — those he has spoken of. */
(function () {
    'use strict';
    var RATIO = 438 / 410, BASE = 200, KEY = 'sx-companion', TONES = [[.65, .87, .345], [.937, .843, .25], [.392, .863, .859], [1, 1, 1]], rnd = Math.random;

    function init(me) {
        var data = JSON.parse(me.dataset.sxCompanion), blocks = data.blocks, knob = me.querySelector('.sx-companion__sound'), say = me.querySelector('.sx-companion__say'), canvas = document.querySelector('.sx-companion-trail'), scene = document.querySelector('.sx-talk-scene'), home = scene && scene.querySelector('.sx-talk-scene__mascot');
        var still = window.matchMedia('(prefers-reduced-motion:reduce)').matches || (navigator.connection && navigator.connection.saveData), lamp = null, field = null, now = 'home', flying = false, timer = 0, late = 0, told = seenBefore(), spot = {x: 0, y: 0, w: 100};
        var sound = null, loud = false, mic = false, moved = 0, named = 0, last = null, speaking = null, turn = 0;
        // Fixed and absolute are counted from the page itself, whatever block the widget stands in.
        if (canvas) document.body.appendChild(canvas);
        document.body.appendChild(me);
        if (!still) document.documentElement.classList.add('has-companion');

        /* Once in a visit: another page or a reload does not make him repeat himself. */
        function seenBefore() { try { return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
        function remember() { try { sessionStorage.setItem(KEY, JSON.stringify(told)); } catch (e) { /* no storage */ } }
        function small() { return window.innerWidth < 992; }
        function rect(el) { var r = el.getBoundingClientRect(); return {x: r.left, y: r.top, w: r.width, h: r.height}; }
        /* What he never covers, on the screen now. */
        function guarded() { return data.avoid ? Array.prototype.map.call(document.querySelectorAll(data.avoid), function (el) { return el.getBoundingClientRect(); }).filter(function (r) { return r.width && r.bottom > 0 && r.top < window.innerHeight; }) : []; }
        function cross(a, b, gap) { return a.left < b.right + gap && a.right > b.left - gap && a.top < b.bottom + gap && a.bottom > b.top - gap; }
        function covers() { var r = say.getBoundingClientRect(); return guarded().some(function (g) { return cross(g, r, 6); }); }
        /* Where he would be, on the screen; null — there is no such place now. */
        function where(place) {
            if (place === 'home') return home ? rect(home) : null;
            if (place === 'corner') {
                var w = small() ? 64 : 96, notice = document.querySelector('[data-sx-cookie]:not([hidden])'), low = window.innerHeight - 18;
                if (notice) { var n = notice.getBoundingClientRect(); if (n.right > window.innerWidth - w - 30) low = n.top - 8; }
                var x = document.documentElement.clientWidth - w - (small() ? 10 : 26), h = w * RATIO, whole = h + (knob.hidden ? 0 : 50);
                // From the lowest up: above one there may be another.
                guarded().sort(function (a, b) { return b.top - a.top; }).forEach(function (r) { if (cross(r, {left: x, right: x + w, top: low - whole, bottom: low}, 6)) low = r.top - 10; });
                return {x: x, y: low - h, w: w};
            }
            var el = place.at || (place.over && window.innerWidth > 991) ? document.querySelector(place.at || place.over) : null;
            if (!el || !el.offsetWidth) return null;
            var r = rect(el);
            if (place.at) return {x: r.x, y: r.y, w: r.w};
            var size = place.width || 120;
            return {x: r.x + r.w / 2 - size / 2, y: r.y - size * RATIO - 8, w: size};
        }
        // Long words stand higher above him.
        function seen(p, slack, place) { return p && p.y > (Array.isArray(place.say) && !told[blocks.indexOf(place)] ? 118 : 96) - slack && p.y + p.w * RATIO < window.innerHeight - 8 + slack; }
        function choose() {
            if (scene) { var bottom = scene.getBoundingClientRect().bottom; if (bottom > window.innerHeight * (now === 'home' ? .34 : .46)) return 'home'; }
            else if (window.scrollY < 200) return 'home';
            if (still) return 'corner';
            // His place and his words are of one section: the one being read. Between sections he does not leave a place while he is seen there.
            var block = read() || (typeof now === 'object' ? now : null);
            return block && seen(where(block), block === now ? 40 : 0, block) ? block : 'corner';
        }
        function put(p, turn, pinned) {
            spot = p;
            // In the corner he steps aside softly.
            me.style.transition = now === 'corner' && !flying ? 'transform .25s' : '';
            me.style.position = pinned ? 'absolute' : 'fixed';
            var x = p.x + (pinned ? window.scrollX : 0), y = p.y + (pinned ? window.scrollY : 0), k = p.w / BASE;
            me.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + k + ')' + (turn ? ' translate(' + BASE / 2 + 'px,' + BASE * RATIO / 2 + 'px) rotate(' + turn + 'deg) translate(' + -BASE / 2 + 'px,' + -BASE * RATIO / 2 + 'px)' : '');
            me.style.setProperty('--k', 1 / k);
        }
        /* Which section is being read. */
        function read() {
            var line = window.innerHeight * .55, found = null;
            blocks.forEach(function (block) { var el = document.querySelector(block.in), r = el && el.getBoundingClientRect(); if (r && r.top <= line && r.bottom > line) found = block; });
            return found;
        }
        var acts = {};
        function rest() { var block = read(); return block && acts[block.in] || 'idle'; }
        function mark(block, line) { me.dataset.saying = block ? block.in : ''; me.dataset.line = line || 0; me.dataset.told = blocks.filter(function (b, n) { return told[n]; }).map(function (b) { return b.in; }).join(' '); }
        /* His section has gone from the middle of the screen, and not by a finger's breadth. */
        function past(block) { var r = document.querySelector(block.in).getBoundingClientRect(), y = window.innerHeight; return r.bottom < y * .5 || r.top > y * .72; }
        function nearest() {
            var line = window.innerHeight * .55, far = 1e9, found = null;
            blocks.forEach(function (block) { var el = document.querySelector(block.in), r = el && el.getBoundingClientRect(), d = r ? Math.max(r.top - line, line - r.bottom) : 1e9; if (d < far) { far = d; found = block; } });
            return found;
        }
        function hush() { turn++; speaking = null; mark(null); say.classList.remove('is-on'); if (sound && sound.on) sound.quiet(true); if (lamp) lamp.mouth(null); }
        function wait(ms) { return new Promise(function (done) { setTimeout(done, ms); }); }
        function side() { var left = spot.x + spot.w / 2 > window.innerWidth / 2; say.classList.toggle('is-left', left); say.classList.toggle('is-right', !left); me.classList.toggle('is-right', !left); me.classList.toggle('is-corner', now === 'corner'); say.classList.toggle('is-wide', !!speaking && Array.isArray(speaking.say)); say.style.setProperty('--room', Math.max(120, (left ? spot.x + spot.w * .08 : document.documentElement.clientWidth - spot.x - spot.w * .92) - 12) + 'px'); me.style.setProperty('--tall', (say.offsetHeight + 6) * BASE / spot.w + 'px'); if (knob.classList.contains('is-named') && !clear()) knob.classList.remove('is-named'); }
        /* The words of the button lie on no text of the page; in the small corner — on nothing guarded. */
        function clear() {
            var r = knob.getBoundingClientRect();
            if (now === 'corner' && guarded().some(function (g) { return cross(g, r, 4); })) return false;
            // A telephone has text everywhere: there the words of the button pass over it for a moment, like his own.
            if (now === 'corner' && small()) return true;
            return !Array.prototype.some.call(document.querySelectorAll('h1,h2,h3,p,li,summary,a,dd,dt,td'), function (el) {
                if (me.contains(el) || !el.offsetWidth || !el.innerText.trim() || !cross(el.getBoundingClientRect(), r, 4)) return false;
                var range = document.createRange(); range.selectNodeContents(el);
                return Array.prototype.some.call(range.getClientRects(), function (q) { return q.width && cross(q, r, 4); });
            });
        }
        /* At first the button of the sound tells its name, later its sign is enough. */
        function name() {
            if (loud || named || knob.hidden) return;
            knob.classList.add('is-named');
            if (!clear()) { knob.classList.remove('is-named'); return; }
            // Blocks of the page may still be coming to their places.
            setTimeout(function () { if (knob.classList.contains('is-named') && !clear()) knob.classList.remove('is-named'); }, 600);
            named = setTimeout(function () { knob.classList.remove('is-named'); }, 7000);
        }
        function dress() {
            var words = loud ? data.sound.off : data.sound.on;
            knob.classList.toggle('is-on', loud); knob.classList.remove('is-named');
            knob.querySelector('i').className = 'fas fa-volume-' + (loud ? 'up' : 'mute');
            knob.querySelector('span').textContent = words; knob.setAttribute('aria-label', words); knob.title = words;
        }
        /* A block has one phrase or several, one after another, each with its recording. */
        function phrases(block) { var ids = [].concat(block.voice || []); return [].concat(block.say || []).map(function (text, n) { return {text: text, id: ids[n]}; }); }
        /* The bubble has its whole size before the first word. On a telephone a long phrase goes by parts, in one place. */
        function write(text) {
            var pages = [''], list = [], parts = [];
            (text.match(/[^.!?…]+[.!?…]+\s*|[^.!?…]+$/g) || [text]).forEach(function (part) { parts = parts.concat(small() && part.length > 62 ? part.replace(/([,:]\s+)/g, '$1\n').replace(/\s(или\s)/g, ' \n$1').split('\n') : part); });
            parts.forEach(function (part) {
                var last = pages.length - 1;
                if (small() && pages[last] && (pages[last] + part).trim().length > 62) pages.push(part); else pages[last] += part;
            });
            say.textContent = '';
            pages.forEach(function (page, n) {
                var box = document.createElement('span'); if (n) box.className = 'is-off';
                page.trim().split(/\s+/).forEach(function (word, k) {
                    if (k) box.appendChild(document.createTextNode(' '));
                    var one = document.createElement('b'); one.textContent = word; one.className = 'is-next'; box.appendChild(one); list.push(one);
                });
                say.appendChild(box);
            });
            return list;
        }
        /* When every word begins, ms, without a recording; the last number is the end. */
        function pace(texts) {
            var at = 0, marks = texts.map(function (t) { var was = at; at += 130 + 85 * (t.match(/[аеёиоуыэюяaeiouy]/gi) || []).length + (/[.!?…]$/.test(t) ? 260 : /[,:;]$/.test(t) ? 120 : 0); return was; });
            return marks.concat(at);
        }
        /* With his last words he shows a button, when one is on the screen; no button — the other clip. */
        function gesture(end) {
            var y = spot.y + spot.w / 2, aim = Array.prototype.map.call(end.at ? document.querySelectorAll(end.at) : [], function (el) { return el.getBoundingClientRect(); }).filter(function (r) { return r.width && r.top >= 0 && r.bottom <= window.innerHeight; })
                .sort(function (a, b) { return Math.abs(a.top - y) - Math.abs(b.top - y); })[0];
            return aim ? aim.top < y ? 'point-up' : 'point-down' : end['else'];
        }
        async function tell(block) {
            var lines = phrases(block), mine = turn + 1, end = block.end;
            hush(); speaking = block; told[blocks.indexOf(block)] = true; remember(); mark(block);
            if (!lines.length) return;
            // The recordings come with the first word he has to say aloud.
            if (loud && !sound) sound = window.sxSceneSound ? window.sxSceneSound(data.voice) : null;
            if (loud && sound && !sound.on) { await sound.enable(1500, lines[0].id); if (turn !== mine) return; }
            if (lamp && end) lamp.load(['point-up', 'point-down', end['else']]);
            for (var n = 0; n < lines.length; n++) {
                var final = n === lines.length - 1, id = lines[n].id, aloud = loud && sound && sound.on && sound.has(id) && !mic;
                mark(block, n);
                if (await speak(lines[n].text, id, aloud, mine, final ? end : null) !== true) return;
                await wait(!final ? aloud ? 380 : 1100 : aloud ? small() ? 0 : 900 : 1500);
                if (turn !== mine) return;
            }
            say.classList.remove('is-on'); speaking = null; mark(null);
            if (lamp) lamp.be(rest());
        }
        async function speak(text, id, aloud, mine, end) {
            var list = write(text), texts = list.map(function (w) { return w.textContent; }), times = aloud ? sound.marks(id, texts) : pace(texts), now = null, clip = speaking.clip;
            side(); say.classList.toggle('is-on', !covers());
            if (lamp) lamp.be(aloud || !clip ? 'speak' : clip);
            var timers = list.map(function (word, k) {
                return setTimeout(function () {
                    if (turn !== mine) return;
                    if (now) now.classList.remove('is-now');
                    now = word; word.className = 'is-now';
                    if (word.parentNode.classList.contains('is-off')) Array.prototype.forEach.call(say.children, function (page) { page.classList.toggle('is-off', page !== word.parentNode); });
                    if (end && k === list.length - end.words && lamp) lamp.be(gesture(end));
                }, times[k]);
            });
            if (aloud) { sound.quiet(false); await sound.say(id, lamp ? lamp.mouth : null); } else await wait(times[times.length - 1]);
            if (turn !== mine) { timers.forEach(clearTimeout); return false; }
            if (now) now.classList.remove('is-now');
            if (lamp && aloud && !end) lamp.be(clip || 'idle');
            return true;
        }
        function trail(p, dx) {
            if (!field) return;
            for (var i = 0; i < 12; i++) { var t = TONES[i % 4], x = p.x + p.w * (.25 + rnd() * .5), y = p.y + p.w * (.3 + rnd() * .6); field.spark({x: x, y: y, r: t[0], g: t[1], b: t[2], a: .9, size: 2.5, drift: 0}, {x: x - dx * .04 + (rnd() - .5) * 40, y: y + 14 + rnd() * 44, r: t[0], g: t[1], b: t[2], a: 0, size: 1, drift: 0}, 0, .5 + rnd() * .6, (rnd() - .5) * .5); }
        }
        function light(on) { if (!canvas || !field) return; clearTimeout(late); if (on) { canvas.hidden = false; field.size(window.innerWidth, window.innerHeight); field.start(); } else late = setTimeout(function () { field.stop(); canvas.hidden = true; }, 1200); }
        function away(yes) { document.dispatchEvent(new CustomEvent('sx-companion', {detail: {away: yes}})); }
        function wake() {
            if (lamp || still) return;
            lamp = window.sxMascot(me.querySelector('.sx-mascot')); lamp.be('idle'); lamp.run(true); lamp.glow(.1);
            field = canvas && window.sxPoints ? window.sxPoints(canvas, 0, 700) : null;
            if (field) field.onlost(function () { field = null; canvas.hidden = true; });
        }
        function land(place) {
            now = place; flying = false; light(false);
            if (place === 'home') { me.hidden = true; away(false); if (lamp) lamp.run(false); return; }
            var p = where(place) || where('corner');
            put(p, 0, typeof place === 'object');
            if (speaking) { side(); say.classList.toggle('is-on', !covers()); } else if (lamp) lamp.be(rest());
            side(); name();
            // The page may have gone further meanwhile.
            plan(60);
        }
        function go(place) {
            var out = now === 'home', from = out ? where('home') : spot;
            if (typeof now === 'object') from = where(now) || from;
            // The section is the same — he finishes his word on the way.
            if (place === 'home' || !speaking || (read() !== speaking && (read() || past(speaking)))) hush();
            if (still) { me.hidden = place === 'home'; now = place; if (place !== 'home') { put(where('corner'), 0, false); plan(400); } return; }
            flying = true; say.classList.remove('is-on');
            if (out) { me.hidden = false; wake(); away(true); }
            if (!from) from = where('corner');
            // From beyond the edge he comes in from the edge itself.
            from = {x: from.x, w: from.w, y: Math.max(-from.w * RATIO, Math.min(window.innerHeight, from.y))};
            var last = where(place) || where('corner'), ms = Math.max(520, Math.min(900, 420 + Math.hypot(last.x - from.x, last.y - from.y) * .5)), t0 = performance.now(), lap = 0;
            if (lamp) { lamp.run(true); if (!speaking) lamp.be('idle'); }
            light(true);
            (function frame() {
                // The place moves with the page: he aims at where it is now.
                last = where(place) || last;
                var k = Math.min(1, (performance.now() - t0) / ms), e = 1 - Math.pow(1 - k, 3), dx = last.x - from.x, dy = last.y - from.y, lift = Math.min(110, Math.abs(dx) * .22) * Math.sin(Math.PI * e);
                put({x: from.x + dx * e, y: from.y + dy * e - lift, w: from.w + (last.w - from.w) * e}, (dx < 0 ? -1 : 1) * Math.min(18, Math.abs(dx) / 12) * Math.sin(Math.PI * k), false);
                if (k < .92 && lap++ % 2 === 0) trail(spot, dx);
                if (k < 1) requestAnimationFrame(frame); else land(place);
            }());
        }
        function look() {
            timer = 0;
            if (flying || document.querySelector('dialog[open]')) return;
            var next = choose();
            if (next !== now) { go(next); return; }
            if (now === 'home') return;
            if (now === 'corner') put(where('corner'), 0, false);
            var block = read(); last = block || last;
            if (speaking && block !== speaking && (block || past(speaking))) { hush(); if (lamp) lamp.be('idle'); }
            if (!block || !block.say || speaking || told[blocks.indexOf(block)]) return;
            // A page being scrolled is not talked over.
            var calm = performance.now() - moved;
            if (calm < 420) { plan(440 - calm); return; }
            // His words would lie on a price or a button: he waits for a better moment.
            write(phrases(block)[0].text); side();
            if (covers()) plan(700); else tell(block);
        }
        function plan(ms) { if (!timer) timer = setTimeout(look, ms); }

        /* A price or a button has moved under him: he gives way. */
        function aside() {
            if (now === 'corner' && !flying) put(where('corner'), 0, false);
            if (say.classList.contains('is-on') && covers()) say.classList.remove('is-on');
        }
        // Blocks that come with a movement of their own are looked at again when they have come.
        document.addEventListener('transitionend', function (event) { if (/^(transform|translate)$/.test(event.propertyName) && now !== 'home' && !me.contains(event.target) && event.target !== me && event.target.closest('[data-sx-reveal]')) aside(); });
        window.addEventListener('scroll', function () {
            moved = performance.now(); plan(130);
            aside();
            if (knob.classList.contains('is-named') && now === 'corner' && !clear()) knob.classList.remove('is-named');
        }, {passive: true});
        window.addEventListener('resize', function () { if (typeof now === 'object') { var p = where(now); if (p && !flying) put(p, 0, true); } plan(150); });
        // Questions open, pictures come: the page grows and his place moves.
        if (window.ResizeObserver) new ResizeObserver(function () { if (typeof now === 'object' && !flying) { var p = where(now); if (p) put(p, 0, true); } plan(150); }).observe(document.body);
        function watch() {
            var live = !document.hidden && !document.querySelector('dialog[open]');
            if (!live) hush();
            if (lamp && now !== 'home') { lamp.run(live); if (live) lamp.be(rest()); }
        }
        document.addEventListener('visibilitychange', watch);
        document.addEventListener('toggle', function (event) { if (event.target.matches('dialog')) { watch(); plan(80); } }, true);
        document.addEventListener('sx-companion-act', function (event) {
            acts[event.detail.in] = event.detail.clip;
            if (lamp && now !== 'home' && !flying && !speaking) lamp.be(rest());
        });
        mark(null);
        // The sound is one for the page: turned on in the scene, off — by the scene or by the button beside him.
        document.addEventListener('sx-scene-sound', function (event) {
            loud = event.detail.on; dress();
            // Turned on by a click, he says aloud what was only written; a choice kept from the last page starts nothing anew.
            if (loud && event.detail.fresh) { told = {}; remember(); }
            if (!loud) { if (sound && sound.on) sound.disable(); hush(); }
        });
        // Turned on here, he says the word of this very section, whether or not it has been read.
        knob.addEventListener('click', async function () {
            if (loud) { document.dispatchEvent(new CustomEvent('sx-scene-sound', {detail: {on: false, by: 'companion'}})); return; }
            var block = read() || last || nearest();
            sound = sound || window.sxSceneSound(data.voice);
            knob.setAttribute('aria-busy', 'true');
            // The scene wakes its own sound by the same click.
            document.dispatchEvent(new CustomEvent('sx-scene-sound-wake'));
            var ok = await sound.enable(4000, block && phrases(block)[0].id);
            knob.removeAttribute('aria-busy');
            if (!ok) return;
            document.dispatchEvent(new CustomEvent('sx-scene-sound', {detail: {on: true, by: 'companion', fresh: true}}));
            if (block && now !== 'home' && !flying) tell(block);
        });
        dress(); knob.hidden = !window.sxSceneSound || !(window.AudioContext || window.webkitAudioContext) || !Object.keys(data.voice).length;
        document.addEventListener('sx-voice', function (event) { mic = !!event.detail.on; if (mic) hush(); });
        if (document.readyState === 'complete') plan(400); else window.addEventListener('load', function () { plan(400); });
    }
    function scan() { document.querySelectorAll('[data-sx-companion]').forEach(init); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); else scan();
}());
