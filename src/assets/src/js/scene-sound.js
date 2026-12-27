/* Sound of a scene: soft notes made by the browser (Web Audio, no files) and phrases recorded beforehand, one file for a phrase.
   var sound = window.sxSceneSound({hello: {url, marks: [ms, …]}, …});   // marks — when each word begins, when it is known
     enable(ms, id) → Promise<bool> — call it from a click, id — the phrase to wait for, the others come after it; false — the browser has not allowed it in so many ms; disable(); on
     has(id); marks(id, words) → when each word begins, ms: as told with the recording, else by its pauses and voiced time; say(id, level => …) → Promise — ends with the recording, or when it is cut short; level is 0…1, how loud he is now: for the mouth
     quiet(true | false) — silence at once and until told otherwise (another window, a microphone, off screen)
     note(), crumble(), idea(), build() — events of the scene
   The recordings are fetched by enable() only. They may be of any length and loudness: both are measured. */
(function () {
    'use strict';
    // A pentatonic: whatever sounds together, sounds well.
    var SCALE = [261.63, 293.66, 329.63, 392, 440], CHORDS = [[0, 2, 3, 6], [3, 4, 6, 7], [1, 3, 4, 7]], LOUD = .13;

    window.sxSceneSound = function (files) {
        var Context = window.AudioContext || window.webkitAudioContext, ctx = null, out = null, bus = null, room = null, records = {}, hushed = false, current = null, turn = 0;
        if (!Context) return null;
        function hz(step) { return SCALE[(step % 5 + 5) % 5] * Math.pow(2, Math.floor(step / 5)); }
        function open() {
            ctx = new Context();
            out = ctx.createDynamicsCompressor(); out.threshold.value = -16; out.connect(ctx.destination);
            // The room: a second of fading noise.
            var size = Math.floor(ctx.sampleRate * 1.3), echo = ctx.createBuffer(2, size, ctx.sampleRate);
            for (var c = 0; c < 2; c++) { var d = echo.getChannelData(c); for (var i = 0; i < size; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / size, 3.2); }
            room = echo; wire();
        }
        // Everything goes through one bus: cut it off, and what was to sound later is silent too.
        function wire() {
            var wet = ctx.createGain(), hall = ctx.createConvolver();
            bus = ctx.createGain(); bus.gain.value = .5; hall.buffer = room; wet.gain.value = .35;
            bus.connect(out); bus.connect(hall); hall.connect(wet); wet.connect(out);
            bus.off = function () { bus.disconnect(); wet.disconnect(); };
        }
        function live() { return api.on && !hushed && ctx && ctx.state === 'running'; }
        function pluck(step, at, loud, length, side) {
            var t = ctx.currentTime + at, gain = ctx.createGain(), pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
            [[1, 1], [2, .22], [3.01, .07]].forEach(function (part) {
                var o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = hz(step) * part[0]; g.gain.value = part[1];
                o.connect(g); g.connect(gain); o.start(t); o.stop(t + length + .05);
            });
            gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(loud, t + .012); gain.gain.exponentialRampToValueAtTime(.0001, t + length);
            if (pan) { pan.pan.value = side || 0; gain.connect(pan); pan.connect(bus); } else gain.connect(bus);
        }
        function measure(buffer) {
            var d = buffer.getChannelData(0), step = Math.floor(buffer.sampleRate / 50), list = [];
            for (var i = 0; i + step < d.length; i += step) { var s = 0; for (var k = 0; k < step; k++) s += d[i + k] * d[i + k]; list.push(Math.sqrt(s / step)); }
            var sorted = list.slice().sort(function (a, b) { return a - b; });
            return {loud: Math.max(.002, sorted[Math.floor(sorted.length * .9)] || 0), line: list};
        }
        function fetchAll(first) {
            return Promise.all(Object.keys(files).map(function (id) {
                if (records[id]) return null;
                var come = fetch(files[id].url).then(function (r) { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(function (raw) { return ctx.decodeAudioData(raw); })
                    .then(function (buffer) { records[id] = Object.assign({buffer: buffer}, measure(buffer)); }).catch(function () { /* this phrase stays in text */ });
                return first && first !== id ? null : come;
            }));
        }
        function cut() { if (current) current(); if (bus) { bus.off(); wire(); } }

        var api = {
            on: false,
            enable: async function (patience, first) {
                if (!ctx) open();
                // Without a click a promise of resume() may never end; after one, headphones may take a second to wake.
                await Promise.race([ctx.resume(), new Promise(function (done) { setTimeout(done, patience); })]);
                if (ctx.state !== 'running') return false;
                await fetchAll(first);
                api.on = true;
                return true;
            },
            disable: function () { api.on = false; cut(); if (ctx) ctx.suspend(); },
            quiet: function (yes) { if (yes && !hushed && ctx) cut(); hushed = yes; },
            has: function (id) { return !!records[id]; },
            marks: function (id, words) {
                var given = files[id].marks;
                if (given && given.length === words.length) return given;
                // The line of loudness goes by 20 ms; holes shorter than a tenth of a second belong to a word.
                var line = records[id].line, edge = records[id].loud * .16, voiced = line.map(function (v) { return v > edge; }), gaps = [], from = voiced.indexOf(true), to = voiced.lastIndexOf(true), hole = 0, marks = [], parts = [[]];
                if (from < 0) return words.map(function (w, n) { return n * 300; });
                for (var i = from; i <= to; i++) { if (!voiced[i]) hole++; else { if (hole > 4) gaps.push([i - hole, i]); hole = 0; } }
                words.forEach(function (w, n) { parts[parts.length - 1].push(w); if (/[.,!?;:…]$/.test(w) && n < words.length - 1) parts.push([]); });
                // The longest pauses are where the punctuation is.
                var cuts = gaps.slice().sort(function (a, b) { return (b[1] - b[0]) - (a[1] - a[0]); }).slice(0, parts.length - 1).sort(function (a, b) { return a[0] - b[0]; });
                if (cuts.length < parts.length - 1) { parts = [words]; cuts = []; }
                parts.forEach(function (part, n) {
                    var start = n ? cuts[n - 1][1] : from, end = n < cuts.length ? cuts[n][0] : to + 1, weights = part.map(function (w) { return .5 + (w.match(/[аеёиоуыэюяaeiouy]/gi) || []).length; }), sum = weights.reduce(function (a, b) { return a + b; }, 0), passed = 0;
                    weights.forEach(function (w) { marks.push(Math.round((start + (end - start) * passed / sum) * 20)); passed += w; });
                });
                return marks;
            },
            say: function (id, level) {
                if (!live() || !records[id]) return Promise.resolve(false);
                if (current) current();
                return new Promise(function (done) {
                    var record = records[id], source = ctx.createBufferSource(), gain = ctx.createGain(), ear = ctx.createAnalyser(), wave = new Float32Array(1024), timer;
                    source.buffer = record.buffer; gain.gain.value = Math.min(8, LOUD / record.loud); ear.fftSize = 1024;
                    // Past the room: speech stays clear.
                    source.connect(gain); gain.connect(ear); ear.connect(out);
                    timer = setInterval(function () { ear.getFloatTimeDomainData(wave); for (var s = 0, i = 0; i < 1024; i++) s += wave[i] * wave[i]; if (level) level(Math.min(1, Math.sqrt(s / 1024) / LOUD)); }, 50);
                    function end() { if (current !== end) return; current = null; clearInterval(timer); source.onended = null; 
                        // Cut short, he fades away instead of clicking.
                        gain.gain.setTargetAtTime(0, ctx.currentTime, .05); try { source.stop(ctx.currentTime + .25); } catch (e) { /* it has ended */ } setTimeout(function () { ear.disconnect(); }, 300);
                        if (level) level(null); done(true); }
                    current = end; source.onended = end; source.start();
                });
            },
            note: function () { if (!live() || current) return; pluck(4, 0, .16, .5); pluck(6, .11, .14, .7); },
            crumble: function () { if (!live()) return; for (var i = 0; i < 26; i++) pluck(9 + Math.floor(Math.random() * 8) - Math.floor(i / 5), Math.random() * .25 + i * .045, .025 + Math.random() * .03, .25, Math.random() * 1.2 - .2); },
            idea: function () { if (!live()) return; pluck(5, 0, .12, .8); pluck(8, .07, .12, 1); pluck(10, .14, .14, 1.6); },
            build: function () {
                if (!live()) return;
                for (var i = 0; i < 12; i++) pluck(4 + i, .1 + i * .07, .03, .3, i / 8 - .5);
                CHORDS[turn++ % CHORDS.length].forEach(function (step, n) { pluck(step, 1.15 + n * .05, .13, 2.6, n * .3 - .4); });
            }
        };
        return api;
    };
}());
