/**
 * 235 — Al entrar en AVENTURA, la espera a los hijos tiene un solo plazo, dice quién falta y no deja a nadie colgado
 *
 * POR QUE EXISTE
 *
 * Al entrar en AVENTURA, la interfaz no se pone al día hasta que los hijos que vigila el supervisor del bus han completado el
 * apretón de manos, como mucho 10 s (`esperarHijosListos`, js/mensajeria.js, desde `_esperarHijosAlEntrarEnAventura`,
 * js/app.js). La espera mira solo a los marcos supervisados —los que hacen el apretón de manos—, contesta si llegaron todos o
 * si venció el plazo, con quién falta, y la consola lo dice. Al que falta lo sigue recuperando el supervisor, sin tope, y al
 * conectarse recibe el modo vigente en la confirmación de su apretón de manos.
 *
 *   EA-1  Con todos los hijos listos, la espera contesta enseguida que están todos.
 *   EA-2  Con un marco supervisado que no completa el apretón de manos, la espera dura su plazo y contesta que falta él, con
 *         desde cuándo carga y cuántas recargas seguidas lleva.
 *   EA-3  Un marco registrado sin supervisar (no hace el apretón de manos, como el mapa completo) no cuenta: la espera no lo
 *         aguarda.
 *   EA-4  hijo2 se está recargando al entrar en AVENTURA (el supervisor lo recarga y su página tarda en llegar): la entrada
 *         sigue a los 10 s, la consola dice que falta hijo2, y hijo2, al conectarse después, recibe el modo AVENTURA.
 *
 * ROJO ANTES QUE VERDE: con la espera de antes caen los cuatro: contestaba `{ ready: true }` en todos los casos (EA-1 y EA-2),
 * aguardaba también a los marcos sin apretón de manos (EA-3) y la consola decía lo mismo con todos o sin alguno (EA-4).
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const INICIO = { latitude: 39.47876, longitude: -0.37626 };

async function arrancarConHijos(page, context) {
  // Antes del goto, para que el watchPosition real no se quede colgado en Firefox (spec 123).
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation(INICIO);
  await page.addInitScript({ path: MAPLIBRE_STUB });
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

/** Un iframe vacío en el documento del padre, registrado en su bus con `supervisado` o sin él: nunca hace el apretón de manos. */
const registrarMarcoDePrueba = (page, id, supervisado) => page.evaluate(([i, s]) => {
  const el = document.createElement('iframe');
  el.id = i;
  el.style.display = 'none';
  document.body.appendChild(el);
  if (s) globalThis.registrarIframeHijo(i, el);
  else globalThis.mensajeria.registrarIframe(i, el);
}, [id, supervisado]);

/** Lo que contesta la espera a los hijos con este plazo, y cuánto tarda. */
const esperar = (page, plazoMs) => page.evaluate(async (p) => {
  const t0 = performance.now();
  const respuesta = await globalThis.mensajeria.esperarHijosListos(p);
  return { respuesta, ms: performance.now() - t0 };
}, plazoMs);

test.describe('EA — La espera a los hijos al entrar en AVENTURA', () => {
  test.beforeEach(async ({ page, context }) => {
    test.setTimeout(180_000);
    await arrancarConHijos(page, context);
  });

  test('EA-1. Con todos los hijos listos, la espera contesta enseguida que están todos', async ({ page }) => {
    const r = await esperar(page, 3_000);
    expect(r.respuesta).toEqual({ listos: true, faltan: [] });
    expect(r.ms, 'no espera a nadie').toBeLessThan(1_000);
  });

  test('EA-2. Con un marco supervisado sin el apretón de manos, la espera dura su plazo y dice que falta él', async ({ page }) => {
    await registrarMarcoDePrueba(page, 'marco-supervisado-de-prueba', true);
    const r = await esperar(page, 1_500);
    expect(r.ms, 'espera su plazo').toBeGreaterThanOrEqual(1_400);
    expect(r.respuesta.listos, 'vence el plazo').toBe(false);
    expect(r.respuesta.faltan.map((f) => f.id), 'falta el marco que no hizo el apretón de manos').toEqual(['marco-supervisado-de-prueba']);
    const [falta] = r.respuesta.faltan;
    expect(falta.cargandoDesdeMs, 'desde cuándo carga').toBeGreaterThanOrEqual(1_400);
    expect(falta.recargas, 'cuántas recargas seguidas lleva').toBe(0);
  });

  test('EA-3. Un marco registrado sin supervisar no cuenta: la espera no lo aguarda', async ({ page }) => {
    await registrarMarcoDePrueba(page, 'marco-sin-apreton-de-prueba', false);
    const r = await esperar(page, 3_000);
    expect(r.respuesta).toEqual({ listos: true, faltan: [] });
    expect(r.ms, 'no lo aguarda').toBeLessThan(1_000);
  });
});

test.describe('EA-4 — Un hijo que se está recargando al entrar en AVENTURA', () => {
  // La página de hijo2 se retrasa con page.route: con el service worker activo, la recarga la serviría él y page.route no la
  // vería (los specs 89, 114 y 117 lo bloquean por lo mismo).
  test.use({ serviceWorkers: 'block' });

  test('EA-4. La entrada sigue a los 10 s, la consola dice que falta hijo2, y hijo2 recibe el modo AVENTURA al conectarse', async ({ page, context }) => {
    test.setTimeout(240_000);
    let retrasarHijo2 = false;
    await page.route('**/coordenadas-hijo2.html*', async (route) => {
      if (retrasarHijo2) {
        retrasarHijo2 = false;
        await new Promise((r) => setTimeout(r, 25_000));
      }
      await route.continue();
    });
    // Lo que le llega a cada documento de hijo2 desde el padre, puesto antes que su propio código: también en el recargado.
    await page.addInitScript(() => {
      if (!/coordenadas-hijo2\.html/.test(location.pathname)) return;
      globalThis.__recibido = [];
      globalThis.addEventListener('message', (e) => {
        if (e.source !== globalThis.parent || !e.data?.tipo) return;
        globalThis.__recibido.push({ tipo: e.data.tipo, datos: e.data.datos });
      });
    });
    const avisos = [];
    page.on('console', (m) => { if (/sin el apretón de manos de/.test(m.text())) avisos.push(m.text()); });
    await arrancarConHijos(page, context);

    // hijo2 deja de contestar (su documento pasa a about:blank): a los tres latidos sin respuesta el supervisor lo recarga, y su
    // página tarda 25 s en llegar.
    retrasarHijo2 = true;
    await page.evaluate(() => {
      globalThis.__recargaDeHijo2 = null;
      const avisoOriginal = globalThis._vv_beforeHijoReload;
      globalThis._vv_beforeHijoReload = function (hijoId) {
        if (hijoId === 'hijo2' && globalThis.__recargaDeHijo2 === null) globalThis.__recargaDeHijo2 = Date.now();
        return avisoOriginal.apply(this, arguments);
      };
      document.getElementById('hijo2').contentWindow.location.replace('about:blank');
    });
    await expect.poll(() => page.evaluate(() => globalThis.__recargaDeHijo2), { timeout: 60_000, message: 'el supervisor recarga a hijo2' }).not.toBeNull();

    const entrada = await page.evaluate(async () => {
      const t0 = Date.now();
      await globalThis.mensajeria.despacharLocal({ tipo: 'SISTEMA.CAMBIO_MODO', datos: { modo: 'aventura' } });
      return { ms: Date.now() - t0, modo: globalThis.estadoPadre.modo?.actual, hijo2Listo: globalThis.__vv_stateManager.hijoEstaListo('hijo2') };
    });
    expect(entrada.hijo2Listo, 'precondición: al acabar la entrada, hijo2 todavía no se ha conectado').toBe(false);
    expect(entrada.modo, 'la entrada en AVENTURA se completa').toBe('aventura');
    expect(entrada.ms, 'espera a hijo2 su plazo').toBeGreaterThanOrEqual(9_500);
    expect(entrada.ms, 'y no más').toBeLessThan(25_000);
    expect(avisos.some((a) => /hijo2/.test(a)), `la consola dice que falta hijo2 (avisos: ${JSON.stringify(avisos)})`).toBe(true);

    await expect.poll(() => page.evaluate(() => globalThis.__vv_stateManager.hijoEstaListo('hijo2')), { timeout: 90_000, message: 'hijo2 vuelve y completa su apretón de manos' }).toBe(true);
    const confirmacion = await page.evaluate(() => (document.getElementById('hijo2').contentWindow.__recibido || []).find((m) => m.tipo === 'SISTEMA.PADRE_CONFIRMA_HIJO_LISTO'));
    expect(confirmacion?.datos?.modoInicial, 'al conectarse, hijo2 recibe el modo AVENTURA').toBe('aventura');
  });
});
