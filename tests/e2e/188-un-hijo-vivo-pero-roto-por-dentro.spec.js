/**
 * 188 — Un hijo vivo pero roto por dentro: la autocomprobación, en la aplicación de verdad (estudio K-70 y K-198)
 *
 * POR QUE EXISTE
 *
 * El supervisor recargaba a un hijo que dejaba de contestar al latido, pero no a uno que contestaba y estaba roto por
 * dentro: un botón que se había quedado sin conectar, por ejemplo. hijo2 conecta los seis botones de su columna con `?.`,
 * así que uno que falte (un nombre cambiado en el HTML y no en el código) se salta sin error, hijo2 dice «preparado» y
 * ese botón no hace nada. Ahora cada marco declara su montaje (sus handlers, sus botones y piezas, su interfaz a la vista
 * tras la confirmación), el bus contesta el latido con `{ latido, timestamp, sano, problemas }`, y sin el montaje entero
 * no se dice «preparado». El usuario pidió comprobar que de verdad funciona: este spec lo mira en el padre real.
 *
 *   RO-1  Control y forma: cada hijo contesta al latido con la misma forma (`latido`, `timestamp`, `sano`, `problemas`),
 *         entero, y `latido` es el del latido al que contesta.
 *   RO-2  Roto después de arrancar: se le quita a hijo2 el botón del vídeo; contesta «no estoy entero: falta el botón del
 *         vídeo», la consola lo dice, y a los tres latidos el supervisor lo recarga; recargado, vuelve a estar entero.
 *   RO-3  Roto al arrancar: hijo2 con el botón del vídeo con otro nombre no dice «preparado», y la consola dice qué falta.
 *   RO-4  La selección con un botón que llama a una función que no existe (el nombre mal escrito en su `onclick`): no dice
 *         «preparado», y la consola nombra la función.
 *
 * ROJO ANTES QUE VERDE: con los handlers del latido de cada hijo, RO-1 cae (seis formas distintas, sin `sano`), RO-2 cae
 * (hijo2 sigue contestando «vivo» y no se recarga) y RO-3 y RO-4 caen (dicen «preparado» igual).
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre, elegirIdioma } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const HIJOS_CARGADOS = ['seleccion', 'hijo1-opciones', 'hijo2', 'hijo3', 'hijo4', 'hijo6-chat'];
const frame = (page, nombre) => page.frames().find((f) => f.name() === nombre);

async function preparar(page, context) {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: 39.47876, longitude: -0.37626 });
  await page.addInitScript({ path: MAPLIBRE_STUB });
  await injectInitSpy(page);
  await stubCDNResources(page);
}

/** Sirve una página del proyecto con un cambio en su HTML: `[viejo, nuevo]`, que tiene que salir exactamente una vez. */
async function servirCambiada(page, patron, viejo, nuevo) {
  await page.route(patron, async (route) => {
    const respuesta = await route.fetch();
    const texto = await respuesta.text();
    const veces = texto.split(viejo).length - 1;
    if (veces !== 1) throw new Error(`«${viejo}» sale ${veces} veces en ${route.request().url()}`);
    await route.fulfill({ response: respuesta, body: texto.replace(viejo, nuevo) });
  });
}

test.describe('RO — un hijo vivo pero roto por dentro', () => {
  // RO-3 y RO-4 cambian el HTML de un hijo con page.route, que no ve lo que pide el service worker: sin él, la página va por la ruta.
  test.use({ serviceWorkers: 'block' });

  test('RO-1. Cada hijo contesta al latido con la misma forma, entero, y dice a qué latido contesta', async ({ page, context }) => {
    test.setTimeout(90_000);
    await preparar(page, context);
    await gotoAndWaitForFase1(page);
    await cargarHijosDelPadre(page);
    await page.waitForFunction((lista) => lista.every((id) => globalThis.estadoPadre?.hijosInicializados?.has(id)), HIJOS_CARGADOS, { timeout: 60_000 });

    const latido = await page.evaluate((lista) => {
      globalThis.__respuestasLatido = [];
      globalThis.addEventListener('message', (e) => {
        if (e.data?.tipo === 'SISTEMA.HEARTBEAT_RESPONSE') globalThis.__respuestasLatido.push({ origen: e.data.origen, datos: e.data.datos });
      });
      const t = Date.now();
      for (const id of lista) {
        globalThis.mensajeria.enviarMensaje({ tipo: globalThis.TIPOS_MENSAJE.SISTEMA.HEARTBEAT, destino: id, datos: { timestamp: t } });
      }
      return t;
    }, HIJOS_CARGADOS);

    await expect.poll(() => page.evaluate((t) => [...new Set(globalThis.__respuestasLatido.filter((r) => r.datos?.latido === t).map((r) => r.origen))].sort(), latido), {
      timeout: 5_000, message: 'cada hijo contesta a ESTE latido',
    }).toEqual([...HIJOS_CARGADOS].sort());
    const respuestas = await page.evaluate((t) => globalThis.__respuestasLatido.filter((r) => r.datos?.latido === t), latido);
    for (const { origen, datos } of respuestas) {
      expect(Object.keys(datos).sort(), `${origen}: la misma forma que los demás`).toEqual(['latido', 'problemas', 'sano', 'timestamp']);
      expect({ sano: datos.sano, problemas: datos.problemas }, `${origen}: entero`).toEqual({ sano: true, problemas: [] });
    }
  });

  test('RO-2. Roto después de arrancar: hijo2 sin su botón del vídeo lo dice, y el supervisor lo recarga a los tres latidos', async ({ page, context }) => {
    test.setTimeout(120_000);
    const errores = [];
    page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
    await preparar(page, context);
    await gotoAndWaitForFase1(page);
    await cargarHijosDelPadre(page);
    await page.waitForFunction(() => globalThis.__vv_stateManager?.hijoEstaListo?.('hijo2') === true, null, { timeout: 60_000 });
    expect(errores.filter((t) => /hijo2.*no está entero/.test(t)), 'control: entero, nadie dice que le falte nada').toEqual([]);

    await frame(page, 'hijo2').evaluate(() => document.getElementById('btn-video').remove());
    await expect.poll(() => errores.some((t) => /hijo2 contesta al latido, pero no está entero: falta el botón del vídeo/.test(t)), {
      timeout: 15_000, message: 'hijo2 contesta, pero dice que no está entero y qué le falta',
    }).toBe(true);
    await expect.poll(() => errores.some((t) => /hijo2: contesta al latido pero no está entero \(falta el botón del vídeo\).*Se recarga su iframe/.test(t)), {
      timeout: 30_000, message: 'a los tres latidos, el supervisor lo recarga y dice por qué',
    }).toBe(true);
    await expect.poll(async () => frame(page, 'hijo2')?.evaluate(() => !!document.getElementById('btn-video')).catch(() => false), {
      timeout: 60_000, message: 'recargado, el botón vuelve a estar',
    }).toBe(true);
    await page.waitForFunction(() => globalThis.__vv_stateManager?.hijoEstaListo?.('hijo2') === true, null, { timeout: 60_000 });
  });

  test('RO-3. Roto al arrancar: hijo2 con el botón del vídeo con otro nombre no dice «preparado», y la consola dice qué falta', async ({ page, context }) => {
    test.setTimeout(90_000);
    const errores = [];
    page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
    await preparar(page, context);
    await servirCambiada(page, '**/coordenadas-hijo2.html*', 'id="btn-video"', 'id="btn-video-con-otro-nombre"');
    await gotoAndWaitForFase1(page);
    // cargarHijosDelPadre espera a que todos completen el apretón de manos, y hijo2 no lo completa: la carga se lanza sin esperarla.
    await elegirIdioma(page);
    await page.evaluate(() => { void globalThis.cargarRestoDeiframes(); });
    await page.waitForFunction(() => globalThis.estadoPadre?.hijosPreparados?.has('hijo3'), null, { timeout: 60_000 });
    await expect.poll(() => errores.some((t) => /hijo2 no dice «preparado»: no está entero \(falta el botón del vídeo\)/.test(t)), {
      timeout: 15_000, message: 'hijo2 no dice «preparado», y la consola dice qué le falta',
    }).toBe(true);
    expect(await page.evaluate(() => globalThis.estadoPadre?.hijosPreparados?.has('hijo2') === true), 'el padre no ha recibido su «preparado»').toBe(false);
    expect(await page.evaluate(() => globalThis.estadoPadre?.hijosPreparados?.has('hijo3') === true), 'control: los demás, sí').toBe(true);
  });

  test('RO-4. La selección con un botón cuya función no existe no dice «preparado», y la consola nombra la función', async ({ page, context }) => {
    test.setTimeout(60_000);
    const errores = [];
    page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
    await preparar(page, context);
    await servirCambiada(page, '**/En-busca-del-tesoro.html*', 'onclick="confirmarIdioma()"', 'onclick="confirmarIdiomaMalEscrita()"');
    await page.goto('/codigo-padre.html');
    await expect.poll(() => errores.some((t) => /seleccion no dice «preparado».*un botón del HTML llama a confirmarIdiomaMalEscrita, que no existe/.test(t)), {
      timeout: 30_000, message: 'la selección no dice «preparado», y la consola nombra la función que falta',
    }).toBe(true);
    expect(await page.evaluate(() => globalThis.estadoPadre?.hijosPreparados?.has('seleccion') === true), 'el padre no ha recibido su «preparado»').toBe(false);
  });
});
