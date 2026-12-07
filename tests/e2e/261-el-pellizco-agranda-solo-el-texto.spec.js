/**
 * 261 — En la ventana de la imagen, el pellizco (y Ctrl+rueda) agranda solo el texto, y se queda así
 *
 * POR QUE EXISTE
 *
 * En la pantalla principal los gestos de acercar no acercan la página (js/sin-zoom-de-pagina.js, spec 226), así que el
 * texto de la ventana de la imagen no se podía agrandar. El usuario: el pellizco en esa ventana agranda solo el texto, no
 * la ventana entera. zoomDelTexto (js/utils.js) lo lee sobre el texto y pone su escala en `--escala-texto`, que el CSS
 * multiplica por el tamaño de su letra; la ventana que se vuelve a abrir la conserva.
 *
 *   ZT-1  Ctrl+rueda sobre el texto agranda su letra (también la de su título), y la imagen y la ventana no cambian.
 *   ZT-2  El pellizco con dos dedos sobre el texto lo agranda; el contrario, lo achica.
 *   ZT-3  La escala tiene sus topes (0,8 y 3) y se queda: al cerrar la ventana y volverla a abrir, el texto sale igual.
 *
 * Los dos dedos y el Ctrl+rueda se mandan como eventos sobre el texto (los dedos, con helpers/toques.js; la rueda, un
 * WheelEvent con ctrlKey), igual en los cuatro navegadores.
 *
 * ROJO ANTES QUE VERDE: sin zoomDelTexto caen los tres: el gesto no cambia nada.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');
const { tocar } = require('./helpers/toques');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const IMAGEN = 'imagenes/imagenes-aplicación/imagen-no-internet.png';
const TEXTO = { title: 'Título', content: `<p>${'Un texto que se lee. '.repeat(40)}</p>` };

async function abrir(page) {
  await page.evaluate(({ img, texto }) => globalThis.mostrarImagenOverlay('', 'prueba', null, texto, { imagenes: [img], tipo: 'parada', mapa_numero: 3 }), { img: IMAGEN, texto: TEXTO });
  await expect.poll(() => page.evaluate(() => document.getElementById('texto-parada-overlay')?.style.getPropertyValue('--escala-texto') || null), {
    timeout: 10_000, message: 'el texto, listo para agrandarse',
  }).not.toBeNull();
}

const medidas = (page) => page.evaluate(() => {
  const r = (sel) => { const b = document.querySelector(sel).getBoundingClientRect(); return [Math.round(b.width), Math.round(b.height)]; };
  const texto = document.getElementById('texto-parada-overlay');
  return {
    letra: parseFloat(getComputedStyle(texto).fontSize),
    titulo: parseFloat(getComputedStyle(texto.querySelector('.texto-parada-titulo')).fontSize),
    escala: Number(texto.style.getPropertyValue('--escala-texto')),
    imagen: r('#galeria-wrapper'),
    ventana: r('#imagen-overlay .imagen-contenedor'),
  };
});

/** Un pellizco de dos dedos sobre el texto, de `desde` a `hasta` píxeles de separación. */
async function pellizcar(page, desde, hasta) {
  const TEXTO_SEL = '#texto-parada-overlay';
  const { cx, cy } = await page.evaluate((sel) => {
    const r = document.querySelector(sel).getBoundingClientRect();
    return { cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
  }, TEXTO_SEL);
  const dedos = (sep) => [{ clientX: cx - sep / 2, clientY: cy }, { clientX: cx + sep / 2, clientY: cy }];
  await tocar(page, 'touchstart', dedos(desde), TEXTO_SEL);
  for (let i = 1; i <= 5; i++) await tocar(page, 'touchmove', dedos(desde + ((hasta - desde) * i) / 5), TEXTO_SEL);
  await tocar(page, 'touchend', [], TEXTO_SEL);
}

test.describe('ZT — El pellizco agranda solo el texto', () => {
  test.use({ hasTouch: true });

  test.beforeEach(async ({ page }) => {
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
  });

  test('ZT-1. Ctrl+rueda sobre el texto agranda su letra y la de su título; la imagen y la ventana no cambian', async ({ page }) => {
    await abrir(page);
    const antes = await medidas(page);
    await page.evaluate(() => {
      const el = document.getElementById('texto-parada-overlay');
      const r = el.getBoundingClientRect();
      el.dispatchEvent(new WheelEvent('wheel', { deltaY: -300, deltaMode: 0, ctrlKey: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, bubbles: true, cancelable: true }));
    });
    await expect.poll(async () => (await medidas(page)).letra, { timeout: 5_000, message: 'la letra del texto crece' }).toBeGreaterThan(antes.letra * 1.3);
    const despues = await medidas(page);
    expect(despues.titulo, 'y la de su título').toBeGreaterThan(antes.titulo * 1.3);
    expect({ imagen: despues.imagen, ventana: despues.ventana }, 'la imagen y la ventana, igual').toEqual({ imagen: antes.imagen, ventana: antes.ventana });
  });

  test('ZT-2. El pellizco con dos dedos lo agranda; el contrario, lo achica', async ({ page }) => {
    await abrir(page);
    const antes = await medidas(page);
    await pellizcar(page, 60, 150);
    const grande = await medidas(page);
    expect(grande.escala, 'separando los dedos, más grande').toBeCloseTo(2.5, 1);
    expect(grande.letra).toBeGreaterThan(antes.letra * 2);
    await pellizcar(page, 150, 60);
    expect((await medidas(page)).escala, 'juntándolos, vuelve').toBeCloseTo(1, 1);
  });

  test('ZT-3. Con sus topes, y se queda al volver a abrir la ventana', async ({ page }) => {
    await abrir(page);
    await pellizcar(page, 20, 300);
    expect((await medidas(page)).escala, 'el tope de arriba').toBe(3);
    await page.evaluate(() => globalThis.cerrarImagenOverlay());
    await expect.poll(() => page.evaluate(() => !document.getElementById('imagen-overlay')), { timeout: 5_000 }).toBe(true);
    await abrir(page);
    expect((await medidas(page)).escala, 'vuelta a abrir, igual de grande').toBe(3);
    await pellizcar(page, 300, 20);
    expect((await medidas(page)).escala, 'el tope de abajo').toBe(0.8);
  });
});
