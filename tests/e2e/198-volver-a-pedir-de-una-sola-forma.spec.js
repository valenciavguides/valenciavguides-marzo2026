/**
 * 198 — Volver a pedir un fichero, de una sola forma (estudio K-208 y K-177; guía §31.1)
 *
 * POR QUE EXISTE
 *
 * Lo que falta, el aviso, el 🌐🔄 y los reintentos son uno, pero el último paso —qué hace cada sitio para volver a
 * pedir su fichero— lo escribía cada uno a su manera: `load()`, la misma dirección otra vez, `?_vvr=<n>`, `?_v=`. Con un
 * <img> que dio error, WebKit no vuelve a pedir la misma dirección (el puzzle no volvía a pedir su imagen en el iPhone:
 * NA-3 del spec 196), y la única forma que vale para todo —imagen, audio y vídeo; 404 y red colgada; los cuatro
 * navegadores— es una dirección nueva con `_v` (medido). Ahora todos usan volverAPedir (js/utils.js), ESLint no deja
 * `.load()`, y el service worker guarda la copia bajo la dirección de verdad.
 *
 *   VP-1  volverAPedir pide con una dirección nueva cada vez, con el resto de la dirección igual y un solo `_v`.
 *   VP-2  La galería: el 🌐🔄 vuelve a pedir la foto que falta con una dirección nueva (antes de su primer escalón).
 *   VP-3  La galería: el escalón de la escalera, también con una dirección nueva.
 *   VP-4  El vídeo del padre: el 🌐🔄, con su reintento propio ya rendido, lo vuelve a pedir con una dirección nueva.
 *   VP-5  El service worker guarda una imagen pedida con `_v` bajo su dirección de verdad, una sola vez.
 *
 * Los demás sitios —el audio de hijo3 (AU-1 del spec 193), el puzzle (NA-3 del 196), el audio de P11 y los reintentos
 * de audio y de vídeo— usan la misma función: ESLint no deja `.load()` fuera de js/utils.js.
 *
 * ROJO ANTES QUE VERDE: con el padre, js/utils.js y sw.js anteriores caen los cinco. Control de mutación: con el
 * `reintentar` del vídeo devuelto a `video.load()`, cae VP-4.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');
const { BASE_URL_RED_CONTROLADA, abrirRedControlada } = require('./helpers/red-controlada');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const RAIZ = path.join(__dirname, '..', '..');
const UNA_FOTO = 'imagenes/imagenes-aventuras/torres_de_serranos_front.jpg';
/** Un nombre de fichero que no existe, distinto en cada pasada y en cada navegador. */
const nombreNuevo = (extension) => `zz-spec198-${test.info().project.name}-${Date.now().toString(36)}.${extension}`;
const loQueFalta = (page) => page.evaluate(() => globalThis.mensajeria.loQueFalta().map((f) => f.id));
/** El `src` de un elemento del padre, partido: la ruta, sus parámetros y cuántos `_v` lleva. */
const direccionDe = (page, selector) => page.evaluate((s) => {
  const el = document.querySelector(s);
  const src = el?.getAttribute('src') || '';
  if (!src) return null;
  const u = new URL(src, location.href);
  return { ruta: decodeURIComponent(u.pathname), v: u.searchParams.getAll('_v'), otros: [...u.searchParams.keys()].filter((k) => k !== '_v') };
}, selector);

async function prepararPadre(page, context) {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: 39.47876, longitude: -0.37626 });
  await page.addInitScript({ path: MAPLIBRE_STUB });
  await injectInitSpy(page);
  await stubCDNResources(page);
  await gotoAndWaitForFase1(page);
}

test.describe('VP — volver a pedir, de una sola forma', () => {
  test.use({ serviceWorkers: 'block' });

  test('VP-1. volverAPedir: una dirección nueva cada vez, el resto igual y un solo _v', async ({ page, context }) => {
    await prepararPadre(page, context);
    const r = await page.evaluate(() => {
      const img = new Image();
      globalThis.volverAPedir(img, 'imagenes/zz-spec198.jpg?a=1');
      const primera = img.getAttribute('src');
      globalThis.volverAPedir(img);
      return { primera, segunda: img.getAttribute('src') };
    });
    for (const d of [r.primera, r.segunda]) {
      const u = new URL(d);
      expect(u.pathname, 'la misma ruta').toBe('/imagenes/zz-spec198.jpg');
      expect(u.searchParams.get('a'), 'los demás parámetros, igual').toBe('1');
      expect(u.searchParams.getAll('_v').length, 'un solo _v').toBe(1);
    }
    expect(r.segunda, 'cada vez, otra dirección').not.toBe(r.primera);
  });

  test('VP-2. La galería: el 🌐🔄 vuelve a pedir la foto que falta con una dirección nueva', async ({ page, context }) => {
    await prepararPadre(page, context);
    const url = `imagenes/imagenes-aventuras/${nombreNuevo('jpg')}`;
    await page.evaluate((u) => { globalThis.idiomaSeleccionado = 'es'; globalThis.mostrarImagenOverlay(u, 'spec 198'); }, url);
    // Con el primer fallo, antes de que se agote la gracia de la escalera (4 s): el primer escalón todavía no ha pedido nada.
    await expect.poll(() => loQueFalta(page), { timeout: 3_000, message: 'la foto, en lo que falta' }).toEqual([`foto:${url}`]);
    expect((await direccionDe(page, '#galeria-img')).v, 'antes del 🌐🔄, la dirección de verdad').toEqual([]);
    await page.evaluate(() => globalThis.mensajeria.volverAPedirTodo());
    const d = await direccionDe(page, '#galeria-img');
    expect(d.ruta, 'la misma foto').toBe(`/${url}`);
    expect(d.v.length, 'con una dirección nueva').toBe(1);
  });

  test('VP-3. La galería: el escalón de la escalera, también con una dirección nueva', async ({ page, context }) => {
    await prepararPadre(page, context);
    const url = `imagenes/imagenes-aventuras/${nombreNuevo('jpg')}`;
    await page.evaluate((u) => { globalThis.idiomaSeleccionado = 'es'; globalThis.mostrarImagenOverlay(u, 'spec 198'); }, url);
    await expect.poll(async () => (await direccionDe(page, '#galeria-img'))?.v.length ?? 0,
      { timeout: 8_000, message: 'tras la gracia (4 s), el escalón pide con una dirección nueva' }).toBe(1);
    const d = await direccionDe(page, '#galeria-img');
    expect(d.ruta, 'la misma foto').toBe(`/${url}`);
    expect(d.otros, 'sin ningún otro parámetro').toEqual([]);
  });

  test('VP-4. El vídeo: el 🌐🔄, con su reintento propio rendido, lo vuelve a pedir con una dirección nueva', async ({ page, context }) => {
    test.setTimeout(60_000);
    const rendido = { si: false };
    page.on('console', (m) => { if (/\[video-playback-utils\] error de carga tras \d+ reintentos/.test(m.text())) rendido.si = true; });
    await prepararPadre(page, context);
    const url = `videos-aventuras/${nombreNuevo('mp4')}`;
    await page.evaluate((u) => globalThis.mostrarVideoOverlay(u, 'spec 198'), url);
    await expect.poll(() => loQueFalta(page), { timeout: 10_000, message: 'el vídeo, en lo que falta' }).toEqual([`video:${url}`]);
    // Con sus reintentos propios rendidos, nada más cambia su dirección: lo que la cambie es el 🌐🔄.
    await expect.poll(() => rendido.si, { timeout: 20_000, message: 'el reintento propio del vídeo se rinde' }).toBe(true);
    const antes = await page.evaluate(() => document.querySelector('#video-overlay video')?.getAttribute('src'));
    await page.evaluate(() => globalThis.mensajeria.volverAPedirTodo());
    const despues = await page.evaluate(() => document.querySelector('#video-overlay video')?.getAttribute('src'));
    expect(despues, 'otra dirección').not.toBe(antes);
    const d = await direccionDe(page, '#video-overlay video');
    expect(d.ruta, 'el mismo vídeo').toBe(`/${url}`);
    expect(d.v.length, 'con un solo _v').toBe(1);
  });
});

test.describe('VP — el service worker, con la red de verdad', () => {
  test.use({ baseURL: BASE_URL_RED_CONTROLADA, serviceWorkers: 'allow' });

  let red;
  test.beforeAll(async () => { red = await abrirRedControlada(); });
  test.afterEach(() => red.limpiar());
  test.afterAll(() => red.cerrar());

  test('VP-5. Una imagen pedida con _v se guarda bajo su dirección de verdad, una sola vez', async ({ page, context }) => {
    test.setTimeout(90_000);
    if (!fs.existsSync(path.join(RAIZ, UNA_FOTO))) throw new Error(`falta la foto del spec: ${UNA_FOTO}`);
    await prepararPadre(page, context);
    await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker?.controller),
      { timeout: 30_000, message: 'el service worker controla la página' }).toBe(true);
    const estado = await page.evaluate(async (foto) => (await fetch(`/${foto}?_v=spec198`)).status, UNA_FOTO);
    expect(estado, 'la foto llega').toBe(200);
    const claves = () => page.evaluate(async (foto) => {
      const cache = await caches.open('vvguides-media-v1');
      return (await cache.keys()).map((r) => new URL(r.url)).filter((u) => u.pathname === `/${foto}`).map((u) => u.search);
    }, UNA_FOTO);
    await expect.poll(claves, { timeout: 10_000, message: 'en la caché de imágenes, bajo su dirección de verdad' }).toEqual(['']);
    // Y se encuentra pedida con otra dirección nueva: no se guarda dos veces.
    await page.evaluate(async (foto) => { await (await fetch(`/${foto}?_v=otra198`)).blob(); }, UNA_FOTO);
    expect(await claves(), 'una sola copia').toEqual(['']);
  });
});
