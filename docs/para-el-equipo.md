# La web nueva de LVA: verla, probarla y publicar en el blog

**Dónde está:** https://lva-indices.github.io/potencialweblva/
**Contraseña:** `Prueba2026`

Es una vista previa, no el sitio público. Está en GitHub Pages mientras se
decide dónde vivirá de verdad.

---

## 1 · Entrar

Al abrir aparece una pantalla pidiendo contraseña. **No es seguridad real** —la
contraseña está dentro del código de la página—; sirve para que el sitio no
quede a la vista de quien llegue por casualidad. Tampoco aparece en Google.

Cinco páginas: **portada**, **Agenda tu demo**, **Acceso clientes**, el **blog**
y un **artículo** de ejemplo.

Si ves algo distinto a lo que te contaron, prueba `Cmd+Shift+R` (`Ctrl+F5` en
Windows): el navegador guarda su propia copia de la página.

---

## 2 · Publicar un post

El editor está en **/editor/**, con la misma contraseña:
https://lva-indices.github.io/potencialweblva/editor/

Se escribe **encima de la página real**: la tipografía, el ancho y los colores
son los del post publicado.

**La primera vez** hace falta una credencial de GitHub. Se pide una sola vez y
queda guardada en ese navegador:

1. Pulsa **Publicar**; el editor te lleva a crearla.
2. **Resource owner**: elige **LVA-indices**, no tu usuario.
3. **Repository access** → *Only select repositories* → **potencialweblva**.
4. **Permissions ▸ Repository permissions ▸ Contents** → *Read and write*.
   Es el único permiso necesario.
5. Copia el token y pégalo en el editor.

> Si GitHub dice **«Generate token and request access»**, la organización exige
> aprobación de un administrador. Mientras tanto sirve un *token clásico*
> (github.com/settings/tokens) con ámbito `repo`, que suele pasar sin
> aprobación; es más amplio, así que conviene caducidad corta.

**Para escribir:**

- **+ Nuevo post** deja el editor en blanco.
- Título, fecha y autor se editan haciendo clic encima. El tiempo de lectura se
  calcula solo.
- La portada admite **imagen, video o enlace de YouTube**. Si es imagen, se
  **arrastra** para elegir qué parte se ve: se recorta a 16:9.
- Selecciona texto para negrita, enlaces o encabezados.
- **Publicar** pide el **resumen para Google**, ya propuesto desde tu primer
  párrafo y editable. Es obligatorio: es lo que se lee en el buscador y en el
  listado.
- El post aparece **en uno o dos minutos**.

**Quitar un post:** botón **Entradas**. Borra la tarjeta y el archivo.

Cada publicación queda firmada con tu nombre en el historial del repositorio.

---

## 3 · Lo que falta: el formulario

**Está terminado pero no envía.** Valida, avisa de lo que falta, confirma y
conserva lo escrito si algo falla. Falta **a dónde manda los datos**, que no es
diseño sino infraestructura.

**Lo razonable es heredar lo que ya funciona.** `web.lvaindices.com` tiene su
formulario de contacto enviando a un punto propio —`/api/request_demo`, dentro
del mismo servidor, sin terceros— y Elevest tiene el suyo, con *Solicitar Demo*
entre sus asuntos. **Esas solicitudes ya entran al sistema de tickets.**

Bastaría con permitir que ese mismo punto acepte llamadas desde el dominio
nuevo: ni camino nuevo, ni formato distinto, ni otro sitio donde vigilar. El
encargo para IT está en `docs/encargo-formulario-demo.md`.

### Por qué no un servicio externo

La versión anterior de este prototipo apuntaba a **Web3Forms**, un servicio que
recibe el envío y lo reenvía por correo. No lo retomamos, por dos razones.

**Por dónde pasan los datos.** Cada solicitud lleva nombre, correo corporativo,
empresa, teléfono y país. Con un servicio externo eso viaja a una empresa ajena
antes de llegar a LVA. En ese caso concreto, comprobado en su documentación:
servidores en EE.UU., empresa registrada en India, y sobre protección de datos
dicen que confían en cumplir pero **no pueden hacer declaraciones legales**.
Miles de sitios lo usan sin problema, pero LVA vende compliance a instituciones
financieras: es una conversación con legal, no una decisión de diseño.

**Y sobre todo, que sobra.** Sería construir un segundo camino para la misma
agua: otro proveedor, otro punto donde puede romperse, y las solicitudes de la
web nueva llegando por un lado distinto que las de la web actual.

Sea cual sea la vía, dos cosas no son opcionales: **probarla el día que se
conecte**, enviando una solicitud de verdad, y **volver a probarla cada cierto
tiempo**. Un formulario roto no avisa: simplemente dejan de llegar solicitudes.

---

## 4 · Los correos del pie

`comercial@` y `soporte@` son enlaces de correo normales: abren el programa de
correo de quien visita. Funcionan hoy, sin depender de nada.

Para un pie de página es lo adecuado —es lo que la gente espera y no puede
romperse—. El costo conocido es que los robots los recogen para spam, pero esas
direcciones ya circulan en la web actual.

Lo que no deben hacer es **sustituir al formulario**: obligar a alguien a
escribir un correo por su cuenta pierde a la mayoría.

---

## 5 · Hasta dónde llega esto sin base de datos

Todo funciona **sin servidor y sin base de datos**: cada post es un archivo, el
listado es otro, y publicar es escribir esos archivos. Por eso el editor
funciona desde el navegador.

**Con base de datos se podría:** usuarios con contraseña propia y permisos
distintos; borradores que otra persona revisa y aprueba; programar
publicaciones; buscador y categorías cuando haya decenas de posts; recibir el
formulario sin depender de nadie; y un login real para el acceso de clientes.

Nada de eso es imprescindible para lanzar. Es la diferencia entre **publicar** y
**administrar**.

---

## 6 · Límites de estar en GitHub Pages

| | |
|---|---|
| **No ejecuta nada en el servidor** | Solo entrega archivos. Por eso el formulario no puede enviar solo y el candado no es real. |
| **No hay base de datos ni login** | Cualquier contraseña vive en el código, a la vista. |
| **El repositorio es público** | Se puede leer el código del sitio. No hay nada sensible, pero conviene saberlo: hacerlo privado exige plan de pago para seguir publicando. |
| **Tarda uno o dos minutos** | Cada cambio reconstruye el sitio. |
| **El dominio es de GitHub** | Se puede apuntar uno de LVA sin tocar el sitio. |
| **Límites de uso** | 1 GB de archivos y ~100 GB de tráfico al mes. El sitio pesa 11 MB. |

**Lo que sí hace bien:** sirve el sitio rápido y con HTTPS, no cuesta nada, no
hay servidor que mantener y guarda el historial de todos los cambios.

Lo que lo limita no es el tráfico: es que no puede ejecutar nada.

---

## 7 · Si lo movemos a un servidor de LVA

**La mudanza es copiar archivos.** Es HTML, CSS y JavaScript: no hay que
compilar ni instalar nada. No hay un solo dominio escrito en el código y todas
las rutas son relativas, así que da igual si queda en la raíz o en una
subcarpeta. Detalle en `docs/migrar-el-sitio.md`.

**Al lanzar hay que quitar** —una línea cada cosa— el candado, el `robots.txt`
que pide no indexar, y las etiquetas `noindex`.

**Qué gana con servidor:** el formulario envía; la publicación es inmediata; el
acceso al editor puede ser real; el acceso de clientes deja de ser una pantalla
de diseño; y se abre la puerta al CMS del punto 5.

**Qué hay que decidir:** dónde vive y con qué dominio (IT), cómo se sube —FTP,
panel o automático— (IT), quién publica en el blog (Marketing + IT) y a dónde
llegan las solicitudes de demo (IT).

**Lo único a rehacer** es la publicación del blog: hoy el editor sube a GitHub.
Está previsto —todo lo que sabe de GitHub vive en **un solo archivo**, aparte
del resto a propósito: se borra y el editor sigue funcionando, entregando un
`.zip` con las carpetas listas para subir—. El resto del sitio no se entera.

**Qué se pierde:** el historial y el poder volver atrás, que hoy GitHub da
gratis. Conviene mantener el repositorio como respaldo aunque deje de publicar.

---

Hoy se puede **ver, probar y publicar en el blog** sin tocar nada técnico. No se
puede **recibir el formulario** ni **administrar usuarios**: eso necesita
servidor, y el servidor es la decisión pendiente.
