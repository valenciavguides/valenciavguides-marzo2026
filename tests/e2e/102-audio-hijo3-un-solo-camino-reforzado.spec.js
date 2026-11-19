'use strict';

/**
 * 102 — El audio llega a hijo3 con confirmación por los dos caminos del padre que lo entregan
 *
 * POR QUE EXISTE
 *
 * AUDIO.REPRODUCIR_REQUEST llega a hijo3 desde tres sitios:
 *   1. `_solicitarAudioParaParada()` (cada cambio de parada, NAVEGACION.CAMBIO_PARADA) — pasa por
 *      `_enviarAudioRequestConReintento()`: exige confirmación real de hijo3 (`enviarMensajeConConfirmacion`)
 *      y reintenta hasta MAX_REINTENTOS_ENVIO_AUDIO veces. De paso guarda el audio en el snapshot de recuperación.
 *   2. `_vv_afterHijoListo('hijo3', ...)` (recuperación tras recargarse hijo3) — reenvía el audio del snapshot por
 *      el mismo `_enviarAudioRequestConReintento()`.
 *   3. `DATOS.SOLICITAR_AUDIOS` (`js/controladores-padre.js`) — hijo3 pide un audioId concreto tras un cache-miss
 *      local; es la dirección inversa (la respuesta a su petición), no compite con los otros dos.
 *
 * Sin confirmación, un mensaje perdido (el iframe momentáneamente no listo, un postMessage descartado) dejaría
 * pending.audio en false para siempre, sin ninguna señal (el comentario de `_enviarAudioRequestConReintento`).
 *
 * AR-1  El cambio de parada entrega el audio con enviarMensajeConConfirmacion.
 * AR-2  La recuperación tras una recarga de hijo3 (_vv_afterHijoListo) también, con el audio que guardó el cambio
 *       de parada.
 *
 * ROJO ANTES QUE VERDE: AR-2 cae con el reenvío liso (`enviarMensaje`) de la recuperación; AR-1 es el camino de
 * siempre y hace de control.
 */

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const PARADA = { id: 'Av1-P-1', audio: 'audio-Av1-P-1-es' };

async function prepararPadreConAventura(page) {
  await page.addInitScript({ path: MAPLIBRE_STUB });
  await injectInitSpy(page);
  await stubCDNResources(page);
  await gotoAndWaitForFase1(page);
  const ok = await page.evaluate(async () => {
    globalThis.aventuraSeleccionada = 'Aventura1';
    globalThis.idiomaSeleccionado = 'es';
    return globalThis.__cargarDatosAventuraDiferidos();
  });
  expect(ok, 'la fase 2 de Aventura1 en español').toBe(true);
}

/** Sustituye enviarMensajeConConfirmacion por un espía que contesta bien y apunta los audios que entrega a hijo3. */
const espiarConfirmados = (page) => page.evaluate(() => {
  globalThis.__audiosConfirmados102 = [];
  globalThis.__envioOriginal102 = globalThis.enviarMensajeConConfirmacion;
  globalThis.enviarMensajeConConfirmacion = (m) => {
    if (m?.tipo === 'AUDIO.REPRODUCIR_REQUEST' && m?.destino === 'hijo3') globalThis.__audiosConfirmados102.push(m.datos?.audioId ?? null);
    return Promise.resolve({ exito: true });
  };
});
const confirmados = (page) => page.evaluate(() => globalThis.__audiosConfirmados102);

test.describe('AR — Audio a hijo3, con confirmación por los dos caminos del padre', () => {
  test.beforeEach(async ({ page }) => { await prepararPadreConAventura(page); });

  test('AR-1. El cambio de parada entrega el audio con enviarMensajeConConfirmacion', async ({ page }) => {
    await espiarConfirmados(page);
    await page.evaluate((i) => globalThis.mensajeria.despacharLocal({ tipo: 'NAVEGACION.CAMBIO_PARADA', datos: { idPunto: i } }), PARADA.id);
    await expect.poll(() => confirmados(page), { timeout: 15_000 }).toEqual([PARADA.audio]);
  });

  test('AR-2. La recuperación tras una recarga de hijo3 reenvía el audio con enviarMensajeConConfirmacion', async ({ page }) => {
    await espiarConfirmados(page);
    // El cambio de parada deja el audio en el snapshot de recuperación.
    await page.evaluate((i) => globalThis.mensajeria.despacharLocal({ tipo: 'NAVEGACION.CAMBIO_PARADA', datos: { idPunto: i } }), PARADA.id);
    await expect.poll(() => confirmados(page), { timeout: 15_000, message: 'control: el cambio de parada lo entrega' }).toEqual([PARADA.audio]);
    await page.evaluate(async () => {
      globalThis.estadoPadre.modo = globalThis.estadoPadre.modo || {};
      globalThis.estadoPadre.modo.actual = globalThis.MODOS.AVENTURA;
      globalThis._vv_beforeHijoReload('hijo3');
      await globalThis._vv_afterHijoListo('hijo3');
    });
    await expect.poll(() => confirmados(page), { timeout: 15_000 }).toEqual([PARADA.audio, PARADA.audio]);
  });
});
