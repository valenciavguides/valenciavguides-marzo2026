/**
 * 219 — El modo inicial de un hijo llega solo por `modoInicial`; `PADRE_DATOS` no lleva modo
 *
 * POR QUE EXISTE
 *
 * Un hijo recibe el modo en el que está el padre en un solo sitio al conectarse: el `modoInicial` de
 * `SISTEMA.PADRE_CONFIRMA_HIJO_LISTO` (§10.11, decisión 11); después, cada `SISTEMA.CAMBIO_MODO`. `SISTEMA.PADRE_DATOS`, el
 * paso anterior del apretón de manos, no lleva modo: si lo llevara, sería un segundo camino para lo mismo.
 *
 *   MI-1  Con los hijos conectados, ningún `PADRE_DATOS` que les llega lleva `modo`. Control: cada uno recibe su
 *         `PADRE_DATOS` y su confirmación, y la confirmación lleva `modoInicial`.
 *
 * ROJO ANTES QUE VERDE: con `PADRE_DATOS { modo, timestamp }` cae MI-1 en el primer hijo que mira (hijo2).
 *
 * Por los caminos reales: el padre con sus hijos (hijo2 a hijo5), con lo que les llega apuntado en cada marco desde su
 * arranque (un script de inicio, que Playwright mete también en los iframes).
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const INICIO = { lat: 39.47876, lng: -0.37626 };
const HIJOS = ['hijo2', 'hijo3', 'hijo4', 'hijo5'];

test('MI-1. Ningún PADRE_DATOS lleva modo; la confirmación lleva modoInicial', async ({ page, context }) => {
  test.setTimeout(150_000);
  // Antes del goto, para que el watchPosition real no se quede colgado en Firefox (spec 123).
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: INICIO.lat, longitude: INICIO.lng });
  // En cada marco, desde su arranque: lo que le llega del apretón de manos
  await page.addInitScript(() => {
    globalThis.__apreton = [];
    globalThis.addEventListener('message', (e) => {
      if (['SISTEMA.PADRE_DATOS', 'SISTEMA.PADRE_CONFIRMA_HIJO_LISTO'].includes(e.data?.tipo)) globalThis.__apreton.push({ tipo: e.data.tipo, claves: Object.keys(e.data.datos || {}) });
    });
  });
  await page.addInitScript({ path: MAPLIBRE_STUB });
  await injectInitSpy(page);
  await stubCDNResources(page);
  await gotoAndWaitForFase1(page);
  await page.evaluate(async () => {
    globalThis.aventuraSeleccionada = 'Aventura1';
    globalThis.idiomaSeleccionado = 'es';
    if (typeof globalThis.__cargarDatosAventuraDiferidos === 'function') await globalThis.__cargarDatosAventuraDiferidos();
    globalThis._devModeActivo = true;
  });
  await cargarHijosDelPadre(page, { casa: true });
  await page.waitForFunction((hijos) => hijos.every((h) => globalThis.estadoPadre?.hijosInicializados?.has(h)), HIJOS, { timeout: 90_000 });

  for (const id of HIJOS) {
    const apreton = await page.frames().find((f) => f.name() === id).evaluate(() => globalThis.__apreton);
    const datos = apreton.filter((m) => m.tipo === 'SISTEMA.PADRE_DATOS');
    const confirmaciones = apreton.filter((m) => m.tipo === 'SISTEMA.PADRE_CONFIRMA_HIJO_LISTO');
    expect(datos.length, `control: ${id} recibe su PADRE_DATOS`).toBeGreaterThan(0);
    expect(confirmaciones.some((m) => m.claves.includes('modoInicial')), `control: la confirmación de ${id} lleva modoInicial`).toBe(true);
    expect(datos.filter((m) => m.claves.includes('modo')).length, `${id}: PADRE_DATOS sin modo (claves: ${JSON.stringify(datos.map((m) => m.claves))})`).toBe(0);
  }
});
