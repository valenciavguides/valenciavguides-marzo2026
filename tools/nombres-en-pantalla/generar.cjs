/**
 * generar.cjs — la tabla de los nombres en pantalla, por idioma (js/traducciones-nombres.js).
 *
 *   node tools/nombres-en-pantalla/generar.cjs              escribe js/traducciones-nombres.js
 *   node tools/nombres-en-pantalla/generar.cjs --comprobar  no escribe: sale con 1 si no está al día
 *
 * Un flag que no conoce lo para con error, sin hacer nada (tools/lib/argumentos.js).
 *
 * De dónde sale cada nombre:
 * - El español: el `nombre` de cada entrada de js/coordenadas-aventuras.js (paradas, inicio, referencias y tramos, que se
 *   parten por «→» en su inicio y su fin; un tramo sin flecha tiene el mismo nombre de inicio y de fin), con las
 *   correcciones de datos/correcciones-espanol.tsv (el nombre de los datos → el que se enseña).
 * - Cada idioma traducido: datos/<idioma>.tsv (el nombre de los datos → el de ese idioma), con el código de idioma de la
 *   app en el nombre del fichero (en.tsv…). Un idioma sin fichero no tiene tabla: el compositor enseña el español y lo
 *   dice (js/nombres-en-pantalla.js).
 *
 * La tabla: NOMBRES[idioma][aventura][id] = 'nombre' o, en un tramo, ['inicio', 'fin']. Por aventura, porque los ids de
 * las referencias del mapa (REF-1…) se repiten en cada una.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { argumentosConocidos } = require('../lib/argumentos.js');

const args = argumentosConocidos('nombres-en-pantalla', ['--comprobar']);
const REPO = path.join(__dirname, '..', '..');
const DATOS = path.join(__dirname, 'datos');
const SALIDA = path.join(REPO, 'js', 'traducciones-nombres.js');

/** Un TSV de dos columnas (dato → nombre), sin las líneas de comentario. */
function leerTsv(fichero) {
    const m = new Map();
    for (const l of fs.readFileSync(fichero, 'utf8').split(/\r?\n/)) {
        if (!l.trim() || l.startsWith('#')) continue;
        const [dato, nombre] = l.split('\t');
        if (!dato || !nombre || !nombre.trim()) throw new Error(`${path.basename(fichero)}: fila sin las dos columnas: ${l}`);
        if (m.has(dato)) throw new Error(`${path.basename(fichero)}: «${dato}» dos veces`);
        m.set(dato, nombre.trim());
    }
    return m;
}

async function main() {
    const { DATOS_AVENTURAS: C } = await import(pathToFileURL(path.join(REPO, 'js', 'coordenadas-aventuras.js')).href);
    const correcciones = leerTsv(path.join(DATOS, 'correcciones-espanol.tsv'));
    const idiomas = fs.readdirSync(DATOS).filter((f) => /^[a-z]{2}\.tsv$/.test(f)).map((f) => f.slice(0, 2)).sort();
    const traducciones = Object.fromEntries(idiomas.map((i) => [i, leerTsv(path.join(DATOS, `${i}.tsv`))]));

    const usados = new Set();
    const fallos = [];
    const tabla = { es: {} };
    for (const i of idiomas) tabla[i] = {};
    for (const av of Object.keys(C)) {
        for (const i of Object.keys(tabla)) tabla[i][av] = {};
        for (const e of C[av]['coordenadas-hijo2.html'].coordenadas) {
            if (!['parada', 'inicio', 'referencia', 'tramo'].includes(e.tipo)) continue;
            const datos = e.tipo === 'tramo'
                ? (() => { const p = String(e.nombre || '').split('→').map((s) => s.trim()); return [p[0], p.length > 1 ? p[1] : p[0]]; })()
                : [String(e.nombre || '').trim()];
            // Una referencia puede no tener nombre (las huellas v13 de la Aventura4): el mapa no le enseña ninguno, en ningún
            // idioma. Un elemento del recorrido, en cambio, siempre lo tiene.
            if (e.tipo === 'referencia' && !datos[0]) { for (const i of Object.keys(tabla)) tabla[i][av][e.id] = ''; continue; }
            if (datos.some((d) => !d)) { fallos.push(`${av} ${e.id}: sin nombre en los datos`); continue; }
            datos.forEach((d) => usados.add(d));
            const es = datos.map((d) => correcciones.get(d) || d);
            tabla.es[av][e.id] = e.tipo === 'tramo' ? es : es[0];
            for (const i of idiomas) {
                const t = datos.map((d) => traducciones[i].get(d));
                const falta = datos.filter((d, k) => !t[k]);
                if (falta.length) { fallos.push(`${i}: sin traducción de «${falta.join('», «')}» (${av} ${e.id})`); continue; }
                tabla[i][av][e.id] = e.tipo === 'tramo' ? t : t[0];
            }
        }
    }
    for (const d of correcciones.keys()) if (!usados.has(d)) fallos.push(`correcciones-espanol.tsv: «${d}» no es el nombre de ninguna entrada`);
    if (fallos.length) {
        console.error(`[nombres-en-pantalla] ❌ ${fallos.length} fallo(s):\n  ${fallos.join('\n  ')}`);
        process.exit(1);
    }

    const texto = [
        '// Generado por tools/nombres-en-pantalla/generar.cjs: no se edita a mano.',
        '// Los nombres en pantalla de cada idioma: NOMBRES[idioma][aventura][id] = nombre, o [inicio, fin] en un tramo. Los compone',
        '// js/nombres-en-pantalla.js, el único que los lee.',
        `export const NOMBRES = ${JSON.stringify(tabla, null, 2)};`,
        '',
    ].join('\n');
    // El fin de línea no cuenta (git puede sacar el fichero con CRLF), y al escribir se conserva el que tenga.
    const actual = fs.existsSync(SALIDA) ? fs.readFileSync(SALIDA, 'utf8') : null;
    const sinCr = (s) => s.replace(/\r\n/g, '\n');
    const alDia = actual !== null && sinCr(actual) === texto;
    const cuantos = Object.values(tabla.es).reduce((n, av) => n + Object.keys(av).length, 0);
    if (args.has('--comprobar')) {
        if (!alDia) { console.error('[nombres-en-pantalla] ❌ js/traducciones-nombres.js no está al día: node tools/nombres-en-pantalla/generar.cjs'); process.exit(1); }
        console.log(`[nombres-en-pantalla] ✅ al día: ${cuantos} puntos; idiomas con tabla: es${idiomas.length ? ', ' + idiomas.join(', ') : ''}.`);
        return;
    }
    if (alDia) { console.log('[nombres-en-pantalla] js/traducciones-nombres.js ya está al día — nada que hacer.'); return; }
    fs.writeFileSync(SALIDA, actual?.includes('\r\n') ? texto.replace(/\n/g, '\r\n') : texto, 'utf8');
    console.log(`[nombres-en-pantalla] js/traducciones-nombres.js: ${cuantos} puntos; idiomas con tabla: es${idiomas.length ? ', ' + idiomas.join(', ') : ''}; ${correcciones.size} correcciones del español.`);
}

main().catch((e) => { console.error(`[nombres-en-pantalla] ${e.message}`); process.exit(1); });
