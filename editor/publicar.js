/* Publicar en GitHub desde el editor.  —  PIEZA DESMONTABLE

   Esto es lo único del proyecto que sabe que el sitio vive en GitHub. Está
   aparte a propósito: el día que el sitio se mude a un servidor propio, se
   borra este archivo y su línea en editor/index.html, y todo lo demás sigue
   funcionando igual. El editor nunca depende de que esto exista: si no está
   cargado, o no hay credencial, se descarga el paquete como siempre.

   Qué hace: sube los archivos del post al repositorio. GitHub Pages
   reconstruye el sitio solo en uno o dos minutos.

   La credencial se guarda en el navegador de quien publica. No da acceso a
   nada que esa persona no tuviera ya —es colaboradora del repositorio—, solo
   le evita abrir GitHub. Se revoca desde GitHub cuando se quiera. */
(function (raiz) {
  'use strict';

  var REPO = 'LVA-indices/potencialweblva';
  var RAMA = 'main';                      /* la rama que publica el sitio */
  var LLAVE = 'lva-github-token';

  var api = 'https://api.github.com/repos/' + REPO + '/contents/';

  function token(valor) {
    try {
      if (valor === undefined) return localStorage.getItem(LLAVE) || '';
      if (valor === null) localStorage.removeItem(LLAVE);
      else localStorage.setItem(LLAVE, valor);
    } catch (e) {}
    return valor || '';
  }

  function cabeceras() {
    return {
      'Authorization': 'Bearer ' + token(),
      'Accept': 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28'
    };
  }

  /* Base64 de un Blob o de un texto, que es como la API recibe el contenido. */
  function aBase64(datos) {
    return new Promise(function (ok, mal) {
      var blob = (typeof datos === 'string')
        ? new Blob([datos], { type: 'text/plain;charset=utf-8' })
        : datos;
      var fr = new FileReader();
      fr.onload = function () { ok(String(fr.result).split(',')[1]); };
      fr.onerror = mal;
      fr.readAsDataURL(blob);
    });
  }

  /* El sha del archivo, si ya existe: la API lo exige para reemplazarlo. */
  async function shaDe(ruta) {
    var r = await fetch(api + encodeURI(ruta) + '?ref=' + RAMA, { headers: cabeceras() });
    if (r.status === 404) return null;
    if (!r.ok) throw new Error('No pude consultar ' + ruta + ' (' + r.status + ')');
    return (await r.json()).sha;
  }

  async function sube(ruta, datos, mensaje) {
    var cuerpo = {
      message: mensaje,
      content: await aBase64(datos),
      branch: RAMA
    };
    var sha = await shaDe(ruta);
    if (sha) cuerpo.sha = sha;

    var r = await fetch(api + encodeURI(ruta), {
      method: 'PUT', headers: cabeceras(), body: JSON.stringify(cuerpo)
    });
    if (!r.ok) {
      var d = await r.json().catch(function () { return {}; });
      throw new Error((d.message || 'error ' + r.status) + ' — ' + ruta);
    }
  }

  async function borra(ruta, mensaje) {
    var sha = await shaDe(ruta);
    if (!sha) return false;                 /* ya no estaba */
    var r = await fetch(api + encodeURI(ruta), {
      method: 'DELETE', headers: cabeceras(),
      body: JSON.stringify({ message: mensaje, sha: sha, branch: RAMA })
    });
    if (!r.ok) throw new Error('No pude borrar ' + ruta);
    return true;
  }

  /* Comprueba la credencial y devuelve quién es, para saludar por su nombre. */
  async function quienEs() {
    if (!token()) return null;
    var r = await fetch('https://api.github.com/user', { headers: cabeceras() });
    if (!r.ok) return null;
    var u = await r.json();

    /* Que tenga permiso de escritura en ESTE repositorio, no solo una cuenta. */
    var p = await fetch('https://api.github.com/repos/' + REPO, { headers: cabeceras() });
    if (!p.ok) return null;
    var repo = await p.json();
    if (!repo.permissions || !repo.permissions.push) return { nombre: u.login, sinPermiso: true };

    return { nombre: u.name || u.login, usuario: u.login, avatar: u.avatar_url };
  }

  raiz.github = {
    repo: REPO, rama: RAMA,
    token: token, quienEs: quienEs, sube: sube, borra: borra
  };
}(window));
