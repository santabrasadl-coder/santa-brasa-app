/* Neve 3D — camadas de profundidade (perto/longe), sem dependências. */
(function () {
    'use strict';
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var canvas = document.getElementById('snow');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var dpr = 1, w = window.innerWidth, h = window.innerHeight;

    function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = window.innerWidth;
        h = window.innerHeight;
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    // sprite suave (brilho com queda de alpha)
    function sprite() {
        var c = document.createElement('canvas');
        c.width = c.height = 64;
        var g = c.getContext('2d');
        var gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, 'rgba(255,255,255,1)');
        gr.addColorStop(0.4, 'rgba(255,255,255,0.55)');
        gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gr;
        g.fillRect(0, 0, 64, 64);
        return c;
    }
    var SP = sprite();

    var N = 140;
    var flakes = [];

    function mk(initial) {
        var d = Math.random(); // 0 = longe, 1 = perto
        return {
            x: Math.random() * w,
            y: initial ? Math.random() * h : -20 - Math.random() * 60,
            d: d,
            r: 0.6 + d * 3.0,
            vy: 9 + d * 34,
            drift: (Math.random() - 0.5) * 20 * (0.4 + d),
            sw: Math.random() * 6.28,
            ss: 0.4 + d * 0.9,
            a: 0.22 + d * 0.6
        };
    }

    for (var i = 0; i < N; i++) flakes.push(mk(true));

    var mx = 0, tx = 0;
    window.addEventListener('pointermove', function (e) {
        tx = (e.clientX / w - 0.5) * 2;
    });

    var t0 = performance.now(), running = true;

    function frame(now) {
        if (!running) return;
        var dt = 1 / 60;
        mx += (tx - mx) * 0.04;

        ctx.clearRect(0, 0, w, h);
        ctx.globalCompositeOperation = 'lighter';

        for (var i = 0; i < flakes.length; i++) {
            var f = flakes[i];
            f.y += f.vy * dt;
            f.sw += f.ss * dt;
            f.x += (f.drift + Math.sin(f.sw) * 12 * (0.25 + f.d)) * dt + mx * f.d * 0.8;

            if (f.y > h + 24) { flakes[i] = mk(false); continue; }
            if (f.x < -60) f.x = w + 40;
            else if (f.x > w + 60) f.x = -40;

            var size = f.r * 8;
            ctx.globalAlpha = f.a;
            ctx.drawImage(SP, f.x - size / 2, f.y - size / 2, size, size);
        }

        ctx.globalAlpha = 1;
        requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);

    document.addEventListener('visibilitychange', function () {
        running = !document.hidden;
        if (running) {
            t0 = performance.now();
            requestAnimationFrame(frame);
        }
    });
})();
