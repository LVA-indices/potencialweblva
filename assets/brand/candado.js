/* Candado provisional de las pantallas internas (editor, administración).

   NO es seguridad: la contraseña viaja en este archivo y se lee abriendo el
   código de la página. Sirve para que la pantalla no quede a la vista de
   cualquiera que llegue por casualidad, nada más. El acceso de verdad va del
   lado del servidor y es de lo primero a resolver cuando se decida el host. */
(function () {
  'use strict';

  var CLAVE = 'Prueba2026';
  var SESION = 'lva-edicion';

  function abierta() {
    try { return sessionStorage.getItem(SESION) === '1'; } catch (err) { return false; }
  }

  if (abierta()) return;

  /* Se esconde la página antes de que se pinte, y se devuelve al entrar. */
  var raiz = document.documentElement;
  raiz.style.visibility = 'hidden';

  function monta() {
    var css = document.createElement('style');
    css.textContent =
      '.candado{position:fixed;inset:0;z-index:9000;display:grid;place-items:center;' +
      'background:#0B1E2F;font:15px/1.5 "Google Sans","DM Sans",system-ui,sans-serif}' +
      '.candado__caja{width:min(380px,90vw);text-align:center}' +
      '.candado__marca{font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#2FC3E3}' +
      '.candado h1{color:#fff;font-size:26px;margin:14px 0 6px;letter-spacing:-.02em;font-weight:600}' +
      '.candado p{font-size:14px;margin:0 0 26px;color:#93A7B1}' +
      '.candado input{width:100%;font:inherit;padding:12px 14px;border-radius:10px;color:#fff;' +
      'background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.16)}' +
      '.candado input:focus{outline:none;border-color:#2FC3E3;background:rgba(47,195,227,.10)}' +
      '.candado button{width:100%;margin-top:12px;padding:12px;border:0;border-radius:10px;' +
      'font:inherit;font-weight:600;cursor:pointer;background:#F5D34B;color:#0B1E2F}' +
      '.candado__error{margin-top:12px;font-size:13px;color:#FFC4BA;min-height:18px}';
    document.head.appendChild(css);

    /* El editor y el sitio comparten la puerta, pero no dicen lo mismo. */
    var interna = /\/editor\/|\/admin\//.test(location.pathname);
    var titulo = interna ? 'Espacio de edición' : 'Vista previa del sitio';
    var bajada = interna ? 'Esta pantalla es interna' : 'Aún no es público';

    var puerta = document.createElement('div');
    puerta.className = 'candado';
    puerta.innerHTML =
      '<form class="candado__caja">' +
      '<div class="candado__marca">LVA Índices</div>' +
      '<h1>' + titulo + '</h1>' +
      '<p>' + bajada + '</p>' +
      '<input type="password" placeholder="Contraseña" autocomplete="current-password" ' +
      'aria-label="Contraseña" autofocus>' +
      '<button type="submit">Entrar</button>' +
      '<div class="candado__error" role="status"></div>' +
      '</form>';
    document.body.appendChild(puerta);
    raiz.style.visibility = '';

    var campo = puerta.querySelector('input');
    var error = puerta.querySelector('.candado__error');
    campo.focus();

    puerta.querySelector('form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (campo.value.trim() !== CLAVE) {
        error.textContent = 'No es la contraseña.';
        campo.select();
        return;
      }
      try { sessionStorage.setItem(SESION, '1'); } catch (err) {}
      puerta.remove();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', monta);
  } else {
    monta();
  }
}());
