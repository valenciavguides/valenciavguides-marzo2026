/**
 * 199 — Una imagen que no llega deja un solo hueco en todo el padre (guía §25.18)
 *
 * POR QUE EXISTE
 *
 * Lo que se veía en lugar de una imagen que no llega salía de dos sitios con dos dibujos: la escalera de la galería, al
 * rendirse, ponía un hueco transparente; el fallback global de imágenes rotas, un cuadro gris con el texto «img». Los
 * dos guardaban la dirección en `dataset.originalSrc`, que no leía nadie. Ahora los dos ponen el mismo hueco con una sola
 * función (ponerHuecoDeImagen).
 *
 *   HU-1  Una imagen del padre sin dueño que da 404: el hueco transparente, con su marca `img-fallback`.
 *   HU-2  La escalera de la galería, al rendirse: el mismo hueco, con la misma marca.
 *
 * ROJO ANTES QUE VERDE: con el padre anterior caen los dos: el cuadro gris en HU-1, y `data-original-src` en los dos.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const nombreNuevo = (extension) => `zz-spec199-${test.info().project.name}-${Date.now().toString(36)}.${extension}`;
/** Lo que enseña un <img> del padre: su dibujo (si es el hueco transparente), su marca y si guarda una dirección. */
const vista = (page, selector) => page.evaluate((s) => {
  const img = document.querySelector(s);
  if (!img) return null;
  const src = decodeURIComponent(img.getAttribute('src') || '');
  return {
    hueco: src.startsWith('data:image/svg+xml') && src.includes('fill="transparent"'),
    marca: img.classList.contains('img-fallback'),
    direccionGuardada: img.hasAttribute('data-original-src'),
  };
}, selector);

async function prepararPadre(page, context) {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: 39.47876, longitude: -0.37626 });
  await page.addInitScript({ path: MAPLIBRE_STUB });
  await injectInitSpy(page);
  await stubCDNResources(page);
  await gotoAndWaitForFase1(page);
}

test.describe('HU — un solo hueco para la imagen que no llega', () => {
  test.use({ serviceWorkers: 'block' });

  test('HU-1. Una imagen sin dueño que da 404: el hueco transparente, con su marca', async ({ page, context }) => {
    await prepararPadre(page, context);
    const url = `imagenes/${nombreNuevo('png')}`;
    await page.evaluate((u) => {
      const img = document.createElement('img');
      img.id = 'zz-spec199';
      img.src = u;
      document.body.appendChild(img);
    }, url);
    await expect.poll(() => vista(page, '#zz-spec199'), { timeout: 5_000, message: 'el hueco, con su marca y sin dirección guardada' })
      .toEqual({ hueco: true, marca: true, direccionGuardada: false });
  });

  test('HU-2. La escalera de la galería, al rendirse: el mismo hueco, con la misma marca', async ({ page, context }) => {
    test.setTimeout(60_000);
    await prepararPadre(page, context);
    const url = `imagenes/imagenes-aventuras/${nombreNuevo('jpg')}`;
    await page.evaluate((u) => { globalThis.idiomaSeleccionado = 'es'; globalThis.mostrarImagenOverlay(u, 'spec 199'); }, url);
    await expect.poll(() => vista(page, '#galeria-img'), { timeout: 30_000, message: 'rendida, el mismo hueco' })
      .toEqual({ hueco: true, marca: true, direccionGuardada: false });
  });
});
