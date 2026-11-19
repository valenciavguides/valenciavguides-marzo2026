/**
 * 215 — El aspecto de hijo5 es suyo: el padre no le mete nada en el documento
 *
 * POR QUE EXISTE
 *
 * Cada hijo se pinta con su propia hoja de estilo, y el padre, desde fuera, solo decide sobre el elemento iframe (si se ve,
 * si se puede tocar). hijo5, la herramienta del modo desarrollo (§24), lleva en su hoja todo lo que se ve de él: la ventana
 * de las paradas, crema translúcida con borde azul, sombra y desenfoque de lo que hay detrás, y la sombra de su botón del modo.
 *
 *   AH-1  Con los botones pintados, cada <style> y cada <script> del documento de hijo5 es uno de su fichero, y solo llevan
 *         atributo `style` los elementos a los que se lo pone su propio código: <html> (el tamaño de letra del escalado),
 *         <body> (lo oculta hasta la confirmación del padre) y la ventana de las paradas (se ve en CASA).
 *   AH-2  Lo que se ve sale de esa hoja: el fondo, el borde, la sombra y el desenfoque de la ventana de las paradas, la
 *         sombra del botón del modo, y el documento sin fondo, con el mapa del padre debajo.
 *
 * ROJO ANTES QUE VERDE: con el padre metiendo en hijo5 un <style> y un <script> al cargarlo, y otro <style> cuando hijo5
 * le avisaba de que había pintado sus botones, cae AH-1 (dos <style> y un <script> que no son de su fichero, y un atributo
 * `style` en el botón del modo). AH-2 pasa con los dos: vigila que el aspecto no cambie. Control: el fichero de hijo5 sin esos
 * valores en su hoja, servido a un padre que no le inyecta nada, hace caer AH-2.
 *
 * Por los caminos reales: el padre con sus hijos, en CASA con el modo desarrollo (hijo5 a la vista).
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

const marco = (page, nombre) => page.frames().find((f) => f.name() === nombre);

/** Los modos, de MODOS (js/constants.js), leídos en el padre. */
const modos = (page) => page.evaluate(async () => (await import('./js/constants.js')).MODOS);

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
  await page.evaluate((m) => globalThis.mensajeria.despacharLocal({ tipo: 'SISTEMA.CAMBIO_MODO', datos: { modo: m } }), MODOS.CASA);
  await expect.poll(() => page.evaluate(() => globalThis.estadoPadre?.modo?.actual), { timeout: 30_000, message: 'el padre en CASA' }).toBe(MODOS.CASA);
  await expect.poll(() => marco(page, 'hijo5').evaluate(() => document.querySelectorAll('.parada-tramo-btn').length), { timeout: 30_000, message: 'control: hijo5 con sus botones en CASA' })
    .toBeGreaterThan(0);
}

test.describe('AH — el aspecto de hijo5 es suyo', () => {
  test.beforeEach(async ({ page, context }) => { await prepararPadre(page, context); });

  test('AH-1. Cada <style> y <script> de hijo5 es de su fichero, y el atributo style solo lo pone su código', async ({ page }) => {
    const fichero = fs.readFileSync(path.join(RAIZ, 'boton-casa-hijo5.html'), 'utf8');
    const r = await marco(page, 'hijo5').evaluate((texto) => {
      // El fichero, por el mismo analizador de HTML que el documento: sus <style> y sus <script>, por su texto o su `src`.
      const delFichero = new DOMParser().parseFromString(texto, 'text/html');
      const firma = (el) => (el.tagName === 'SCRIPT' && el.getAttribute('src')) ? `src=${el.getAttribute('src')}` : `${el.tagName}:${el.textContent.trim()}`;
      const firmas = (doc) => [...doc.querySelectorAll('style, script')].map(firma);
      const nombre = (el) => `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}`;
      return {
        enElFichero: firmas(delFichero),
        enElDocumento: firmas(document),
        conAtributoStyle: [...document.querySelectorAll('[style]')].map(nombre).sort(),
      };
    }, fichero);
    expect(r.enElFichero.length, 'control: el fichero tiene sus hojas y sus scripts').toBeGreaterThan(1);
    const ajenos = r.enElDocumento.filter((f) => !r.enElFichero.includes(f));
    expect(ajenos.map((f) => f.slice(0, 120)), 'ningún <style> ni <script> que no sea de su fichero').toEqual([]);
    expect(r.enElDocumento.length, 'cada uno de su fichero, una vez').toBe(r.enElFichero.length);
    expect(r.conAtributoStyle, 'atributo style solo en <html>, <body> y la ventana de las paradas').toEqual(['body', 'div#paradas-window', 'html']);
  });

  test('AH-2. Lo que se ve de hijo5 sale de su hoja: la ventana de las paradas, la sombra del botón del modo, sin fondo', async ({ page }) => {
    const v = await marco(page, 'hijo5').evaluate(() => {
      const cs = (sel) => getComputedStyle(document.querySelector(sel));
      const ventana = cs('#paradas-window');
      return {
        ventana: {
          fondo: ventana.backgroundColor,
          borde: `${ventana.borderTopWidth} ${ventana.borderTopStyle} ${ventana.borderTopColor}`,
          sombra: ventana.boxShadow,
          desenfoque: ventana.getPropertyValue('backdrop-filter') || ventana.getPropertyValue('-webkit-backdrop-filter'),
          display: ventana.display,
        },
        botonModo: cs('#gps-casa-btn').boxShadow,
        fondoHtml: cs('html').backgroundColor,
        fondoBody: cs('body').backgroundColor,
      };
    });
    expect(v.ventana.display, 'control: la ventana de las paradas se ve en CASA').toBe('block');
    expect(v.ventana).toEqual({
      fondo: 'rgba(255, 248, 231, 0.92)',
      borde: '2px solid rgba(0, 123, 255, 0.6)',
      sombra: 'rgba(0, 0, 0, 0.18) 0px 4px 12px 0px',
      desenfoque: 'blur(4px)',
      display: 'block',
    });
    expect(v.botonModo, 'la sombra del botón del modo').toBe('rgba(0, 0, 0, 0.12) 0px 2px 10px 0px');
    expect([v.fondoHtml, v.fondoBody], 'el documento sin fondo: debajo se ve el mapa del padre').toEqual(['rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0)']);
  });
});
