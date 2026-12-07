/**
 * 226 — En la pantalla principal solo se acerca el mapa, nunca la página entera
 *
 * POR QUE EXISTE
 *
 * Un pellizco o un Ctrl+rueda sobre los botones, el logo o las barras de la pantalla principal acercaban la página entera,
 * con los botones de los hijos. El usuario quiere que solo se acerque el mapa. Cada documento de la pantalla principal
 * (el padre y sus hijos 1 a 5) carga js/sin-zoom-de-pagina.js, que deja sin su acción por defecto el movimiento de dos
 * dedos, los gestos de Safari y el Ctrl+rueda; el mapa los lee igual y hace su propio zoom.
 *
 * Lo que se mide aquí es eso, el gesto sin su acción por defecto, documento por documento. El zoom de la página no lo
 * produce un pellizco sintético en un navegador sin pantalla (medido: tampoco en una página sencilla, donde sí debería),
 * así que el efecto se mira en el dispositivo.
 *
 *   ZP-1  En el padre y en hijo1 a hijo5, un movimiento de dos dedos, un gesto de Safari y un Ctrl+rueda quedan sin su
 *         acción por defecto; uno de un dedo y una rueda sin Ctrl la conservan (control).
 *   ZP-2  En la selección y en el asistente (hijo6), los tres la conservan: allí la página se puede acercar.
 *
 * Los toques se mandan como eventos con sus dedos (helpers/toques.js), igual en los cuatro navegadores.
 *
 * ROJO ANTES QUE VERDE: sin el módulo cae ZP-1 en los seis documentos; ZP-2 pasa antes y después.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');
const { tocar } = require('./helpers/toques');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

test.use({ hasTouch: true });

/** En el documento de `marco`: si cada gesto queda sin su acción por defecto. */
const gestos = async (marco) => {
  const otros = await marco.evaluate(() => {
    const cancelado = (evento) => { document.body.dispatchEvent(evento); return evento.defaultPrevented; };
    return {
      gestoSafari: cancelado(new Event('gesturestart', { bubbles: true, cancelable: true })),
      ctrlRueda: cancelado(new WheelEvent('wheel', { ctrlKey: true, deltaY: -100, bubbles: true, cancelable: true })),
      rueda: cancelado(new WheelEvent('wheel', { deltaY: -100, bubbles: true, cancelable: true })),
    };
  });
  return {
    dosDedos: await tocar(marco, 'touchmove', [{ clientX: 50, clientY: 100 }, { clientX: 150, clientY: 100 }], 'body'),
    unDedo: await tocar(marco, 'touchmove', [{ clientX: 50, clientY: 100 }], 'body'),
    ...otros,
  };
};

test.describe('ZP — En la pantalla principal solo se acerca el mapa', () => {
  test.beforeEach(async ({ page, context }) => {
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: 39.47876, longitude: -0.37626 });
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
    await page.evaluate(async () => {
      globalThis.aventuraSeleccionada = 'Aventura1';
      globalThis.idiomaSeleccionado = 'es';
      if (typeof globalThis.__cargarDatosAventuraDiferidos === 'function') await globalThis.__cargarDatosAventuraDiferidos();
    });
    // Con hijo5 (el modo desarrollador lo carga): los seis documentos de la pantalla principal.
    await cargarHijosDelPadre(page, { casa: true });
    await page.waitForFunction(() => ['hijo1-opciones', 'hijo2', 'hijo3', 'hijo4', 'hijo5'].every((h) => globalThis.estadoPadre?.hijosInicializados?.has(h)), null, { timeout: 90_000 });
  });

  test('ZP-1. En el padre y en hijo1 a hijo5, los gestos que acercan la página no hacen su acción', async ({ page }) => {
    const documentos = { padre: page.mainFrame() };
    for (const n of ['hijo1-opciones', 'hijo2', 'hijo3', 'hijo4', 'hijo5']) documentos[n] = page.frames().find((f) => f.name() === n);
    for (const [nombre, marco] of Object.entries(documentos)) {
      expect(!marco, `precondición: el documento de ${nombre} está cargado`).toBe(false);
      expect(await gestos(marco), nombre).toEqual({ dosDedos: true, gestoSafari: true, ctrlRueda: true, unDedo: false, rueda: false });
    }
  });

  test('ZP-2. En la selección y en el asistente, la página se puede acercar', async ({ page }) => {
    for (const n of ['seleccion', 'hijo6-chat']) {
      const marco = page.frames().find((f) => f.name() === n);
      expect(!marco, `precondición: el documento de ${n} está cargado`).toBe(false);
      expect(await gestos(marco), n).toEqual({ dosDedos: false, gestoSafari: false, ctrlRueda: false, unDedo: false, rueda: false });
    }
  });
});
