// ===================================================================
// LVA Índices — aparición al hacer scroll
//
// Cada bloque entra con un desplazamiento mínimo y un fundido corto.
// Tres reglas que no se negocian:
//   1. Sin JS, sin IntersectionObserver o con "reducir movimiento"
//      activado, todo se ve igual que siempre: el CSS solo esconde
//      cuando esta clase llega al <html>, y la pone este archivo.
//   2. Nada se anima en el primer pliegue: lo que ya está en pantalla
//      al cargar aparece sin animación. Animar el hero retrasa lo
//      primero que se lee.
//   3. Un elemento se revela una vez y se olvida. Nada reaparece al
//      volver a subir.
// ===================================================================

(function () {
    'use strict';

    // Bloques que se revelan. Se evitan los contenedores con hijos
    // posicionados en absoluto (el acordeón de Soluciones): un transform
    // sobre ellos cambiaría el origen de esos hijos.
    var PIEZAS = [
        '.kpis > div',
        '.data .eyebrow', '.data h2', '.data__lead', '.data p',
        '.awards .eyebrow', '.awards h2', '.awards__lead', '.award',
        '.about .eyebrow', '.about h2', '.about__story', '.about__side > *',
        '.how .eyebrow', '.how h2', '.how .step', '.how__cta',
        '.footer__grid > *'
    ].join(',');

    function arranca() {
        if (!('IntersectionObserver' in window)) return;
        if (window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        var piezas = document.querySelectorAll(PIEZAS);
        if (!piezas.length) return;

        document.documentElement.classList.add('rv');

        var alto = window.innerHeight;
        var io = new IntersectionObserver(function (entradas) {
            entradas.forEach(function (e) {
                if (!e.isIntersecting) return;
                e.target.classList.add('rv-ok');
                io.unobserve(e.target);
            });
        }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });

        piezas.forEach(function (p, i) {
            // Lo que ya se ve al cargar entra sin animación.
            if (p.getBoundingClientRect().top < alto * 0.92) {
                p.classList.add('rv-ok');
                return;
            }
            // Escalón corto entre hermanos: da orden de lectura sin
            // que el último de una fila se haga esperar.
            var previo = p.previousElementSibling;
            var orden = 0;
            while (previo && orden < 3) { orden++; previo = previo.previousElementSibling; }
            p.style.transitionDelay = (orden * 70) + 'ms';
            io.observe(p);
        });
    }

    document.readyState === 'loading'
        ? document.addEventListener('DOMContentLoaded', arranca)
        : arranca();
})();
