/* Papai Noel 3D — voa em direção à câmera conforme o scroll. */
(function () {
    'use strict';
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduce && reduce.matches) {
        var hide = document.getElementById('santa');
        if (hide) hide.style.display = 'none';
        return;
    }

    var el = document.getElementById('santa');
    if (!el) return;
    var train = el.querySelector('.santa-train');
    if (!train) return;

    var doc = document.documentElement;
    var PERSP = 600;

    function y() {
        return window.scrollY || window.pageYOffset || 0;
    }

    function update() {
        var max = doc.scrollHeight - window.innerHeight;
        var p = max > 0 ? Math.min(1, Math.max(0, y() / max)) : 0;

        // atravessa a tela
        var x = -300 + p * (window.innerWidth + 220);

        // "sai da tela": profundidade maxima no meio do trajeto
        var z = PERSP * 0.88 * Math.sin(Math.PI * p);

        var bob = Math.sin(y() * 0.02) * 12;
        var rot = -6 + p * 12;

        train.style.transform =
            'translate3d(' + x.toFixed(1) + 'px,' + bob.toFixed(1) + 'px,' + z.toFixed(1) + 'px) ' +
            'rotate(' + rot.toFixed(1) + 'deg)';

        // brilho cresce com a proximidade da câmera
        var prox = z / PERSP;
        var glow = 8 + prox * 70;
        train.style.filter =
            'drop-shadow(0 0 ' + glow.toFixed(1) + 'px rgba(255, 235, 190,' + (0.35 + prox * 0.45).toFixed(2) + '))';
    }

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
})();
