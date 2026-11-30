#!/usr/bin/env node
/**
 * correr.cjs — lanza todos los instrumentos de la auditoría (GUIA-COMPLETA §36.35), en orden: primero los extractores, que dejan
 * sus ficheros intermedios, después los que los leen, después los independientes y, al final, los verificadores del repositorio
 * que sirven de contraste. Guarda la salida de cada uno (`<nombre>.txt`, con su stderr) y un resumen (`resumen.txt`: su código de
 * salida y su última línea) en `<AUDITORIA_SALIDA o la carpeta temporal del sistema>/auditoria/salidas`, nunca en el repositorio.
 *
 *   node tools/auditoria/correr.cjs
 *
 * No admite flags: uno que no conoce lo para con error, sin hacer nada (tools/lib/argumentos.js).
 */
'use strict';
const { spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { argumentosConocidos } = require('../lib/argumentos.js');

argumentosConocidos('auditoria/correr', []);
const RAIZ = path.resolve(__dirname, '..', '..');
const BASE = process.env.AUDITORIA_SALIDA ? path.resolve(process.env.AUDITORIA_SALIDA) : path.join(os.tmpdir(), 'auditoria');
const SALIDAS = path.join(BASE, 'salidas');
fs.mkdirSync(SALIDAS, { recursive: true });
const env = { ...process.env, NODE_NO_WARNINGS: '1', AUDITORIA_SALIDA: BASE };

const A = (n) => ['tools/auditoria/' + n + '.cjs'];
const pasos = [
  // extractores (dejan sus .json)
  ...['extract-functions', 'extract-mensajes', 'extract-globals', 'extract-constantes', 'extract-recursos', 'extract-estado',
    'extract-payload', 'extract-storage', 'extract-discriminadores', 'extract-idiomas'].map((n) => [n, A(n)]),
  // los que leen lo que dejan los extractores
  ...['analiza-funciones', 'clones-mismo-fichero', 'reporte-mensajes', 'destinos', 'destinos-inverso', 'handlers-duplicados',
    'handlers-solo-log', 'guia-handlers-por-frame', 'guia-fichas-mensaje', 'guia-payloads', 'analiza-const', 'analiza-recursos',
    'specs-estado-fantasma', 'barrido-extra', 'extract-tests'].map((n) => [n, A(n)]),
  // independientes
  ...['ids-duplicados', 'barrido-css-dom', 'barrido-clases', 'globals-fantasma', 'globals-fantasma-lecturas', 'globals-por-frame',
    'globals-sin-lector', 'exports-sin-uso', 'exports-tokens', 'estado-solo-escritura', 'config-lectores', 'config-lectores2',
    'barrido-constants', 'barrido-i18n', 'i18n-completitud', 'paginas-idiomas', 'recursos-locales', 'listeners-duplicados',
    'cadenas-respaldo', 'query-params', 'specs-globals-fantasma', 'appshell-existe', 'sw-lista', 'sw-sueltos', 'tipos-citados',
    'api-keys', 'comentarios-nombres-citados', 'guia-nombres-citados', 'guia-narracion', 'descargas'].map((n) => [n, A(n)]),
  // los verificadores del repositorio: contraste y lo suyo
  ['verificar-mensajeria', ['tools/verificar-mensajeria.js']], ['verificar-frames', ['tools/verificar-frames.js']],
  ['verificar-datos', ['tools/verificar-datos-aventuras.js']], ['verificar-rutas', ['tools/verificar-rutas.js']], ['verificar-totales', ['tools/verificar-totales-indice.js']],
  ['verificar-lecturas', ['tools/verificar-lecturas.js']],
  ['verificar-media', ['tools/verificar-media.js']], ['verificar-docs', ['tools/verificar-docs.js']], ['verificar-citas', ['tools/verificar-citas-guia.js']],
  ['verificar-esperas', ['tools/verificar-esperas.js']], ['codigo-muerto', ['tools/codigo-muerto.js']], ['inventario-timers', ['tools/inventario-timers.js']],
];

const resumen = [];
let fallos = 0;
for (const [nombre, args] of pasos) {
  if (!fs.existsSync(path.join(RAIZ, args[0]))) { resumen.push(`${nombre.padEnd(28)} NO EXISTE ${args[0]}`); fallos++; continue; }
  const r = spawnSync(process.execPath, args, { cwd: RAIZ, env, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, timeout: 600000 });
  const texto = `${r.stdout || ''}${r.stderr ? `\n--- stderr ---\n${r.stderr}` : ''}`;
  fs.writeFileSync(path.join(SALIDAS, `${nombre}.txt`), texto);
  const ultima = (r.stdout || '').trim().split(/\r?\n/).filter(Boolean).pop() || (r.stderr || '').trim().split(/\r?\n/).pop() || '';
  resumen.push(`${nombre.padEnd(28)} exit=${r.status}  ${ultima.slice(0, 150)}`);
}
fs.writeFileSync(path.join(SALIDAS, 'resumen.txt'), resumen.join('\n') + '\n');
console.log(resumen.join('\n'));
console.log(`\n${pasos.length} instrumentos; salida en ${SALIDAS}${fallos ? `; ${fallos} no existen` : ''}`);
process.exit(fallos ? 1 : 0);
