/**
 * nombres-en-pantalla.js — el nombre de un punto tal como se enseña, en el idioma elegido. Es el único sitio que lo compone.
 *
 * - Un elemento del recorrido (rotuloDelElemento): una parada o el inicio, «📌N: nombre»; un tramo, «📌N: inicio → 🎯M:
 *   fin». N y M son los números del mapa que lleva su id (numerosDelId, js/constants.js), como se enseñan en la pantalla
 *   (numeroEnPantalla: los de los Jardines del Real, sin su «v»): el 5 de Av1-P-5; el 6a de Av1-P-6a, una de las paradas
 *   que comparten sitio, que solo en el rótulo lleva su letra; el 8/9 de Av1-P-8y9; en un tramo, el 6 y el 7 de
 *   Av1-TR-6-7, y ninguno en el lado que no tiene número (Av3-TR-18-sn: «🎯 fin»). El banner del audio lo enseña tal cual;
 *   lo que separa una vuelta de otra cuando corre lo pone hijo3 (audio-hijo3.html).
 * - Un punto con su nombre tal cual (nombreDelPunto), para los sitios que lo ponen dentro de su propia frase o ficha: una
 *   parada, el inicio o una referencia del mapa, su nombre; un tramo, «inicio → fin». Una referencia puede no tener nombre
 *   (las huellas v13 de la Aventura4): vacío, sin aviso.
 *
 * Los nombres salen de una tabla por idioma, por aventura y por id (js/valencia/traducciones-nombres.js, que genera
 * tools/nombres-en-pantalla/generar.cjs desde los datos y las correcciones del usuario). Sin tabla para el idioma elegido,
 * o sin el punto en ella, se enseña el español y se dice en el registro: una vez por idioma, o por punto si es la tabla la
 * que no lo tiene. Un punto que no está ni en español no tiene nombre: null, y se dice.
 *
 * Solo lo carga el padre (codigo-padre.html, Script 2: _nombreDe y _rotuloDe): los hijos y el mapa completo reciben el
 * nombre ya compuesto.
 */
import { NOMBRES } from './valencia/traducciones-nombres.js';
import { numerosDelId, numeroEnPantalla } from './constants.js';
import logger from './logger.js';

const _avisados = new Set();
function _decirUnaVez(clave, nivel, texto) {
    if (_avisados.has(clave)) return;
    _avisados.add(clave);
    logger[nivel](`[nombres-en-pantalla] ${texto}`);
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
 * El rótulo de un elemento del recorrido, en el idioma elegido: «📌N: nombre» o, en un tramo, «📌N: inicio → 🎯M: fin».
 * @returns {string|null}
 */
export function rotuloDelElemento(aventura, idioma, id) {
    const n = _nombre(aventura, idioma, id);
    if (n === null) return null;
    const partes = numerosDelId(id);
    if (partes === null) {
        _decirUnaVez(`numero:${id}`, 'error', `«${id}» no es el id de un elemento del recorrido: sin número, sin rótulo`);
        return null;
    }
    // El emoji con su número (o sus números, con «/» entre ellos) y sus dos puntos; sin número, el emoji solo.
    const con = (emoji, numeros, letra = '') => (numeros.length ? `${emoji}${numeros.map(numeroEnPantalla).join('/')}${letra}:` : emoji);
    if (partes.tipo === 'tramo') {
        return Array.isArray(n) ? `${con('📌', partes.salida)} ${n[0]} → ${con('🎯', partes.llegada)} ${n[1]}` : `${con('📌', partes.salida)} ${n}`;
    }
    return `${con('📌', partes.numeros, partes.letra)} ${Array.isArray(n) ? `${n[0]} → ${n[1]}` : n}`;
}
