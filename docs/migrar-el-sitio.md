# Mover el sitio a otro servidor

El sitio es **HTML, CSS y JavaScript**. Sin framework, sin compilación, sin
dependencias que instalar. Mover el sitio es **copiar los archivos**.

## Qué se copia

```
index.html     blog.html      styles.css     robots.txt   ← ver abajo
demo.html      acceso.html    assets/        blog/        editor/
```

No hay un solo dominio escrito en el código y todas las rutas son relativas:
funciona igual en la raíz de un dominio que en una subcarpeta.

Lo único que el sitio pide a internet es la **tipografía de Google Fonts** y el
enlace a LinkedIn. Si el servidor fuera a estar aislado, las fuentes se pueden
descargar y servir desde `assets/`.

**No se copia** `docs/`, `DESIGN_LOG.md` ni `sincronizar.sh`: son documentación
y andamiaje. Tampoco `admin/` ni `traspaso.html`, que viven solo en la rama
`PruebaUI`.

## Qué hay que quitar al lanzar

Provisionales, marcados en el código, una línea cada uno:

1. **El candado.** Borrar `<script src="assets/brand/candado.js?v=2"></script>`
   de las cinco páginas públicas, y el archivo.
   *Mantenerlo en `editor/`, que sí es interno.*

2. **`robots.txt`**, que hoy dice `Disallow: /`, y la etiqueta
   `<meta name="robots" content="noindex, nofollow">` de las páginas.
   *Ojo: `acceso.html` lleva su propio `noindex` desde antes, a propósito.*

   Quitarlos no indexa el sitio al instante: Google tiene que volver a pasar, y
   puede tardar días o semanas. Conviene hacerlo con antelación a la fecha de
   lanzamiento y pedir la indexación desde Search Console.

3. **El envío del formulario.** En `assets/brand/field.js`, la constante
   `ENVIO_DEMO` está vacía; mientras lo esté, el formulario avisa de que no
   está conectado en vez de fingir. Ver `encargo-formulario-demo.md`.

## El blog, sin base de datos

Cada post es **un archivo HTML** en `blog/` y su tarjeta vive en `blog.html`.
No hay base de datos ni índice que mantener.

El editor (`editor/`) escribe el post con el diseño real y produce el post, su
imagen y el `blog.html` ya actualizado con la tarjeta nueva.

## Lo único que hay que rehacer: publicar

Hoy el editor **sube los archivos al repositorio** por la API de GitHub. Eso
deja de aplicar al mudarse, y está previsto desde el principio:

- **Todo lo que sabe de GitHub vive en `editor/publicar.js`**, y solo ahí. Se
  borra ese archivo y su línea en `editor/index.html`, y el editor sigue
  funcionando.
- Sin él, **Descargar** entrega un `.zip` con las carpetas ya armadas
  (`blog/`, `blog/images/`, `blog.html`): se descomprime encima del sitio y
  cada archivo cae en su sitio. Ese botón está oculto, no borrado: reaparece
  solo si la publicación falla.
- El `.zip` se arma con `editor/zip.js`, escrito a mano para no depender de
  ninguna librería.

Con servidor propio, publicar directo es sencillo de añadir —y de paso la
credencial de GitHub se sustituye por un login normal—. Mientras tanto, el
`.zip` funciona en cualquier host: FTP, panel o lo que sea.

## Qué se pierde al salir de GitHub

El historial de cambios y poder volver atrás. Conviene mantener el repositorio
como respaldo aunque deje de publicar el sitio.
