/**
 * 221 — La marca de agua de las fotos de las aventuras
 *
 * POR QUE EXISTE
 *
 * Las fotos de las aventuras (`imagenes/imagenes-aventuras/`) se ven en la ventana de la imagen del padre (la galería,
 * `mostrarImagenOverlay`) con el logo redondo encima, abajo a la izquierda (el pulgar derecho no lo tapa), a medio
 * transparentar: decidido con muestras, el logo mide el 20 % del lado corto de la foto que se ve, y está a un 5 % de ese lado
 * de los bordes inferior e izquierdo, con opacidad 0,5. La foto no se toca: el logo lo pone la app encima. Las demás imágenes
 * de esa ventana (el mapa antiguo, las de cada idioma) no lo llevan.
 *
 *   MA-1  Con una foto de las aventuras, cuando la foto se ve, el logo está encima con ese tamaño, esa distancia y esa opacidad.
 *   MA-2  Con otra imagen (el mapa antiguo), no hay logo.
 *
 * ROJO ANTES QUE VERDE: sin la marca, cae MA-1. MA-2 pasa con los dos (vigila que la marca no se ponga de más).
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const FOTO = 'imagenes/imagenes-aventuras/plaza_reina.jpg';
const OTRA = 'imagenes/mapas-vintage/Av1_mapa.jpg';

async function abrirPadre(page) {
  await page.addInitScript({ path: MAPLIBRE_STUB });
  await injectInitSpy(page);
  await stubCDNResources(page);
  await gotoAndWaitForFase1(page);
}

/** Abre la ventana de la imagen con una imagen y espera a que se vea. */
async function abrirImagen(page, url) {
  await page.evaluate((u) => globalThis.mostrarImagenOverlay(u, 'Prueba'), url);
  await expect.poll(() => page.evaluate(() => {
    const img = document.getElementById('galeria-img');
    return !!img && img.complete && img.naturalWidth > 0 && getComputedStyle(img).opacity === '1';
  }), { timeout: 15_000, message: 'la imagen se ve' }).toBe(true);
}

const medirMarca = (page) => page.evaluate(() => {
  const caja = document.getElementById('galeria-wrapper').getBoundingClientRect();
  const marca = document.querySelector('#galeria-wrapper .galeria-marca-agua');
  if (!marca || marca.hidden || getComputedStyle(marca).display === 'none') return null;
  const r = marca.getBoundingClientRect();
  const corto = Math.min(caja.width, caja.height);
  return {
    lado: r.width / corto, alto: r.height / corto,
    izquierda: (r.left - caja.left) / corto, abajo: (caja.bottom - r.bottom) / corto,
    opacidad: getComputedStyle(marca).opacity,
    fondo: getComputedStyle(marca).backgroundImage,
  };
});

test.describe('MA — la marca de agua de las fotos de las aventuras', () => {
  test('MA-1. Una foto de las aventuras lleva el logo abajo a la izquierda: 20 % del lado corto, a un 5 %, opacidad 0,5', async ({ page }) => {
    await abrirPadre(page);
    await abrirImagen(page, '/' + FOTO);
    const m = await medirMarca(page);
    expect(m, 'hay marca sobre la foto').not.toBeNull();
    expect(m.lado).toBeCloseTo(0.20, 2);
    expect(m.alto).toBeCloseTo(0.20, 2);
    expect(m.izquierda).toBeCloseTo(0.05, 2);
    expect(m.abajo).toBeCloseTo(0.05, 2);
    expect(m.opacidad).toBe('0.5');
    expect(m.fondo, 'es el logo redondo').toContain('logo-redondo.png');
  });

  test('MA-2. Otra imagen (el mapa antiguo) no lleva logo', async ({ page }) => {
    await abrirPadre(page);
    await abrirImagen(page, '/' + OTRA);
    expect(await medirMarca(page)).toBeNull();
  });
});
