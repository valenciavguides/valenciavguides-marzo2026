#!/usr/bin/env node
'use strict';
/**
 * verificar-lecturas.js — cada herramienta de tools/ lee los datos de js/ de una sola forma.
 *
 * POR QUÉ EXISTE
 *
 * Una herramienta que necesita los valores de un módulo de js/ (los datos de las aventuras, las constantes, la configuración)
 * lo carga con `importarModulo` (tools/lib/importar-texto.js), y un JSON de js/ lo lee con `JSON.parse` de su texto. Cuando
 * cada una lo hacía a su manera —un `import()` del fichero, un `import` estático, evaluar su texto con `new Function`—, una
 * forma fallaba donde otra no (dentro de un worker de Playwright, `import()` de un `.js` con `export` no carga), y cada fallo
 * salía en un sitio distinto. Una sola forma se arregla y se vigila en un solo sitio.
 *
 * QUÉ COMPRUEBA
 *
 * En cada fichero .js, .cjs y .mjs de tools/ que está en git, salvo tools/lib/importar-texto.js, leído con acorn (un
 * comentario o una cadena no cuentan): ningún `import()`, ningún `import` ni `export … from` de un fichero de js/, ningún
 * `require()` de un fichero de js/ que no sea un JSON, y nada de `new Function` ni `vm`. Analizar el código de un módulo sin
 * cargarlo (tools/lib/analisis-js.js, las herramientas de tools/auditoria/ que leen nodos y líneas) no es leer sus valores, y
 * no se mira aquí. Un fichero que no se puede leer sale en rojo: nada queda sin mirar en silencio.
 *
 * Uso:
 *   npm run verificar-lecturas          informe; sale con 1 si alguna herramienta lee los datos de otra forma
 *   revisar({ commit })                 lo mismo, sin imprimir ni salir: { ficheros, otras, sinLeer } (spec 242); con
 *                                       `commit`, sobre los ficheros de ese commit
 */
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const L = require('./lib/analisis-js.js');

const RAIZ = path.resolve(__dirname, '..');
const UNICA = 'tools/lib/importar-texto.js';
// Un segmento `js` en una ruta: `js/x.js`, `../js/x.js`, o el literal 'js' de un path.join.
const DE_JS = /(^|\/)js(\/|$)/;

/** Los literales de cadena de un nodo (los de un `path.join(…)`, por ejemplo). */
function literales(n) {
    const v = [];
    L.recorrer(n, (m) => { if (m.type === 'Literal' && typeof m.value === 'string') v.push(m.value); });
    return v;
}

/** Con `commit`, los ficheros y su texto salen de ese commit y no del índice ni del disco (spec 242, HE-3). */
function revisar({ commit = null } = {}) {
    const git = (...args) => execFileSync('git', args, { cwd: RAIZ, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    const ficheros = (commit ? git('ls-tree', '-r', '--name-only', commit, 'tools') : git('ls-files', 'tools'))
        .split(/\r?\n/).filter((f) => /\.(c|m)?js$/.test(f) && f !== UNICA);
    const leer = (rel) => (commit ? git('show', `${commit}:${rel}`) : L.leer(rel));
    const otras = [];
    const sinLeer = [];
    for (const rel of ficheros) {
        const p = L.parsear(leer(rel));
        if (!p) { sinLeer.push(rel); continue; }
        const apuntar = (n, que) => otras.push(`${rel}:${n.loc.start.line} ${que}`);
        L.recorrer(p.ast, (n) => {
            if (n.type === 'ImportExpression') apuntar(n, 'import()');
            else if ((n.type === 'ImportDeclaration' || n.type === 'ExportNamedDeclaration' || n.type === 'ExportAllDeclaration')
                && n.source && DE_JS.test(String(n.source.value))) apuntar(n, `import de ${n.source.value}`);
            else if (n.type === 'NewExpression' && n.callee?.type === 'Identifier' && n.callee.name === 'Function') apuntar(n, 'new Function');
            else if (n.type === 'CallExpression' && n.callee?.type === 'MemberExpression' && n.callee.object?.type === 'Identifier'
                && n.callee.object.name === 'vm') apuntar(n, `vm.${n.callee.property?.name || '?'}`);
            else if (n.type === 'CallExpression' && n.callee?.type === 'Identifier' && n.callee.name === 'require' && n.arguments[0]) {
                const partes = literales(n.arguments[0]);
                const ruta = partes.join('/');
                if (partes.some((s) => DE_JS.test(s)) && !/\.json$/i.test(ruta)) apuntar(n, `require de ${ruta}`);
            }
        });
    }
    return { ficheros, otras, sinLeer };
}

function main() {
    const r = revisar();
    console.log(`[lecturas] ${r.ficheros.length} ficheros de tools/ leídos (todos salvo ${UNICA}).`);
    for (const s of r.sinLeer) console.error(`  ❌ no se puede leer: ${s}`);
    for (const o of r.otras) console.error(`  ❌ ${o}`);
    if (r.otras.length || r.sinLeer.length) {
        console.error(`\n[lecturas] ${r.otras.length} lectura(s) de js/ de otra forma${r.sinLeer.length ? ` y ${r.sinLeer.length} fichero(s) sin leer` : ''}: la forma es importarModulo (${UNICA}), y un JSON, JSON.parse de su texto.`);
        process.exit(1);
    }
    console.log('[lecturas] ✅ Cada herramienta lee los datos de js/ de una sola forma.');
}

if (require.main === module) main();

module.exports = { revisar };
