/**
 * 194 — La foto, el vídeo y el texto de la ventana de la imagen que no llegan (estudio K-176, K-201 y K-178; guía §31.1)
 *
 * POR QUE EXISTE
 *
 * Al rendirse, la escalera de las fotos ponía un hueco transparente y lo escribía en la consola; el vídeo iba en un
 * <source>, así que su `error` no llegaba al <video> (ni el aviso ni los reintentos se enteraban: medido en K-176) y una
 * precarga fallida dejaba el reproductor vacío; y el texto de la ventana de la imagen, si no llegaban sus párrafos, salía
 * como «texto no disponible» aunque existiera. Ahora la foto y el vídeo que se están mirando entran en la lista de lo que
 * falta con su primer fallo y el número de su respuesta (errorDeUnFichero), y salen al llegar o al cerrar la ventana; y la
 * ventana de la imagen se abre cuando su texto ha llegado, como la del reto.
 *
 *   FV-1  Una foto que da 404: con el primer fallo, el aviso del servidor con el 404. El fichero se pone en su sitio
 *         cuando la escalera se ha rendido, así que lo que la trae es el 🌐🔄 (no un escalón suyo): se ve, sin la marca
 *         de hueco de la rendición, y el aviso se quita.
 *   FV-2  Al cerrar la galería, la foto que no llega sale de lo que falta y el aviso se quita.
 *   FV-3  Un vídeo que da 404: el aviso con el 404; el 🌐🔄 lo trae (sus primeros datos) y el aviso se quita.
 *   FV-4  Sin los párrafos, la ventana de la imagen no se abre y sale el aviso; nada dice «texto no disponible». El 🌐🔄
 *         los trae, el aviso se quita y la ventana sigue cerrada; al pedirla otra vez, se abre con su texto.
 *
 * Las fotos y el vídeo, con 404 de verdad del servidor y un fichero que el spec copia y borra al acabar (en WebKit,
 * page.route no ve la descarga de un medio). Los párrafos son un `fetch`: con page.route.
 *
 * ROJO ANTES QUE VERDE: con el padre anterior caen los cuatro: sin aviso (FV-1, FV-3), sin nada que quitar (FV-2), y la
 * ventana de la imagen abierta con «texto no disponible» (FV-4).
 * Y FV-1, con una escalera que no quita su marca de hueco al volver a empezar: la foto llega y sigue marcada (medido con
 * esa línea quitada, en chromium y en iphone12).
 */
'use strict';

const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const RAIZ = path.join(__dirname, '..', '..');
const UNA_FOTO = path.join(RAIZ, 'imagenes', 'imagenes-aventuras', 'torres_de_serranos_front.jpg');
const UN_VIDEO = path.join(RAIZ, 'videos-aventuras', 'video_intro_ejemplo.mp4');
const PARRAFOS = '**/js/parrafos-textos/parrafos-texto-espanol.json*';

const aviso = (page) => page.evaluate(() => ({
  visible: document.getElementById('internet-overlay')?.classList.contains('show') === true,
  imagen: decodeURIComponent(document.getElementById('internet-overlay-img')?.getAttribute('src') || '').split('/').pop(),
  detalle: document.getElementById('internet-overlay-detalle')?.textContent ?? null,
}));
const avisoVisible = (page) => aviso(page).then((a) => a.visible);
const loQueFalta = (page) => page.evaluate(() => globalThis.mensajeria.loQueFalta().map((f) => f.id));
const ventanaDeLaImagen = (page) => page.evaluate(() => document.getElementById('imagen-overlay')?.classList.contains('visible') === true);
/** Un nombre de fichero que no existe, distinto en cada pasada y en cada navegador. */
const nombreNuevo = (extension) => `zz-spec194-${test.info().project.name}-${Date.now().toString(36)}.${extension}`;

async function prepararPadre(page, context) {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: 39.47876, longitude: -0.37626 });
  await page.addInitScript({ path: MAPLIBRE_STUB });
  await injectInitSpy(page);
  await stubCDNResources(page);
  await gotoAndWaitForFase1(page);
}

test.describe('FV — la foto, el vídeo y el texto que no llegan', () => {
  test.use({ serviceWorkers: 'block' });

  test('FV-1. Una foto que da 404: el aviso con su número; el 🌐🔄 la trae, se ve y el aviso se quita', async ({ page, context }) => {
    test.setTimeout(90_000);
    await prepararPadre(page, context);
    const nombre = nombreNuevo('jpg');
    const ruta = path.join(RAIZ, 'imagenes', 'imagenes-aventuras', nombre);
    const url = `imagenes/imagenes-aventuras/${nombre}`;
    try {
      await page.evaluate((u) => { globalThis.idiomaSeleccionado = 'es'; globalThis.mostrarImagenOverlay(u, 'spec 194'); }, url);
      // Antes de que se agote la gracia de la escalera (4 s): con el `error` del primer intento, no con el escalón.
      await expect.poll(() => aviso(page), { timeout: 3_000, message: 'con el primer fallo, el aviso del servidor con el 404' })
        .toEqual({ visible: true, imagen: 'foto-no-servidor.png', detalle: '404' });
      expect(await loQueFalta(page)).toEqual([`foto:${url}`]);
      // La foto se pone en su sitio cuando la escalera se ha rendido (su marca de hueco): si no, un escalón suyo la traería
      // antes que el 🌐🔄 y el clic competiría con él.
      await expect.poll(() => page.evaluate(() => document.getElementById('galeria-img')?.classList.contains('img-fallback') === true), {
        timeout: 30_000, message: 'la escalera se rinde (su marca de hueco)',
      }).toBe(true);
      fs.copyFileSync(UNA_FOTO, ruta);
      await page.locator('#internet-action').click();
      await expect.poll(() => avisoVisible(page), { timeout: 15_000, message: 'el 🌐🔄 la trae: el aviso se quita' }).toBe(false);
      expect(await page.evaluate(() => {
        const img = document.getElementById('galeria-img');
        return { cargada: img.complete && img.naturalWidth > 0, hueco: img.classList.contains('img-fallback') };
      }), 'y la foto se ve').toEqual({ cargada: true, hueco: false });
      expect(await loQueFalta(page)).toEqual([]);
    } finally {
      fs.rmSync(ruta, { force: true });
    }
  });

  test('FV-2. Al cerrar la galería, la foto que no llega sale de lo que falta', async ({ page, context }) => {
    await prepararPadre(page, context);
    const url = `imagenes/imagenes-aventuras/${nombreNuevo('jpg')}`;
    await page.evaluate((u) => { globalThis.idiomaSeleccionado = 'es'; globalThis.mostrarImagenOverlay(u, 'spec 194'); }, url);
    await expect.poll(() => avisoVisible(page), { timeout: 3_000, message: 'la foto que no llega, en el aviso' }).toBe(true);
    await page.evaluate(() => globalThis.cerrarImagenOverlay());
    await expect.poll(() => loQueFalta(page), { timeout: 5_000, message: 'al cerrar, sale de lo que falta' }).toEqual([]);
    expect(await avisoVisible(page), 'y el aviso se quita').toBe(false);
  });

  test('FV-3. Un vídeo que da 404: el aviso con su número; el 🌐🔄 lo trae y el aviso se quita', async ({ page, context }) => {
    // Los reintentos propios del vídeo (`reproducirVideoConBuffer`: dos `load()`) traerían el fichero en cuanto está en su
    // sitio: se pone cuando se han rendido, y así lo que lo trae es el 🌐🔄 (en iphone12, si no, gana el reintento propio).
    const rendido = { si: false };
    page.on('console', (m) => { if (/\[video-playback-utils\] error de carga tras \d+ reintentos/.test(m.text())) rendido.si = true; });
    await prepararPadre(page, context);
    const nombre = nombreNuevo('mp4');
    const ruta = path.join(RAIZ, 'videos-aventuras', nombre);
    const url = `videos-aventuras/${nombre}`;
    try {
      await page.evaluate((u) => globalThis.mostrarVideoOverlay(u), url);
      await expect.poll(() => aviso(page), { timeout: 10_000, message: 'con el primer fallo, el aviso del servidor con el 404' })
        .toEqual({ visible: true, imagen: 'foto-no-servidor.png', detalle: '404' });
      expect(await loQueFalta(page)).toEqual([`video:${url}`]);
      await expect.poll(() => rendido.si, { timeout: 15_000, message: 'los reintentos propios del vídeo se rinden (la consola lo dice)' }).toBe(true);
      fs.copyFileSync(UN_VIDEO, ruta);
      await page.locator('#internet-action').click();
      await expect.poll(() => avisoVisible(page), { timeout: 20_000, message: 'el 🌐🔄 lo trae: el aviso se quita' }).toBe(false);
      expect(await page.evaluate(() => {
        const v = document.querySelector('#video-overlay video');
        return v.readyState >= v.HAVE_CURRENT_DATA;
      }), 'con sus primeros datos').toBe(true);
      await page.evaluate(() => globalThis.cerrarVideoOverlay());
    } finally {
      fs.rmSync(ruta, { force: true });
    }
  });

  test('FV-4. Sin los párrafos, la ventana de la imagen no se abre y sale el aviso; al llegar, se abre al pedirla', async ({ page, context }) => {
    test.setTimeout(120_000);
    await prepararPadre(page, context);
    expect(await page.evaluate(async () => {
      globalThis.aventuraSeleccionada = 'Aventura1';
      globalThis.idiomaSeleccionado = 'es';
      return globalThis.__cargarDatosAventuraDiferidos();
    }), 'la fase 2 de la Aventura1 en español').toBe(true);
    await cargarHijosDelPadre(page);
    let red = 'cortada';
    const pedidas = [];
    await page.route(PARRAFOS, (route) => {
      pedidas.push(red);
      return red === 'cortada' ? route.abort('failed') : route.continue();
    });
    // El elemento activo es la parada con su foto y su texto; se pide la ventana de la imagen como la pide hijo2.
    await page.evaluate(() => {
      const fila = globalThis.DATOS_PADRE?.Aventura1?.es?.elementosIDpadre?.find((e) => e.parada_id === 'Av1-P-1');
      globalThis.estadoPadre.elementoActual = fila;
    });
    const pedirLaVentana = () => page.evaluate(() => globalThis.mensajeria.despacharLocal({ tipo: 'UI.ACCION_USUARIO', datos: { accion: 'mostrar-imagen' } }));
    const pedida = pedirLaVentana();
    await expect.poll(() => avisoVisible(page), { timeout: 10_000, message: 'con el primer intento fallido, el aviso' }).toBe(true);
    await pedida;
    expect(await ventanaDeLaImagen(page), 'se rinde: la ventana no se abre').toBe(false);
    expect(await loQueFalta(page), 'el texto, en lo que falta').toEqual(['texto-txt-Av1-P1-es']);

    red = 'buena';
    await page.locator('#internet-action').click();
    await expect.poll(() => avisoVisible(page), { timeout: 15_000, message: 'el 🌐🔄 los trae: el aviso se quita' }).toBe(false);
    expect(await ventanaDeLaImagen(page), 'y la ventana sigue cerrada: no se abre sola').toBe(false);

    await pedirLaVentana();
    await expect.poll(() => ventanaDeLaImagen(page), { timeout: 10_000, message: 'al pedirla otra vez, se abre' }).toBe(true);
    const texto = await page.evaluate(() => document.querySelector('#texto-parada-overlay .texto-parada-contenido')?.textContent || '');
    expect(texto.length, 'con su texto').toBeGreaterThan(100);
    expect(texto, 'nada dice «texto no disponible»').not.toContain('📖');
    expect(pedidas.filter((p) => p === 'buena').length, 'los párrafos, pedidos una vez al volver la red').toBe(1);
  });
});
