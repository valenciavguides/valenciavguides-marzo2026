/**
 * 233 — El nombre en pantalla lo compone un solo sitio, en el idioma elegido
 *
 * POR QUE EXISTE
 *
 * El nombre de un elemento salía de tres sitios, cada uno con su forma: el título de su audio (js/audios-aventuras.js,
 * «Parada 1: …», la palabra traducida y el nombre en español) en el banner de hijo3, el listado y la ventana de la imagen;
 * el `nombre` de la tabla del mapa en los carteles de llegada y de bienvenida; y el de la fila del padre en los carteles de
 * transición y el rescate. Ninguno en el idioma del usuario.
 *
 * Decisión del usuario (puntos 10 y 11 de su lista): una tabla de nombres por idioma (js/traducciones-nombres.js, la genera
 * tools/nombres-en-pantalla/generar.cjs) y un solo compositor (js/nombres-en-pantalla.js): una parada, «📌N: nombre»; un
 * tramo, «📌N: inicio → 🎯: fin»; en el banner del audio, « 🧭» al final. N es el número del id del elemento. Sin nombre en
 * el idioma elegido, el español, y se dice en la consola.
 *
 *   CO-1  Una parada: «📌N: nombre», con el nombre corregido de la tabla (no el de los datos).
 *   CO-2  Un tramo: «📌N: inicio → 🎯: fin»; con el banner, « 🧭» al final.
 *   CO-3  El inicio lleva el 0; un tramo sin flecha en los datos tiene el mismo inicio y fin.
 *   CO-4  Un idioma sin tabla: el español, y se dice una vez; un punto que no existe: null, y se dice.
 *   CO-5  Una referencia del mapa: su nombre tal cual; una sin nombre, vacío y sin aviso.
 *   BN-1  El banner de hijo3 enseña el rótulo del elemento al activarse, una parada y un tramo, con su 🧭.
 *   BN-2  Recargado hijo3, el banner vuelve con el rótulo del elemento.
 *   IM-1  La ventana de la imagen lleva el rótulo del elemento en el encabezado de su texto y su nombre en el alt de la foto.
 *
 * Por los caminos reales: el módulo importado en la página; y el padre con sus hijos en AVENTURA, el elemento activado por
 * su cambio de parada y hijo3 recargado por su supervisor (como el spec 125).
 *
 * ROJO ANTES QUE VERDE: sin el compositor caen todos.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const PARADA = { id: 'Av1-P-1', rotulo: '📌1: Plaza de la Crida (Puente de Serranos)' };
const TRAMO = { id: 'Av1-TR-1', rotulo: '📌1: Torres de Serranos → 🎯: Plaza de la Crida (Puente de Serranos)' };

/** Llama al compositor en la página y devuelve lo que contesta, con lo que dijo en la consola mientras. */
const componer = (page, fn, args) => page.evaluate(async ({ fn, args }) => {
  const m = await import('/js/nombres-en-pantalla.js');
  const dichos = [];
  const avisa = console.warn, falla = console.error;
  console.warn = (...a) => { dichos.push(['warn', a.join(' ')]); avisa(...a); };
  console.error = (...a) => { dichos.push(['error', a.join(' ')]); falla(...a); };
  const logger = globalThis.logger; globalThis.logger = undefined;
  try { return { r: m[fn](...args), dichos }; } finally { console.warn = avisa; console.error = falla; globalThis.logger = logger; }
}, { fn, args });

test.describe('CO — El compositor de los nombres en pantalla', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
  });

  test('CO-1. Una parada: «📌N: nombre», con el nombre corregido de la tabla', async ({ page }) => {
    expect((await componer(page, 'rotuloDelElemento', ['Aventura1', 'es', PARADA.id])).r).toBe(PARADA.rotulo);
    const enLosDatos = await page.evaluate(async (i) => (await import('/js/coordenadas-aventuras.js')).DATOS_AVENTURAS.Aventura1['coordenadas-hijo2.html'].coordenadas.find((c) => c.id === i).nombre, PARADA.id);
    expect(enLosDatos, 'control: en los datos se llama de otra forma («crida» en minúscula)').not.toBe('Plaza de la Crida (Puente de Serranos)');
  });

  test('CO-2. Un tramo: «📌N: inicio → 🎯: fin»; con el banner, « 🧭» al final', async ({ page }) => {
    expect((await componer(page, 'rotuloDelElemento', ['Aventura1', 'es', TRAMO.id])).r).toBe(TRAMO.rotulo);
    expect((await componer(page, 'rotuloDelElemento', ['Aventura1', 'es', TRAMO.id, { banner: true }])).r).toBe(`${TRAMO.rotulo} 🧭`);
    expect((await componer(page, 'rotuloDelElemento', ['Aventura1', 'es', PARADA.id, { banner: true }])).r).toBe(`${PARADA.rotulo} 🧭`);
  });

  test('CO-3. El inicio lleva el 0; un tramo sin flecha tiene el mismo inicio y fin', async ({ page }) => {
    expect((await componer(page, 'rotuloDelElemento', ['Aventura1', 'es', 'Av1-P-0'])).r).toBe('📌0: Torres de Serranos');
    expect((await componer(page, 'rotuloDelElemento', ['Aventura1', 'es', 'Av1-TR-19'])).r)
      .toBe('📌19: Lonja de València (Mercado de la Seda) → 🎯: Lonja de València (Mercado de la Seda)');
  });

  test('CO-4. Un idioma sin tabla: el español, y se dice una vez; un punto que no existe: null, y se dice', async ({ page }) => {
    const a = await componer(page, 'rotuloDelElemento', ['Aventura1', 'fr', PARADA.id]);
    expect(a.r, 'sin tabla en francés, el español').toBe(PARADA.rotulo);
    expect(a.dichos.filter(([n, t]) => n === 'warn' && t.includes('fr')).length, 'y se dice').toBe(1);
    const b = await componer(page, 'rotuloDelElemento', ['Aventura1', 'fr', TRAMO.id]);
    expect(b.dichos.filter(([n]) => n === 'warn').length, 'una vez por idioma, no en cada nombre').toBe(0);
    const c = await componer(page, 'rotuloDelElemento', ['Aventura1', 'es', 'Av1-P-999']);
    expect(c.r, 'un punto que no existe').toBeNull();
    expect(c.dichos.filter(([n]) => n === 'error').length, 'y se dice').toBe(1);
  });

  test('CO-5. Una referencia del mapa: su nombre tal cual; una sin nombre, vacío y sin aviso', async ({ page }) => {
    expect((await componer(page, 'nombreDelPunto', ['Aventura1', 'es', 'REF-1'])).r).toBe('Torres de Serranos');
    const v = await componer(page, 'nombreDelPunto', ['Aventura4', 'es', 'REF-39']);
    expect(v.r, 'las huellas v13 de la Aventura4 no tienen nombre').toBe('');
    expect(v.dichos, 'y no es un fallo').toEqual([]);
    expect((await componer(page, 'nombreDelPunto', ['Aventura1', 'es', TRAMO.id])).r, 'un tramo, «inicio → fin»')
      .toBe('Torres de Serranos → Plaza de la Crida (Puente de Serranos)');
  });
});

const hijosListos = (page) => page.waitForFunction(
  () => ['hijo2', 'hijo3', 'hijo4'].every((h) => globalThis.estadoPadre?.hijosInicializados?.has(h)),
  null, { timeout: 90_000 },
);
const banner = (page) => page.evaluate(() => document.getElementById('hijo3')?.contentDocument?.getElementById('titulo-parada-text')?.textContent ?? null);

test.describe('BN — El banner de hijo3 enseña el rótulo del elemento', () => {
  let logs;
  test.beforeEach(async ({ page, context }) => {
    test.setTimeout(150_000);
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: 39.47959, longitude: -0.37583 });
    logs = [];
    page.on('console', (m) => logs.push(m.text()));
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
    await page.evaluate(async () => {
      globalThis.aventuraSeleccionada = 'Aventura1';
      globalThis.idiomaSeleccionado = 'es';
      if (typeof globalThis.__cargarDatosAventuraDiferidos === 'function') await globalThis.__cargarDatosAventuraDiferidos();
      if (!globalThis.AVENTURA_PARADAS?.length) {
        const coords = globalThis.__vv_DATOS_AVENTURAS?.Aventura1?.['coordenadas-hijo2.html']?.coordenadas;
        if (coords?.length) globalThis.AVENTURA_PARADAS = coords;
      }
    });
    await cargarHijosDelPadre(page);
    await hijosListos(page);
    await page.evaluate(() => globalThis.mensajeria.despacharLocal({ tipo: 'SISTEMA.CAMBIO_MODO', datos: { modo: 'aventura' } }));
    await expect.poll(() => page.evaluate(() => globalThis.estadoPadre.modo?.actual), { timeout: 15_000 }).toBe('aventura');
  });

  const activar = async (page, id) => {
    const r = await page.evaluate((i) => globalThis.mensajeria.despacharLocal({ tipo: 'NAVEGACION.CAMBIO_PARADA', datos: { idPunto: i } }), id);
    expect(r?.exito, `${id} tiene que activarse: ${JSON.stringify(r)}`).toBe(true);
  };

  test('BN-1. Al activarse un elemento, el banner enseña su rótulo con 🧭: una parada y un tramo', async ({ page }) => {
    await activar(page, PARADA.id);
    await expect.poll(() => banner(page), { timeout: 10_000, message: 'la parada' }).toContain(`${PARADA.rotulo} 🧭`);
    await activar(page, TRAMO.id);
    await expect.poll(() => banner(page), { timeout: 10_000, message: 'el tramo' }).toContain(`${TRAMO.rotulo} 🧭`);
  });

  test('IM-1. La ventana de la imagen: el rótulo en el encabezado del texto y el nombre en el alt de la foto', async ({ page }) => {
    await activar(page, PARADA.id);
    // Como la pide el botón de la imagen de hijo2 (UI.ACCION_USUARIO, spec 152): el padre resuelve lo del elemento actual.
    await page.evaluate(() => globalThis.mensajeria.despacharLocal({ tipo: 'UI.ACCION_USUARIO', datos: { accion: 'mostrar-imagen' } }));
    const ventana = () => page.evaluate(() => ({
      encabezado: document.querySelector('#imagen-overlay .texto-parada-titulo')?.textContent ?? null,
      alt: document.getElementById('galeria-img')?.getAttribute('alt') ?? null,
    }));
    await expect.poll(() => ventana(), { timeout: 15_000, message: 'la ventana de la imagen de la parada' })
      .toEqual({ encabezado: PARADA.rotulo, alt: 'Plaza de la Crida (Puente de Serranos)' });
  });

  test('BN-2. Recargado hijo3, el banner vuelve con el rótulo del elemento', async ({ page }) => {
    await activar(page, TRAMO.id);
    await expect.poll(() => banner(page), { timeout: 10_000, message: 'precondición: el rótulo en el banner' }).toContain(TRAMO.rotulo);
    // hijo3 deja de contestar (su documento pasa a about:blank) y su supervisor lo recarga, como en el spec 125: tres latidos
    // sin respuesta y el documento nuevo, que hace otra vez su apretón de manos.
    await page.evaluate(() => { document.getElementById('hijo3').contentWindow.location.replace('about:blank'); });
    await page.waitForFunction(() => {
      globalThis.__e2e_cayo3 = globalThis.__e2e_cayo3 || !globalThis.__vv_stateManager.hijoEstaListo('hijo3');
      return globalThis.__e2e_cayo3 && globalThis.__vv_stateManager.hijoEstaListo('hijo3')
        && document.getElementById('hijo3').contentWindow.location.href.includes('audio-hijo3.html');
    }, null, { timeout: 90_000 });
    await expect.poll(() => banner(page), { timeout: 20_000, message: 'el banner del hijo3 recargado' }).toContain(`${TRAMO.rotulo} 🧭`);
  });
});
