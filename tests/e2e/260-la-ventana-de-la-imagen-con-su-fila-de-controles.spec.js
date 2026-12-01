/**
 * 260 — La ventana de la imagen, con su fila de controles debajo de la imagen
 *
 * POR QUE EXISTE
 *
 * En la ventana de la imagen (la galería del padre) las flechas y los números de mapa iban encima de la foto, y la ✗ en
 * la esquina. El usuario: la imagen menos alta y los controles debajo, entre la imagen y el texto, sin hueco arriba,
 * repartidos a lo ancho y sin solaparse; en una parada ◀ número ✗ ▶, en un tramo ◀ salida ✗ llegada ▶; 📌 y 🎯 dentro
 * del círculo de su número, y todos los círculos del mismo diámetro; sin número, sin círculo. El mapa a pantalla completa
 * no lleva fila: su ✗ sigue en la esquina.
 *
 *   VI-1  Una parada: la fila, en orden, ◀, el número con 📌, la ✗ y ▶.
 *   VI-2  Un tramo: ◀, la salida con 📌, la ✗, la llegada con 🎯 y ▶, en la primera imagen y en la última.
 *   VI-3  La fila va entre la imagen y el texto, sin pisar ninguno; sus círculos miden lo que la ✗ y están repartidos a lo
 *         ancho, sin solaparse; y la imagen empieza arriba del todo de la ventana.
 *   VI-4  Con una sola imagen, las dos flechas están, apagadas.
 *   VI-5  El mapa a pantalla completa (el mapa antiguo): sin fila, con su ✗.
 *
 * ROJO ANTES QUE VERDE: con la ventana anterior caen VI-1 a VI-4 (sin fila: las flechas y los números encima de la foto, y
 * en un tramo cada número en una sola imagen). VI-5 pasa con las dos.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const IMAGEN = 'imagenes/imagenes-aplicación/imagen-no-internet.png';
const MAPA_ANTIGUO = 'imagenes/mapas-vintage/Av1_mapa.jpg';

/** La fila, pieza a pieza: qué es cada una (flecha encendida o apagada, número con su emoji, ✗). */
const fila = (page) => page.evaluate(() => {
  const f = document.getElementById('galeria-controles');
  if (!f) return null;
  return [...f.children].map((el) => {
    if (el.classList.contains('galeria-flecha')) return `${el.classList.contains('galeria-flecha-izq') ? '◀' : '▶'}${el.classList.contains('disabled') ? ' apagada' : ''}`;
    if (el.classList.contains('btn-cerrar-overlay')) return '✗';
    if (el.classList.contains('galeria-numero')) return `${el.querySelector('.galeria-numero-emoji')?.textContent}${el.querySelector('.galeria-numero-texto')?.textContent}`;
    return `? ${el.className}`;
  });
});

async function abrir(page, opciones) {
  await page.evaluate((o) => globalThis.mostrarImagenOverlay('', 'prueba', null, null, o), opciones);
  await expect.poll(() => page.evaluate(() => !!document.getElementById('imagen-overlay')), { timeout: 10_000 }).toBe(true);
}

const siguiente = (page) => page.evaluate(() => document.querySelector('#galeria-controles .galeria-flecha-der:not(.disabled)')?.click());

test.describe('VI — La ventana de la imagen, con su fila de controles', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
  });

  test('VI-1. Una parada: ◀, el número con 📌, la ✗ y ▶', async ({ page }) => {
    await abrir(page, { imagenes: [IMAGEN, IMAGEN], tipo: 'parada', mapa_numero: 17 });
    expect(await fila(page)).toEqual(['◀ apagada', '📌17', '✗', '▶']);
  });

  test('VI-2. Un tramo: ◀, la salida con 📌, la ✗, la llegada con 🎯 y ▶, en la primera imagen y en la última', async ({ page }) => {
    await abrir(page, { imagenes: [IMAGEN, IMAGEN, IMAGEN], tipo: 'tramo', mapa_numero: '7→4→8' });
    expect(await fila(page), 'la primera imagen').toEqual(['◀ apagada', '📌7', '✗', '🎯8', '▶']);
    await siguiente(page);
    await siguiente(page);
    expect(await fila(page), 'la última imagen').toEqual(['◀', '📌7', '✗', '🎯8', '▶ apagada']);
  });

  test('VI-3. Entre la imagen y el texto, del diámetro de la ✗, repartidos y sin solaparse; la imagen arriba del todo', async ({ page }) => {
    await page.evaluate(() => globalThis.mostrarImagenOverlay('', 'prueba', null, { title: 'Título', content: '<p>Un texto.</p>' }, { imagenes: [
      'imagenes/imagenes-aplicación/imagen-no-internet.png', 'imagenes/imagenes-aplicación/imagen-no-internet.png'], tipo: 'tramo', mapa_numero: '6→9' }));
    await expect.poll(() => page.evaluate(() => document.querySelectorAll('#galeria-controles > *').length), { timeout: 10_000 }).toBe(5);
    const m = await page.evaluate(() => {
      const r = (el) => el.getBoundingClientRect();
      const caja = document.querySelector('#imagen-overlay .imagen-contenedor');
      // Contra el borde de dentro de la ventana (su marco verde es un borde).
      const contenedor = { top: r(caja).top + caja.clientTop };
      const imagen = r(document.getElementById('galeria-wrapper'));
      const f = r(document.getElementById('galeria-controles'));
      const texto = r(document.getElementById('texto-parada-overlay'));
      const piezas = [...document.querySelectorAll('#galeria-controles > *')].map(r);
      const equis = parseFloat(getComputedStyle(document.querySelector('#galeria-controles .btn-cerrar-overlay')).width);
      const huecos = piezas.slice(1).map((p, i) => p.left - piezas[i].right);
      return {
        imagenArriba: Math.round(imagen.top - contenedor.top),
        filaTrasImagen: Math.round(f.top - imagen.bottom),
        textoTrasFila: Math.round(texto.top - f.bottom),
        diametros: piezas.map((p) => [Math.round(p.width), Math.round(p.height)]),
        equis: Math.round(equis),
        dentroDeLaFila: piezas.every((p) => p.top >= f.top - 0.5 && p.bottom <= f.bottom + 0.5 && p.left >= f.left - 0.5 && p.right <= f.right + 0.5),
        huecoMin: Math.min(...huecos),
        huecoMax: Math.max(...huecos),
      };
    });
    expect(m.imagenArriba, 'la imagen empieza arriba del todo, sin hueco').toBe(0);
    expect(m.filaTrasImagen, 'la fila, justo debajo de la imagen').toBe(0);
    expect(m.textoTrasFila, 'y el texto, justo debajo de la fila').toBe(0);
    expect(m.diametros, 'todos del diámetro de la ✗').toEqual(Array(5).fill([m.equis, m.equis]));
    expect(m.dentroDeLaFila, 'dentro de la fila').toBe(true);
    expect(m.huecoMin, 'sin solaparse').toBeGreaterThan(0);
    expect(m.huecoMax - m.huecoMin, 'repartidos a lo ancho: huecos iguales').toBeLessThanOrEqual(2);
  });

  test('VI-4. Con una sola imagen, las dos flechas están, apagadas', async ({ page }) => {
    await abrir(page, { imagenes: [IMAGEN], tipo: 'parada', mapa_numero: 5 });
    expect(await fila(page)).toEqual(['◀ apagada', '📌5', '✗', '▶ apagada']);
  });

  test('VI-5. El mapa a pantalla completa: sin fila, con su ✗', async ({ page }) => {
    // Como lo abre el padre (el mapa antiguo del selector de mapa): a pantalla completa y con su zoom.
    await page.evaluate((u) => globalThis.mostrarImagenOverlay(u, 'Mapa', null, null, { objectFit: 'fill', fullHeight: true, zoomable: true }), '/' + MAPA_ANTIGUO);
    await expect.poll(() => page.evaluate(() => !!document.getElementById('imagen-overlay')), { timeout: 10_000 }).toBe(true);
    expect(await page.evaluate(() => ({
      fila: !!document.getElementById('galeria-controles'),
      equis: document.querySelectorAll('#imagen-overlay .btn-cerrar-overlay').length,
    }))).toEqual({ fila: false, equis: 1 });
  });
});
