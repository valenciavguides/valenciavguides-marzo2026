#!/usr/bin/env node
/**
 * build-guiones.js — mantiene al día los guiones de docs/aventuras_ordenado/: los nueve .md que escriben, a partir de
 * los datos de las aventuras, tools/generar-guiones-aventuras.mjs (el guion de cada aventura y parrafos_ordenados.md) y
 * tools/generar-tramos-para-videos.mjs (tramos-para-videos.md).
 *
 *   node tools/build-guiones.js              rehace, en el disco, los que no están al día (npm run build:guiones)
 *   node tools/build-guiones.js --comprobar  no escribe: sale con 1 si alguno no está al día o si sobra un fichero
 *   node tools/build-guiones.js --staged     lee del índice de git y hace `git add` de lo que rehace (el modo del hook)
 *   Un flag que no conoce lo para con error, sin hacer nada (tools/lib/argumentos.js).
 *
 * POR QUÉ EXISTE
 *
 * Los guiones son documentos de trabajo del autor —se usan para grabar los audios y planificar los vídeos—, y la
 * aplicación no los carga. Los generadores solo escriben cuando alguien los lanza, así que un cambio de los datos (un
 * nombre, una foto, un párrafo) dejaba el guion por detrás sin que nada lo dijera, y quien graba con él lee lo que la
 * aplicación ya no enseña. Este script los rehace en el hook de pre-commit, como build-demo.js rehace publico/, y
 * verificar-datos (comprobación 17) avisa si alguno va por detrás de los datos del disco.
 *
 * CÓMO
 *
 * Copia a una carpeta temporal los dos generadores y lo que leen (FUENTES), del índice de git (--staged) o del disco, y
 * los lanza allí: la raíz de cada generador es la de su propio fichero, así que escriben en la docs/aventuras_ordenado/
 * de esa carpeta y no tocan el proyecto. Después compara cada guion con el del proyecto sin mirar el fin de línea. Así,
 * en el hook, los guiones salen de los datos que entran en el commit, no de lo que haya en el disco.
 *
 * Una fuente que falte en FUENTES hace fallar al generador que la lee: se dice con su error, no se tapa. En el hook el
 * fallo solo se avisa (el hook no bloquea nunca el commit); `--comprobar` y verificar-datos lo paran.
 * Un fichero de docs/aventuras_ordenado/ que no escribe ningún generador se nombra como «sobra» y no se borra.
 */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const SALIDA = 'docs/aventuras_ordenado';
const GENERADORES = ['tools/generar-guiones-aventuras.mjs', 'tools/generar-tramos-para-videos.mjs'];
// Lo que los generadores importan de tools/: su comprobación de la línea de órdenes.
const APOYO = ['tools/lib/argumentos.js'];
// Lo que leen los dos generadores: sus `import` de datos y el JSON de párrafos en español. package.json va para que
// Node trate los módulos de datos igual que en el proyecto.
const FUENTES = [
    'package.json',
    'js/coordenadas-aventuras.js',
    'js/textos-aventuras.js',
    'js/indice-aventuras.js',
    'js/parrafos-textos/parrafos-texto-espanol.json',
];

/** Un fichero del índice de git (staged) o del disco, como Buffer; null si no está. */
function leer(rel, staged) {
    if (staged) {
        try {
            return execFileSync('git', ['show', `:${rel}`], { cwd: ROOT, maxBuffer: 512 * 1024 * 1024 });
        } catch (_e) {
            return null;
        }
    }
    const abs = path.join(ROOT, rel);
    return fs.existsSync(abs) ? fs.readFileSync(abs) : null;
}

const sinCR = (b) => b.toString('utf8').replace(/\r\n/g, '\n');

/** Los guiones que salen de los datos: Map ruta → texto (con fin de línea LF, el que escriben los generadores). */
function generar({ staged = false } = {}) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vv-guiones-'));
    try {
        for (const rel of [...GENERADORES, ...APOYO, ...FUENTES]) {
            const datos = leer(rel, staged);
            if (datos == null) throw new Error(`no se pudo leer ${rel} (${staged ? 'índice de git' : 'disco'})`);
            fs.mkdirSync(path.dirname(path.join(tmp, rel)), { recursive: true });
            fs.writeFileSync(path.join(tmp, rel), datos);
        }
        for (const g of GENERADORES) {
            try {
                execFileSync(process.execPath, [path.join(tmp, g)], { cwd: tmp, stdio: ['ignore', 'ignore', 'pipe'] });
            } catch (e) {
                const detalle = (e.stderr ? e.stderr.toString('utf8') : e.message).split('\n').filter((l) => /Error|error/.test(l)).slice(0, 3).join(' | ');
                throw new Error(`${g} falló: ${detalle || e.message}`);
            }
        }
        const generados = new Map();
        const dir = path.join(tmp, SALIDA);
        for (const f of fs.readdirSync(dir).sort()) generados.set(`${SALIDA}/${f}`, sinCR(fs.readFileSync(path.join(dir, f))));
        return generados;
    } finally {
        fs.rmSync(tmp, { recursive: true, force: true });
    }
}

/** Compara con el proyecto. Devuelve { generados, desfasados (guiones que faltan o no coinciden), sobran }. */
function revisar({ staged = false } = {}) {
    const generados = generar({ staged });
    const desfasados = [...generados].filter(([ruta, texto]) => {
        const actual = leer(ruta, staged);
        return actual == null || sinCR(actual) !== texto;
    }).map(([ruta]) => ruta);
    const enCarpeta = staged
        ? execFileSync('git', ['ls-files', '-z', '--', SALIDA], { cwd: ROOT, encoding: 'utf8' }).split('\0').filter(Boolean)
        : (fs.existsSync(path.join(ROOT, SALIDA)) ? fs.readdirSync(path.join(ROOT, SALIDA)).map((f) => `${SALIDA}/${f}`) : []);
    const sobran = enCarpeta.filter((r) => !generados.has(r));
    return { generados, desfasados, sobran };
}

function main(opts = {}) {
    const staged = opts.staged ?? process.argv.includes('--staged');
    const comprobar = opts.comprobar ?? process.argv.includes('--comprobar');
    try {
        const r = revisar({ staged });
        if (r.sobran.length) {
            console.error(`[build-guiones] Sobran ${r.sobran.length} fichero(s) en ${SALIDA}/ (no los escribe ningún generador; no se borran):`);
            r.sobran.forEach((f) => console.error(`  - ${f}`));
        }
        if (comprobar) {
            if (r.desfasados.length) {
                console.error(`[build-guiones] ${r.desfasados.length} guion(es) no están al día con los datos: npm run build:guiones`);
                r.desfasados.forEach((f) => console.error(`  - ${f}`));
            } else {
                console.log(`[build-guiones] ${SALIDA}/ está al día (${r.generados.size} guiones).`);
            }
            if (r.desfasados.length || r.sobran.length) process.exitCode = 1;
            return r;
        }
        for (const ruta of r.desfasados) fs.writeFileSync(path.join(ROOT, ruta), r.generados.get(ruta), 'utf8');
        if (staged && r.desfasados.length) execFileSync('git', ['add', '--', ...r.desfasados], { cwd: ROOT });
        console.log(r.desfasados.length
            ? `[build-guiones] ${SALIDA}/: ${r.desfasados.length} guion(es) al día de nuevo.`
            : `[build-guiones] ${SALIDA}/ ya está al día — nada que hacer.`);
        if (r.sobran.length && !opts.hookMode) process.exitCode = 1;
        return r;
    } catch (e) {
        console.error(`[build-guiones] Error: ${e.message}`);
        if (!opts.hookMode) process.exitCode = 1;
        return { error: e.message };
    }
}

module.exports = { revisar, main };

if (require.main === module) {
    require('./lib/argumentos.js').argumentosConocidos('build-guiones', ['--staged', '--comprobar']);
    main();
}
