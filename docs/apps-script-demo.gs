/**
 * Recibe las solicitudes del formulario «Agenda tu demo» del sitio y las
 * reenvía por correo. Vive dentro de la cuenta de Google de LVA: los datos no
 * pasan por ningún proveedor externo.
 *
 * CÓMO PUBLICARLO
 *   1. Entra a https://script.google.com con la cuenta de LVA y crea un
 *      proyecto nuevo («Formulario demo — sitio web»).
 *   2. Borra lo que venga por defecto y pega este archivo completo.
 *   3. Cambia DESTINO si hace falta (abajo).
 *   4. Implementar ▸ Nueva implementación ▸ tipo «Aplicación web».
 *        - Ejecutar como:  Yo
 *        - Quién tiene acceso:  Cualquier usuario
 *      Google pedirá autorizar el permiso de enviar correo: es este script
 *      mandando el aviso, nada más.
 *   5. Copia la URL que termina en /exec y pásala para enchufarla al sitio.
 *
 * Para cambiar el destino más adelante basta editar DESTINO y volver a
 * implementar. No hay que tocar el sitio.
 */

/* Mientras se valida el flujo. El definitivo es comercial@lvaindices.com */
var DESTINO = 'andrea.perez@lvaindices.com';

/* Orden y nombre con que aparecen los campos en el correo. */
var CAMPOS = [
  ['name',       'Nombre completo'],
  ['email',      'Email corporativo'],
  ['company',    'Empresa'],
  ['phone',      'Teléfono'],
  ['country',    'País'],
  ['clientType', 'Tipo de organización']
];

function doPost(e) {
  try {
    var d = (e && e.parameter) || {};

    /* Trampa para robots: un campo oculto que una persona nunca rellena.
       Si viene con algo, se responde bien y no se envía nada. */
    if (d.website) return respuesta({ ok: true });

    if (!d.name || !d.email || !d.message) {
      return respuesta({ ok: false, error: 'faltan datos' });
    }

    var lineas = ['Solicitud de demo desde el sitio web.', ''];
    for (var i = 0; i < CAMPOS.length; i++) {
      var clave = CAMPOS[i][0];
      lineas.push(CAMPOS[i][1] + ': ' + (d[clave] ? String(d[clave]).trim() : '—'));
    }
    lineas.push('', 'Mensaje:', String(d.message).trim());
    lineas.push('', '—', 'Enviado desde ' + (d.origen || 'el sitio web') +
                ' el ' + Utilities.formatDate(new Date(), 'America/Santiago', 'dd-MM-yyyy HH:mm'));

    MailApp.sendEmail({
      to: DESTINO,
      subject: 'Solicitud de demo · ' + (String(d.company || d.name).trim()),
      body: lineas.join('\n'),
      replyTo: String(d.email).trim(),    /* responder va directo al interesado */
      name: 'Sitio web LVA Índices'
    });

    return respuesta({ ok: true });

  } catch (err) {
    return respuesta({ ok: false, error: String(err) });
  }
}

/* Una visita normal a la URL no debe mostrar nada útil. */
function doGet() {
  return respuesta({ ok: true, nota: 'Este punto solo recibe envíos del formulario.' });
}

function respuesta(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
