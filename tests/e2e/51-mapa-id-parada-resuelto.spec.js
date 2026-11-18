/**
 * 51-mapa-id-parada-resuelto.spec.js
 *
 * El evento `vv-parada-cambiada` que `_hdl_NAVEGACION_CAMBIO_PARADA` dispara para `js/funciones-mapa.js` lleva el número
 * de punto del elemento (`idPunto`: `Av1-P-2`, `Av1-TR-1`), que es el `id` de su entrada en `AVENTURA_PARADAS`, la única
 * columna de id de esa tabla: `manejarCambiarParada()` encuentra la entrada por él, sin traducir nada. Con la clave de
 * hijo5 (`padre-P2`) el mapa lanzaba "Parada padre-P2 no encontrada en datos base" y no dibujaba el marcador; hijo5 pide
 * el cambio por el número de punto, como los caminos del padre.
 *
 *   MI-1  Una parada (`Av1-P-2`): el mapa la encuentra y la dibuja, sin el error de "no encontrada".
 *   MI-2  Un tramo (`Av1-TR-1`): igual.
 *   MI-3  Control del instrumento: un elemento sin entrada en la tabla del mapa (la intro de la aventura, que el padre sí
 *         tiene) deja el error.
 */

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

async function prepararPadreConAventura(page) {
  await page.addInitScript({ path: MAPLIBRE_STUB });
  await injectInitSpy(page);
  await stubCDNResources(page);
  await gotoAndWaitForFase1(page);
  await page.evaluate(() => {
    globalThis.aventuraSeleccionada = 'Aventura1';
    globalThis.idiomaSeleccionado = 'es';
  });
  await page.evaluate(async () => {
    if (typeof globalThis.__cargarDatosAventuraDiferidos === 'function') {
      await globalThis.__cargarDatosAventuraDiferidos();
    }
  });
  // No se espera a globalThis.AVENTURA_PARADAS: manejarCambiarParada() la puebla de
  // forma lazy en su primer uso desde __vv_DATOS_AVENTURAS (js/funciones-mapa.js).
  await page.waitForFunction(
    () => globalThis.mensajeria?.tieneControlador?.('NAVEGACION.CAMBIO_PARADA') === true
      && globalThis.__vv_DATOS_AVENTURAS != null,
    null, { timeout: 15000 }
  );
}

/** Activa un elemento por el camino real, el cambio de parada despachado en el padre, y espera a la señal que se pide. */
async function cambiarParada(page, logs, idPunto, senal) {
  await page.evaluate((p) => globalThis.mensajeria.despacharLocal({ tipo: 'NAVEGACION.CAMBIO_PARADA', datos: { idPunto: p } }), idPunto);
  await expect.poll(() => logs.some((l) => l.includes(senal)), { timeout: 10_000, message: `el mapa: «${senal}»` }).toBe(true);
}

test.describe('MI — el mapa recibe el número de punto del elemento', () => {
  for (const [id, idPunto] of [['MI-1', 'Av1-P-2'], ['MI-2', 'Av1-TR-1']]) {
    test(`${id}. ${idPunto}: el mapa lo encuentra y lo dibuja, sin "no encontrada"`, async ({ page }) => {
      const logs = [];
      page.on('console', (m) => logs.push(m.text()));
      await prepararPadreConAventura(page);

      await cambiarParada(page, logs, idPunto, `Completando cambio de parada ${idPunto}`);

      const busquedas = logs.filter((l) => l.includes('Resultado búsqueda'));
      expect(busquedas.some((l) => l.includes('ENCONTRADA') && !l.includes('NO ENCONTRADA')), `el mapa encuentra el elemento; búsquedas: ${busquedas.join(' | ')}`).toBe(true);
      const fallo = logs.filter((l) => l.includes('no encontrada en datos base'));
      expect(fallo, 'sin el error de "no encontrada"').toEqual([]);
    });
  }

  test('MI-3. Control: un elemento sin entrada en la tabla del mapa deja el error', async ({ page }) => {
    const logs = [];
    page.on('console', (m) => logs.push(m.text()));
    await prepararPadreConAventura(page);

    await cambiarParada(page, logs, 'intro', 'Parada intro no encontrada en datos base');
  });
});
