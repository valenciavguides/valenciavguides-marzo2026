/**
 * El padre con el MapLibre DE VERDAD (`js/vendor/maplibre-gl-csp.js`), para los specs que miden lo que el de mentira
 * (`maplibre-stub.js`) no hace: teselas que tardan en llegar, animaciones de cámara que duran. Lo usan el 168 (el círculo y
 * las líneas con teselas bajando) y el 222 (la cámara de cada cambio de parada).
 *
 * Las teselas no salen de internet: las sirve `context.route`, con el retraso que diga `teselas.retrasoMs`. El mapa se lee
 * en el prototipo de MapLibre (diagnosticarMapa() llama a getCenter()) y queda en `globalThis.__e2eMapa`, sin publicar
 * nada en la app.
 */
'use strict';

const { expect } = require('@playwright/test');
const { injectInitSpy, gotoAndWaitForFase1 } = require('./boot');

const PNG_1x1 = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
// La atribución que declara OpenFreeMap en su TileJSON (https://tiles.openfreemap.org/planet).
const ATRIBUCION_OPENFREEMAP = '<a href="https://openfreemap.org" target="_blank">OpenFreeMap</a> <a href="https://www.openmaptiles.org/" target="_blank">&copy; OpenMapTiles</a> Data from <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>';

/**
 * Las teselas de los tres modos del mapa, servidas aquí con el retraso que diga `ctl.retrasoMs`. Las primeras `ctl.fallos`
 * peticiones de cada tesela de imagen contestan un 503, y `ctl.pedidas` cuenta las de cada una (por su dirección).
 */
async function teselasControladas(context, { fallos = 0 } = {}) {
  const ctl = { retrasoMs: 0, fallos, pedidas: new Map() };
  const esperar = () => new Promise((r) => setTimeout(r, ctl.retrasoMs));
  const imagen = async (route) => {
    const url = route.request().url();
    ctl.pedidas.set(url, (ctl.pedidas.get(url) || 0) + 1);
    await esperar();
    if (ctl.pedidas.get(url) <= ctl.fallos) return route.fulfill({ status: 503, body: 'caído' }).catch(() => {});
    return route.fulfill({ status: 200, contentType: 'image/png', body: PNG_1x1 }).catch(() => {});
  };
  // El satélite: las ortofotos del PNOA, del IGN.
  await context.route('https://www.ign.es/**', imagen);
  // Las teselas vectoriales, sin datos: las del IGN (el callejero y los nombres del satélite) y las de OpenFreeMap (el
  // nocturno). El TileJSON de OpenFreeMap, con su atribución, la de https://tiles.openfreemap.org/planet.
  const vectorialSinDatos = async (route) => {
    await esperar();
    return route.fulfill({ status: 404, body: '' }).catch(() => {});
  };
  await context.route('https://vt-mapabase.idee.es/**', vectorialSinDatos);
  await context.route('https://tiles.openfreemap.org/**', (route) => {
    if (/\/planet$/.test(route.request().url())) {
      const tilejson = { tilejson: '3.0.0', tiles: ['https://tiles.openfreemap.org/planet/{z}/{x}/{y}.pbf'], minzoom: 0, maxzoom: 14, attribution: ATRIBUCION_OPENFREEMAP };
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(tilejson) }).catch(() => {});
    }
    return vectorialSinDatos(route);
  });
  return ctl;
}

/**
 * Arranca el padre con el MapLibre de verdad y el GPS del contexto en `inicio`, y espera a tener el mapa quieto y
 * localizado en `globalThis.__e2eMapa`. Devuelve el control de las teselas (con `fallos`, las primeras peticiones de cada una fallan).
 * @param {import('@playwright/test').Page} page
 * @param {import('@playwright/test').BrowserContext} context
 * @param {{lat:number, lng:number}} inicio
 * @param {{fallos?: number}} [opciones]
 */
async function arrancarConMapLibreReal(page, context, inicio, { fallos = 0 } = {}) {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: inicio.lat, longitude: inicio.lng, accuracy: 8 });
  const teselas = await teselasControladas(context, { fallos });
  await injectInitSpy(page);
  await gotoAndWaitForFase1(page);
  expect(await page.evaluate(() => typeof globalThis.maplibregl?.Map?.prototype?.isStyleLoaded), 'el MapLibre de verdad').toBe('function');
  await page.evaluate(() => {
    const p = globalThis.maplibregl.Map.prototype;
    const getCenter = p.getCenter;
    p.getCenter = function () { globalThis.__e2eMapa = this; return getCenter.call(this); };
  });
  await page.evaluate(() => globalThis.funcionesMapa.diagnosticarMapa());
  await expect.poll(() => page.evaluate(() => globalThis.__e2eMapa?.loaded?.() === true), { timeout: 30_000 }).toBe(true);
  return teselas;
}

module.exports = { teselasControladas, arrancarConMapLibreReal };
