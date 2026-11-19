'use strict';

/**
 * 108 — js/funciones-mapa.js respeta `event.persisted` en su pagehide
 *
 * POR QUE EXISTE
 *
 * El padre separa los dos viajes de `pagehide` en su propio `_limpiarPagehide` (cierre real frente a guardado en la
 * cache de atrás, `event.persisted`) — spec 77. En la MISMA ventana del padre, `js/funciones-mapa.js` registra su
 * PROPIO listener de `pagehide`, que en un cierre real borra `globalThis.funcionesMapa` y destruye la instancia del
 * mapa: con la misma guarda, un viaje a la cache de atrás no lo hace, y al volver atrás el mapa sigue entero. El spec 77
 * no lo detecta porque solo cuenta iframes. (`js/app.js` no tiene `pagehide` propio: no publica nada que limpiar.)
 *
 * Mismo motivo que el spec 77 para no navegar de verdad: los cuatro navegadores de Playwright nunca restauran desde
 * bfcache (medido). Se disparan los dos eventos sintéticos que el navegador lanza en el viaje real, con `persisted: true`.
 *
 *   AJ-1  Tras pagehide(persisted) + pageshow(persisted), `globalThis.funcionesMapa` sigue existiendo.
 *   AJ-2  Control: un pagehide SIN persisted (cierre real) sigue borrándolo — la guarda no apaga la limpieza real,
 *         solo la del viaje a la cache.
 *
 * ROJO ANTES QUE VERDE: sin la guarda, AJ-1 cae (el global queda borrado); AJ-2 pasa antes y después.
 */

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

async function viajarPorLaCacheDeAtras(page) {
  await page.evaluate(async () => {
    globalThis.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }));
    globalThis.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
    await new Promise((r) => setTimeout(r, 500));
  });
}

test.describe('AJ — funciones-mapa.js respeta persisted en pagehide', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
  });

  test('AJ-1. globalThis.funcionesMapa sobrevive a un pagehide(persisted)', async ({ page }) => {
    const antes = await page.evaluate(() => typeof globalThis.funcionesMapa !== 'undefined');
    expect(antes, 'precondicion: funcionesMapa existe antes del viaje').toBe(true);

    await viajarPorLaCacheDeAtras(page);

    const despues = await page.evaluate(() => typeof globalThis.funcionesMapa !== 'undefined');
    expect(despues, 'restaurada de la cache de atrás, globalThis.funcionesMapa no debe desaparecer').toBe(true);
  });

  test('AJ-2. Control: un pagehide sin persisted (cierre real) sigue borrando funcionesMapa', async ({ page }) => {
    const antes = await page.evaluate(() => typeof globalThis.funcionesMapa !== 'undefined');
    expect(antes, 'precondicion: funcionesMapa existe').toBe(true);

    await page.evaluate(async () => {
      globalThis.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: false }));
      await new Promise((r) => setTimeout(r, 500));
    });

    const despues = await page.evaluate(() => typeof globalThis.funcionesMapa !== 'undefined');
    expect(despues, 'un cierre real SÍ debe seguir borrando funcionesMapa').toBe(false);
  });
});
