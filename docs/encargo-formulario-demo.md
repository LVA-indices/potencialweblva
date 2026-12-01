# Conectar el formulario «Agenda tu demo»

**Para:** IT
**De:** Andrea Pérez — rediseño del sitio (WEB LVA 2026)
**Qué se pide:** que las solicitudes del formulario lleguen a destino.
**Esfuerzo estimado:** media hora si se elige la opción A.

---

## Situación

El sitio rediseñado es **estático** (HTML, CSS y JavaScript, sin framework ni
build) y hoy se publica en GitHub Pages, a la espera del host definitivo. Al no
tener servidor, no puede enviar correo por sí mismo.

El formulario ya está terminado y probado: valida los campos con mensajes
propios, muestra una confirmación que reemplaza al formulario, conserva lo
escrito si el envío falla y descarta los envíos de robots. **Lo único que falta
es a dónde manda los datos**, que en el código es una sola línea:

```js
// assets/brand/field.js
const ENVIO_DEMO = '';   // <- la dirección que reciba las solicitudes
```

Mientras esa línea esté vacía, el formulario avisa de que el envío no está
conectado en vez de simular que envió.

---

## Lo que el formulario envía

`POST` con `Content-Type: application/x-www-form-urlencoded; charset=UTF-8`.

| Campo        | Contenido                         | Obligatorio |
|--------------|-----------------------------------|-------------|
| `name`       | Nombre completo                   | sí          |
| `email`      | Email corporativo                 | sí          |
| `company`    | Empresa                           | sí          |
| `phone`      | Teléfono                          | no          |
| `country`    | Chile · Colombia · México · Perú · Otro | sí    |
| `clientType` | AGF · Distribuidora · AFP · Asset Manager Intl · Otro | sí |
| `message`    | Mensaje libre                     | sí          |
| `website`    | **Trampa para robots.** Campo oculto que una persona nunca rellena. Si llega con contenido, descartar el envío en silencio y responder con éxito. | — |
| `origen`     | Dominio desde el que se envió     | — |

## Lo que debe responder

JSON, y **con la cabecera `Access-Control-Allow-Origin`** del dominio del sitio
(o `*`). Sin esa cabecera el navegador no deja leer la respuesta y el
formulario no puede distinguir un envío correcto de uno fallido — justamente lo
que hay que evitar.

```json
{ "ok": true }
{ "ok": false, "error": "motivo" }
```

---

## Opción A — reutilizar `/api/request_demo` *(preferible)*

`web.lvaindices.com` ya tiene ese endpoint y ya entrega donde corresponde. Si
se habilita CORS para el dominio del sitio nuevo, no hay nada que construir ni
nada nuevo que mantener, y las solicitudes siguen llegando por el mismo camino
que hoy.

Hace falta saber, además: **¿dónde entrega hoy** — ticket, correo, CRM?

## Opción B — un Apps Script en una cuenta corporativa

Si la opción A no es viable (por ejemplo, porque esa web se apaga al lanzar la
nueva), el código está escrito y listo en **`docs/apps-script-demo.gs`** de este
mismo repositorio. Recibe los campos y envía el correo.

Dos condiciones:

- Que **no cuelgue de una cuenta personal**: unidad compartida o cuenta
  genérica de la empresa. Si se va esa persona, el formulario muere.
- Que la respuesta lleve la cabecera CORS. Apps Script no la envía de forma
  fiable, y sin ella no hay confirmación real de entrega.

---

## Destino de los correos

Durante las pruebas: `andrea.perez@lvaindices.com`.
Al lanzar: `comercial@lvaindices.com`.

## Dos avisos

- **El formulario anterior estuvo roto.** La web antigua enviaba a un servicio
  externo (Web3Forms) cuya clave nunca se configuró: quedó el texto de ejemplo
  `YOUR_ACCESS_KEY_HERE`. Las solicitudes enviadas desde el blog fallaban. Vale
  la pena avisar a comercial por si alguien escribió y nadie respondió.
- **Preferimos no usar servicios externos de formularios.** Implican que los
  datos de cada prospecto pasen por un tercero sin garantías contractuales.
