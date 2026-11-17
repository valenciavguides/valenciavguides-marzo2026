/**
 * 200 — El buzón no da las gracias si la sugerencia no sale: el texto se queda y se envía solo (guía §7.7 y §31.1)
 *
 * POR QUE EXISTE
 *
 * El buzón de sugerencias del asistente vaciaba el texto y daba las gracias sin mirar si la sugerencia había salido. Sin
 * conexión, `sendBeacon` contesta «en cola» (true) en los tres motores, así que la sugerencia se perdía con un «¡Gracias!».
 * Ahora el envío se pide como lo que pide el usuario (conseguir, del bus): si no sale, el texto se queda en el cuadro, la
 * sugerencia entra en la lista de lo que falta (sale el aviso del padre) y se envía sola al volver la red o con el 🌐🔄;
 * las gracias salen cuando ha salido.
 *
 *   BZ-1  Sin conexión: el texto se queda, sin gracias, y la sugerencia está en la lista de lo que falta, con el aviso de
 *         «sin internet»; al volver la red se envía sola (una petición, con el texto), el cuadro se vacía, salen las
 *         gracias y el aviso se quita.
 *   BZ-2  Con red pero sin que el formulario conteste (la petición se corta): el aviso; con el formulario ya contestando,
 *         el 🌐🔄 la envía y salen las gracias.
 *   BZ-3  Con red (control): una petición con el texto, el cuadro se vacía y salen las gracias, sin nada en la lista.
 *
 * ROJO ANTES QUE VERDE (chromium e iphone12): con el buzón anterior caen los tres. BZ-1 y BZ-2, porque la sugerencia no entra
 * nunca en la lista de lo que falta; BZ-3, porque la manda por `sendBeacon` (aquí de mentira: no sale nada), después de
 * vaciar el cuadro y dar las gracias.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

const marco = (page, nombre) => page.frames().find((f) => f.name() === nombre);
const aviso = (page) => page.evaluate(() => ({
  visible: document.getElementById('internet-overlay')?.classList.contains('show') === true,
  imagen: decodeURIComponent(document.getElementById('internet-overlay-img')?.getAttribute('src') || '').split('/').pop(),
}));
const enLaLista = (page) => page.evaluate(() => globalThis.mensajeria.loQueFalta().some((falta) => falta.id === 'hijo6-chat/sugerencia'));

/**
 * El formulario de Google, de mentira: con `contesta` lo atiende (200, cuerpo vacío) y apunta lo que llega; si no, corta la
 * petición. `enviadas` son los textos que han llegado al formulario.
 */
async function formulario(page, { contesta }) {
  const estado = { contesta, enviadas: [], cortadas: 0 };
  await page.route('**/docs.google.com/forms/**', (route) => {
    if (!estado.contesta) { estado.cortadas++; return route.abort('internetdisconnected'); }
    estado.enviadas.push([...new URLSearchParams(route.request().postData() || '').values()].join(' '));
    return route.fulfill({ status: 200, contentType: 'text/html', body: '' });
  });
  return estado;
}

/**
 * `sendBeacon`, de mentira en todos los marcos: contesta «en cola» (true), como el de verdad sin conexión, y no manda nada.
 * Así ninguna prueba envía nada al formulario de verdad, pase o no el beacon por page.route.
 */
function sinBeacon() {
  try {
    Object.defineProperty(Navigator.prototype, 'sendBeacon', {
      configurable: true,
      value(url) { (globalThis.__beaconsDePrueba ||= []).push(String(url)); return true; },
    });
  } catch { /* sin Navigator: nada que cambiar */ }
}

async function prepararPadre(page, context) {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: 39.47876, longitude: -0.37626 });
  await page.addInitScript(sinBeacon);
  await page.addInitScript({ path: MAPLIBRE_STUB });
  await injectInitSpy(page);
  await stubCDNResources(page);
  await gotoAndWaitForFase1(page);
  await cargarHijosDelPadre(page);
  return marco(page, 'hijo6-chat');
}

/** Escribe en el cuadro y pulsa «Enviar», como el usuario. */
const enviar = (h6, texto) => h6.evaluate((t) => {
  document.getElementById('buzon-texto').value = t;
  document.getElementById('buzon-boton').click();
}, texto);
const buzon = (h6) => h6.evaluate(() => ({
  texto: document.getElementById('buzon-texto').value,
  gracias: document.getElementById('buzon-gracias').classList.contains('visible'),
}));

test.describe('BZ — el buzón no da las gracias si la sugerencia no sale', () => {
  test.use({ serviceWorkers: 'block' });

  test('BZ-1. Sin conexión: el texto se queda y sale el aviso; al volver la red se envía sola y salen las gracias', async ({ page, context }) => {
    test.setTimeout(150_000);
    const h6 = await prepararPadre(page, context);
    const form = await formulario(page, { contesta: false });
    const texto = `Sugerencia BZ-1 ${test.info().project.name}`;
    await context.setOffline(true);
    await enviar(h6, texto);
    await expect.poll(() => enLaLista(page), { timeout: 15_000, message: 'con el primer intento fallido, la sugerencia en la lista de lo que falta' }).toBe(true);
    await expect.poll(() => aviso(page).then((a) => a.visible), { timeout: 10_000, message: 'el aviso del padre' }).toBe(true);
    // Qué imagen enseña lo decide la clase del fallo («sin-red»: imagen-no-internet.png). La imagen en sí no se mira: con el
    // service worker bloqueado y sin red no llega ni la del aviso; en la app la sirve la precarga (spec 151, SW-2).
    expect(await page.evaluate(() => globalThis.mensajeria.loQueFalta().find((falta) => falta.id === 'hijo6-chat/sugerencia')?.clase),
      'el aviso de «sin internet»').toBe('sin-red');
    expect(await buzon(h6), 'el texto se queda, sin gracias').toEqual({ texto, gracias: false });
    await expect.poll(() => h6.evaluate(() => globalThis.mensajeria.estadoDe('sugerencia')), { timeout: 40_000, message: 'se rinde' }).toBe('falta');
    expect(await buzon(h6), 'rendida, el texto sigue ahí, sin gracias').toEqual({ texto, gracias: false });
    expect(form.enviadas, 'nada ha llegado al formulario').toEqual([]);
    form.contesta = true;
    await context.setOffline(false);
    await expect.poll(() => form.enviadas.length, { timeout: 45_000, message: 'al volver la red, se envía sola' }).toBe(1);
    expect(form.enviadas[0], 'con su texto').toContain(texto);
    await expect.poll(() => buzon(h6), { timeout: 5_000, message: 'el cuadro se vacía y salen las gracias' }).toEqual({ texto: '', gracias: true });
    await expect.poll(() => aviso(page).then((a) => a.visible), { timeout: 10_000, message: 'y el aviso se quita' }).toBe(false);
    expect(await enLaLista(page), 'fuera de la lista').toBe(false);
  });

  test('BZ-2. El formulario no contesta: el aviso; contestando ya, el 🌐🔄 la envía y salen las gracias', async ({ page, context }) => {
    test.setTimeout(150_000);
    const h6 = await prepararPadre(page, context);
    const form = await formulario(page, { contesta: false });
    const texto = `Sugerencia BZ-2 ${test.info().project.name}`;
    await enviar(h6, texto);
    await expect.poll(() => enLaLista(page), { timeout: 15_000, message: 'con el primer intento fallido, la sugerencia en la lista de lo que falta' }).toBe(true);
    await expect.poll(() => aviso(page).then((a) => a.visible), { timeout: 10_000, message: 'el aviso del padre' }).toBe(true);
    await expect.poll(() => h6.evaluate(() => globalThis.mensajeria.estadoDe('sugerencia')), { timeout: 40_000, message: 'se rinde' }).toBe('falta');
    expect(await buzon(h6), 'el texto se queda, sin gracias').toEqual({ texto, gracias: false });
    expect(form.cortadas, 'lo ha intentado').toBeGreaterThan(0);
    form.contesta = true;
    await page.locator('#internet-action').click();
    await expect.poll(() => form.enviadas.length, { timeout: 15_000, message: 'el 🌐🔄 la envía' }).toBe(1);
    expect(form.enviadas[0], 'con su texto').toContain(texto);
    await expect.poll(() => buzon(h6), { timeout: 5_000, message: 'el cuadro se vacía y salen las gracias' }).toEqual({ texto: '', gracias: true });
    await expect.poll(() => aviso(page).then((a) => a.visible), { timeout: 10_000, message: 'y el aviso se quita' }).toBe(false);
  });

  test('BZ-3. Con red (control): sale, el cuadro se vacía y salen las gracias, sin nada en la lista', async ({ page, context }) => {
    test.setTimeout(90_000);
    const h6 = await prepararPadre(page, context);
    const form = await formulario(page, { contesta: true });
    const texto = `Sugerencia BZ-3 ${test.info().project.name}`;
    await enviar(h6, texto);
    await expect.poll(() => buzon(h6), { timeout: 10_000, message: 'el cuadro se vacía y salen las gracias' }).toEqual({ texto: '', gracias: true });
    expect(form.enviadas.length, 'una petición').toBe(1);
    expect(form.enviadas[0], 'con su texto').toContain(texto);
    expect(await enLaLista(page), 'nada en la lista de lo que falta').toBe(false);
  });
});
