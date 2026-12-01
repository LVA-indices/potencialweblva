# Mover el sitio a otro servidor

El sitio es **HTML, CSS y JavaScript**. No hay framework, ni compilación, ni
dependencias que instalar. Mover el sitio es **copiar los archivos** al nuevo
servidor. No hay más.

## Qué se copia

```
index.html        acceso.html       styles.css
demo.html         blog.html         robots.txt      ← ver abajo
assets/           blog/             editor/
```

Nada depende de GitHub, de Netlify ni de ningún servicio: no hay un solo
dominio escrito en el código, y todas las rutas son relativas. Funciona igual
en la raíz de un dominio (`lvaindices.com`) que en una subcarpeta.

Lo único que el sitio pide a internet es la **tipografía de Google Fonts** y el
enlace a LinkedIn. Si el servidor fuera a estar aislado, las fuentes se pueden
descargar y servir desde `assets/`; mientras tanto no hace falta.

## Las tres cosas que hay que quitar al lanzar

Son provisionales y están marcadas. Ninguna es más de una línea:

1. **El candado.** `assets/brand/candado.js` tapa el sitio con una contraseña
   mientras no es público. Al lanzar: borrar las líneas
   `<script src="assets/brand/candado.js?v=2"></script>` de las cinco páginas,
   y el archivo. *(Mantenerlo en `editor/`, que sí es interno.)*

2. **`robots.txt`.** Hoy dice `Disallow: /`, que pide a los buscadores que no
   indexen nada. Al lanzar: borrarlo, y quitar la etiqueta
   `<meta name="robots" content="noindex, nofollow">` de las páginas.
   *(Ojo: `acceso.html` lleva su propio `noindex` desde antes, a propósito.
   Ese se queda.)*

3. **El envío del formulario.** En `assets/brand/field.js`, la constante
   `ENVIO_DEMO` está vacía: mientras lo esté, el formulario avisa de que no
   está conectado en vez de fingir. Al conectarlo, se pega ahí la dirección que
   reciba las solicitudes. Ver `encargo-formulario-demo.md`.

## El blog, sin base de datos

Cada post es **un archivo HTML** en `blog/`, y su tarjeta vive en `blog.html`.
No hay base de datos ni índice que mantener.

El editor (`editor/`) escribe el post con el diseño real y genera tres
archivos: el post, su imagen y el `blog.html` ya actualizado con la tarjeta
nueva. Publicar es **subir esos tres archivos** donde corresponde:

```
el post      ->  blog/
la imagen    ->  blog/images/
blog.html    ->  la raíz (reemplaza al anterior)
```

Da igual cómo se suban: GitHub, FTP, el panel del servidor. El método cambia
con el host; los archivos, no.

**Deliberadamente no se conectó el editor a la API de GitHub.** Habría ahorrado
subir archivos a mano, pero habría atado el sitio a un servicio concreto y
habría que desmontarlo al migrar. Con servidor propio, publicar directo es
sencillo de añadir; sin él, los archivos son la opción portable.

## Qué no se copia

`admin/` y `traspaso.html` viven solo en la rama `PruebaUI`: son maqueta y
documentación interna, no forman parte del sitio.
