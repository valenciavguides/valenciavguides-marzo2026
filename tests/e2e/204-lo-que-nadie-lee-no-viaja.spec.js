/**
 * 204 — Lo que nadie lee no viaja ni se guarda (el número de un elemento, primer paso)
 *
 * POR QUE EXISTE
 *
 * El número de un elemento viajaba con muchos nombres, y en varios mensajes iban campos que ningún receptor lee: medido por
 * el extractor de cargas (tools/estudio-caminos/extract-payload.cjs), leído entero cada receptor y apuntado en ejecución
 * por todos los caminos de la aventura. Antes de dejar una sola casilla para el número, sale lo que no lee nadie:
 *
 *   LN-1  AUDIO.REPRODUCIR_REQUEST no lleva `contexto` (hijo3 no lo lee; tenía tres formas: `{ parada, tipo }` al activar un
 *         elemento, `'progresion_aventura'` en la reanudación y `{ motivo: 'solicitud_hijo' }` al pedirlo hijo3), por los
 *         tres caminos que lo mandan. Control: los tres llegan, con el audio del elemento.
 *   LN-2  NAVEGACION.GPS.ACTIVAR («avanzar», de hijo2) no lleva datos: el padre no lee `activar`, `idParada` ni
 *         `distancia`. Control: la pulsación llega al padre.
 *   LN-3  El registro de un elemento completado es `{ origen, causa, timestamp }`, en memoria y en el dispositivo: sin el
 *         `padreId` fabricado (`padre-Av1-P-1`, que no es la clave de ningún elemento), sin el id repetido (ya es la clave)
 *         y sin las coordenadas y la distancia, que nadie pasaba. Control: el elemento queda completado, con su id de clave.
 *   LN-4  El fuera de rango que apunta el padre no guarda de qué elemento es (solo se escribía): es siempre del actual,
 *         porque el de otro no se apunta y al cambiar de elemento se olvida. Control: se apunta.
 *   LN-5  El cambio de parada contesta `{ exito: true }`: de su respuesta solo se lee `exito` (o el error).
 *   LN-6  El padre no publica `resolverIdsParada` en globalThis: no la lee nadie. Control: la línea de al lado
 *         (`retryUntilAvailable`) sigue publicada.
 *
 * ROJO ANTES QUE VERDE: con el código anterior caen los seis; los controles pasan antes y después.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

// Aventura1 (js/coordenadas-aventuras.js): el punto de inicio y la parada 1, con su audio en español.
const INICIO = { id: 'Av1-P-0', lat: 39.47876, lng: -0.37626 };
const PARADA = { id: 'Av1-P-1', audio: 'audio-Av1-P-1-es' };

const marcoDe = (page, nombre) => page.frames().find((f) => f.name() === nombre);

/** Apunta, dentro de un marco, los datos de cada mensaje de un tipo que le llega; devuelve con qué leerlos. */
async function escuchar(marco, tipo) {
  await marco.evaluate((t) => {
    globalThis.__recibidos204 = globalThis.__recibidos204 || {};
    globalThis.__recibidos204[t] = [];
    globalThis.addEventListener('message', (e) => {
      if (e.data?.tipo === t) globalThis.__recibidos204[t].push(e.data.datos ?? null);
    });
  }, tipo);
  return () => marco.evaluate((t) => globalThis.__recibidos204[t], tipo);
}

/** Un mensaje que manda un hijo al padre, por el bus de ese hijo. */
const desdeHijo = (page, hijo, tipo, datos) => page.evaluate(({ hijo, tipo, datos }) =>
  document.getElementById(hijo).contentWindow.mensajeria.enviarMensajeConConfirmacion({ tipo, destino: 'padre', datos, timeout: 15_000 }), { hijo, tipo, datos });

const activar = (page, id) => page.evaluate((i) => globalThis.mensajeria.despacharLocal({ tipo: 'NAVEGACION.CAMBIO_PARADA', datos: { paradaId: i } }), id);

test.describe('LN — Lo que nadie lee no viaja ni se guarda', () => {
  test.beforeEach(async ({ page, context }) => {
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
    });
    await cargarHijosDelPadre(page);
    await page.waitForFunction(() => ['hijo2', 'hijo3', 'hijo4'].every((h) => globalThis.estado?.hijosInicializados?.has(h)), null, { timeout: 90_000 });
    // AVENTURA: el elemento actual es el punto de inicio.
    await page.evaluate(() => globalThis.mensajeria.despacharLocal({ tipo: 'SISTEMA.CAMBIO_MODO', datos: { modo: 'aventura' } }));
    await expect.poll(() => page.evaluate(() => globalThis.estado.elementoActual?.parada_id), { timeout: 15_000 }).toBe(INICIO.id);
  });

  test('LN-1. AUDIO.REPRODUCIR_REQUEST no lleva contexto, por los tres caminos que lo mandan', async ({ page }) => {
    const leer = await escuchar(marcoDe(page, 'hijo3'), 'AUDIO.REPRODUCIR_REQUEST');
    const delAudio = async () => (await leer()).filter((d) => d?.audioId === PARADA.audio);

    // Al activar un elemento.
    expect((await activar(page, PARADA.id))?.exito, 'precondición: la parada 1 se activa').toBe(true);
    await expect.poll(async () => (await delAudio()).length, { timeout: 15_000, message: 'control: el audio de la parada llega a hijo3' }).toBe(1);
    // La reanudación (solicitarAudioAHijo3, cuando el cambio de parada no está para pedirlo).
    await page.evaluate((a) => globalThis.solicitarAudioAHijo3(a), PARADA.audio);
    await expect.poll(async () => (await delAudio()).length, { timeout: 15_000, message: 'control: el de la reanudación también' }).toBe(2);
    // hijo3 lo pide porque no lo tiene (DATOS.SOLICITAR_AUDIOS, js/controladores-padre.js).
    await desdeHijo(page, 'hijo3', 'DATOS.SOLICITAR_AUDIOS', { audioId: PARADA.audio });
    await expect.poll(async () => (await delAudio()).length, { timeout: 15_000, message: 'control: y el que pide hijo3' }).toBe(3);

    expect((await delAudio()).map((d) => Object.keys(d).includes('contexto')), 'ninguno lleva contexto').toEqual([false, false, false]);
  });

  test('LN-2. «Avanzar» (NAVEGACION.GPS.ACTIVAR) llega al padre sin datos', async ({ page }) => {
    const leer = await escuchar(page.mainFrame(), 'NAVEGACION.GPS.ACTIVAR');
    // El padre le enciende el botón a hijo2 con su mensaje de siempre, y se pulsa.
    await page.evaluate(() => globalThis.mensajeria.enviarMensaje({ tipo: 'CONTROL.HABILITAR', destino: 'hijo2', datos: { control: 'btnAvanzar', razon: 'elemento_completado' } }));
    const hijo2 = marcoDe(page, 'hijo2');
    await hijo2.waitForFunction(() => document.getElementById('btn-avanzar')?.disabled === false, null, { timeout: 15_000 });
    // El clic, al listener del botón: sin la activación de la selección, la interfaz de la aventura no se ha enseñado.
    await hijo2.locator('#btn-avanzar').dispatchEvent('click');
    await expect.poll(async () => (await leer()).length, { timeout: 15_000, message: 'control: la pulsación llega al padre' }).toBe(1);
    expect(Object.keys((await leer())[0] ?? {}), 'sin activar, idParada ni distancia').toEqual([]);
  });

  test('LN-3. El registro de un elemento completado es { origen, causa, timestamp }, en memoria y en el dispositivo', async ({ page }) => {
    await page.evaluate((id) => globalThis.marcarParadaCompletada({ paradaId: id, origen: 'spec-204', causa: 'audio_reto' }), PARADA.id);
    const visto = await page.evaluate((id) => {
      const enMemoria = globalThis.estado.paradasCompletadas?.get?.(id) ?? null;
      const guardado = (globalThis.almacen.local.leerJSON('vv_paradas_completadas') || []).find(([k]) => k === id)?.[1] ?? null;
      return {
        completada: globalThis.estado.paradasCompletadas?.has?.(id) === true,
        enMemoria: enMemoria && Object.keys(enMemoria).sort(),
        guardado: guardado && Object.keys(guardado).sort(),
      };
    }, PARADA.id);
    expect(visto.completada, 'control: la parada queda completada, con su id de clave').toBe(true);
    expect(visto.enMemoria, 'en memoria').toEqual(['causa', 'origen', 'timestamp']);
    expect(visto.guardado, 'en el dispositivo').toEqual(['causa', 'origen', 'timestamp']);
  });

  test('LN-4. El fuera de rango que apunta el padre no guarda de qué elemento es', async ({ page }) => {
    await desdeHijo(page, 'hijo2', 'NAVEGACION.USUARIO_FUERA_RANGO', { distancia: 300, franja: 'lejos', elementoMasCercano: INICIO.id, timestamp: Date.now() });
    await expect.poll(() => page.evaluate(() => globalThis.estado.usuarioFueraRango?.activo), { timeout: 10_000, message: 'control: el padre lo apunta' }).toBe(true);
    expect(await page.evaluate(() => Object.keys(globalThis.estado.usuarioFueraRango).sort())).toEqual(['activo', 'distancia', 'franja', 'timestamp']);
  });

  test('LN-5. El cambio de parada contesta { exito: true }', async ({ page }) => {
    expect(await activar(page, PARADA.id)).toEqual({ exito: true });
  });

  test('LN-6. El padre no publica resolverIdsParada', async ({ page }) => {
    expect(await page.evaluate(() => typeof globalThis.retryUntilAvailable), 'control: la de al lado sigue publicada').toBe('function');
    expect(await page.evaluate(() => typeof globalThis.resolverIdsParada)).toBe('undefined');
  });
});
