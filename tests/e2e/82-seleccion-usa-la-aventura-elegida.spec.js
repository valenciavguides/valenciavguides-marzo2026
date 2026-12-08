/**
 * 82 — La pantalla de selección usa la aventura elegida, no la primera
 *
 * POR QUE EXISTE
 *
 * `En-busca-del-tesoro.html` tiene dos ámbitos: un `<script>` clásico con la lógica de pantallas
 * y un `<script type="module">` con la mensajería. El módulo es quien recibe la elección del
 * usuario, y el clásico quien pinta.
 *
 * Un `let` declarado en el script clásico TAPA la propiedad del mismo nombre en `globalThis`:
 * `globalThis.aventuraSeleccionada = v` desde el módulo no cambia el `let` del clásico, y sus
 * lecturas sin prefijo siguen viendo el valor inicial. Por eso existen los puentes
 * `globalThis._setX(...)` — para el idioma había uno; para la aventura no.
 *
 * El fallo es mudo: cada consumidor del script clásico cae en su reserva (`|| 'Aventura1'`), que
 * carga bien, sin error ni hueco en pantalla: eligiendo Fallas, la ventana de P7 enseñaría la ruta
 * de la Aventura 1.
 *
 * Afecta a los ocho consumidores del script clásico (audio de intro, texto de intro, retos R1 y
 * R2, aviso al padre, activación y la imagen de la ruta). Se comprueba la ruta porque es la única con
 * un efecto observable directo en el DOM.
 *
 *   SA-1  Control: la aventura elegida queda en el `let` del script clásico, que es la única fuente
 *         (el módulo la escribe y la lee por su nombre). Sin esto, un SA-2 en rojo
 *         podría deberse a que la elección ni siquiera llega.
 *   SA-2  La imagen de la ruta que se muestra es la de la aventura elegida, no la de la primera.
 *
 * ROJO ANTES QUE VERDE: si el módulo escribiera la aventura en `globalThis.aventuraSeleccionada` (una propiedad aparte
 * que el script clásico no lee) en vez de en su variable, SA-1 y SA-2 caen.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const ELEGIDA = 'AventuraFallas';
const MAPA_ESPERADO = 'aventurafallas.jpg';

test.describe('SA — La selección usa la aventura elegida', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
    await page.waitForFunction(
      () => !!document.getElementById('seleccion')?.contentWindow?.logger,
      null,
      { timeout: 30_000 },
    );
  });

  const seleccion = (page) => page.frames().find((f) => f.name() === 'seleccion');

  test('SA-1. Control: la aventura elegida queda en la única fuente', async ({ page }) => {
    const f = seleccion(page);
    expect(
      await f.evaluate(() => typeof globalThis.seleccionarAventura === 'function'),
      'la pantalla tiene que exponer seleccionarAventura',
    ).toBe(true);

    await f.evaluate((a) => globalThis.seleccionarAventura(a), ELEGIDA);
    await expect
      .poll(() => f.evaluate(() => aventuraSeleccionada), { timeout: 5_000 })
      .toBe(ELEGIDA);
  });

  test('SA-2. La imagen de la ruta es la de la aventura elegida, no la de la primera', async ({ page }) => {
    const f = seleccion(page);
    await f.evaluate((a) => globalThis.seleccionarAventura(a), ELEGIDA);
    // Misma condicion que comprueba SA-1: la aventura elegida ya esta guardada.
    await expect
      .poll(() => f.evaluate(() => aventuraSeleccionada), { timeout: 5_000 })
      .toBe(ELEGIDA);

    const src = await f.evaluate(async () => {
      await globalThis.mostrarMapaDeRuta?.();
      return document.getElementById('mapa-ruta-img')?.src || '(sin src)';
    });

    expect(
      src,
      `el script clásico tiene que ver la aventura elegida; si no, cae en su reserva 'Aventura1' y `
      + `enseña la ruta de otra aventura sin ningún error. Mostrado: ${src}`,
    ).toContain(MAPA_ESPERADO);
  });
});
