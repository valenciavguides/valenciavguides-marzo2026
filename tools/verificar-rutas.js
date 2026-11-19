#!/usr/bin/env node
'use strict';
/**
 * verificar-rutas.js — cada fichero que pide la aplicación está en git con su grafía exacta.
 *
 * POR QUÉ EXISTE
 *
 * GitHub Pages sirve cada fichero con el nombre que tiene en git, y distingue mayúsculas. El disco de Windows no las
 * distingue, ni el servidor local (js/server.js) que usan los specs: una ruta con otra grafía se ve en local y, publicada,
 * da 404 —una foto rota, un audio mudo, un frame que no arranca— que solo ve el usuario. Y el disco y el índice de git
 * pueden tener grafías distintas (un cambio solo de mayúsculas que git no registró). Por eso aquí se compara con los nombres
 * del índice de git (`git ls-files`: lo que entra en el commit y, con el push, lo que se publica), nunca con el disco.
 * Es el único sitio que comprueba que un fichero pedido existe: `verificar-datos` mira la forma de los datos, no esto.
 *
 * QUÉ COMPRUEBA
 *
 *   1. Las rutas escritas tal cual: cada cadena que es una ruta a una carpeta de medios, de la demo, de los párrafos o de
 *      estilos (imagenes/, publico/, audios-aventuras/, videos-aventuras/, audios-efectos/, js/parrafos-textos/, css/) con
 *      extensión de fichero. En el JavaScript de las páginas y de js/ (los módulos de datos también: las fotos, los audios y
 *      los vídeos de cada punto), con acorn, así que un comentario no cuenta; en los atributos y el CSS de las páginas, en
 *      css/, en manifest.json y en los JSON de publico/ y de js/parrafos-textos/. Dentro de un trozo de HTML montado en el
 *      código, sus `src`, `href`, `poster` y `url()`. Una constante de texto del mismo fichero se sustituye por su valor
 *      (`RUTA + '<nombre>.png'` en el aviso con imagen del padre, `${VI}<nombre>.png` en el vídeo de introducción).
 *   2. Las rutas que el código monta con una variable (plantilla o suma): cada sitio tiene aquí su tabla (MONTADAS), leída
 *      del propio código (las carpetas de idioma, los nombres de cada tabla de imágenes, los {{IMG:…}} de los textos…).
 *      Un sitio sin tabla sale en rojo, y una tabla cuyo sitio ya no existe también: ninguna ruta montada queda sin
 *      comprobar en silencio.
 *   3. Los ficheros que carga cada página: sus `<script src>` y, de módulo en módulo, lo que importan (cierreDeFrame de
 *      tools/lib/analisis-js.js).
 *   4. Las entradas de la precarga del service worker (APP_SHELL de sw.js).
 *
 * Lo que NO ve: una ruta que se monta en otra carpeta sin una extensión escrita; una que llega de fuera (el backend); las
 * que piden los specs; las páginas y módulos que todavía no están en git (no se leen).
 *
 * Uso:
 *   npm run verificar-rutas               informe; sale con 1 si algo está mal
 *   npm run verificar-rutas -- --quiet    solo lo que está mal
 *
 * `revisar({ commit })` hace lo mismo contra un commit (sus ficheros y sus nombres, con `git show` y `git ls-tree`): es el
 * control de que el instrumento detecta lo que dice (contra el commit publicado con fotos de otra grafía, las encuentra).
 * Lo usa el spec 209.
 */

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const L = require('./lib/analisis-js.js');

const RAIZ = L.RAIZ;
const CARPETAS = ['imagenes/', 'publico/', 'audios-aventuras/', 'videos-aventuras/', 'audios-efectos/', 'js/parrafos-textos/', 'css/'];
const EXTENSION = /\.(?:jpe?g|png|webp|gif|svg|ico|mp3|m4a|ogg|wav|mp4|webm|json|css|woff2?|ttf)$/i;
const VARIABLE = '${…}';

// ─────────────────────────────────────────────────────────── lectura (del disco o de un commit)
function fuenteDeDatos(commit) {
    // core.quotePath=false: sin él, git escapa los caracteres no ASCII («imagenes-aplicaci\303\263n») y nada casaría.
    const git = (...a) => execFileSync('git', ['-c', 'core.quotePath=false', ...a], { cwd: RAIZ, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
    const nombres = (commit ? git('ls-tree', '-r', '-z', '--name-only', commit) : git('ls-files', '-z')).split('\0').filter(Boolean);
    const cache = new Map();
    const leer = (rel) => {
        if (!cache.has(rel)) {
            let t = commit ? git('show', `${commit}:${rel}`) : fs.readFileSync(path.join(RAIZ, rel), 'utf8');
            if (t.charCodeAt(0) === 0xFEFF) t = t.slice(1);
            cache.set(rel, t.replace(/\r\n/g, '\n'));
        }
        return cache.get(rel);
    };
    return { nombres, leer };
}

// ─────────────────────────────────────────────────────────── utilidades de AST
const parsearBloques = (rel, src) => {
    const out = [];
    for (const b of L.bloques(rel, src)) {
        const p = L.parsear(b.code);
        out.push(p ? { ast: p.ast, lineaBase: b.lineaBase } : { ast: null, lineaBase: b.lineaBase });
    }
    return out;
};
const cadena = (n) => {
    if (n && n.type === 'Literal' && typeof n.value === 'string') return n.value;
    if (n && n.type === 'TemplateLiteral' && n.expressions.length === 0) return n.quasis[0].value.cooked;
    return null;
};
const nombreDeClave = (k) => (k.type === 'Identifier' ? k.name : (k.type === 'Literal' ? String(k.value) : null));

/** Las constantes de texto de un fichero (`const X = '…'`); un nombre con dos valores distintos no cuenta. */
function constantesDeTexto(arboles) {
    const valores = new Map();
    for (const { ast } of arboles) {
        if (!ast) continue;
        L.recorrer(ast, (n) => {
            if (n.type !== 'VariableDeclarator' || n.id.type !== 'Identifier') return;
            const v = cadena(n.init);
            if (v === null) return;
            if (!valores.has(n.id.name)) valores.set(n.id.name, new Set());
            valores.get(n.id.name).add(v);
        });
    }
    return new Map([...valores].filter(([, s]) => s.size === 1).map(([k, s]) => [k, [...s][0]]));
}

/** El texto fijo de una expresión: las constantes de texto sustituidas y cada parte variable como ${…}. */
function textoFijo(n, constantes) {
    const c = cadena(n);
    if (c !== null) return c;
    if (n.type === 'Identifier' && constantes.has(n.name)) return constantes.get(n.name);
    if (n.type === 'TemplateLiteral') {
        let t = '';
        n.quasis.forEach((q, i) => { t += q.value.cooked; if (i < n.expressions.length) t += textoFijo(n.expressions[i], constantes); });
        return t;
    }
    if (n.type === 'BinaryExpression' && n.operator === '+') return textoFijo(n.left, constantes) + textoFijo(n.right, constantes);
    return VARIABLE;
}

// ─────────────────────────────────────────────────────────── qué es una ruta
/** La ruta del repo a la que apunta `valor` escrito en `rel`, o null si no es una ruta de las que se miran. */
function resolver(rel, valor) {
    let v = valor.trim().split(/[?#]/)[0];
    if (!v || /^[a-z][a-z0-9+.-]*:/i.test(v) || v.startsWith('//')) return null;
    let r;
    if (v.startsWith('/')) r = v.slice(1);
    else if (rel.startsWith('css/')) r = path.posix.join(path.posix.dirname(rel), v);
    else if (rel.startsWith('js/') && v.startsWith('./parrafos-textos/')) r = path.posix.join('js', v);
    else r = v;
    r = path.posix.normalize(r).replace(/^\.\//, '');
    if (!CARPETAS.some((c) => r.startsWith(c))) return null;
    if (!EXTENSION.test(r.replace(/\$\{…\}$/, '.x'))) {
        // con una variable al final («imagenes/imagenes-aplicación/${…}»), la extensión la pone la variable: es ruta montada
        if (!r.endsWith(VARIABLE)) return null;
    }
    return r;
}

/** Las rutas que lleva un texto: él entero, si es una ruta, o los `src`, `href`, `poster` y `url()` de un trozo de HTML o CSS. */
function rutasDeTexto(rel, texto) {
    const entera = resolver(rel, texto);
    if (entera) return [entera];
    const out = [];
    const re = /\b(?:src|href|poster)\s*=\s*(["'])([^"']*)\1|url\(\s*(["']?)([^"')]*)\3\s*\)/gi;
    for (const m of texto.matchAll(re)) {
        const r = resolver(rel, m[2] !== undefined ? m[2] : m[4]);
        if (r) out.push(r);
    }
    return out;
}

// ─────────────────────────────────────────────────────────── las tablas de las rutas montadas
/** Los valores de texto de un objeto literal `const nombre = { … }` (en cualquier ámbito del fichero). */
function valoresDeObjeto(arboles, nombre) {
    const out = [];
    let visto = false;
    for (const { ast } of arboles) {
        if (!ast) continue;
        L.recorrer(ast, (n) => {
            if (n.type !== 'VariableDeclarator' || n.id.type !== 'Identifier' || n.id.name !== nombre || !n.init || n.init.type !== 'ObjectExpression') return;
            visto = true;
            for (const p of n.init.properties) { const v = p.type === 'Property' ? cadena(p.value) : null; if (v !== null) out.push(v); }
        });
    }
    if (!visto) throw new Error(`no encuentro el objeto ${nombre}`);
    return out;
}
/** La propiedad `prop` de cada objeto de una lista literal `const nombre = [ {…}, … ]`. */
function propiedadDeLista(arboles, nombre, prop) {
    const out = [];
    let visto = false;
    for (const { ast } of arboles) {
        if (!ast) continue;
        L.recorrer(ast, (n) => {
            if (n.type !== 'VariableDeclarator' || n.id.type !== 'Identifier' || n.id.name !== nombre || !n.init || n.init.type !== 'ArrayExpression') return;
            visto = true;
            for (const e of n.init.elements) {
                if (!e || e.type !== 'ObjectExpression') continue;
                for (const p of e.properties) if (p.type === 'Property' && nombreDeClave(p.key) === prop) { const v = cadena(p.value); if (v !== null) out.push(v); }
            }
        });
    }
    if (!visto) throw new Error(`no encuentro la lista ${nombre}`);
    return out;
}
/** Los textos de la lista literal de `for (const variable of [ … ])`. */
function listaDelFor(arboles, variable) {
    const out = [];
    for (const { ast } of arboles) {
        if (!ast) continue;
        L.recorrer(ast, (n) => {
            if (n.type !== 'ForOfStatement' || n.right.type !== 'ArrayExpression') return;
            const d = n.left.type === 'VariableDeclaration' ? n.left.declarations[0].id : n.left;
            if (d.type === 'Identifier' && d.name === variable) for (const e of n.right.elements) { const v = cadena(e); if (v !== null) out.push(v); }
        });
    }
    if (!out.length) throw new Error(`no encuentro el for de ${variable}`);
    return out;
}
/** El primer argumento de texto de cada llamada a `funcion`. */
function argumentosDe(arboles, funcion) {
    const out = [];
    for (const { ast } of arboles) {
        if (!ast) continue;
        L.recorrer(ast, (n) => {
            if (n.type === 'CallExpression' && n.callee.type === 'Identifier' && n.callee.name === funcion) { const v = cadena(n.arguments[0]); if (v !== null) out.push(v); }
        });
    }
    if (!out.length) throw new Error(`no encuentro llamadas a ${funcion}`);
    return out;
}
/** Los nombres de cada `imagenes_idioma: [ … ]` de un módulo de datos. */
function imagenesIdioma(arboles) {
    const out = new Set();
    for (const { ast } of arboles) {
        if (!ast) continue;
        L.recorrer(ast, (n) => {
            if (n.type === 'Property' && nombreDeClave(n.key) === 'imagenes_idioma' && n.value.type === 'ArrayExpression') {
                for (const e of n.value.elements) { const v = cadena(e); if (v !== null) out.add(v); }
            }
        });
    }
    return [...out];
}

/**
 * Cada sitio que monta una ruta con una variable, por su fichero y su texto fijo (lo que sale en «sin tabla»), con la función
 * que da todas las rutas que puede montar, leídas del código. `t(rel)` da los árboles de un fichero; `carpetas` son las de
 * idioma (LANG_ARCHIVO_PARRAFOS); `img` son los nombres de los {{IMG:…}} de todos los textos.
 */
const MONTADAS = [
    { fichero: 'En-busca-del-tesoro.html', plantilla: 'publico/textos/${…}/${…}.json',
        rutas: ({ t, carpetas }) => {
            const nombres = new Set([...listaDelFor(t('En-busca-del-tesoro.html'), 'nombre'), ...argumentosDe(t('En-busca-del-tesoro.html'), '_textoPublico')]);
            return carpetas.flatMap((c) => [...nombres].map((n) => `publico/textos/${c}/${n}.json`));
        } },
    { fichero: 'En-busca-del-tesoro.html', plantilla: 'publico/retos/${…}/retos.json', rutas: ({ carpetas }) => carpetas.map((c) => `publico/retos/${c}/retos.json`) },
    { fichero: 'En-busca-del-tesoro.html', plantilla: 'publico/audios/${…}/audios.json', rutas: ({ carpetas }) => carpetas.map((c) => `publico/audios/${c}/audios.json`) },
    { fichero: 'En-busca-del-tesoro.html', plantilla: 'publico/textos/${…}/parrafos.json', rutas: ({ carpetas }) => carpetas.map((c) => `publico/textos/${c}/parrafos.json`) },
    { fichero: 'En-busca-del-tesoro.html', plantilla: 'imagenes/imagenes-aplicación/${…}',
        // la imagen «En busca del tesoro» de P5 (EN_BUSCA_IMAGENES) y la bandera de la confirmación de P3 (banderasIdiomas)
        rutas: ({ t }) => [...valoresDeObjeto(t('En-busca-del-tesoro.html'), 'EN_BUSCA_IMAGENES'), ...valoresDeObjeto(t('En-busca-del-tesoro.html'), 'banderasIdiomas')]
            .map((n) => `imagenes/imagenes-aplicación/${n}`) },
    { fichero: 'En-busca-del-tesoro.html', plantilla: 'publico/imagenes/mapas-vintage/${…}',
        rutas: ({ t }) => valoresDeObjeto(t('js/mapa-vintage-aventuras.js'), 'MAPAS_VINTAGE').map((r) => `publico/imagenes/mapas-vintage/${r.split('/').pop()}`) },
    { fichero: 'codigo-padre.html', plantilla: 'imagenes/imagenes-aplicación/${…}',
        // los modos de la brújula (_MODOS_BRUJULA), los iconos del cartel (_ICONOS_DE_ACCION) y la imagen «En busca del
        // tesoro» del listado de paradas (_EN_BUSCA_IMG_POR_IDIOMA)
        rutas: ({ t }) => [...propiedadDeLista(t('codigo-padre.html'), '_MODOS_BRUJULA', 'imagen'), ...valoresDeObjeto(t('codigo-padre.html'), '_ICONOS_DE_ACCION'),
            ...valoresDeObjeto(t('codigo-padre.html'), '_EN_BUSCA_IMG_POR_IDIOMA')].map((n) => `imagenes/imagenes-aplicación/${n}`) },
    { fichero: 'codigo-padre.html', plantilla: 'imagenes/imagenes-idiomas/${…}/${…}.jpg',
        rutas: ({ t, carpetas }) => carpetas.flatMap((c) => imagenesIdioma(t('js/coordenadas-aventuras.js')).map((n) => `imagenes/imagenes-idiomas/${c}/${n}.jpg`)) },
    { fichero: 'video-intro.html', plantilla: 'publico/textos/${…}/jaime.json', rutas: ({ carpetas }) => carpetas.map((c) => `publico/textos/${c}/jaime.json`) },
    { fichero: 'js/data-loader.js', plantilla: 'js/parrafos-textos/parrafos-texto-${…}.json', rutas: ({ carpetas }) => carpetas.map((c) => `js/parrafos-textos/parrafos-texto-${c}.json`) },
    { fichero: 'js/utils.js', plantilla: 'imagenes/imagenes-aplicación/${…}.png', rutas: ({ img }) => img.map((n) => `imagenes/imagenes-aplicación/${n}.png`) },
];

// ─────────────────────────────────────────────────────────── la revisión
function revisar({ commit = null } = {}) {
    const { nombres, leer } = fuenteDeDatos(commit);
    const exactos = new Set(nombres);
    const porMinusculas = new Map(nombres.map((f) => [f.toLowerCase(), f]));
    const arbolesCache = new Map();
    const t = (rel) => { if (!arbolesCache.has(rel)) arbolesCache.set(rel, parsearBloques(rel, leer(rel))); return arbolesCache.get(rel); };

    const esPagina = (f) => /^[^/]+\.html$/.test(f);
    const esModulo = (f) => /^js\/[^/]+\.js$/.test(f) && f !== 'js/server.js';
    const esJson = (f) => f === 'manifest.json' || /^publico\/.+\.json$/.test(f) || /^js\/parrafos-textos\/.+\.json$/.test(f);
    const esCss = (f) => /^css\/.+\.css$/.test(f);
    const fuentes = nombres.filter((f) => esPagina(f) || esModulo(f) || esJson(f) || esCss(f) || f === 'sw.js');

    const citas = new Map();          // ruta → Set de «fichero:línea»
    const montadas = new Map();       // «fichero|plantilla» → Set de líneas
    const img = new Set();            // los {{IMG:…}} de los textos
    const sinParsear = [];
    const anotar = (ruta, donde) => { if (!citas.has(ruta)) citas.set(ruta, new Set()); citas.get(ruta).add(donde); };
    const IMG = /\{\{IMG:([^}]+)\}\}/g;
    const delTexto = (rel, linea, texto) => {
        for (const m of texto.matchAll(IMG)) img.add(m[1]);
        for (const r of rutasDeTexto(rel, texto)) {
            if (r.includes(VARIABLE)) {
                const k = `${rel}|${r}`;
                if (!montadas.has(k)) montadas.set(k, new Set());
                montadas.get(k).add(linea);
            } else anotar(r, `${rel}:${linea}`);
        }
    };

    for (const rel of fuentes) {
        const src = leer(rel);
        if (esJson(rel)) {
            let datos;
            try { datos = JSON.parse(src); } catch { sinParsear.push(`${rel}: JSON que no se lee`); continue; }
            (function recorrer(x) {
                if (typeof x === 'string') delTexto(rel, '-', x);
                else if (x && typeof x === 'object') for (const v of Object.values(x)) recorrer(v);
            })(datos);
            continue;
        }
        if (esCss(rel) || esPagina(rel)) {
            // lo que no es JavaScript: los atributos y el CSS de la página, o la hoja entera; sin los comentarios
            let fuera = src.replace(/<!--[\s\S]*?-->/g, L.blanquear).replace(/\/\*[\s\S]*?\*\//g, L.blanquear);
            if (esPagina(rel)) fuera = fuera.replace(/(<script\b[^>]*>)([\s\S]*?)(<\/script>)/gi, (_, a, c, e) => a + L.blanquear(c) + e);
            const lineas = fuera.split('\n');
            lineas.forEach((l, i) => { for (const r of rutasDeTexto(rel, l).filter((x) => !x.includes(VARIABLE))) anotar(r, `${rel}:${i + 1}`); });
            // un <script src> no es ruta de medios: lo mira la parte 3
            if (esCss(rel)) continue;
        }
        const arboles = t(rel);
        const constantes = constantesDeTexto(arboles);
        for (const { ast, lineaBase } of arboles) {
            if (!ast) { sinParsear.push(`${rel}: bloque en la línea ${lineaBase + 1}`); continue; }
            L.recorrer(ast, (n, padres) => {
                const padre = padres[padres.length - 1];
                const enCadena = padre && ((padre.type === 'BinaryExpression' && padre.operator === '+') || padre.type === 'TemplateLiteral');
                const esCadena = cadena(n) !== null && !(n.type === 'Literal' && padre && padre.type === 'Property' && padre.key === n);
                const esPlantilla = n.type === 'TemplateLiteral' && n.expressions.length > 0 && !(padre && padre.type === 'TaggedTemplateExpression');
                const esSuma = n.type === 'BinaryExpression' && n.operator === '+';
                if (!(esCadena || esPlantilla || esSuma) || enCadena) return; // solo la expresión entera, no sus trozos
                delTexto(rel, n.loc.start.line + lineaBase, textoFijo(n, constantes));
            });
        }
    }

    // 2. las montadas, con sus tablas
    let carpetas;
    try { carpetas = valoresDeObjeto(t('js/data-loader.js'), 'LANG_ARCHIVO_PARRAFOS'); } catch (e) { carpetas = []; sinParsear.push(`js/data-loader.js: ${e.message}`); }
    const sinTabla = [];
    const tablasSinSitio = [];
    const conTabla = new Set();
    for (const m of MONTADAS) {
        const k = `${m.fichero}|${m.plantilla}`;
        if (!montadas.has(k)) { tablasSinSitio.push(`${m.fichero}: «${m.plantilla}» tiene tabla y el código ya no la monta`); continue; }
        conTabla.add(k);
        let rutas;
        try { rutas = m.rutas({ t, carpetas, img: [...img] }); } catch (e) { tablasSinSitio.push(`${m.fichero}: «${m.plantilla}»: ${e.message}`); continue; }
        const lineas = [...montadas.get(k)].join(', ');
        for (const r of rutas) anotar(r, `${m.fichero}:${lineas} (montada)`);
    }
    for (const [k, lineas] of montadas) {
        if (conTabla.has(k)) continue;
        const [rel, plantilla] = k.split('|');
        sinTabla.push(`${rel}:${[...lineas].join(', ')}: monta «${plantilla}» y no tiene tabla en tools/verificar-rutas.js (MONTADAS)`);
    }

    // 3. lo que carga cada página (solo contra el disco: cierreDeFrame lee los ficheros del árbol de trabajo)
    let cargados = 0;
    const residuoCierres = [];
    if (!commit) {
        for (const pagina of nombres.filter(esPagina)) {
            const { ficheros, residuo } = L.cierreDeFrame(pagina);
            residuoCierres.push(...residuo);
            for (const f of ficheros) if (f !== pagina) { anotar(f, `${pagina} (lo carga)`); cargados++; }
        }
    }

    // 4. la precarga del service worker
    let precarga = 0;
    for (const { ast } of t('sw.js')) {
        if (!ast) continue;
        L.recorrer(ast, (n) => {
            if (n.type !== 'VariableDeclarator' || n.id.type !== 'Identifier' || n.id.name !== 'APP_SHELL' || !n.init || n.init.type !== 'ArrayExpression') return;
            for (const e of n.init.elements) {
                const v = cadena(e);
                if (v === null) continue;
                const r = path.posix.normalize(v.split(/[?#]/)[0].replace(/^\.?\//, ''));
                if (r && r !== '.' && !/^[a-z][a-z0-9+.-]*:/i.test(v)) { anotar(r, `sw.js:${e.loc.start.line} (APP_SHELL)`); precarga++; }
            }
        });
    }

    const otraGrafia = [];
    const faltan = [];
    for (const [ruta, donde] of [...citas].sort(([a], [b]) => a.localeCompare(b))) {
        if (exactos.has(ruta)) continue;
        const real = porMinusculas.get(ruta.toLowerCase());
        const sitios = [...donde].slice(0, 3).join('; ') + (donde.size > 3 ? `; y ${donde.size - 3} más` : '');
        if (real) otraGrafia.push(`${ruta}  →  en git: ${real}   (${sitios})`);
        else faltan.push(`${ruta}   (${sitios})`);
    }
    return { commit, fuentes: fuentes.length, rutas: citas.size, citadas: [...citas.keys()], montadas: montadas.size, conTabla: conTabla.size, cargados,
        precarga, img: img.size, otraGrafia, faltan, sinTabla, tablasSinSitio, sinParsear, residuoCierres: [...new Set(residuoCierres)] };
}

function main() {
    const flags = require('./lib/argumentos.js').argumentosConocidos('verificar-rutas', ['--quiet']);
    const quiet = flags.has('--quiet');
    const r = revisar();
    const grupos = [
        ['Con otra grafía en git (en Pages, 404)', r.otraGrafia],
        ['Que no están en git', r.faltan],
        ['Rutas montadas sin tabla', r.sinTabla],
        ['Tablas que no casan con su sitio', r.tablasSinSitio],
        ['Sin leer', r.sinParsear],
    ];
    const mal = grupos.reduce((s, [, l]) => s + l.length, 0);
    if (!quiet || mal) {
        for (const [titulo, lista] of grupos) {
            if (!lista.length) { if (!quiet) console.log(`  ✅ ${titulo}: 0`); continue; }
            console.log(`  ❌ ${titulo}: ${lista.length}`);
            for (const x of lista) console.log(`      ${x}`);
        }
    }
    if (!quiet) {
        console.log(`\n[rutas] ${r.fuentes} ficheros leídos; ${r.rutas} rutas distintas, de ellas ${r.cargados} cargas de módulos y ${r.precarga} entradas de la precarga;`
            + ` ${r.montadas} sitios que montan una ruta (${r.conTabla} con su tabla); ${r.img} imágenes {{IMG:…}}.`);
        if (r.residuoCierres.length) console.log(`[rutas] imports que no se siguen (residuo): ${r.residuoCierres.join('; ')}`);
    }
    if (mal) { console.error(`\n[rutas] ${mal} ruta(s) mal.`); process.exit(1); }
    if (!quiet) console.log('[rutas] ✅ Cada fichero que pide la aplicación está en git con su grafía exacta.');
}

if (require.main === module) main();

module.exports = { revisar, MONTADAS };
