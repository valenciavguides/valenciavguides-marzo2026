/**
 * 247 — El banner de hijo3 acaba con el último rótulo que le llega
 *
 * POR QUE EXISTE
 *
 * El banner de hijo3 enseña el rótulo del elemento que le llega con cada NAVEGACION.CAMBIO_PARADA (`_ponerTituloParada`,
 * audio-hijo3.html). Si no cabe, en el fotograma siguiente lo escribe dos veces seguidas y le pone la clase `marquee`, que lo
 * hace correr en bucle. Esa medida la hace solo el último rótulo que llegó: con dos en el mismo fotograma —al entrar en
 * AVENTURA, el padre pone el inicio, y otro elemento puede llegar enseguida—, la del primero ya no vale y no toca el banner.
 * Si la hiciera, mediría el texto del segundo y, si ese no cabe, escribiría encima el primero duplicado; con el primero
 * duplicado cabiendo, la del segundo no haría nada y el banner se quedaría con el rótulo viejo.
 *
 *   BH-1  Dos rótulos en la misma tarea, por el controlador real de hijo3 (uno corto y uno largo): justo después, el banner
 *         dice el último, y dos fotogramas después también, en su marquesina, sin rastro del primero. Control: el corto
 *         duplicado cabe en el banner y el largo no, que es lo que deja al banner con el rótulo viejo.
 *   BH-2  Un rótulo largo solo: dos fotogramas después, escrito dos veces con sus cinco espacios duros y con `marquee`.
 *   BH-3  Un rótulo corto solo: dos fotogramas después, una vez y sin `marquee`.
 *
 * ROJO ANTES QUE VERDE: con la medida de cada llamada actuando sobre el banner cae BH-1 (el banner acaba con el corto
 * duplicado). BH-2 y BH-3 pasan con los dos: vigilan que la marquesina siga como estaba.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const CORTO = '📌0: A 🧭';
const LARGO = '📌1: Torres de Serranos → 🎯: Plaza de la Crida (Puente de Serranos) — Torres de Serranos → Plaza de la Crida 🧭';
const SEPARADOR = ' '.repeat(5);

/** Los rótulos, en la misma tarea, por el controlador de CAMBIO_PARADA de hijo3; lo que dice el banner justo después y dos fotogramas después. */
const darRotulos = (hijo3, rotulos) => hijo3.evaluate(async (lista) => {
  const span = document.getElementById('titulo-parada-text');
  const caja = document.getElementById('titulo-parada');
  await Promise.all(lista.map((titulo, i) => globalThis.mensajeria.despacharLocal({ tipo: 'NAVEGACION.CAMBIO_PARADA', datos: { idPunto: `Av1-P-${i}`, titulo } })));
  const justoDespues = span.textContent;
  await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
  return { justoDespues, alFinal: span.textContent, marquee: caja.classList.contains('marquee') };
}, rotulos);

test.describe('BH — El banner de hijo3 acaba con el último rótulo que le llega', () => {
  let hijo3;

  test.beforeEach(async ({ page, context }) => {
    test.setTimeout(120_000);
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: 39.47959, longitude: -0.37583 });
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
    await page.evaluate(() => { globalThis.aventuraSeleccionada = 'Aventura1'; globalThis.idiomaSeleccionado = 'es'; });
    await cargarHijosDelPadre(page);
    await page.waitForFunction(() => globalThis.estadoPadre?.hijosInicializados?.has('hijo3'), null, { timeout: 90_000 });
    hijo3 = page.frames().find((f) => f.url().includes('audio-hijo3.html'));
    expect(hijo3 == null, 'el marco de hijo3').toBe(false);
  });

  test('BH-1. Dos rótulos en la misma tarea: el banner acaba con el último', async () => {
    const cabe = await hijo3.evaluate(({ corto, largo, sep }) => {
      const span = document.getElementById('titulo-parada-text');
      const caja = document.getElementById('titulo-parada');
      const mide = (texto) => { span.textContent = texto; return !(span.scrollWidth > caja.clientWidth); };
      return { cortoDoble: mide(`${corto}${sep}${corto}`), largo: mide(largo) };
    }, { corto: CORTO, largo: LARGO, sep: SEPARADOR });
    expect(cabe, 'control: el corto duplicado cabe y el largo no').toEqual({ cortoDoble: true, largo: false });
    const r = await darRotulos(hijo3, [CORTO, LARGO]);
    expect(r.justoDespues, 'justo después, el último').toBe(LARGO);
    expect(r.alFinal, 'dos fotogramas después, el último en su marquesina, sin el primero').toBe(`${LARGO}${SEPARADOR}${LARGO}`);
    expect(r.marquee, 'con su marquesina').toBe(true);
  });

  test('BH-2. Un rótulo largo solo: dos veces y en marquesina', async () => {
    const r = await darRotulos(hijo3, [LARGO]);
    expect(r).toEqual({ justoDespues: LARGO, alFinal: `${LARGO}${SEPARADOR}${LARGO}`, marquee: true });
  });

  test('BH-3. Un rótulo corto solo: una vez y quieto', async () => {
    const r = await darRotulos(hijo3, [CORTO]);
    expect(r).toEqual({ justoDespues: CORTO, alFinal: CORTO, marquee: false });
  });
});
