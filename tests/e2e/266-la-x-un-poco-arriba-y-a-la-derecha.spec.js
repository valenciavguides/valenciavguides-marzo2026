/**
 * 266 — El dibujo de la ✗, un poco más arriba y un poco más a la derecha dentro de su círculo, sin px fijos
 *
 * POR QUE EXISTE
 *
 * La ✗ de cerrar es una sola en toda la PWA (`css/boton-cerrar.css`). El usuario, viéndola en el móvil: el dibujo de la ✗,
 * un poco más arriba y un poco más a la derecha, «el equivalente a 2 o 3 px» cada uno; y sin px fijos, porque cada
 * pantalla es distinta. El círculo no se mueve.
 *
 *   EQ-1  Con la ✗ de un móvil (390×844), el dibujo está de 2 a 3 px más arriba y de 2 a 3 px más a la derecha que sin el
 *         desplazamiento, en un <button> y en un <div> (las dos formas que tiene en la PWA).
 *   EQ-2  Con la ✗ más pequeña (320×568), el desplazamiento es la misma fracción de su letra: no son px fijos.
 *
 * Se mide la tinta de la ✗ (sus píxeles casi negros) en una captura a 3 píxeles por px, comparada con la misma ✗ sin el
 * desplazamiento (`transform: scaleY(1.4)` en línea). El círculo, el mismo en las dos: control.
 *
 * ROJO ANTES QUE VERDE: con el dibujo sin desplazar caen los dos.
 */
'use strict';

const { test, expect } = require('@playwright/test');

test.use({ deviceScaleFactor: 3 });

// Con su viewport, como las páginas de la app: sin él, un móvil emulado la pinta con 980 px de ancho.
const PAGINA = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="/css/boton-cerrar.css">
  <style>body{margin:0;background:#fff}.caja{position:relative;width:160px;height:90px}</style></head><body>
  <div class="caja"><button type="button" class="btn-cerrar-overlay" id="boton"><span class="icono-x-cerrar">✗</span></button></div>
  <div class="caja"><button type="button" class="btn-cerrar-overlay" id="boton-sin"><span class="icono-x-cerrar" style="transform:scaleY(1.4)">✗</span></button></div>
  <div class="caja"><div class="btn-cerrar-overlay" id="div"><span class="icono-x-cerrar">✗</span></div></div>
  <div class="caja"><div class="btn-cerrar-overlay" id="div-sin"><span class="icono-x-cerrar" style="transform:scaleY(1.4)">✗</span></div></div>
  </body></html>`;

/** El centro de la tinta de la ✗ (sus píxeles casi negros: la ✗ es #0F0616) respecto de su círculo, en px, y el círculo. */
async function tinta(page, id) {
  const caja = await page.locator(`#${id}`).boundingBox();
  const png = await page.locator(`#${id}`).screenshot();
  const t = await page.evaluate(async ({ datos, ancho }) => {
    const img = new Image();
    img.src = `data:image/png;base64,${datos}`;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const d = ctx.getImageData(0, 0, c.width, c.height).data;
    const escala = c.width / ancho;
    let x0 = Infinity; let x1 = -1; let y0 = Infinity; let y1 = -1;
    for (let y = 0; y < c.height; y++) {
      for (let x = 0; x < c.width; x++) {
        const i = (y * c.width + x) * 4;
        if (d[i] + d[i + 1] + d[i + 2] < 150) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      }
    }
    return x1 < 0 ? null : { x: (x0 + x1 + 1) / 2 / escala, y: (y0 + y1 + 1) / 2 / escala, alto: (y1 + 1 - y0) / escala };
  }, { datos: png.toString('base64'), ancho: caja.width });
  const letra = await page.locator(`#${id} .icono-x-cerrar`).evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  return { ...t, circulo: caja.width, letra };
}

/** Cuánto se ha movido el dibujo respecto de la misma ✗ sin desplazar: a la derecha y hacia arriba, en px. */
async function desplazamiento(page, id) {
  const con = await tinta(page, id);
  const sin = await tinta(page, `${id}-sin`);
  expect(con.alto, `${id}: control, la captura tiene la ✗ entera`).toBeGreaterThan(20);
  expect(con.circulo, `${id}: control, el mismo círculo`).toBe(sin.circulo);
  return { derecha: con.x - sin.x, arriba: sin.y - con.y, letra: con.letra };
}

async function abrir(page) {
  await page.route('**/__equis.html', (r) => r.fulfill({ contentType: 'text/html', body: PAGINA }));
  await page.goto('/__equis.html');
  await page.evaluate(() => document.fonts.ready);
}

test.describe('EQ — El dibujo de la ✗, un poco arriba y a la derecha', () => {
  test.describe('un móvil', () => {
    test.use({ viewport: { width: 390, height: 844 } });
    test('EQ-1. De 2 a 3 px más arriba y de 2 a 3 px más a la derecha', async ({ page }) => {
      await abrir(page);
      for (const id of ['boton', 'div']) {
        const d = await desplazamiento(page, id);
        expect(d.derecha, `${id}: a la derecha (${JSON.stringify(d)})`).toBeGreaterThanOrEqual(2);
        expect(d.derecha, `${id}: a la derecha (${JSON.stringify(d)})`).toBeLessThanOrEqual(3);
        expect(d.arriba, `${id}: hacia arriba (${JSON.stringify(d)})`).toBeGreaterThanOrEqual(2);
        expect(d.arriba, `${id}: hacia arriba (${JSON.stringify(d)})`).toBeLessThanOrEqual(3);
      }
    });
  });

  test.describe('una pantalla pequeña', () => {
    test.use({ viewport: { width: 320, height: 568 } });
    test('EQ-2. La misma fracción de su letra, en una ✗ más pequeña', async ({ page }) => {
      await abrir(page);
      const d = await desplazamiento(page, 'boton');
      expect(d.letra, 'control: la ✗ de esta pantalla es más pequeña que la de un móvil de 390 (letra de 27 px)').toBeLessThan(26);
      expect(d.derecha / d.letra, `a la derecha, 0,1 de su letra (${JSON.stringify(d)})`).toBeCloseTo(0.1, 1);
      expect(d.arriba / d.letra, `hacia arriba, 0,1 de su letra (${JSON.stringify(d)})`).toBeCloseTo(0.1, 1);
    });
  });
});
