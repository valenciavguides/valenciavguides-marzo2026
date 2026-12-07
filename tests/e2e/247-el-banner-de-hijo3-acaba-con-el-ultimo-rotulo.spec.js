/**
 * 247 — El banner de hijo3 acaba con el último rótulo que le llega
 *
 * POR QUE EXISTE
 *
 * El banner de hijo3 enseña el rótulo del elemento que le llega con cada NAVEGACION.CAMBIO_PARADA (`_ponerTituloParada`,
 * audio-hijo3.html), con la marquesina común (`ponerEnMarquesina`, js/utils.js; spec 248): si no cabe, en el fotograma
 * siguiente le pone detrás una copia, oculta a los lectores de pantalla, y lo hace correr en bucle (`.corre`). Esa medida
 * la hace solo el último rótulo que llegó: con dos en el mismo fotograma —al entrar en AVENTURA, el padre pone el inicio, y
 * otro elemento puede llegar enseguida—, la del primero ya no toca el banner. Si la hiciera, mediría el texto del segundo y,
 * si ese no cabe, escribiría encima el primero, con su copia.
 *
 *   BH-1  Dos rótulos en la misma tarea, por el controlador real de hijo3 (uno corto y uno largo): justo después, el banner
 *         dice el último, y dos fotogramas después también, corriendo con su copia, sin rastro del primero. Control: el
 *         corto con su copia cabe en el banner y el largo no: si no cupiera, la medida del largo escribiría el suyo
 *         encima y el fallo no se vería. En un teléfono el banner mide unos 160 px: el corto es una letra.
 *   BH-2  Un rótulo largo solo: dos fotogramas después, corre, con su copia (el mismo rótulo, oculta a los lectores).
 *   BH-3  Un rótulo corto solo: dos fotogramas después, quieto y sin copia.
 *
 * ROJO ANTES QUE VERDE: con la medida de cada llamada actuando sobre el banner cae BH-1 (el banner acaba con el corto
 * duplicado). BH-2 y BH-3 vigilan que la marquesina siga funcionando.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const CORTO = 'A';
const LARGO = '📌1: Torres de Serranos → 🎯: Plaza de la Crida (Puente de Serranos) — Torres de Serranos → Plaza de la Crida 🧭';

/**
 * Los rótulos, en la misma tarea, por el controlador de CAMBIO_PARADA de hijo3; lo que dice el banner (su texto, sin la
 * copia) justo después y dos fotogramas después, si corre y su copia.
 */
const darRotulos = (hijo3, rotulos) => hijo3.evaluate(async (lista) => {
  const span = document.getElementById('titulo-parada-text');
  const caja = document.getElementById('titulo-parada');
  const sinCopia = () => {
    const c = span.cloneNode(true);
    c.querySelector('.marquesina-copia')?.remove();
    return c.textContent;
  };
  await Promise.all(lista.map((titulo, i) => globalThis.mensajeria.despacharLocal({ tipo: 'NAVEGACION.CAMBIO_PARADA', datos: { idPunto: `Av1-P-${i}`, titulo } })));
  const justoDespues = sinCopia();
  await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
  const copia = span.querySelector('.marquesina-copia');
  return {
    justoDespues,
    alFinal: sinCopia(),
    corre: caja.classList.contains('corre'),
    copia: copia ? { texto: copia.textContent, oculta: copia.getAttribute('aria-hidden') } : null,
  };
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
    // El banner, ya con su tamaño (hijo3 se enseña al estar listo): sin él, todo «cabe».
    await hijo3.waitForFunction(() => document.getElementById('titulo-parada')?.clientWidth > 0, null, { timeout: 15_000 });
  });

  test('BH-1. Dos rótulos en la misma tarea: el banner acaba con el último', async () => {
    const cabe = await hijo3.evaluate(({ corto, largo }) => {
      const span = document.getElementById('titulo-parada-text');
      const caja = document.getElementById('titulo-parada');
      const mide = (texto, hueco) => {
        span.textContent = texto;
        span.style.paddingRight = hueco;
        const r = !(caja.scrollWidth > caja.clientWidth);
        span.style.paddingRight = '';
        return r;
      };
      return { cortoConCopia: mide(`${corto}${corto}`, '4rem'), largo: mide(largo, '') };
    }, { corto: CORTO, largo: LARGO });
    expect(cabe, 'control: el corto con su copia cabe y el largo no').toEqual({ cortoConCopia: true, largo: false });
    const r = await darRotulos(hijo3, [CORTO, LARGO]);
    expect(r, 'el último, corriendo con su copia, sin rastro del primero').toEqual({
      justoDespues: LARGO, alFinal: LARGO, corre: true, copia: { texto: LARGO, oculta: 'true' },
    });
  });

  test('BH-2. Un rótulo largo solo: corre, con su copia', async () => {
    const r = await darRotulos(hijo3, [LARGO]);
    expect(r).toEqual({ justoDespues: LARGO, alFinal: LARGO, corre: true, copia: { texto: LARGO, oculta: 'true' } });
  });

  test('BH-3. Un rótulo corto solo: quieto y sin copia', async () => {
    const r = await darRotulos(hijo3, [CORTO]);
    expect(r).toEqual({ justoDespues: CORTO, alFinal: CORTO, corre: false, copia: null });
  });
});
