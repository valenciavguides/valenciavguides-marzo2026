/**
 * 196 — El asistente y los nietos esperan lo que no llega: sus ventanas de texto, los textos de Jaime y la imagen del puzzle
 * (estudio K-202 y K-178; guía §31.1)
 *
 * POR QUE EXISTE
 *
 * Las ventanas de términos y agradecimientos del asistente esperaban su texto y, si no llegaba, no se abrían sin decir nada (el
 * rechazo, sin dueño, le llegaba al padre como un error no controlado: K-202). El vídeo de introducción esperaba los textos de
 * Jaime 8 s como mucho y seguía sin bocadillos (K-178). El puzzle enseñaba «❌ Error: No se pudo cargar la imagen del puzzle»
 * en español, sin volver a pedirla. Ahora los tres piden como lo que pide el usuario (conseguir o apuntarFalta, del bus): con
 * el primer intento fallido sale el aviso de lo que no llega del padre (sube desde el nieto, por su frame); lo que no ha
 * llegado se espera, y al llegar se usa.
 *
 *   NA-1  El asistente, sin los términos: la ventana no se abre y sale el aviso; el 🌐🔄 los trae y no la abre sola; al
 *         pulsar otra vez, se abre con su texto.
 *   NA-2  El vídeo de introducción, sin los textos de Jaime: no empieza (sin bocadillo), y sale el aviso; el 🌐🔄 los trae y
 *         el vídeo empieza con su primer bocadillo.
 *   NA-3  El puzzle de la selección con su imagen en 404: el aviso del servidor con el 404, sin el error en español; con la
 *         imagen ya en su sitio, el 🌐🔄 la trae y el aviso se quita.
 *
 * ROJO ANTES QUE VERDE: con el asistente, el vídeo y el puzzle anteriores caen los tres: sin aviso (y NA-2, además, el vídeo
 * empezaba a los 8 s sin bocadillos; NA-3, con el error en español).
 */
'use strict';

const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const LEAFLET_STUB = path.join(__dirname, 'helpers/leaflet-stub.js');
const RAIZ = path.join(__dirname, '..', '..');
const UNA_FOTO = path.join(RAIZ, 'imagenes', 'imagenes-aventuras', 'torres_de_serranos_front.jpg');

const marco = (page, nombre) => page.frames().find((f) => f.name() === nombre);
const marcoPorDireccion = (page, trozo) => page.frames().find((f) => f.url().includes(trozo));
const aviso = (page) => page.evaluate(() => ({
  visible: document.getElementById('internet-overlay')?.classList.contains('show') === true,
  imagen: decodeURIComponent(document.getElementById('internet-overlay-img')?.getAttribute('src') || '').split('/').pop(),
  detalle: document.getElementById('internet-overlay-detalle')?.textContent ?? null,
}));
const avisoVisible = (page) => aviso(page).then((a) => a.visible);

/** Corta lo que case con `patron` hasta abrir(); cuenta cada petición con la red que tenía. */
async function cortar(page, patron) {
  const estado = { red: 'cortada', pedidas: [] };
  await page.route(patron, (route) => {
    estado.pedidas.push(estado.red);
    return estado.red === 'cortada' ? route.abort('failed') : route.continue();
  });
  return { abrir() { estado.red = 'buena'; }, get pedidas() { return estado.pedidas; } };
}

async function prepararPadre(page, context) {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: 39.47876, longitude: -0.37626 });
  await page.addInitScript({ path: MAPLIBRE_STUB });
  await injectInitSpy(page);
  await stubCDNResources(page);
  await gotoAndWaitForFase1(page);
}

test.describe('NA — el asistente y los nietos esperan lo que no llega', () => {
  test.use({ serviceWorkers: 'block' });

  test('NA-1. El asistente sin los términos: la ventana no se abre; el 🌐🔄 los trae; al pulsar otra vez, se abre', async ({ page, context }) => {
    test.setTimeout(120_000);
    await prepararPadre(page, context);
    await cargarHijosDelPadre(page);
    const corte = await cortar(page, '**/js/terminos-aventuras.js*');
    const h6 = marco(page, 'hijo6-chat');
    // La flecha de la respuesta que lleva a los términos (la de los datos y terceros), pulsada como la pulsa el usuario.
    const pulsarTerminos = () => h6.evaluate(() => {
      const respuesta = [...document.querySelectorAll('.respuesta-texto')].find((p) => p.textContent.includes('Sus datos no se comparten con terceros'));
      respuesta.querySelector('.respuesta-enlace-flecha').click();
    });
    const ventanaAbierta = () => h6.evaluate(() => document.getElementById('chat-modal-overlay').classList.contains('visible'));
    await pulsarTerminos();
    await expect.poll(() => avisoVisible(page), { timeout: 10_000, message: 'con el primer intento fallido, el aviso del padre' }).toBe(true);
    expect(await ventanaAbierta(), 'la ventana no se abre sin su texto').toBe(false);
    await expect.poll(() => h6.evaluate(() => globalThis.mensajeria.estadoDe('texto-terminos')), { timeout: 40_000, message: 'se rinde' }).toBe('falta');
    corte.abrir();
    await page.locator('#internet-action').click();
    await expect.poll(() => avisoVisible(page), { timeout: 15_000, message: 'el 🌐🔄 los trae: el aviso se quita' }).toBe(false);
    expect(await ventanaAbierta(), 'y no la abre sola').toBe(false);
    const pedidas = corte.pedidas.length;
    await pulsarTerminos();
    await expect.poll(ventanaAbierta, { timeout: 5_000, message: 'al pulsar otra vez, se abre' }).toBe(true);
    expect((await h6.evaluate(() => document.getElementById('chat-modal-contenido').textContent.trim())).length, 'con su texto').toBeGreaterThan(200);
    expect(corte.pedidas.length, 'sin pedirlo otra vez: ya había llegado').toBe(pedidas);
  });

  test('NA-2. El vídeo sin los textos de Jaime: no empieza, con el aviso; el 🌐🔄 los trae y empieza con su bocadillo', async ({ page, context }) => {
    test.setTimeout(120_000);
    await prepararPadre(page, context);
    await page.waitForFunction(() => document.getElementById('seleccion')?.contentWindow?.mensajeria?.tieneControlador?.('SISTEMA.PADRE_CONFIRMA_HIJO_LISTO') === true, null, { timeout: 30_000 });
    // El vídeo corre sus escenas con un Leaflet de mentira: el de unpkg, stubCDNResources lo sirve vacío.
    await page.route('**/unpkg.com/leaflet@*/dist/leaflet.js', (route) => route.fulfill({ contentType: 'text/javascript', path: LEAFLET_STUB }));
    const corte = await cortar(page, '**/publico/textos/espanol/jaime.json*');
    await marco(page, 'seleccion').evaluate(() => { idiomaSeleccionado = 'es'; void mostrar(4); });
    await expect.poll(() => Boolean(marcoPorDireccion(page, 'video-intro.html')), { timeout: 10_000, message: 'el vídeo, en P4' }).toBe(true);
    const vi = () => marcoPorDireccion(page, 'video-intro.html');
    const bocadillo = () => vi().evaluate(() => document.getElementById('jaime-band')?.classList.contains('on') === true);
    const caballero = () => vi().evaluate(() => document.getElementById('knight')?.classList.contains('show') === true);
    await expect.poll(() => avisoVisible(page), { timeout: 10_000, message: 'con el primer intento fallido, el aviso del padre' }).toBe(true);
    await expect.poll(() => vi().evaluate(() => globalThis.mensajeria?.estadoDe?.('textos-jaime') ?? null), { timeout: 40_000, message: 'se rinden' }).toBe('falta');
    // Rendidos a los 15 s: pasados los 8 s que antes esperaba, el vídeo sigue sin empezar (ni bocadillo ni caballero).
    expect({ bocadillo: await bocadillo(), caballero: await caballero() }, 'sin los textos, el vídeo no empieza').toEqual({ bocadillo: false, caballero: false });
    corte.abrir();
    await page.locator('#internet-action').click();
    await expect.poll(bocadillo, { timeout: 20_000, message: 'el 🌐🔄 los trae: el vídeo empieza con su primer bocadillo' }).toBe(true);
    expect(await avisoVisible(page), 'y el aviso se quita').toBe(false);
  });

  test('NA-3. El puzzle con su imagen en 404: el aviso con el 404, sin el error en español; el 🌐🔄 la trae', async ({ page, context }) => {
    test.setTimeout(120_000);
    await prepararPadre(page, context);
    await page.waitForFunction(() => document.getElementById('seleccion')?.contentWindow?.mensajeria?.tieneControlador?.('SISTEMA.PADRE_CONFIRMA_HIJO_LISTO') === true, null, { timeout: 30_000 });
    const nombre = `zz-spec196-${test.info().project.name}-${Date.now().toString(36)}.jpg`;
    const ruta = path.join(RAIZ, 'imagenes', 'imagenes-aventuras', nombre);
    // El puzzle de la selección con una imagen que el servidor no tiene: un 404 de verdad (la copia de los puzzles sí llega).
    await page.route('**/publico/puzzles/puzzles.json*', (route) => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ 'PZ-intro': { id: 'PZ-intro', imagen: `imagenes/imagenes-aventuras/${nombre}` } }),
    }));
    try {
      await marco(page, 'seleccion').evaluate(() => { idiomaSeleccionado = 'es'; void mostrar(6); });
      await expect.poll(() => aviso(page), { timeout: 15_000, message: 'el aviso del servidor con el 404' })
        .toEqual({ visible: true, imagen: 'foto-no-servidor.png', detalle: '404' });
      const pz = () => marcoPorDireccion(page, 'puzzle.html');
      expect(await pz().evaluate(() => getComputedStyle(document.getElementById('errorMsg')).display), 'sin el error en español').toBe('none');
      fs.copyFileSync(UNA_FOTO, ruta);
      await page.locator('#internet-action').click();
      await expect.poll(() => avisoVisible(page), { timeout: 15_000, message: 'el 🌐🔄 la trae: el aviso se quita' }).toBe(false);
      expect(await pz().evaluate(() => getComputedStyle(document.getElementById('errorMsg')).display)).toBe('none');
    } finally {
      fs.rmSync(ruta, { force: true });
    }
  });
});
