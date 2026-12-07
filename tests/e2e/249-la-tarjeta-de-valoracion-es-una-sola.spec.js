/**
 * 249 — La tarjeta de valoración es una sola, en la selección y en el padre
 *
 * POR QUE EXISTE
 *
 * La tarjeta de valoración —una pregunta y cinco estrellas, abajo en el centro, que se cierra sola a los 7 s— sale en dos
 * marcos: la selección, en P12, y el padre, al 33 % y al 66 % de la aventura (§25.5b). La monta una sola función,
 * `mostrarPulsoValoracion({ pregunta, alElegir })` (js/utils.js), con una sola hoja (css/valoracion.css); cada marco pone su
 * capa: la selección, por encima de sus pantallas (2147483000); el padre, por debajo de sus ventanas «máximo» (1900000). Con una
 * copia en cada marco, un cambio en una no llegaría a la otra.
 *
 *   TV-1  Una sola forma: la tarjeta solo la monta js/utils.js, su aspecto solo está en css/valoracion.css, los dos marcos
 *         enlazan esa hoja y el service worker la guarda. Control: los ficheros de la PWA son más de veinte.
 *   TV-2  En el padre, al 33 %: la pregunta del idioma y cinco estrellas, en su capa; tocar una manda una sola valoración
 *         (sus estrellas y el momento) y la cierra, y un segundo toque durante el fundido no manda otra.
 *   TV-3  En la selección, en P12: la pregunta y su capa; tocar una estrella manda la valoración de P12; y volver a P12 no
 *         la enseña otra vez.
 *   TV-4  Las dos tarjetas se ven igual: los colores (también el de la sombra), el borde, la colocación y el tamaño de la
 *         pregunta, medidos en el navegador. El tamaño de las estrellas y el de la sombra salen de la letra raíz de cada
 *         pantalla (en un teléfono, 18 px la del padre y 16 la de la selección) y no se comparan: se ven bien así.
 *   TV-5  Sin tocarla, se cierra sola a los 7 s (con el reloj simulado): a los 6 sigue, a los 7,5 ya no está.
 *
 * Las valoraciones no salen: `navigator.sendBeacon` se sustituye en todos los marcos por uno que las apunta.
 *
 * ROJO ANTES QUE VERDE: con una tarjeta escrita en cada marco cae TV-1. TV-2 a TV-5 pasan con las dos: vigilan que lo que
 * se ve y lo que se envía no cambie.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const RAIZ = path.join(__dirname, '..', '..');
const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const TARJETA = '[id^="pulso-valoracion"]';

async function arrancarPadre(page) {
  await page.addInitScript({ path: MAPLIBRE_STUB });
  // Ninguna valoración sale del navegador: cada envío se apunta en el marco que lo hace.
  await page.addInitScript(() => {
    globalThis.__valoraciones = [];
    Object.defineProperty(Navigator.prototype, 'sendBeacon', {
      configurable: true, writable: true,
      value(url, cuerpo) { globalThis.__valoraciones.push({ url: String(url), datos: Object.fromEntries(new URLSearchParams(String(cuerpo))) }); return true; },
    });
  });
  await injectInitSpy(page);
  await stubCDNResources(page);
  await gotoAndWaitForFase1(page);
}

/** Lo que se mide de una tarjeta: su capa, la pregunta, las estrellas y el aspecto. */
const medir = (marco) => marco.evaluate((sel) => {
  const tarjeta = document.querySelector(sel);
  if (!tarjeta) return null;
  const estrellas = [...tarjeta.querySelectorAll('button[data-n]')];
  const texto = tarjeta.querySelector('div');
  const cs = (el) => getComputedStyle(el);
  const t = cs(tarjeta);
  const e = cs(estrellas[0]);
  return {
    capa: t.zIndex,
    pregunta: texto?.textContent.trim() ?? null,
    estrellas: estrellas.map((b) => b.dataset.n),
    aspecto: {
      posicion: t.position, fondo: t.backgroundColor, borde: `${t.borderTopStyle} ${t.borderTopColor}`, sombraColor: t.boxShadow.match(/rgba?\([^)]*\)/)?.[0] ?? t.boxShadow,
      caja: `${t.display} ${t.flexDirection} ${t.alignItems}`, textoColor: cs(texto).color, textoTamano: cs(texto).fontSize,
      estrellaColor: e.color, estrellaFondo: e.backgroundColor,
    },
  };
}, TARJETA);

test.describe('TV — La tarjeta de valoración es una sola, en la selección y en el padre', () => {
  test('TV-1. Una sola forma: la monta js/utils.js, su aspecto está en css/valoracion.css, y la usan los dos marcos', () => {
    const app = execFileSync('git', ['ls-files', ':(glob)*.html', ':(glob)*.js', ':(glob)js/*.js', ':(glob)css/*.css'], { cwd: RAIZ, encoding: 'utf8' })
      .split('\n').filter(Boolean);
    expect(app.length, 'control: los ficheros de la PWA').toBeGreaterThan(20);
    const leer = (f) => fs.readFileSync(path.join(RAIZ, f), 'utf8');
    expect(app.filter((f) => leer(f).includes("'pulso-valoracion-estrella'")), 'la tarjeta, montada en un solo sitio').toEqual(['js/utils.js']);
    expect(app.filter((f) => /\.pulso-valoracion-estrella\s*\{/.test(leer(f))), 'su aspecto, en una sola hoja').toEqual(['css/valoracion.css']);
    expect(app.filter((f) => leer(f).includes('pulso-valoracion-padre')), 'ninguna copia del padre').toEqual([]);
    for (const f of ['codigo-padre.html', 'En-busca-del-tesoro.html']) {
      expect(/<link rel="stylesheet" href="css\/valoracion\.css"/.test(leer(f)), `${f} enlaza css/valoracion.css`).toBe(true);
      expect(leer(f).includes('mostrarPulsoValoracion('), `${f} usa mostrarPulsoValoracion`).toBe(true);
    }
    expect(leer('sw.js').includes("'/css/valoracion.css'"), 'el service worker la guarda').toBe(true);
  });

  test.describe('en el padre y en la selección', () => {
    test.beforeEach(async ({ page }) => {
      test.setTimeout(90_000);
      await arrancarPadre(page);
    });

    test('TV-2. En el padre, al 33 %: la pregunta, cinco estrellas y su capa; una estrella, una valoración', async ({ page }) => {
      const pregunta = await page.evaluate(async () => {
        globalThis.idiomaSeleccionado = 'es';
        return (await import('/js/traducciones-ui.js')).TEXTOS_VALORACION.es.preguntaLigera;
      });
      await page.evaluate(() => globalThis.mostrarPulsoValoracionPadre('33%'));
      await expect(page.locator(TARJETA)).toHaveCount(1);
      const m = await medir(page.mainFrame());
      expect({ capa: m.capa, pregunta: m.pregunta, estrellas: m.estrellas }).toEqual({ capa: '1900000', pregunta, estrellas: ['1', '2', '3', '4', '5'] });
      await page.locator(`${TARJETA} button[data-n="4"]`).click();
      await page.evaluate(() => document.querySelector('[id^="pulso-valoracion"] button[data-n="2"]')?.click());
      await expect(page.locator(TARJETA), 'se cierra').toHaveCount(0, { timeout: 5_000 });
      const enviadas = await page.evaluate(() => globalThis.__valoraciones);
      expect(enviadas.length, 'una sola valoración').toBe(1);
      expect(Object.values(enviadas[0].datos).sort(), 'sus estrellas y el momento').toEqual(['', '33%', '4'].sort());
    });

    test('TV-3. En la selección, en P12: la pregunta y su capa; una estrella, la valoración de P12; una sola vez', async ({ page }) => {
      const sel = page.frame({ name: 'seleccion' });
      expect(sel == null, 'el marco de la selección').toBe(false);
      await sel.waitForFunction(() => typeof mostrar === 'function' && !!globalThis.TEXTOS_VALORACION);
      const pregunta = await sel.evaluate(() => { idiomaSeleccionado = 'es'; return globalThis.TEXTOS_VALORACION.es.preguntaLigera; });
      await sel.evaluate(() => { void mostrar(12); });
      await expect.poll(() => medir(sel).then((m) => m && { capa: m.capa, pregunta: m.pregunta }), { timeout: 10_000 })
        .toEqual({ capa: '2147483000', pregunta });
      await page.frameLocator('#seleccion').locator(`${TARJETA} button[data-n="5"]`).click();
      await expect(page.frameLocator('#seleccion').locator(TARJETA), 'se cierra').toHaveCount(0, { timeout: 5_000 });
      await expect.poll(() => sel.evaluate(() => globalThis.__valoraciones.length), { timeout: 5_000 }).toBe(1);
      const [enviada] = await sel.evaluate(() => globalThis.__valoraciones);
      expect(Object.values(enviada.datos).sort(), 'sus estrellas y el momento').toEqual(['', '5', 'P12'].sort());
      await sel.evaluate(() => { void mostrar(2); void mostrar(12); });
      // VENTANA-OBSERVACION: que la tarjeta no vuelva a salir en P12 es una ausencia, y no admite poll.
      await page.waitForTimeout(600);
      expect(await page.frameLocator('#seleccion').locator(TARJETA).count(), 'P12 no la enseña otra vez').toBe(0);
    });

    test('TV-4. Las dos tarjetas se ven igual', async ({ page }) => {
      await page.evaluate(() => { globalThis.idiomaSeleccionado = 'es'; globalThis.mostrarPulsoValoracionPadre('33%'); });
      const sel = page.frame({ name: 'seleccion' });
      expect(sel == null, 'el marco de la selección').toBe(false);
      await sel.waitForFunction(() => typeof mostrar === 'function' && !!globalThis.TEXTOS_VALORACION);
      await sel.evaluate(() => { idiomaSeleccionado = 'es'; void mostrar(12); });
      await expect.poll(() => medir(sel).then((m) => m !== null), { timeout: 10_000 }).toBe(true);
      const [enElPadre, enLaSeleccion] = [await medir(page.mainFrame()), await medir(sel)];
      expect(enLaSeleccion.aspecto, 'el mismo aspecto en los dos marcos').toEqual(enElPadre.aspecto);
    });
  });

  test('TV-5. Sin tocarla, se cierra sola a los 7 s', async ({ page }) => {
    test.setTimeout(90_000);
    await arrancarPadre(page);
    // El reloj simulado, ya con el padre entero (con el stub, el mapa no cruza la gracia de arranque; spec 35).
    await page.clock.install();
    await page.evaluate(() => { globalThis.idiomaSeleccionado = 'es'; globalThis.mostrarPulsoValoracionPadre('66%'); });
    await expect(page.locator(TARJETA)).toHaveCount(1);
    await page.clock.runFor(6_000);
    expect(await page.locator(TARJETA).count(), 'a los 6 s sigue').toBe(1);
    await page.clock.runFor(1_500);
    await expect(page.locator(TARJETA), 'a los 7,5 s ya no está').toHaveCount(0, { timeout: 5_000 });
    expect(await page.evaluate(() => globalThis.__valoraciones.length), 'sin tocarla, no manda nada').toBe(0);
  });
});
