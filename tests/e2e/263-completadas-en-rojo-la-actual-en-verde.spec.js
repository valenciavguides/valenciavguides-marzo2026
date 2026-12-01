/**
 * 263 — En el listado de paradas y en el mapa completo, las paradas completadas en rojo y la actual en verde
 *
 * POR QUE EXISTE
 *
 * Las paradas completadas salían en verde en el listado y en el mapa completo. El usuario: las completadas en rojo
 * translúcido y la actual en verde translúcido, con los colores de los botones del mundo y el número bien visible; la
 * actual es la última completada (donde va el usuario), y en CASA, la elegida en hijo5. Una sola regla para los dos:
 * la fila actual de _filasDelRecorrido (Script 2), que el listado pinta y que _numerosDeMapaActuales le da al mapa.
 *
 *   CO-1  AVENTURA, con las paradas completadas hasta una con número de mapa (de la tercera en adelante): en el
 *         listado, esa en verde y las de antes en rojo; y los números actuales son los suyos.
 *   CO-2  CASA, con una parada elegida: esa, en verde, y sus números son los actuales.
 *   CO-3  Al completar la siguiente, esa pasa a verde y la que lo estaba, a rojo.
 *   CO-4  El mapa completo solo pinta las referencias: con una parada actual sin referencia propia, el verde va en la
 *         última referencia por la que se ha pasado. En la Aventura1, en «Calle Muro de Santa Ana» (sin número), el 1;
 *         en «Iglesia de San Lorenzo» (sin número, tras un tramo que pasa por el 2), el 2; y en la de 34 km, dentro de
 *         los Jardines del Real (su numeración interior, v…, no se pinta), el 77, la referencia de los Jardines.
 *
 * ROJO ANTES QUE VERDE: con las completadas en verde y sin fila actual caen los cuatro; con el verde solo en los números
 * de la parada actual, CO-4.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

/** Las paradas (y el inicio) de la Aventura1, en orden. */
const puntos = (page) => page.evaluate(() => globalThis.__vv_DATOS_AVENTURAS.Aventura1.coordenadas
  .filter((e) => e.tipo === 'inicio' || e.tipo === 'parada').map((e) => ({ id: e.id, mapa: e.mapa_numero })));

/** El listado de paradas pintado de nuevo: por cada fila de parada, su color (rojo, verde o ninguno). */
async function coloresDelListado(page) {
  await page.evaluate(async () => {
    const ventana = document.getElementById('ventana-listado-paradas-padre');
    if (ventana) {
      ventana.style.display = 'none';
      const scroll = ventana.querySelector('.listado-paradas-scroll');
      if (scroll) scroll.innerHTML = '';
    }
    await globalThis.mensajeria.despacharLocal({ tipo: globalThis.TIPOS_MENSAJE.PARADAS.LISTADO_TOGGLE, datos: { timestamp: Date.now() } });
  });
  await expect.poll(() => page.evaluate(() => document.querySelectorAll('#ventana-listado-paradas-padre .listado-parada-fila').length), { timeout: 20_000 })
    .toBeGreaterThan(5);
  return page.evaluate(() => [...document.querySelectorAll('#ventana-listado-paradas-padre .listado-parada-circulo')].map((c) => {
    const fondo = getComputedStyle(c).backgroundImage;
    if (c.classList.contains('actual')) return fondo.includes('rgba(76, 175, 80') ? 'verde' : 'actual sin verde';
    if (c.classList.contains('completada')) return fondo.includes('rgba(255, 77, 77') ? 'rojo' : 'completada sin rojo';
    return '';
  }));
}

/** Una sola verde, la última coloreada, y las de antes rojas (también las filas puente, que se completan con la parada siguiente). */
function soloLaUltimaVerde(colores, rojasAlMenos, mensaje) {
  const pintadas = colores.filter(Boolean);
  expect(pintadas.at(-1), `${mensaje}: la última, en verde`).toBe('verde');
  expect(pintadas.filter((c) => c === 'verde').length, `${mensaje}: una sola en verde`).toBe(1);
  expect(pintadas.slice(0, -1).filter((c) => c !== 'rojo'), `${mensaje}: las de antes, en rojo`).toEqual([]);
  expect(pintadas.length - 1, `${mensaje}: rojas`).toBeGreaterThanOrEqual(rojasAlMenos);
}

const completar = (page, ids, modo) => page.evaluate(({ ids, modo }) => {
  globalThis.estadoPadre.modo.actual = modo;
  globalThis.estadoPadre.paradasCompletadas = new Map(ids.map((id) => [id, { completada: true }]));
}, { ids, modo });

test.describe('CO — Las completadas en rojo, la actual en verde', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
    await page.evaluate(async () => {
      globalThis.aventuraSeleccionada = 'Aventura1';
      globalThis.idiomaSeleccionado = 'es';
      await globalThis.__cargarDatosAventuraDiferidos();
    });
  });

  test('CO-1. AVENTURA: la última completada en verde, las de antes en rojo; sus números, los actuales', async ({ page }) => {
    const p = await puntos(page);
    // Una con número de mapa: no todas lo llevan (la tercera de la Aventura1 no tiene).
    const i = p.findIndex((x, k) => k >= 2 && x.mapa != null && x.mapa !== '-');
    await completar(page, p.slice(0, i + 1).map((x) => x.id), 'aventura');
    soloLaUltimaVerde(await coloresDelListado(page), 2, 'en el listado');
    const actuales = await page.evaluate(() => globalThis._numerosDeMapaActuales());
    expect(actuales.length, 'control: la actual tiene número').toBeGreaterThan(0);
    expect(String(p[i].mapa).replace(/\s/g, ''), 'los números actuales, los suyos').toContain(actuales[0]);
  });

  test('CO-2. CASA: la elegida en hijo5, en verde, y sus números son los actuales', async ({ page }) => {
    const p = await puntos(page);
    await completar(page, [], 'casa');
    await page.evaluate((id) => { globalThis.estadoPadre.elementoActual = globalThis.filaPorPunto(id); }, p[4].id);
    const colores = await coloresDelListado(page);
    expect(colores.filter(Boolean), 'una sola, en verde').toEqual(['verde']);
    const actuales = await page.evaluate(() => globalThis._numerosDeMapaActuales());
    expect(String(p[4].mapa).replace(/\s/g, ''), 'sus números').toContain(actuales[0]);
  });

  test('CO-3. Al completar la siguiente, esa pasa a verde y la que lo estaba, a rojo', async ({ page }) => {
    const p = await puntos(page);
    await completar(page, p.slice(0, 2).map((x) => x.id), 'aventura');
    soloLaUltimaVerde(await coloresDelListado(page), 1, 'con dos');
    await completar(page, p.slice(0, 3).map((x) => x.id), 'aventura');
    soloLaUltimaVerde(await coloresDelListado(page), 2, 'con tres');
  });

  test('CO-4. Con la actual sin referencia propia, el verde del mapa va en la última referencia por la que se ha pasado', async ({ page }) => {
    // Hasta una parada (incluida), en AVENTURA: los números de mapa en verde.
    const actualesHasta = (aventura, id) => page.evaluate(async ({ aventura, id }) => {
      globalThis.aventuraSeleccionada = aventura;
      await globalThis.__cargarDatosAventuraDiferidos();
      const puntos = globalThis.__vv_DATOS_AVENTURAS[aventura].coordenadas.filter((e) => e.tipo === 'inicio' || e.tipo === 'parada');
      globalThis.estadoPadre.modo.actual = 'aventura';
      globalThis.estadoPadre.paradasCompletadas = new Map(puntos.slice(0, puntos.findIndex((e) => e.id === id) + 1).map((e) => [e.id, { completada: true }]));
      return globalThis._numerosDeMapaActuales();
    }, { aventura, id });
    expect(await actualesHasta('Aventura1', 'Av1-P-1'), 'control: una parada con su número, el suyo').toEqual(['1']);
    expect(await actualesHasta('Aventura1', 'Av1-P-2'), 'Calle Muro de Santa Ana, sin número: el 1').toEqual(['1']);
    expect(await actualesHasta('Aventura1', 'Av1-P-3'), 'Iglesia de San Lorenzo, sin número, tras pasar por el 2: el 2').toEqual(['2']);
    const enLosJardines = await actualesHasta('Aventura34km', 'Av34km-P-120');
    expect(enLosJardines, 'dentro de los Jardines del Real: el 77').toEqual(['77']);
    const nombre = await page.evaluate(() => globalThis.__vv_DATOS_AVENTURAS.Aventura34km.coordenadas.find((e) => e.tipo === 'referencia' && String(e.mapa_numero) === '77')?.nombre);
    expect(nombre, 'la referencia de los Jardines').toContain('Viveros');
  });
});
