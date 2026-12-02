#!/usr/bin/env node
/**
 * build-fuentes.js — las fuentes de la PWA (css/fuentes/), recortadas de sus originales.
 *
 *   node tools/build-fuentes.js              rehace, en el disco, las que no están al día (npm run build:fuentes)
 *   node tools/build-fuentes.js --comprobar  no escribe: sale con 1 si alguna falta o no está al día con los textos
 *   node tools/build-fuentes.js --staged     lee los textos del índice de git y hace `git add` de lo que rehace (el hook)
 *   Un flag que no conoce lo para con error, sin hacer nada (tools/lib/argumentos.js).
 *
 * POR QUÉ EXISTE
 *
 * La PWA no pide nada a otros sitios: sus fuentes van dentro (css/fuentes/, las declara css/textos.css). Los títulos, en
 * Lexend, y el texto, en Atkinson Hyperlegible (decisión del usuario), que solo tienen letras latinas; el ruso y el
 * ucraniano, en Noto Sans; el japonés y el chino, en Noto Sans JP y Noto Sans SC; las flechas y otros símbolos que no
 * tiene ninguna de esas, en Noto Sans Math. Todas son SIL OFL 1.1, y su licencia
 * va al lado (OFL-*.txt). Las de chino y japonés completas pesan 9 y 17 MB: se recortan a los caracteres que usan los
 * textos de la PWA, y por eso hay que rehacerlas cuando los textos traen un carácter nuevo. Este script lo hace en el hook
 * de pre-commit, como build-guiones.js rehace los guiones; el spec 271 comprueba que cada carácter de los textos está
 * en su fuente.
 *
 * CÓMO
 *
 * Las originales (ORIGINALES) se descargan de google/fonts, fijadas a un commit, a fuentes-origen/ (fuera de git: pesan
 * 27 MB), y se comprueban con su SHA-256: una que no coincide para el script, sin escribir nada. Sin conexión y sin la
 * copia, el script lo dice y no escribe.
 *
 *   - Lexend, del 400 al 700, y Atkinson Hyperlegible normal y negrita: las letras latinas (latín y latín extendido,
 *     la puntuación general y los símbolos de moneda), enteras: cubren también lo que escribe el usuario.
 *   - Noto Sans, del 400 al 700: el cirílico entero.
 *   - Noto Sans Math: las flechas (la de los banners de los tramos), los operadores matemáticos y las formas geométricas,
 *     que no tienen las anteriores.
 *   - Noto Sans JP y Noto Sans SC, del 400 al 700: los caracteres chinos y japoneses de los textos (CJK, abajo), los
 *     mismos en las dos, más el ASCII. Se apuntan en css/fuentes/caracteres-cjk.txt: esas dos están al día cuando ese
 *     fichero tiene los caracteres que tienen hoy los textos.
 *
 * Los textos son los ficheros .js, .json y .html de la raíz, de js/ (sin js/vendor/, que es código de terceros) y de
 * publico/: del índice de git con --staged, del disco sin él. En cada fuente se conservan los nombres de copyright y de
 * licencia (nameId 0, 13 y 14), que pide la OFL.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const https = require('https');
const { execFileSync } = require('child_process');
const { argumentosConocidos } = require('./lib/argumentos.js');

const ROOT = path.resolve(__dirname, '..');
const SALIDA = 'css/fuentes';
const ORIGEN = path.join(ROOT, 'fuentes-origen');
const COMMIT = '3be84ecb1cb6f259e6766badc72d86fcb28f5232';
const BASE = `https://raw.githubusercontent.com/google/fonts/${COMMIT}/ofl`;
const CARACTERES_CJK = `${SALIDA}/caracteres-cjk.txt`;
const NOMBRES_QUE_PIDE_LA_OFL = [0, 13, 14];

// Las originales, con su huella: lo que se descarga es lo que se comprobó.
const ORIGINALES = {
    'Lexend.ttf': ['lexend/Lexend%5Bwght%5D.ttf', '3add53e641fbc81da64da4bb254285e2831b52b029527bc0714e2b9610832ee6'],
    'Atkinson-Regular.ttf': ['atkinsonhyperlegible/AtkinsonHyperlegible-Regular.ttf', '7fb917c89019896d0b52ee84b7cbb3304c18cb90b19a62f5e32712bd23e97669'],
    'Atkinson-Bold.ttf': ['atkinsonhyperlegible/AtkinsonHyperlegible-Bold.ttf', '5a3b0c8cc8ca545155150b4512a1fa248298df121c50d6557e651e61fbdab92f'],
    'NotoSans.ttf': ['notosans/NotoSans%5Bwdth,wght%5D.ttf', 'bfb7bb691513f12e734dc346c03a03f784912432d7e3fa8e56efcf906fe86b3d'],
    'NotoSansJP.ttf': ['notosansjp/NotoSansJP%5Bwght%5D.ttf', 'c2f3b4d463500a2ddcd3849cded1fceeb9fd6d1c32e6cbecd568453ba50fc68f'],
    'NotoSansSC.ttf': ['notosanssc/NotoSansSC%5Bwght%5D.ttf', 'a3041811a78c361b1de50f953c805e0244951c21c5bd412f7232ef0d899af0da'],
    'NotoSansMath.ttf': ['notosansmath/NotoSansMath-Regular.ttf', '3f495fe933c06786e4d5f6d86b8ee70b6753a68ee3b9d87528726de0f6e2c47d'],
};
// Las licencias, junto a las fuentes: el texto de la OFL de cada una, del mismo commit.
const LICENCIAS = {
    'OFL-Lexend.txt': 'lexend/OFL.txt',
    'OFL-Atkinson.txt': 'atkinsonhyperlegible/OFL.txt',
    'OFL-NotoSans.txt': 'notosans/OFL.txt',
    'OFL-NotoSansJP.txt': 'notosansjp/OFL.txt',
    'OFL-NotoSansSC.txt': 'notosanssc/OFL.txt',
    'OFL-NotoSansMath.txt': 'notosansmath/OFL.txt',
};

const rango = (a, b) => { let s = ''; for (let c = a; c <= b; c++) s += String.fromCodePoint(c); return s; };
const ASCII = rango(0x20, 0x7e);
// La puntuación general y los símbolos que usan los textos (la flecha de los banners de los tramos, №, ≈, ▶…): los
// signos de moneda, los de letras, las flechas, los operadores matemáticos y las formas geométricas, y el griego. Cada
// fuente se queda con los que tiene dibujados.
const PUNTUACION = rango(0x2000, 0x206f) + rango(0x20a0, 0x20bf) + rango(0x2100, 0x214f) + rango(0x2190, 0x21ff)
    + rango(0x2200, 0x22ff) + rango(0x25a0, 0x25ff) + rango(0x370, 0x3ff);
const LATIN = ASCII + rango(0xa0, 0x24f) + PUNTUACION;
const CIRILICO = ASCII + rango(0x400, 0x52f) + PUNTUACION;
// Las flechas (la de los banners de los tramos), los operadores matemáticos y las formas geométricas (▶ ◀ ▲), que no
// tienen Lexend, Atkinson ni Noto Sans: de Noto Sans Math, la última de cada lista de fuentes (css/textos.css).
const SIMBOLOS = rango(0x2190, 0x21ff) + rango(0x2200, 0x22ff) + rango(0x25a0, 0x25ff);
// Los caracteres chinos y japoneses: puntuación CJK, hiragana, katakana, los ideogramas (y su extensión A y los de
// compatibilidad) y las formas de ancho completo.
const CJK = /[　-〿぀-ヿㇰ-ㇿ㐀-䶿一-鿿豈-﫿＀-￯]/gu;
const GROSOR = { wght: { min: 400, max: 700 } };

// Lo que se escribe: cada fuente, de qué original y con qué caracteres (`cjk`: los de los textos).
const FUENTES = {
    'lexend.woff2': { original: 'Lexend.ttf', texto: LATIN, ejes: GROSOR },
    'atkinson-normal.woff2': { original: 'Atkinson-Regular.ttf', texto: LATIN },
    'atkinson-negrita.woff2': { original: 'Atkinson-Bold.ttf', texto: LATIN },
    'noto-sans-cirilico.woff2': { original: 'NotoSans.ttf', texto: CIRILICO, ejes: { ...GROSOR, wdth: 100 } },
    'noto-sans-jp.woff2': { original: 'NotoSansJP.ttf', cjk: true, ejes: GROSOR },
    'noto-sans-sc.woff2': { original: 'NotoSansSC.ttf', cjk: true, ejes: GROSOR },
    'noto-sans-simbolos.woff2': { original: 'NotoSansMath.ttf', texto: SIMBOLOS },
};

/** Los ficheros de texto de la PWA: los .js, .json y .html de la raíz, de js/ (sin js/vendor/) y de publico/. */
const esTexto = (rel) => /\.(js|json|html)$/i.test(rel)
    && (!rel.includes('/') || ((rel.startsWith('js/') && !rel.startsWith('js/vendor/')) || rel.startsWith('publico/')));

/** Los textos, del índice de git (staged) o del disco: lista de Buffers. */
function textos(staged) {
    if (staged) {
        const filas = execFileSync('git', ['ls-files', '-s', '-z'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
            .split('\0').filter(Boolean).map((l) => l.match(/^\d+ ([0-9a-f]+) \d+\t(.+)$/)).filter((m) => m && esTexto(m[2]));
        if (!filas.length) return [];
        const salida = execFileSync('git', ['cat-file', '--batch'], { cwd: ROOT, input: filas.map((m) => m[1]).join('\n') + '\n', maxBuffer: 1024 * 1024 * 1024 });
        const trozos = [];
        let i = 0;
        while (i < salida.length) {
            const fin = salida.indexOf(0x0a, i);
            const cabecera = salida.subarray(i, fin).toString('utf8').split(' ');
            const tam = Number(cabecera[2]);
            trozos.push(salida.subarray(fin + 1, fin + 1 + tam));
            i = fin + 1 + tam + 1;
        }
        return trozos;
    }
    const trozos = [];
    (function recorrer(dir) {
        for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
            const rel = dir ? `${dir}/${e.name}` : e.name;
            if (e.isDirectory()) {
                if (!dir ? ['js', 'publico'].includes(e.name) : rel !== 'js/vendor') recorrer(rel);
            } else if (esTexto(rel)) trozos.push(fs.readFileSync(path.join(ROOT, rel)));
        }
    })('');
    return trozos;
}

/** Los caracteres chinos y japoneses de los textos, ordenados y sin repetir, como una cadena. */
function caracteresCjk(staged) {
    const vistos = new Set();
    for (const t of textos(staged)) for (const c of t.toString('utf8').match(CJK) || []) vistos.add(c);
    return [...vistos].sort((a, b) => a.codePointAt(0) - b.codePointAt(0)).join('');
}

/** Un fichero de css/fuentes/, del índice de git (staged) o del disco, como texto; null si no está. */
function leerSalida(rel, staged) {
    if (staged) {
        try {
            return execFileSync('git', ['show', `:${rel}`], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
        } catch (_e) {
            return null;
        }
    }
    const abs = path.join(ROOT, rel);
    return fs.existsSync(abs) ? fs.readFileSync(abs, 'utf8') : null;
}

/** Lo que falta o no está al día, en el índice de git (staged) o en el disco: { faltan, cjk, cjkDesfasada }. */
function revisar({ staged = false } = {}) {
    const cjk = caracteresCjk(staged);
    const apuntados = leerSalida(CARACTERES_CJK, staged);
    const presentes = staged
        ? new Set(execFileSync('git', ['ls-files', '-z', '--', SALIDA], { cwd: ROOT, encoding: 'utf8' }).split('\0').filter(Boolean).map((r) => path.basename(r)))
        : new Set(fs.existsSync(path.join(ROOT, SALIDA)) ? fs.readdirSync(path.join(ROOT, SALIDA)) : []);
    const faltan = [...Object.keys(FUENTES), ...Object.keys(LICENCIAS)].filter((f) => !presentes.has(f));
    return { faltan, cjk, cjkDesfasada: apuntados == null || apuntados.trim() !== cjk };
}

const sha256 = (b) => crypto.createHash('sha256').update(b).digest('hex');

function descargar(url) {
    return new Promise((resolver, rechazar) => {
        https.get(url, (res) => {
            if (res.statusCode !== 200) { res.resume(); rechazar(new Error(`${url}: ${res.statusCode}`)); return; }
            const trozos = [];
            res.on('data', (t) => trozos.push(t));
            res.on('end', () => resolver(Buffer.concat(trozos)));
        }).on('error', rechazar);
    });
}

/** Una original, de fuentes-origen/ o descargada, comprobada con su huella. */
async function original(nombre) {
    const [ruta, huella] = ORIGINALES[nombre];
    const local = path.join(ORIGEN, nombre);
    let datos = fs.existsSync(local) ? fs.readFileSync(local) : null;
    if (!datos || sha256(datos) !== huella) {
        datos = await descargar(`${BASE}/${ruta}`);
        if (sha256(datos) !== huella) throw new Error(`${nombre}: la huella no coincide con la comprobada (${COMMIT})`);
        fs.mkdirSync(ORIGEN, { recursive: true });
        fs.writeFileSync(local, datos);
    }
    return datos;
}

/** Escribe las fuentes de `nombres` (y las licencias que falten); devuelve las rutas escritas. */
async function escribir(nombres, cjk, { conCaracteres }) {
    const subsetFont = require('subset-font');
    const escritas = [];
    fs.mkdirSync(path.join(ROOT, SALIDA), { recursive: true });
    for (const n of nombres) {
        const f = FUENTES[n];
        const datos = await subsetFont(await original(f.original), f.cjk ? cjk + ASCII : f.texto, {
            targetFormat: 'woff2', preserveNameIds: NOMBRES_QUE_PIDE_LA_OFL, ...(f.ejes ? { variationAxes: f.ejes } : {}),
        });
        fs.writeFileSync(path.join(ROOT, SALIDA, n), datos);
        escritas.push(`${SALIDA}/${n}`);
    }
    for (const [n, ruta] of Object.entries(LICENCIAS)) {
        if (fs.existsSync(path.join(ROOT, SALIDA, n))) continue;
        fs.writeFileSync(path.join(ROOT, SALIDA, n), await descargar(`${BASE}/${ruta}`));
        escritas.push(`${SALIDA}/${n}`);
    }
    if (conCaracteres) {
        fs.writeFileSync(path.join(ROOT, CARACTERES_CJK), `${cjk}\n`, 'utf8');
        escritas.push(CARACTERES_CJK);
    }
    return escritas;
}

async function main(opts = {}) {
    if (!opts.hookMode) argumentosConocidos('build-fuentes', ['--comprobar', '--staged']);
    const staged = opts.staged ?? process.argv.includes('--staged');
    const comprobar = opts.comprobar ?? process.argv.includes('--comprobar');
    try {
        const r = revisar({ staged });
        const aRehacer = Object.keys(FUENTES).filter((n) => r.faltan.includes(n) || (FUENTES[n].cjk && r.cjkDesfasada));
        if (comprobar) {
            if (r.faltan.length) console.error(`[build-fuentes] Faltan en ${SALIDA}/: ${r.faltan.join(', ')} — npm run build:fuentes`);
            if (r.cjkDesfasada) console.error(`[build-fuentes] Las fuentes de chino y japonés no tienen los caracteres de hoy de los textos — npm run build:fuentes`);
            if (!r.faltan.length && !r.cjkDesfasada) console.log(`[build-fuentes] ${SALIDA}/ está al día (${[...r.cjk].length} caracteres chinos y japoneses).`);
            if (r.faltan.length || r.cjkDesfasada) process.exitCode = 1;
            return r;
        }
        const faltaLicencia = Object.keys(LICENCIAS).some((n) => r.faltan.includes(n));
        if (!aRehacer.length && !faltaLicencia && !r.cjkDesfasada) {
            console.log(`[build-fuentes] ${SALIDA}/ ya está al día — nada que hacer.`);
            return r;
        }
        const escritas = await escribir(aRehacer, r.cjk, { conCaracteres: r.cjkDesfasada });
        if (staged && escritas.length) execFileSync('git', ['add', '--', ...escritas], { cwd: ROOT });
        console.log(`[build-fuentes] ${SALIDA}/: ${escritas.length} fichero(s) al día de nuevo (${escritas.map((e) => path.basename(e)).join(', ')}).`);
        return { ...r, escritas };
    } catch (e) {
        console.error(`[build-fuentes] Error: ${e.message}`);
        if (!opts.hookMode) process.exitCode = 1;
        return { error: e.message };
    }
}

if (require.main === module) void main();

module.exports = { revisar, caracteresCjk, main, FUENTES, LICENCIAS, CJK, SALIDA, CARACTERES_CJK };
