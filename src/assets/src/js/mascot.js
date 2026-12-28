/* Skeeksi: clips of two seconds (show — four), 24 frames a second, seen through. A clip is an ordinary video of three storeys: colour, below — how opaque it is, in "speak" one more: the
   mouth opened in six ways for every frame. The video card puts them together; every browser that plays video plays them.
   var lamp = window.sxMascot(element): be('hello' | 'idle' | 'listen' | 'think' | 'idea' | 'speak' | 'point' | 'point-down' | 'point-up' | 'show'), run(true | false), glow(0…1), load([names]),
   mouth(0…1) — while he speaks, the mouth follows the voice; mouth(null) — the clip goes by itself again.
   Nothing is loaded before the first be(). No WebGL, no video, an error — the still picture stays. */
(function () {
    'use strict';
    var RATIO = 438 / 410, MOUTH = [.3337, .5160, .3278, .1754], FADE = 170;
    var VERTEX = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
    // f — the share of one storey in the height; m — place of the mouth; l — which mouth, below zero — the one of the clip.
    var FRAGMENT = 'precision mediump float;varying vec2 v;uniform sampler2D a,b;uniform vec2 fa,fb;uniform float k,la,lb;uniform vec4 m;' +
        'vec4 one(sampler2D s,vec2 f,float l){vec2 q=vec2(v.x,clamp(v.y,.002,.998)*f.x);vec3 c=texture2D(s,q).rgb;float o=smoothstep(.02,.98,texture2D(s,q+vec2(0.,f.x)).g);' +
        'if(l>=0.){vec2 u=(v-m.xy)/m.zw;vec2 e=min(u,1.-u);float n=smoothstep(0.,.07,min(e.x,e.y));if(n>0.){vec2 cell=vec2(mod(l,3.),floor(l/3.));' +
        'vec2 z=(cell+clamp(u,.01,.99))/vec2(3.,2.);c=mix(c,texture2D(s,vec2(z.x*f.y,2.*f.x+z.y*(1.-2.*f.x))).rgb,n);}}return vec4(c*o,o);}' +
        'void main(){vec4 x=one(b,fb,lb);gl_FragColor=k<1.?mix(one(a,fa,la),x,k):x;}';

    window.sxMascot = function (box) {
        var base = box.dataset.sxMascot, small = box.offsetWidth <= 230, suffix = small ? '-s' : '', clips = {}, now = null, was = null, want = '', since = 0, running = false, frame = 0, level = null, held = 0, kit = null, dead = false;

        function begin() {
            var canvas = document.createElement('canvas'), gl = canvas.getContext('webgl', {alpha: true, premultipliedAlpha: true, antialias: false});
            if (!gl) return null;
            function shader(type, text) { var s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); return s; }
            var program = gl.createProgram();
            gl.attachShader(program, shader(gl.VERTEX_SHADER, VERTEX)); gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAGMENT)); gl.linkProgram(program);
            if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
            gl.useProgram(program);
            gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
            var at = gl.getAttribLocation(program, 'p'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
            var u = {}; ['a', 'b', 'fa', 'fb', 'k', 'la', 'lb', 'm'].forEach(function (n) { u[n] = gl.getUniformLocation(program, n); });
            gl.uniform4fv(u.m, MOUTH);
            canvas.addEventListener('webglcontextlost', die);
            box.appendChild(canvas);
            return {canvas: canvas, gl: gl, u: u};
        }
        /* The still picture again. */
        function die() { dead = true; cancelAnimationFrame(frame); box.classList.remove('is-alive'); if (kit) kit.canvas.remove(); Object.keys(clips).forEach(function (n) { clips[n].video.removeAttribute('src'); }); }
        function load(name) {
            if (dead || clips[name]) return;
            var video = document.createElement('video'), clip = clips[name] = {name: name, video: video, ready: false, texture: null};
            video.muted = true; video.loop = true; video.playsInline = true; video.preload = 'auto';
            video.addEventListener('canplaythrough', function () { clip.ready = true; }, {once: true});
            video.src = base + '/' + name + suffix + '.mp4';
            video.load();
        }
        function upload(clip, unit) {
            var gl = kit.gl, video = clip.video;
            gl.activeTexture(unit ? gl.TEXTURE1 : gl.TEXTURE0);
            if (!clip.texture) {
                clip.texture = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, clip.texture);
                [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); });
            } else gl.bindTexture(gl.TEXTURE_2D, clip.texture);
            if (video.readyState > 1 && clip.seen !== video.currentTime) {
                clip.seen = video.currentTime;
                // A browser may refuse the frame ("cross-origin data"): the picture stays, not an error at every frame.
                try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video); clip.drawn = true; } catch (e) { die(); }
            }
        }
        /* One storey and the width of the mouths, as shares of the whole picture. */
        function storey(clip) { var v = clip.video, h = Math.round(v.videoWidth * RATIO / 2) * 2; return [h / v.videoHeight, 1]; }
        function start(clip) {
            was = now; now = clip; since = performance.now(); clip.video.currentTime = 0;
            var playing = clip.video.play();
            // A telephone that saves its battery does not play: the picture stays.
            if (playing) playing.catch(function (e) { if (e.name === 'NotAllowedError') die(); });
        }
        function draw() {
            frame = requestAnimationFrame(draw);
            var next = clips[want];
            if (next && next.ready && next !== now && (!was || performance.now() - since > FADE)) { if (!kit && !(kit = begin())) { die(); return; } start(next); }
            if (!now) return;
            var gl = kit.gl, u = kit.u, dpr = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(box.clientWidth * dpr), h = Math.round(w * RATIO), k = was ? Math.min(1, (performance.now() - since) / FADE) : 1;
            if (!w) return;
            if (kit.canvas.width !== w) { kit.canvas.width = w; kit.canvas.height = h; gl.viewport(0, 0, w, h); now.seen = -1; }
            upload(now, 1);
            if (dead || !now.drawn) return;
            if (was && k < 1) { upload(was, 0); if (dead) return; } else if (was) { if (was !== now) was.video.pause(); was = null; }
            var a = was || now;
            gl.uniform1i(u.a, was ? 0 : 1); gl.uniform1i(u.b, 1); gl.uniform2fv(u.fa, storey(a)); gl.uniform2fv(u.fb, storey(now)); gl.uniform1f(u.k, k);
            gl.uniform1f(u.la, a.name === 'speak' ? held : -1); gl.uniform1f(u.lb, now.name === 'speak' && level !== null ? held : -1);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
            box.classList.add('is-alive');
        }
        return {
            be: function (name) { load(name); want = name; },
            mouth: function (value) { level = value; if (value !== null) held = Math.min(5, Math.round(Math.pow(value, 1.35) * 5.2)); },
            run: function (on) {
                if (on === running || dead) return;
                running = on; cancelAnimationFrame(frame);
                if (on) { if (now) now.video.play().catch(function () { /* told by start() */ }); frame = requestAnimationFrame(draw); }
                else { if (now) now.video.pause(); if (was) was.video.pause(); }
            },
            glow: function (value) { box.style.setProperty('--glow', value); },
            load: function (names) { names.forEach(load); }
        };
    };
}());
