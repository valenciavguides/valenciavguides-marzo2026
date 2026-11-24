/**
 * 236 — Un hijo que vuelve de una recarga del supervisor recibe lo suyo como está ahora
 *
 * POR QUE EXISTE
 *
 * Cuando el supervisor del bus recarga a un hijo, el padre apunta quién se recarga (`_vv_beforeHijoReload`) y, cuando el hijo
 * vuelve a completar el apretón de manos, le devuelve lo suyo (`_vv_afterHijoListo`, guía §2.7a): el reloj a hijo1, el
 * elemento a hijo2, el audio a hijo3 y el reto a la vista a hijo4. Se lo devuelve como está AL VOLVER, decidiendo con el modo
 * de ese momento: mientras volvía pueden haber cambiado el modo (la entrada en AVENTURA) o el elemento (el usuario avanza con
 * hijo3 recargándose), y lo de cuando se recargó ya no le toca. Contra la aplicación de verdad, con la página del hijo retrasada
 * 25 s (page.route; el service worker, bloqueado: la recarga la serviría él y page.route no la vería).
 *
 *   RS-1  hijo2 se recarga antes de entrar en AVENTURA y vuelve después: recibe su elemento, el actual.
 *   RS-2  El usuario pasa del elemento A al B mientras hijo3 se recarga: hijo3 vuelve con el audio de B, no con el de A.
 *
 * ROJO ANTES QUE VERDE: con la foto tomada al recargar caen los dos: RS-1 (la foto decía «sin modo» y hijo2 volvía sin
 * elemento) y RS-2 (la foto llevaba el audio de A).
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const INICIO = { latitude: 39.47876, longitude: -0.37626 };
const RETRASO_MS = 25_000;

/** Retrasa RETRASO_MS la próxima petición de la página de un hijo, una vez que se active. */
async function retrasarPagina(page, fichero) {
  let activo = false;
  await page.route(`**/${fichero}*`, async (route) => {
    if (activo) {
      activo = false;
      await new Promise((r) => setTimeout(r, RETRASO_MS));
    }
    await route.continue();
  });
  return { activar: () => { activo = true; } };
}

async function arrancarConHijos(page, context) {
  // Antes del goto, para que el watchPosition real no se quede colgado en Firefox (spec 123).
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation(INICIO);
  await page.addInitScript({ path: MAPLIBRE_STUB });
  // Lo que le llega a cada documento de hijo2 y de hijo3 desde el padre, puesto antes que su propio código: también en el recargado.
  await page.addInitScript(() => {
    if (!/(coordenadas-hijo2|audio-hijo3)\.html/.test(location.pathname)) return;
    globalThis.__recibido = [];
    globalThis.addEventListener('message', (e) => {
      if (e.source !== globalThis.parent || !e.data?.tipo) return;
      globalThis.__recibido.push({ tipo: e.data.tipo, datos: e.data.datos });
    });
  });
  await injectInitSpy(page);
  await stubCDNResources(page);
  await gotoAndWaitForFase1(page);
  await page.evaluate(async () => {
    globalThis.aventuraSeleccionada = 'Aventura1';
    globalThis.idiomaSeleccionado = 'es';
    if (typeof globalThis.__cargarDatosAventuraDiferidos === 'function') await globalThis.__cargarDatosAventuraDiferidos();
  });
  await cargarHijosDelPadre(page);
  await page.waitForFunction(() => ['hijo1-opciones', 'hijo2', 'hijo3', 'hijo4', 'hijo6-chat'].every((h) => globalThis.estadoPadre?.hijosInicializados?.has(h)), null, { timeout: 90_000 });
}

/** El hijo deja de contestar (su documento pasa a about:blank) y se espera a que el supervisor empiece a recargarlo. */
async function caerYEsperarLaRecarga(page, hijo) {
  await page.evaluate((h) => {
    globalThis.__recargaEmpezada = null;
    const avisoOriginal = globalThis._vv_beforeHijoReload;
    globalThis._vv_beforeHijoReload = function (hijoId) {
      if (hijoId === h && globalThis.__recargaEmpezada === null) globalThis.__recargaEmpezada = Date.now();
      return avisoOriginal.apply(this, arguments);
    };
    document.getElementById(h).contentWindow.location.replace('about:blank');
  }, hijo);
  await expect.poll(() => page.evaluate(() => globalThis.__recargaEmpezada), { timeout: 60_000, message: `el supervisor recarga a ${hijo}` }).not.toBeNull();
}

const estaListo = (page, hijo) => page.evaluate((h) => globalThis.__vv_stateManager.hijoEstaListo(h), hijo);

/** Lo que le ha llegado al documento actual del hijo después de la confirmación de su apretón de manos, de un tipo. */
const trasLaConfirmacion = (page, hijo, tipo) => page.evaluate(([h, t]) => {
  const recibido = document.getElementById(h).contentWindow.__recibido || [];
  const confirmado = recibido.findIndex((m) => m.tipo === 'SISTEMA.PADRE_CONFIRMA_HIJO_LISTO');
  return confirmado < 0 ? [] : recibido.slice(confirmado + 1).filter((m) => m.tipo === t).map((m) => m.datos);
}, [hijo, tipo]);

const despacharParada = (page, idPunto) => page.evaluate((p) => globalThis.mensajeria.despacharLocal({ tipo: 'NAVEGACION.CAMBIO_PARADA', datos: { idPunto: p } }), idPunto);

test.describe('RS — Un hijo que vuelve de una recarga recibe lo suyo como está ahora', () => {
  test.use({ serviceWorkers: 'block' });

  test('RS-1. hijo2, recargado antes de entrar en AVENTURA y de vuelta después, recibe su elemento, el actual', async ({ page, context }) => {
    test.setTimeout(240_000);
    const retraso = await retrasarPagina(page, 'coordenadas-hijo2.html');
    await arrancarConHijos(page, context);

    retraso.activar();
    await caerYEsperarLaRecarga(page, 'hijo2');
    await page.evaluate(() => globalThis.mensajeria.despacharLocal({ tipo: 'SISTEMA.CAMBIO_MODO', datos: { modo: 'aventura' } }));
    const tras = await page.evaluate(() => ({ modo: globalThis.estadoPadre.modo?.actual, elemento: globalThis._idDelElementoActual?.() ?? null }));
    expect(await estaListo(page, 'hijo2'), 'precondición: hijo2 vuelve después de entrar en AVENTURA').toBe(false);
    expect(tras.modo, 'precondición: la entrada en AVENTURA se completa').toBe('aventura');
    expect(tras.elemento, 'precondición: la entrada deja un elemento actual').not.toBeNull();

    await expect.poll(() => estaListo(page, 'hijo2'), { timeout: 90_000, message: 'hijo2 vuelve' }).toBe(true);
    await expect.poll(async () => (await trasLaConfirmacion(page, 'hijo2', 'NAVEGACION.CAMBIO_PARADA')).map((d) => d?.idPunto), {
      timeout: 30_000, message: 'hijo2 recibe su elemento, el actual',
    }).toContain(tras.elemento);
  });

  test('RS-2. Si el elemento cambia mientras hijo3 se recarga, hijo3 vuelve con el audio del elemento actual', async ({ page, context }) => {
    test.setTimeout(240_000);
    const retraso = await retrasarPagina(page, 'audio-hijo3.html');
    await arrancarConHijos(page, context);
    await page.evaluate(() => globalThis.mensajeria.despacharLocal({ tipo: 'SISTEMA.CAMBIO_MODO', datos: { modo: 'aventura' } }));
    await expect.poll(() => page.evaluate(() => globalThis.estadoPadre.modo?.actual), { timeout: 30_000 }).toBe('aventura');

    const A = 'Av1-TR-1';
    const B = 'Av1-P-1';
    const audioDe = (p) => page.evaluate((x) => globalThis.filaPorPunto(x)?.audio_id ?? null, p);
    const audioA = await audioDe(A);
    const audioB = await audioDe(B);
    expect(Boolean(audioA && audioB && audioA !== audioB), `precondición: A y B tienen audios distintos (${audioA}, ${audioB})`).toBe(true);

    expect((await despacharParada(page, A))?.exito, `el elemento ${A} se activa`).toBe(true);
    await expect.poll(async () => page.evaluate(() => (document.getElementById('hijo3').contentWindow.__recibido || [])
      .filter((m) => m.tipo === 'AUDIO.REPRODUCIR_REQUEST').map((m) => m.datos?.audioId)), { timeout: 15_000, message: 'hijo3 recibe el audio de A' }).toContain(audioA);

    retraso.activar();
    await caerYEsperarLaRecarga(page, 'hijo3');
    expect((await despacharParada(page, B))?.exito, `el elemento ${B} se activa`).toBe(true);
    expect(await estaListo(page, 'hijo3'), 'precondición: B se activa con hijo3 recargándose').toBe(false);

    await expect.poll(() => estaListo(page, 'hijo3'), { timeout: 90_000, message: 'hijo3 vuelve' }).toBe(true);
    await expect.poll(async () => (await trasLaConfirmacion(page, 'hijo3', 'AUDIO.REPRODUCIR_REQUEST')).map((d) => d?.audioId), {
      timeout: 30_000, message: 'hijo3 vuelve con el audio de B, el elemento actual, y no con el de A',
    }).toEqual([audioB]);
  });
});
