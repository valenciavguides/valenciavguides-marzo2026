/**
 * 39-flujo-completo-parada-reto-tramo.spec.js
 *
 * Flujo completo real, encadenando piezas que también se prueban por separado — Av1-P-0 (inicio, con reto R3-Av1-es) ->
 * Av1-TR-1 (tramo) -> Av1-P-1 (parada, con reto R4-Av1-es): llegada GPS real, fin de audio real habilita el reto,
 * RETO.COMPLETADO real cierra la parada entera (llegada+audio+reto) y elige el cartel correcto según qué sigue
 * (inicio-tramo cuando el siguiente elemento es un tramo, nunca el de transición genérico), y la llegada al final de un
 * tramo caminado se detecta bajo el padreid del propio tramo.
 *
 * Usa siempre los caminos reales: el padre con sus hijos (cargarHijosDelPadre), SISTEMA.CAMBIO_MODO y
 * NAVEGACION.CAMBIO_PARADA despachados al padre con despacharLocal, cada lectura por
 * funcionesMapa.procesarPosicionGPSParaAventura (la llegada la da hijo2) y auto-postMessage al propio padre para
 * AUDIO.FIN_REPRODUCCION/RETO.COMPLETADO (self-message: el padre acepta sus propios mensajes, event.source === window).
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

// Coordenadas reales (js/coordenadas-aventuras.js).
const P0 = { id: 'Av1-P-0', padreid: 'padre-P0', lat: 39.478760, lng: -0.376260 };
const P1 = { id: 'Av1-P-1', padreid: 'padre-P1', lat: 39.47959, lng: -0.37583 };
const TR1 = { id: 'Av1-TR-1' };

function puntoADistancia(lat, lng, metros, rumboDeg) {
  const R = 6371000;
  const brng = rumboDeg * Math.PI / 180;
  const lat1 = lat * Math.PI / 180, lng1 = lng * Math.PI / 180;
  const lat2 = Math.asin(Math.sin(lat1) * Math.cos(metros / R) + Math.cos(lat1) * Math.sin(metros / R) * Math.cos(brng));
  const lng2 = lng1 + Math.atan2(Math.sin(brng) * Math.sin(metros / R) * Math.cos(lat1), Math.cos(metros / R) - Math.sin(lat1) * Math.sin(lat2));
  return { lat: lat2 * 180 / Math.PI, lng: lng2 * 180 / Math.PI };
}

/** El padre con sus hijos, en AVENTURA. Devuelve los logs de la página, desde aquí. */
async function prepararEscenario(page) {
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
  await page.evaluate(() => globalThis.mensajeria.despacharLocal({ tipo: 'SISTEMA.CAMBIO_MODO', datos: { modo: 'aventura' } }));
  await expect.poll(() => page.evaluate(() => globalThis.estadoPadre.modo?.actual), { timeout: 15_000 }).toBe('aventura');
  return logs;
}

/** Activa `id` por su cambio de parada y espera a que hijo2 lo tome (lo dice en su log, después de tomarlo). */
async function activar(page, logs, id, tipo) {
  const r = await page.evaluate((i) => globalThis.mensajeria.despacharLocal({ tipo: 'NAVEGACION.CAMBIO_PARADA', datos: { idPunto: i } }), id);
  expect(r?.exito, `${id} tiene que activarse: ${JSON.stringify(r)}`).toBe(true);
  await expect.poll(() => logs.some((l) => l.includes(`[hijo2][CAMBIO_PARADA] parada=${id} tipo=${tipo}`)), { timeout: 10_000, message: `hijo2 toma ${id}` }).toBe(true);
}

// Cada lectura con su hora, como la trae un GPS (Position.timestamp): 30 s entre una y la siguiente, el tiempo de andar los
// 40 m entre las lecturas de FC-2 (el recorrido de un tramo juzga cada salto por su velocidad). El reloj va por delante del
// real: la lectura real del sensor emulado, más vieja que la referencia, no cuenta.
async function enviarLectura(page, coords) {
  await page.evaluate(async (c) => {
    globalThis.__horaGpsE2E = (globalThis.__horaGpsE2E ?? Date.now() + 5_000) + 30_000;
    await globalThis.funcionesMapa.procesarPosicionGPSParaAventura({
      coords: { latitude: c.lat, longitude: c.lng, accuracy: 8 },
      timestamp: globalThis.__horaGpsE2E,
    });
  }, coords);
}

async function autoPostMessagePadre(page, tipo, origen, datos) {
  await page.evaluate(({ tipo, origen, datos }) => {
    globalThis.postMessage({ tipo, origen, destino: 'padre', datos, timestamp: Date.now() }, globalThis.location.origin);
  }, { tipo, origen, datos });
}

async function leerEstado(page, expr) {
  return page.evaluate((expr) => {
    return new Function('estado', `return ${expr}`)(globalThis.estadoPadre);
  }, expr);
}

test.describe('FC — Flujo completo real (parada+reto -> tramo -> parada)', () => {
  test.beforeEach(async ({ page, context }) => {
    // Sin esto, el activarGPS()/watchPosition() real que dispara un CAMBIO_MODO a AVENTURA
    // se queda colgado para siempre en Firefox — ver 30-casa-no-fuga-aventura.spec.js
    // (CM-6) y la memoria feedback_e2e_geolocation_firefox.
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: 39.47876, longitude: -0.37626 });
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
  });

  test('FC-1. Av1-P-0: llegada + audio + reto completan la parada y muestran el cartel correcto', async ({ page }) => {
    const logs = await prepararEscenario(page);
    await activar(page, logs, P0.id, 'inicio');

    // 1. Llegada GPS real (mismo patrón que 21-llegada-ruido-gps.spec.js): la da hijo2 y el padre la apunta.
    await enviarLectura(page, P0);
    await enviarLectura(page, P0);
    await expect.poll(() => leerEstado(page, `estado.pendingCompleciones?.['${P0.padreid}']?.llegada`),
      { timeout: 10_000, message: 'La llegada real por GPS debe registrarse en pendingCompleciones' }).toBe(true);

    // 2. Fin de audio real -> habilita el reto. Se pregunta al sitio único que decide el botón de retos.
    expect(await page.evaluate(() => globalThis._retoBtnEncendido()), 'Antes de terminar el audio, el reto de la parada no se puede abrir').toBe(false);
    await autoPostMessagePadre(page, 'AUDIO.FIN_REPRODUCCION', 'hijo3', { audioId: 'audio-Av1-P-0-es', duracion: 42, timestamp: Date.now() });
    await expect.poll(() => page.evaluate(() => globalThis._retoBtnEncendido()),
      { timeout: 10_000, message: 'El reto debe quedar disponible tras terminar el audio de una parada con reto' }).toBe(true);

    // 3. Reto completado real -> debe completar la parada entera (llegada+audio+reto).
    // Los dos campos que hijo4 manda de verdad, y los únicos que el padre lee.
    await autoPostMessagePadre(page, 'RETO.COMPLETADO', 'hijo4', { retoId: 'R3-Av1-es', correcto: true });
    await expect.poll(() => leerEstado(page, `estado.paradasCompletadas?.has('${P0.id}')`),
      { timeout: 10_000, message: 'marcarParadaCompletada debe registrar Av1-P-0 tras llegada+audio+reto' }).toBe(true);
    expect(await leerEstado(page, 'estado.paradaListaParaAvanzar'), 'btnAvanzar debe quedar listo tras completar la parada en AVENTURA').toBe(true);

    // El siguiente elemento tras Av1-P-0 es un tramo -> debe mostrarse el cartel de
    // inicio de tramo (no el de transición genérico ni el de llegada a parada).
    await expect(page.locator('#cartel-inicio-tramo'), 'Al completarse una parada seguida de un tramo debe mostrarse el cartel de inicio de tramo').toHaveCount(1, { timeout: 10_000 });
    expect(await page.evaluate(() => !!document.getElementById('cartel-transicion')), 'No debe mostrarse el cartel de transición genérico cuando el siguiente elemento es un tramo').toBe(false);
  });

  test('FC-2. Tras avanzar al tramo Av1-TR-1 y caminar hasta Av1-P-1, la llegada a la siguiente parada se detecta', async ({ page }) => {
    const logs = await prepararEscenario(page);
    // Ir directo al tramo (no repetimos FC-1 completo) y confirmar el cambio real.
    await activar(page, logs, TR1.id, 'tramo');

    // La llegada al FINAL de un tramo se registra bajo el padreid del propio tramo (no
    // el de la parada siguiente) — intentarCompletarElemento() completa el tramo por
    // pending.audio && pending.llegada de ESA clave (codigo-padre.html, handler
    // NAVEGACION.CAMBIO_PARADA / intentarCompletarElemento).
    const padreidTramo = await leerEstado(page, 'estado.elementoActual?.padreid');
    expect(!padreidTramo, 'No se pudo resolver el padreid del tramo en este entorno').toBe(false);

    // Caminar el tramo: lecturas GPS aproximándose a Av1-P-1 (destino del tramo) desde
    // 120m hasta la diana.
    for (const metros of [120, 80, 40, 15, 0]) {
      const pt = metros === 0 ? P1 : puntoADistancia(P1.lat, P1.lng, metros, 45);
      await enviarLectura(page, pt);
    }
    await enviarLectura(page, P1);

    await expect.poll(() => leerEstado(page, `estado.pendingCompleciones?.['${padreidTramo}']?.llegada`),
      { timeout: 10_000, message: 'Caminar el tramo hasta su diana (Av1-P-1) debe registrar la llegada real bajo el padreid del tramo' }).toBe(true);
  });
});
