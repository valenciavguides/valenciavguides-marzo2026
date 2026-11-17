/**
 * 190 — Un módulo que no hace falta para arrancar no tumba a nadie: la selección, el asistente y el vídeo de introducción
 * arrancan aunque no les llegue (estudio K-53)
 *
 * POR QUE EXISTE
 *
 * Un `import` fijo que falla corta el módulo entero que lo importa. Medido en el padre: con js/feedback-forms.js contestando un
 * 403, el padre no arrancaba nunca (spec 189, PA-4). Los demás marcos tenían el mismo riesgo con los mismos módulos: la
 * selección y el asistente importaban fijo js/feedback-forms.js (la valoración y el buzón), y video-intro, fijo,
 * js/video-playback-utils.js (la espera del vídeo). Sin ellos, la selección no decía «preparado» (el supervisor la recargaba
 * sin fin y la aplicación no arrancaba) y video-intro se quedaba sin su módulo. Ahora la selección y video-intro los cargan
 * con import() sin esperar, con un respaldo que avisa en la consola, y el asistente pide el suyo al enviar una sugerencia
 * (spec 200).
 *
 *   MO-1  Con js/feedback-forms.js contestando un 403: la selección y el asistente dicen «preparado»; la consola dice que la
 *         valoración no se enviará, y el asistente no lo pide al arrancar.
 *   MO-2  Con js/video-playback-utils.js contestando un 403: el módulo de video-intro corre entero (publica lo que el script
 *         clásico necesita), y la consola dice que el vídeo arrancará sin esperar a que cargue.
 *
 * ROJO ANTES QUE VERDE: con los `import` fijos, MO-1 cae (la selección y el asistente no dicen «preparado») y MO-2 cae (el
 * módulo de video-intro no corre).
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, elegirIdioma } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const prohibido = (route) => route.fulfill({ status: 403, contentType: 'text/plain', body: 'Forbidden' });

test.describe('MO — un módulo que no hace falta no tumba a nadie', () => {
  test.use({ serviceWorkers: 'block' });

  test('MO-1. Sin js/feedback-forms.js, la selección y el asistente dicen «preparado»; el asistente no lo pide al arrancar', async ({ page, context }) => {
    test.setTimeout(90_000);
    const errores = [];
    page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: 39.47876, longitude: -0.37626 });
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    const pedidoPor = [];
    await page.route('**/js/feedback-forms.js*', (route) => { pedidoPor.push(route.request().frame()?.url() ?? '?'); return prohibido(route); });
    await gotoAndWaitForFase1(page);
    await expect.poll(() => page.evaluate(() => globalThis.estadoPadre?.hijosPreparados?.has('seleccion') === true), {
      timeout: 30_000, message: 'la selección dice «preparado» sin el módulo de la valoración',
    }).toBe(true);
    await elegirIdioma(page);
    await page.evaluate(() => { void globalThis.cargarRestoDeiframes(); });
    await expect.poll(() => page.evaluate(() => globalThis.estadoPadre?.hijosPreparados?.has('hijo6-chat') === true), {
      timeout: 60_000, message: 'el asistente dice «preparado» sin el módulo del buzón',
    }).toBe(true);
    expect(errores.some((t) => /\[SELECCION\] No se pudo cargar js\/feedback-forms\.js: la valoración no se enviará/.test(t)), 'la selección lo dice').toBe(true);
    expect(pedidoPor.filter((url) => url.includes('chat-hijo6.html')), 'el asistente no lo pide al arrancar: lo pide el buzón al enviar (spec 200)').toEqual([]);
  });

  test('MO-2. Sin js/video-playback-utils.js, el módulo de video-intro corre entero, y la consola lo dice', async ({ page }) => {
    const errores = [];
    page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
    await page.route('**/js/video-playback-utils.js*', prohibido);
    await page.goto('/video-intro.html?lang=es');
    await expect.poll(() => page.evaluate(() => typeof globalThis.lanzarFuegosArtificiales === 'function' && typeof globalThis.reproducirVideoConBuffer === 'function'), {
      timeout: 15_000, message: 'el módulo corre entero: publica lo que el script clásico necesita',
    }).toBe(true);
    await expect.poll(() => errores.some((t) => /\[video-intro\] No se pudo cargar js\/video-playback-utils\.js: el vídeo arrancará sin esperar a que cargue/.test(t)), {
      timeout: 10_000, message: 'y la consola dice que el vídeo arrancará sin esperar',
    }).toBe(true);
  });
});
