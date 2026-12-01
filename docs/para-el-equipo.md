# Web LVA 2026 — vista previa

## El sitio

**https://lva-indices.github.io/potencialweblva/** · contraseña `Prueba2026`

Portada, Agenda tu demo, Acceso clientes, blog y un artículo de ejemplo.
Si ves algo raro: `Cmd+Shift+R` (`Ctrl+F5` en Windows).

La contraseña **no es seguridad**: está en el código de la página. Evita que el
sitio quede a la vista de quien llegue por casualidad.

**Tampoco aparece en Google, a propósito:** está pedido explícitamente que no
lo indexen. Es temporal y hay que revertirlo al lanzar — ver el final.

---

## El editor del blog

**https://lva-indices.github.io/potencialweblva/editor/** · misma contraseña

Se escribe encima de la página real: lo que ves es el post publicado.

### Conectarlo la primera vez

Hace falta una credencial de GitHub. Se pide una vez y queda en ese navegador.

1. Pulsa **Publicar**; el editor te lleva a crearla.
2. **Resource owner:** LVA-indices (no tu usuario).
3. **Repository access:** *Only select repositories* → **potencialweblva**.
4. **Permissions ▸ Repository permissions ▸ Contents:** *Read and write*.
5. Copia el token y pégalo en el editor.

> Si sale **«Generate token and request access»**, la organización exige que un
> administrador lo apruebe. Mientras tanto sirve un *token clásico*
> (github.com/settings/tokens) con ámbito `repo`. Ponle caducidad corta.

Es provisional: con servidor propio esto se reemplaza por un login normal.

### Publicar

- **+ Nuevo post** deja el editor en blanco.
- Título, fecha y autor: clic encima y escribir.
- Portada: imagen, video o enlace de YouTube. Si es imagen, **arrástrala** para
  elegir qué parte se ve.
- Selecciona texto para negrita, enlaces o encabezados.
- **Publicar** pide el resumen para Google, ya propuesto y editable. Es
  obligatorio.
- Aparece en el blog en **uno o dos minutos**.

**Quitar un post:** botón **Entradas**.

---

## Qué funciona y qué no

| | |
|---|---|
| Navegar el sitio completo | ✅ |
| Publicar y borrar posts | ✅ |
| Correos del pie (`comercial@`, `soporte@`) | ✅ enlaces de correo normales |
| **Formulario de demo** | ❌ valida y confirma, pero **no envía** |
| **Acceso clientes** | ❌ pantalla diseñada, **sin autenticación** |

---

## Formulario de demo

Está terminado —valida, avisa de lo que falta, confirma—. Falta **a dónde manda
los datos**.

**No se puede resolver en GitHub Pages:** solo entrega archivos, no ejecuta
nada. Un formulario necesita algo que reciba.

**Lo que ya existe en LVA:** `web.lvaindices.com` envía su formulario a un punto
propio dentro del mismo servidor (`/api/request_demo`), y Elevest tiene el suyo
con *Solicitar Demo* entre sus asuntos. **Esas solicitudes ya entran al sistema
de tickets.**

**Qué pedir a IT:** que ese mismo punto acepte llamadas desde el dominio nuevo.
Nada que construir. Detalle técnico en `docs/encargo-formulario-demo.md`.

**Qué no hacer:** conectarlo a un servicio externo de formularios. Los datos de
cada solicitud pasarían por una empresa ajena sin garantías contractuales, y
sería un segundo camino para lo que ya está resuelto.

---

## Acceso clientes

La pantalla está diseñada y funciona como interfaz: campos, validación,
mensajes. **Falta conectarla con la autenticación real**, que vive del lado del
servidor y es de IT.

Hoy el botón no entra a ninguna parte, a propósito.

---

## Antes de lanzar

Tres cosas son provisionales y hay que revertirlas. Ninguna lleva más de un
minuto, pero si se olvidan el sitio queda invisible o a medias:

1. **Quitar el candado.** Mientras esté, nadie entra sin la contraseña.
2. **Dejar que Google lo vea.** Hoy hay un `robots.txt` que pide no indexar
   nada, y cada página lleva una etiqueta `noindex`. Hay que borrar ambos.
   *(La página de Acceso clientes lleva su propio `noindex` desde antes, a
   propósito: esa se queda fuera de Google.)*
3. **Conectar el formulario**, o el botón principal del sitio no lleva a nada.

> Sobre Google: quitar el `noindex` no indexa el sitio al instante. Google
> tiene que volver a pasar, y puede tardar días o semanas. Si hay fecha de
> lanzamiento, conviene quitarlo con antelación y pedir la indexación desde
> Search Console.

El detalle técnico de los tres puntos está en `docs/migrar-el-sitio.md`.

## Lo que queda abierto

Dónde vivirá el sitio. De eso dependen el formulario, el acceso de clientes y
el login del editor. La mudanza en sí es copiar archivos —es HTML, CSS y
JavaScript, sin nada que compilar—; está detallada en `docs/migrar-el-sitio.md`.
