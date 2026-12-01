/* Editor WYSIWYG de posts del blog LVA.
   La página que ves ES el post: se edita encima, con la hoja de estilos real
   del sitio. Al exportar se clona el documento y se le quita todo lo del
   editor, así que lo que ves es exactamente lo que se publica.
   Herramienta interna: no se despliega ni se enlaza desde el sitio. */
(() => {
  const $ = s => document.querySelector(s);
  const texto = $('#texto'), zona = $('#zona');
  let media = null;              // { tipo, ext, blob, url } o { tipo:'youtube', id }

  /* ---------- el placeholder vuelve al vaciar ----------
     El CSS lo muestra con :empty, pero al borrar el último carácter el
     navegador deja un <br> dentro y el elemento deja de estar vacío: el
     placeholder no volvía a aparecer nunca. Se limpia ese resto.
     El cuerpo puede llevar imagen o video sin texto, así que ahí se comprueba
     además que no quede ningún medio dentro. */
  const normalizaVacio = el => {
    if (!el) return;
    const sinTexto = el.textContent.replace(/\u200B/g, '').trim() === '';
    const sinMedios = !el.querySelector('img, video, iframe, figure');
    if (sinTexto && sinMedios && el.innerHTML !== '') el.innerHTML = '';
  };
  document.querySelectorAll('[contenteditable][data-vacio]').forEach(el => {
    ['input', 'blur'].forEach(ev => el.addEventListener(ev, () => normalizaVacio(el)));
    normalizaVacio(el);
  });

  /* ---------- utilidades ---------- */
  const aRuta = t => String(t).toLowerCase().normalize('NFD')
    .replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '').slice(0, 60);

  const titulo = () => $('.post__titulo').textContent.trim();
  const base = () => aRuta(titulo()) || 'post';
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  /* Los avisos salen arriba, bajo la barra, y con tono: «bien» o «mal». Lo que
     se confirma o falla al publicar importa demasiado para un renglón discreto
     en una esquina. Los de error duran más: hay algo que leer. */
  let temporizador;
  /* El tercer argumento añade un enlace al aviso: {texto, url}. Se usa al
     publicar, para ir a ver el resultado sin buscar la pestaña del sitio.
     Con enlace el aviso dura más: hay algo que pulsar. */
  const avisa = (t, tono, enlace) => {
    const a = $('#aviso');
    a.textContent = t;
    a.className = 'aviso ver' + (tono ? ' ' + tono : '');

    if (enlace) {
      const l = document.createElement('a');
      l.className = 'aviso__ir';
      l.href = enlace.url;
      l.target = '_blank';
      l.rel = 'noopener';
      l.textContent = enlace.texto;
      a.appendChild(l);
    }

    clearTimeout(temporizador);
    const dura = enlace ? 12000 : (tono === 'mal' ? 7000 : 4500);
    temporizador = setTimeout(() => a.classList.remove('ver'), dura);
  };

  const MESES = ['enero','febrero','marzo','abril','mayo','junio','julio',
                 'agosto','septiembre','octubre','noviembre','diciembre'];
  const hoy = () => { const d = new Date();
    return d.getDate() + ' ' + MESES[d.getMonth()] + ' ' + d.getFullYear(); };
  $('[data-campo="fecha"]').textContent = hoy();

  /* ---------- barra flotante de formato ----------
     Aparece sobre la selección, como en Squarespace. Se usa execCommand: está
     marcado como obsoleto pero no hay sustituto equivalente y funciona en todo.
     Es una herramienta interna, no código del sitio publicado. */
  const flot = $('#flot');

  const colocaBarra = () => {
    const sel = window.getSelection();
    if (!sel.rangeCount || sel.isCollapsed || !texto.contains(sel.anchorNode)) {
      flot.classList.remove('ver'); return;
    }
    const r = sel.getRangeAt(0).getBoundingClientRect();
    if (!r.width && !r.height) { flot.classList.remove('ver'); return; }
    flot.classList.add('ver');
    const x = r.left + r.width / 2 + scrollX - flot.offsetWidth / 2;
    const y = r.top + scrollY - flot.offsetHeight - 10;
    flot.style.left = Math.max(8, Math.min(x, scrollX + innerWidth - flot.offsetWidth - 8)) + 'px';
    flot.style.top  = Math.max(scrollY + 60, y) + 'px';
  };

  document.addEventListener('selectionchange', colocaBarra);
  addEventListener('scroll', () => flot.classList.contains('ver') && colocaBarra());

  flot.addEventListener('mousedown', e => e.preventDefault());
  flot.querySelectorAll('[data-cmd]').forEach(b =>
    b.addEventListener('click', () => { document.execCommand(b.dataset.cmd, false, null); recalcula(); }));
  flot.querySelectorAll('[data-bloque]').forEach(b =>
    b.addEventListener('click', () => { document.execCommand('formatBlock', false, b.dataset.bloque); recalcula(); }));
  $('#bEnlace')?.addEventListener('click', () => {
    const url = prompt('¿A qué dirección lleva el enlace?', 'https://');
    if (url) document.execCommand('createLink', false, url);
  });

  /* Pegar desde Word o Google Docs: conserva lo que es contenido y descarta
     los estilos y etiquetas con que ensucian el portapapeles. */
  texto.addEventListener('paste', e => {
    e.preventDefault();
    const html = e.clipboardData.getData('text/html');
    const plano = e.clipboardData.getData('text/plain');
    if (!html) { document.execCommand('insertText', false, plano); return; }
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    const permitidas = ['P','BR','STRONG','B','EM','I','A','UL','OL','LI','H2','H3','BLOCKQUOTE'];
    tmp.querySelectorAll('*').forEach(el => {
      if (!permitidas.includes(el.tagName)) el.replaceWith(...el.childNodes);
      else [...el.attributes].forEach(a => { if (a.name !== 'href') el.removeAttribute(a.name); });
    });
    document.execCommand('insertHTML', false, tmp.innerHTML);
  });

  /* ---------- encuadre de la portada ----------
     La portada se muestra en 16:9 y casi ninguna foto lo es, así que algo se
     recorta. Antes decidía el navegador —siempre el centro— y las caras
     quedaban cortadas. Ahora se arrastra la imagen para elegir qué se ve.

     Se guarda como porcentajes y viaja al post y a la tarjeta del listado como
     `object-position`, que es una línea de CSS: nada que recortar ni procesar,
     y la imagen original se sube intacta. */
  let encuadre = { x: 50, y: 50 };

  const encuadreCss = () => encuadre.x + '% ' + encuadre.y + '%';

  function haceArrastrable(img) {
    img.style.cursor = 'grab';
    img.title = 'Arrastra para elegir qué parte se ve';

    img.addEventListener('pointerdown', ev => {
      ev.preventDefault();
      const caja = img.getBoundingClientRect();
      const ini = { x: ev.clientX, y: ev.clientY, ex: encuadre.x, ey: encuadre.y };
      img.setPointerCapture(ev.pointerId);
      img.style.cursor = 'grabbing';

      const mueve = e => {
        /* Mover la imagen hacia abajo muestra la parte de arriba: por eso resta. */
        const dx = (e.clientX - ini.x) / caja.width * 100;
        const dy = (e.clientY - ini.y) / caja.height * 100;
        encuadre.x = Math.min(100, Math.max(0, Math.round(ini.ex - dx)));
        encuadre.y = Math.min(100, Math.max(0, Math.round(ini.ey - dy)));
        img.style.objectPosition = encuadreCss();
      };

      const suelta = e => {
        img.releasePointerCapture(ev.pointerId);
        img.style.cursor = 'grab';
        img.removeEventListener('pointermove', mueve);
        img.removeEventListener('pointerup', suelta);
        img.removeEventListener('pointercancel', suelta);
        guarda();
      };

      img.addEventListener('pointermove', mueve);
      img.addEventListener('pointerup', suelta);
      img.addEventListener('pointercancel', suelta);
    });
  }

  /* ---------- cabecera ---------- */
  const pintaMedia = () => {
    zona.querySelectorAll('img,video,iframe').forEach(e => e.remove());
    const vacia = $('#zonaVacia');
    if (!media) { vacia.style.display = ''; zona.classList.remove('tiene'); return; }
    vacia.style.display = 'none';
    zona.classList.add('tiene');
    let el;
    if (media.tipo === 'imagen') {
      el = document.createElement('img'); el.src = media.url; el.alt = titulo();
      /* La portada se recorta a 16:9, así que lo que se ve depende de qué parte
         de la imagen quede dentro. Se arrastra para elegirla. */
      el.style.objectPosition = encuadreCss();
      haceArrastrable(el);
    }
    else if (media.tipo === 'video') { el = document.createElement('video'); el.src = media.url; el.controls = true; el.playsInline = true; }
    else { el = document.createElement('iframe');
           el.src = 'https://www.youtube-nocookie.com/embed/' + media.id;
           el.title = titulo(); el.loading = 'lazy'; el.allowFullscreen = true; }
    zona.insertBefore(el, zona.firstChild);
  };

  const leeArchivo = (input, tipo) => {
    const f = input.files[0]; if (!f) return;
    const ext = (f.name.split('.').pop() || (tipo === 'imagen' ? 'jpg' : 'mp4')).toLowerCase();
    media = { tipo, ext, blob: f, url: URL.createObjectURL(f) };
    encuadre = { x: 50, y: 50 };     /* imagen nueva, encuadre nuevo */
    pintaMedia();
  };

  $('#bImagen')?.addEventListener('click', () => $('#fImagen').click());
  $('#bVideo')?.addEventListener('click', () => $('#fVideo').click());
  $('#fImagen')?.addEventListener('change', e => leeArchivo(e.target, 'imagen'));
  $('#fVideo')?.addEventListener('change', e => leeArchivo(e.target, 'video'));
  $('#bQuitar')?.addEventListener('click', () => { media = null; pintaMedia(); });
  $('#bYT')?.addEventListener('click', () => {
    const u = prompt('Pega el enlace del video de YouTube', 'https://www.youtube.com/watch?v=');
    if (!u) return;
    const m = String(u).match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{6,})/);
    if (!m) { avisa('No reconozco ese enlace de YouTube.', 'mal'); return; }
    media = { tipo: 'youtube', id: m[1] };
    pintaMedia();
  });

  /* ---------- el popup de publicar ----------
     El resumen era un metadato aparte que había que acordarse de abrir, y se
     olvidaba. Ahora se pregunta justo donde importa: al publicar. Llega ya
     propuesto desde el texto del post, y se puede reescribir. */
  const pub = $('#panelPublicar'), capaSalir = $('#salirPublicar');

  const cierraPub = () => {
    if (pub) pub.hidden = true;
    if (capaSalir) capaSalir.hidden = true;
  };

  /* Se conserva el nombre por compatibilidad con el resto del archivo. */
  const cierraPanel = cierraPub;

  const marcaFalta = () => {
    $('#resumen')?.classList.add('mal');
    const e = $('#errorResumen'); if (e) e.hidden = false;
  };
  const limpiaFalta = () => {
    $('#resumen')?.classList.remove('mal');
    const e = $('#errorResumen'); if (e) e.hidden = true;
  };

  $('#resumen')?.addEventListener('input', () => { if ($('#resumen').value.trim()) limpiaFalta(); });

  capaSalir?.addEventListener('click', cierraPub);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && pub && !pub.hidden) { cierraPub(); $('#bPublicar')?.focus(); }
  });

  $('#resumen')?.addEventListener('input', () => {
    const n = $('#resumen').value.length, c = $('#cuenta');
    c.textContent = n + ' / 155';
    c.classList.toggle('mal', n > 155);
  });

  /* ---------- recuento y ruta ---------- */
  function recalcula() {
    const n = texto.innerText.trim().split(/\s+/).filter(Boolean).length;
    $('[data-campo="lectura"]').textContent = Math.max(1, Math.round(n / 200)) + ' min de lectura';
    $('#ruta').textContent = 'blog/' + base() + '.html';
    guarda();
  }
  document.addEventListener('input', recalcula);
  recalcula();

  /* ---------- exportar ----------
     Se clona el documento vivo y se le quita lo del editor. Así el archivo
     publicado es literalmente lo que hay en pantalla, sin una segunda
     plantilla que se pueda desincronizar. */
  /* Antes de que un post salga del editor se revisa que no lleve nada del
     editor dentro. Pasó de verdad: el popup de publicar se coló en dos posts
     publicados, con avatar incluido. Si la limpieza falla —porque se añadió un
     bloque nuevo, o porque la pestaña tiene cargada una versión vieja del
     código— esto lo detiene antes de subirlo. */
  const RASTROS = [
    [/id="panelPublicar"|class="pub"/, 'el popup de publicar'],
    [/id="salirPublicar"|class="salir"/, 'la capa de cierre'],
    [/class="adm"/, 'la barra del editor'],
    [/class="panel/, 'un panel del editor'],
    [/class="flot"/, 'la barra de formato'],
    [/class="aviso"/, 'el aviso'],
    [/githubusercontent\.com/, 'el avatar de GitHub'],
    [/Desconectar este navegador/, 'el botón de desconectar'],
    [/<style/, 'estilos del editor']
  ];

  function revisa(html) {
    const malos = RASTROS.filter(r => r[0].test(html)).map(r => r[1]);
    if (malos.length) {
      throw new Error('el post saldría con ' + malos.join(', ') +
        ' dentro. Recarga el editor (Cmd+Shift+R) y vuelve a intentarlo.');
    }
    return html;
  }

  function construye() {
    const d = document.documentElement.cloneNode(true);

    /* Todo lo que es del editor y no del post. La lista por clases se quedó
       corta al añadir el popup de publicar: se coló entero en un post real,
       con el avatar de quien publicaba. Por eso ahora manda `data-editor`,
       que se pone en el HTML y no hay que acordarse de actualizar aquí; la
       lista de clases se mantiene como segunda red. */
    d.querySelectorAll('[data-editor],.adm,.panel,.pub,.salir,.flot,.aviso,' +
                       '.zona__botones,.zona__vacia,#fImagen,#fVideo,script,style')
      .forEach(e => e.remove());

    /* Todo lo que no puso el editor. Al alojarlo en Netlify, su insignia y sus
       meta acaban en el DOM, y las extensiones del navegador inyectan iframes y
       nodos sueltos: sin esto se cuelan en el archivo exportado. La primera
       exportacion real pesaba 22KB, de los que 13 eran basura de este tipo. */
    d.querySelectorAll('iframe:not(.post__media iframe), meta[name="hosting-provider"],' +
                       'meta[name="netlify-deploy"], input[type="file"], [data-nl-ready],' +
                       '[id^="nl-"], [class^="nl-"]').forEach(e => e.remove());
    d.querySelectorAll('body > *').forEach(e => {
      if ([...e.attributes].some(a => /^data-v-[0-9a-f]{6,}$/.test(a.name))) e.remove();
    });
    // Comentarios inyectados por el host
    const paseo = document.createTreeWalker(d, NodeFilter.SHOW_COMMENT);
    const fuera = [];
    while (paseo.nextNode()) if (/netlify/i.test(paseo.currentNode.nodeValue)) fuera.push(paseo.currentNode);
    fuera.forEach(c => c.remove());

    /* Netlify reescribe los enlaces a rutas absolutas (/blog en vez de
       ../blog.html). En GitHub Pages el sitio cuelga de /potencialweblva/, asi
       que una ruta absoluta apuntaria fuera. Se devuelven a relativas. */
    d.querySelectorAll('a[href^="/"]').forEach(a => {
      const h = a.getAttribute('href');
      if (h.startsWith('//')) return;
      a.setAttribute('href',
        h === '/' ? '../index.html'
        : h.startsWith('/#') ? '../index.html' + h.slice(1)
        : '../' + h.slice(1).replace(/^(blog|acceso)$/, '$1.html'));
    });
    d.querySelectorAll('[contenteditable]').forEach(e => {
      e.removeAttribute('contenteditable'); e.removeAttribute('data-vacio');
    });
    d.querySelectorAll('[data-campo]').forEach(e => e.removeAttribute('data-campo'));
    d.querySelector('#zona')?.classList.remove('zona', 'tiene');
    d.querySelector('#zona')?.removeAttribute('id');
    d.querySelector('#texto')?.removeAttribute('id');
    d.querySelector('meta[name="robots"]')?.remove();

    const img = d.querySelector('.post__media img, .post__media video');
    if (img && media && media.tipo !== 'youtube') {
      img.src = 'images/' + base() + '.' + media.ext;
      /* El title es la pista del editor para arrastrar: fuera del post. Y el
         alt se rellena aquí y no al subir la imagen, porque el título puede
         escribirse después — se quedaba vacío. */
      img.removeAttribute('title');
      if (img.tagName === 'IMG') img.alt = titulo();
      if (media.tipo === 'imagen' && (encuadre.x !== 50 || encuadre.y !== 50))
        img.setAttribute('style', 'object-position:' + encuadreCss());
      else img.removeAttribute('style');
    }
    d.querySelectorAll('video').forEach(v => { v.removeAttribute('controls'); v.setAttribute('controls',''); });

    d.querySelector('title').textContent = titulo() + ' - Blog - LVA Índices';
    let desc = d.querySelector('meta[name="description"]');
    if (!desc) { desc = d.ownerDocument.createElement('meta'); desc.name = 'description';
                 d.querySelector('head').appendChild(desc); }
    desc.setAttribute('content', $('#resumen').value.trim());
    d.querySelector('link[href="editor.js"]')?.remove();
    d.querySelector('body').style.paddingTop = '';
    d.querySelector('body').removeAttribute('style');

    const cuerpo = '<script src="../assets/brand/field.js"><\/script>';
    return revisa('<!DOCTYPE html>\n<html lang="es">\n' +
      d.innerHTML.replace('</body>', cuerpo + '\n</body>') + '\n</html>\n');
  }

  const baja = (contenido, nombre, tipo) => {
    const a = document.createElement('a');
    a.href = contenido instanceof Blob ? URL.createObjectURL(contenido)
           : 'data:' + tipo + ';charset=utf-8,' + encodeURIComponent(contenido);
    a.download = nombre; a.click();
  };

  $('#bDescargar')?.addEventListener('click', async () => {
    if (!titulo()) { avisa('Falta el título del post.', 'mal'); return; }
    if (!$('#resumen').value.trim()) {
      $('#bPublicar')?.click();      /* abre el popup, que es donde se pide */
      return; }
    limpiaFalta();

    const boton = $('#bDescargar');
    boton.disabled = true;
    const rotulo = boton.textContent;
    boton.textContent = 'Preparando…';

    try {
      await preparaPortada();

      /* Un solo archivo con la estructura ya puesta: se descomprime encima
         del sitio y cada cosa cae en su carpeta. Antes eran tres descargas
         sueltas y había que acertar dónde iba cada una. */
      const archivos = [
        { ruta: 'blog/' + base() + '.html', datos: construye() }
      ];

      if (media && media.tipo === 'imagen')
        archivos.push({ ruta: 'blog/images/' + base() + '.' + media.ext, datos: media.blob });

      if (media && media.tipo === 'video') {
        archivos.push({ ruta: 'blog/images/' + base() + '.' + media.ext, datos: media.blob });
        if (portada && portada.blob)
          archivos.push({ ruta: 'blog/images/' + portada.nombre, datos: portada.blob });
      }

      archivos.push({ ruta: 'blog.html', datos: await listadoActualizado() });

      baja(await creaZip(archivos), base() + '.zip');
      avisa('Listo: descomprime el archivo encima del sitio y cada cosa va a su carpeta.', 'bien');

    } catch (e) {
      /* Si el post en sí no es válido no hay respaldo que valga: mejor no
         entregar nada que entregar un archivo con el editor dentro. */
      let html = null;
      try { html = construye(); } catch (err) {
        avisa('No puedo generar el post: ' + err.message, 'mal');
        return;
      }
      /* El fallo fue al empaquetar: se entregan los archivos sueltos. */
      baja(html, base() + '.html', 'text/html');
      if (media && media.tipo !== 'youtube')
        setTimeout(() => baja(media.blob, base() + '.' + media.ext), 400);
      setTimeout(() => baja(tarjeta(), base() + '-tarjeta.txt', 'text/plain'), 800);
      avisa('No pude armar el paquete (' + e.message + '). Te dejo los archivos sueltos y la tarjeta en .txt.', 'mal');
    } finally {
      boton.disabled = false;
      boton.textContent = rotulo;
    }
  });

  /* La tarjeta del listado, con el mismo marcado que usa blog.html */
  /* La miniatura del listado.

     Antes se asumia que la portada siempre era una imagen: con video, con
     YouTube o sin portada, la tarjeta apuntaba a un archivo inexistente y
     salia rota en el blog. Ahora cada caso resuelve la suya:

       imagen   -> la propia portada, que ya se descarga
       video    -> un fotograma extraido del video, descargado aparte
       YouTube  -> la miniatura que YouTube ya publica del video
       nada     -> sin imagen; la tarjeta queda como bloque de color

     Se calcula al pulsar Descargar, porque sacar el fotograma lleva su tiempo. */
  let portada = null;    /* { src, blob, nombre } */

  function fotogramaDeVideo(blob) {
    return new Promise(resolve => {
      const v = document.createElement('video');
      v.preload = 'auto';
      v.muted = true;
      v.playsInline = true;
      v.src = URL.createObjectURL(blob);

      /* Se prueban varios instantes y se mide el brillo: muchos videos abren
         en negro o con un fundido, y el primer fotograma util no esta donde
         uno cree. Se queda con el primero que no sea practicamente negro; si
         ninguno lo es, devuelve el ultimo (mejor eso que nada). */
      const momentos = [0.1, 0.25, 0.5, 0.75];
      let paso = 0, mejor = null, mejorBrillo = -1;

      const fin = () => { URL.revokeObjectURL(v.src); resolve(mejor); };
      const corta = setTimeout(fin, 12000);

      const dibuja = () => {
        const c = document.createElement('canvas');
        c.width = v.videoWidth; c.height = v.videoHeight;
        const ctx = c.getContext('2d');
        ctx.drawImage(v, 0, 0);

        /* Brillo medio sobre una rejilla, no sobre cada pixel. */
        let suma = 0, n = 0;
        const d = ctx.getImageData(0, 0, c.width, c.height).data;
        for (let k = 0; k < d.length; k += 4 * 97) { suma += (d[k] + d[k+1] + d[k+2]) / 3; n++; }
        const brillo = n ? suma / n : 0;

        return { c, brillo };
      };

      const siguiente = () => {
        if (paso >= momentos.length) { clearTimeout(corta); fin(); return; }
        const dur = (isFinite(v.duration) && v.duration > 0) ? v.duration : 4;
        v.currentTime = Math.max(0.05, dur * momentos[paso++]);
      };

      v.addEventListener('error', () => { clearTimeout(corta); fin(); });
      v.addEventListener('loadeddata', siguiente);

      v.addEventListener('seeked', () => {
        let r;
        try { r = dibuja(); } catch (e) { clearTimeout(corta); fin(); return; }

        if (r.brillo > mejorBrillo) {
          mejorBrillo = r.brillo;
          r.c.toBlob(b => {
            mejor = b;
            if (r.brillo >= 18) { clearTimeout(corta); fin(); }   /* suficientemente claro */
            else siguiente();
          }, 'image/jpeg', 0.86);
        } else {
          siguiente();
        }
      });
    });
  }

  async function preparaPortada() {
    if (!media) { portada = null; return; }

    if (media.tipo === 'imagen') {
      /* El mismo encuadre que en el post: si no, la miniatura enseña otra parte
         de la foto y parecen dos imágenes distintas. */
      portada = { src: 'blog/images/' + base() + '.' + media.ext,
                  estilo: (encuadre.x !== 50 || encuadre.y !== 50) ? encuadreCss() : '' };
      return;
    }

    if (media.tipo === 'youtube') {
      /* maxresdefault no existe en videos antiguos, y YouTube no devuelve un
         error: entrega una imagen gris de 120px. Se comprueba el ancho y se
         cae a hqdefault, que existe siempre. */
      const mide = u => new Promise(ok => {
        const i = new Image();
        i.onload = () => ok(i.naturalWidth);
        i.onerror = () => ok(0);
        i.src = u;
      });
      const alta = 'https://img.youtube.com/vi/' + media.id + '/maxresdefault.jpg';
      const ancho = await mide(alta);
      portada = { src: ancho > 320 ? alta
                     : 'https://img.youtube.com/vi/' + media.id + '/hqdefault.jpg' };
      return;
    }

    const foto = await fotogramaDeVideo(media.blob);
    portada = foto
      ? { src: 'blog/images/' + base() + '-portada.jpg', blob: foto, nombre: base() + '-portada.jpg' }
      : null;
  }

  const tarjeta = () => {
    return '            <a class="entrada" href="blog/' + base() + '.html">\n' +
(portada
  ? '                <div class="entrada__foto">\n' +
    '                    <img src="' + portada.src + '"\n' +
    (portada.estilo ? '                         style="object-position:' + portada.estilo + '"\n' : '') +
    '                         alt="' + esc(titulo()) + '" loading="lazy">\n' +
    '                </div>\n'
  : '                <div class="entrada__foto"></div>\n') +
'                <div class="entrada__meta">\n' +
'                    <span>' + esc($('[data-campo="fecha"]').textContent.trim()) + '</span>\n' +
'                    <i></i>\n' +
'                    <span>' + esc($('#etiqueta').value) + '</span>\n' +
'                </div>\n' +
'                <h2 class="entrada__titulo">' + esc(titulo()) + '</h2>\n' +
'                <p class="entrada__bajada">' + esc($('#resumen').value) + '</p>\n' +
'                <span class="entrada__enlace">Leer el artículo &rarr;</span>\n' +
'            </a>';
  };

  /* Devuelve el blog.html actual con la tarjeta ya insertada arriba del listado.
     Se lee el archivo real del sitio, así que respeta lo que ya haya publicado. */
  const listadoActualizado = async () => {
    const r = await fetch('../blog.html', { cache: 'no-store' });
    if (!r.ok) throw new Error('no se pudo leer blog.html');
    const html = await r.text();
    const marca = '<div class="blog__grid">';
    const i = html.indexOf(marca);
    if (i < 0) throw new Error('no se encontró el listado en blog.html');
    if (html.includes('blog/' + base() + '.html'))
      throw new Error('ese post ya está en el listado');
    const corte = i + marca.length;
    /* blog.html usa CRLF: la tarjeta se inserta con el mismo fin de línea del
       archivo, para no dejarlo con finales mezclados. */
    const eol = html.includes('\r\n') ? '\r\n' : '\n';
    const bloque = tarjeta().split('\n').join(eol);
    return html.slice(0, corte) + eol + eol + bloque + html.slice(corte);
  };

  /* ---------- publicar ----------

     Todo lo que sabe de GitHub vive en publicar.js. Aqui solo se usa si esta
     cargado: sin el, el editor funciona igual y se descarga el paquete. */
  const hayPublicacion = () => !!(window.github);

  /* El botón de la barra dice siempre «Publicar»; quién está conectado se ve
     dentro del popup, que es donde hace falta saberlo. */
  async function saluda() {
    if (!hayPublicacion()) return;
    const quien = $('#quien');
    const yo = await window.github.quienEs().catch(() => null);

    if (!yo || yo.sinPermiso) {
      if (yo && yo.sinPermiso) window.github.token(null);
      if (quien) quien.hidden = true;
      $('#bDesconectar').hidden = true;
      return;
    }
    quien.hidden = false;
    quien.innerHTML = (yo.avatar ? '<img src="' + yo.avatar + '" alt="">' : '') + esc(yo.nombre);
    $('#bDesconectar').hidden = false;
  }

  function abreConexion() {
    $('#panelConexion').hidden = false;
    cierraPub();
    $('#panelEntradas').hidden = true;
    setTimeout(() => $('#token').focus(), 50);
  }

  $('#bConectar')?.addEventListener('click', async () => {
    const campo = $('#token'), error = $('#errorConexion');
    const t = campo.value.trim();
    if (!t) { error.textContent = 'Pega la credencial.'; return; }

    error.textContent = 'Comprobando…';
    window.github.token(t);
    const yo = await window.github.quienEs().catch(() => null);

    if (!yo) { window.github.token(null); error.textContent = 'Esa credencial no sirve o ha caducado.'; return; }
    if (yo.sinPermiso) {
      window.github.token(null);
      error.textContent = 'La credencial no tiene permiso de escritura en el repositorio.';
      return;
    }
    campo.value = ''; error.textContent = '';
    $('#panelConexion').hidden = true;
    await saluda();
    avisa('Conectado como ' + yo.nombre + '. Ya puedes publicar.', 'bien');
  });

  $('#bDesconectar')?.addEventListener('click', () => {
    window.github.token(null);
    $('#quien').hidden = true;
    $('#bPublicar').textContent = 'Conectar y publicar';
    $('#bDesconectar').hidden = true;
    $('#panelConexion').hidden = true;
    avisa('Desconectado de este navegador.');
  });

  /* El botón de la barra abre el popup, con el resumen ya propuesto desde el
     texto. Publicar de verdad es el botón de dentro: así nadie publica sin ver
     lo que va a leerse en Google. */
  $('#bPublicar')?.addEventListener('click', ev => {
    ev.stopPropagation();

    if (!titulo()) { avisa('Falta el título del post.', 'mal'); return; }
    if (!hayPublicacion() || !window.github.token()) { abreConexion(); return; }

    if (!pub.hidden) { cierraPub(); return; }

    const campo = $('#resumen');
    if (!campo.value.trim()) {
      const propuesto = resumenDesdeTexto();
      if (propuesto) {
        campo.value = propuesto;
        campo.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }

    $('#panelEntradas').hidden = true;
    pub.hidden = false;
    capaSalir.hidden = false;
    setTimeout(() => { campo.focus(); campo.setSelectionRange(campo.value.length, campo.value.length); }, 40);
  });

  pub?.addEventListener('click', ev => ev.stopPropagation());

  $('#bPublicarYa')?.addEventListener('click', async () => {
    const campo = $('#resumen');
    if (!campo.value.trim()) {
      marcaFalta();
      campo.focus();
      return;
    }
    limpiaFalta();

    const boton = $('#bPublicarYa');
    const rotulo = boton.textContent;
    boton.disabled = true;

    try {
      boton.textContent = 'Preparando…';
      await preparaPortada();

      const subidas = [['blog/' + base() + '.html', construye()]];
      if (media && media.tipo === 'imagen')
        subidas.push(['blog/images/' + base() + '.' + media.ext, media.blob]);
      if (media && media.tipo === 'video') {
        subidas.push(['blog/images/' + base() + '.' + media.ext, media.blob]);
        if (portada && portada.blob) subidas.push(['blog/images/' + portada.nombre, portada.blob]);
      }
      subidas.push(['blog.html', await listadoActualizado()]);

      /* De uno en uno: cada subida es un commit y la API los encadena. */
      for (let i = 0; i < subidas.length; i++) {
        boton.textContent = 'Publicando ' + (i + 1) + '/' + subidas.length + '…';
        await window.github.sube(subidas[i][0], subidas[i][1],
          'Blog: ' + titulo() + ' (' + subidas[i][0].split('/').pop() + ')');
      }

      const nombre = titulo();
      listadoHtml = null;      /* el listado cambio: que se relea */
      cierraPub();
      empiezaDeCero(false);    /* publicado: el borrador ya no tiene sentido */
      avisa('«' + nombre + '» está publicado. El blog tarda un par de minutos en mostrarlo.',
            'bien', { texto: 'Ver el blog', url: '../blog.html' });

    } catch (e) {
      /* Si la publicacion falla, Descargar vuelve a aparecer: siempre tiene que
         haber una salida para no perder lo escrito. */
      $('#bDescargar').hidden = false;
      cierraPub();
      avisa('No pude publicar: ' + e.message + '. Te dejo el botón Descargar para subirlo a mano.', 'mal');
    } finally {
      boton.disabled = false;
      boton.textContent = rotulo;
    }
  });

  /* Una pestaña abierta desde hace rato sigue ejecutando el código que cargó,
     aunque el sitio ya tenga otro. Así se publicaron dos posts con el popup
     dentro: el arreglo estaba subido, pero esa pestaña no lo tenía. Al volver a
     la ventana se compara la versión del archivo con la que hay cargada. */
  const VERSION = 20;

  async function compruebaVersion() {
    try {
      const html = await (await fetch('index.html', { cache: 'no-store' })).text();
      const m = html.match(/editor\.js\?v=(\d+)/);
      if (m && Number(m[1]) > VERSION) {
        avisa('Hay una versión más nueva del editor. Recarga antes de publicar.',
              'mal', { texto: 'Recargar', url: location.href });
      }
    } catch (e) {}
  }

  compruebaVersion();
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) compruebaVersion();
  });

  saluda();

  /* ---------- metadatos que se proponen solos ----------

     El resumen y la etiqueta eran lo unico que habia que escribir aparte, y se
     olvidan: el resumen es lo que se lee en Google y en el listado.

     El resumen se propone desde el primer parrafo, cortado en un final de
     frase. Es una propuesta, no una imposicion: un resumen escrito pensando en
     quien busca siempre sera mejor, y queda editable.

     La etiqueta no se adivina, pero si se ofrecen las que ya existen en el
     blog. Eso evita el problema invisible de hoy: «Ingenieria» un dia y
     «ingenieria» otro crean dos etiquetas distintas. */
  const TOPE_RESUMEN = 155;

  function resumenDesdeTexto() {
    const p = texto.querySelector('p');
    const crudo = (p ? p.textContent : texto.textContent).replace(/\s+/g, ' ').trim();
    if (!crudo) return '';
    if (crudo.length <= TOPE_RESUMEN) return crudo;

    /* Cortar en el ultimo punto que quepa; si no hay, en la ultima palabra. */
    const trozo = crudo.slice(0, TOPE_RESUMEN);
    const punto = Math.max(trozo.lastIndexOf('. '), trozo.lastIndexOf('; '));
    if (punto > 60) return trozo.slice(0, punto + 1);
    const espacio = trozo.lastIndexOf(' ');
    return (espacio > 60 ? trozo.slice(0, espacio) : trozo).replace(/[,;:]$/, '') + '…';
  }

  /* Las etiquetas que ya usa el blog, leidas del listado publicado. */
  async function etiquetasDelBlog() {
    try {
      /* Se lee siempre del sitio: la variable del listado se declara mas abajo
         y tocarla desde aqui lanzaba un error que el catch se tragaba. */
      const html = await (await fetch('../blog.html', { cache: 'no-store' })).text();
      const vistas = [];
      const re = /<div class="entrada__meta">[\s\S]*?<\/div>/g;
      let m;
      while ((m = re.exec(html))) {
        const spans = m[0].match(/<span>([^<]*)<\/span>/g) || [];
        const ult = spans[spans.length - 1];
        if (!ult) continue;
        const t = ult.replace(/<\/?span>/g, '').trim();
        if (t && vistas.indexOf(t) === -1) vistas.push(t);
      }
      return vistas;
    } catch (e) { return []; }
  }

  const ETIQUETA_POR_DEFECTO = 'LVA';

  (async function ofreceEtiquetas() {
    const campo = $('#etiqueta');
    if (campo && !campo.value.trim()) campo.value = ETIQUETA_POR_DEFECTO;

    const vistas = await etiquetasDelBlog();
    if (vistas.indexOf(ETIQUETA_POR_DEFECTO) === -1) vistas.unshift(ETIQUETA_POR_DEFECTO);
    if (!vistas.length) return;

    $('#etiquetasUsadas').innerHTML = vistas.map(t => `<option value="${esc(t)}">`).join('');
    $('#etiquetasVistas').innerHTML = vistas.map(t =>
      `<button type="button" data-etiqueta="${esc(t)}">${esc(t)}</button>`).join('');

    $('#etiquetasVistas').addEventListener('click', ev => {
      const b = ev.target.closest('[data-etiqueta]');
      if (!b) return;
      $('#etiqueta').value = b.dataset.etiqueta;
    });
  }());

  /* ---------- entradas publicadas ----------

     Quitar un post era lo único que obligaba a editar HTML a mano. Funciona
     como el resto del editor: lee el blog.html que está publicado, deja
     quitar entradas, y descarga el blog.html actualizado.

     No borra el archivo del post: desde el navegador no se puede tocar el
     servidor. Lo que hace es desenlazarlo, y lo dice claramente. */
  let listadoHtml = null;      /* el blog.html tal cual, para recortarlo */
  let entradas = [];           /* { titulo, fecha, inicio, fin } */

  function leeEntradas(html) {
    const fuera = [];
    const re = /[ \t]*<a class="entrada"[\s\S]*?<\/a>/g;
    let m;
    while ((m = re.exec(html))) {
      const trozo = m[0];
      const t = trozo.match(/class="entrada__titulo"[^>]*>([\s\S]*?)<\/h2>/);
      const f = trozo.match(/<span>([^<]*)<\/span>/);
      fuera.push({
        titulo: t ? t[1].replace(/<[^>]+>/g, '').trim() : '(sin título)',
        fecha: f ? f[1].trim() : '',
        inicio: m.index,
        fin: m.index + trozo.length
      });
    }
    return fuera;
  }

  function pintaEntradas() {
    const caja = $('#listaEntradas');
    if (!entradas.length) { caja.textContent = 'No hay entradas en el listado.'; return; }
    caja.innerHTML = entradas.map((e, i) => `
      <div class="fila" data-i="${i}">
        <div><strong>${esc(e.titulo)}</strong><span>${esc(e.fecha)}</span></div>
        <button type="button" data-quitar="${i}">Quitar</button>
      </div>`).join('');
  }

  async function abreEntradas() {
    const panelE = $('#panelEntradas');
    panelE.hidden = false;
    cierraPanel();
    if (listadoHtml) return;
    try {
      listadoHtml = await (await fetch('../blog.html', { cache: 'no-store' })).text();
      entradas = leeEntradas(listadoHtml);
      pintaEntradas();
    } catch (e) {
      $('#listaEntradas').textContent = 'No pude leer el blog (' + e.message + ').';
    }
  }

  $('#bEntradas')?.addEventListener('click', () => {
    const panelE = $('#panelEntradas');
    if (panelE.hidden) abreEntradas(); else panelE.hidden = true;
  });

  $('#listaEntradas')?.addEventListener('click', ev => {
    const b = ev.target.closest('[data-quitar]');
    if (!b) return;
    const i = +b.dataset.quitar;
    const e = entradas[i];
    if (!confirm('¿Quitar «' + e.titulo + '» del listado del blog?')) return;

    /* Se recorta del HTML y se recalculan las posiciones de las demás. */
    const recorte = listadoHtml.slice(e.inicio, e.fin);
    const archivo = (recorte.match(/href="(blog\/[^"]+\.html)"/) || [])[1];

    /* La portada también, o queda ocupando sitio sin que nada la enlace. Solo
       si es un archivo del sitio: las miniaturas de YouTube no son nuestras. */
    const imagen = (recorte.match(/<img src="(blog\/images\/[^"]+)"/) || [])[1];
    listadoHtml = listadoHtml.slice(0, e.inicio) + listadoHtml.slice(e.fin);
    entradas = leeEntradas(listadoHtml);
    pintaEntradas();

    /* Conectada: se borra de verdad, archivo incluido. Sin conexión queda el
       listado para descargar y el post sigue en el servidor, desenlazado. */
    if (hayPublicacion() && window.github.token()) {
      (async () => {
        try {
          await window.github.sube('blog.html', listadoHtml, 'Blog: quitar ' + e.titulo);
          if (archivo) await window.github.borra(archivo, 'Blog: borrar ' + e.titulo);
          if (imagen) await window.github.borra(imagen, 'Blog: borrar la portada de ' + e.titulo);
          avisa('«' + e.titulo + '» ya no está en el blog. Tarda un par de minutos en reflejarse.',
                'bien', { texto: 'Ver el blog', url: '../blog.html' });
          listadoHtml = null;
        } catch (err) {
          avisa('No pude quitarla: ' + err.message, 'mal');
          $('#bGuardarListado').hidden = false;
        }
      })();
      return;
    }

    $('#bGuardarListado').hidden = false;
  });

  $('#bGuardarListado')?.addEventListener('click', () => {
    baja(listadoHtml, 'blog.html', 'text/html');
    avisa('Descargado blog.html. Reemplaza el de la raíz del sitio.', 'bien');
  });

  /* ---------- borrador ----------
     Solo texto: la imagen ocuparía demasiado en el almacenamiento del navegador.

     Se guarda para no perder lo escrito al cerrar sin querer, y se recupera al
     abrir. Hasta aquí bien; el problema era que no había forma de salir de él:
     el post anterior aparecía una y otra vez, incluso después de publicarlo.
     Ahora se limpia solo al publicar, y hay un botón para empezar de cero. */
  const CLAVE = 'lva-post-borrador';

  /* El post en blanco, tal como viene el editor recién abierto. */
  function empiezaDeCero(preguntando) {
    if (preguntando && (titulo() || texto.textContent.trim())) {
      if (!confirm('¿Empezar un post nuevo? Se descarta lo que hay escrito.')) return;
    }
    $('.post__titulo').textContent = '';
    texto.innerHTML = '';
    $('#resumen').value = '';
    $('#resumen').dispatchEvent(new Event('input', { bubbles: true }));
    $('#etiqueta').value = ETIQUETA_POR_DEFECTO;
    media = null;
    portada = null;
    pintaMedia();
    /* Los contenteditable vacíos conservan un <br> y el placeholder no vuelve. */
    document.querySelectorAll('[contenteditable][data-vacio]').forEach(normalizaVacio);
    try { localStorage.removeItem(CLAVE); } catch (e) {}
    limpiaFalta();
    recalcula();
    $('.post__titulo').focus();
  }

  $('#bNuevo')?.addEventListener('click', () => empiezaDeCero(true));
  function guarda() {
    try {
      localStorage.setItem(CLAVE, JSON.stringify({
        titulo: $('.post__titulo').innerHTML,
        fecha: $('[data-campo="fecha"]').textContent,
        autor: $('[data-campo="autor"]').textContent,
        resumen: $('#resumen').value,
        etiqueta: $('#etiqueta').value,
        texto: texto.innerHTML
      }));
    } catch (e) {}
  }
  (function recupera() {
    try {
      const b = JSON.parse(localStorage.getItem(CLAVE) || 'null');
      if (!b) return;
      if (b.titulo) $('.post__titulo').innerHTML = b.titulo;
      if (b.fecha) $('[data-campo="fecha"]').textContent = b.fecha;
      if (b.autor) $('[data-campo="autor"]').textContent = b.autor;
      if (b.resumen) { $('#resumen').value = b.resumen; $('#resumen').dispatchEvent(new Event('input')); }
      if (b.etiqueta) $('#etiqueta').value = b.etiqueta;
      if (b.texto) texto.innerHTML = b.texto;
      recalcula();
    } catch (e) {}
  })();
})();
