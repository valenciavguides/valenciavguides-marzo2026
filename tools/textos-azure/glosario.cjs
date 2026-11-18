/**
 * glosario.cjs — lee docs/fonetica.md: las entradas de sus tablas ({ formas, idioma, afis }) para tools/textos-azure.
 *
 * Una fila es «| Palabra | Idioma | /AFI/ | Nota |». Una celda de Palabra puede traer varias formas separadas por « / »
 * («El Morró / El Morro») y la de AFI varios AFI separados por « · »; lo que va entre paréntesis en la forma es una aclaración
 * y no cuenta. El apóstrofo tipográfico (’) se lee como el recto ('), que es el que escriben las traducciones.
 * Las filas de tabla que el patrón no lee se devuelven aparte, para que no se pierdan sin aviso.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const apos = (s) => s.replace(/[’']/g, "'");

function leerGlosario(repo) {
    const lineas = fs.readFileSync(path.join(repo, 'docs', 'fonetica.md'), 'utf8').split(/\r?\n/);
    const entradas = [];
    const filasNoLeidas = [];
    for (const l of lineas) {
        const m = l.match(/^\| ([^|]+) \| ([^|]+) \| (\/[^|]*\/) \|\s*([^|]*?)\s*\|$/);
        if (!m) {
            if (l.startsWith('|') && !l.startsWith('| Palabra |') && !l.startsWith('|---')) filasNoLeidas.push(l);
            continue;
        }
        const formas = m[1].split(' / ').map((f) => apos(f.replace(/\s*\(.*?\)\s*/g, ' ').trim())).filter(Boolean);
        const afis = m[3].split(' · ').map((a) => a.trim().replace(/^\/|\/$/g, ''));
        entradas.push({ formas, idioma: m[2].trim(), afis });
    }
    return { entradas, filasNoLeidas };
}

module.exports = { leerGlosario, apos };
