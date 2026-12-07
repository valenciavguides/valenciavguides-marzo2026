/**
 * Un toque con sus dedos, igual en los cuatro navegadores del arnés. Los controladores de la aplicación leen del evento su
 * tipo y sus `touches` (cuántos dedos, y el `clientX`/`clientY` o el `screenX`/`screenY` de cada uno), así que el toque es
 * un `Event` con ese tipo y esos `touches`. El WebKit del arnés no deja construir un `Touch` («Illegal constructor») y sin
 * él no hay `TouchEvent` con dedos; Playwright no tiene dos dedos, y su rueda no existe en el iPhone emulado.
 *
 * Lo usan los specs que miden gestos de dos dedos: 226 (la página que no se acerca), 261 (el pellizco del texto) y 270
 * (la lupa de los botones).
 */
'use strict';

/**
 * Lanza un toque en el documento del marco `f` (o en un elemento suyo, por su selector), que sube por el documento como
 * uno de verdad.
 * @param {import('@playwright/test').Frame|import('@playwright/test').Page} f
 * @param {string} tipo  touchstart, touchmove, touchend o touchcancel
 * @param {Array<{clientX?: number, clientY?: number, screenX?: number, screenY?: number}>} dedos  los que siguen en la pantalla
 * @param {string|null} [selector]  el elemento que recibe el toque; sin él, el documento
 * @returns {Promise<boolean>} si el toque quedó sin su acción por defecto
 */
const tocar = (f, tipo, dedos, selector = null) => f.evaluate(({ tipo, dedos, selector }) => {
  const ev = new Event(tipo, { bubbles: true, cancelable: true });
  Object.defineProperty(ev, 'touches', { value: dedos.map((d, i) => ({ identifier: i, ...d })) });
  (selector ? document.querySelector(selector) : document).dispatchEvent(ev);
  return ev.defaultPrevented;
}, { tipo, dedos, selector });

module.exports = { tocar };
