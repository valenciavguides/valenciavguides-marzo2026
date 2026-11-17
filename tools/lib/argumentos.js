/**
 * argumentos.js — la línea de órdenes de una herramienta de tools/ que escribe ficheros: solo lo que conoce.
 *
 * Un flag que la herramienta no conoce no se ignora: ignorado, una herramienta que escribe por defecto lo tomaría por la
 * orden de escribir (`node tools/build-sw.js --check`, con un flag que no existía, reescribía CACHE_VERSION mientras quien la
 * lanzaba creía que solo miraba). Para con un error que dice cuáles conoce, antes de hacer nada, y sale con 2.
 *
 * «Solo comprobar» se dice igual en todas: `--comprobar` (no escribe, y sale con 1 si algo no está al día).
 */
'use strict';

/**
 * Para la herramienta, sin hacer nada, si la línea de órdenes trae algo que no está en `conocidos`.
 * @param {string} herramienta - Su nombre, para el mensaje
 * @param {string[]} conocidos - Los flags que entiende
 * @returns {Set<string>} Los que trae la línea de órdenes
 */
function argumentosConocidos(herramienta, conocidos) {
    const recibidos = process.argv.slice(2);
    const desconocidos = recibidos.filter((a) => !conocidos.includes(a));
    if (desconocidos.length) {
        const admite = conocidos.length ? `Conozco: ${conocidos.join(', ')}.` : 'No admito ninguno.';
        console.error(`[${herramienta}] No conozco ${desconocidos.join(', ')}: no hago nada. ${admite}`);
        process.exit(2);
    }
    return new Set(recibidos);
}

module.exports = { argumentosConocidos };
