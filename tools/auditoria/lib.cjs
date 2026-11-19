'use strict';
/**
 * lib.cjs — piezas comunes de los instrumentos de la auditoría (GUIA-COMPLETA §36.35).
 *
 * ROOT    raíz del repo, resuelta desde este fichero (no depende de desde dónde se lance el script).
 * SALIDA  carpeta donde los extractores dejan sus ficheros intermedios (funciones.json, mensajes.json…) y sus informes.
 *         Por defecto <tmp del sistema>/auditoria; se cambia con la variable de entorno AUDITORIA_SALIDA.
 *         Nunca es una carpeta del repo: los extractores no ensucian el árbol de trabajo.
 * salida  ruta de un fichero dentro de SALIDA.
 * ficherosDelFrame(pagina, { conBus })  la página (la primera) y los ficheros que ejecuta: `cierreDeFrame` de
 *         tools/lib/analisis-js.js, que sigue sus `<script src>` y, de módulo en módulo, lo que importan. Así lo que registra
 *         o envía un módulo importado (js/capa-con-atras.js en hijo1, hijo6 y el mapa completo) cuenta para el frame que lo
 *         carga, y un módulo nuevo entra sin tocar ninguna lista. Sin `conBus` queda fuera js/mensajeria.js: en un hijo, lo
 *         que el bus hace por él se le atribuye aparte, porque el bus entero incluye lo que solo hace el padre (el latido).
 *         `residuo`: los import() con una ruta que no es literal, que no se siguen.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const SALIDA = process.env.AUDITORIA_SALIDA ? path.resolve(process.env.AUDITORIA_SALIDA) : path.join(os.tmpdir(), 'auditoria');
fs.mkdirSync(SALIDA, { recursive: true });

const salida = (nombre) => path.join(SALIDA, nombre);

function ficherosDelFrame(pagina, { conBus = false } = {}) {
  const { cierreDeFrame } = require('../lib/analisis-js.js');
  const { ficheros, residuo } = cierreDeFrame(pagina);
  const resto = [...ficheros].filter((f) => f !== pagina && (conBus || f !== 'js/mensajeria.js')).sort();
  return { ficheros: [pagina, ...resto], residuo };
}

module.exports = { ROOT, SALIDA, salida, ficherosDelFrame };
