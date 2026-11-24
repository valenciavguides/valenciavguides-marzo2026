/**
 * nombres-en-pantalla.js — el nombre de un punto tal como se enseña, en el idioma elegido. Es el único sitio que lo compone.
 *
 * - Un elemento del recorrido (rotuloDelElemento): una parada o el inicio, «📌N: nombre»; un tramo, «📌N: inicio → 🎯:
 *   fin»; en el banner del audio, además, « 🧭» al final. N es el número del id del elemento: el 1 de Av1-P-1, el 17 de
 *   Av5-TR-17, el 0 del inicio.
 * - Un punto con su nombre tal cual (nombreDelPunto), para los sitios que lo ponen dentro de su propia frase o ficha: una
 *   parada, el inicio o una referencia del mapa, su nombre; un tramo, «inicio → fin». Una referencia puede no tener nombre
 *   (las huellas v13 de la Aventura4): vacío, sin aviso.
 *
 * Los nombres salen de una tabla por idioma, por aventura y por id (js/traducciones-nombres.js, que genera
 * tools/nombres-en-pantalla/generar.cjs desde los datos y las correcciones del usuario). Sin tabla para el idioma elegido,
 * o sin el punto en ella, se enseña el español y se dice en la consola: una vez por idioma, o por punto si es la tabla la
 * que no lo tiene. Un punto que no está ni en español no tiene nombre: null, y se dice.
 *
 * Solo lo carga el padre (codigo-padre.html, Script 2: _nombreDe y _rotuloDe): los hijos y el mapa completo reciben el
 * nombre ya compuesto.
 */
import { NOMBRES } from './traducciones-nombres.js';

const _avisados = new Set();
function _decirUnaVez(clave, nivel, texto) {
    if (_avisados.has(clave)) return;
    _avisados.add(clave);
    (globalThis.logger || console)[nivel](`[nombres-en-pantalla] ${texto}`);
}

/** El nombre de un punto en el idioma (un tramo: [inicio, fin]); sin él, el español, y se dice. null si no existe. */
function _nombre(aventura, idioma, id) {
    const tabla = NOMBRES[idioma];
    const propio = tabla?.[aventura]?.[id];
    if (propio !== undefined) return propio;
    const espanol = NOMBRES.es?.[aventura]?.[id];
    if (espanol === undefined) {
        _decirUnaVez(`sin:${aventura}:${id}`, 'error', `«${id}» no es un punto de ${aventura}: sin nombre`);
        return null;
    }
    if (!tabla) _decirUnaVez(`idioma:${idioma}`, 'warn', `No hay nombres en «${idioma}»: se enseñan en español`);
    else _decirUnaVez(`punto:${idioma}:${aventura}:${id}`, 'warn', `«${id}» (${aventura}) no tiene nombre en «${idioma}»: se enseña en español`);
    return espanol;
}

/**
 * El nombre de un punto tal cual, en el idioma elegido: el de una parada, el inicio o una referencia; el de un tramo,
 * «inicio → fin».
 * @returns {string|null}
 */
export function nombreDelPunto(aventura, idioma, id) {
    const n = _nombre(aventura, idioma, id);
    if (n === null) return null;
    return Array.isArray(n) ? `${n[0]} → ${n[1]}` : n;
}

/**
 * El rótulo de un elemento del recorrido, en el idioma elegido: «📌N: nombre» o, en un tramo, «📌N: inicio → 🎯: fin»;
 * con `banner`, « 🧭» al final.
 * @param {{ banner?: boolean }} [opciones]
 * @returns {string|null}
 */
export function rotuloDelElemento(aventura, idioma, id, { banner = false } = {}) {
    const n = _nombre(aventura, idioma, id);
    if (n === null) return null;
    const numero = /-(?:P|TR)-(\d+)$/.exec(String(id))?.[1];
    if (numero === undefined) {
        _decirUnaVez(`numero:${id}`, 'error', `«${id}» no es el id de un elemento del recorrido: sin número, sin rótulo`);
        return null;
    }
    const cuerpo = Array.isArray(n) ? `📌${numero}: ${n[0]} → 🎯: ${n[1]}` : `📌${numero}: ${n}`;
    return banner ? `${cuerpo} 🧭` : cuerpo;
}
