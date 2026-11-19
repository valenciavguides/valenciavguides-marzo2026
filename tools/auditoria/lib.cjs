'use strict';
/**
 * lib.cjs — piezas comunes de los instrumentos de la auditoría (GUIA-COMPLETA §36.35).
 *
 * ROOT    raíz del repo, resuelta desde este fichero (no depende de desde dónde se lance el script).
 * SALIDA  carpeta donde los extractores dejan sus ficheros intermedios (funciones.json, mensajes.json…) y sus informes.
 *         Por defecto <tmp del sistema>/auditoria; se cambia con la variable de entorno AUDITORIA_SALIDA.
 *         Nunca es una carpeta del repo: los extractores no ensucian el árbol de trabajo.
 * salida  ruta de un fichero dentro de SALIDA.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const SALIDA = process.env.AUDITORIA_SALIDA ? path.resolve(process.env.AUDITORIA_SALIDA) : path.join(os.tmpdir(), 'auditoria');
fs.mkdirSync(SALIDA, { recursive: true });

const salida = (nombre) => path.join(SALIDA, nombre);

module.exports = { ROOT, SALIDA, salida };
