/**
 * 220 — hijo2 conserva su elemento cuando el padre le reenvía el modo en el que ya está
 *
 * POR QUE EXISTE
 *
 * Un cambio de modo de verdad deja al padre sin elemento actual (`limpiarRecursosPorModo`, js/app.js), y a hijo2 sin el suyo.
 * Al reenviar el modo que ya tiene (`manejarCambioModo`, la rama «ya estamos»: resincroniza a los hijos sin repetir efectos),
 * el padre conserva su elemento, y hijo2 el suyo: el modo y sus botones se ponen igual, pero lo que sabe del elemento se queda.
 *
 *   RS-1  En CASA, con un tramo elegido (el botón de vídeo de hijo2 se enciende con un tramo), el reenvío de CASA lo deja
 *         encendido: hijo2 sigue en ese tramo.
 *   RS-2  Control: un cambio de modo de verdad (a AVENTURA y vuelta a CASA) apaga el botón de vídeo: hijo2 se queda sin
 *         elemento, como el padre.
 *
 * ROJO ANTES QUE VERDE: con hijo2 vaciando su elemento en todo CAMBIO_MODO, cae RS-1. RS-2 pasa con los dos.
 *
 * Por los caminos reales: el padre con sus hijos, en CASA con el modo desarrollo; el tramo, con el botón de hijo5.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const INICIO = { lat: 39.47876, lng: -0.37626 };
const TRAMO = 'Av1-TR-1';

const marco = (page, nombre) => page.frames().find((f) => f.name() === nombre);
const modos = (page) => page.evaluate(async () => (await import('./js/constants.js')).MODOS);

async function cambiarModo(page, modo) {
  await page.evaluate((m) => globalThis.mensajeria.despacharLocal({ tipo: 'SISTEMA.CAMBIO_MODO', datos: { modo: m } }), modo);
  await expect.poll(() => page.evaluate(() => globalThis.estadoPadre?.modo?.actual), { timeout: 30_000, message: `el padre en ${modo}` }).toBe(modo);
}

/** El padre con sus hijos, en CASA con el modo desarrollo: hijo5 a la vista. hijo2 cuenta los CAMBIO_MODO que le llegan. */
async function prepararPadre(page, context) {
  // Antes del goto, para que el watchPosition real no se quede colgado en Firefox (spec 123).
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: INICIO.lat, longitude: INICIO.lng });
  await page.addInitScript({ path: MAPLIBRE_STUB });
  await injectInitSpy(page);
  await stubCDNResources(page);
  await gotoAndWaitForFase1(page);
  await page.evaluate(async () => {
    globalThis.aventuraSeleccionada = 'Aventura1';
    globalThis.idiomaSeleccionado = 'es';
    if (typeof globalThis.__cargarDatosAventuraDiferidos === 'function') await globalThis.__cargarDatosAventuraDiferidos();
    if (!globalThis.AVENTURA_PARADAS?.length) {
      const coords = globalThis.__vv_DATOS_AVENTURAS?.Aventura1?.['coordenadas-hijo2.html']?.coordenadas;
      if (coords?.length) globalThis.AVENTURA_PARADAS = coords;
    }
    // hijo5 es la herramienta del modo desarrollo: encendido, como lo deja la puerta del logo de P1.
    globalThis._devModeActivo = true;
  });
  await cargarHijosDelPadre(page, { casa: true });
  await page.waitForFunction(() => ['hijo2', 'hijo3', 'hijo4', 'hijo5'].every((h) => globalThis.estadoPadre?.hijosInicializados?.has(h)), null, { timeout: 90_000 });
  const MODOS = await modos(page);
  await cambiarModo(page, MODOS.CASA);
  await marco(page, 'hijo2').evaluate(() => {
    globalThis.__cambiosModo = 0;
    globalThis.addEventListener('message', (e) => { if (e.data?.tipo === 'SISTEMA.CAMBIO_MODO') globalThis.__cambiosModo++; });
  });
  return MODOS;
}

const videoEncendido = (page) => marco(page, 'hijo2').evaluate(() => document.getElementById('btn-video')?.disabled === false);

/** Elige el tramo con el botón de hijo5 y espera a que hijo2 encienda su botón de vídeo. */
async function elegirTramo(page) {
  await marco(page, 'hijo5').locator(`.parada-tramo-btn[data-id-punto="${TRAMO}"]`).click({ timeout: 15_000 });
  await expect.poll(() => page.evaluate(() => globalThis._idDelElementoActual?.() ?? null), { timeout: 15_000, message: 'el padre en el tramo' }).toBe(TRAMO);
  await expect.poll(() => videoEncendido(page), { timeout: 10_000, message: 'control: con el tramo, hijo2 enciende su botón de vídeo' }).toBe(true);
}

test.describe('RS — hijo2 conserva su elemento cuando el padre le reenvía el modo', () => {
  test('RS-1. El reenvío de CASA deja a hijo2 en su tramo: el botón de vídeo sigue encendido', async ({ page, context }) => {
    test.setTimeout(150_000);
    const MODOS = await prepararPadre(page, context);
    await elegirTramo(page);
    const antes = await marco(page, 'hijo2').evaluate(() => globalThis.__cambiosModo);
    await page.evaluate((m) => globalThis.mensajeria.despacharLocal({ tipo: 'SISTEMA.CAMBIO_MODO', datos: { modo: m } }), MODOS.CASA);
    await expect.poll(() => marco(page, 'hijo2').evaluate(() => globalThis.__cambiosModo), { timeout: 15_000, message: 'hijo2 recibe el reenvío del modo' }).toBeGreaterThan(antes);
    // VENTANA-OBSERVACION: lo que tarda hijo2 en atender su CAMBIO_MODO; si vaciara su elemento, el botón se apagaría aquí
    await page.waitForTimeout(1_500);
    expect(await page.evaluate(() => globalThis._idDelElementoActual?.() ?? null), 'el padre conserva su elemento').toBe(TRAMO);
    expect(await videoEncendido(page), 'hijo2 conserva el suyo').toBe(true);
  });

  test('RS-2. Control: un cambio de modo de verdad deja a hijo2 sin elemento, y el botón de vídeo se apaga', async ({ page, context }) => {
    test.setTimeout(150_000);
    const MODOS = await prepararPadre(page, context);
    await elegirTramo(page);
    await cambiarModo(page, MODOS.AVENTURA);
    await cambiarModo(page, MODOS.CASA);
    await expect.poll(() => videoEncendido(page), { timeout: 15_000, message: 'tras un cambio de verdad, hijo2 sin elemento' }).toBe(false);
  });
});
