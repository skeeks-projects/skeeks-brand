/* The mascot says a few phrases where he stands (widgets/MascotSay). window.sxMascotSay(element) → play(ids, whole), tell(text, clip), stop().
   Nothing is loaded before the first play(); the sound — only when it is on for the page or after the button. */
(function () {
    'use strict';
    var KEY = 'sx-scene-sound', made = new WeakMap();

    function init(root) {
        var data = JSON.parse(root.dataset.sxMascotSay), full = root.querySelector('.sx-mascot-say__full'), words = root.querySelector('.sx-mascot-say__words'), knob = root.querySelector('.sx-mascot-say__sound');
        var still = window.matchMedia('(prefers-reduced-motion:reduce)').matches || (navigator.connection && navigator.connection.saveData), voices = Object.keys(data.voice);
        var lamp = null, sound = null, turn = 0, ids = [], mic = false, saying = false, open = false;

        function chosen() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
        function choose(yes) { try { localStorage.setItem(KEY, yes ? '1' : '0'); } catch (e) { /* no storage: till the page is left */ } }
        function be(clip) { if (lamp) lamp.be(clip); }
        function wake() { open = true; if (still) return; if (!lamp && window.sxMascot) lamp = window.sxMascot(root.querySelector('.sx-mascot')); if (lamp) lamp.run(true); }
        function dress(on) {
            knob.hidden = !voices.length || !window.sxSceneSound || !(window.AudioContext || window.webkitAudioContext) || !ids.some(function (id) { return data.voice[id]; });
            knob.classList.toggle('is-on', on); knob.querySelector('i').className = 'fas fa-volume-' + (on ? 'up' : 'mute'); knob.querySelector('span').textContent = on ? data.sound.off : data.sound.on;
        }
        /* A phrase as words, each by itself; the whole of it goes to a screen reader at once. */
        function write(text) {
            var line = document.createElement('p'), list = [];
            text.trim().split(/\s+/).forEach(function (word, n) { var b = document.createElement('b'); b.textContent = word; if (n) line.appendChild(document.createTextNode(' ')); line.appendChild(b); list.push(b); });
            words.appendChild(line);
            return {line: line, list: list};
        }
        function pace(texts) {
            var at = 0, marks = texts.map(function (t) { var was = at; at += 130 + 85 * (t.match(/[аеёиоуыэюяaeiouy]/gi) || []).length + (/[.!?…]$/.test(t) ? 260 : /[,:;]$/.test(t) ? 120 : 0); return was; });
            return marks.concat(at);
        }
        function wait(ms) { return new Promise(function (done) { setTimeout(done, ms); }); }
        function lay(whole) {
            words.textContent = ''; root.classList.toggle('is-whole', whole); root.classList.add('is-ready');
            var lines = ids.map(function (id, n) { var one = write(data.lines[id].text); one.id = id; if (!whole) { one.line.classList.toggle('is-off', n > 0); one.list.forEach(function (b) { b.className = 'is-next'; }); } return one; });
            full.textContent = ids.map(function (id) { return data.lines[id].text; }).join(' ');
            return lines;
        }
        function hush() { turn++; saying = false; if (sound) sound.quiet(true); if (lamp) lamp.mouth(null); }
        async function go(loud) {
            hush();
            var mine = turn, lines = lay(false);
            saying = true;
            if (loud) {
                sound = sound || window.sxSceneSound(data.voice);
                if (sound && !sound.on) await sound.enable(1500, ids[0]);
                if (turn !== mine) return;
                if (sound) sound.quiet(mic);
            }
            for (var n = 0; n < lines.length; n++) {
                var one = lines[n], line = data.lines[one.id], end = line.end, texts = one.list.map(function (b) { return b.textContent; }), aloud = loud && sound && sound.on && sound.has(one.id) && !mic;
                lines.forEach(function (other, k) { other.line.classList.toggle('is-off', k !== n); });
                if (line.first) { be(line.first); if (lamp) lamp.load(['speak']); await wait(aloud ? 700 : 900); if (turn !== mine) return; }
                be('speak'); if (lamp && end) lamp.load([end.clip]);
                var times = aloud ? sound.marks(one.id, texts) : pace(texts);
                one.list.forEach(function (b, k) {
                    setTimeout(function () {
                        if (turn !== mine) return;
                        if (k) one.list[k - 1].className = ''; b.className = 'is-now';
                        if (end && k === one.list.length - end.words) be(end.clip);
                    }, times[k]);
                });
                if (aloud) await sound.say(one.id, lamp ? lamp.mouth : null); else await wait(times[times.length - 1] + 200);
                if (turn !== mine) return;
                one.list.forEach(function (b) { b.className = ''; });
                if (!end) be('idle');
                await wait(n < lines.length - 1 ? aloud ? 450 : 1200 : 2200);
                if (turn !== mine) return;
            }
            saying = false; be('idle');
        }
        /* What has been begun is written to the end. */
        function settle() { hush(); if (ids.length) lay(true); be('idle'); }

        knob.addEventListener('click', async function () {
            if (chosen() && sound && sound.on) { choose(false); shout(false); return; }
            sound = sound || window.sxSceneSound(data.voice);
            if (!sound) return;
            knob.setAttribute('aria-busy', 'true');
            // The others wake their own sound by the same click.
            document.dispatchEvent(new CustomEvent('sx-scene-sound-wake'));
            var ok = await sound.enable(4000, ids[0]);
            knob.removeAttribute('aria-busy');
            if (!ok) return;
            choose(true); shout(true);
            if (still) aloudOnly(); else { wake(); go(true); }
        });
        /* The picture stands and the words are all here: only the voice. */
        async function aloudOnly() { hush(); var mine = turn; sound.quiet(mic); for (var n = 0; n < ids.length && turn === mine; n++) { await sound.say(ids[n], null); await wait(400); } }
        function shout(on) { document.dispatchEvent(new CustomEvent('sx-scene-sound', {detail: {on: on, by: 'say', fresh: on}})); }
        document.addEventListener('sx-scene-sound', function (event) { dress(event.detail.on); if (!event.detail.on && sound && sound.on) { sound.disable(); if (saying) settle(); } });
        document.addEventListener('sx-voice', function (event) { mic = !!event.detail.on; if (mic && saying) settle(); });
        // Gone to another window — to the bot, for one: nobody listens to him here.
        document.addEventListener('visibilitychange', function () { if (document.hidden && saying) settle(); if (lamp && open) lamp.run(!document.hidden); });

        return {
            play: function (list, whole) {
                ids = list.filter(function (id) { return data.lines[id]; });
                wake(); dress(chosen());
                if (whole || still || !ids.length) {
                    settle();
                    if (whole || !chosen() || !voices.length || !(sound = sound || window.sxSceneSound(data.voice))) return;
                    var mine = turn; sound.enable(1500, ids[0]).then(function (ok) { if (ok && turn === mine) aloudOnly(); });
                    return;
                }
                go(chosen() && voices.length > 0);
            },
            tell: function (text, clip) {
                hush(); ids = []; dress(chosen()); words.textContent = ''; root.classList.remove('is-whole'); root.classList.add('is-ready'); write(text); full.textContent = text;
                wake(); be(clip || 'idle'); var mine = turn; wait(3200).then(function () { if (turn === mine) be('idle'); });
            },
            stop: function () { if (saying) settle(); else hush(); open = false; if (lamp) lamp.run(false); }
        };
    }
    window.sxMascotSay = function (root) { if (!made.has(root)) made.set(root, init(root)); return made.get(root); };
}());
