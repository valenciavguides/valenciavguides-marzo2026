/**
 * 203 — El clip de Jaime que no llega sale en el aviso, como el vídeo del padre (guía §31.1 y §35)
 *
 * POR QUE EXISTE
 *
 * La escena del dron del vídeo de introducción (sceneVid) enseña un clip. Si no llegaba, la escena enseñaba un reproductor
 * vacío, sin aviso, y nada lo volvía a pedir. Ahora el clip que no llega va a lo que falta, como el vídeo de la ventana del
 * padre (§15): sale el aviso del padre, que sube desde el nieto; el 🌐🔄 lo vuelve a pedir; y al llegar sus datos, o al salir
 * de la escena, sale de la lista. La escena no lo espera: el botón de seguir funciona igual.
 *
 * El clip que no llega es un 404 de verdad (un nombre que el servidor no tiene, como en el spec 194): en WebKit, page.route
 * no ve la descarga de un <video>, y un corte por ruta no se aplicaría.
 *
 *   CJ-1  Un clip que da 404, vigilado (_vigilarClipDeJaime): entra en lo que falta, con el aviso; con el fichero ya en su
 *         sitio, el 🌐🔄 lo trae (con sus primeros datos) y sale de la lista.
 *   CJ-2  Si el clip ya había fallado antes (la precarga del principio), al vigilarlo entra en lo que falta enseguida; al dejar
 *         de vigilarlo (salir de la escena), sale.
 *   CJ-3  La escena del dron vigila su clip y deja de vigilarlo al salir.
 *
 * ROJO ANTES QUE VERDE: con el vídeo de introducción anterior caen los tres: el clip que no llegaba no salía en el aviso.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const LEAFLET_STUB = path.join(__dirname, 'helpers/leaflet-stub.js');
const RAIZ = path.join(__dirname, '..', '..');
const EL_CLIP = path.join(RAIZ, 'publico', 'videos', 'video_intro_ejemplo.mp4');
const ID = 'seleccion/video-intro/clip-jaime';

const marco = (page, nombre) => page.frames().find((f) => f.name() === nombre);
const marcoPorDireccion = (page, trozo) => page.frames().find((f) => f.url().includes(trozo));
const avisoVisible = (page) => page.evaluate(() => document.getElementById('internet-overlay')?.classList.contains('show') === true);
const enLaLista = (page) => page.evaluate((x) => globalThis.mensajeria.loQueFalta().some((falta) => falta.id === x), ID);
const nombreNuevo = () => `zz-spec203-${test.info().project.name}-${Date.now().toString(36)}.mp4`;

/** El padre con la selección en P4: el vídeo de introducción cargado dentro, como lo ve el usuario. */
async function videoDeIntroduccion(page, context) {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: 39.47876, longitude: -0.37626 });
  await page.addInitScript({ path: MAPLIBRE_STUB });
  await injectInitSpy(page);
  await stubCDNResources(page);
  // El vídeo corre sus escenas con un Leaflet de mentira: el de unpkg, stubCDNResources lo sirve vacío.
  await page.route('**/unpkg.com/leaflet@*/dist/leaflet.js', (route) => route.fulfill({ contentType: 'text/javascript', path: LEAFLET_STUB }));
  await gotoAndWaitForFase1(page);
  await page.waitForFunction(() => document.getElementById('seleccion')?.contentWindow?.mensajeria?.tieneControlador?.('SISTEMA.PADRE_CONFIRMA_HIJO_LISTO') === true, null, { timeout: 30_000 });
  await marco(page, 'seleccion').evaluate(() => { idiomaSeleccionado = 'es'; void mostrar(4); });
  await expect.poll(() => Boolean(marcoPorDireccion(page, 'video-intro.html')), { timeout: 10_000, message: 'el vídeo, en P4' }).toBe(true);
  const vi = marcoPorDireccion(page, 'video-intro.html');
  await vi.waitForFunction(() => typeof globalThis.mensajeria?.apuntarFalta === 'function', null, { timeout: 15_000 });
  return vi;
}

/** Un <video> como el de la escena, con la dirección dada, puesto en la página del vídeo de introducción. */
const ponerVideo = (vi, url) => vi.evaluate((u) => {
  const v = document.createElement('video');
  v.id = 'zz-spec203';
  v.muted = true; v.playsInline = true; v.preload = 'auto';
  v.style.cssText = 'position:fixed;width:2px;height:2px;opacity:0';
  v.src = u;
  document.body.appendChild(v);
}, url);

test.describe('CJ — el clip de Jaime que no llega', () => {
  test.use({ serviceWorkers: 'block' });

  test('CJ-1. Un clip que da 404: en lo que falta, con el aviso; con el fichero en su sitio, el 🌐🔄 lo trae', async ({ page, context }) => {
    test.setTimeout(120_000);
    const nombre = nombreNuevo();
    const ruta = path.join(RAIZ, 'publico', 'videos', nombre);
    const url = `publico/videos/${nombre}`;
    try {
      const vi = await videoDeIntroduccion(page, context);
      await ponerVideo(vi, url);
      await vi.evaluate((u) => { globalThis.__dejarSpec203 = _vigilarClipDeJaime(document.getElementById('zz-spec203'), u); }, url);
      await expect.poll(() => enLaLista(page), { timeout: 15_000, message: 'el clip, en lo que falta' }).toBe(true);
      await expect.poll(() => avisoVisible(page), { timeout: 10_000, message: 'con el aviso del padre' }).toBe(true);
      fs.copyFileSync(EL_CLIP, ruta);
      await page.locator('#internet-action').click();
      await expect.poll(() => enLaLista(page), { timeout: 20_000, message: 'el 🌐🔄 lo trae: fuera de la lista' }).toBe(false);
      expect(await vi.evaluate(() => { const v = document.getElementById('zz-spec203'); return v.readyState >= v.HAVE_CURRENT_DATA; }), 'con sus primeros datos').toBe(true);
      await vi.evaluate(() => globalThis.__dejarSpec203());
    } finally {
      fs.rmSync(ruta, { force: true });
    }
  });

  test('CJ-2. Ya fallado antes: al vigilarlo entra en lo que falta enseguida; al dejar de vigilarlo, sale', async ({ page, context }) => {
    test.setTimeout(120_000);
    const url = `publico/videos/${nombreNuevo()}`;
    const vi = await videoDeIntroduccion(page, context);
    await ponerVideo(vi, url);
    await vi.waitForFunction(() => document.getElementById('zz-spec203').error !== null, null, { timeout: 15_000 });
    await vi.evaluate((u) => { globalThis.__dejarSpec203 = _vigilarClipDeJaime(document.getElementById('zz-spec203'), u); }, url);
    await expect.poll(() => enLaLista(page), { timeout: 15_000, message: 'ya fallado: en lo que falta enseguida' }).toBe(true);
    await vi.evaluate(() => globalThis.__dejarSpec203());
    await expect.poll(() => enLaLista(page), { timeout: 10_000, message: 'al dejar de vigilarlo, sale' }).toBe(false);
  });

  test('CJ-3. La escena del dron vigila su clip y deja de vigilarlo al salir', async ({ page, context }) => {
    const vi = await videoDeIntroduccion(page, context);
    const escena = await vi.evaluate(() => (typeof sceneVid === 'function' ? sceneVid.toString() : ''));
    expect(escena, 'vigila su clip').toMatch(/const _dejarDeVigilarClip = _vid \? _vigilarClipDeJaime\(_vid, VIDEO_INTRO_SRC\)/);
    expect(escena, 'y deja de vigilarlo al salir').toMatch(/_dejarDeVigilarClip\(\);/);
  });
});
