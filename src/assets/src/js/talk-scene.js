/* The first screen of a product with an assistant (widgets/TalkScene). The mascot greets the visitor and asks of his business, word after word, as in captions
   of a short video; then points at the buttons. Silence — he goes on: his words crumble into light, the light becomes a work of the studio. Runs while the
   section is on screen (DemoAsset). Sound and voice — only after the button (SceneSoundAsset).
   Two things go on at once and never wait for each other: the works turn one into another, the mascot talks and flies to the button. Nothing is ever empty. */
(function () {
    'use strict';
    var TONES = [[.65, .87, .345], [.937, .843, .25], [.392, .863, .859], [1, 1, 1]], KEY = 'sx-scene-sound', ASKED = 'sx-scene-asked', rnd = Math.random;

    function init(root) {
        var data = JSON.parse(root.querySelector('script[type="application/json"]').textContent), rounds = data.rounds, lines = Object.keys(data.lines), words = Object.assign({}, data.greeting, data.lines, data.call), CALL = Object.keys(data.call)[0];
        function find(name) { return root.querySelector('.sx-talk-scene__' + name); }
        var shot = find('shot'), stage = find('stage'), lampBox = find('mascot'), note = find('note'), say = find('say'), button = find('sound'), actions = find('actions'), copy = find('copy'), corners = root.querySelectorAll('.sx-talk-scene__corner');
        var small = window.innerWidth < 768, lamp = null, field = null, sound = null, h = null, run = 0, now = 0, box = {}, told = {}, mic = false, gone = false, asked = false;

        function on(el, yes) { el.classList.toggle('is-off', !yes); }
        function src(n) { return small ? rounds[n].small : rounds[n].image; }
        function picture(url) { return new Promise(function (done) { var image = new Image(); image.onload = function () { done(image); }; image.onerror = function () { done(null); }; image.src = url; }); }

        /* Places, in pixels of the section */
        function measure() { var r = root.getBoundingClientRect(), c = copy.getBoundingClientRect(); box = {w: r.width, h: r.height, clear: window.innerWidth > 991 ? c.right - r.left : 0}; if (field) field.size(box.w, box.h); }
        function place(el) { var a = el.getBoundingClientRect(), b = root.getBoundingClientRect(); return {x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height}; }
        function quad() { return Array.prototype.map.call(corners, function (c) { var p = place(c); return [p.x, p.y]; }); }
        function inside(q, u, v) {
            var x0 = q[0][0] + (q[1][0] - q[0][0]) * u, y0 = q[0][1] + (q[1][1] - q[0][1]) * u, x1 = q[2][0] + (q[3][0] - q[2][0]) * u, y1 = q[2][1] + (q[3][1] - q[2][1]) * u;
            return [x0 + (x1 - x0) * v, y0 + (y1 - y0) * v];
        }
        function heart() { var p = place(lampBox); return {x: p.x + p.w / 2, y: p.y + p.h * .46, r: p.w * .17}; }

        /* Where points gather: each of these gives a function "number of a point → its place, colour and size" */
        function bulb(c) { c = c || heart(); return function () { var a = rnd() * 6.283, k = Math.sqrt(rnd()) * c.r; return {x: c.x + Math.cos(a) * k, y: c.y + Math.sin(a) * k, r: .8, g: 1, b: .5, a: 0, size: 2.4, drift: 0}; }; }
        function pixels(w, high, draw) { var c = document.createElement('canvas'), x = c.getContext('2d', {willReadFrequently: true}); c.width = w; c.height = high; draw(x); return x.getImageData(0, 0, w, high).data; }
        function mosaic(image) {
            var q = quad(), w = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]), high = Math.hypot(q[2][0] - q[0][0], q[2][1] - q[0][1]), cols = Math.floor(Math.sqrt(field.count * w / high)), rows = Math.floor(field.count / cols);
            var p = pixels(cols, rows, function (x) { x.imageSmoothingQuality = 'high'; x.drawImage(image, 0, 0, cols, rows); });
            return function (i) {
                var col = i % cols, row = Math.min(rows - 1, Math.floor(i / cols)), o = (row * cols + col) * 4, z = inside(q, (col + .5) / cols, (row + .5) / rows);
                return {x: z[0], y: z[1], r: p[o] / 255, g: p[o + 1] / 255, b: p[o + 2] / 255, a: 1, size: w / cols + .9, drift: 0, v: row / rows};
            };
        }
        /* The bubble as it is seen: its shape and every word in its place. */
        function letters() {
            var p = place(say), origin = say.getBoundingClientRect(), style = getComputedStyle(say), w = Math.ceil(p.w), high = Math.ceil(p.h), list = [], step = Math.max(1.4, Math.sqrt(p.w * p.h / field.count));
            if (!w || !high) return list;
            var seen = pixels(w, high, function (x) {
                x.fillStyle = style.backgroundColor; x.beginPath(); if (x.roundRect) x.roundRect(0, 0, w, high, Math.min(high / 2, parseFloat(style.borderTopLeftRadius))); else x.rect(0, 0, w, high); x.fill();
                x.textBaseline = 'middle';
                say.querySelectorAll('[data-word]').forEach(function (word) { var s = getComputedStyle(word), a = word.getBoundingClientRect(); x.fillStyle = s.color; x.font = s.fontWeight + ' ' + s.fontSize + ' ' + s.fontFamily; x.fillText(word.textContent, a.left - origin.left, a.top - origin.top + a.height / 2); });
            });
            for (var y = step / 2; y < high; y += step) for (var i = step / 2; i < w; i += step) { var o = (Math.floor(y) * w + Math.floor(i)) * 4; if (seen[o + 3] > 100) list.push({x: p.x + i, y: p.y + y, r: seen[o] / 255, g: seen[o + 1] / 255, b: seen[o + 2] / 255, a: 1, size: step + .7, drift: 0}); }
            return list;
        }
        /* Points are drawn while something flies; a work that stands is an ordinary picture. */
        var shine = 0, rest = 0;
        function light(ms) {
            if (!field) return;
            field.fade(1); shine = Math.max(shine, performance.now() + ms);
            clearTimeout(rest); rest = setTimeout(function () { if (field) field.fade(0); }, shine - performance.now());
        }
        /* From work to work: almost a half of the points change places, the others change colour. */
        var places = null;
        function mixed() {
            if (places) return places;
            places = new Int32Array(field.count); var some = [];
            for (var i = 0; i < field.count; i++) { places[i] = i; if (rnd() < .45) some.push(i); }
            for (var n = some.length - 1; n > 0; n--) { var k = Math.floor(rnd() * (n + 1)), x = places[some[n]]; places[some[n]] = places[some[k]]; places[some[k]] = x; }
            return places;
        }

        function label(n) {
            var r = rounds[n], a = note.querySelector('a');
            a.href = r.url; a.querySelector('strong').textContent = r.name; a.querySelector('span').textContent = ', ' + r.what;
            shot.alt = data.note + ': ' + r.name + ', ' + r.what;
        }
        /* Work n takes its place: out of the mascot (from = null) or out of the work that stood there. About a second and a half. */
        async function show(n, wait, from) {
            var image = await picture(src(n)), old = from && field ? await picture(src(from.n)) : null;
            await wait(0);
            if (!image) return;
            if (sound) sound.build();
            if (field) {
                var to = mosaic(image), was = old ? mosaic(old) : null, heartless = was ? null : bulb(), c = heart(), move = was ? mixed() : null;
                field.set(function (i, put) {
                    if (was) { var a = was(i); put(i, a, to(move[i]), a.v * .18 + rnd() * .16, .62 + rnd() * .3, (rnd() - .5) * 1.3); return; }
                    var t = to(i); put(i, heartless(), t, Math.hypot(t.x - c.x, t.y - c.y) / 2400 + rnd() * .2, .55 + rnd() * .35, (rnd() - .3) * 1.1);
                });
                light(1900);
            }
            on(note, false);
            if (field) { on(shot, false); await wait(960); } else await wait(60);
            shot.hidden = false; shot.src = image.src;
            if (shot.decode) await shot.decode().catch(function () { /* it will be drawn a moment later */ });
            await wait(0);
            label(n); on(shot, true); on(note, true);
            await wait(330);
            // Under the picture the points go out: the light of a flight must not bring them back.
            if (field) field.set(function (i, put) { var t = to(i); t.a = 0; put(i, t, t, 0, .01, 0); });
        }

        /* Words of the bubble. All of them take their places at once, so it never changes its size; a screen reader has the whole of it at once too. */
        function write(ids) {
            var full = document.createElement('span'), seen = document.createElement('span');
            full.className = 'sx-talk-scene__full'; full.textContent = ids.map(function (id) { return words[id]; }).join(' ');
            seen.setAttribute('aria-hidden', 'true');
            ids.forEach(function (id, n) {
                var part = document.createElement(n && n === ids.length - 1 ? 'strong' : 'span'); part.dataset.say = id;
                words[id].split(' ').forEach(function (word) { var s = document.createElement('span'); s.dataset.word = ''; s.className = 'is-next'; s.textContent = word; part.appendChild(s); part.appendChild(document.createTextNode(' ')); });
                seen.appendChild(part);
            });
            say.replaceChildren(full, seen); say.classList.remove('is-waiting', 'is-gone'); on(say, true);
        }
        /* When every word begins, ms: as the recording tells, even in silence; no recording — by the sounds of the words. The last number is the end. */
        function pace(id, texts) {
            var marks = data.voice[id] && data.voice[id].marks;
            if (!marks || marks.length !== texts.length) { var at = 0; marks = texts.map(function (t) { var was = at; at += 130 + 85 * (t.match(/[аеёиоуыэюяaeiouy]/gi) || []).length + (/[.!?…]$/.test(t) ? 220 : /[,:;]$/.test(t) ? 120 : 0); return was; }); return marks.concat(at); }
            return marks.concat(marks[marks.length - 1] + 160 + 110 * (texts[texts.length - 1].match(/[аеёиоуыэюяaeiouy]/gi) || []).length);
        }
        /* One phrase: aloud — by the recording, in silence — at the same pace and a little to read to the end. */
        async function utter(id, wait, follow, again) {
            var list = Array.prototype.slice.call(say.querySelectorAll('[data-say="' + id + '"] [data-word]')), last = null;
            function step(n) { if (last) last.classList.remove('is-now'); last = list[n]; if (last) { last.classList.remove('is-next'); last.classList.add('is-now'); } }
            function all() { list.forEach(function (w) { w.classList.remove('is-next', 'is-now'); }); }
            try {
                if (sound && sound.on && sound.has(id) && (again || !told[id])) {
                    told[id] = true;
                    if (follow) lamp.be('speak');
                    var timers = sound.marks(id, list.map(function (w) { return w.textContent; })).map(function (ms, n) { return setTimeout(step, ms, n); });
                    var spoken = await sound.say(id, follow ? lamp.mouth : null);
                    timers.forEach(clearTimeout);
                    if (spoken) { all(); await wait(0); return; }
                }
                if (sound) sound.note();
                var times = pace(id, list.map(function (w) { return w.textContent; }));
                for (var n = 0; n < list.length; n++) { step(n); await wait(times[n + 1] - times[n]); }
                await wait(350);
            } finally { all(); }
        }
        /* He moves to his place slowly; light flies at once to where he will be. */
        function pose(hello) {
            if (stage.classList.contains('is-hello') === hello) return heart();
            lampBox.style.transition = 'none'; stage.classList.toggle('is-hello', hello);
            var there = heart();
            stage.classList.toggle('is-hello', !hello); lampBox.getBoundingClientRect(); lampBox.style.transition = ''; stage.classList.toggle('is-hello', hello);
            return there;
        }
        /* ---------- "Shall we begin?": he flies to the button, says it on the way and points at it ---------- */
        var away = null;
        /* Where he hangs by the button without covering anything: under it, where there is room, else beside; on a narrow screen — over it. null — no room, or the button is not seen. */
        function perch() {
            var main = place(actions.firstElementChild), all = place(actions), seen = actions.firstElementChild.getBoundingClientRect(), last = Array.prototype.filter.call(actions.children, function (e) { return e.offsetWidth; }).pop(), end = place(last);
            if (seen.top < 60 || seen.bottom > window.innerHeight) return null;
            if (window.innerWidth < 992) { var s = Math.min(112, box.w * .27); return {clip: 'point-down', w: s, x: main.x + main.w - s * .95, y: main.y - s * 1.068 - 4, side: 'left'}; }
            var room = Math.min(box.h, window.innerHeight - root.getBoundingClientRect().top) - (all.y + all.h) - 14, w = Math.min(176, room / 1.068);
            if (w >= 104) return {clip: 'point-up', w: w, x: main.x + main.w * .5 + w * .62, y: all.y + all.h + 10, side: 'right'};
            w = Math.min(150, place(stage).x - (end.x + end.w) + 30);
            return w >= 84 ? {clip: 'point', w: w, x: end.x + end.w + 14, y: main.y + main.h / 2 - w * .78, side: 'right'} : null;
        }
        /* His own place stays in the layout; the flight is a shift, a size and a lean over it. */
        function lean(to, turn) { var st = place(stage), w = lampBox.offsetWidth, h = lampBox.offsetHeight; return {x: to.x + to.w / 2 - st.x - lampBox.offsetLeft - w / 2, y: to.y + to.w * h / w / 2 - st.y - lampBox.offsetTop - h / 2, s: to.w / w, turn: turn || 0}; }
        function sit(v) { lampBox.style.transform = v ? 'translate(' + v.x + 'px,' + v.y + 'px) scale(' + v.s + ') rotate(' + v.turn + 'deg)' : ''; }
        /* By an arc, with a soft stop; he leans to where he flies and leaves a trail. */
        function fly(from, to, ms, id) {
            return new Promise(function (done) {
                var t0 = performance.now(), dx = to.x - from.x, dy = to.y - from.y, under = window.innerWidth > 991, lift = under ? 0 : Math.min(90, Math.hypot(dx, dy) * .3), lap = 0;
                (function frame() {
                    if (id !== run) { done(); return; }
                    var k = Math.min(1, (performance.now() - t0) / ms), e = 1 - Math.pow(1 - k, 3), up = Math.sin(Math.PI * e), speed = Math.sin(Math.PI * k);
                    // Beside the text he goes round it from below: down first, then aside; back — the other way about.
                    var ey = !under ? e : dy > 0 ? 1 - Math.pow(1 - k, 6) : k * k * (3 - 2 * k) * k, es = under && dy > 0 ? ey : e;
                    sit({x: from.x + dx * e, y: from.y + dy * ey - lift * up, s: from.s + (to.s - from.s) * es, turn: from.turn + (to.turn - from.turn) * e + (dx < 0 ? -1 : 1) * 17 * speed});
                    if (field && k < .93 && lap++ % 2 === 0) {
                        light(1500); var c = heart();
                        for (var i = 0; i < 16; i++) { var t = TONES[i % 4], a = rnd() * 6.283, far = rnd() * c.r * 2.2, x = c.x + Math.cos(a) * far, y = c.y + Math.sin(a) * far; field.spark({x: x, y: y, r: t[0], g: t[1], b: t[2], a: .95, size: 2.6, drift: 0}, {x: x - dx * .05 + (rnd() - .5) * 46, y: y + 18 + rnd() * 50, r: t[0], g: t[1], b: t[2], a: 0, size: 1, drift: 0}, 0, .55 + rnd() * .7, (rnd() - .5) * .5); }
                    }
                    if (k < 1) requestAnimationFrame(frame); else done();
                }());
            });
        }
        /* His words go with him. */
        function follow(to) {
            stage.classList.toggle('is-away', !!to);
            if (!to) { say.style.left = say.style.top = ''; return; }
            var o = place(say.offsetParent), w = say.offsetWidth, x = to.side === 'right' ? to.x + to.w * .98 : to.x - w - 4;
            say.style.left = Math.max(14, x) - o.x + 'px'; say.style.top = to.y - o.y + to.w * (to.side === 'right' ? .34 : .2) + 'px';
        }
        function held() { return actions.matches(':hover') || actions.contains(document.activeElement); }
        async function call(wait) {
            var to = perch(), id = run;
            if (!to) return;
            // His place by the works first: the flight begins where he stands.
            pose(false);
            var goal = lean(to), home = {x: 0, y: 0, s: 1, turn: 0};
            away = to;
            try {
                lampBox.style.transition = 'none'; on(say, false);
                var flight = fly(home, goal, 820, id);
                await wait(330);
                write([CALL]); follow(to); lamp.be(to.clip); lamp.glow(.3);
                actions.classList.add('is-called');
                await Promise.all([utter(CALL, wait), flight]);
                await wait(2100); on(say, false);
                while (held()) await wait(250);
                actions.classList.remove('is-called'); lamp.be('idle');
                await fly(goal, home, 760, id);
                await wait(0);
            } finally {
                actions.classList.remove('is-called');
                if (id === run || away === to) { away = null; sit(null); follow(null); lampBox.style.transition = ''; on(say, false); }
            }
            lamp.glow(.15);
        }
        /* The whole acquaintance in one recording ("intro"), by its marks. */
        async function introduce(wait) {
            var list = Array.prototype.slice.call(say.querySelectorAll('[data-word]')), id = run, last = -1;
            function step(n) { if (id !== run || n <= last) return; if (last >= 0) list[last].classList.remove('is-now'); for (var i = last + 1; i <= n; i++) list[i].classList.remove('is-next'); list[n].classList.add('is-now'); last = n; }
            function all() { list.forEach(function (w) { w.classList.remove('is-next', 'is-now'); }); }
            var texts = list.map(function (w) { return w.textContent; });
            try {
                if (sound && sound.on && sound.has('intro')) {
                    lamp.be('speak');
                    var timers = sound.marks('intro', texts).map(function (ms, n) { return setTimeout(step, ms, n); }), spoken = await sound.say('intro', lamp.mouth);
                    timers.forEach(clearTimeout); await wait(0);
                    if (spoken) return;
                }
                var times = pace('intro', texts);
                for (var n = Math.max(0, last); n < list.length; n++) { step(n); if (n === 5) lamp.be('speak'); await wait(times[n + 1] - times[n]); }
                await wait(300);
            } finally { all(); }
        }
        /* The first visit: «I can speak, turn the sound on». The button is pressed — play() begins anew, aloud; not pressed, or the visitor goes on — the scene goes on in text. */
        function strange() { try { return !!data.ask && localStorage.getItem(KEY) === null && localStorage.getItem(ASKED) === null; } catch (e) { return false; } }
        async function ask(wait) {
            var from = window.scrollY, left = 5300, list, times;
            function going() { return Math.abs(window.scrollY - from) < 40 && !document.querySelector('dialog[open]'); }
            asked = true; try { localStorage.setItem(ASKED, '1'); } catch (e) { /* asked again next time */ }
            words['sound-plea'] = small && data.ask.short || data.ask.text;
            pose(true); write(['sound-plea']); lamp.be('hello'); lamp.glow(.2); lamp.load(['point']);
            list = Array.prototype.slice.call(say.querySelectorAll('[data-word]')); times = pace('sound-plea', list.map(function (w) { return w.textContent; }));
            stage.classList.add('is-asking');
            try {
                // While the sound is being turned on he does not go on in text.
                for (var at = 0, n = 0, t0; going() && (at < left || button.getAttribute('aria-busy')); at += Math.min(250, performance.now() - t0)) {
                    if (n < list.length && at >= times[n]) { if (n) list[n - 1].classList.remove('is-now'); list[n].classList.remove('is-next'); list[n].classList.add('is-now'); if (n === list.length - 2) lamp.be('point'); n++; }
                    else if (n === list.length && at > times[n]) list[n - 1].classList.remove('is-now');
                    t0 = performance.now(); await wait(50);
                }
                on(say, false); await wait(200);
            } finally { stage.classList.remove('is-asking'); }
        }
        async function greet(wait) {
            var ids = Object.keys(data.greeting), whole = !!data.voice.intro, loud = sound && sound.on;
            // He has said hello already.
            words[ids[0]] = asked && !loud && data.ask.hello || data.greeting[ids[0]];
            pose(true); write(ids); lamp.glow(.2);
            if (!loud) lamp.be(asked ? 'speak' : 'hello');
            await wait(150);
            if (whole) await introduce(wait);
            else for (var n = 0; n < ids.length; n++) { await utter(ids[n], wait, true, true); if (!n) lamp.be('speak'); }
            await wait(180);
        }
        /* The words of the bubble crumble, the light goes into him and comes out as the first work. */
        async function first(wait) {
            write([lines[0]]); lamp.be('speak');
            var said = utter(lines[0], wait, true), ends = pace(lines[0], words[lines[0]].split(' ')).pop();
            await wait(Math.max(500, ends - 250));
            // The end of the phrase and the light go together.
            var points = field ? letters() : [], into = bulb(pose(false));
            lamp.be('think'); lamp.glow(.6);
            if (sound) sound.crumble();
            if (field) { light(1500); field.set(function (i, put) { if (i < points.length) put(i, points[i], into(), rnd() * .3, .5 + rnd() * .25, .4 + rnd() * .5); }); say.classList.add('is-gone'); }
            on(say, false);
            await wait(520);
            lamp.be('idea'); lamp.glow(1); if (sound) sound.idea();
            await Promise.all([show(now, wait, null), said.catch(function () { /* the round is over */ })]);
            lamp.be('idle'); lamp.glow(.15);
        }
        /* The works, one after another, for ever. Tells how many have been shown. */
        async function works(wait, shown) {
            for (;;) {
                shown();
                await wait(3300);
                var was = {n: now}; now = (now + 1) % rounds.length;
                picture(src((now + 1) % rounds.length));
                await show(now, wait, was);
            }
        }
        async function play(hello) {
            var id = ++run, count = 0, told2 = 0;
            // Every pause asks whether another round has begun meanwhile.
            async function wait(ms) { if (ms) await h.wait(ms); if (id !== run) throw null; }
            async function until(n) { while (count < n) await wait(60); }
            try {
                away = null; sit(null); follow(null); lampBox.style.transition = '';
                on(shot, false); on(note, false); actions.classList.remove('is-called');
                picture(src(now)); picture(src((now + 1) % rounds.length));
                if (hello && sound && !sound.on && strange()) await ask(wait);
                if (hello) await greet(wait);
                await first(wait);
                // From here the works go by themselves; he speaks in their time: after two of them — to the button, after two more — a word, and round again.
                works(wait, function () { count++; }).catch(function (stopped) { if (stopped) throw stopped; });
                for (var next = 2; ; next += 2) {
                    await until(next); await wait(900);
                    if (told2++ % 2 && lines.length > 1) {
                        var line = lines[1 + (told2 / 2 - 1) % (lines.length - 1)];
                        write([line]); stage.classList.add('is-telling'); lamp.be('speak');
                        try { await utter(line, wait, true); lamp.be('idle'); await wait(1300); } finally { on(say, false); stage.classList.remove('is-telling'); }
                    } else await call(wait);
                }
            } catch (stopped) { if (stopped) throw stopped; }
        }

        function state() {
            var live = root.dataset.sxRunning === 'true' && !document.querySelector('dialog[open]');
            if (sound) sound.quiet(!live || mic || gone);
            if (field) field[live ? 'start' : 'stop']();
            if (lamp) lamp.run(live && !gone);
        }
        /* The button of the sound. The choice is kept in this browser; a browser that wants a click first is not argued with: text and the button. */
        function keep(yes) { try { if (yes === undefined) return localStorage.getItem(KEY) === '1'; localStorage.setItem(KEY, yes ? '1' : '0'); } catch (e) { /* no storage */ } return false; }
        function dress(yes) { if (yes === undefined) yes = sound.on; button.classList.toggle('is-on', yes); button.querySelector('span').textContent = yes ? data.sound.off : Object.keys(data.voice).length ? data.sound.voice : data.sound.on; }
        function shout(yes, fresh) { document.dispatchEvent(new CustomEvent('sx-scene-sound', {detail: {on: yes, by: 'scene', fresh: !!fresh}})); }
        function hear() {
            sound = window.sxSceneSound ? window.sxSceneSound(data.voice) : null;
            if (!sound) return null;
            dress(); button.hidden = false;
            button.addEventListener('click', async function () {
                if (sound.on) { shout(false); return; }
                button.setAttribute('aria-busy', 'true');
                var ok = await sound.enable(4000);
                button.removeAttribute('aria-busy');
                if (!ok) return;
                keep(true); told = {}; dress(); state(); shout(true, true);
                if (field) field.fade(0);
                play(true);
            });
            // A page that turns the microphone on says so: it must not hear the page.
            document.addEventListener('sx-voice', function (event) { mic = !!event.detail.on; state(); });
            // One sound for the page: Companion may turn it off too.
            document.addEventListener('sx-scene-sound', function (event) {
                if (event.detail.by === 'scene') return;
                if (event.detail.on) { keep(true); told = {}; } else { if (sound.on) sound.disable(); keep(false); }
                dress(event.detail.on);
            });
            document.addEventListener('sx-scene-sound-wake', function () { sound.quiet(true); sound.enable(4000).then(function () { dress(); state(); }); });
            // He has gone down the page (Companion).
            document.addEventListener('sx-companion', function (event) { gone = event.detail.away; root.classList.toggle('is-left', gone); state(); });
            return keep() ? sound.enable(300).then(function (ok) { dress(); if (ok) shout(true); }) : null;
        }
        window.sxDemo.register('sx-talk-scene', async function (helpers) {
            if (!root.contains(helpers.root)) return;
            if (navigator.connection && navigator.connection.saveData) { say.classList.remove('is-waiting'); return; }
            // The first screen first: the scene wakes up when the page has come.
            if (document.readyState !== 'complete') await new Promise(function (done) { window.addEventListener('load', done, {once: true}); });
            if (document.fonts) await document.fonts.ready;
            h = helpers;
            lamp = window.sxMascot(lampBox); lamp.be('hello');
            field = window.sxPoints(find('light'), small ? 9000 : 26000, 1500);
            if (field) { field.onlost(function () { field = null; play(); }); field.fade(0); }
            measure();
            new ResizeObserver(function () { measure(); if (away) { var to = perch(); if (to) { away = to; sit(lean(to)); follow(to); } } }).observe(root);
            new MutationObserver(state).observe(root, {attributes: true, attributeFilter: ['data-sx-running']});
            // A window over the page: nobody sees the scene.
            document.addEventListener('toggle', state, true);
            state();
            await hear();
            state();
            // The next clip is always there before its turn.
            setTimeout(function () { lamp.load(['speak', 'think', 'idea', 'idle', window.innerWidth > 991 ? 'point-up' : 'point-down']); }, 250);
            play(true);
        });
    }
    function scan() { document.querySelectorAll('.sx-talk-scene').forEach(init); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); else scan();
}());
