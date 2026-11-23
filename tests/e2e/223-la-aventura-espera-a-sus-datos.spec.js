/**
 * 223-la-aventura-espera-a-sus-datos.spec.js
 *
 * Los datos de la aventura (la fase 2: sus coordenadas, sus audios y la tabla de los mapas antiguos) que no llegan siguen
 * la regla de lo que pide el usuario (guía §31.1; estudio K-207): con el primer intento fallido sale el aviso de lo que no
 * llega con su 🌐🔄, lo que se rinde lo vuelve a pedir el bus, y la aventura no se abre sin ellos: la activación y la
 * reanudación esperan a que lleguen, y siguen solas cuando llegan.
 *
 *   KD-1  La activación. Con los datos cortados, la normativa (P15) carga los hijos sin esperarlos y el aviso sale; al
 *         aceptar, la aventura no se abre (la selección sigue, sin paradas ni ruta de emergencia) hasta que los datos
 *         llegan; con la red de vuelta y el 🌐🔄, llegan, y la aventura se abre sola, con sus paradas y en AVENTURA.
 *   KD-2  La reanudación. Con los datos cortados, «Continuar» deja la pantalla de carga con el aviso, sin elemento ni
 *         paradas; con la red de vuelta y el 🌐🔄, llegan, y la reanudación sigue sola hasta el elemento guardado.
 *
 * Los datos se cortan en `js/coordenadas-aventuras.js` (el modo local de data-loader lo importa; los reintentos piden otra
 * dirección, `?_v=`, que el patrón también corta).
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, elegirIdioma } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const DATOS = '**/js/coordenadas-aventuras.js*';
const INICIO = { lat: 39.47876, lng: -0.37626 };

const avisoVisible = (page) => page.evaluate(() => document.getElementById('internet-overlay')?.classList.contains('show') === true);
const estadoDeLosDatos = (page) => page.evaluate(() => globalThis.mensajeria.estadoDe('datos-de-la-aventura'));
const paradas = (page) => page.evaluate(() => (Array.isArray(globalThis.AVENTURA_PARADAS) ? globalThis.AVENTURA_PARADAS.length : 0));

/** Corta los datos hasta que se abra (abrir()). */
async function cortarLosDatos(page) {
  const estado = { red: 'cortada' };
  await page.route(DATOS, (route) => (estado.red === 'cortada' ? route.abort('failed') : route.continue()));
  return { abrir() { estado.red = 'buena'; } };
}

test.describe('KD — la aventura espera a sus datos', () => {
  test.use({ serviceWorkers: 'block' });

  test.beforeEach(async ({ context }) => {
    // Antes del goto: el GPS real que arranca al entrar en AVENTURA.
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: INICIO.lat, longitude: INICIO.lng });
  });

  test('KD-1. La activación espera a los datos y sigue sola cuando llegan', async ({ page }) => {
    test.setTimeout(150_000);
    const registros = [];
    page.on('console', (m) => registros.push(m.text()));
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    const corte = await cortarLosDatos(page);
    await gotoAndWaitForFase1(page);
    await page.waitForFunction(() => document.getElementById('seleccion')?.contentWindow?.mensajeria?.tieneControlador?.('SISTEMA.PADRE_CONFIRMA_HIJO_LISTO') === true, null, { timeout: 30_000 });
    await elegirIdioma(page, 'es');
    await page.evaluate(() => { globalThis.aventuraSeleccionada = 'Aventura1'; });

    // La normativa (P15): carga los hijos y pide los datos, como la manda la selección.
    await page.evaluate(() => document.getElementById('seleccion').contentWindow.parent.postMessage(
      { tipo: 'SELECCION.P15_MOSTRADA', origen: 'seleccion', datos: {} }, globalThis.location.origin));
    await expect.poll(() => avisoVisible(page), { timeout: 15_000, message: 'con el primer intento fallido de los datos, el aviso' }).toBe(true);
    await page.waitForFunction(() => ['hijo1-opciones', 'hijo2', 'hijo3', 'hijo4'].every((id) => globalThis.estadoPadre?.hijosInicializados?.has(id)), null, { timeout: 60_000 });

    // Aceptar la normativa: la activación.
    await page.evaluate(() => document.getElementById('seleccion').contentWindow.parent.postMessage(
      { tipo: 'SELECCION.AVENTURA_ACTIVADA', origen: 'seleccion', datos: { aventura: 'Aventura1', idioma: 'es', terminosAceptados: true, timestamp: Date.now() } },
      globalThis.location.origin));
    await page.waitForTimeout(3000); // VENTANA-OBSERVACION: la aventura no se abre sin sus datos
    const mientras = await page.evaluate(() => ({
      seleccion: getComputedStyle(document.getElementById('seleccion')).display,
      paradas: Array.isArray(globalThis.AVENTURA_PARADAS) ? globalThis.AVENTURA_PARADAS.length : 0,
      modo: globalThis.estadoPadre?.modo?.actual ?? null,
    }));
    expect(mientras, 'sin los datos, la aventura no se abre: la selección sigue, sin paradas ni modo').toEqual({ seleccion: 'block', paradas: 0, modo: null });
    expect(registros.some((t) => t.includes('ruta fallback')), 'los hijos de P15 sirven: no hay ruta de emergencia').toBe(false);

    await expect.poll(() => estadoDeLosDatos(page), { timeout: 45_000, message: 'los datos se rinden y quedan en lo que falta' }).toBe('falta');
    expect(await page.evaluate(() => getComputedStyle(document.getElementById('seleccion')).display), 'rendidos los datos, la activación sigue esperando').toBe('block');
    expect(await paradas(page), 'y sin paradas').toBe(0);
    corte.abrir();
    await page.locator('#internet-action').click();
    await expect.poll(() => paradas(page), { timeout: 30_000, message: 'con los datos, las paradas de la aventura' }).toBeGreaterThan(0);
    await expect.poll(() => page.evaluate(() => getComputedStyle(document.getElementById('seleccion')).display), { timeout: 30_000, message: 'la aventura se abre sola' }).toBe('none');
    await expect.poll(() => page.evaluate(() => globalThis.estadoPadre?.modo?.actual ?? null), { timeout: 45_000, message: 'en AVENTURA' }).toBe('aventura');
    await expect.poll(() => avisoVisible(page), { timeout: 15_000, message: 'y el aviso se quita' }).toBe(false);
  });

  test('KD-2. La reanudación espera a los datos y sigue sola cuando llegan', async ({ page }) => {
    test.setTimeout(150_000);
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
    // Una aventura en curso, como la deja la activación al entrar en ella (spec 124).
    await page.evaluate(() => {
      localStorage.setItem('vv_aventura_iniciada', JSON.stringify({ aventura: 'Aventura1', idioma: 'es', modo: 'aventura', dev: false, timestamp: Date.now() }));
    });
    const corte = await cortarLosDatos(page);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#btn-continuar-aventura', { timeout: 60_000 });
    // El arranque apaga su pantalla de carga con un retraso de 500 ms (hideParentLoadingOverlay) justo antes del diálogo:
    // se pulsa cuando ya está apagada, como una persona que lee el diálogo, y la de la reanudación es la que se mira.
    await page.waitForFunction(() => getComputedStyle(document.getElementById('loading-overlay')).display === 'none', null, { timeout: 10_000 });
    await page.evaluate(() => document.getElementById('btn-continuar-aventura').click());

    await expect.poll(() => avisoVisible(page), { timeout: 15_000, message: 'con el primer intento fallido de los datos, el aviso' }).toBe(true);
    await page.waitForTimeout(3000); // VENTANA-OBSERVACION: la reanudación no sigue sin los datos
    const mientras = await page.evaluate(() => ({
      carga: getComputedStyle(document.getElementById('loading-overlay')).display,
      paradas: Array.isArray(globalThis.AVENTURA_PARADAS) ? globalThis.AVENTURA_PARADAS.length : 0,
      elemento: globalThis.estadoPadre?.elementoActual ? 'puesto' : null,
    }));
    expect(mientras, 'sin los datos, la reanudación se queda en la pantalla de carga, sin paradas ni elemento').toEqual({ carga: 'flex', paradas: 0, elemento: null });

    await expect.poll(() => estadoDeLosDatos(page), { timeout: 45_000, message: 'los datos se rinden y quedan en lo que falta' }).toBe('falta');
    expect(await page.evaluate(() => (globalThis.estadoPadre?.elementoActual ? 'puesto' : null)), 'rendidos los datos, la reanudación sigue esperando').toBeNull();
    expect(await paradas(page), 'y sin paradas').toBe(0);
    corte.abrir();
    await page.locator('#internet-action').click();
    await expect.poll(() => paradas(page), { timeout: 30_000, message: 'con los datos, las paradas de la aventura' }).toBeGreaterThan(0);
    await expect.poll(() => page.evaluate(() => (globalThis.estadoPadre?.elementoActual ? 'puesto' : null)), { timeout: 45_000, message: 'la reanudación sigue sola hasta el elemento' }).toBe('puesto');
    await expect.poll(() => avisoVisible(page), { timeout: 15_000, message: 'y el aviso se quita' }).toBe(false);
  });
});
