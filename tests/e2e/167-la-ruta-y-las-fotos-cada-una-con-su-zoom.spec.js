/**
 * 167 — La ruta de P7 y las fotos de la ventana de la imagen, cada una con su zoom: sin botones ni giro, y la ✗ de la ruta,
 * entera
 *
 * POR QUE EXISTE
 *
 * Probado en un Android de verdad (usuario): los botones de zoom (−, + y ↺) sobran, porque la imagen se acerca con los
 * dedos, y la ✗ de arriba a la derecha no puede salir cortada por el borde. El zoom de imagen (`js/zoom-de-imagen.js`) lo
 * llevan la imagen de la ruta que enseña la selección al elegir aventura (`#mapa-ruta-overlay`) y las fotos de la ventana de
 * la imagen del padre (la galería), cuyo texto tiene su propio zoom (`zoomDelTexto`, spec 261): decisión del usuario, cada
 * uno el suyo.
 *
 *   IZ-1  La ruta de P7, en 390×844 y en 1920×1080: sin controles de zoom, y la ✗ entera y con margen (al menos 8 px del
 *         borde de arriba de su capa y del derecho).
 *   IZ-2  En los dos sitios, la rueda acerca la imagen, y la imagen no gira: su transformación solo desplaza y escala.
 *   IZ-3  En la ventana de la imagen, la foto y el texto, cada uno con su zoom: acercar la foto no cambia la escala del
 *         texto; agrandar el texto (Ctrl+rueda) no acerca la foto; y al pasar a la foto siguiente, la foto vuelve a su
 *         tamaño.
 *
 * ROJO ANTES QUE VERDE: con las fotos de la galería sin zoom de imagen, caen IZ-2 en la ventana de
 * la imagen e IZ-3. IZ-1 e IZ-2 en la ruta vigilan que el zoom de la selección siga como estaba.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const MARGEN_MINIMO = 8;
const FOTO = 'imagenes/imagenes-aplicación/imagen-no-internet.png';

/** La ruta de P7, al elegir aventura en la selección (el mismo camino que el spec 163). */
async function abrirLaRuta(page) {
  await gotoAndWaitForFase1(page);
  await page.waitForFunction(() => globalThis.sistemaInicializado === true, null, { timeout: 45_000 });
  await page.waitForFunction(() => getComputedStyle(document.getElementById('loading-overlay')).display === 'none', null, { timeout: 30_000 });
  const f = page.frames().find((x) => x.name() === 'seleccion');
  await f.evaluate(() => globalThis.seleccionarIdioma('es'));
  await f.evaluate(() => mostrar(7));
  await f.waitForFunction(() => document.querySelectorAll('#aventuras-dinamicas button:not([disabled])').length >= 2, null, { timeout: 20_000 });
  await f.evaluate(() => globalThis.seleccionarAventura('Aventura1'));
  await f.waitForFunction(() => getComputedStyle(document.getElementById('mapa-ruta-overlay')).display !== 'none', null, { timeout: 15_000 });
  return { marco: f, capa: '#mapa-ruta-wrapper', equis: '#mapa-ruta-wrapper > .btn-cerrar-overlay', zoomable: '#mapa-ruta-wrapper', imagen: '#mapa-ruta-img' };
}

/** La ventana de la imagen del padre, con dos fotos y su texto, como la abre el botón de la imagen de hijo2. */
async function abrirLaVentanaDeLaImagen(page) {
  await gotoAndWaitForFase1(page);
  await page.evaluate((u) => globalThis.mostrarImagenOverlay('', 'prueba', null, { title: 'Título', content: '<p>El texto de la parada.</p>' },
    { imagenes: [u, u], tipo: 'parada', mapa_numero: 3 }), '/' + FOTO);
  await page.waitForFunction(() => { const i = document.getElementById('galeria-img'); return !!i && i.complete && i.naturalWidth > 0; }, null, { timeout: 15_000 });
  return { marco: page.mainFrame(), zoomable: '#galeria-wrapper', imagen: '#galeria-img' };
}

/** Dónde queda la ✗ respecto de su capa y de la ventana de su documento, y cuántos controles de zoom hay en la capa. */
const medir = (sitio) => sitio.marco.evaluate(({ capa, equis }) => {
  const c = document.querySelector(capa).getBoundingClientRect();
  const x = document.querySelector(equis).getBoundingClientRect();
  const gapSuperior = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--gap-superior')) || 0;
  return {
    controles: document.querySelector(capa).closest('#mapa-ruta-overlay').querySelectorAll('.mapa-zoom-controles').length,
    margenArriba: Math.round(x.top - Math.max(c.top, gapSuperior)),
    margenDerecha: Math.round(Math.min(c.right, innerWidth) - x.right),
    dentro: x.top >= 0 && x.left >= 0 && x.right <= innerWidth && x.bottom <= innerHeight,
  };
}, { capa: sitio.capa, equis: sitio.equis });

/**
 * La rueda, con un WheelEvent en la propia página: Playwright no mueve la rueda en WebKit móvil (iphone12), y los dos zooms
 * solo leen del evento `deltaY`, `ctrlKey` y el punto.
 */
const rueda = (marco, selector, { ctrl = false } = {}) => marco.evaluate(({ s, ctrl }) => {
  const el = document.querySelector(s);
  const r = el.getBoundingClientRect();
  el.dispatchEvent(new WheelEvent('wheel', { deltaY: -100, ctrlKey: ctrl, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, bubbles: true, cancelable: true }));
}, { s: selector, ctrl });

test.describe('IZ — la ruta de P7 y las fotos de la ventana de la imagen, cada una con su zoom', () => {
  test.beforeEach(async ({ page, context }) => {
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: 39.47876, longitude: -0.37626 });
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
  });

  for (const [ancho, alto] of [[390, 844], [1920, 1080]]) {
    test(`IZ-1. La ruta de P7, ${ancho}×${alto}: sin controles de zoom, y la ✗ entera y con margen`, async ({ page }) => {
      test.setTimeout(120_000);
      await page.setViewportSize({ width: ancho, height: alto });
      const m = await medir(await abrirLaRuta(page));
      expect.soft(m.controles, 'ningún control de zoom').toBe(0);
      expect(m.dentro, `la ✗ cabe entera en la pantalla (${JSON.stringify(m)})`).toBe(true);
      expect(m.margenArriba, 'margen por arriba').toBeGreaterThanOrEqual(MARGEN_MINIMO);
      expect(m.margenDerecha, 'margen por la derecha').toBeGreaterThanOrEqual(MARGEN_MINIMO);
    });
  }

  for (const [donde, abrir] of [['la ruta de P7', abrirLaRuta], ['la ventana de la imagen', abrirLaVentanaDeLaImagen]]) {
    test(`IZ-2. En ${donde}: la rueda acerca la imagen, y la imagen no gira`, async ({ page }) => {
      test.setTimeout(120_000);
      await page.setViewportSize({ width: 1920, height: 1080 });
      const sitio = await abrir(page);
      await rueda(sitio.marco, sitio.imagen);
      await expect.poll(() => sitio.marco.evaluate((s) => document.querySelector(s).dataset.zoom, sitio.zoomable), { timeout: 5_000, message: 'la rueda acerca la imagen' })
        .toBe('120%');
      const transformacion = await sitio.marco.evaluate((s) => document.querySelector(s).style.transform, sitio.imagen);
      expect(transformacion, 'solo desplaza y escala, sin girar').toMatch(/^translate3d\([^)]*\) scale\([^)]*\)$/);
    });
  }

  test('IZ-3. En la ventana de la imagen, la foto y el texto, cada uno con su zoom', async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 1920, height: 1080 });
    const sitio = await abrirLaVentanaDeLaImagen(page);
    const escalaDelTexto = () => page.evaluate(() => document.getElementById('texto-parada-overlay').style.getPropertyValue('--escala-texto') || '1');
    const zoomDeLaFoto = () => page.evaluate(() => document.getElementById('galeria-wrapper').dataset.zoom || '100%');
    const textoAntes = await escalaDelTexto();

    await rueda(sitio.marco, '#galeria-img');
    await expect.poll(zoomDeLaFoto, { timeout: 5_000, message: 'la rueda acerca la foto' }).toBe('120%');
    expect(await escalaDelTexto(), 'acercar la foto no cambia el texto').toBe(textoAntes);

    await rueda(sitio.marco, '#texto-parada-overlay', { ctrl: true });
    await expect.poll(escalaDelTexto, { timeout: 5_000, message: 'Ctrl+rueda sobre el texto lo agranda' }).not.toBe(textoAntes);
    expect(await zoomDeLaFoto(), 'agrandar el texto no acerca la foto').toBe('120%');

    await page.evaluate(() => document.querySelector('#galeria-controles .galeria-flecha-der:not(.disabled)').click());
    await expect.poll(zoomDeLaFoto, { timeout: 5_000, message: 'la foto siguiente, a su tamaño' }).toBe('100%');
    expect(await page.evaluate(() => document.getElementById('galeria-img').style.transform), 'sin escala').toMatch(/scale\(1\)$/);
  });
});
