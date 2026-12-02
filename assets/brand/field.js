// ===================================================================
// LVA Índices — motivos generativos y acordeón de Soluciones
//
// Portado de "LVA Sitio V5 - Generativa.dc.html" (Claude Design).
// Dos motivos animados que ilustran "data" sin representar series
// reales:
//   hero  — cordillera en retícula de perspectiva sobre el navy
//   datos — nube de puntos sobre dos curvas, recorrida por un frente
// Ambos se siembran al azar en cada carga, así que el dibujo nunca es
// exactamente el mismo.
// ===================================================================

(function () {
    'use strict';

    // ---------- utilidades de ruido ----------
    function mulberry(seed) {
        return function () {
            seed |= 0; seed = seed + 0x6D2B79F5 | 0;
            let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
            t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
            return ((t ^ t >>> 14) >>> 0) / 4294967296;
        };
    }

    // Camino aleatorio con la volatilidad agrupada y reversion a la media:
    // es lo que hace que el dibujo se lea como un mercado y no como ruido.
    function serie(n, rnd, vol) {
        const v = []; let x = 0, sigma = vol;
        for (let i = 0; i < n; i++) {
            sigma = sigma * 0.94 + (rnd() * vol * 0.6) * 0.06;
            x += (rnd() - 0.5) * sigma - x * 0.012;
            v.push(x);
        }
        return v;
    }

    function suave(v, k) {
        const o = v.slice();
        for (let p = 0; p < k; p++)
            for (let i = 1; i < o.length - 1; i++) o[i] = (o[i - 1] + o[i] * 2 + o[i + 1]) / 4;
        return o;
    }

    const CURVAS = [
        [0.753, 0.720, 0.585, 0.420, 0.348, 0.296, 0.250, 0.205, 0.170, 0.149],
        [0.851, 0.836, 0.750, 0.640, 0.590, 0.545, 0.510, 0.487, 0.470, 0.461]
    ];

    function sampleCurve(pts, u) {
        const n = pts.length - 1, fp = u * n, i = Math.min(n - 1, Math.floor(fp)), t = fp - i;
        const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n, i + 2)];
        const t2 = t * t, t3 = t2 * t;
        return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
    }

    function hash2(x, y, s) {
        const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453;
        return n - Math.floor(n);
    }

    function vnoise(x, y, s) {
        const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
        const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
        const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s);
        const c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
        return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
    }

    function ridged(x, y, s) {
        let sum = 0, amp = 0.55, fx = x, fy = y, norm = 0;
        for (let o = 0; o < 5; o++) {
            const n = 1 - Math.abs(vnoise(fx, fy, s + o * 13) * 2 - 1);
            sum += Math.pow(n, 1.7) * amp; norm += amp;
            amp *= 0.52; fx *= 2.03; fy *= 2.03;
        }
        return sum / norm;
    }

    // ---------- el motivo ----------
    class Field {
        constructor(canvas, mode, seed, motivo) {
            this.c = canvas; this.mode = mode; this.rnd = mulberry(seed);
            // Que motivo dibuja el hero en esta carga. La pantalla de acceso
            // (data-soft) se queda siempre con la cordillera.
            this.motivo = motivo || 'cordillera';
            // Hasta donde llega el texto del hero; lo recalcula resize().
            this.libre = 0.72;
            // data-soft: variante atenuada y mas estirada en horizontal, para la
            // pantalla de acceso, donde el dibujo va detras de un formulario.
            this.soft = canvas.hasAttribute('data-soft');
            this.ctx = canvas.getContext('2d');
            this.t = 0; this.acc = 0; this.visible = true;
            this.dpr = Math.min(window.devicePixelRatio || 1, 2);
            const r = this.rnd;
            this.a1 = 0.6 + r() * 1.4;
            this.a2 = 0.5 + r() * 1.6;
            this.a3 = 0.4 + r() * 1.2;
            this.dir = r() < 0.5 ? -1 : 1;
            this.off = r() * 100;
            if (mode !== 'hero') this.seedCloud();
            else if (this.motivo === 'mareas') this.seedMareas();
            else if (this.motivo === 'enjambre') this.seedEnjambre();
        }

        seedCloud() {
            const r = this.rnd;
            this.pts = [];
            for (let i = 0; i < 1300; i++) {
                const band = r() < 0.56 ? 0 : 1;
                const u = (i % 26) / 26 + r() / 26;
                const base = sampleCurve(CURVAS[band], u);
                const edge = r() < 0.3;
                const depth = edge ? (r() - 0.62) * 0.05 : Math.pow(r(), 1.25) * (1 - base) * 1.02;
                this.pts.push({
                    u, band, y: base + depth, depth: Math.max(0, depth / Math.max(0.08, 1 - base)),
                    s: 0.5 + r() * 0.8, ph: r() * 6.2832, sp: 0.5 + r() * 1.2, drift: (r() - 0.5) * 0.012
                });
            }
        }

        // Cinco frentes de spread, cada uno con su propia serie y su propia
        // velocidad: el desfase entre capas es lo que da la sensacion de marea.
        seedMareas() {
            this.capas = [];
            for (let k = 0; k < 5; k++) {
                this.capas.push({
                    base: suave(serie(280, mulberry((this.off * 1000 | 0) + k * 77), 26), 3),
                    amp: (1 - k * 0.13) * 0.10,
                    vel: 0.026 + k * 0.011
                });
            }
        }

        seedEnjambre() {
            const r = this.rnd;
            this.curva = suave(serie(300, r, 30), 4);
            this.nube = [];
            for (let i = 0; i < 1100; i++) {
                this.nube.push({
                    u: r(), fase: r() * 6.2832,
                    // Radios muy dispares: unos pocos se alejan y dan la
                    // sensacion de dispersion, la mayoria sostiene la curva.
                    rad: 8 + Math.pow(r(), 2.1) * 150,
                    v: 0.0009 + r() * 0.0035,
                    // Y tamanos dispares: con el calibre parejo la nube se
                    // leia como ruido uniforme.
                    s: 0.6 + Math.pow(r(), 3.1) * 5.4
                });
            }
        }

        drawMareas() {
            const ctx = this.ctx, w = this.w, h = this.h, t = this.k, N = 160;
            ctx.clearRect(0, 0, w, h);
            for (let k = 0; k < this.capas.length; k++) {
                const c = this.capas[k];
                // Las capas arrancan bajo el texto, repartidas en lo que queda.
                const hueco = Math.max(0.06, (1 - this.libre) * 0.62);
                const y0 = h * (this.libre + k * hueco * 0.5), amp = c.amp * h,
                      desfase = t * c.vel;
                ctx.beginPath();
                ctx.moveTo(0, h);
                for (let i = 0; i <= N; i++) {
                    const idx = (i + Math.floor(desfase)) % c.base.length;
                    const sig = (idx + 1) % c.base.length;
                    const f = desfase % 1;
                    const val = c.base[idx] * (1 - f) + c.base[sig] * f;
                    const onda = Math.sin(i * 0.055 + t * 0.0016 + k) * 0.25;
                    ctx.lineTo(i / N * w, y0 + (val / 26) * amp + onda * amp - h * 0.04);
                }
                ctx.lineTo(w, h); ctx.closePath();
                const g = ctx.createLinearGradient(0, y0 - amp, 0, h);
                // Relleno muy liviano: lo que da forma es el filo de cada capa,
                // no la masa. Con el relleno espeso se leia como bloques.
                g.addColorStop(0, 'rgba(47,195,227,' + (0.125 - k * 0.016).toFixed(3) + ')');
                g.addColorStop(1, 'rgba(2,169,195,0)');
                ctx.fillStyle = g; ctx.fill();
                ctx.strokeStyle = 'rgba(102,212,236,' + (0.30 - k * 0.046).toFixed(3) + ')';
                ctx.lineWidth = 1; ctx.stroke();
            }
        }

        drawEnjambre() {
            const ctx = this.ctx, w = this.w, h = this.h, t = this.k, C = this.curva;
            ctx.clearRect(0, 0, w, h);
            const alturaEn = u => {
                const pos = (u * (C.length - 80) + t * 0.018) % (C.length - 2);
                const i = Math.floor(pos), f = pos - i;
                // Mas abajo que en la pagina de opciones: alli el texto estaba
                // centrado, aqui la bajada del hero cae donde iba la curva.
                return h * (this.libre + (1 - this.libre) * 0.45)
                    + ((C[i] * (1 - f) + C[i + 1] * f) / 30) * h * 0.12;
            };
            // El rastro de la serie: da sentido a la nube que lo rodea.
            ctx.beginPath();
            for (let i = 0; i <= 120; i++) {
                const u = i / 120, x = u * w, y = alturaEn(u);
                i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
            }
            ctx.strokeStyle = 'rgba(47,195,227,.34)'; ctx.lineWidth = 1.6; ctx.stroke();

            for (const p of this.nube) {
                const ang = t * p.v + p.fase;
                const dx = Math.cos(ang) * p.rad, dy = Math.sin(ang * 1.3) * p.rad * 0.38;
                const d = Math.hypot(dx, dy) / p.rad;
                const peso = 1 - Math.min(0.42, (p.s - 0.6) / 5.4 * 0.55);
                const py = alturaEn(p.u) + dy;
                // Zona limpia: lo que sube hacia el titular y la bajada se apaga.
                // Sin esto los puntos mas dispersos pican sobre el texto.
                const keep = Math.min(1, Math.max(0, (py / h - this.libre) / 0.09));
                if (keep <= 0) continue;
                ctx.beginPath();
                ctx.arc(p.u * w + dx, py, p.s, 0, 6.2832);
                ctx.fillStyle = 'rgba(102,212,236,' +
                    (0.97 * (1 - d * 0.45) * peso * keep).toFixed(3) + ')';
                ctx.fill();
            }
        }

        // El dibujo llega al borde del canvas y se corta en seco: se lee como
        // un marco. Esto lo apaga hacia los cuatro lados.
        desvanece() {
            const ctx = this.ctx, w = this.w, h = this.h;
            const previo = ctx.globalCompositeOperation;
            ctx.globalCompositeOperation = 'destination-out';
            const bordes = [
                [0, 0, w * 0.14, 0], [w, 0, w * 0.86, 0],
                [0, h, 0, h * 0.84], [0, 0, 0, h * 0.10]
            ];
            for (const [x0, y0, x1, y1] of bordes) {
                const g = ctx.createLinearGradient(x0, y0, x1, y1);
                g.addColorStop(0, 'rgba(0,0,0,1)');
                g.addColorStop(1, 'rgba(0,0,0,0)');
                ctx.fillStyle = g;
                ctx.fillRect(0, 0, w, h);
            }
            ctx.globalCompositeOperation = previo;
        }

        resize() {
            const w = this.c.clientWidth, h = this.c.clientHeight;
            if (!w || !h) return false;
            this.w = w; this.h = h;
            // Donde termina el texto del hero, medido del DOM y no fijado a ojo:
            // en movil la bajada ocupa cuatro lineas y baja mucho mas que en
            // escritorio, asi que una constante serviria para un ancho solo.
            if (this.mode === 'hero') {
                const txt = document.querySelector('.hero__lead');
                const top = this.c.getBoundingClientRect().top;
                this.libre = txt
                    ? Math.min(0.80, Math.max(0.40,
                        (txt.getBoundingClientRect().bottom - top) / h + 0.03))
                    : 0.72;
            }
            this.c.width = Math.round(w * this.dpr);
            this.c.height = Math.round(h * this.dpr);
            this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
            return true;
        }

        draw(dt) {
            if (!this.w) return;
            this.acc += dt;
            // La cordillera se redibuja entera cada cuadro y es cara: 20 fps le
            // bastan. Los otros dos motivos necesitan mas para no verse a saltos.
            const step = (this.mode === 'hero' && this.motivo === 'cordillera') ? 50 : 18;
            if (this.acc < step) return;
            this.t += this.acc / 1000;
            // Los motivos portados de la pagina de opciones cuentan cuadros,
            // no segundos: se les lleva su propio reloj.
            this.k = (this.k || 0) + this.acc / 16.7;
            this.acc = 0;
            if (this.mode !== 'hero') this.drawCloud();
            else if (this.motivo === 'mareas') { this.drawMareas(); this.desvanece(); }
            else if (this.motivo === 'enjambre') { this.drawEnjambre(); this.desvanece(); }
            else this.drawGrid();
        }

        drawCloud() {
            const ctx = this.ctx, w = this.w, h = this.h;
            ctx.clearRect(0, 0, w, h);
            const top = h * 0.1, span = h * 0.56;
            // un frente avanza de izquierda a derecha y agranda los puntos al pasar
            const head = ((this.t * 0.09) % 1.34) - 0.17;
            for (const p of this.pts) {
                const wave = Math.sin(this.t * 0.85 * p.sp + p.u * 5.2 + p.ph);
                const swirl = Math.cos(this.t * 0.6 * p.sp - p.u * 3.7 + p.ph * 1.4);
                const spreadNow = 0.55 + 0.45 * wave;
                const px = p.u * w + (p.drift * 320 * wave + swirl * 5);
                const py = top + (p.y + p.depth * 0.3 * spreadNow * (1 - p.depth) + p.drift * 3.4 * swirl) * span;
                const near = Math.max(0, 1 - Math.abs(head - p.u) / 0.16);
                // zonas limpias: el bloque de texto arriba-izquierda y el borde superior
                const nx = px / w, ny = py / h;
                const fx = 1 - Math.min(1, Math.max(0, (nx - 0.38) / 0.34));
                const fy = 1 - Math.min(1, Math.max(0, (ny - 0.3) / 0.3));
                const keepOut = Math.min(0.72, Math.min(fx, fy) * 0.72 + Math.max(0, 1 - ny / 0.16) * 0.7);
                if (keepOut > 0.85) continue;
                const twinkle = 0.7 + 0.3 * Math.sin(this.t * 1.1 * p.sp + p.ph);
                const fade = Math.pow(1 - Math.min(1, p.depth), 0.85);
                const a = (0.32 + near * 0.4) * twinkle * (0.3 + fade * 0.7) * (1 - keepOut);
                if (a < 0.02) continue;
                ctx.fillStyle = p.band
                    ? 'rgba(2,169,195,' + (a * 0.85).toFixed(3) + ')'
                    : 'rgba(104,132,148,' + (a * 0.85).toFixed(3) + ')';
                ctx.beginPath();
                ctx.arc(px, py, Math.max(1.2, p.s * (1.9 + fade * 1.3) * (1 + near * 1.5)), 0, 6.2832);
                ctx.fill();
            }
        }

        drawGrid() {
            const ctx = this.ctx, w = this.w, h = this.h, t = this.t;
            const dark = this.mode === 'hero';
            ctx.clearRect(0, 0, w, h);
            const cols = w > 1000 ? (dark ? 96 : 130) : 70, rows = dark ? 26 : 38;
            const soft = this.soft;
            // Menos frecuencia horizontal = cumbres mas anchas, dibujo estirado.
            const fx = soft ? 4.6 : 8.4;
            // Atenuacion global de trazos.
            const dim = soft ? 0.42 : 1;
            // Cumbres mas altas. Se aplica solo al dibujar, no al 'hgt': si
            // escalara la altura misma, mas tramos superarian los umbrales
            // FLOOR y 0.3 y el dibujo se llenaria de lineas.
            const lift = soft ? 1.3 : 1;
            const horizon = h * (dark ? 0.22 : 0.34), seed = this.off;
            const drift = t * 0.035;
            const FLOOR = 0.055;                       // bajo este relieve no se dibuja nada
            const P = [];
            for (let j = 0; j <= rows; j++) {
                const vy = j / rows;
                const persp = 0.1 + Math.pow(vy, 1.85) * 1.6;
                const row = [];
                for (let i = 0; i <= cols; i++) {
                    const vx = i / cols;
                    // cordillera de borde a borde: solo cae en los extremos
                    const mass = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(vx - 0.5) * 2, 3.4)), 0.85)
                        * Math.pow(Math.max(0, 1 - Math.abs(vy - 0.56) * 1.7), 0.8);
                    const r = ridged(vx * fx + drift, vy * 3.4 - drift * 0.6, seed);
                    const hgt = Math.max(0, r - 0.26) * mass * 1.7;
                    row.push({
                        x: w * (0.5 + (vx - 0.5) * (0.78 + persp * 0.42)),
                        y: horizon + vy * (h - horizon) * (dark ? 0.88 : 0.99) - hgt * (h - horizon) * (dark ? 1.06 : 0.95) * lift * (0.35 + persp * 0.55),
                        persp, hgt
                    });
                }
                P.push(row);
            }
            const stroke = dark
                ? a => 'rgba(120,215,238,' + (a * 0.95 * dim).toFixed(3) + ')'
                : a => 'rgba(11,30,47,' + (a * dim).toFixed(3) + ')';
            // solo los tramos con relieve: la planicie desaparece
            const runs = (get, n, colorFor) => {
                let on = false;
                ctx.beginPath();
                for (let k = 0; k <= n; k++) {
                    const p = get(k);
                    if (p.hgt < FLOOR) { on = false; continue; }
                    on ? ctx.lineTo(p.x, p.y) : (ctx.moveTo(p.x, p.y), on = true);
                }
                ctx.strokeStyle = colorFor;
                ctx.stroke();
            };
            ctx.lineWidth = dark ? 0.6 : 0.55;
            for (let j = 0; j <= rows; j++) {
                const row = P[j], f2 = 0.25 + (j / rows) * 0.75;
                runs(k => row[k], cols, stroke((dark ? 0.2 : 0.16) * f2));
            }
            const vStep = dark ? 3 : 1;
            for (let i = 0; i <= cols; i += vStep) {
                runs(k => P[k][i], rows, stroke(dark ? 0.11 : 0.12));
            }
            // filo de cumbres
            ctx.lineWidth = dark ? 1 : 0.9;
            for (let j = 4; j <= rows; j += (dark ? 9 : 5)) {
                const row = P[j];
                let on = false;
                ctx.beginPath();
                for (let i = 0; i <= cols; i++) {
                    if (row[i].hgt < 0.3) { on = false; continue; }
                    on ? ctx.lineTo(row[i].x, row[i].y) : (ctx.moveTo(row[i].x, row[i].y), on = true);
                }
                ctx.strokeStyle = dark
                    ? 'rgba(47,195,227,' + (0.44 * dim).toFixed(3) + ')'
                    : 'rgba(2,169,195,' + (0.4 * dim).toFixed(3) + ')';
                ctx.stroke();
            }
        }
    }

    // ---------- arranque ----------
    // El hero cambia de motivo en cada carga. Se recuerda el ultimo en la
    // sesion para no repetirlo seguido: con tres motivos, el azar puro daria
    // la misma animacion dos veces de cada tres pares de recargas.
    const MOTIVOS = ['cordillera', 'mareas', 'enjambre'];

    function sorteaMotivo() {
        let previo = null;
        try { previo = sessionStorage.getItem('lva-hero'); } catch (e) { }
        const pool = MOTIVOS.filter(m => m !== previo);
        const elegido = pool[(Math.random() * pool.length) | 0];
        try { sessionStorage.setItem('lva-hero', elegido); } catch (e) { }
        return elegido;
    }

    function startFields() {
        const canvases = document.querySelectorAll('canvas[data-field]');
        if (!canvases.length) return;

        const seed = (Math.random() * 1e9) | 0;
        const fields = [];
        const motivo = sorteaMotivo();
        canvases.forEach((c, i) => {
            const mode = c.getAttribute('data-field');
            // La pantalla de acceso (data-soft) conserva siempre la cordillera:
            // alli el dibujo va detras de un formulario y esta calibrado para eso.
            const m = (mode === 'hero' && !c.hasAttribute('data-soft')) ? motivo : 'cordillera';
            fields.push(new Field(c, mode, mode === 'hero' ? seed : (seed ^ 0x9e3779b9) + i, m));
        });

        const onResize = () => fields.forEach(f => f.resize());
        onResize();
        window.addEventListener('resize', onResize);

        // Si el canvas nace sin tamaño (fuentes cargando, panel oculto), se
        // reintenta: si no, se quedaría en blanco para siempre.
        if ('ResizeObserver' in window) {
            const ro = new ResizeObserver(() => fields.forEach(f => { if (!f.w) f.resize(); }));
            fields.forEach(f => ro.observe(f.c));
        }

        const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduce) { fields.forEach(f => { f.acc = 999; f.draw(0); }); return; }

        if ('IntersectionObserver' in window) {
            const io = new IntersectionObserver(entries => {
                entries.forEach(e => {
                    const f = fields.find(x => x.c === e.target);
                    if (f) f.visible = e.isIntersecting;
                });
            }, { rootMargin: '120px' });
            fields.forEach(f => io.observe(f.c));
        }

        // Un cuadro inmediato, para que nada se vea vacío antes del primer rAF
        fields.forEach(f => { f.acc = 999; f.draw(0); });

        let last = performance.now();
        const loop = now => {
            const dt = Math.min(now - last, 48); last = now;
            for (const f of fields) {
                if (!f.w) f.resize();
                if (f.visible) f.draw(dt);
            }
            requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
    }

    // ---------- acordeón de Soluciones ----------
    // Exclusivo: abrir una cierra las demás, como en el prototipo.
    // Formulario de la pagina "Agenda tu demo".
    function startDemo() {
        const form = document.getElementById('form-demo');
        if (!form) return;
        const aviso = document.getElementById('demo-msg');
        /* La trampa para robots queda fuera: no se valida ni se pinta, y no
           vive dentro de un .field, asi que pintarla reventaria. */
        const campos = [...form.querySelectorAll('input, select, textarea')]
            .filter(c => !c.hasAttribute('data-trampa'));

        const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

        const problema = c => {
            const v = c.value.trim();
            if (c.hasAttribute('required') && !v) {
                return c.tagName === 'SELECT' ? 'Elige una opción.' : 'Este campo es obligatorio.';
            }
            if (!v) return '';
            if (c.type === 'email' && !CORREO.test(v)) return 'Revisa el correo: parece que falta el dominio.';
            if (c.type === 'tel' && !/^[\d+()\s-]{6,}$/.test(v)) return 'Solo números, espacios y + ( ) -';
            if (c.id === 'd-mensaje' && v.length < 10) return 'Cuéntanos un poco más, con una frase basta.';
            return '';
        };

        const pintar = (c, texto) => {
            const campo = c.closest('.field');
            let error = campo.querySelector('.field__error');
            if (texto) {
                if (!error) {
                    error = document.createElement('p');
                    error.className = 'field__error';
                    error.id = c.id + '-error';
                    campo.appendChild(error);
                }
                error.textContent = texto;
                c.setAttribute('aria-invalid', 'true');
                c.setAttribute('aria-describedby', error.id);
            } else if (error) {
                error.remove();
                c.removeAttribute('aria-invalid');
                c.removeAttribute('aria-describedby');
            }
        };

        campos.forEach(c => {
            /* Se valida al salir del campo, no mientras se escribe: avisar de que
               un correo esta incompleto cuando aun se esta tecleando es hostil.
               Ya marcado como erroneo, si se corrige al vuelo el aviso desaparece. */
            c.addEventListener('blur', () => pintar(c, problema(c)));
            c.addEventListener('input', () => {
                if (c.getAttribute('aria-invalid')) pintar(c, problema(c));
            });
            c.addEventListener('change', () => {
                if (c.tagName === 'SELECT') pintar(c, problema(c));
            });
        });

        form.addEventListener('submit', e => {
            e.preventDefault();
            /* El envio no esta conectado; lo hara IT. Se intercepta para que los
               datos personales no viajen a ninguna parte mientras tanto: sin
               action, el navegador los mandaria al propio servidor. */
            let primero = null;
            campos.forEach(c => {
                const t = problema(c);
                pintar(c, t);
                if (t && !primero) primero = c;
            });
            if (primero) {
                primero.focus();
                primero.scrollIntoView({ block: 'center', behavior: 'smooth' });
                aviso.textContent = 'Revisa los campos marcados.';
                aviso.className = 'demo__msg demo__msg--mal';
                return;
            }
            entregar(form, aviso, form.querySelector('.demo__enviar'));
        });
    }

    /* Entrega de la solicitud de demo.

       Va a un Apps Script publicado en la cuenta de Google de LVA (el codigo
       esta en docs/apps-script-demo.gs), que manda el correo. No interviene
       ningun proveedor externo y el sitio no guarda ninguna clave: la URL solo
       permite enviar, no leer nada.

       Apps Script no declara CORS de forma fiable, asi que si la respuesta no
       se puede leer se reintenta en modo opaco. En ese caso el envio ocurre
       igual, pero no se puede confirmar; por eso el mensaje de exito no promete
       mas de lo que sabe. */
    const ENVIO_DEMO = '';   /* <- pegar aqui la URL /exec del Apps Script */
    const CORREO_DEMO = 'andrea.perez@lvaindices.com';

    function limpiar(form) {
        form.reset();
        [...form.querySelectorAll('[aria-invalid]')].forEach(c => c.removeAttribute('aria-invalid'));
        [...form.querySelectorAll('.field__error')].forEach(e => e.remove());
    }

    /* El agradecimiento ocupa el lugar del formulario, no un renglon debajo.
       El foco se mueve ahi para que quien navegue con teclado o lector de
       pantalla se entere de que la solicitud salio. */
    function agradecer(form) {
        const bloque = document.getElementById('demo-gracias');
        if (!bloque) return;

        form.hidden = true;
        bloque.hidden = false;
        bloque.setAttribute('tabindex', '-1');
        bloque.focus({ preventScroll: true });
        bloque.scrollIntoView({ block: 'center', behavior: 'smooth' });

        const otra = document.getElementById('demo-otra');
        if (otra && !otra.dataset.listo) {
            otra.dataset.listo = '1';
            otra.addEventListener('click', () => {
                bloque.hidden = true;
                form.hidden = false;
                const primero = form.querySelector('input, select, textarea');
                if (primero) primero.focus();
            });
        }
    }

    async function entregar(form, aviso, boton) {
        if (!ENVIO_DEMO) {
            aviso.textContent = 'El envío aún no está conectado. Escríbenos a ' + CORREO_DEMO + '.';
            aviso.className = 'demo__msg demo__msg--nota';
            return;
        }

        const datos = new URLSearchParams();
        [...form.querySelectorAll('input, select, textarea')].forEach(c => {
            if (c.name) datos.append(c.name, c.value.trim());
        });
        datos.append('origen', location.hostname || 'local');

        boton.disabled = true;
        const textoBoton = boton.textContent;
        boton.textContent = 'Enviando\u2026';
        aviso.textContent = '';
        aviso.className = 'demo__msg';

        const cuerpo = {
            method: 'POST',
            body: datos,
            headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' }
        };

        try {
            let confirmado = false;
            try {
                const r = await fetch(ENVIO_DEMO, cuerpo);
                const j = await r.json();
                if (!j.ok) throw new Error(j.error || 'rechazado');
                confirmado = true;
            } catch (err) {
                /* Casi siempre es CORS, no un fallo de envio: se reintenta a ciegas. */
                await fetch(ENVIO_DEMO, Object.assign({ mode: 'no-cors' }, cuerpo));
            }

            limpiar(form);
            aviso.textContent = '';
            aviso.className = 'demo__msg';
            agradecer(form);

        } catch (err) {
            aviso.textContent = 'No pudimos enviar la solicitud. Inténtalo de nuevo o escríbenos a ' +
                CORREO_DEMO + '.';
            aviso.className = 'demo__msg demo__msg--mal';
        } finally {
            boton.disabled = false;
            boton.textContent = textoBoton;
        }
    }

    // Menu de areas de Soluciones. Sustituye al acordeon de "Leer mas".
    function startTabs() {
        const strip = document.querySelector('.tabs__strip');
        if (!strip) return;
        const tabs = [...strip.querySelectorAll('[role="tab"]')];
        if (!tabs.length) return;

        /* La pestaña activa va en negrita, que ocupa mas ancho: sin esto las
           demas se corren un par de pixeles al cambiar de area. Se guarda el
           texto para que el CSS reserve de antemano el ancho de la negrita. */
        tabs.forEach(t => { t.dataset.texto = t.textContent.trim(); });

        const select = (tab, mover) => {
            tabs.forEach(t => {
                const activa = t === tab;
                t.setAttribute('aria-selected', String(activa));
                // Solo la activa es tabulable: el patron de pestanas se recorre
                // con las flechas, no con el tabulador.
                t.tabIndex = activa ? 0 : -1;
                const panel = document.getElementById(t.getAttribute('aria-controls'));
                if (panel) panel.hidden = !activa;
            });
            if (mover) {
                tab.focus();
                // Si la tira esta desplazada en movil, trae la elegida a la vista.
                tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
            }
        };

        /* Señal de carrusel. En movil no caben las cuatro areas y el corte
           limpio hace creer que solo hay dos. Se marca el lado que todavia
           tiene algo por ver, y se quita al llegar al final: una flecha fija
           mentiria.

           Son botones de verdad y desplazan la tira. La primera version era
           decorativa y el clic se colaba a la pestana de detras: se cambiaba
           de area sin que nada se moviera, que es justo lo contrario de lo
           que una flecha promete. */
        const caja = strip.parentElement;

        const flecha = (lado, etiqueta, signo) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'tabs__ir tabs__ir--' + lado;
            b.setAttribute('aria-label', etiqueta);
            // El teclado ya recorre las areas con las flechas del cursor: estos
            // botones son ayuda para el dedo y el raton, y no entran al tabulador.
            b.tabIndex = -1;
            b.addEventListener('click', () => {
                strip.scrollBy({ left: signo * strip.clientWidth * 0.8, behavior: 'smooth' });
            });
            caja.appendChild(b);
            return b;
        };
        flecha('izq', 'Ver áreas anteriores', -1);
        flecha('der', 'Ver más áreas', 1);

        const señales = () => {
            const resto = strip.scrollWidth - strip.clientWidth;
            caja.classList.toggle('hay-izq', strip.scrollLeft > 4);
            caja.classList.toggle('hay-der', resto > 4 && strip.scrollLeft < resto - 4);
        };
        strip.addEventListener('scroll', señales, { passive: true });
        window.addEventListener('resize', señales);
        señales();

        tabs.forEach((tab, i) => {
            tab.addEventListener('click', () => select(tab, false));
            tab.addEventListener('keydown', e => {
                const salto = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
                if (salto) {
                    e.preventDefault();
                    select(tabs[(i + salto + tabs.length) % tabs.length], true);
                } else if (e.key === 'Home') {
                    e.preventDefault(); select(tabs[0], true);
                } else if (e.key === 'End') {
                    e.preventDefault(); select(tabs[tabs.length - 1], true);
                }
            });
        });
    }

    // ---------- menú sandwich ----------
    // Solo actúa bajo 1024px; de ahí para arriba el CSS deja el menú completo
    // y este código no estorba porque el panel es display:contents.
    function startNav() {
        // La barra es fija: se le pone fondo en cuanto se deja el borde superior,
        // para que los enlaces no se pierdan sobre las secciones claras.
        const barra = document.querySelector('.nav');
        if (barra) {
            const apoya = () => barra.classList.toggle('is-fija', window.scrollY > 8);
            apoya();
            addEventListener('scroll', apoya, { passive: true });
        }

        const toggle = document.getElementById('nav-toggle');
        const panel = document.getElementById('nav-collapse');
        if (!toggle || !panel) return;

        const mq = window.matchMedia('(max-width: 1023.98px)');

        const setOpen = open => {
            panel.classList.toggle('is-open', open);
            toggle.setAttribute('aria-expanded', String(open));
            toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
        };

        toggle.addEventListener('click', () => {
            setOpen(toggle.getAttribute('aria-expanded') !== 'true');
        });

        // Al elegir un destino el panel sobra
        panel.addEventListener('click', e => {
            if (e.target.closest('a')) setOpen(false);
        });

        document.addEventListener('keydown', e => {
            if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
                setOpen(false);
                toggle.focus();
            }
        });

        document.addEventListener('click', e => {
            if (toggle.getAttribute('aria-expanded') !== 'true') return;
            if (!e.target.closest('.nav')) setOpen(false);
        });

        // Si se pasa a escritorio con el panel abierto, se limpia el estado:
        // si no, quedaría un aria-expanded="true" sobre un botón invisible.
        mq.addEventListener('change', () => { if (!mq.matches) setOpen(false); });
    }

    function init() { startFields(); startTabs(); startNav(); startDemo(); }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
