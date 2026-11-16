/**
 * 195 — La selección espera lo que no llega: el aviso del padre, la pantalla quieta y, al llegar, rellena (estudio K-178;
 * guía §31.1)
 *
 * POR QUE EXISTE
 *
 * Una descarga de la selección que se rendía enseñaba otra cosa (medido en K-178 en los tres motores): «Error cargando…» en
 * español y sin salida (P8, P10, P16), el aviso de «sin audio» aunque lo hubiera (P9), «Error cargando normativa.» con el
 * botón encendido (P15), y P6 se saltaba el puzzle. Ahora cada pantalla pide como lo que pide el usuario (conseguir, del
 * bus): mientras llega, el logo girando que ya enseñaba; con el primer intento fallido, el aviso de lo que no llega del
 * padre, encima; la pantalla se queda donde está, sin dejar seguir, y lo que llega más tarde la rellena. Lo que se adelanta
 * de fondo al elegir idioma no enseña el aviso.
 *
 *   SE-1  P8: sin los retos de la demo, el logo girando sigue, sin opciones ni texto de error, con el aviso; el 🌐🔄 los trae
 *         y el reto se pinta.
 *   SE-2  P10: sin los términos, el logo girando y el botón apagado, con el aviso; al llegar, el texto (y el botón, apagado
 *         hasta leerlo).
 *   SE-3  P9: sin la lista de audios, ni «sin audio» ni seguir; al llegar, la pantalla sigue quieta, y al confirmar otra vez
 *         se sigue a P10.
 *   SE-4  P6: sin el puzzle, P6 a la vista (no se salta), sin el botón de continuar; al llegar, el puzzle se monta.
 *   SE-5  P15: sin la normativa, el botón sigue apagado (con el texto de error de antes se encendía); al llegar, el texto.
 *   SE-6  P7: sin el índice, ninguna aventura que elegir y ningún texto de error, con el aviso; al llegar, las aventuras.
 *   SE-7  Al elegir idioma, los tres textos se piden de fondo, y su fallo no enseña el aviso; al pedirlos la pantalla, sí.
 *
 * Los ficheros de la demo son `fetch` (y el índice, un import()): se cortan con page.route, que los ve en los cuatro motores.
 *
 * ROJO ANTES QUE VERDE: con la selección anterior caen los siete: SE-1 a SE-6 sin el aviso del padre, y SE-7 sin los textos
 * pedidos de fondo al elegir idioma.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const seleccion = (page) => page.frames().find((f) => f.name() === 'seleccion');
const avisoVisible = (page) => page.evaluate(() => document.getElementById('internet-overlay')?.classList.contains('show') === true);
const estadoEnLaSeleccion = (page, id) => seleccion(page).evaluate((i) => globalThis.mensajeria.estadoDe(i), id);
const aLaVista = (page) => seleccion(page).evaluate(() => [...document.querySelectorAll('.pantalla')].filter((p) => getComputedStyle(p).display !== 'none').map((p) => p.id));

/** Corta lo que case con `patron` hasta que se abra (abrir()); cuenta cada petición con la red que tenía. */
async function cortar(page, patron) {
  const estado = { red: 'cortada', pedidas: [] };
  await page.route(patron, (route) => {
    estado.pedidas.push(estado.red);
    return estado.red === 'cortada' ? route.abort('failed') : route.continue();
  });
  return { ...estado, abrir() { estado.red = 'buena'; }, get pedidas() { return estado.pedidas; } };
}

/** Espera a que lo que pide la pantalla se rinda (queda en lo que falta) y lo vuelve a pedir con el 🌐🔄 del padre. */
async function rendirseYVolverAPedir(page, id, corte) {
  await expect.poll(() => estadoEnLaSeleccion(page, id), { timeout: 40_000, message: `${id}: se rinde y queda en lo que falta` }).toBe('falta');
  expect(await avisoVisible(page), 'el aviso, a la vista').toBe(true);
  corte.abrir();
  await page.locator('#internet-action').click();
  await expect.poll(() => avisoVisible(page), { timeout: 15_000, message: `${id}: el 🌐🔄 lo trae y el aviso se quita` }).toBe(false);
}

test.describe('SE — la selección espera lo que no llega', () => {
  test.use({ serviceWorkers: 'block' });

  test.beforeEach(async ({ page, context }) => {
    test.setTimeout(120_000);
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: 39.47876, longitude: -0.37626 });
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
    await page.waitForFunction(() => document.getElementById('seleccion')?.contentWindow?.mensajeria?.tieneControlador?.('SISTEMA.PADRE_CONFIRMA_HIJO_LISTO') === true, null, { timeout: 30_000 });
    // La aventura y el idioma elegidos, como al llegar a estas pantallas (las ligaduras del script clásico de la selección).
    await seleccion(page).evaluate(() => { idiomaSeleccionado = 'es'; aventuraSeleccionada = 'Aventura1'; });
  });

  test('SE-1. P8 sin los retos: el logo girando, sin opciones ni error, con el aviso; el 🌐🔄 los trae y el reto se pinta', async ({ page }) => {
    const corte = await cortar(page, '**/publico/retos/**');
    await seleccion(page).evaluate(() => { void mostrar(8); });
    await expect.poll(() => avisoVisible(page), { timeout: 10_000, message: 'con el primer intento fallido, el aviso del padre' }).toBe(true);
    const mientras = await seleccion(page).evaluate(() => ({
      esperando: document.querySelector('#reto-r1-pregunta .spinner-inline-spin') !== null,
      opciones: document.querySelectorAll('#reto-r1-opciones input').length,
      texto: document.getElementById('reto-r1-pregunta').textContent.trim(),
      seguir: document.getElementById('btn-verificar-reto-r1').disabled,
    }));
    expect(mientras, 'el logo girando, sin opciones ni texto de error, y sin poder seguir').toEqual({ esperando: true, opciones: 0, texto: '', seguir: true });
    await rendirseYVolverAPedir(page, 'P8-Aventura1-es', corte);
    await expect.poll(() => seleccion(page).evaluate(() => document.querySelectorAll('#reto-r1-opciones input').length), {
      timeout: 10_000, message: 'al llegar, el reto se pinta con sus opciones',
    }).toBeGreaterThan(0);
    expect(await aLaVista(page), 'en P8').toEqual(['pantalla8']);
  });

  test('SE-2. P10 sin los términos: el logo girando y el botón apagado, con el aviso; al llegar, el texto', async ({ page }) => {
    const corte = await cortar(page, '**/publico/textos/*/terminos.json*');
    await seleccion(page).evaluate(() => { void mostrar(10); });
    await expect.poll(() => avisoVisible(page), { timeout: 10_000, message: 'con el primer intento fallido, el aviso' }).toBe(true);
    const mientras = await seleccion(page).evaluate(() => ({
      esperando: document.querySelector('#terminos-contenido .spinner-inline-spin') !== null,
      texto: document.getElementById('terminos-contenido').textContent.trim(),
      aceptar: document.getElementById('btn-aceptar-terminos').disabled,
    }));
    expect(mientras, 'el logo girando, sin texto de error, y el botón apagado').toEqual({ esperando: true, texto: '', aceptar: true });
    await rendirseYVolverAPedir(page, 'P10-es', corte);
    await expect.poll(() => seleccion(page).evaluate(() => document.getElementById('terminos-contenido').textContent.trim().length), {
      timeout: 10_000, message: 'al llegar, los términos',
    }).toBeGreaterThan(200);
    expect(await seleccion(page).evaluate(() => document.getElementById('btn-aceptar-terminos').disabled), 'el botón, apagado hasta leerlos').toBe(true);
  });

  test('SE-3. P9 sin la lista de audios: ni «sin audio» ni seguir; al llegar sigue quieta, y al confirmar otra vez, P10', async ({ page }) => {
    const corte = await cortar(page, '**/publico/audios/**');
    await seleccion(page).evaluate(() => { void mostrar(9); });
    await expect.poll(() => aLaVista(page), { timeout: 5_000 }).toEqual(['pantalla9']);
    await seleccion(page).evaluate(() => { void confirmarAventura(); });
    await expect.poll(() => avisoVisible(page), { timeout: 10_000, message: 'con el primer intento fallido, el aviso' }).toBe(true);
    await rendirseYVolverAPedir(page, 'P9-Aventura1-es', corte);
    expect(await seleccion(page).evaluate(() => getComputedStyle(document.getElementById('audio-warning-overlay')).display), 'nunca «sin audio»').toBe('none');
    expect(await aLaVista(page), 'al llegar, la pantalla sigue quieta: no se sigue sola').toEqual(['pantalla9']);
    await seleccion(page).evaluate(() => { void confirmarAventura(); });
    await expect.poll(() => aLaVista(page), { timeout: 10_000, message: 'al confirmar otra vez, con audio en español, P10' }).toEqual(['pantalla10']);
  });

  test('SE-4. P6 sin el puzzle: P6 a la vista, sin continuar; al llegar, el puzzle se monta', async ({ page }) => {
    const corte = await cortar(page, '**/publico/puzzles/puzzles.json*');
    await seleccion(page).evaluate(() => { void mostrar(6); });
    await expect.poll(() => avisoVisible(page), { timeout: 10_000, message: 'con el primer intento fallido, el aviso' }).toBe(true);
    expect(await aLaVista(page), 'P6 no se salta').toEqual(['pantalla6']);
    const continuar = () => seleccion(page).evaluate(() => getComputedStyle(document.getElementById('btn-continuar-puzzle')).display);
    expect(await continuar(), 'sin el botón de continuar').toBe('none');
    await rendirseYVolverAPedir(page, 'P6-puzzle', corte);
    await expect.poll(() => seleccion(page).evaluate(() => document.getElementById('puzzle-iframe')?.getAttribute('src') || ''), {
      timeout: 10_000, message: 'al llegar, el puzzle se monta',
    }).toContain('id=PZ-intro');
    expect(await continuar(), 'y el botón de continuar sigue sin salir: sale al acabar el puzzle').toBe('none');
  });

  test('SE-5. P15 sin la normativa: el botón sigue apagado; al llegar, el texto', async ({ page }) => {
    const corte = await cortar(page, '**/publico/textos/*/normativa.json*');
    // Sin mostrar(15): P15 avisa al padre de que la normativa está a la vista, y el padre empieza a cargar los hijos.
    await seleccion(page).evaluate(() => { void cargarNormativaOverlay(); });
    await expect.poll(() => avisoVisible(page), { timeout: 10_000, message: 'con el primer intento fallido, el aviso' }).toBe(true);
    await expect.poll(() => estadoEnLaSeleccion(page, 'P15-es'), { timeout: 40_000, message: 'se rinde' }).toBe('falta');
    expect(await seleccion(page).evaluate(() => ({
      seguir: document.getElementById('btn-siguiente-normativa').disabled,
      texto: document.getElementById('normativa-contenido').textContent.trim(),
    })), 'rendida: sin texto de error y con el botón apagado').toEqual({ seguir: true, texto: '' });
    corte.abrir();
    await page.locator('#internet-action').click();
    await expect.poll(() => seleccion(page).evaluate(() => document.getElementById('normativa-contenido').textContent.trim().length), {
      timeout: 15_000, message: 'al llegar, la normativa',
    }).toBeGreaterThan(200);
    expect(await avisoVisible(page), 'y el aviso se quita').toBe(false);
  });

  test('SE-6. P7 sin el índice: ninguna aventura y ningún error, con el aviso; al llegar, las aventuras', async ({ page }) => {
    const corte = await cortar(page, '**/js/indice-aventuras.js*');
    await seleccion(page).evaluate(() => { void mostrar(7); });
    await expect.poll(() => avisoVisible(page), { timeout: 10_000, message: 'con el primer intento fallido, el aviso' }).toBe(true);
    expect(await seleccion(page).evaluate(() => ({
      botones: document.querySelectorAll('#aventuras-dinamicas button').length,
      texto: document.getElementById('aventuras-dinamicas').textContent.trim(),
    })), 'nada que elegir, y sin texto de error').toEqual({ botones: 0, texto: '' });
    await rendirseYVolverAPedir(page, 'P7-indice', corte);
    await expect.poll(() => seleccion(page).evaluate(() => document.querySelectorAll('#aventuras-dinamicas button').length), {
      timeout: 10_000, message: 'al llegar, las aventuras',
    }).toBeGreaterThan(1);
  });

  test('SE-7. Lo que se adelanta de fondo al elegir idioma no enseña el aviso, aunque haya algo en marcha; al pedirlo su pantalla, sí', async ({ page }) => {
    const textos = await cortar(page, /\/publico\/textos\/[^/]+\/(terminos|normativa|agradecimientos)\.json/);
    // Algo que el usuario ha pedido, en marcha todo el rato: una petición de la selección que no termina hasta soltarla, sin
    // plazo (una de red se rendiría a los 15 s, y ese intento fallido sí sería del usuario). Un intento fallido de lo que pide
    // el usuario marca todo lo que está en marcha, y sale el aviso; uno de lo de fondo, no.
    await seleccion(page).evaluate(() => {
      void globalThis.mensajeria.conseguir('SE-7', () => new Promise((resolve) => { globalThis.__soltarSE7 = resolve; }));
    });
    await seleccion(page).evaluate(() => globalThis.seleccionarIdioma('es'));
    await expect.poll(() => textos.pedidas.length, { timeout: 10_000, message: 'los tres textos, pedidos de fondo' }).toBeGreaterThanOrEqual(3);
    // Lo de fondo se rinde a los 15 s: se espera a que no quede ninguno de los tres en marcha.
    await expect.poll(() => seleccion(page).evaluate(() => [..._publicoLeido.keys()].every((r) => !/(terminos|normativa|agradecimientos)\.json$/.test(r))), {
      timeout: 40_000, message: 'lo de fondo se rinde',
    }).toBe(true);
    expect(await estadoEnLaSeleccion(page, 'SE-7'), 'lo del usuario, en marcha todo el rato').toBe('pidiendo');
    expect(await avisoVisible(page), 'sin el aviso: lo de fondo no marca lo que está en marcha').toBe(false);
    await seleccion(page).evaluate(() => globalThis.__soltarSE7());
    await expect.poll(() => estadoEnLaSeleccion(page, 'SE-7'), { timeout: 5_000, message: 'lo del usuario llega' }).toBeNull();
    await seleccion(page).evaluate(() => { void mostrar(10); });
    await expect.poll(() => avisoVisible(page), { timeout: 10_000, message: 'al pedirlo su pantalla, el aviso' }).toBe(true);
  });
});
