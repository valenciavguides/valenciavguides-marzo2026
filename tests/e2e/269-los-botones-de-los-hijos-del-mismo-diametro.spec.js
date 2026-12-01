/**
 * 269 — Los botones de los hijos, del mismo diámetro: los de las columnas, el de retos y el de audio
 *
 * POR QUE EXISTE
 *
 * Los botones de las columnas (hijo1 e hijo2) miden el ancho de su columna menos 2 px. El de retos (en hijo3) medía la
 * mitad del alto de hijo3 menos 4 px, y el de audio (en el padre), la fila de abajo menos 4 px por 1,03: la fila de abajo
 * tenía su propia medida, con otro mínimo (62 px frente a 44), así que en pantallas bajas los de abajo salían más grandes.
 * El usuario: el botón de retos y el de audio, del mismo diámetro que los de hijo1 e hijo2. La fila de abajo usa la medida
 * de las columnas (`--franja-lateral`), y los cuatro salen de ella.
 *
 *   BD-1  En un móvil (390×844), un móvil bajo (390×700), un ordenador (1366×768) y una pantalla grande (1920×1080): el
 *         botón principal de hijo1, un botón de hijo2, el de retos de hijo3 y el de audio del padre miden lo mismo (±0,5 px),
 *         el ancho de la columna menos 2 px.
 *
 * ROJO ANTES QUE VERDE: con la fila de abajo con su propia medida cae en los cuatro tamaños.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

/** El ancho calculado de un elemento de un frame (su `width` resuelto, se vea o no). */
const ancho = (f, selector) => f.evaluate((s) => {
  const el = document.querySelector(s);
  return el ? parseFloat(getComputedStyle(el).width) : null;
}, selector);

for (const viewport of [{ width: 390, height: 844 }, { width: 390, height: 700 }, { width: 1366, height: 768 }, { width: 1920, height: 1080 }]) {
  test.describe(`${viewport.width}×${viewport.height}`, () => {
    test.use({ viewport });

    test(`BD-1. ${viewport.width}×${viewport.height}: los cuatro, del ancho de la columna menos 2 px`, async ({ page }) => {
      test.setTimeout(90_000);
      await page.addInitScript({ path: MAPLIBRE_STUB });
      await injectInitSpy(page);
      await stubCDNResources(page);
      await gotoAndWaitForFase1(page);
      await cargarHijosDelPadre(page);
      const marco = (nombre) => page.frames().find((x) => x.name() === nombre);
      const columna = await page.evaluate(() => document.getElementById('hijo2').getBoundingClientRect().width);
      // Cada hijo calcula su tamaño al cargarse: se espera a que los cuatro lo tengan.
      let medidas;
      await expect.poll(async () => {
        medidas = {
          hijo1: await ancho(marco('hijo1-opciones'), '#mas-opciones'),
          hijo2: await ancho(marco('hijo2'), '.boton'),
          retos: await ancho(marco('hijo3'), '#retosBtn'),
          audio: await ancho(page, '#audio-main-toggle-btn'),
        };
        return Object.values(medidas).every((v) => typeof v === 'number' && v > 0);
      }, { timeout: 20_000, message: 'los cuatro botones, con su tamaño' }).toBe(true);
      for (const [quien, d] of Object.entries(medidas)) {
        expect(Math.abs(d - (columna - 2)), `${quien}: ${d} px, la columna (${columna} px) menos 2 (${JSON.stringify(medidas)})`).toBeLessThanOrEqual(0.5);
      }
    });
  });
}
