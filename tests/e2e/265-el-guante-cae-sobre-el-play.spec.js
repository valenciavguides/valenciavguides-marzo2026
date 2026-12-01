/**
 * 265 — El guante del audio de la selección cae con la punta del dedo sobre el play, en cualquier pantalla
 *
 * POR QUE EXISTE
 *
 * En la P11 de la selección (el audio de introducción), un guantelete entra desde la izquierda y señala el botón de play
 * hasta que el usuario lo pulsa. Caía alto: el guante se apoyaba encima del botón y la punta del dedo quedaba casi media
 * imagen por encima del play. El usuario: que caiga exacto sobre el play, en todas las pantallas.
 *
 *   GU-1  Un móvil (390×844): la punta del dedo, en el centro del botón de play.
 *   GU-2  Una tableta (820×1180): lo mismo.
 *   GU-3  Un ordenador (1366×768): lo mismo.
 *
 * La punta del dedo se mide en la propia imagen del guante (la fila opaca más alta de su canal alfa, en un canvas), no
 * con la constante del código: el test no se cree lo que dice la página.
 *
 * ROJO ANTES QUE VERDE: con el guante apoyado encima del botón caen los tres.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

/** La punta del dedo, en fracciones de la imagen del guante: el centro de la fila opaca (alfa > 128) más alta. */
const puntaEnLaImagen = (f) => f.evaluate(() => {
  const g = document.getElementById('guante-play-hint');
  const lienzo = document.createElement('canvas');
  lienzo.width = g.naturalWidth;
  lienzo.height = g.naturalHeight;
  const ctx = lienzo.getContext('2d');
  ctx.drawImage(g, 0, 0);
  const datos = ctx.getImageData(0, 0, lienzo.width, lienzo.height).data;
  for (let y = 0; y < lienzo.height; y++) {
    const xs = [];
    for (let x = 0; x < lienzo.width; x++) if (datos[(y * lienzo.width + x) * 4 + 3] > 128) xs.push(x);
    if (xs.length) return { x: (xs[0] + xs.at(-1)) / 2 / lienzo.width, y: y / lienzo.height };
  }
  return null;
});

/** Cuánto dista, en px, la punta del dedo del guante pintado del centro del botón de play. */
const distancia = (f, punta) => f.evaluate((p) => {
  const g = document.getElementById('guante-play-hint').getBoundingClientRect();
  const b = document.getElementById('audio-intro-toggle-btn').getBoundingClientRect();
  return Math.hypot(g.left + g.width * p.x - (b.left + b.width / 2), g.top + g.height * p.y - (b.top + b.height / 2));
}, punta);

for (const [id, nombre, viewport] of [
  ['GU-1', 'un móvil', { width: 390, height: 844 }],
  ['GU-2', 'una tableta', { width: 820, height: 1180 }],
  ['GU-3', 'un ordenador', { width: 1366, height: 768 }],
]) {
  test.describe(`GU — El guante cae sobre el play (${nombre})`, () => {
    test.use({ viewport });

    test(`${id}. En ${nombre}, la punta del dedo del guante, en el centro del botón de play`, async ({ page }) => {
      await page.addInitScript({ path: MAPLIBRE_STUB });
      await injectInitSpy(page);
      await stubCDNResources(page);
      await gotoAndWaitForFase1(page);
      await page.waitForFunction(
        () => document.getElementById('seleccion')?.contentWindow?.mensajeria?.tieneControlador?.('SISTEMA.PADRE_CONFIRMA_HIJO_LISTO') === true,
        null, { timeout: 20_000 },
      );
      const f = page.frames().find((x) => x.name() === 'seleccion');
      await f.evaluate(() => globalThis.seleccionarIdioma('es'));
      await f.evaluate(() => { aventuraSeleccionada = 'Aventura1'; });
      await f.evaluate(() => mostrar(11));
      // El guante, a la vista (la P11 lo saca cuando su audio está listo) y con su imagen cargada.
      await expect.poll(() => f.evaluate(() => {
        const g = document.getElementById('guante-play-hint');
        return g.classList.contains('show') && g.complete && g.naturalWidth > 0;
      }), { timeout: 15_000 }).toBe(true);
      const punta = await puntaEnLaImagen(f);
      expect(punta, 'control: la imagen del guante tiene píxeles opacos').not.toBeNull();
      expect(punta.y, 'control: la punta del dedo está en la parte de arriba de la imagen').toBeLessThan(0.5);
      // Entra desde la izquierda en 1,2 s: se espera a que llegue.
      await expect.poll(() => distancia(f, punta), { timeout: 5_000, message: 'la punta del dedo, en el centro del play' }).toBeLessThanOrEqual(1.5);
    });
  });
}
