/**
 * 231 — Lo andado de un tramo sobrevive a una recarga
 *
 * POR QUE EXISTE
 *
 * La llegada al final de un tramo pide, además de estar en él, haber andado el 40 % de su camino (recorridoSuficiente,
 * que mide el mapa en estadoMapa._distanciaRecorridaTramo). Esa cuenta vivía solo en la memoria del mapa: una recarga de la
 * app a mitad del tramo la ponía a cero, y al usuario le quedaba por delante menos camino del que se le pedía andar otra
 * vez; con menos del 40 % por delante, la llegada era imposible.
 *
 * Decisión del usuario: lo andado se guarda con el progreso (vv_progreso: el tramo y sus metros) en cuanto crece, y la
 * reanudación lo repone en el mapa, solo para ese mismo tramo.
 *
 *   RT-1  Lo andado se guarda con el progreso: el tramo y sus metros, los mismos que lleva el mapa.
 *   RT-2  Tras recargar a mitad del tramo, lo andado vuelve: las lecturas en el final dan la llegada.
 *   RT-3  Control: lo andado de otro tramo no vale para este: tras recargar, las lecturas en el final no dan la llegada.
 *
 * Por los caminos reales: el padre con sus hijos en AVENTURA, en inglés (como el spec 229), las lecturas por el mapa
 * —cada punto del camino dos veces, la confirmación que pide el contador— y la recarga con su diálogo de reanudación. El
 * sensor emulado está a 3 km del tramo: su lectura real salta más deprisa de lo que nadie anda (CONFIG.GPS.RECORRIDO_VELOCIDAD_MAXIMA_KMH), así
 * que las lecturas reales, lleguen cuando lleguen, no regalan camino.
 *
 * ROJO ANTES QUE VERDE: sin guardar lo andado caen RT-1 y RT-2; RT-3 pasa antes y después.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
// El primer tramo de la Aventura1 (js/coordenadas-aventuras.js) y su clave en el padre (js/aventuras-ID-padre.js).
const TRAMO = { id: 'Av1-TR-1', clave: 'padre-TR1', fin: { lat: 39.47959, lng: -0.37583 } };
const OTRO_TRAMO = 'Av1-TR-2';
const R = 6371000; // el radio de la Tierra de calcularDistancia (js/utils.js)
const LEJOS = { lat: TRAMO.fin.lat + (3000 / R) * (180 / Math.PI), lng: TRAMO.fin.lng }; // 3 km al norte del final

// Cada lectura con su hora, como la trae un GPS (Position.timestamp): 30 s entre una y la siguiente, el paso de quien anda.
let horaDeLaLectura = Date.now();
const lectura = (page, p) => page.evaluate((x) => globalThis.funcionesMapa.procesarPosicionGPSParaAventura({ coords: { latitude: x.lat, longitude: x.lng, accuracy: 5 }, timestamp: x.t }), { ...p, t: (horaDeLaLectura += 30_000) });
const caminoDelTramo = (page) => page.evaluate(async (i) => {
  const { puntosDelCamino, calcularDistancia } = await import('/js/utils.js');
  const el = globalThis.AVENTURA_PARADAS.find((c) => c.id === i);
  const puntos = puntosDelCamino(el);
  let longitud = 0;
  for (let k = 0; k < puntos.length - 1; k++) longitud += calcularDistancia(puntos[k].lat, puntos[k].lng, puntos[k + 1].lat, puntos[k + 1].lng);
  return { inicio: el.inicio, waypoints: el.waypoints, fin: el.fin, exige: longitud * globalThis.__vv_config.GPS.RECORRIDO_MINIMO_TRAMO };
}, TRAMO.id);
const llegadaEnLaFicha = (page) => page.evaluate((c) => globalThis.estadoPadre?.pendingCompleciones?.[c]?.llegada === true, TRAMO.clave);
const recorridoGuardado = (page) => page.evaluate(() => { try { return JSON.parse(localStorage.getItem('vv_progreso') || 'null')?.recorrido ?? null; } catch { return 'ILEGIBLE'; } });
const recorridoDelMapa = (page) => page.evaluate(() => globalThis.funcionesMapa?.recorridoDelTramo?.() ?? null);
const hijosListos = (page) => page.waitForFunction(
  () => ['hijo2', 'hijo3', 'hijo4'].every((h) => globalThis.estadoPadre?.hijosInicializados?.has(h)),
  null, { timeout: 90_000 },
);

/** El padre real con sus hijos reales, en AVENTURA, en inglés, con el tramo activado y tomado por hijo2. */
async function prepararConElTramo(page, logs) {
  await page.evaluate(async () => {
    globalThis.aventuraSeleccionada = 'Aventura1';
    globalThis.idiomaSeleccionado = 'en';
    if (typeof globalThis.__cargarDatosAventuraDiferidos === 'function') await globalThis.__cargarDatosAventuraDiferidos();
    if (!globalThis.AVENTURA_PARADAS?.length) {
      const coords = globalThis.__vv_DATOS_AVENTURAS?.Aventura1?.['coordenadas-hijo2.html']?.coordenadas;
      if (coords?.length) globalThis.AVENTURA_PARADAS = coords;
    }
  });
  await cargarHijosDelPadre(page);
  await hijosListos(page);
  await page.evaluate(() => globalThis.mensajeria.despacharLocal({ tipo: 'SISTEMA.CAMBIO_MODO', datos: { modo: 'aventura' } }));
  await expect.poll(() => page.evaluate(() => globalThis.estadoPadre.modo?.actual), { timeout: 15_000 }).toBe('aventura');
  const r = await page.evaluate((i) => globalThis.mensajeria.despacharLocal({ tipo: 'NAVEGACION.CAMBIO_PARADA', datos: { idPunto: i } }), TRAMO.id);
  expect(r?.exito, `el tramo tiene que activarse: ${JSON.stringify(r)}`).toBe(true);
  await expect.poll(() => logs.some((l) => l.includes(`[hijo2][CAMBIO_PARADA] parada=${TRAMO.id} `)), { timeout: 10_000, message: 'hijo2 toma el tramo' }).toBe(true);
}

/** Del inicio al último waypoint (a 21,5 m del final, fuera de su radio), cada punto dos veces: el contador cuenta un paso
 *  cuando la lectura siguiente lo confirma. Son unos 120 m: el 40 % que pide la llegada, con margen. */
async function andarHastaElUltimoWaypoint(page) {
  const c = await caminoDelTramo(page);
  for (const p of [c.inicio, ...c.waypoints.flatMap((w) => [w, w])]) await lectura(page, p);
  return c;
}

/** Recarga y reanuda por el diálogo real (como el spec 229). `antes` toca lo guardado justo antes de recargar. */
async function recargarYReanudar(page, logs, antes = null) {
  await page.evaluate(() => {
    localStorage.setItem('vv_aventura_iniciada', JSON.stringify({ aventura: 'Aventura1', idioma: 'en', modo: 'aventura', dev: false, timestamp: Date.now() }));
  });
  if (antes) await page.evaluate(antes.fn, antes.arg);
  const marca = logs.length;
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#btn-continuar-aventura', { timeout: 60_000 });
  await page.evaluate(() => document.getElementById('btn-continuar-aventura').click());
  await hijosListos(page);
  await expect.poll(() => page.evaluate(() => globalThis._idDelElementoActual?.() ?? null), { timeout: 60_000, message: 'la reanudación restaura el tramo' }).toBe(TRAMO.id);
  await expect.poll(() => logs.slice(marca).some((l) => l.includes(`[hijo2][CAMBIO_PARADA] parada=${TRAMO.id} `)), { timeout: 30_000, message: 'el hijo2 nuevo toma el tramo' }).toBe(true);
}

test.describe('RT — Lo andado de un tramo sobrevive a una recarga', () => {
  let logs;

  test.beforeEach(async ({ page, context }) => {
    test.setTimeout(180_000);
    // Antes del goto: sin esto, el watchPosition real que arranca al entrar en AVENTURA se queda colgado en Firefox.
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: LEJOS.lat, longitude: LEJOS.lng });
    logs = [];
    page.on('console', (m) => logs.push(m.text()));
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
    await prepararConElTramo(page, logs);
  });

  test('RT-1. Lo andado se guarda con el progreso: el tramo y sus metros, los mismos que lleva el mapa', async ({ page }) => {
    const c = await andarHastaElUltimoWaypoint(page);
    const delMapa = await recorridoDelMapa(page);
    expect(delMapa?.metros ?? 0, `precondición: el mapa lleva andado lo que pide la llegada (${Math.round(c.exige)} m): ${JSON.stringify(delMapa)}`).toBeGreaterThan(c.exige);
    await expect.poll(() => recorridoGuardado(page), { timeout: 10_000, message: 'lo andado queda guardado con el progreso' })
      .toEqual({ idPunto: TRAMO.id, metros: delMapa.metros });
  });

  test('RT-2. Tras recargar a mitad del tramo, lo andado vuelve: las lecturas en el final dan la llegada', async ({ page }) => {
    const c = await andarHastaElUltimoWaypoint(page);
    expect(await llegadaEnLaFicha(page), 'precondición: todavía sin la llegada').toBe(false);
    await recargarYReanudar(page, logs);
    await expect.poll(async () => { await lectura(page, c.fin); return llegadaEnLaFicha(page); },
      { timeout: 15_000, intervals: [300], message: 'con lo andado antes de recargar, la llegada al final cuenta' }).toBe(true);
  });

  test('RT-3. Control: lo andado de otro tramo no vale para este', async ({ page }) => {
    const c = await caminoDelTramo(page);
    await lectura(page, c.inicio);
    await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('vv_progreso') || 'null')?.elementoActualId ?? null), { timeout: 10_000, message: 'precondición: el progreso guarda el tramo' }).toBe(TRAMO.id);
    await recargarYReanudar(page, logs, {
      fn: (otro) => {
        const p = JSON.parse(localStorage.getItem('vv_progreso'));
        p.recorrido = { idPunto: otro, metros: 500 };
        localStorage.setItem('vv_progreso', JSON.stringify(p));
      },
      arg: OTRO_TRAMO,
    });
    for (let k = 0; k < 3; k++) await lectura(page, c.fin);
    // VENTANA-OBSERVACION: que la llegada NO cuenta no admite poll; las lecturas ya están dadas y hijo2 las juzga al recibirlas
    await page.waitForTimeout(1_500);
    expect(await llegadaEnLaFicha(page), 'sin haber andado este tramo, estar en su final no basta').toBe(false);
  });
});
