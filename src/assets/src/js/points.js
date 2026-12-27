/* Points of light: every point knows where it comes from, where it goes and when; the video card does the rest.
   window.sxPoints(canvas, count, sparks) → {set, spark, fade, size, start, stop, onlost} or null without WebGL.
   A point is {x, y, r, g, b, a, size, drift}; put(i, from, to, start, time, bend): from — null means "where it is now". Units are CSS pixels and seconds. */
(function () {
    'use strict';
    var VERTEX = 'attribute vec2 a,b;attribute vec4 c,d;attribute vec4 e;attribute vec4 g;uniform vec2 r;uniform float t,p;varying vec4 v;varying float o;varying float q;' +
        'void main(){float k=clamp((t-e.x)/max(e.y,.001),0.,1.);float s=k*k*(3.-2.*k);float w=sin(3.14159*k);vec2 z=mix(a,b,s);vec2 l=b-a;float n=length(l)+.001;' +
        'z+=vec2(-l.y,l.x)/n*w*e.z*min(n*.35,190.);z+=w*22.*vec2(sin(t*2.1+e.w*40.),cos(t*1.7+e.w*63.));' +
        'float j=mix(g.z,g.w,s);z+=j*vec2(sin(t*(.5+e.w)+e.w*91.),cos(t*(.4+e.w)+e.w*57.));' +
        'v=mix(c,d,s);q=v.a;v.a*=step(e.x,t);o=smoothstep(0.,.06,w)*.6;gl_Position=vec4(z.x/r.x*2.-1.,1.-z.y/r.y*2.,0.,1.);gl_PointSize=max(1.,(mix(g.x,g.y,s)+w*1.2)*p);}';
    var FRAGMENT = 'precision mediump float;varying vec4 v;varying float o;varying float q;uniform float f;void main(){vec2 h=gl_PointCoord-.5;float m=max(abs(h.x),abs(h.y))>.5?0.:1.;' +
        'float round=1.-smoothstep(.34,.5,length(h));float a=v.a*f*mix(m,round,step(.01,o));gl_FragColor=vec4(v.rgb*a,a*(1.-o));}';

    window.sxPoints = function (canvas, count, sparks) {
        var gl = null;
        try { gl = canvas.getContext('webgl', {alpha: true, antialias: false, premultipliedAlpha: true}); } catch (e) { /* no WebGL */ }
        if (!gl) return null;
        function shader(type, text) { var s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); return s; }
        var program = gl.createProgram();
        gl.attachShader(program, shader(gl.VERTEX_SHADER, VERTEX)); gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAGMENT));
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
        gl.useProgram(program); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        var all = count + sparks, F = 20, data = new Float32Array(all * F), buffer = gl.createBuffer(), dpr = 1, frame = 0, clock = 0, last = 0, next = 0, fade = 1, dirty = true, blank = false;
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
        [['a', 2, 0], ['b', 2, 2], ['c', 4, 4], ['d', 4, 8], ['e', 4, 12], ['g', 4, 16]].forEach(function (x) {
            var at = gl.getAttribLocation(program, x[0]); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, x[1], gl.FLOAT, false, F * 4, x[2] * 4);
        });
        var U = {}; ['r', 't', 'p', 'f'].forEach(function (n) { U[n] = gl.getUniformLocation(program, n); });
        for (var i = 0; i < all; i++) data[i * F + 12] = 1e6;

        /* to: {x, y, r, g, b, a, size, drift}; from is where the point is now. */
        function put(i, from, to, start, time, bend) {
            var o = i * F, d = data;
            if (from) { d[o] = from.x; d[o + 1] = from.y; d[o + 4] = from.r; d[o + 5] = from.g; d[o + 6] = from.b; d[o + 7] = from.a; d[o + 16] = from.size; d[o + 18] = from.drift; }
            else if (d[o + 12] < 1e6) { d[o] = d[o + 2]; d[o + 1] = d[o + 3]; d[o + 4] = d[o + 8]; d[o + 5] = d[o + 9]; d[o + 6] = d[o + 10]; d[o + 7] = d[o + 11]; d[o + 16] = d[o + 17]; d[o + 18] = d[o + 19]; }
            else { d[o] = to.x; d[o + 1] = to.y; d[o + 4] = to.r; d[o + 5] = to.g; d[o + 6] = to.b; d[o + 7] = 0; d[o + 16] = 0; d[o + 18] = 0; }
            d[o + 2] = to.x; d[o + 3] = to.y; d[o + 8] = to.r; d[o + 9] = to.g; d[o + 10] = to.b; d[o + 11] = to.a; d[o + 17] = to.size; d[o + 19] = to.drift;
            d[o + 12] = clock + start; d[o + 13] = time; d[o + 14] = bend; d[o + 15] = Math.random();
            // A point waiting for its turn must be seen where it stands.
            if (start > 0 && d[o + 7] > 0) { d[o + 12] = clock; d[o + 13] = start + time; }
            dirty = true;
        }
        function draw(now) {
            frame = requestAnimationFrame(draw);
            clock += Math.min(.05, (now - last) / 1000 || 0); last = now;
            if (!fade) { if (!blank) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); blank = true; } return; }
            blank = false;
            if (dirty) { gl.bufferSubData(gl.ARRAY_BUFFER, 0, data); dirty = false; }
            gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
            gl.uniform1f(U.t, clock); gl.uniform1f(U.f, fade); gl.drawArrays(gl.POINTS, 0, all);
        }
        return {
            count: count,
            set: function (each) { for (var i = 0; i < count; i++) each(i, put); },
            spark: function (from, to, start, time, bend) { put(count + next, from, to, start, time, bend); next = (next + 1) % sparks; },
            size: function (w, h) {
                dpr = Math.min(window.devicePixelRatio || 1, 2); canvas.width = w * dpr; canvas.height = h * dpr;
                gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(U.r, w, h); gl.uniform1f(U.p, dpr);
            },
            fade: function (value) { fade = value; },
            start: function () { if (!frame) { last = performance.now(); frame = requestAnimationFrame(draw); } },
            onlost: function (call) { canvas.addEventListener('webglcontextlost', function () { cancelAnimationFrame(frame); frame = 0; call(); }); },
            stop: function () { cancelAnimationFrame(frame); frame = 0; }
        };
    };
}());
