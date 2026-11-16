/**
 * 189 — El padre arranca siempre: si no está entero, su vigilante lo dice, enseña el aviso de lo que no llega y recarga la
 * página (estudio K-53; guía §2.7 y §31.1)
 *
 * POR QUE EXISTE
 *
 * El padre no tiene a nadie por encima que lo vigile, y si no arranca no hay aplicación. Medido antes: con un módulo de su
 * primer script contestando un 403, el padre no arrancaba nunca, la pantalla de carga se quedaba en «0%» y no salía ningún
 * aviso; el `alert` de fallo de carga vivía dentro de ese mismo script. Ahora un vigilante escrito en el propio HTML (un
 * script clásico) mira que el padre esté entero —el bus, los handlers de sus scripts y el mapa— dentro de la gracia de
 * arranque de los hijos; si no lo está, la consola dice qué falta, sale el aviso de lo que no llega con su clase y su
 * número, y la página se recarga. Los dos módulos que no hacen falta para arrancar ya no lo tumban.
 *
 *   PA-1  Control: el padre arranca entero; ni aviso ni recarga, y la cuenta de recargas seguidas queda borrada.
 *   PA-2  Con Script 2 cortado en su primera instrucción: pasada la gracia, la consola dice qué falta, sale el aviso y la
 *         página se recarga; tras la recarga, el aviso sale enseguida. Sin ningún `alert`.
 *   PA-3  Con MapLibre (un script clásico) contestando un 404: el aviso del servidor, con el 404 en su línea de arriba.
 *   PA-4  Con js/feedback-forms.js contestando un 403: el padre arranca entero igual, y la consola dice que la valoración
 *         no se enviará.
 *
 * ROJO ANTES QUE VERDE: con el padre anterior, PA-2 y PA-3 caen (sin vigilante: la pantalla de carga sigue y no hay aviso ni
 * recarga) y PA-4 cae (el padre no arranca: el import fijo del módulo tumba el Script 1). PA-1 pasa con los dos.
 *
 * PA-2 y PA-3 duran lo que la gracia (30 s con el intervalo de 5 s). El corte de Script 2 se hace en la respuesta de
 * codigo-padre.html, y por eso el service worker va bloqueado: page.route no ve lo que pide el service worker.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

/** La primera línea de Script 2 después de su cabecera: el corte va justo delante. */
const ANCLA_SCRIPT_2 = '        // El almacenamiento del dispositivo pasa siempre por js/almacenamiento.js (ver Script 1).';

/** Lo que el aviso enseña, o null si la lectura cae en mitad de una recarga del padre (el vigilante recarga: es lo que se mide). */
const avisoDelPadre = (page) => page.evaluate(() => ({
  visible: document.getElementById('internet-overlay')?.classList.contains('show') === true,
  imagen: decodeURIComponent(document.getElementById('internet-overlay-img')?.getAttribute('src') || '').split('/').pop(),
  detalle: document.getElementById('internet-overlay-detalle')?.textContent ?? null,
})).catch((error) => { if (/Execution context was destroyed|navigat/i.test(String(error?.message))) return null; throw error; });
const avisoVisible = (page) => page.evaluate(() => document.getElementById('internet-overlay')?.classList.contains('show') === true);
const recargasGuardadas = (page) => page.evaluate(() => globalThis.almacen.sesion.leerJSON(globalThis.almacen.CLAVES.ARRANQUE_PADRE));
const entero = (page) => page.evaluate(() => globalThis.__MENSAJERIA_INICIADA === true
  && globalThis.__vv_stateManager?.getEstado?.()?.flags?.script2Listo === true
  && globalThis.funcionesMapa?.isMapInitialized?.() === true);

async function preparar(page, context, { conMapaFalso = true } = {}) {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: 39.47876, longitude: -0.37626 });
  if (conMapaFalso) await page.addInitScript({ path: MAPLIBRE_STUB });
  await injectInitSpy(page);
  await stubCDNResources(page);
}

/** Las navegaciones del marco principal desde ahora: cada recarga suma una. */
function contarRecargas(page) {
  const cuenta = { n: 0 };
  page.on('framenavigated', (marco) => { if (marco === page.mainFrame()) cuenta.n++; });
  return cuenta;
}

test.describe('PA — el padre arranca siempre', () => {
  test.use({ serviceWorkers: 'block' });

  test('PA-1. Control: el padre arranca entero, sin aviso ni recarga, y sin recargas seguidas guardadas', async ({ page, context }) => {
    await preparar(page, context);
    await gotoAndWaitForFase1(page);
    await expect.poll(() => entero(page), { timeout: 30_000, message: 'el padre está entero' }).toBe(true);
    const recargas = contarRecargas(page);
    // Lo que se mide es que NO pasa nada: el vigilante mira cada medio segundo, y con el padre entero ya ha terminado; si no
    // hubiera terminado, en este rato habría recarga o aviso.
    // VENTANA-OBSERVACION: comprobar que el vigilante no recarga ni avisa no admite poll.
    await page.waitForTimeout(2_000);
    expect(recargas.n, 'sin recarga').toBe(0);
    expect(await avisoVisible(page), 'sin aviso').toBe(false);
    expect(await recargasGuardadas(page), 'la cuenta de recargas seguidas, borrada').toBeNull();
  });

  test('PA-2. Con Script 2 cortado: pasada la gracia, la consola lo dice, sale el aviso y se recarga; tras la recarga, el aviso sale enseguida', async ({ page, context }) => {
    test.setTimeout(150_000);
    const dialogos = [];
    page.on('dialog', async (d) => { dialogos.push(d.message()); await d.dismiss(); });
    const errores = [];
    page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
    const anclas = [];
    await page.route('**/codigo-padre.html*', async (route) => {
      const original = await route.fetch();
      const texto = await original.text();
      const veces = texto.split(ANCLA_SCRIPT_2).length - 1;
      anclas.push(veces);
      const cortado = veces === 1 ? texto.replace(ANCLA_SCRIPT_2, `        throw new Error('corte de prueba (spec 189)');\n${ANCLA_SCRIPT_2}`) : texto;
      await route.fulfill({ response: original, body: cortado });
    });
    await preparar(page, context);
    const recargas = contarRecargas(page);
    const t0 = Date.now();
    await page.goto('/codigo-padre.html');
    expect(anclas, 'el padre lleva el corte').toEqual([1]);

    await expect.poll(() => errores.some((t) => /\[PADRE\]\[ARRANQUE\] El padre no está entero a los \d+ s: falta los handlers de sus scripts \(script2Listo\)/.test(t)), {
      timeout: 60_000, message: 'pasada la gracia, la consola dice qué falta',
    }).toBe(true);
    expect(Date.now() - t0, 'no antes de la gracia (30 s)').toBeGreaterThanOrEqual(29_000);
    await expect.poll(() => recargas.n, { timeout: 15_000, message: 'y la página se recarga' }).toBeGreaterThanOrEqual(2);
    await page.waitForLoadState('domcontentloaded');
    await expect.poll(() => avisoVisible(page), { timeout: 5_000, message: 'tras la recarga, el aviso sale enseguida' }).toBe(true);
    expect(await recargasGuardadas(page), 'una recarga seguida, con su clase').toMatchObject({ recargas: 1, clase: expect.stringMatching(/^(sin-red|servidor)$/) });
    expect(dialogos, 'sin ningún alert').toEqual([]);
  });

  test('PA-3. Con MapLibre contestando un 404: el aviso del servidor, con el 404 arriba', async ({ page, context }) => {
    test.setTimeout(120_000);
    await preparar(page, context, { conMapaFalso: false });
    // Después de preparar(): stubCDNResources sirve un MapLibre vacío en esta misma dirección, y gana la ruta registrada la última.
    await page.route('**/js/vendor/maplibre-gl-csp.js*', (route) => route.fulfill({ status: 404, contentType: 'text/plain', body: 'Not Found' }));
    await page.goto('/codigo-padre.html');
    await expect.poll(() => avisoDelPadre(page), {
      timeout: 60_000, message: 'pasada la gracia, el aviso del servidor con el 404 arriba',
    }).toEqual({ visible: true, imagen: 'foto-no-servidor.png', detalle: '404' });
  });

  test('PA-4. Con js/feedback-forms.js contestando un 403: el padre arranca entero igual, y la consola lo dice', async ({ page, context }) => {
    const errores = [];
    page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
    await page.route('**/js/feedback-forms.js*', (route) => route.fulfill({ status: 403, contentType: 'text/plain', body: 'Forbidden' }));
    await preparar(page, context);
    await page.goto('/codigo-padre.html');
    await expect.poll(() => entero(page), { timeout: 30_000, message: 'el padre está entero sin el módulo de la valoración' }).toBe(true);
    expect(errores.some((t) => /No se pudo cargar js\/feedback-forms\.js: la valoración no se enviará/.test(t)), 'la consola dice que la valoración no se enviará').toBe(true);
    expect(await avisoVisible(page), 'sin aviso: el padre está entero').toBe(false);
  });
});
