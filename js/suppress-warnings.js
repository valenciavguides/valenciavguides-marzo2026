/**
 * @fileoverview La consola, sin una línea: la del bus cuando a un marco le llega un mensaje que no atiende
 *
 * js/mensajeria.js la escribe como `debug` («[mensajeria] Sin handler para: …», con la lista de los tipos que ese marco sí
 * atiende) por cada mensaje que le llega de otro tipo. Aquí se deja fuera de la consola. En el búfer del registro
 * (js/logger.js), que es lo que enseña el panel de registros, está. Para verla también en la consola, la de todos los marcos:
 * `?debug=1` en la dirección de la app.
 *
 * Lo que escribe el propio navegador (un recurso que no llega, una fuente que no se descodifica) no pasa por `console.*` de la
 * página: desde aquí no se puede callar.
 *
 * Es un script clásico de la cabecera: corre antes que los módulos, y el registro escribe por la consola que encuentra.
 */
(function () {
    'use strict';

    const SIN_HANDLER = /\[mensajeria\] Sin handler para:/;
    const debugDeLaConsola = console.debug;

    // La dirección de la app es la de la ventana de arriba: un marco tiene la suya, sin el `?debug=1`.
    let direccion = globalThis.location.search;
    try { direccion = globalThis.top.location.search; } catch (e) { void e; /* la app, dentro de una web ajena: la de este documento */ }
    const tambienEsaLinea = /[?&]debug=1\b/i.test(direccion);
    if (!tambienEsaLinea) {
        console.debug = function (...args) {
            if (typeof args[0] === 'string' && SIN_HANDLER.test(args[0])) return;
            debugDeLaConsola.apply(console, args);
        };
    }

    // Para quien depura, a mano, desde la consola del navegador.
    globalThis.__vv_restaurarConsola = function () {
        console.debug = debugDeLaConsola;
        console.log('[suppress-warnings] Consola restaurada');
    };
})();