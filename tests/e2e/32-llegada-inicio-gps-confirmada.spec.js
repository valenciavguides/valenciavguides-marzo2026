/**
 * 32-llegada-inicio-gps-confirmada.spec.js
 *
 * Cartel de llegada al inicio de la aventura (tipo 'inicio', p.ej. Av1-P-0), confirmado por GPS real: la llegada la da
 * hijo2 con la misma ventana deslizante que el resto de paradas (dos de las cuatro últimas lecturas dentro del radio), y
 * el padre saca el cartel cuando esa llegada entra en la ficha del inicio (_hdl_NAVEGACION_LLEGADA_DETECTADA): una sola
 * vez por punto y solo en modo AVENTURA. Que una lectura suelta no basta y que ir a CASA y volver no lo repite, por el
 * camino real de la selección: spec 169; que una recarga tampoco, el 224.
 *
 * Por el camino real: el padre con sus hijos, en AVENTURA (o en CASA, LI-4), el inicio activado por su cambio de parada y
 * cada lectura por `funcionesMapa.procesarPosicionGPSParaAventura()`.
 *
 *   LI-1  Lejos del inicio, en AVENTURA, no sale el cartel.
 *   LI-2  Cerca del inicio, en AVENTURA, con dos lecturas, sale, con el nombre del inicio.
 *   LI-3  Más lecturas cerca no lo vuelven a sacar.
 *   LI-4  Cerca del inicio en CASA no sale nunca.
 *   LI-5  Lecturas con precisión peor que 50 m no dan la llegada; con buena precisión, sí.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const INICIO = { id: 'Av1-P-0', lat: 39.478760, lng: -0.376260, nombre: 'Torres de Serranos (start)' };

function puntoADistancia(lat, lng, metros, rumboDeg) {
  const R = 6371000;
  const brng = rumboDeg * Math.PI / 180;
  const lat1 = lat * Math.PI / 180, lng1 = lng * Math.PI / 180;
  const lat2 = Math.asin(Math.sin(lat1) * Math.cos(metros / R) + Math.cos(lat1) * Math.sin(metros / R) * Math.cos(brng));
  const lng2 = lng1 + Math.atan2(Math.sin(brng) * Math.sin(metros / R) * Math.cos(lat1), Math.cos(metros / R) - Math.sin(lat1) * Math.sin(lat2));
  return { lat: lat2 * 180 / Math.PI, lng: lng2 * 180 / Math.PI };
}

/** El padre con sus hijos en `modo`, y el inicio activado: hijo2 dice en su log que lo ha tomado. */
async function prepararEscenario(page, modo) {
  const logs = [];
  page.on('console', (msg) => logs.push(msg.text()));
  await page.evaluate(async () => {
    globalThis.aventuraSeleccionada = 'Aventura1';
    globalThis.idiomaSeleccionado = 'es';
    if (typeof globalThis.__cargarDatosAventuraDiferidos === 'function') await globalThis.__cargarDatosAventuraDiferidos();
    if (!globalThis.AVENTURA_PARADAS?.length) {
      const coords = globalThis.__vv_DATOS_AVENTURAS?.Aventura1?.['coordenadas-hijo2.html']?.coordenadas;
      if (coords?.length) globalThis.AVENTURA_PARADAS = coords;
    }
  });
  await cargarHijosDelPadre(page);
  await page.waitForFunction(() => ['hijo2', 'hijo3', 'hijo4'].every((h) => globalThis.estadoPadre?.hijosInicializados?.has(h)), null, { timeout: 90_000 });
  await page.evaluate((m) => globalThis.mensajeria.despacharLocal({ tipo: 'SISTEMA.CAMBIO_MODO', datos: { modo: m } }), modo);
  await expect.poll(() => page.evaluate(() => globalThis.estadoPadre.modo?.actual), { timeout: 15_000 }).toBe(modo);
  const cambio = await page.evaluate((i) => globalThis.mensajeria.despacharLocal({ tipo: 'NAVEGACION.CAMBIO_PARADA', datos: { idPunto: i } }), INICIO.id);
  expect(cambio?.exito, `el inicio tiene que activarse: ${JSON.stringify(cambio)}`).toBe(true);
  await expect.poll(() => logs.some((l) => l.includes(`[hijo2][CAMBIO_PARADA] parada=${INICIO.id} tipo=inicio`)),
    { timeout: 10_000, message: 'hijo2 toma el inicio' }).toBe(true);
}

async function enviarLectura(page, coords, accuracy = 8) {
  await page.evaluate(async ({ c, accuracy }) => {
    await globalThis.funcionesMapa.procesarPosicionGPSParaAventura({
      coords: { latitude: c.lat, longitude: c.lng, accuracy },
    });
  }, { c: coords, accuracy });
}

// Antes de mirar se espera lo que puede esperar el cartel a que el audio se pueda pulsar (hasta 2 s, K-188): sin eso, un
// «no ha salido» pasaría también con un cartel que sale un momento después.
async function existeCartelLlegada(page) {
  await page.waitForTimeout(2_500); // VENTANA-OBSERVACION: la espera máxima del cartel al audio, y margen
  return page.evaluate(() => !!document.getElementById('cartel-llegada-parada'));
}
const cartelLlegada = (page) => page.locator('#cartel-llegada-parada');

test.describe('LI — Cartel de llegada al inicio (confirmado por GPS)', () => {
  test.beforeEach(async ({ page, context }) => {
    // Antes del goto: el GPS real se enciende al entrar en AVENTURA. El sensor emulado está a 500 m del inicio: lo que
    // mande no da ninguna llegada.
    await context.grantPermissions(['geolocation']);
    const lejos = puntoADistancia(INICIO.lat, INICIO.lng, 500, 45);
    await context.setGeolocation({ latitude: lejos.lat, longitude: lejos.lng });
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
  });

  test('LI-1. Lejos del inicio en AVENTURA -> NO debe salir el cartel', async ({ page }) => {
    await prepararEscenario(page, 'aventura');
    await enviarLectura(page, puntoADistancia(INICIO.lat, INICIO.lng, 500, 45));
    expect(await existeCartelLlegada(page), 'No debe salir el cartel estando lejos').toBe(false);
  });

  test('LI-2. Cerca del inicio en AVENTURA (2 lecturas, ventana deslizante) -> SI debe salir el cartel', async ({ page }) => {
    await prepararEscenario(page, 'aventura');
    await enviarLectura(page, INICIO);
    await enviarLectura(page, INICIO);
    // Sale cuando decide qué pedir (puede esperar hasta 2 s al audio, K-188).
    await expect(cartelLlegada(page), 'Debe salir el cartel al confirmar llegada real').toHaveCount(1, { timeout: 10_000 });
    await expect(cartelLlegada(page)).toContainText('Torres de Serranos');
  });

  test('LI-3. Repetir lecturas cerca -> el cartel no se re-dispara (una vez por punto)', async ({ page }) => {
    await prepararEscenario(page, 'aventura');
    await enviarLectura(page, INICIO);
    await enviarLectura(page, INICIO);
    await expect(cartelLlegada(page), 'el primer cartel').toHaveCount(1, { timeout: 10_000 });

    // Cerrar el cartel a mano para poder distinguir si se vuelve a crear uno nuevo
    await page.evaluate(() => document.getElementById('cartel-llegada-parada')?.remove());

    await enviarLectura(page, INICIO);
    await enviarLectura(page, INICIO);
    expect(await existeCartelLlegada(page), 'La llegada ya está en la ficha: el cartel no vuelve a salir').toBe(false);
  });

  test('LI-4. Cerca del inicio en modo CASA -> NO debe salir el cartel nunca', async ({ page }) => {
    await prepararEscenario(page, 'casa');
    await enviarLectura(page, INICIO);
    await enviarLectura(page, INICIO);
    expect(await existeCartelLlegada(page), 'En CASA el cartel de llegada nunca debe dispararse').toBe(false);
  });

  test('LI-5. Lecturas con precisión peor que 50 m no cuentan para la llegada; con buena precisión, sí', async ({ page }) => {
    await prepararEscenario(page, 'aventura');
    // En el punto exacto, pero con un círculo de error de ±80 m: la posición real puede estar en cualquier punto de él.
    await enviarLectura(page, INICIO, 80);
    await enviarLectura(page, INICIO, 80);
    expect(await existeCartelLlegada(page), 'dos lecturas de ±80 m no confirman la llegada').toBe(false);

    await enviarLectura(page, INICIO, 8);
    await enviarLectura(page, INICIO, 8);
    await expect(cartelLlegada(page), 'dos lecturas de ±8 m sí').toHaveCount(1, { timeout: 10_000 });
  });
});
