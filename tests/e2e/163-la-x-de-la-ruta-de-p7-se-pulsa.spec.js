/**
 * 163 — La ✗ de la ruta de P7 se pulsa, y queda por encima de los carteles FREE DEMO y MODO DEV/CASA
 *
 * POR QUE EXISTE
 *
 * Al elegir aventura (P7), la selección enseña la imagen de su ruta, y su ✗ la cierra y lleva a P8. La imagen tiene zoom
 * (`js/zoom-de-imagen.js`): al pulsar dentro, el contenedor se queda el puntero para arrastrar la imagen. La ✗ está
 * dentro de ese contenedor, y un botón de dentro tiene que llevarse su clic: si el zoom le captura el puntero, el clic
 * llega al contenedor y la ✗ no cierra nada. Y la capa de la ruta va por encima de los dos carteles de la selección (decisión
 * del usuario): con ellos encima, el de MODO DEV/CASA tapaba la esquina de la ✗ en las pantallas sin muesca. La imagen no
 * tiene botones de zoom: se acerca con los dedos, la rueda o el doble clic (spec 167).
 *
 * Todo con pulsaciones de verdad (ratón y dedo), nunca llamando a `cerrarMapaDeRuta()`: los specs que llaman a la
 * función no ven lo que se come el clic. El cartel MODO DEV/CASA es del modo de desarrollo (guía §24): aquí se enseña
 * poniéndole `display: block`, como hace la selección al activarlo, y solo se mira dónde se pinta.
 *
 * La pantalla grande es la de cada proyecto: 1920×1080 en los de ordenador; en los de móvil (pixel5, iphone12), el móvil
 * en vertical, con su pantalla. Un móvil a 1920×1080 está apaisado, y ahí la app lo tapa todo con el aviso de girar el
 * dispositivo (guía §19.7), como debe: no hay ✗ que pulsar ni imagen que arrastrar.
 *
 *   MX-1  Ratón, en la pantalla grande: un clic en la ✗ cierra la ruta y la selección pasa a P8.
 *   MX-2  Dedo, 390×844: un toque en la ✗ hace lo mismo.
 *   MX-3  Con FREE DEMO y MODO DEV/CASA a la vista, nada tapa la ✗: en su centro y junto a sus cuatro bordes, lo que se
 *         pinta arriba es la ✗.
 *   MX-4  Control: al cerrar la ruta, los dos carteles se siguen viendo en P8.
 *   MX-5  Control: el zoom sigue: la rueda acerca la imagen y arrastrarla ampliada la mueve.
 *
 * ROJO ANTES QUE VERDE: con el zoom que capturaba el puntero en cualquier punto de la imagen cae MX-1 (el clic llega al
 * contenedor y la ✗ no cierra); con la capa por debajo de los carteles cae MX-3. MX-2 pasa también con el zoom que
 * capturaba (medido en Chromium: con el dedo, la ✗ cerraba igual); vigila que el toque siga cerrando. MX-4 y MX-5 pasan
 * con los dos.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const seleccion = (page) => page.frames().find((f) => f.name() === 'seleccion');
const EQUIS = '#mapa-ruta-wrapper > button[title="Cerrar mapa"]';

/** La pantalla grande del proyecto: 1920×1080 en los de ordenador; en los de móvil, la suya, en vertical (apaisado, la
 *  app enseña el aviso de girar el dispositivo, que lo tapa todo). */
async function pantallaGrande(page) {
  if (test.info().project.use.isMobile) {
    const { width, height } = page.viewportSize();
    expect(height, 'el móvil, en vertical').toBeGreaterThan(width);
    return;
  }
  await page.setViewportSize({ width: 1920, height: 1080 });
}

/** Arranca la app, elige idioma y aventura como en la selección, y espera a la ruta a la vista. */
async function abrirRuta(page, { dev = false } = {}) {
  await gotoAndWaitForFase1(page);
  await page.waitForFunction(() => globalThis.sistemaInicializado === true, null, { timeout: 45_000 });
  await page.waitForFunction(() => !document.body.classList.contains('loading'), null, { timeout: 30_000 });
  // La pantalla de carga del padre se desvanece en 0,5 s después de quitar `body.loading`, y mientras tanto sigue encima
  // de todo: un toque en ese medio segundo es suyo.
  await page.waitForFunction(() => getComputedStyle(document.getElementById('loading-overlay')).display === 'none', null, { timeout: 30_000 });
  const f = seleccion(page);
  await f.evaluate(() => globalThis.seleccionarIdioma('es'));
  if (dev) await f.evaluate(() => { document.getElementById('_dev-badge').style.display = 'block'; });
  await f.evaluate(() => mostrar(7));
  await f.waitForFunction(() => document.querySelectorAll('#aventuras-dinamicas button:not([disabled])').length >= 2, null, { timeout: 20_000 });
  await f.evaluate(() => globalThis.seleccionarAventura('Aventura1'));
  await f.waitForFunction(() => getComputedStyle(document.getElementById('mapa-ruta-overlay')).display !== 'none', null, { timeout: 15_000 });
  return f;
}

const rutaAbierta = (f) => f.evaluate(() => getComputedStyle(document.getElementById('mapa-ruta-overlay')).display !== 'none');
const pantallaVisible = (f) => f.evaluate(() => document.querySelector('.pantalla.visible')?.id || null);

test.describe('MX — la ✗ de la ruta de P7', () => {
  test.beforeEach(async ({ page, context }) => {
    // La selección no enciende el GPS hasta la normativa; el permiso se da antes de abrir, por si acaso (Firefox).
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: 39.47876, longitude: -0.37626 });
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
  });

  test('MX-1. Ratón, en la pantalla grande: un clic en la ✗ cierra la ruta y lleva a P8', async ({ page }) => {
    test.setTimeout(120_000);
    await pantallaGrande(page);
    const f = await abrirRuta(page);
    await page.frameLocator('#seleccion').locator(EQUIS).click();
    await expect.poll(() => rutaAbierta(f), { timeout: 5_000, message: 'la ruta sigue abierta tras el clic en su ✗' }).toBe(false);
    await expect.poll(() => pantallaVisible(f), { timeout: 5_000 }).toBe('pantalla8');
  });

  test.describe('con pantalla táctil', () => {
    test.use({ hasTouch: true });

    test('MX-2. Dedo, 390×844: un toque en la ✗ cierra la ruta y lleva a P8', async ({ page }) => {
      test.setTimeout(120_000);
      await page.setViewportSize({ width: 390, height: 844 });
      const f = await abrirRuta(page);
      await page.frameLocator('#seleccion').locator(EQUIS).tap();
      await expect.poll(() => rutaAbierta(f), { timeout: 5_000, message: 'la ruta sigue abierta tras el toque en su ✗' }).toBe(false);
      await expect.poll(() => pantallaVisible(f), { timeout: 5_000 }).toBe('pantalla8');
    });
  });

  test('MX-3. Con los dos carteles a la vista, nada tapa la ✗', async ({ page }) => {
    test.setTimeout(120_000);
    await pantallaGrande(page);
    const f = await abrirRuta(page, { dev: true });
    const vista = await f.evaluate((equis) => {
      const visible = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).display !== 'none'; };
      const carteles = [...document.querySelectorAll('.free-demo, #_dev-badge')].filter(visible);
      // Con `pointer-events: none` (el de los carteles) `elementFromPoint` no los ve: se les quita un instante para
      // preguntar quién se pinta arriba.
      const antes = carteles.map((c) => c.style.pointerEvents);
      for (const c of carteles) c.style.setProperty('pointer-events', 'auto', 'important');
      const b = document.querySelector(equis);
      const r = b.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      // El centro y cuatro puntos junto al borde, dentro del círculo.
      const puntos = [[cx, cy], [r.left + 6, cy], [r.right - 6, cy], [cx, r.top + 6], [cx, r.bottom - 6]];
      const encima = puntos.map(([x, y]) => document.elementFromPoint(x, y))
        .filter((e) => !e || !b.contains(e)).map((e) => (e ? e.id || e.className || e.tagName : 'nada'));
      carteles.forEach((c, i) => { c.style.pointerEvents = antes[i]; });
      return { carteles: carteles.map((c) => c.id || c.className), encima };
    }, EQUIS);
    expect(vista.carteles, 'los dos carteles a la vista').toEqual(expect.arrayContaining(['free-demo', '_dev-badge']));
    expect(vista.encima, 'lo que se pinta encima de la ✗').toEqual([]);
  });

  test('MX-4. Control: al cerrar la ruta, los dos carteles se siguen viendo en P8', async ({ page }) => {
    test.setTimeout(120_000);
    await pantallaGrande(page);
    const f = await abrirRuta(page, { dev: true });
    await f.evaluate((equis) => document.querySelector(equis).click(), EQUIS);
    await expect.poll(() => pantallaVisible(f), { timeout: 5_000 }).toBe('pantalla8');
    const vistos = await f.evaluate(() => ({
      freeDemo: getComputedStyle(document.querySelector('#pantalla8 .free-demo')).display !== 'none',
      dev: getComputedStyle(document.getElementById('_dev-badge')).display !== 'none',
    }));
    expect(vistos).toEqual({ freeDemo: true, dev: true });
  });

  test('MX-5. Control: la rueda acerca la imagen y arrastrarla ampliada la mueve', async ({ page }) => {
    test.setTimeout(120_000);
    await pantallaGrande(page);
    const f = await abrirRuta(page);
    const marco = page.frameLocator('#seleccion');
    const caja = await marco.locator('#mapa-ruta-img').boundingBox();
    const cx = caja.x + caja.width / 2, cy = caja.y + caja.height / 2;
    // La rueda, con un WheelEvent en la propia página: Playwright no mueve la rueda en WebKit móvil (iphone12), y el zoom
    // solo lee del evento `deltaY` y el punto.
    await f.evaluate(() => {
      const img = document.getElementById('mapa-ruta-img');
      const r = img.getBoundingClientRect();
      img.dispatchEvent(new WheelEvent('wheel', { deltaY: -100, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, bubbles: true, cancelable: true }));
    });
    await expect.poll(() => f.evaluate(() => document.getElementById('mapa-ruta-wrapper').dataset.zoom), { timeout: 5_000 }).toBe('120%');
    const transformada = () => f.evaluate(() => document.getElementById('mapa-ruta-img').style.transform);
    const antes = await transformada();
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(cx + 120, cy + 60, { steps: 6 });
    await page.mouse.up();
    await expect.poll(transformada, { timeout: 5_000, message: 'arrastrar la imagen ampliada no la ha movido' }).not.toBe(antes);
  });
});
