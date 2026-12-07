/**
 * 254 — Cada control principal, pulsado de verdad con ratón y con dedo, hace lo suyo
 *
 * POR QUE EXISTE
 *
 * Un control puede estar bien escrito, con su manejador y su spec en verde, y no responder cuando lo pulsa una persona: si
 * algo se pinta encima, si un contenedor se queda el puntero o si el spec lo pulsa por dentro, con un `click()` desde el
 * código, que se salta lo que haya encima. Aquí se pulsan con un gesto real del motor (`locator.click()` con ratón,
 * `locator.tap()` con dedo), que además comprueba que lo que hay en ese punto es el control, los controles principales que
 * ningún spec pulsaba así, y se mira el efecto que tiene que tener (guía §36.29, EJE 29), como el spec 164 con las ✗.
 *
 *   CP-1  Con la aventura en marcha, en la salida (que tiene audio): el botón central del audio abre su desplegable, y
 *         reproducir, pausar, parar y volver a escuchar mandan su orden a hijo3; más opciones (hijo1) abre su menú, y su
 *         icono del listado abre el listado de paradas; en el asistente, «Enviar» del buzón manda la sugerencia.
 *   CP-2  Con la aventura en marcha en un idioma sin el audio grabado: saltar el audio enciende el botón de retos de hijo3,
 *         y ese botón abre la ventana del reto.
 *   CP-3  La selección: aceptar los términos (P10) lleva a P11 y seguir tras la normativa (P15) lleva a P16, leídos hasta
 *         abajo.
 *   CP-4  hijo5 (desarrollo), en su marco: el botón del GPS pide el cambio de modo.
 *
 * Lo que llega a cada marco se apunta en el propio marco (`apuntarLoQueLlega`, todos los `message` que recibe), sin tocar la
 * aplicación.
 *
 * ROJO ANTES QUE VERDE, con un control sin puntero cada vez: los botones del audio tumban CP-1 y CP-2; más opciones, CP-1;
 * el botón de retos de hijo3 encendido (hijo3 le pone su `pointerEvents` al encenderlo: la prueba va ahí, no en el HTML),
 * CP-2; aceptar los términos, CP-3; el botón de hijo5, CP-4. Cada uno cae en la acción, a los 20 s, con el motivo del motor.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, abrirHijoEnMarco, recibidosPorElMarco } = require('./helpers/boot');
const { arrancarAventura, seleccion, seVe, INICIO_AVENTURA1 } = require('./helpers/aventura');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

/** En cada marco, cada mensaje que le llega (`message`), con su tipo y sus datos. */
async function apuntarLoQueLlega(page) {
  await page.addInitScript(() => {
    globalThis.__llegado254 = [];
    globalThis.addEventListener('message', (e) => {
      if (e.data?.tipo) globalThis.__llegado254.push({ tipo: e.data.tipo, datos: e.data.datos });
    });
  });
}

/** Los datos de cada mensaje de tipo `tipo` que ha llegado al marco. */
const llegadoA = (frame, tipo) => frame.evaluate((t) => (globalThis.__llegado254 || []).filter((m) => m.tipo === t).map((m) => m.datos), tipo);

const marco = (page, nombre) => page.frames().find((f) => f.name() === nombre);

/**
 * `sendBeacon`, de mentira en todos los marcos: contesta «en cola» y no manda nada (como el spec 200), para que ninguna
 * prueba envíe nada al formulario de verdad.
 */
function sinBeacon() {
  try {
    Object.defineProperty(Navigator.prototype, 'sendBeacon', {
      configurable: true,
      value(url) { (globalThis.__beaconsDePrueba ||= []).push(String(url)); return true; },
    });
  } catch { /* sin Navigator: nada que cambiar */ }
}

async function prepararPagina(page, context) {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation(INICIO_AVENTURA1);
  await page.addInitScript(sinBeacon);
  await page.addInitScript({ path: MAPLIBRE_STUB });
  await apuntarLoQueLlega(page);
  await injectInitSpy(page);
  await stubCDNResources(page);
  // El formulario de las sugerencias, de mentira: contesta, y no sale nada a la red.
  await page.route('**/docs.google.com/forms/**', (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '' }));
}

/** El padre arrancado y a la vista. */
async function arrancarPadre(page) {
  await gotoAndWaitForFase1(page);
  await page.waitForFunction(() => globalThis.sistemaInicializado === true, null, { timeout: 45_000 });
  await page.waitForFunction(() => getComputedStyle(document.getElementById('loading-overlay')).display === 'none', null, { timeout: 30_000 });
}

/**
 * Los recordatorios salen solos por tiempo real y se pintan encima de lo que haya (spec 164, EQ-6): se apagan con lo que
 * llama la propia aplicación al terminar el audio o el reto. Sus ✗ las mide el 164.
 */
const sinRecordatorios = (page) => page.evaluate(() => {
  globalThis._detenerRecordatorioAudio();
  globalThis._detenerRecordatorioSaltarAudio();
  globalThis._detenerRecordatorioReto();
});

for (const gesto of ['ratón', 'dedo']) {
  test.describe(`CP — cada control principal hace lo suyo, con ${gesto}`, () => {
    // Un control que no recibe el gesto (tapado, o sin puntero) falla a los 20 s con el motivo del motor, no al agotar el
    // plazo del test.
    test.use({ hasTouch: gesto === 'dedo', actionTimeout: 20_000 });
    /** La pulsación de verdad: ratón o dedo, según el bloque. */
    const pulsar = (locator) => (gesto === 'dedo' ? locator.tap() : locator.click());

    test(`CP-1 (${gesto}). En la salida: el audio, el menú de hijo1 y su listado, y el buzón del asistente`, async ({ page, context }) => {
      test.setTimeout(300_000);
      await prepararPagina(page, context);
      await arrancarPadre(page);
      await arrancarAventura(page, { idioma: 'es' });
      await sinRecordatorios(page);

      // El audio: el botón central, encendido (la salida tiene su audio y ya se ha llegado), abre el desplegable.
      await expect.poll(() => page.evaluate(() => document.getElementById('audio-main-toggle-btn').disabled), {
        timeout: 15_000, message: 'control: el botón del audio, encendido en la salida',
      }).toBe(false);
      await pulsar(page.locator('#audio-main-toggle-btn'));
      await expect.poll(() => page.evaluate(() => document.getElementById('audio-control-overlay').classList.contains('open')), {
        timeout: 5_000, message: 'el botón central abre el desplegable',
      }).toBe(true);
      const hijo3 = marco(page, 'hijo3');
      for (const comando of ['play', 'pause', 'stop', 'replay']) {
        await pulsar(page.locator(`#audio-action-${comando}`));
        await expect.poll(async () => (await llegadoA(hijo3, 'UI.ACCION_USUARIO')).some((d) => d?.accion === 'audio_control' && d?.comando === comando), {
          timeout: 5_000, message: `${comando}: su orden llega a hijo3`,
        }).toBe(true);
      }
      await page.keyboard.press('Escape');

      // Más opciones abre el menú de hijo1, y su icono del listado abre el listado de paradas del padre.
      const hijo1 = marco(page, 'hijo1-opciones');
      await pulsar(page.frameLocator('#hijo1-opciones').locator('#mas-opciones'));
      await expect.poll(() => seVe(hijo1, '#icono-listado-paradas'), { timeout: 5_000, message: 'más opciones abre su menú' }).toBe(true);
      await pulsar(page.frameLocator('#hijo1-opciones').locator('#icono-listado-paradas'));
      await expect.poll(() => seVe(page.mainFrame(), '#ventana-listado-paradas-padre'), { timeout: 10_000, message: 'el icono abre el listado' }).toBe(true);
      await pulsar(page.locator('#ventana-listado-paradas-padre .btn-cerrar-overlay'));
      await expect.poll(() => seVe(page.mainFrame(), '#ventana-listado-paradas-padre'), { timeout: 5_000 }).toBe(false);

      // El asistente y su buzón: «Enviar» manda la sugerencia y salen las gracias.
      await pulsar(page.locator('#btn-chat-soporte'));
      await expect.poll(() => seVe(page.mainFrame(), '#hijo6-chat'), { timeout: 10_000, message: 'el asistente se abre' }).toBe(true);
      const chat = page.frameLocator('#hijo6-chat');
      // Como una persona: primero toca el cuadro, y después escribe. Firefox pierde lo que se escribe en el cuadro de un
      // marco recién enseñado si nadie lo ha tocado.
      const sugerencia = `Sugerencia CP-1 ${gesto} ${test.info().project.name}`;
      await pulsar(chat.locator('#buzon-texto'));
      await chat.locator('#buzon-texto').fill(sugerencia);
      await expect(chat.locator('#buzon-texto'), 'lo escrito, en el cuadro').toHaveValue(sugerencia);
      await pulsar(chat.locator('#buzon-boton'));
      await expect.poll(() => marco(page, 'hijo6-chat').evaluate(() => document.getElementById('buzon-gracias').classList.contains('visible')), {
        timeout: 15_000, message: '«Enviar» manda la sugerencia: las gracias',
      }).toBe(true);
    });

    test(`CP-2 (${gesto}). Sin el audio grabado: saltar el audio, y el botón de retos de hijo3 abre el reto`, async ({ page, context }) => {
      test.setTimeout(300_000);
      await prepararPagina(page, context);
      await arrancarPadre(page);
      // En inglés el audio de la salida no está grabado: en lugar del botón central sale el de saltar.
      await arrancarAventura(page, { idioma: 'en' });
      await sinRecordatorios(page);
      await expect.poll(() => seVe(page.mainFrame(), '#audio-action-skip'), { timeout: 15_000, message: 'control: el botón de saltar, a la vista' }).toBe(true);
      const hijo3 = marco(page, 'hijo3');
      expect(await hijo3.evaluate(() => document.getElementById('retosBtn').disabled), 'control: los retos, apagados hasta saltar el audio').toBe(true);
      await pulsar(page.locator('#audio-action-skip'));
      await expect.poll(() => hijo3.evaluate(() => document.getElementById('retosBtn').disabled), {
        timeout: 10_000, message: 'saltar el audio enciende los retos',
      }).toBe(false);
      await pulsar(page.frameLocator('#hijo3').locator('#retosBtn'));
      await expect.poll(() => seVe(page.mainFrame(), '#hijo4'), { timeout: 15_000, message: 'el botón de retos abre la ventana del reto' }).toBe(true);
    });

    test(`CP-3 (${gesto}). La selección: aceptar los términos (P10) y seguir tras la normativa (P15)`, async ({ page, context }) => {
      test.setTimeout(150_000);
      await prepararPagina(page, context);
      await gotoAndWaitForFase1(page);
      await page.waitForFunction(
        () => document.getElementById('seleccion')?.contentWindow?.mensajeria?.tieneControlador?.('SISTEMA.PADRE_CONFIRMA_HIJO_LISTO') === true,
        null, { timeout: 30_000 },
      );
      const sel = seleccion(page);
      await sel.evaluate(() => { idiomaSeleccionado = 'es'; aventuraSeleccionada = 'Aventura1'; });
      const selLoc = page.frameLocator('#seleccion');
      for (const { pantalla, cuadro, boton, siguiente } of [
        { pantalla: 10, cuadro: 'terminos-contenido', boton: 'btn-aceptar-terminos', siguiente: 11 },
        { pantalla: 15, cuadro: 'normativa-contenido', boton: 'btn-siguiente-normativa', siguiente: 16 },
      ]) {
        await sel.evaluate((n) => { void mostrar(n); }, pantalla);
        await expect.poll(() => sel.evaluate((c) => document.getElementById(c).textContent.trim().length > 200, cuadro), {
          timeout: 15_000, message: `P${pantalla}: su texto llega`,
        }).toBe(true);
        // Leído hasta abajo (lo mide el spec 244): aquí se mide el botón. Se baja hasta el final en cada vuelta de la espera,
        // como quien sigue bajando: el texto aún puede crecer un poco después de llegar.
        await expect.poll(() => sel.evaluate(({ c, b }) => { const caja = document.getElementById(c); caja.scrollTop = caja.scrollHeight; return document.getElementById(b).disabled; }, { c: cuadro, b: boton }), { timeout: 5_000, message: `P${pantalla}: el botón, encendido` }).toBe(false);
        await pulsar(selLoc.locator(`#${boton}`));
        await expect.poll(() => seVe(sel, `#pantalla${siguiente}`), { timeout: 10_000, message: `P${pantalla}: el botón lleva a P${siguiente}` }).toBe(true);
      }
    });

    test(`CP-4 (${gesto}). hijo5, en su marco: el botón del GPS pide el cambio de modo`, async ({ page }) => {
      await injectInitSpy(page);
      await stubCDNResources(page);
      await abrirHijoEnMarco(page, 'boton-casa-hijo5.html', { confirmar: true });
      await pulsar(page.frameLocator('#marco-hijo').locator('#gps-casa-btn'));
      await expect.poll(async () => (await recibidosPorElMarco(page)).some((m) => m?.tipo === 'SISTEMA.CAMBIO_MODO'), {
        timeout: 5_000, message: 'el botón del GPS pide el cambio de modo',
      }).toBe(true);
    });
  });
}
