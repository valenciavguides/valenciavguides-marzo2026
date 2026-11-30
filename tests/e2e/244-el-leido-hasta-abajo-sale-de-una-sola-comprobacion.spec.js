/**
 * 244 — El «leído hasta abajo» de la selección sale de una sola comprobación
 *
 * POR QUE EXISTE
 *
 * Tres pantallas de la selección enseñan un texto que hay que leer entero antes de seguir: los términos (P10), la normativa
 * (P15) y los agradecimientos (P18). El botón de seguir de cada una se enciende con el texto leído hasta abajo (con 5 px de
 * margen) y está apagado, atenuado, mientras no; también mientras el texto no ha llegado (el logo girando). Lo decide una
 * sola función para los tres, `comprobarLeidoHastaAbajo` (En-busca-del-tesoro.html), con el botón de cada cuadro en una
 * tabla, y las tres pantallas la llaman igual: al moverse el texto, al llegar y al volver a la pantalla con el texto ya
 * cargado, que empieza otra vez desde arriba.
 *
 *   LA-1  En la selección, la condición de «leído hasta abajo» está en un solo sitio, no quedan las comprobaciones de cada
 *         pantalla, y los tres cuadros la llaman al moverse. Control: son tres los cuadros con `onscroll`.
 *   LA-2  En las tres pantallas, con un texto largo: mientras no llega, el logo girando y el botón apagado; al llegar, el texto
 *         desde arriba y el botón apagado; leído hasta abajo, encendido; al subir, apagado otra vez. Control: el texto
 *         desborda su cuadro.
 *   LA-3  Al volver a cada pantalla con su texto ya leído, el texto empieza otra vez desde arriba, con el botón apagado.
 *   LA-4  Con un texto que cabe entero en su cuadro, el botón se enciende en cuanto el texto llega, en las tres.
 *
 * ROJO ANTES QUE VERDE: con una comprobación por pantalla cae LA-1, y con los términos llamándola solo al moverse caen
 * LA-3 y LA-4 en P10 (al volver, el botón seguía como se dejó, encendido; con un texto que cabe, no se encendía nunca).
 * LA-2 pasa con los dos: vigila que lo que se ve no cambie.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const RAIZ = path.join(__dirname, '..', '..');
const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const seleccion = (page) => page.frames().find((f) => f.name() === 'seleccion');

// Las tres pantallas: su número, el fichero de su texto, su cuadro y su botón.
const PANTALLAS = [
  { pantalla: 10, texto: 'terminos', cuadro: 'terminos-contenido', boton: 'btn-aceptar-terminos' },
  { pantalla: 15, texto: 'normativa', cuadro: 'normativa-contenido', boton: 'btn-siguiente-normativa' },
  { pantalla: 18, texto: 'agradecimientos', cuadro: 'agradecimientos-contenido', boton: 'btn-siguiente-agradecimientos' },
];
const FIN = 'FIN-DEL-TEXTO';
const LARGO = Array.from({ length: 80 }, (_, i) => `<p>Párrafo ${i + 1}. Texto de prueba que hay que leer entero antes de seguir con la selección.</p>`).join('') + `<p>${FIN}</p>`;
const CORTO = `<p>${FIN}</p>`;

/** Sirve los tres textos con `html`; con `retener`, cada uno espera a que se le suelte. */
async function servirTextos(page, html, { retener = false } = {}) {
  const soltar = {};
  for (const { texto } of PANTALLAS) {
    const espera = retener ? new Promise((r) => { soltar[texto] = r; }) : null;
    await page.route(`**/publico/textos/*/${texto}.json*`, async (route) => {
      if (espera) await espera;
      await route.fulfill({ contentType: 'application/json', body: JSON.stringify({ html }) });
    });
  }
  return soltar;
}

/** Lo que se ve del cuadro y del botón de una pantalla. */
const estado = (page, { cuadro, boton }) => seleccion(page).evaluate(({ cuadro: c, boton: b }) => {
  const caja = document.getElementById(c);
  const btn = document.getElementById(b);
  return {
    esperando: caja.querySelector('.spinner-inline-spin') !== null,
    arriba: caja.scrollTop === 0,
    apagado: btn.disabled,
    opacidad: btn.style.opacity,
  };
}, { cuadro, boton });

const mostrar = (page, n) => seleccion(page).evaluate((id) => { void mostrar(id); }, n);
const moverA = (page, cuadro, dondeVa) => seleccion(page).evaluate(({ c, d }) => {
  const caja = document.getElementById(c);
  caja.scrollTop = d === 'abajo' ? caja.scrollHeight : 0;
}, { c: cuadro, d: dondeVa });
const llega = (page, cuadro) => expect.poll(() => seleccion(page).evaluate((c) => document.getElementById(c).textContent.includes('FIN-DEL-TEXTO'), cuadro), {
  timeout: 15_000, message: `${cuadro}: el texto llega`,
}).toBe(true);
const APAGADO = { apagado: true, opacidad: '0.3' };
const ENCENDIDO = { apagado: false, opacidad: '1' };
const delBoton = (page, p) => estado(page, p).then(({ apagado, opacidad }) => ({ apagado, opacidad }));

test.describe('LA — El «leído hasta abajo» de la selección sale de una sola comprobación', () => {
  test.use({ serviceWorkers: 'block' });

  test('LA-1. La condición de «leído hasta abajo» está en un solo sitio, y los tres cuadros la llaman', () => {
    const sel = fs.readFileSync(path.join(RAIZ, 'En-busca-del-tesoro.html'), 'utf8');
    expect(sel.split('scrollHeight - 5').length - 1, 'la condición, en un solo sitio').toBe(1);
    expect(/function check\w+Scroll\(/.test(sel), 'sin una comprobación por pantalla').toBe(false);
    const alMoverse = [...sel.matchAll(/onscroll="([^"]*)"/g)].map((m) => m[1]);
    expect(alMoverse.length, 'control: tres cuadros con onscroll').toBe(3);
    expect(alMoverse.filter((h) => h !== 'comprobarLeidoHastaAbajo(this.id)'), 'cuadros que no la llaman').toEqual([]);
  });

  test.describe('en la selección, dentro del padre', () => {
    test.beforeEach(async ({ page, context }) => {
      test.setTimeout(120_000);
      // P15 avisa al padre de que la normativa está a la vista, y el padre pide la posición y empieza a cargar los hijos.
      await context.grantPermissions(['geolocation']);
      await context.setGeolocation({ latitude: 39.47876, longitude: -0.37626 });
      await page.addInitScript({ path: MAPLIBRE_STUB });
      await injectInitSpy(page);
      await stubCDNResources(page);
    });

    /** Arranca el padre y deja la selección con el idioma y la aventura elegidos, como al llegar a estas pantallas. */
    async function abrirSeleccion(page) {
      await gotoAndWaitForFase1(page);
      await page.waitForFunction(() => document.getElementById('seleccion')?.contentWindow?.mensajeria?.tieneControlador?.('SISTEMA.PADRE_CONFIRMA_HIJO_LISTO') === true, null, { timeout: 30_000 });
      await seleccion(page).evaluate(() => { idiomaSeleccionado = 'es'; aventuraSeleccionada = 'Aventura1'; });
    }

    test('LA-2. Con un texto largo: apagado mientras llega y hasta leerlo, encendido abajo, apagado al subir', async ({ page }) => {
      const soltar = await servirTextos(page, LARGO, { retener: true });
      await abrirSeleccion(page);
      for (const p of PANTALLAS) {
        await mostrar(page, p.pantalla);
        await expect.poll(() => estado(page, p), { timeout: 10_000, message: `P${p.pantalla}: mientras no llega` }).toMatchObject({ esperando: true, ...APAGADO });
        soltar[p.texto]();
        await llega(page, p.cuadro);
        const desborda = await seleccion(page).evaluate((c) => { const caja = document.getElementById(c); return caja.scrollHeight > caja.clientHeight + 5; }, p.cuadro);
        expect(desborda, `control: el texto de P${p.pantalla} desborda su cuadro`).toBe(true);
        expect(await estado(page, p), `P${p.pantalla}: al llegar, desde arriba y apagado`).toMatchObject({ esperando: false, arriba: true, ...APAGADO });
        await moverA(page, p.cuadro, 'abajo');
        await expect.poll(() => delBoton(page, p), { timeout: 5_000, message: `P${p.pantalla}: leído hasta abajo, encendido` }).toEqual(ENCENDIDO);
        await moverA(page, p.cuadro, 'arriba');
        await expect.poll(() => delBoton(page, p), { timeout: 5_000, message: `P${p.pantalla}: al subir, apagado` }).toEqual(APAGADO);
      }
    });

    test('LA-3. Al volver a cada pantalla con su texto ya leído, empieza desde arriba, con el botón apagado', async ({ page }) => {
      await servirTextos(page, LARGO);
      await abrirSeleccion(page);
      for (const p of PANTALLAS) {
        await mostrar(page, p.pantalla);
        await llega(page, p.cuadro);
        await moverA(page, p.cuadro, 'abajo');
        await expect.poll(() => delBoton(page, p), { timeout: 5_000, message: `P${p.pantalla}: leído hasta abajo, encendido` }).toEqual(ENCENDIDO);
        // A otra pantalla (P2, sin nada que cargar) y de vuelta, con el texto ya cargado.
        await mostrar(page, 2);
        await mostrar(page, p.pantalla);
        await expect.poll(() => estado(page, p), { timeout: 5_000, message: `P${p.pantalla}: al volver, desde arriba y apagado` }).toMatchObject({ esperando: false, arriba: true, ...APAGADO });
      }
    });

    test('LA-4. Con un texto que cabe entero en su cuadro, el botón se enciende en cuanto llega', async ({ page }) => {
      await servirTextos(page, CORTO);
      await abrirSeleccion(page);
      for (const p of PANTALLAS) {
        await mostrar(page, p.pantalla);
        await llega(page, p.cuadro);
        await expect.poll(() => delBoton(page, p), { timeout: 5_000, message: `P${p.pantalla}: el texto cabe y el botón se enciende` }).toEqual(ENCENDIDO);
      }
    });
  });
});
