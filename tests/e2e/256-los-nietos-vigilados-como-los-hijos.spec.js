/**
 * 256 — Los nietos, vigilados como los hijos
 *
 * POR QUE EXISTE
 *
 * Los tres nietos —el mapa completo, en el padre; el puzzle y el vídeo de introducción, en la selección, hijo4 o hijo6—
 * hacen con el frame que los contiene lo mismo que cada hijo con el padre (§2.7, §26.13): el apretón de manos, la
 * autocomprobación de su montaje y la respuesta al latido; y ese frame los recarga si dejan de estar sanos. El padre los
 * vigila con su supervisor; un frame sin gestor de estado, con el mismo supervisor del bus, desde vigilarMisIframes
 * (js/mensajeria.js), con la lista de listos y el reloj en su propio bus.
 *
 *   NV-1  El mapa completo, abierto desde la aventura: vigilado y listo para el padre; al cerrarlo, dado de baja, ya no
 *         está listo.
 *   NV-2  El mapa completo roto por dentro (le falta el mapa): el padre lo recarga a los tres latidos, lo dice en la
 *         consola, y vuelve entero y listo.
 *   NV-3  El puzzle de P6, en la selección: vigilado y listo para ella; roto por dentro (le falta el reloj), la selección
 *         lo recarga, y vuelve con su tiempo entero.
 *   NV-4  El vídeo de introducción de P4, en la selección: vigilado y listo para ella.
 *   NV-5  Lo dice el código: cada iframe que registra la app queda vigilado (en el padre, por registrarIframeHijo), y
 *         cada frame que contiene nietos los vigila con vigilarMisIframes (también hijo4 y hijo6). Un registro nuevo sin
 *         vigilar hace caer el test.
 *
 * ROJO ANTES QUE VERDE: sin la vigilancia de los nietos caen los cinco: ni vigilados ni listos.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');
const { seleccion, INICIO_AVENTURA1 } = require('./helpers/aventura');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

async function arrancarPadre(page, context) {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation(INICIO_AVENTURA1);
  await page.addInitScript({ path: MAPLIBRE_STUB });
  await injectInitSpy(page);
  await stubCDNResources(page);
  await gotoAndWaitForFase1(page);
}

/** El iframe `id` del frame `frame`: registrado, ¿vigilado?, ¿listo? (la lista de listos de ese frame, la del supervisor). */
const estadoDe = (frame, id) => frame.evaluate(async (nieto) => {
  const registro = globalThis.mensajeria.getIframesRegistrados().get(nieto);
  const { faltan } = await globalThis.mensajeria.esperarHijosListos(0);
  return { registrado: !!registro, vigilado: registro?.supervisado === true, listo: !!registro && !faltan.some((f) => f.id === nieto) };
}, id);

const VIGILADO_Y_LISTO = { registrado: true, vigilado: true, listo: true };

test.describe('NV — Los nietos, vigilados como los hijos', () => {
  test.describe('el mapa completo, en el padre', () => {
    test.beforeEach(async ({ page, context }) => {
      test.setTimeout(150_000);
      await arrancarPadre(page, context);
      // El mapa completo pinta con Leaflet, que el arnés sustituye por un fichero vacío: aquí, el de verdad (spec 54).
      await page.route('**/cdnjs.cloudflare.com/ajax/libs/leaflet/**', (route) => route.continue());
      await page.evaluate(async () => {
        globalThis.aventuraSeleccionada = 'Aventura1';
        globalThis.idiomaSeleccionado = 'es';
        await globalThis.__cargarDatosAventuraDiferidos();
        await globalThis.mensajeria.despacharLocal({ tipo: globalThis.TIPOS_MENSAJE.NAVEGACION.MOSTRAR_MAPA_COMPLETO, datos: {} });
      });
    });

    test('NV-1. Vigilado y listo para el padre; al cerrarlo, dado de baja y sin «listo»', async ({ page }) => {
      await expect.poll(() => estadoDe(page.mainFrame(), 'mapa-completo'), { timeout: 30_000 }).toEqual(VIGILADO_Y_LISTO);
      await page.evaluate(() => globalThis.cerrarIframeOverlay());
      expect(await estadoDe(page.mainFrame(), 'mapa-completo'), 'dado de baja').toEqual({ registrado: false, vigilado: false, listo: false });
      expect(await page.evaluate(() => globalThis.__vv_stateManager.hijoEstaListo('mapa-completo')), 'y fuera de la lista de listos').toBe(false);
    });

    test('NV-2. Roto por dentro, el padre lo recarga a los tres latidos, lo dice, y vuelve entero', async ({ page }) => {
      const errores = [];
      page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
      await expect.poll(() => estadoDe(page.mainFrame(), 'mapa-completo'), { timeout: 30_000 }).toEqual(VIGILADO_Y_LISTO);
      const mapa = page.frames().find((f) => f.url().includes('mapa-completo.html'));
      await mapa.evaluate(() => { globalThis.__antesDeRecargar = true; document.getElementById('map').remove(); });
      await expect.poll(() => errores.some((t) => t.includes('mapa-completo: contesta al latido pero no está entero (falta el mapa)')), {
        timeout: 60_000, message: 'el padre lo recarga, y lo dice',
      }).toBe(true);
      await expect.poll(() => mapa.evaluate(() => globalThis.__antesDeRecargar === undefined && !!document.getElementById('map')).catch(() => false), {
        timeout: 30_000, message: 'recargado, con su mapa',
      }).toBe(true);
      await expect.poll(() => estadoDe(page.mainFrame(), 'mapa-completo'), { timeout: 30_000, message: 'y listo otra vez' }).toEqual(VIGILADO_Y_LISTO);
    });
  });

  test.describe('el puzzle y el vídeo, en la selección', () => {
    test.beforeEach(async ({ page, context }) => {
      test.setTimeout(150_000);
      await arrancarPadre(page, context);
      await page.waitForFunction(
        () => document.getElementById('seleccion')?.contentWindow?.mensajeria?.tieneControlador?.('SISTEMA.PADRE_CONFIRMA_HIJO_LISTO') === true,
        null, { timeout: 30_000 },
      );
      await seleccion(page).evaluate(() => { globalThis.seleccionarIdioma('es'); aventuraSeleccionada = 'Aventura1'; });
    });

    test('NV-3. El puzzle de P6: vigilado y listo; roto por dentro, la selección lo recarga, con su tiempo entero', async ({ page }) => {
      const sel = seleccion(page);
      await sel.evaluate(() => { void mostrar(6); });
      await expect.poll(() => estadoDe(sel, 'puzzle'), { timeout: 30_000 }).toEqual(VIGILADO_Y_LISTO);
      const puzzle = page.frames().find((f) => f.url().includes('puzzle.html'));
      const reloj = () => puzzle.evaluate(() => {
        const [m, s] = (document.getElementById('timer')?.textContent || '').split(':').map(Number);
        return m * 60 + s;
      }).catch(() => null);
      // Que corra el tiempo, para ver que vuelve entero.
      await expect.poll(reloj, { timeout: 20_000, message: 'control: el tiempo corre' }).toBeLessThanOrEqual(175);
      await puzzle.evaluate(() => { globalThis.__antesDeRecargar = true; document.getElementById('timer').remove(); });
      await expect.poll(() => puzzle.evaluate(() => globalThis.__antesDeRecargar === undefined && !!document.getElementById('timer')).catch(() => false), {
        timeout: 60_000, message: 'la selección lo recarga',
      }).toBe(true);
      expect(await reloj(), 'con su tiempo entero').toBeGreaterThanOrEqual(176);
      await expect.poll(() => estadoDe(sel, 'puzzle'), { timeout: 30_000, message: 'y listo otra vez' }).toEqual(VIGILADO_Y_LISTO);
    });

    test('NV-4. El vídeo de P4: vigilado y listo para la selección', async ({ page }) => {
      const sel = seleccion(page);
      await sel.evaluate(() => { void mostrar(4); });
      await expect.poll(() => estadoDe(sel, 'video-intro'), { timeout: 30_000 }).toEqual(VIGILADO_Y_LISTO);
    });
  });

  test('NV-5. Lo dice el código: cada iframe registrado, vigilado; y cada frame con nietos, con vigilarMisIframes', () => {
    const raiz = path.join(__dirname, '..', '..');
    // El bus define registrarIframe; el resto de la app, la llama.
    const ficheros = [
      ...fs.readdirSync(raiz).filter((f) => f.endsWith('.html')),
      ...fs.readdirSync(path.join(raiz, 'js')).filter((f) => f.endsWith('.js') && f !== 'mensajeria.js').map((f) => `js/${f}`),
    ];
    const censo = {};
    for (const f of ficheros) {
      const lineas = fs.readFileSync(path.join(raiz, f), 'utf8').split(/\r?\n/);
      // Cada llamada (no la baja, desregistrarIframe, ni el punto único del padre, registrarIframeHijo, que ya vigila).
      const registros = lineas.filter((l) => /\bregistrarIframe(?:_S1)?\(/.test(l));
      if (registros.length === 0) continue;
      censo[f] = {
        registros: registros.length,
        sinVigilar: registros.filter((l) => !l.includes('supervisado: true')).map((l) => l.trim()),
        nietos: lineas.filter((l) => /\bregistrarIframe\(\s*'(?:puzzle|video-intro)'/.test(l)).length,
        vigilaSusNietos: lineas.some((l) => l.includes('vigilarMisIframes(')),
      };
    }
    expect(censo).toEqual({
      'En-busca-del-tesoro.html': { registros: 2, sinVigilar: [], nietos: 2, vigilaSusNietos: true },
      'chat-hijo6.html': { registros: 1, sinVigilar: [], nietos: 1, vigilaSusNietos: true },
      'codigo-padre.html': { registros: 1, sinVigilar: [], nietos: 0, vigilaSusNietos: false },
      'retos-hijo4.html': { registros: 1, sinVigilar: [], nietos: 1, vigilaSusNietos: true },
    });
  });
});
