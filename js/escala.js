/**
 * js/escala.js — la regla de tres de la PWA: cada pieza mide lo que mide en el móvil de referencia, por un solo número.
 *
 * El móvil de referencia es el del usuario, con la app instalada: 411 × 822. En cualquier otra pantalla todo —los botones,
 * los textos, los iconos, los márgenes, el logo, los personajes y la maqueta del vídeo— se multiplica por el mismo
 * número, u = min(ancho ÷ 411, alto ÷ 822), con el ancho y el alto de la pantalla (decisión del usuario: «una sola regla
 * de tres para toda la app»; en su móvil todo queda como está). Manda el lado que menos sitio da, así que nada se corta
 * ni se monta, y la disposición es la del móvil de referencia: lo que sobra es mapa. Sin suelos ni topes.
 *
 * Es un script clásico, no un módulo: cada documento lo carga en su <head>, antes de sus hojas de estilo, y la primera
 * vez que el navegador pinta ya tiene el número. Lo cargan todas las páginas de la app: los once documentos (el padre,
 * sus hijos 1 a 6, la selección, el mapa completo, el puzzle y el vídeo de introducción), las cuatro páginas del menú de
 * hijo1, index.html y la página «sin internet» (sin-conexion.html); no, debug-brujula.html, que no es de la app.
 *
 *   - `--vv-px`, en <html>: un píxel del móvil de referencia en esta pantalla, u px. Una medida se escribe
 *     `calc(N * var(--vv-px))`, con N lo que mide en el móvil de referencia.
 *   - `--vv-px-ventana`, en <html>: la unidad del ancho de las ventanas. Con la pantalla de pie (tan alta como ancha, o
 *     más), ancho ÷ 411 px: cada ventana ocupa la misma parte del ancho que en el móvil de referencia, también en una
 *     tableta o en un móvil con las barras del navegador a la vista, donde u la estrecharía. Tumbada (más ancha que
 *     alta: un ordenador, una tableta o el móvil en horizontal), u, y la ventana tiene la forma de la del móvil de
 *     referencia en lugar de estirarse a lo ancho (decisión del usuario, con fotos de las dos pantallas). Un ancho de
 *     ventana se escribe `calc(N * var(--vv-px-ventana))`, y nada más la usa (spec 286, ME-7).
 *   - `globalThis.escala.factor()`: u, para lo que se mide en JavaScript.
 *   - `globalThis.escala.alCambiar(fn)`: avisa a fn de cada cambio de tamaño de la pantalla o de este documento (el de
 *     su marco, en un iframe), después de poner el número, con la página colocada. Lo que tiene que enterarse de eso se
 *     entera por aquí, y no por el `resize` de la ventana (abajo, por qué).
 *
 * El ancho y el alto son los de la ventana de arriba (la del padre), también dentro de un iframe: una columna de botones
 * no ve la pantalla, y el número es uno para toda la app. Son los de la caja de su raíz (clientWidth × clientHeight), no
 * innerWidth × innerHeight: en un móvil, una página más ancha que la pantalla agranda la ventana (el navegador la aleja
 * hasta que cabe; medido en Chrome de móvil, una página 9 px más ancha que una pantalla de 411 daba una ventana de 420),
 * y la caja de la raíz sigue siendo la de la pantalla (spec 285, ER-6).
 *
 * Se recalcula cuando cambia el tamaño de la pantalla, y de eso avisa un testigo: una caja invisible que cada documento
 * pone en su raíz, del tamaño de la caja de la raíz (absoluta, en su esquina y al 100 % de ancho y de alto: su bloque
 * contenedor es esa caja), y que mira con un ResizeObserver. El navegador da el tamaño nuevo del testigo después de
 * colocar la página con él, cuando la caja de la raíz ya lo tiene, así que el número se escribe con la página colocada.
 * El testigo mide la misma caja que el número, y no la ventana fija (`position: fixed`): en un móvil no cambian siempre
 * a la vez (la ventana fija crece con una página más ancha que la pantalla, como la ventana del párrafo anterior), y un
 * testigo de la ventana fija no avisa cuando cambia solo la caja de la raíz: el número se queda con la pantalla anterior
 * (medido en Chromium de móvil, con una página de 1000 px: de 411 × 822 a 400 × 800, la ventana fija seguía en
 * 1000 × 2000 y el número, en 1, no en 0,973; spec 285, ER-9). En el móvil del usuario, con la app instalada, tras
 * cerrarla y abrirla, el padre se había quedado con el número de una pantalla unos 56 px más baja, 0,93, y sus marcos
 * tenían el de la pantalla, 1 (medido en su captura: los botones del desplegable del audio, que pinta el padre, al 93 %
 * de los de las columnas, que pintan sus marcos): el botón de arriba de cada columna salía cortado.
 * Un iframe mira además el testigo de la ventana de arriba, con un ResizeObserver de esa ventana, que lo atiende
 * cuando ella pinta: un iframe oculto no pinta ni cambia de tamaño cuando cambia la pantalla. Lo mira sin tocarlo (ningún
 * frame toca el DOM de otro, guía §10.22): lo pone el escala.js de la ventana de arriba, que corre en su <head>, antes de
 * que exista ningún iframe.
 * No el `resize` de la ventana: WebKit, con un cambio de ventana justo después de un toque, a veces lo manda antes de que
 * la raíz tenga el tamaño nuevo y a veces no lo manda, y la regla de tres se quedaba con la de la ventana anterior
 * (medido en iphone12; spec 285, ER-7, y spec 150, DE-4). ResizeObserver lo tienen todos los navegadores en que arranca
 * la app (guía §22.13).
 */
(function () {
    'use strict';

    const ANCHO = 411;
    const ALTO = 822;
    /** El id del testigo, el mismo en cada documento: así un iframe encuentra el de la ventana de arriba. */
    const TESTIGO = 'vv-escala-testigo';

    /** La ventana de arriba; si no se alcanza (otro origen), la propia, y lo dice. */
    const arriba = (() => {
        try {
            void globalThis.top.document.documentElement.clientWidth;
            return globalThis.top;
        } catch (error) {
            (globalThis.logger || console).warn('[escala] La ventana de arriba no se alcanza: la regla de tres se mide con la de este documento.', error?.message);
            return globalThis;
        }
    })();

    /** u: el menor de «ancho ÷ 411» y «alto ÷ 822» de la pantalla, la caja de la raíz de la ventana de arriba. */
    function factor() {
        const caja = arriba.document.documentElement;
        return Math.min(caja.clientWidth / ANCHO, caja.clientHeight / ALTO);
    }

    /**
     * La unidad del ancho de las ventanas, con la misma caja que u (la de la raíz de la ventana de arriba): de pie (tan
     * alta como ancha, o más), ancho ÷ 411; tumbada, u.
     */
    function factorDeVentana() {
        const caja = arriba.document.documentElement;
        return caja.clientWidth <= caja.clientHeight ? caja.clientWidth / ANCHO : factor();
    }

    /** A quién se avisa de cada cambio de tamaño (alCambiar). */
    const avisos = new Set();

    function aplicar() {
        document.documentElement.style.setProperty('--vv-px', `${factor()}px`);
        document.documentElement.style.setProperty('--vv-px-ventana', `${factorDeVentana()}px`);
        for (const aviso of avisos) {
            try {
                aviso();
            } catch (error) {
                (globalThis.logger || console).error('[escala] Ha fallado lo que se avisa al cambiar el tamaño:', error);
            }
        }
    }

    /**
     * Avisa a `fn` de cada cambio de tamaño de la pantalla o de este documento (el de su marco, en un iframe): después de
     * poner el número, con la página ya colocada.
     * @param {() => void} fn
     */
    function alCambiar(fn) {
        avisos.add(fn);
    }

    /**
     * El testigo de este documento, en su raíz (su <body>, mientras corre su <head>, todavía no existe), del tamaño de la caja
     * de la raíz: absoluto, en su esquina y al 100 %, con esa caja de bloque contenedor (la única raíz que se coloca, la de
     * hijo1, mide el 100 % de ancho y de alto, sin borde ni margen: la misma caja; spec 285, ER-10).
     */
    function ponerTestigo() {
        const testigo = document.createElement('div');
        testigo.id = TESTIGO;
        testigo.setAttribute('aria-hidden', 'true');
        testigo.style.cssText = 'position: absolute; top: 0; left: 0; width: 100%; height: 100%; visibility: hidden; pointer-events: none; contain: strict;';
        document.documentElement.appendChild(testigo);
        return testigo;
    }

    aplicar();
    globalThis.escala = Object.freeze({ ANCHO, ALTO, factor, alCambiar });

    new ResizeObserver(aplicar).observe(ponerTestigo());
    const deArriba = arriba === globalThis ? null : arriba.document.getElementById(TESTIGO);
    if (deArriba) {
        // Deja de mirarlo cuando su documento se va, y vuelve a hacerlo si vuelve de la caché del navegador.
        const observador = new arriba.ResizeObserver(aplicar);
        observador.observe(deArriba);
        globalThis.addEventListener('pagehide', () => observador.disconnect());
        globalThis.addEventListener('pageshow', () => observador.observe(deArriba));
    }
})();
