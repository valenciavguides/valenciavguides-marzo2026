/**
 * 225 — El reloj de la aventura: cuenta hasta cero, lo pinta un solo sitio y su ventana se cierra sola
 *
 * POR QUE EXISTE
 *
 * El reloj lo lleva hijo1 (extrainfo-hijo1.html): cuenta el tiempo de la aventura segundo a segundo y se lo manda al padre,
 * que lo enseña en la ventana del reloj (#ventana-temporizador-padre) cuando el usuario toca el icono del reloj. Ningún
 * spec llevaba la cuenta a cero. El formato HHH:MM:SS se ponía en dos sitios (hijo1 para la ventana al abrirse, el padre
 * para cada segundo), y la ventana solo se cerraba con otro toque: el usuario la quiere como un vistazo, que se cierra solo
 * a los 4 s.
 *
 *   RC-1  Con 3 s, hijo1 cuenta 2, 1 y 0, uno por segundo, y en cero le dice al padre que el tiempo se ha agotado: el padre
 *         enseña su modal y deja los hijos sin pulsar.
 *   RC-2  La ventana del reloj, abierta con el icono de hijo1, enseña el tiempo que queda en HHH:MM:SS y sigue la cuenta.
 *   RC-3  Los dos mensajes del reloj (TEMPORIZADOR.TOGGLE y AVENTURA.TIEMPO_ACTUALIZADO) llevan lo que el padre lee,
 *         `{ tiempoRestante, estado, timestamp }`: el formato lo pone el padre, en un solo sitio.
 *   RC-4  La ventana del reloj se cierra sola a los 4 s de abrirse.
 *
 * Por los caminos reales: el padre con sus hijos en AVENTURA (sin el modo desarrollador: con él el reloj no arranca, spec
 * 41), el reloj arrancado por el padre (`_iniciarTemporizadorAventura`, con 3 s de tiempo restante) y la ventana abierta
 * con el menú y el icono de hijo1, como el spec 131.
 *
 * ROJO ANTES QUE VERDE: RC-3 cae con el formato en hijo1 (los mensajes llevan `tiempoFormateado`, `tiempoTotal`…) y RC-4
 * con la ventana que solo se cierra con otro toque; RC-1 y RC-2 pasan antes y después.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const hijo1 = (page) => page.frames().find((f) => f.name() === 'hijo1-opciones');
const reloj = (s) => `${String(Math.floor(s / 3600)).padStart(3, '0')}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

/** Lo que el padre oye del reloj de hijo1 desde ahora: los dos mensajes del reloj y el fin del tiempo, con su hora. */
async function oirElReloj(page) {
  await page.evaluate(() => {
    globalThis.__reloj = [];
    globalThis.addEventListener('message', (e) => {
      const m = e.data;
      if (m?.origen === 'hijo1-opciones' && /^(TEMPORIZADOR\.TOGGLE|AVENTURA\.TIEMPO_ACTUALIZADO|AVENTURA\.TIEMPO_AGOTADO)$/.test(m.tipo)) {
        globalThis.__reloj.push({ tipo: m.tipo, datos: m.datos ?? null, t: performance.now() });
      }
    });
  });
}
const oido = (page, tipo) => page.evaluate((t) => (globalThis.__reloj || []).filter((m) => m.tipo === t), tipo);

/** El reloj, arrancado por el padre con `segundos` de tiempo restante. */
const arrancarReloj = (page, segundos) => page.evaluate((s) => globalThis._iniciarTemporizadorAventura('Aventura1', globalThis.estadoPadre, '[spec 225]', s), segundos);

/** La ventana del reloj, abierta como la abre el usuario: el menú de hijo1 y su icono del reloj. */
async function abrirVentanaDelReloj(page) {
  await hijo1(page).evaluate(() => document.getElementById('mas-opciones').click());
  await expect.poll(() => hijo1(page).evaluate(() => getComputedStyle(document.getElementById('icono-temporizador')).display !== 'none'),
    { timeout: 5_000, message: 'el menú de hijo1 se abre y enseña el icono del reloj' }).toBe(true);
  await hijo1(page).evaluate(() => document.getElementById('icono-temporizador').click());
}
const ventanaVisible = (page) => page.evaluate(() => {
  const v = document.getElementById('ventana-temporizador-padre');
  return !!v && v.style.display !== 'none';
});
const textoDelReloj = (page) => page.evaluate(() => document.getElementById('tiempo-display-padre')?.textContent ?? null);

test.describe('RC — El reloj de la aventura', () => {
  test.beforeEach(async ({ page, context }) => {
    // Antes del goto: el GPS real se enciende al entrar en AVENTURA.
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: 39.47876, longitude: -0.37626 });
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
    await page.evaluate(async () => {
      globalThis.aventuraSeleccionada = 'Aventura1';
      globalThis.idiomaSeleccionado = 'es';
      if (typeof globalThis.__cargarDatosAventuraDiferidos === 'function') await globalThis.__cargarDatosAventuraDiferidos();
    });
    await cargarHijosDelPadre(page);
    await page.waitForFunction(() => ['hijo1-opciones', 'hijo2', 'hijo3', 'hijo4'].every((h) => globalThis.estadoPadre?.hijosInicializados?.has(h)), null, { timeout: 90_000 });
    await page.evaluate(() => globalThis.mensajeria.despacharLocal({ tipo: 'SISTEMA.CAMBIO_MODO', datos: { modo: 'aventura' } }));
    await expect.poll(() => page.evaluate(() => globalThis.estadoPadre.modo?.actual), { timeout: 15_000 }).toBe('aventura');
    expect(await page.evaluate(() => globalThis._devModeActivo === true), 'precondición: sin el modo desarrollador').toBe(false);
    await oirElReloj(page);
  });

  test('RC-1. Con 3 s, hijo1 cuenta 2, 1 y 0 y el padre enseña el tiempo agotado', async ({ page }) => {
    await arrancarReloj(page, 3);
    await expect.poll(async () => (await oido(page, 'AVENTURA.TIEMPO_AGOTADO')).length, { timeout: 10_000, message: 'en cero, hijo1 dice que el tiempo se ha agotado' }).toBe(1);
    // La cuenta que empieza con este arranque: el padre ya había arrancado el reloj al entrar en AVENTURA, con el tiempo de
    // la aventura, y este arranque lo vuelve a empezar.
    const cuenta = (await oido(page, 'AVENTURA.TIEMPO_ACTUALIZADO')).map((m) => m.datos?.tiempoRestante);
    expect(cuenta.slice(cuenta.lastIndexOf(2)), 'uno por segundo, hasta cero').toEqual([2, 1, 0]);
    const tiempos = (await oido(page, 'AVENTURA.TIEMPO_ACTUALIZADO')).slice(-3).map((m) => m.t);
    for (let i = 1; i < tiempos.length; i++) {
      expect(tiempos[i] - tiempos[i - 1], 'un segundo entre uno y otro').toBeGreaterThan(700);
      expect(tiempos[i] - tiempos[i - 1], 'un segundo entre uno y otro').toBeLessThan(1_600);
    }
    await expect(page.locator('#modal-tiempo-agotado'), 'el padre enseña el modal del tiempo agotado').toBeVisible({ timeout: 5_000 });
    expect(await page.evaluate(() => getComputedStyle(document.getElementById('hijo2')).pointerEvents), 'y los hijos no se pueden pulsar').toBe('none');
  });

  test('RC-2. La ventana del reloj enseña el tiempo que queda en HHH:MM:SS y sigue la cuenta', async ({ page }) => {
    await arrancarReloj(page, 30);
    await expect.poll(async () => (await oido(page, 'AVENTURA.TIEMPO_ACTUALIZADO')).at(-1)?.datos?.tiempoRestante ?? null,
      { timeout: 5_000, message: 'la cuenta de 30 s ha empezado' }).toBeLessThan(30);
    await abrirVentanaDelReloj(page);
    await expect.poll(() => ventanaVisible(page), { timeout: 5_000, message: 'la ventana del reloj se abre' }).toBe(true);
    const alAbrir = (await oido(page, 'TEMPORIZADOR.TOGGLE')).at(-1)?.datos?.tiempoRestante;
    expect(typeof alAbrir, 'el aviso de hijo1 lleva el tiempo que queda').toBe('number');
    // Al abrirse enseña el tiempo del aviso; con el siguiente segundo, el de la cuenta.
    await expect.poll(async () => {
      const ultimo = (await oido(page, 'AVENTURA.TIEMPO_ACTUALIZADO')).at(-1)?.datos?.tiempoRestante;
      const texto = await textoDelReloj(page);
      return texto === reloj(alAbrir) || texto === reloj(ultimo);
    }, { timeout: 3_000, message: 'la ventana enseña el tiempo que queda, en HHH:MM:SS' }).toBe(true);
    const antes = (await oido(page, 'AVENTURA.TIEMPO_ACTUALIZADO')).length;
    await expect.poll(async () => (await oido(page, 'AVENTURA.TIEMPO_ACTUALIZADO')).length, { timeout: 3_000, message: 'llega otro segundo' }).toBeGreaterThan(antes);
    const ultimo = (await oido(page, 'AVENTURA.TIEMPO_ACTUALIZADO')).at(-1)?.datos?.tiempoRestante;
    await expect.poll(() => textoDelReloj(page), { timeout: 2_000, message: 'y la ventana sigue la cuenta' }).toBe(reloj(ultimo));
  });

  test('RC-3. Los mensajes del reloj llevan lo que el padre lee, y el formato lo pone el padre', async ({ page }) => {
    await arrancarReloj(page, 30);
    await expect.poll(async () => (await oido(page, 'AVENTURA.TIEMPO_ACTUALIZADO')).length, { timeout: 5_000, message: 'llega la cuenta' }).toBeGreaterThan(0);
    await abrirVentanaDelReloj(page);
    await expect.poll(async () => (await oido(page, 'TEMPORIZADOR.TOGGLE')).length, { timeout: 5_000, message: 'llega el aviso de abrir la ventana' }).toBeGreaterThan(0);
    const campos = async (tipo) => Object.keys((await oido(page, tipo)).at(-1)?.datos || {}).sort();
    expect(await campos('AVENTURA.TIEMPO_ACTUALIZADO'), 'cada segundo de la cuenta').toEqual(['estado', 'tiempoRestante', 'timestamp']);
    expect(await campos('TEMPORIZADOR.TOGGLE'), 'el aviso de abrir o cerrar la ventana').toEqual(['estado', 'tiempoRestante', 'timestamp']);
  });

  test('RC-4. La ventana del reloj se cierra sola a los 4 s de abrirse', async ({ page }) => {
    await arrancarReloj(page, 60);
    await abrirVentanaDelReloj(page);
    await expect.poll(() => ventanaVisible(page), { timeout: 5_000, message: 'la ventana del reloj se abre' }).toBe(true);
    const abierta = Date.now();
    await expect.poll(() => ventanaVisible(page), { timeout: 8_000, intervals: [100], message: 'la ventana se cierra sola' }).toBe(false);
    const duro = Date.now() - abierta;
    expect(duro, 'a los 4 s, no antes').toBeGreaterThan(3_500);
    expect(duro, 'a los 4 s, no mucho después').toBeLessThan(5_500);
  });
});
