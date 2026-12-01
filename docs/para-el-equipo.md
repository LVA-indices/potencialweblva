# La web nueva de LVA: cómo verla, probarla y publicar en el blog

**Dónde está:** https://lva-indices.github.io/potencialweblva/
**Contraseña:** `Prueba2026`

Es una vista previa, no el sitio público todavía. Está alojada en GitHub Pages
mientras se decide dónde vivirá de verdad.

---

## 1 · Entrar y mirar

Al abrir el enlace aparece una pantalla oscura pidiendo contraseña. Esa puerta
**no es seguridad real** —la contraseña está dentro del código de la página y
alguien que sepa mirar la encuentra—; sirve para que el sitio no quede a la
vista de cualquiera que llegue por casualidad. Tampoco aparece en Google: está
pedido explícitamente que no lo indexen.

Hay cinco páginas: **portada**, **Agenda tu demo**, **Acceso clientes**, el
**blog** y el **artículo** de ejemplo.

Si entras y ves algo distinto a lo que te contaron, prueba `Cmd+Shift+R`
(`Ctrl+F5` en Windows): el navegador guarda su propia copia de la página.

---

## 2 · Publicar un post en el blog

El editor está en **/editor/**, detrás de la misma contraseña:
https://lva-indices.github.io/potencialweblva/editor/

Se escribe **encima de la página real**: la tipografía, el ancho y los colores
que ves son los del post publicado. No hay vista previa porque no hace falta.

**Antes de la primera vez**, necesitas una credencial de GitHub. Se pide una
sola vez y queda guardada en ese navegador:

1. Pulsa **Publicar** → el editor te lleva a crear la credencial.
2. En GitHub, **Resource owner**: elige **LVA-indices** (no tu usuario).
3. **Repository access** → *Only select repositories* → marca
   **potencialweblva**.
4. **Permissions ▸ Repository permissions ▸ Contents** → *Read and write*.
   Es el único permiso necesario.
5. Genera el token, cópialo y pégalo en el editor.

> Si GitHub dice **«Generate token and request access»**, la organización exige
> que un administrador apruebe la credencial: pídeselo a quien administre
> LVA-indices. Mientras tanto se puede usar un *token clásico*
> (github.com/settings/tokens) con el ámbito `repo`, que suele pasar sin
> aprobación. Es más amplio: alcanza todos los repositorios a los que tengas
> acceso, así que ponle caducidad corta y bórralo cuando llegue el acotado.

**Para escribir:**

- **+ Nuevo post** deja el editor en blanco.
- El título, la fecha y el autor se editan haciendo clic encima. El tiempo de
  lectura se calcula solo.
- La portada admite **imagen, video o un enlace de YouTube**. Si es imagen,
  puedes **arrastrarla** para elegir qué parte se ve: la portada se recorta a
  16:9 y casi ninguna foto lo es.
- Selecciona texto para poner negrita, enlaces o encabezados.
- **Publicar** abre una ventana con el **resumen para Google** ya propuesto
  desde tu primer párrafo. Es editable, y es obligatorio: es lo que se lee en
  el buscador y en el listado del blog.
- El post aparece en el blog **en uno o dos minutos**: GitHub reconstruye el
  sitio después de cada cambio.

**Para quitar un post:** botón **Entradas**. Borra la tarjeta del listado y el
archivo del post.

Cada publicación queda firmada con tu nombre en el historial del repositorio:
se sabe quién publicó qué y cuándo.

---

## 3 · Lo que todavía NO funciona

### El formulario «Agenda tu demo»

**Está terminado pero no envía.** Valida los campos, avisa de lo que falta,
muestra una confirmación y conserva lo escrito si algo falla. Lo único que
falta es **a dónde manda los datos**.

Eso no es diseño, es infraestructura: recibe datos de clientes potenciales y,
cuando se rompe, no avisa —simplemente dejan de llegar solicitudes—. Hay un
encargo escrito para IT en `docs/encargo-formulario-demo.md` con los campos
exactos y la respuesta esperada.

**La vía preferible es heredar lo que ya funciona.** La web actual de LVA y
Elevest tienen sus formularios andando, y esas solicitudes **ya entran al
sistema de tickets**. Bastaría con permitir que el mismo punto que usa
`web.lvaindices.com` acepte llamadas desde el dominio nuevo: ni un camino
nuevo, ni un formato distinto, ni otro sitio donde vigilar. Ver el punto 3 bis.

> **Aviso para comercial:** el formulario de la web anterior **estuvo roto**.
> Apuntaba a un servicio externo cuya clave nunca se configuró, y solo existía
> en la página del blog. Los envíos fallaban. Si alguien escribió por ahí y
> nadie respondió, esta es la explicación.

### Los correos del pie

`comercial@` y `soporte@` son enlaces de correo normales: al pulsarlos se abre
el programa de correo de quien visita. **Funcionan hoy**, sin depender de
ningún servicio.

**¿Es lo mejor?** Para un pie de página, sí: es lo que espera la gente y no
puede romperse. Tiene un costo conocido —al estar escritos en el código, los
robots que rastrean internet los recogen para spam—, pero esas dos direcciones
ya circulan en la web actual, así que protegerlas aquí no cambiaría gran cosa.
Se evaluó ocultarlas por código y se decidió no hacerlo.

Lo que **no** debe hacer un enlace de correo es sustituir al formulario: para
captar prospectos, obligar a la persona a escribir un correo por su cuenta
pierde a la mayoría.

---

## 3 bis · Por qué no retomamos lo que había en la web anterior

La web anterior —guardada en la rama `web-anterior`— enviaba su formulario a
**Web3Forms**, un servicio externo que recibe el envío y lo reenvía por correo.
Ese camino **no se retoma**, y conviene explicar por qué, porque a primera
vista parece la solución más rápida.

### Lo primero: nunca llegó a funcionar

La clave de ese servicio quedó con el texto de ejemplo que trae la
documentación —`YOUR_ACCESS_KEY_HERE`—, así que **todos los envíos fallaban**.
Y el formulario solo existía en la página del blog: en la portada, el botón
«Agenda tu Demo» abría una ventana que no estaba.

No es una anécdota: es exactamente el riesgo del que hablamos abajo. Alguien lo
dio por montado, nadie lo probó, y nadie se enteró en meses.

### El riesgo de fondo: el fallo silencioso

Un formulario roto **no avisa**. No hay pantalla de error en ninguna parte, no
llega una alerta, no aparece nada raro. Simplemente dejan de llegar
solicitudes, y eso se parece demasiado a «esta semana hubo poco movimiento».

Esto es peor en un sitio corporativo que en un blog personal, por una razón
sencilla: **quien se interesa, se interesa una vez**. Alguien que entra, lee,
decide pedir una demo y pulsa enviar, no vuelve a intentarlo al día siguiente.
Si ese envío se pierde, se pierde el prospecto entero, y nunca sabremos que
existió. No es un error que se pueda corregir después.

Con un servicio externo hay más puntos donde eso puede pasar sin ruido:

- **La cuota mensual se agota.** Los planes gratuitos tienen un tope de envíos;
  pasado ese número dejan de recibir. Nadie te llama para avisarte.
- **El plan cambia o el servicio cierra.** Son empresas pequeñas; las
  condiciones de hoy no son un contrato.
- **El correo acaba en spam** y nadie lo nota, porque no hay un registro propio
  donde comprobar qué llegó y qué no.
- **No hay dónde mirar.** Si alguien dice «les escribí y no me respondieron», no
  existe un sitio donde comprobarlo.

### Lo segundo: por dónde pasan los datos

Cada solicitud lleva nombre, correo corporativo, empresa, teléfono, país y tipo
de organización. Con un servicio externo, eso **viaja a una empresa ajena antes
de llegar a LVA**. En el caso concreto de Web3Forms, comprobado en su propia
documentación:

- Los servidores están en **Estados Unidos**; la empresa está registrada en
  **India**.
- Sobre protección de datos dicen que confían en cumplir pero **no pueden hacer
  declaraciones legales**. No ofrecen contrato de tratamiento de datos.
- Su documentación **se contradice** sobre si guardan los envíos: en las
  preguntas frecuentes dicen que no, pero venden una función para leerlos
  después, con IP incluida.
- La clave **es pública por diseño** —va escrita en el HTML del sitio—, así que
  cualquiera puede usarla para mandar formularios falsos a tu buzón. Limitarlo
  a tu dominio es una función de pago.

Nada de esto es escandaloso: miles de sitios lo usan. Pero LVA **vende
compliance y estándares de información a instituciones financieras**. Que los
datos de sus prospectos pasen por un proveedor sin garantías contractuales es,
como mínimo, una conversación con legal antes de decidirlo. No es una decisión
de diseño.

### Y sobre todo: esto ya existe y funciona

Este es el argumento principal, por encima de todo lo anterior. **LVA ya tiene
resuelto el problema, en producción y con tráfico real:**

- **`web.lvaindices.com`** tiene su formulario de contacto —«Queremos saber de
  ti»— que envía a un punto propio, `/api/request_demo`, dentro del mismo
  servidor. Nada de terceros: lo único externo que carga esa web es la
  analítica de Google.
- **Elevest** tiene el suyo, con un selector de asunto que incluye *Solicitar
  Demo*, *Consulta comercial*, *Cuenta para empresas* y *Problemas de acceso*.

**Y esos envíos ya llegan al sistema de tickets.** Eso significa que el camino
está probado de punta a punta: comercial ya sabe dónde mirar, ya tiene su flujo
de trabajo montado encima, y ya se ha comprobado con solicitudes reales durante
meses.

Montar aquí un servicio externo sería **construir un segundo camino para la
misma agua**: otro proveedor, otro sitio donde puede romperse, otro formato de
aviso, y los prospectos de la web nueva llegando por un lado distinto que los
de la web actual. Más trabajo, más cosas que vigilar y menos fiable que lo que
ya está andando.

Lo razonable es **heredar lo que funciona**: mismo destino, mismo formato,
mismo sistema de tickets. Para comercial no cambia nada —las solicitudes de la
web nueva aparecen donde siempre— y para IT es permitir que el punto que ya
existe acepte llamadas desde el dominio nuevo.

### Qué hacemos en cambio

El orden de preferencia, y en los tres casos **los datos no salen de LVA**:

1. **Reutilizar `/api/request_demo`** de `web.lvaindices.com`, que ya existe y
   ya entrega en el sistema de tickets. Nada nuevo que construir ni mantener.
2. **Replicar el mismo mecanismo** que use Elevest, si allí está resuelto de
   otra forma que convenga más.
3. **Un script en la cuenta corporativa de Google**, solo si lo anterior no es
   viable —por ejemplo, si esa web se apaga al lanzar la nueva—. Corre dentro
   de la cuenta de LVA, sin proveedores nuevos.

Y en cualquiera de ellos, dos cosas que no son opcionales:

- **Probarlo el día que se conecte**, enviando una solicitud de verdad y
  comprobando que llega.
- **Volver a probarlo cada cierto tiempo.** Es un minuto, y es la única forma
  de enterarse de que algo dejó de funcionar antes de que lo note comercial.

> **Resumen:** el problema no es que un servicio externo sea malo. Es que, para
> captar prospectos, lo más caro no es el servicio: es no enterarse de que
> dejó de funcionar.

---

## 4 · Hasta dónde llega esto sin base de datos

Todo lo que ves funciona **sin servidor y sin base de datos**: cada post es un
archivo, el listado es otro archivo, y publicar significa escribir esos
archivos. Por eso el editor puede funcionar desde el navegador.

Eso tiene un techo claro. **Con base de datos se podría:**

- **Usuarios de verdad**, con contraseña propia y permisos distintos —quien
  escribe, quien aprueba, quien solo mira—, en vez de una credencial de GitHub
  por persona.
- **Borradores compartidos**: escribir hoy, que otra persona revise mañana y
  apruebe. Hoy el borrador vive en el navegador de quien escribe y nadie más lo
  ve.
- **Programar publicaciones** para una fecha.
- **Buscador, categorías y paginación** en el blog cuando haya decenas de
  posts. Hoy el listado es una página que crece.
- **Recibir el formulario** sin depender de nadie más, y ver los prospectos en
  una pantalla propia.
- **Un login real** para el acceso de clientes.

Nada de eso es imprescindible para lanzar. Es la diferencia entre *publicar* y
*administrar*.

---

## 5 · Las limitaciones de estar hoy en GitHub Pages

**Lo que no puede hacer, por diseño:**

| | |
|---|---|
| **No ejecuta nada en el servidor** | Solo entrega archivos. Por eso el formulario no puede enviar por sí mismo y el candado no es real. |
| **No hay base de datos** | Ver el punto anterior. |
| **No hay login** | Cualquier contraseña que pongamos vive en el código, a la vista. |
| **El repositorio es público** | Cualquiera puede leer el código del sitio. No hay datos sensibles ahí, pero conviene saberlo. Hacerlo privado exige plan de pago para seguir publicando. |
| **Tarda uno o dos minutos** | Cada cambio reconstruye el sitio. En un servidor propio es inmediato. |
| **El dominio es de GitHub** | `lva-indices.github.io/potencialweblva/`. Se puede apuntar un dominio de LVA sin cambiar nada del sitio. |
| **Límites de uso** | Pensado para sitios pequeños: 1 GB de archivos y unos 100 GB de tráfico al mes. El sitio pesa 11 MB, así que sobra de lejos. |

**Lo que sí hace bien:** sirve el sitio rápido y con HTTPS, no cuesta nada, no
hay que mantener un servidor, y guarda el historial de todos los cambios.

Para una vista previa —y para un sitio institucional sin formularios— es
suficiente. Lo que lo limita no es el tráfico: es que no puede ejecutar nada.

---

## 6 · Si lo movemos a un servidor de LVA

**La mudanza en sí es copiar archivos.** El sitio es HTML, CSS y JavaScript:
no hay que compilar nada ni instalar dependencias. Se copia la carpeta al
servidor y funciona. No hay ni un dominio escrito en el código y todas las
rutas son relativas, así que da igual si queda en la raíz o en una subcarpeta.
Está detallado en `docs/migrar-el-sitio.md`.

**Lo que hay que quitar al lanzar** (una línea cada cosa): el candado, el
`robots.txt` que pide no indexar, y las etiquetas `noindex`.

**Qué gana el sitio al tener servidor:**

- **El formulario envía**, sin depender de terceros ni de la cuenta de nadie.
- **La publicación es inmediata**, sin esperar la reconstrucción.
- **El acceso al editor puede ser real**, con contraseña comprobada en el
  servidor en vez de en el navegador.
- **El acceso de clientes** deja de ser una pantalla de diseño.
- **Se abre la puerta al CMS** del punto 4, cuando haya base de datos.

**Qué hay que decidir y quién:**

| Qué | Quién |
|---|---|
| Dónde vive: servidor propio, hosting o nube | IT |
| El dominio y su certificado | IT |
| Cómo se sube: FTP, panel, o automático desde el repositorio | IT |
| Quién publica en el blog y con qué permisos | Marketing + IT |
| A dónde llegan las solicitudes de demo | Comercial + IT |

**Lo único que habría que rehacer** es la publicación del blog: hoy el editor
sube los archivos a GitHub, y eso deja de aplicar. Está previsto —todo lo que
sabe de GitHub vive en **un solo archivo**, `editor/publicar.js`, aparte del
resto a propósito: se borra ese archivo y el editor sigue funcionando,
entregando un `.zip` con las carpetas ya armadas para subir al servidor. El
resto del sitio no se entera de la mudanza.

**Qué se pierde:** el historial de cambios y el poder volver atrás, que hoy los
da GitHub gratis. Si el sitio se mueve, conviene mantener el repositorio como
respaldo aunque ya no publique.

---

## En una línea

Hoy se puede **ver, probar y publicar en el blog** sin tocar nada técnico. No
se puede **recibir el formulario** ni **administrar usuarios**: eso necesita
servidor, y el servidor es la decisión pendiente.

Y una que no conviene olvidar: **el formulario anterior estuvo meses roto sin
que nadie lo supiera.** Lo que se conecte, se prueba el día que se conecta y
se vuelve a probar cada cierto tiempo.
