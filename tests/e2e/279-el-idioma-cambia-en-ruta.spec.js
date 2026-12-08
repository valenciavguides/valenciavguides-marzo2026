/**
 * 279 — El idioma de la aventura cambia en ruta
 *
 * POR QUE EXISTE
 *
 * El idioma se puede cambiar en cualquier momento de la ruta, después de pagar. Lo hecho va por punto y no por idioma (la
 * ficha del elemento, los completados, lo andado de un tramo), y el idioma de la aventura vive en un solo sitio, la aventura
 * guardada (`vv_aventura_iniciada.idioma`): al reabrir la app se sigue en el último idioma elegido, con su progreso. El
 * progreso guardado (`vv_progreso`) no lleva idioma, y si lo trae (de una versión anterior) la reanudación no lo mira.
 *
 *   IR-1  Al reabrir con la aventura guardada en inglés y un progreso de una sesión en español, se reanuda en inglés en el
 *         elemento guardado: el progreso no se descarta por su idioma.
 *   IR-2  Control: un progreso de otra aventura sí se descarta, y se sigue desde la parada por defecto.
 *   IR-3  Al recargarse hijo3 con el audio sonando, el padre lo da por pausado (el reproductor se va con el hijo3 que se
 *         recarga); al recargarse otro hijo, el audio sigue como estaba.
 *
 * ROJO ANTES QUE VERDE (medido en chromium): con el padre anterior caen IR-1 (el progreso en español se descarta) e IR-3
 * (el audio sigue «sonando»); IR-2 pasa.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

/** El elemento en curso del padre y el idioma de la aventura. */
const enCurso = (page) => page.evaluate(() => ({
  elemento: globalThis._idDelElementoActual?.() ?? null,
  idioma: globalThis.idiomaSeleccionado ?? null,
}));

/** El id del inicio de la Aventura1, del mismo módulo que usa el padre. */
const idDelInicio = (page) => page.evaluate(async () => {
  const { DATOS_PADRE } = await import('/js/aventuras-ID-padre.js');
  return DATOS_PADRE.Aventura1.en.elementosIDpadre.find((x) => x.tipo === 'inicio')?.parada_id ?? null;
});

/**
 * Escribe en el dispositivo la Aventura1 guardada en `idioma`, de hace un minuto, con el progreso dado; recarga y pulsa
 * «Continuar» en el diálogo de reanudación, que carga los hijos reales y restaura.
 */
async function reanudarCon(page, idioma, progreso) {
  await page.evaluate(({ i, p }) => {
    const hace = Date.now() - 60_000;
    localStorage.setItem('vv_aventura_iniciada', JSON.stringify({ aventura: 'Aventura1', idioma: i, modo: 'aventura', dev: false, timestamp: hace }));
    localStorage.setItem('vv_progreso', JSON.stringify({ ...p, timestamp: hace }));
    localStorage.setItem('vv_paradas_completadas', '[]');
    localStorage.setItem('vv_idioma', i);
  }, { i: idioma, p: progreso });
  const mensajes = [];
  page.on('console', (m) => mensajes.push(m.text()));
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#btn-continuar-aventura', { timeout: 60_000 });
  await page.evaluate(() => document.getElementById('btn-continuar-aventura').click());
  await expect.poll(() => mensajes.some((t) => /Progreso restaurado|Sin progreso previo, usando parada por defecto/.test(t)),
    { timeout: 90_000, message: 'la reanudación termina de restaurar' }).toBe(true);
}

/** Lo esperado, en cuanto llega y ya asentado (el cambio de parada restaurado corre por el bus). */
async function esperarEnCurso(page, esperado, mensaje) {
  await expect.poll(() => enCurso(page), { timeout: 20_000, message: mensaje }).toEqual(esperado);
  // VENTANA-OBSERVACION: el CAMBIO_PARADA restaurado se despacha por el bus después de restaurar; se le deja terminar.
  await page.waitForTimeout(1_500);
  expect(await enCurso(page), `${mensaje} (y sigue así)`).toEqual(esperado);
}

test.describe('IR — el idioma de la aventura cambia en ruta', () => {
  test.beforeEach(async ({ page, context }) => {
    // Antes del goto: el seguimiento GPS real arranca al entrar en AVENTURA.
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: 39.47959, longitude: -0.37583 });
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
  });

  test('IR-1. Reabrir en inglés con un progreso de una sesión en español reanuda en inglés, en el elemento guardado', async ({ page }) => {
    await reanudarCon(page, 'en', { elementoActualId: 'Av1-P-3', aventura: 'Aventura1', idioma: 'es', tramoSkipsUsados: 0 });
    await esperarEnCurso(page, { elemento: 'Av1-P-3', idioma: 'en' }, 'el elemento guardado, en el idioma de la aventura guardada');
  });

  test('IR-2. Control: un progreso de otra aventura se descarta', async ({ page }) => {
    const inicio = await idDelInicio(page);
    expect(inicio, 'la Aventura1 tiene inicio').toBeTruthy();
    await reanudarCon(page, 'en', { elementoActualId: 'Av2-P-3', aventura: 'Aventura2', tramoSkipsUsados: 0 });
    await esperarEnCurso(page, { elemento: inicio, idioma: 'en' }, 'sigue desde la parada por defecto');
  });

  test('IR-3. hijo3 recargado con el audio sonando: el padre lo da por pausado; otro hijo recargado no lo toca', async ({ page }) => {
    await page.waitForFunction(() => typeof globalThis._vv_beforeHijoReload === 'function', null, { timeout: 20_000 });
    const r = await page.evaluate(() => {
      const ep = globalThis.estadoPadre;
      ep.audioActual = { id: 'audio-de-prueba', estado: 'reproduciendo' };
      globalThis._vv_beforeHijoReload('hijo4');
      const trasHijo4 = ep.audioActual.estado;
      globalThis._vv_beforeHijoReload('hijo3');
      return { trasHijo4, trasHijo3: ep.audioActual.estado, id: ep.audioActual.id };
    });
    expect(r).toEqual({ trasHijo4: 'reproduciendo', trasHijo3: 'pausado', id: 'audio-de-prueba' });
  });
});
