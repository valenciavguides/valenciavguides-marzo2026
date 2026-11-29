/**
 * 213 — hijo5 recibe su estado al conectarse, como los demás hijos, y su marca sigue a lo que aplica el padre
 *
 * POR QUE EXISTE
 *
 * Cada hijo recibe del padre lo que le toca en el momento en que se conecta, al cargarse y cada vez que el supervisor del bus
 * lo recarga (su HIJO_LISTO: hijo3 el estado de su botón de retos, hijo2 su elemento…). hijo5, la herramienta del modo
 * desarrollo (§24), recibe así la lista de sus botones y la parada en la que está el padre, en un solo mensaje
 * (`NAVEGACION.LISTA_PARADAS`), y después cada cambio de parada por `NAVEGACION.CAMBIO_PARADA`, como los demás hijos,
 * también los que pide él: su marca sigue a lo que aplica el padre, no al toque.
 *
 *   HC-1  hijo5 recargado por el supervisor en AVENTURA tiene sus botones al volver a CASA: los de todos los puntos del
 *         recorrido, sin el «Esperando datos».
 *   HC-2  hijo5, al conectarse, marca la parada en la que está el padre.
 *   HC-3  Un toque que el padre no aplica no mueve la marca. Control: un toque que aplica la mueve a su botón.
 *   HC-4  Un cambio de modo de verdad deja hijo5 sin marca, como al padre sin elemento actual.
 *   HC-5  Control: reenviar el modo que ya hay (la rama «ya estamos» del cambio de modo) no quita la marca: el padre
 *         conserva su elemento.
 *   HC-6  La lista sale de un solo sitio del padre, y hijo5 ni la pide ni tiene su propio «al volver a la pestaña».
 *
 * ROJO ANTES QUE VERDE: con los cinco caminos de la lista (dos empujes del padre y tres peticiones de hijo5), la marca puesta
 * al tocar y la confirmación del mapa, caen HC-1 (0 botones: recargado en AVENTURA, hijo5 no pide la lista, y al volver a
 * CASA nada se la manda), HC-2 (la lista llega sin la parada actual), HC-3 (el toque marca su botón aunque el padre no lo
 * aplique), HC-4 (la marca de antes del cambio de modo se queda) y HC-6. HC-5 pasa con los dos: vigila que la marca no se
 * quite de más.
 *
 * Por los caminos reales: el padre con sus hijos, en CASA con el modo desarrollo (hijo5 a la vista); la recarga, como la
 * hace el supervisor (`recargarIframe`, js/mensajeria.js); el toque, con el botón de hijo5.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');

const RAIZ = path.join(__dirname, '..', '..');
const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

// Aventura1 (js/aventuras-ID-padre.js y js/coordenadas-aventuras.js).
const INICIO = { lat: 39.47876, lng: -0.37626 };
const PARADA = 'Av1-P-1';
const OTRA = 'Av1-P-2';

const marco = (page, nombre) => page.frames().find((f) => f.name() === nombre);

/** Los modos, de MODOS (js/constants.js), leídos en el padre. */
const modos = (page) => page.evaluate(async () => (await import('./js/constants.js')).MODOS);

async function cambiarModo(page, modo) {
  await page.evaluate((m) => globalThis.mensajeria.despacharLocal({ tipo: 'SISTEMA.CAMBIO_MODO', datos: { modo: m } }), modo);
  await expect.poll(() => page.evaluate(() => globalThis.estadoPadre?.modo?.actual), { timeout: 30_000, message: `el padre en ${modo}` }).toBe(modo);
}

/** Lo que enseña hijo5: cuántos botones, si espera la lista y qué botones lleva marcados como el actual. */
const verHijo5 = (page) => marco(page, 'hijo5').evaluate(() => ({
  botones: document.querySelectorAll('.parada-tramo-btn').length,
  esperando: /Esperando datos/.test(document.getElementById('lista-paradas')?.textContent || ''),
  actual: [...document.querySelectorAll('.parada-tramo-btn.actual')].map((b) => b.dataset.idPunto),
}));

/** Los puntos del recorrido de la aventura, de la tabla del mapa: sus entradas que no son de referencia. */
const puntosDelRecorrido = (page) => page.evaluate(() => globalThis.__vv_DATOS_AVENTURAS.Aventura1['coordenadas-hijo2.html'].coordenadas
  .filter((c) => c.tipo !== 'referencia').length);

/** El padre con sus hijos, en CASA con el modo desarrollo, como lo deja la activación de desarrollo: hijo5 con sus botones. */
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
  const total = await puntosDelRecorrido(page);
  await expect.poll(() => verHijo5(page).then((v) => v.botones), { timeout: 30_000, message: 'control: hijo5 con sus botones en CASA' }).toBe(total);
  return { MODOS, total };
}

/**
 * Recarga hijo5 como lo recarga el supervisor del bus (recargarIframe, js/mensajeria.js): olvida que estaba listo, avisa al
 * padre (la foto del estado) y reasigna su `src`. Espera al apretón de manos del hijo5 nuevo.
 */
async function recargarComoElSupervisor(page) {
  await page.evaluate(() => {
    globalThis.__vv_stateManager.olvidarHijoListo('hijo5');
    globalThis._vv_beforeHijoReload('hijo5');
    const el = document.getElementById('hijo5');
    el.src = el.src; // NOSONAR — auto-asignar el src recarga el iframe, como recargarIframe
  });
  await page.waitForFunction(() => globalThis.__vv_stateManager.hijoEstaListo('hijo5') === true, null, { timeout: 60_000 });
}

/** Toca el botón de una parada en hijo5, con el ratón. */
async function tocar(page, idPunto) {
  await marco(page, 'hijo5').locator(`.parada-tramo-btn[data-id-punto="${idPunto}"]`).click({ timeout: 15_000 });
}

test.describe('HC — hijo5 recibe su estado al conectarse, y su marca sigue al padre', () => {
  test('HC-1. hijo5 recargado en AVENTURA tiene sus botones al volver a CASA', async ({ page, context }) => {
    const { MODOS, total } = await prepararPadre(page, context);
    await cambiarModo(page, MODOS.AVENTURA);
    await recargarComoElSupervisor(page);
    await cambiarModo(page, MODOS.CASA);
    await expect.poll(() => verHijo5(page), { timeout: 15_000, message: 'hijo5, recargado en AVENTURA, con todos sus botones en CASA' })
      .toEqual({ botones: total, esperando: false, actual: [] });
  });

  test('HC-2. hijo5, al conectarse, marca la parada en la que está el padre', async ({ page, context }) => {
    const { total } = await prepararPadre(page, context);
    const r = await page.evaluate((p) => globalThis.mensajeria.despacharLocal({ tipo: 'NAVEGACION.CAMBIO_PARADA', datos: { idPunto: p } }), PARADA);
    expect(r?.exito, `control: la parada se activa (${JSON.stringify(r)})`).toBe(true);
    await recargarComoElSupervisor(page);
    await expect.poll(() => verHijo5(page), { timeout: 15_000, message: 'hijo5, recién conectado, marca la parada del padre' })
      .toEqual({ botones: total, esperando: false, actual: [PARADA] });
  });

  test('HC-3. Un toque que el padre no aplica no mueve la marca', async ({ page, context }) => {
    await prepararPadre(page, context);
    await tocar(page, PARADA);
    await expect.poll(() => verHijo5(page).then((v) => v.actual), { timeout: 15_000, message: 'control: el toque que el padre aplica marca su botón' })
      .toEqual([PARADA]);
    expect(await page.evaluate(() => globalThis._idDelElementoActual()), 'control: el padre está en esa parada').toBe(PARADA);

    // Sin aventura elegida, el padre no aplica ningún cambio de parada (_hdl_NAVEGACION_CAMBIO_PARADA) y lo dice: el toque de
    // otra parada se queda sin aplicar.
    const rechazo = page.waitForEvent('console', { predicate: (m) => m.text().includes(`No hay aventura elegida: el cambio a ${OTRA} no se aplica`), timeout: 15_000 });
    await page.evaluate(() => { globalThis.__aventuraDeLaPrueba = globalThis.aventuraSeleccionada; globalThis.aventuraSeleccionada = null; });
    await tocar(page, OTRA);
    await rechazo;
    await page.evaluate(() => { globalThis.aventuraSeleccionada = globalThis.__aventuraDeLaPrueba; });
    expect(await page.evaluate(() => globalThis._idDelElementoActual()), 'control: el padre sigue en la primera parada').toBe(PARADA);
    expect((await verHijo5(page)).actual, 'la marca se queda en la parada en la que está el padre').toEqual([PARADA]);
  });

  test('HC-4. Un cambio de modo de verdad deja hijo5 sin marca, como al padre sin elemento', async ({ page, context }) => {
    const { MODOS } = await prepararPadre(page, context);
    await tocar(page, PARADA);
    await expect.poll(() => verHijo5(page).then((v) => v.actual), { timeout: 15_000, message: 'control: la marca del toque' }).toEqual([PARADA]);
    await cambiarModo(page, MODOS.AVENTURA);
    await cambiarModo(page, MODOS.CASA);
    expect(await page.evaluate(() => globalThis._idDelElementoActual() ?? null), 'control: el padre, en CASA, sin elemento actual').toBe(null);
    await expect.poll(() => verHijo5(page).then((v) => v.actual), { timeout: 15_000, message: 'hijo5 sin marca, como el padre sin elemento' }).toEqual([]);
  });

  test('HC-5. Control: reenviar el modo que ya hay no quita la marca', async ({ page, context }) => {
    const { MODOS } = await prepararPadre(page, context);
    await tocar(page, PARADA);
    await expect.poll(() => verHijo5(page).then((v) => v.actual), { timeout: 15_000, message: 'control: la marca del toque' }).toEqual([PARADA]);
    await cambiarModo(page, MODOS.CASA);
    expect(await page.evaluate(() => globalThis._idDelElementoActual()), 'control: el padre conserva su elemento').toBe(PARADA);
    expect((await verHijo5(page)).actual, 'la marca se queda, como el elemento del padre').toEqual([PARADA]);
  });

  test('HC-6. La lista sale de un solo sitio del padre, y hijo5 ni la pide ni vuelve a pedirla', () => {
    const padre = fs.readFileSync(path.join(RAIZ, 'codigo-padre.html'), 'utf8');
    const hijo5 = fs.readFileSync(path.join(RAIZ, 'boton-casa-hijo5.html'), 'utf8');
    expect((padre.match(/TIPOS_MENSAJE(?:_S\d)?\.NAVEGACION\.LISTA_PARADAS/g) || []).length, 'un solo envío de la lista en el padre').toBe(1);
    expect(hijo5.includes('SOLICITAR_DATOS_PARADAS'), 'hijo5 no pide su lista').toBe(false);
    expect(/addEventListener\(\s*['"]visibilitychange/.test(hijo5), 'hijo5 sin su propio «al volver a la pestaña»').toBe(false);
  });
});
