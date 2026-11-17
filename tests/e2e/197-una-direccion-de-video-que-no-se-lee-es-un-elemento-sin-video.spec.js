/**
 * 197 — Una dirección de vídeo que no se puede leer es un elemento sin vídeo (estudio K-203; guía §4.7e)
 *
 * POR QUE EXISTE
 *
 * El padre tenía un aviso «⚠️ 404» con una frase técnica en español para los fallos de la imagen, del vídeo y del
 * iframe. Tres de sus cuatro llamadas no las alcanzaba ningún camino (cuando hay mensaje de error tampoco hay imagen
 * ni vídeo, y sale antes su ventana de «sin imágenes» o de «sin vídeo»; el iframe solo se abre con
 * 'mapa-completo.html'), y la cuarta, una dirección de vídeo mal escrita, enseñaba «404» sin que hubiera habido
 * ninguna respuesta. Una dirección que no se puede leer es un dato roto: el elemento no tiene un vídeo que enseñar.
 *
 *   AV-1  Una dirección de vídeo que no se puede leer abre la ventana de «sin vídeo» (el 🎬, sin reproductor), como un
 *         elemento sin vídeo, y lo escribe en la consola como error.
 *   AV-2  El aviso del 404 no existe: ni sus dos funciones ni su capa.
 *
 * ROJO ANTES QUE VERDE: con el padre anterior caen los dos: la dirección mal escrita abre el «⚠️ 404», y sus dos
 * funciones existen.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
// Un corchete sin cerrar en el nombre del servidor: `new URL()` no la puede leer. Con un espacio, Chromium sí la lee
// (medido): no vale como dirección rota.
const DIRECCION_ROTA = 'http://[videos/tramo.mp4';

async function prepararPadre(page, context) {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: 39.47876, longitude: -0.37626 });
  await page.addInitScript({ path: MAPLIBRE_STUB });
  await injectInitSpy(page);
  await stubCDNResources(page);
  await gotoAndWaitForFase1(page);
}

test.describe('AV — una dirección de vídeo que no se lee', () => {
  test.use({ serviceWorkers: 'block' });

  test('AV-1. Abre la ventana de «sin vídeo», como un elemento sin vídeo, y lo escribe como error', async ({ page, context }) => {
    const errores = [];
    page.on('console', (m) => { if (m.type() === 'error' && m.text().includes(DIRECCION_ROTA)) errores.push(m.text()); });
    await prepararPadre(page, context);
    await page.evaluate((u) => globalThis.mostrarVideoOverlay(u, 'spec 197'), DIRECCION_ROTA);
    await expect.poll(() => page.evaluate(() => {
      const ventana = document.getElementById('video-overlay');
      return {
        abierta: !!ventana && getComputedStyle(ventana).display !== 'none',
        sinReproductor: !!ventana && !ventana.querySelector('video'),
        icono: ventana?.textContent.includes('🎬') === true,
        aviso404: !!document.getElementById('error-overlay'),
      };
    }), { timeout: 5_000, message: 'la ventana de «sin vídeo», sin el aviso del 404' })
      .toEqual({ abierta: true, sinReproductor: true, icono: true, aviso404: false });
    await expect.poll(() => errores.length, { timeout: 3_000, message: 'la consola lo escribe como error' }).toBeGreaterThan(0);
  });

  test('AV-2. El aviso del 404 no existe', async ({ page, context }) => {
    await prepararPadre(page, context);
    expect(await page.evaluate(() => ({
      mostrar: typeof globalThis.mostrarErrorOverlay,
      cerrar: typeof globalThis.cerrarErrorOverlay,
      capa: !!document.getElementById('error-overlay'),
    }))).toEqual({ mostrar: 'undefined', cerrar: 'undefined', capa: false });
  });
});
