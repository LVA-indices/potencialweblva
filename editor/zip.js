/* Empaquetador ZIP mínimo, sin librerías.

   Se escribe a mano a propósito: meter una librería de terceros para esto
   ataría el editor a una dependencia que habría que arrastrar en cada
   migración. El formato ZIP admite guardar los archivos sin comprimir
   («store»), que es media página de código y suficiente aquí: el HTML pesa
   nada y las imágenes y videos ya vienen comprimidos de origen.

   Uso:  await creaZip([{ ruta: 'blog/post.html', datos: <Blob|string> }, ...])
   Devuelve un Blob listo para descargar. */
(function (raiz) {
  'use strict';

  /* Tabla de CRC-32, que el formato exige por archivo. */
  var tabla = (function () {
    var t = new Uint32Array(256);
    for (var i = 0; i < 256; i++) {
      var c = i;
      for (var j = 0; j < 8; j++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      t[i] = c >>> 0;
    }
    return t;
  }());

  function crc32(bytes) {
    var c = 0xFFFFFFFF;
    for (var i = 0; i < bytes.length; i++) c = tabla[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  /* Fecha y hora en el formato de MS-DOS que usa el ZIP. */
  function fechaDos(d) {
    return {
      hora: (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() / 2),
      fecha: ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()
    };
  }

  function num(valor, bytes) {
    var a = [];
    for (var i = 0; i < bytes; i++) a.push((valor >>> (i * 8)) & 0xFF);
    return a;
  }

  async function aBytes(datos) {
    if (typeof datos === 'string') return new TextEncoder().encode(datos);
    if (datos instanceof Blob) return new Uint8Array(await datos.arrayBuffer());
    return new Uint8Array(datos);
  }

  async function creaZip(archivos) {
    var partes = [], central = [], desplazamiento = 0;
    var t = fechaDos(new Date());

    for (var i = 0; i < archivos.length; i++) {
      var nombre = new TextEncoder().encode(archivos[i].ruta);
      var datos = await aBytes(archivos[i].datos);
      var crc = crc32(datos);

      var local = [].concat(
        num(0x04034b50, 4), num(20, 2), num(0, 2), num(0, 2),
        num(t.hora, 2), num(t.fecha, 2),
        num(crc, 4), num(datos.length, 4), num(datos.length, 4),
        num(nombre.length, 2), num(0, 2)
      );
      partes.push(new Uint8Array(local), nombre, datos);

      central.push([].concat(
        num(0x02014b50, 4), num(20, 2), num(20, 2), num(0, 2), num(0, 2),
        num(t.hora, 2), num(t.fecha, 2),
        num(crc, 4), num(datos.length, 4), num(datos.length, 4),
        num(nombre.length, 2), num(0, 2), num(0, 2), num(0, 2), num(0, 2),
        num(0, 4), num(desplazamiento, 4)
      ), nombre);

      desplazamiento += local.length + nombre.length + datos.length;
    }

    var dir = [], largoDir = 0;
    for (var k = 0; k < central.length; k += 2) {
      var cab = new Uint8Array(central[k]), nom = central[k + 1];
      dir.push(cab, nom);
      largoDir += cab.length + nom.length;
    }

    var fin = new Uint8Array([].concat(
      num(0x06054b50, 4), num(0, 2), num(0, 2),
      num(archivos.length, 2), num(archivos.length, 2),
      num(largoDir, 4), num(desplazamiento, 4), num(0, 2)
    ));

    return new Blob(partes.concat(dir, [fin]), { type: 'application/zip' });
  }

  raiz.creaZip = creaZip;
}(window));
