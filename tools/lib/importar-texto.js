/**
 * importar-texto.js — la única forma de cargar, desde tools/, un módulo de js/ para usar sus valores: `importarModulo(rel)`,
 * desde su texto, como módulo `data:`.
 *
 * Así vale igual el texto del índice de git que el del disco (build-demo, con --staged), y vale donde se ejecute: con Node a
 * secas, un `.js` con `export` de un paquete sin "type": "module" se vuelve a leer como módulo ESM, pero el cargador de los
 * workers de Playwright lo toma por CommonJS y falla («Unexpected token 'export'»), y verificar-datos corre con la suite
 * (spec 240). Que ninguna herramienta lo haga de otra forma lo vigila tools/verificar-lecturas.js (spec 242).
 *
 * Un módulo `data:` no resuelve una ruta relativa: sus `import … from './x.js'`, `import './x.js'` y `export … from './x.js'`
 * se resuelven aquí, cargando cada uno del mismo modo y cambiando su ruta por la suya (js/config.js importa js/constants.js).
 * Solo los que van al principio de una línea, enteros en ella y con la ruta escrita tal cual; un `import()` dentro de una
 * función no se toca, y si se ejecutara fallaría con su error. Sin ciclos.
 *
 * Analizar el código de un módulo (sus nodos, sus líneas) no es cargarlo: eso es de tools/lib/analisis-js.js.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const RAIZ = path.resolve(__dirname, '..', '..');
// Los imports relativos que se resuelven: con `from` (import y export) o sin él (import de efectos), al principio de línea.
const CON_FROM = /^(\s*(?:import|export)\b[^'"\n;]*?\bfrom\s*)(['"])(\.\.?\/[^'"\n]+)\2/gm;
const SIN_FROM = /^(\s*import\s*)(['"])(\.\.?\/[^'"\n]+)\2/gm;

/** La ruta de `rel` con `/` y sin `./` ni `../` sueltos. */
const normalizar = (rel) => path.posix.normalize(String(rel).split(path.sep).join('/'));

/** La dirección `data:` del módulo `rel`, con sus imports relativos cambiados por las direcciones de los suyos. */
function direccionDe(rel, leer, cadena) {
    if (cadena.includes(rel)) throw new Error(`import circular: ${[...cadena, rel].join(' → ')}`);
    const resolver = (todo, antes, _comilla, ruta) => {
        const dependencia = normalizar(path.posix.join(path.posix.dirname(rel), ruta));
        return `${antes}${JSON.stringify(direccionDe(dependencia, leer, [...cadena, rel]))}`;
    };
    const texto = String(leer(rel)).replace(/^﻿/, '').replace(CON_FROM, resolver).replace(SIN_FROM, resolver);
    return 'data:text/javascript;base64,' + Buffer.from(texto, 'utf8').toString('base64');
}

/**
 * El módulo de `rel`, una ruta relativa a `raiz` (por omisión, la del proyecto). `leer(rel)` da el texto de cada fichero,
 * el suyo y el de cada import relativo: por omisión, el del disco; build-demo pasa el suyo para leer del índice de git.
 */
function importarModulo(rel, { raiz = RAIZ, leer = (r) => fs.readFileSync(path.join(raiz, r), 'utf8') } = {}) {
    return import(direccionDe(normalizar(rel), leer, []));
}

module.exports = { importarModulo };
