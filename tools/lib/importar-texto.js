/**
 * importar-texto.js — un módulo de datos de js/ a partir de su texto, como módulo `data:`.
 *
 * Así vale igual el texto del índice de git que el del disco (build-demo, con --staged), y vale donde se importe: con Node a
 * secas, un `.js` con `export` de un paquete sin "type": "module" se vuelve a leer como módulo ESM, pero el cargador de los
 * workers de Playwright lo toma por CommonJS y falla («Unexpected token 'export'»). Por eso lo usan las dos herramientas que
 * leen los datos de js/ también desde la suite: build-demo y verificar-datos (spec 240).
 *
 * Solo para módulos sin imports: un módulo `data:` no resuelve rutas relativas. Los de datos de js/ no tienen ninguno.
 */
'use strict';

/** El módulo ESM de un texto (sin la marca BOM del principio, si la lleva). */
function importarTexto(texto) {
    const limpio = texto.replace(/^﻿/, '');
    return import('data:text/javascript;base64,' + Buffer.from(limpio, 'utf8').toString('base64'));
}

module.exports = { importarTexto };
