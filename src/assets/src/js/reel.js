/* A video over the page (widgets/Reel). The window is built from a template by the first press; the addresses of the video, its picture and captions stand in
   data-src till then. The window is a step of the history: «Назад» closes it. Scenes of the page hold themselves under any open dialog (demo.js and `toggle`). */
(function () {
    'use strict';
    var SLOW = 9000, IDLE = 2600;

    function init(opener) {
        var template = document.querySelector('template[data-sx-reel-window="' + opener.dataset.sxReel + '"]');
        if (!template || !window.HTMLDialogElement) return;
        var box = null, video, track, parts = {}, idle = 0, slow = 0, wanted = false, seeking = false, after = null, stopped = 0;
        opener.setAttribute('role', 'button'); opener.setAttribute('aria-haspopup', 'dialog');
        // The page was left with the window open: the step is of no use any more.
        if (history.state && history.state.sxReel) history.replaceState(Object.assign({}, history.state, {sxReel: undefined}), '');

        function part(name) { return parts[name] = parts[name] || box.querySelector('[data-reel=' + name + '],.sx-reel__' + name); }
        function face(name, icon, label) { var el = part(name); el.querySelector('i').className = 'fas fa-' + icon; el.title = label; el.setAttribute('aria-label', label); }
        function clock(s) { s = Math.floor(s || 0); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
        function wait(yes) {
            // Told again and again while it waits: the count goes on from the first time.
            if (yes && box.classList.contains('is-waiting')) return;
            box.classList.toggle('is-waiting', yes); clearTimeout(slow); part('wait').querySelector('span').textContent = '';
            if (yes) slow = setTimeout(function () { part('wait').querySelector('span').textContent = 'Связь медленная, ролик ещё загружается'; }, SLOW);
        }
        function draw() {
            var on = !video.paused && !video.ended, length = video.duration || 0;
            face('play', on ? 'pause' : 'play', on ? 'Пауза' : 'Смотреть');
            face('sound', video.muted ? 'volume-mute' : 'volume-up', video.muted ? 'Включить звук ролика' : 'Выключить звук ролика');
            if (!seeking) part('seek').value = length ? video.currentTime / length * 100 : 0;
            part('seek').setAttribute('aria-valuetext', clock(video.currentTime) + ' из ' + clock(length));
            part('time').textContent = clock(length ? length - video.currentTime : 0);
        }
        /* The controls go away while the video plays by itself; they are here for the keyboard and on a pause. */
        function awake() {
            box.classList.remove('is-idle'); clearTimeout(idle);
            idle = setTimeout(function () { if (!video.paused && !part('bar').querySelector(':focus-visible')) box.classList.add('is-idle'); }, IDLE);
        }
        function end(text) { part('fail').textContent = text || ''; part('again').querySelector('span').textContent = text ? 'Попробовать ещё раз' : 'Смотреть ещё раз'; part('end').hidden = false; part('bar').hidden = true; part('big').hidden = true; wait(false); (part('end').querySelector('a,button') || box).focus({preventScroll: true}); }
        function play() {
            wanted = true; part('end').hidden = true; part('bar').hidden = false; part('big').hidden = true;
            if (video.readyState < 3) wait(true);
            var promise = video.play();
            if (promise) promise.catch(function (why) {
                // The browser wants one more press; the rest (closed, no such file) has its own events.
                if (box.open && wanted && why.name === 'NotAllowedError') { wanted = false; wait(false); part('big').hidden = false; part('big').focus({preventScroll: true}); draw(); }
            });
        }
        function pause() { wanted = false; video.pause(); wait(false); }
        function turn() { if (video.paused) play(); else pause(); awake(); }
        function jump(to) { if (video.duration) { video.currentTime = Math.max(0, Math.min(video.duration - .05, to)); if (!part('end').hidden) play(); } awake(); }
        function captions(yes) { part('captions').setAttribute('aria-pressed', String(yes)); words(); }
        function words() {
            var cue = track && track.track.activeCues && track.track.activeCues[0], on = track && part('captions').getAttribute('aria-pressed') === 'true';
            part('words').textContent = cue ? cue.text : ''; part('words').hidden = !cue || !on;
        }
        function load() {
            if (video.dataset.poster) video.poster = video.dataset.poster;
            video.src = video.dataset.src;
            if (track && !track.src) { track.src = track.dataset.src; track.track.mode = 'hidden'; }
        }
        function build() {
            box = template.content.querySelector('dialog').cloneNode(true); document.body.appendChild(box);
            video = box.querySelector('video'); track = video.querySelector('track');
            ['play', 'pause', 'timeupdate', 'durationchange', 'volumechange', 'seeked'].forEach(function (name) { video.addEventListener(name, draw); });
            video.addEventListener('waiting', function () { if (wanted) wait(true); });
            ['playing', 'seeked'].forEach(function (name) { video.addEventListener(name, function () { wait(false); awake(); }); });
            video.addEventListener('ended', function () { wanted = false; end(); });
            video.addEventListener('error', function () { if (!box.open || !video.getAttribute('src')) return; stopped = video.currentTime; wanted = false; end('Ролик не загрузился. Проверьте связь и попробуйте ещё раз.'); });
            video.addEventListener('click', turn);
            if (track) { track.track.addEventListener('cuechange', words); part('captions').addEventListener('click', function () { captions(this.getAttribute('aria-pressed') !== 'true'); }); }
            part('play').addEventListener('click', turn); part('big').addEventListener('click', turn);
            part('sound').addEventListener('click', function () { video.muted = !video.muted; });
            part('again').addEventListener('click', function () {
                if (video.error) { var from = stopped; load(); if (from > 1) video.addEventListener('loadedmetadata', function () { video.currentTime = from; }, {once: true}); } else video.currentTime = 0;
                play(); box.focus({preventScroll: true});
            });
            part('seek').addEventListener('input', function () { seeking = true; jump(this.value / 100 * video.duration); });
            part('seek').addEventListener('change', function () { seeking = false; draw(); });
            part('close').addEventListener('click', function () { box.close(); });
            // Beside the video.
            box.addEventListener('click', function (event) { if (event.target === box) box.close(); });
            box.addEventListener('pointermove', awake); box.addEventListener('focusin', awake);
            box.addEventListener('wheel', function (event) { event.preventDefault(); }, {passive: false});
            box.addEventListener('keydown', function (event) {
                var key = event.key, own = event.target.closest('button,a,input');
                awake();
                if (/^Arrow(Left|Right)$/.test(key)) { event.preventDefault(); jump(video.currentTime + (key === 'ArrowLeft' ? -5 : 5)); }
                else if ((key === ' ' || key === 'k') && !own) { event.preventDefault(); if (part('end').hidden) turn(); }
                else if (key === 'm') video.muted = !video.muted;
                else if (/^(Page|Home|End|Arrow)/.test(key) && event.target !== part('seek')) event.preventDefault();
            });
            // The action belongs to the page: the window is closed, the step of the history is taken back, then the press goes on.
            part('end').addEventListener('click', function (event) {
                var link = event.target.closest('a,button');
                if (!link || link.dataset.reel || event.ctrlKey || event.metaKey || event.shiftKey || after === link) return;
                event.preventDefault(); event.stopPropagation();
                after = link; box.close();
            }, true);
            box.addEventListener('close', function () {
                wanted = false; clearTimeout(idle); clearTimeout(slow);
                // What has not come yet is not wanted any more.
                video.pause(); video.removeAttribute('src'); video.load();
                told(); opener.focus({preventScroll: true});
                if (history.state && history.state.sxReel) history.back(); else act();
            });
        }
        /* Not every browser tells of a dialog by `toggle`. */
        function told() { box.dispatchEvent(new Event('toggle')); }
        function act() { if (!after) return; var link = after; link.click(); after = null; }
        function open() {
            if (!box) build();
            if (box.open) return;
            part('end').hidden = true; part('bar').hidden = false; video.muted = false; stopped = 0;
            load(); box.showModal(); told(); box.focus({preventScroll: true});
            history.pushState(Object.assign({}, history.state, {sxReel: true}), '');
            play(); draw(); awake();
        }
        window.addEventListener('popstate', function (event) {
            if (!box) return;
            if (box.open && !(event.state && event.state.sxReel)) box.close(); else if (!box.open) act();
        });
        opener.addEventListener('click', function (event) { if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return; event.preventDefault(); open(); });
        opener.addEventListener('keydown', function (event) { if (event.key === ' ') { event.preventDefault(); open(); } });
    }
    function scan() { document.querySelectorAll('[data-sx-reel]').forEach(init); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); else scan();
}());
