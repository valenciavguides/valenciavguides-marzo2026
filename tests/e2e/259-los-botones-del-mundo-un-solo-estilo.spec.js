/**
 * 259 — Los botones del mundo (verde y rojo), un solo estilo en toda la PWA: css/botones-mundo.css
 *
 * POR QUE EXISTE
 *
 * El botón del mundo verde estaba copiado en el <style> de la selección, del vídeo de introducción y de hijo4, más una
 * hoja para el padre. En las pantallas del dispositivo del padre (la calibración de la brújula y los ajustes) la flecha
 * salía medio cortada por abajo, y tras tocar el botón en un móvil se quedaba parada. Medido: sus dos figuras caían donde
 * las dejaba el botón, a media altura (en la selección las centra el flex de su `.btn`), y la regla que pausa la flecha al
 * pasar por encima (`:hover`) se queda puesta en una pantalla táctil después de tocar. El usuario: un solo estilo, el de la
 * selección. Ahora cada figura ocupa el botón desde su esquina (`inset: 0`) y la pausa es solo con un puntero que pasa
 * por encima (`hover: hover`).
 *
 *   BM-1  En el código: la hoja común la enlazan la selección, el padre, el vídeo y hijo4; ninguna página copia la caja de
 *         los botones ni la animación de la órbita; y la pausa al pasar por encima va dentro de `@media (hover: hover)`.
 *   BM-2  En el padre, la flecha de las pantallas del dispositivo ocupa el botón desde arriba; con un puntero que pasa por
 *         encima (los proyectos de escritorio), pasar por encima la pausa; sin «hover» (pixel5 e iphone12), tocado el
 *         botón, sigue moviéndose. Cada proyecto prueba lo que le toca: la emulación de móvil (`isMobile`) no existe en
 *         Firefox.
 *   BM-3  En la selección (P1) y en el vídeo de introducción, la flecha ocupa también el botón desde arriba.
 *
 * ROJO ANTES QUE VERDE: con las copias y la hoja anterior caen BM-1 (las copias) y BM-2 (la flecha a media altura; en
 * pixel5 e iphone12, además, parada tras tocar); BM-3 pasa antes y después (la selección y el vídeo la centraban con flex).
 */
'use strict';

const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const RAIZ = path.join(__dirname, '..', '..');
const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const LEAFLET_STUB = path.join(__dirname, 'helpers/leaflet-stub.js');
const PAGINAS = ['En-busca-del-tesoro.html', 'codigo-padre.html', 'video-intro.html', 'retos-hijo4.html'];
const leer = (rel) => fs.readFileSync(path.join(RAIZ, rel), 'utf8');

/**
 * La primera flecha del botón: su distancia a lo alto del botón y su alto, frente al del botón. Por su sitio
 * (offsetTop, offsetHeight), no por su caja en pantalla: la órbita la escala entre 0,65 y 1,1.
 */
const flechaDe = (frameOPagina, selectorBoton) => frameOPagina.evaluate((sel) => {
  const boton = document.querySelector(sel);
  const flecha = boton?.querySelector('.contenedor-flecha');
  if (!flecha) return null;
  return { arriba: flecha.offsetTop, alto: flecha.offsetHeight, altoBoton: boton.clientHeight };
}, selectorBoton);

test.describe('BM — Los botones del mundo, un solo estilo', () => {
  test('BM-1. Una sola hoja, sin copias, y la pausa solo con un puntero que pasa por encima', () => {
    const hoja = leer('css/botones-mundo.css');
    expect(PAGINAS.filter((p) => !leer(p).includes('href="css/botones-mundo.css"')), 'la enlazan las cuatro páginas').toEqual([]);
    const copias = PAGINAS.flatMap((p) => {
      const texto = leer(p);
      const halladas = [];
      if (/\.btn-mundo-(verde|rojo)(::before|::after)?\s*\{[^}]*background/.test(texto)) halladas.push(`${p}: la caja`);
      if (/@keyframes\s+orbitaContinua/.test(texto)) halladas.push(`${p}: la órbita`);
      return halladas;
    });
    expect(copias, 'ninguna página copia la caja ni la órbita').toEqual([]);
    const fueraDeHover = [hoja, ...PAGINAS.map(leer)].flatMap((texto) => {
      const sinMediaHover = texto.replace(/@media\s*\(hover:\s*hover\)\s*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '');
      return sinMediaHover.match(/\.btn-mundo-(verde|rojo):hover[^{]*\{[^}]*animation-play-state/g) || [];
    });
    expect(fueraDeHover, 'la pausa al pasar por encima, solo dentro de @media (hover: hover)').toEqual([]);
    expect(hoja, 'control: la pausa existe, dentro de su media').toMatch(/@media\s*\(hover:\s*hover\)\s*\{[^@]*animation-play-state:\s*paused/);
  });

  test('BM-2. Las pantallas del dispositivo del padre: la flecha desde arriba; con ratón se pausa encima, sin «hover» tocar no', async ({ page, context }) => {
    test.setTimeout(90_000);
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: 39.47876, longitude: -0.37626 });
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
    await page.evaluate(() => { globalThis.idiomaSeleccionado = 'es'; void globalThis.mostrarAvisosDelDispositivo(); });
    const boton = page.locator('#avisos-dispositivo .btn-mundo-verde');
    await expect(boton).toBeVisible({ timeout: 10_000 });
    const f = await flechaDe(page, '#avisos-dispositivo .btn-mundo-verde');
    expect(f, 'la flecha ocupa el botón desde arriba').toEqual({ arriba: 0, alto: f.altoBoton, altoBoton: f.altoBoton });

    const tiempo = () => page.evaluate(() => document.querySelector('#avisos-dispositivo .contenedor-flecha').getAnimations()[0]?.currentTime ?? null);
    const conHover = await page.evaluate(() => globalThis.matchMedia('(hover: hover)').matches);
    if (conHover) {
      await boton.hover();
      const parada = await tiempo();
      // VENTANA-OBSERVACION: BM-2 comprueba que con el ratón encima la flecha NO avanza; no hay condición que esperar
      await page.waitForTimeout(600);
      expect((await tiempo()) - parada, 'con el ratón encima, la flecha se para').toBeLessThan(50);
      await page.mouse.move(0, 0);
    } else {
      await boton.tap();
      await expect.poll(() => page.evaluate(() => document.getElementById('avisos-dispositivo')?.dataset.pantalla), { timeout: 5_000 }).toBe('ajustes');
    }
    const antes = await tiempo();
    await expect.poll(async () => (await tiempo()) - antes, { timeout: 3_000, message: conHover ? 'el ratón fuera, la flecha sigue' : 'tocado el botón, la flecha sigue moviéndose' }).toBeGreaterThan(500);
  });

  test('BM-3. La selección (P1) y el vídeo de introducción: la flecha ocupa el botón desde arriba', async ({ page }) => {
    // La selección, dentro del padre: abierta sola se va a codigo-padre.html.
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
    const seleccion = page.frameLocator('#seleccion');
    await expect(seleccion.locator('#pantalla1 .btn-mundo-verde')).toBeVisible({ timeout: 15_000 });
    const sel = await flechaDe(page.frames().find((f) => f.name() === 'seleccion'), '#pantalla1 .btn-mundo-verde');
    expect(sel, 'la selección').toEqual({ arriba: 0, alto: sel.altoBoton, altoBoton: sel.altoBoton });

    await page.addInitScript({ path: LEAFLET_STUB });
    await page.goto('/video-intro.html?lang=es');
    await expect(page.locator('#end-btns .btn-mundo-verde')).toBeAttached({ timeout: 15_000 });
    await page.evaluate(() => document.getElementById('end-btns').classList.add('on'));
    const vi = await flechaDe(page, '#end-btns .btn-mundo-verde');
    expect(vi, 'el vídeo').toEqual({ arriba: 0, alto: vi.altoBoton, altoBoton: vi.altoBoton });
  });
});
