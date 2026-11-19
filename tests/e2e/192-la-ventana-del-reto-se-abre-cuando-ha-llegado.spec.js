/**
 * 192 — La ventana del reto se abre cuando el reto ha llegado (estudio K-176, pieza 4; guía §31.1)
 *
 * POR QUE EXISTE
 *
 * Al pulsar el botón de retos, el padre enseñaba la ventana del reto (hijo4) antes de tener el reto: si js/retos-aventuras.js
 * no llegaba, la ventana se quedaba abierta y vacía, sin aviso (medido en K-176, en los tres motores: el padre se rendía a los
 * 15 s con la red cortada y a los 90 s colgada, y a la vista no cambiaba nada). Ahora la ventana se abre cuando el reto ha
 * llegado. Mientras llega, el botón de retos se apaga; con el primer intento fallido sale el aviso de lo que no llega; si se
 * rinde, la ventana no se abre y el botón sigue apagado, y cuando el reto llega por fin (el 🌐🔄, la vuelta de la red o los
 * reintentos lentos), el botón se vuelve a encender para que el usuario lo pulse otra vez: la ventana no se abre sola.
 *
 *   RT-1  Con el reto tardando en llegar, la ventana no se abre hasta que llega, y mientras tanto el botón de retos está
 *         apagado.
 *   RT-2  Con el primer intento fallido sale el aviso; el reintento lo trae, y la ventana se abre con el reto y el aviso se
 *         quita.
 *   RT-3  Si se rinde: la ventana no se abre, el aviso sigue y el botón apagado. El 🌐🔄 lo trae al primer intento: el aviso
 *         se quita y el botón se enciende, sin abrir la ventana. Al pulsar el botón, la ventana se abre con el reto, sin
 *         pedirlo otra vez.
 *
 * ROJO ANTES QUE VERDE: con el padre anterior, RT-1 cae (la ventana se abre antes que el reto), RT-2 cae (sin aviso) y RT-3
 * cae (la ventana abierta y vacía, sin aviso). Se pide con el botón de verdad de hijo3 (su `click`), a una parada real de la
 * Aventura1 con su reto (no un puzzle) y su audio dado por terminado: el botón, encendido.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const PARADA = { id: 'Av1-P-1', clave: 'padre-P1', reto: 'R4-Av1-es' };
const RETOS = '**/js/retos-aventuras.js*';

const marco = (page, nombre) => page.frames().find((f) => f.name() === nombre);
const ventanaAbierta = (page) => page.evaluate(() => document.getElementById('hijo4')?.classList.contains('visible') === true);
const botonApagado = (page) => marco(page, 'hijo3').evaluate(() => document.getElementById('retosBtn').disabled);
const pulsarRetos = (page) => marco(page, 'hijo3').evaluate(() => document.getElementById('retosBtn').click());
const avisoVisible = (page) => page.evaluate(() => document.getElementById('internet-overlay')?.classList.contains('show') === true);
/** Los RETO.MOSTRAR que le llegan a hijo4 desde que se empieza a escuchar. */
const retosMostrados = (page) => marco(page, 'hijo4').evaluate(() => globalThis.__retosMostrados.map((d) => ({ retoId: d.retoId, llega: d.retosArray?.[0]?.id ?? null })));

test.describe('RT — la ventana del reto se abre cuando el reto ha llegado', () => {
  test.use({ serviceWorkers: 'block' });

  test.beforeEach(async ({ page, context }) => {
    test.setTimeout(120_000);
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: 39.47876, longitude: -0.37626 });
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
    expect(await page.evaluate(async () => {
      globalThis.aventuraSeleccionada = 'Aventura1';
      globalThis.idiomaSeleccionado = 'es';
      return globalThis.__cargarDatosAventuraDiferidos();
    }), 'la fase 2 de la Aventura1 en español').toBe(true);
    await cargarHijosDelPadre(page);
    await page.waitForFunction(() => globalThis.estadoPadre?.hijosInicializados?.has('hijo4') && globalThis.estadoPadre?.hijosInicializados?.has('hijo3'), null, { timeout: 60_000 });
    await marco(page, 'hijo4').evaluate(() => {
      globalThis.__retosMostrados = [];
      globalThis.addEventListener('message', (e) => { if (e.data?.tipo === 'RETO.MOSTRAR') globalThis.__retosMostrados.push(e.data.datos); });
    });
    // La parada con su reto y su audio terminado, en AVENTURA: el botón de retos, encendido.
    await page.evaluate(({ id, clave, reto }) => {
      globalThis.estadoPadre.modo = globalThis.estadoPadre.modo || {};
      globalThis.estadoPadre.modo.actual = globalThis.MODOS.AVENTURA;
      globalThis.estadoPadre.elementoActual = globalThis.filaPorPunto(id);
      globalThis.estadoPadre.retoActual = { id: reto, cola: [reto], colaCompletados: new Set() };
      globalThis.estadoPadre.pendingCompleciones = { ...(globalThis.estadoPadre.pendingCompleciones || {}), [clave]: { audio: true } };
      return globalThis._sincronizarRetoBtn('[spec 192]');
    }, PARADA);
    await expect.poll(() => botonApagado(page), { timeout: 5_000, message: 'precondición: el botón de retos, encendido' }).toBe(false);
  });

  test('RT-1. Mientras el reto llega, la ventana no se abre y el botón de retos está apagado', async ({ page }) => {
    let soltar;
    const retenido = new Promise((resolve) => { soltar = resolve; });
    await page.route(RETOS, async (route) => { await retenido; await route.continue(); });
    await pulsarRetos(page);
    await expect.poll(() => botonApagado(page), { timeout: 5_000, message: 'mientras llega, el botón se apaga' }).toBe(true);
    expect(await ventanaAbierta(page), 'y la ventana no se abre').toBe(false);
    expect(await retosMostrados(page), 'ni le llega nada a hijo4').toEqual([]);
    soltar();
    await expect.poll(() => ventanaAbierta(page), { timeout: 15_000, message: 'al llegar, la ventana se abre' }).toBe(true);
    await expect.poll(() => retosMostrados(page), { timeout: 5_000, message: 'con el reto' }).toEqual([{ retoId: PARADA.reto, llega: PARADA.reto }]);
    expect(await botonApagado(page), 'con la ventana abierta, el botón apagado').toBe(true);
  });

  test('RT-2. Con el primer intento fallido sale el aviso; el reintento trae el reto, la ventana se abre y el aviso se quita', async ({ page }) => {
    let pedidas = 0;
    await page.route(RETOS, (route) => (++pedidas === 1 ? route.abort('failed') : route.continue()));
    await pulsarRetos(page);
    await expect.poll(() => avisoVisible(page), { timeout: 5_000, message: 'con el primer intento fallido, el aviso' }).toBe(true);
    await expect.poll(() => ventanaAbierta(page), { timeout: 15_000, message: 'el reintento lo trae: la ventana se abre' }).toBe(true);
    await expect.poll(() => retosMostrados(page), { timeout: 5_000, message: 'con el reto' }).toEqual([{ retoId: PARADA.reto, llega: PARADA.reto }]);
    expect(await avisoVisible(page), 'y el aviso se quita').toBe(false);
    expect(pedidas, 'dos peticiones: la fallida y la buena').toBe(2);
  });

  test('RT-3. Si se rinde, la ventana no se abre; el 🌐🔄 lo trae y enciende el botón, sin abrirla; al pulsarlo, se abre', async ({ page }) => {
    let red = 'cortada';
    const pedidas = [];
    await page.route(RETOS, (route) => {
      pedidas.push(red);
      return red === 'cortada' ? route.abort('failed') : route.continue();
    });
    await pulsarRetos(page);
    await expect.poll(() => avisoVisible(page), { timeout: 5_000, message: 'con el primer intento fallido, el aviso' }).toBe(true);
    await expect.poll(() => page.evaluate((id) => globalThis.mensajeria.estadoDe(`reto-${id}`), PARADA.reto), {
      timeout: 40_000, message: 'se rinde y queda en lo que falta',
    }).toBe('falta');
    expect(await ventanaAbierta(page), 'la ventana no se abre').toBe(false);
    expect(await retosMostrados(page), 'ni le llega nada a hijo4').toEqual([]);
    await expect.poll(() => botonApagado(page), { timeout: 5_000, message: 'el botón, apagado' }).toBe(true);
    expect(await avisoVisible(page), 'y el aviso, a la vista').toBe(true);

    red = 'buena';
    const antes = pedidas.length;
    // El navegador recuerda el import() que falló: sin pedirlo con otra dirección desde el primer intento, ese intento se
    // perdería sin llegar a la red (la consola lo diría: «intento 1 fallido»).
    const consola = [];
    page.on('console', (m) => consola.push(m.text()));
    await page.locator('#internet-action').click();
    await expect.poll(() => avisoVisible(page), { timeout: 10_000, message: 'el 🌐🔄 lo trae: el aviso se quita' }).toBe(false);
    expect(pedidas.slice(antes), 'al primer intento').toEqual(['buena']);
    expect(consola.filter((t) => /retos-aventuras\.js: intento \d+ fallido/.test(t)), 'sin un intento perdido de antemano').toEqual([]);
    await expect.poll(() => botonApagado(page), { timeout: 5_000, message: 'y el botón se enciende' }).toBe(false);
    expect(await ventanaAbierta(page), 'sin abrir la ventana: no se abre sola').toBe(false);
    expect(await retosMostrados(page)).toEqual([]);

    const trasLlegar = pedidas.length;
    await pulsarRetos(page);
    await expect.poll(() => ventanaAbierta(page), { timeout: 10_000, message: 'al pulsarlo, la ventana se abre' }).toBe(true);
    await expect.poll(() => retosMostrados(page), { timeout: 5_000, message: 'con el reto' }).toEqual([{ retoId: PARADA.reto, llega: PARADA.reto }]);
    expect(pedidas.length, 'sin pedirlo otra vez: ya está').toBe(trasLlegar);
  });
});
