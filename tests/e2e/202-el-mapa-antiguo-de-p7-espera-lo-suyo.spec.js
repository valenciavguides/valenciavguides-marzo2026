/**
 * 202 — El mapa antiguo de P7 espera lo suyo: sin su tabla o sin su imagen, P7 se queda y sale el aviso (guía §7.1 y §31.1)
 *
 * POR QUE EXISTE
 *
 * Al elegir aventura en P7, la selección enseña el mapa antiguo de la aventura. Si la tabla de los mapas no llegaba, daba la
 * aventura por «sin mapa» y saltaba a P8; si la imagen no llegaba, abría la ventana con la imagen rota. Ninguno de los dos
 * salía en el aviso de lo que no llega. Ahora los dos se piden como lo que pide el usuario: P7 se queda, sale el aviso del
 * padre, y la ventana se abre con la pulsación siguiente, cuando ya han llegado, como las demás ventanas.
 *
 *   MA-1  Con la imagen del mapa cortada: la ventana no se abre, la selección sigue en P7, y la imagen está en lo que falta,
 *         con el aviso; con la imagen ya llegando, el 🌐🔄 la trae (fuera de la lista y sin aviso) y la ventana no se abre
 *         sola; al elegir otra vez la aventura, se abre con su imagen.
 *   MA-2  Con la tabla de los mapas cortada: la selección sigue en P7 (no salta a P8), con el aviso; con la tabla ya
 *         llegando, al elegir otra vez la aventura, se abre el mapa.
 *   MA-3  Control: con todo llegando, al elegir la aventura se abre la ventana con su imagen.
 *
 * ROJO ANTES QUE VERDE: con la selección anterior caen MA-1 (la ventana se abría con la imagen rota) y MA-2 (saltaba a P8).
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const seleccion = (page) => page.frames().find((f) => f.name() === 'seleccion');
const pantallaVisible = (f) => f.evaluate(() => document.querySelector('.pantalla.visible')?.id || null);
const ventanaAbierta = (f) => f.evaluate(() => getComputedStyle(document.getElementById('mapa-vintage-overlay')).display !== 'none');
const imagenCargada = (f) => f.evaluate(() => { const i = document.getElementById('mapa-vintage-img'); return i.complete && i.naturalWidth > 0; });
const avisoVisible = (page) => page.evaluate(() => document.getElementById('internet-overlay')?.classList.contains('show') === true);
const enLaLista = (page, id) => page.evaluate((x) => globalThis.mensajeria.loQueFalta().some((falta) => falta.id === x), id);

/** Corta lo que case con `patron` hasta abrir(); cuenta cada petición con la red que tenía. */
async function cortar(page, patron) {
  const estado = { red: 'cortada', pedidas: [] };
  await page.route(patron, (route) => {
    estado.pedidas.push(estado.red);
    return estado.red === 'cortada' ? route.abort('failed') : route.continue();
  });
  return { abrir() { estado.red = 'buena'; }, get pedidas() { return estado.pedidas; } };
}

/** Arranca la app, elige el idioma y llega a P7 con sus aventuras pintadas. */
async function llegarAP7(page, context) {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: 39.47876, longitude: -0.37626 });
  await page.addInitScript({ path: MAPLIBRE_STUB });
  await injectInitSpy(page);
  await stubCDNResources(page);
  await gotoAndWaitForFase1(page);
  await page.waitForFunction(() => globalThis.sistemaInicializado === true, null, { timeout: 45_000 });
  const f = seleccion(page);
  await f.evaluate(() => globalThis.seleccionarIdioma('es'));
  await f.evaluate(() => mostrar(7));
  await f.waitForFunction(() => document.querySelectorAll('#aventuras-dinamicas button:not([disabled])').length >= 2, null, { timeout: 20_000 });
  return f;
}
test.describe('MA — el mapa antiguo de P7 espera lo suyo', () => {
  test.use({ serviceWorkers: 'block' });

  test('MA-1. Sin la imagen: P7 se queda, en lo que falta; el 🌐🔄 la trae y no abre la ventana; al elegir otra vez, se abre', async ({ page, context }) => {
    test.setTimeout(120_000);
    const f = await llegarAP7(page, context);
    const corte = await cortar(page, '**/publico/imagenes/mapas-vintage/**');
    await f.evaluate(() => globalThis.seleccionarAventura('Aventura1'));
    await expect.poll(() => enLaLista(page, 'seleccion/P7-mapa'), { timeout: 15_000, message: 'la imagen, en lo que falta' }).toBe(true);
    await expect.poll(() => avisoVisible(page), { timeout: 10_000, message: 'con el aviso del padre' }).toBe(true);
    expect({ ventana: await ventanaAbierta(f), pantalla: await pantallaVisible(f) }, 'la ventana no se abre y P7 se queda').toEqual({ ventana: false, pantalla: 'pantalla7' });
    corte.abrir();
    await page.locator('#internet-action').click();
    await expect.poll(() => enLaLista(page, 'seleccion/P7-mapa'), { timeout: 15_000, message: 'el 🌐🔄 la trae: fuera de la lista' }).toBe(false);
    await expect.poll(() => avisoVisible(page), { timeout: 10_000, message: 'y el aviso se quita' }).toBe(false);
    expect(await ventanaAbierta(f), 'la ventana no se abre sola').toBe(false);
    await f.evaluate(() => globalThis.seleccionarAventura('Aventura1'));
    await expect.poll(() => ventanaAbierta(f), { timeout: 10_000, message: 'al elegir otra vez, se abre' }).toBe(true);
    expect(await imagenCargada(f), 'con su imagen').toBe(true);
  });

  test('MA-2. Sin la tabla de los mapas: P7 se queda, con el aviso; con la tabla, al elegir otra vez, se abre el mapa', async ({ page, context }) => {
    test.setTimeout(120_000);
    const f = await llegarAP7(page, context);
    const corte = await cortar(page, '**/js/mapa-vintage-aventuras.js*');
    await f.evaluate(() => globalThis.seleccionarAventura('Aventura1'));
    await expect.poll(() => avisoVisible(page), { timeout: 15_000, message: 'con el primer intento fallido, el aviso del padre' }).toBe(true);
    await expect.poll(() => f.evaluate(() => globalThis.mensajeria.estadoDe('P7-mapas')), { timeout: 40_000, message: 'se rinde' }).toBe('falta');
    expect({ ventana: await ventanaAbierta(f), pantalla: await pantallaVisible(f) }, 'P7 se queda, sin saltar a P8').toEqual({ ventana: false, pantalla: 'pantalla7' });
    corte.abrir();
    await f.evaluate(() => globalThis.seleccionarAventura('Aventura1'));
    await expect.poll(() => ventanaAbierta(f), { timeout: 15_000, message: 'con la tabla, al elegir otra vez, se abre el mapa' }).toBe(true);
    expect(await imagenCargada(f), 'con su imagen').toBe(true);
  });

  test('MA-3. Control: con todo llegando, al elegir la aventura se abre la ventana con su imagen', async ({ page, context }) => {
    const f = await llegarAP7(page, context);
    await f.evaluate(() => globalThis.seleccionarAventura('Aventura1'));
    await expect.poll(() => ventanaAbierta(f), { timeout: 15_000, message: 'se abre la ventana' }).toBe(true);
    expect(await imagenCargada(f), 'con su imagen').toBe(true);
    expect(await pantallaVisible(f), 'en P7').toBe('pantalla7');
  });
});
