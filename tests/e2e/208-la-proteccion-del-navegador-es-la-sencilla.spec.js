/**
 * 208 — La protección del navegador es la sencilla: sin el menú del clic derecho y sin arrastrar medios
 *
 * POR QUE EXISTE
 *
 * Una protección en el navegador solo frena al curioso: quien quiera los datos los saca igual, y la protección de verdad es
 * la del servidor. Por eso `js/proteccion.js` se queda con lo que frena la copia casual y funciona en cualquier navegador —
 * el menú del clic derecho y el arrastre de imágenes, audios, vídeos y enlaces— y no lleva nada que no se pueda probar o que
 * moleste a un usuario de verdad (bloqueo de teclas, trampas contra el depurador, detectores por tamaño de ventana, borrado
 * de datos, filtros de consola). HSTS solo vale como cabecera HTTP (la manda el hosting), así que ninguna página lo declara
 * en una etiqueta `<meta>`.
 *
 *   PR-1  `js/proteccion.js` escucha solo `contextmenu` y `dragstart`; no lleva `debugger`, no toca `console` y no escucha
 *         ni teclas ni el tamaño de la ventana.
 *   PR-2  Ninguna página lleva `<meta http-equiv="Strict-Transport-Security">`.
 *   PR-3  El almacén no registra la clave de una «protección fuerte» (`vv_hard_protect`).
 *
 * Lee el código: la protección no actúa en local (vuelve antes en `localhost`), así que no se puede medir abriendo la página.
 *
 * ROJO ANTES QUE VERDE: con la protección anterior caen los tres: PR-1 (`keydown`, `resize`, `debugger` y `console.table`),
 * PR-2 (dieciséis páginas) y PR-3 (`PROTECCION_DURA`).
 */
'use strict';

const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const RAIZ = path.join(__dirname, '..', '..');
const leer = (rel) => fs.readFileSync(path.join(RAIZ, rel), 'utf8');

test.describe('PR — La protección del navegador es la sencilla', () => {
  test('PR-1. proteccion.js escucha solo el clic derecho y el arrastre', () => {
    const codigo = leer('js/proteccion.js');
    const escuchas = [...codigo.matchAll(/addEventListener\(\s*['"]([^'"]+)['"]/g)].map((m) => m[1]);
    expect(escuchas.length, 'cada addEventListener se ha leído').toBe((codigo.match(/addEventListener\(/g) || []).length);
    expect(escuchas.sort()).toEqual(['contextmenu', 'dragstart']);
    expect(/\bdebugger\b/.test(codigo), 'sin trampa del depurador').toBe(false);
    expect(/console\.\w+\s*=/.test(codigo), 'sin sustituir funciones de la consola').toBe(false);
  });

  test('PR-2. Ninguna página lleva la etiqueta de HSTS', () => {
    const paginas = execFileSync('git', ['ls-files', '*.html'], { cwd: RAIZ, encoding: 'utf8' }).split('\n').filter(Boolean);
    expect(paginas.length, 'las páginas se han leído').toBeGreaterThan(10);
    expect(paginas.filter((p) => /http-equiv=["']Strict-Transport-Security["']/i.test(leer(p)))).toEqual([]);
  });

  test('PR-3. El almacén no registra la clave de una protección fuerte', () => {
    expect(leer('js/almacenamiento.js').includes('vv_hard_protect')).toBe(false);
  });
});
