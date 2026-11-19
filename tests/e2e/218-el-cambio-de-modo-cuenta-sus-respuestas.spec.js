/**
 * 218 — El cambio de modo cuenta solo las respuestas a ese cambio
 *
 * POR QUE EXISTE
 *
 * El padre manda el cambio de modo a cada hijo con un `mensajeId` (`actualizarInterfazModo`, js/app.js), y cada hijo lo
 * devuelve en su `CAMBIO_MODO_ENTENDIDO` y su `CAMBIO_MODO_EFECTUADO`. El padre apunta la respuesta de un hijo solo si lleva
 * el `mensajeId` del cambio en curso: una que llega tarde de un cambio anterior no cuenta para este, y si el hijo no contesta
 * al de ahora, el padre espera su plazo y lo dice («Timeout esperando ENTENDIDO de: …»).
 *
 *   MR-1  Control: el hijo contesta con el `mensajeId` que recibió y el cambio acaba enseguida, sin avisos.
 *   MR-2  El hijo contesta con el `mensajeId` de otro cambio: no cuenta; el cambio sigue esperando y, al agotarse el plazo,
 *         el padre avisa de que ese hijo no contestó.
 *
 * El hijo es un marco vacío registrado en el bus del padre con un nombre propio (`falso`), y el cambio de modo, una llamada a
 * `actualizarInterfazModo` solo para él: así lo que contesta lo decide el test, y el resto del padre no se entera.
 *
 * ROJO ANTES QUE VERDE: con el padre contando las respuestas por quién contesta, sin mirar el `mensajeId`, cae MR-2 (la
 * respuesta del otro cambio cuenta y el cambio acaba enseguida). MR-1 pasa con los dos.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const OTRO = 'cambio-anterior';

/** Un marco vacío del mismo origen, registrado en el bus del padre como `falso`, que apunta los CAMBIO_MODO que le llegan. */
async function prepararMarcoFalso(page) {
  await page.addInitScript({ path: MAPLIBRE_STUB });
  await injectInitSpy(page);
  await stubCDNResources(page);
  await gotoAndWaitForFase1(page);
  await page.evaluate(() => new Promise((resolve) => {
    const el = document.createElement('iframe');
    el.name = 'falso';
    el.srcdoc = '<!doctype html><title>falso</title>';
    el.addEventListener('load', () => {
      globalThis.mensajeria.registrarIframe('falso', el);
      el.contentWindow.__cambios = [];
      el.contentWindow.addEventListener('message', (e) => { if (e.data?.tipo === 'SISTEMA.CAMBIO_MODO') el.contentWindow.__cambios.push(e.data.datos?.mensajeId); });
      resolve();
    }, { once: true });
    document.body.appendChild(el);
  }));
  return page.frames().find((f) => f.name() === 'falso');
}

/** El cambio de modo solo para `falso`; apunta cuándo acaba. */
const empezarCambio = (page) => page.evaluate(async () => {
  const { actualizarInterfazModo } = await import('./js/app.js');
  const { MODOS } = await import('./js/constants.js');
  globalThis.__inicio = Date.now();
  globalThis.__fin = null;
  actualizarInterfazModo({ hijosInicializados: new Set(['falso']) }, MODOS.AVENTURA).then(() => { globalThis.__fin = Date.now(); });
});

/** `falso` contesta, por el mismo camino que un hijo (postMessage a su padre, con su nombre de origen). */
const contestar = (falso, mensajeId) => falso.evaluate((id) => {
  for (const tipo of ['SISTEMA.CAMBIO_MODO_ENTENDIDO', 'SISTEMA.CAMBIO_MODO_EFECTUADO']) {
    globalThis.parent.postMessage({ tipo, origen: 'falso', destino: 'padre', id: `${tipo}-${Date.now()}`, timestamp: Date.now(), datos: { modo: 'aventura', mensajeId: id } }, globalThis.parent.location.origin);
  }
}, mensajeId);

const recibido = async (falso) => {
  await expect.poll(() => falso.evaluate(() => globalThis.__cambios.length), { timeout: 10_000, message: 'falso recibe el cambio de modo' }).toBeGreaterThan(0);
  return falso.evaluate(() => globalThis.__cambios.at(-1));
};

test.describe('MR — el cambio de modo cuenta solo las respuestas a ese cambio', () => {
  test('MR-1. Control: con el mensajeId recibido, el cambio acaba enseguida y sin avisos', async ({ page }) => {
    const avisos = [];
    page.on('console', (m) => { if (m.type() === 'warning') avisos.push(m.text()); });
    const falso = await prepararMarcoFalso(page);
    await empezarCambio(page);
    await contestar(falso, await recibido(falso));
    await expect.poll(() => page.evaluate(() => globalThis.__fin && globalThis.__fin - globalThis.__inicio), { timeout: 4_000, message: 'acaba antes del plazo de ENTENDIDO (5 s)' })
      .toBeGreaterThan(0);
    expect(avisos.filter((t) => t.includes('Timeout esperando'))).toEqual([]);
  });

  test('MR-2. Con el mensajeId de otro cambio no cuenta: el cambio espera su plazo y avisa de que falso no contestó', async ({ page }) => {
    test.setTimeout(60_000);
    const avisos = [];
    page.on('console', (m) => { if (m.type() === 'warning') avisos.push(m.text()); });
    const falso = await prepararMarcoFalso(page);
    await empezarCambio(page);
    await recibido(falso);
    await contestar(falso, OTRO);
    // VENTANA-OBSERVACION: con las respuestas contadas, el cambio acabaría en milisegundos; a los 3 s tiene que seguir esperando
    await page.waitForTimeout(3_000);
    expect(await page.evaluate(() => globalThis.__fin), 'sigue esperando: la respuesta del otro cambio no cuenta').toBeNull();
    await expect.poll(() => avisos.some((t) => t.includes('Timeout esperando ENTENDIDO de: falso')), { timeout: 10_000, message: `avisos: ${avisos.join(' | ').slice(0, 300)}` })
      .toBe(true);
  });
});
