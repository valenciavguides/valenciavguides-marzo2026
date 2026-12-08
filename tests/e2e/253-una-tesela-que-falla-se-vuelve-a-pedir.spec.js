/**
 * 253 — Una tesela que falla se vuelve a pedir, en los tres mapas
 *
 * POR QUE EXISTE
 *
 * Los mapas piden sus teselas a servidores de fuera (OpenFreeMap, el IGN y OpenStreetMap), y una que falla se quedaría sin
 * pintar para siempre. Las del mapa del padre (MapLibre) van por un protocolo propio, `reintento://`, al que las manda
 * `transformRequest`: las pide `pedirTesela` (js/utils.js), con el plazo y los reintentos de `pedirConReintentos`, en
 * segundo plano (los mapas no enseñan la imagen de aviso de lo que no llega). Las de los dos mapas de Leaflet (el mapa
 * completo y el del vídeo de introducción, un `<img>` cada una) las vigila `vigilarTeselas` (js/utils.js): la que falla
 * (`tileerror`) o no contesta en el plazo de una petición (15 s) se vuelve a pedir con `reintentarTesela`, `volverAPedir`
 * con la misma pauta que `pedirConReintentos` (cuatro reintentos, esperando 1, 2, 4 y 8 s). Una tesela que ya no hace
 * falta no se vuelve a pedir: ni la que cancela MapLibre ni la que Leaflet ya ha quitado del mapa.
 *
 *   TS-1  El mapa del padre, con el MapLibre de verdad: cada tesela de satélite que falla la primera vez se vuelve a pedir.
 *         Control (TS-1b): sin fallos, cada una se pide una vez.
 *   TS-2  El mapa completo, con el Leaflet de verdad: cada tesela que falla la primera vez se vuelve a pedir, con otra
 *         dirección (`_v`), y todas acaban cargadas.
 *   TS-2b Lo mismo en el mapa del vídeo de introducción.
 *   TS-2c El mapa completo: cada tesela cuya primera petición no contesta se vuelve a pedir al vencer su plazo (no antes
 *         de 15 s), y todas acaban cargadas.
 *   TS-3  La pauta de reintentarTesela, con el reloj simulado: vuelve a pedir a los 1, 2, 4 y 8 s, y al quinto fallo se
 *         rinde y lo dice en la consola.
 *   TS-3b Una tesela que el mapa ya ha quitado cuando le toca el reintento no se vuelve a pedir. Control: la que sigue en
 *         el mapa, sí.
 *   TS-3c Una tesela con un reintento ya programado no programa otro, y la que llega mientras espera no se vuelve a pedir.
 *   TS-4  Una tesela que quien la pide cancela mientras llega (pedirTesela con `cancelacion`, como hace MapLibre) deja de
 *         pedirse en el acto, con el reloj parado: sin esperar a ningún reintento. Control: la que no lleva la señal sigue
 *         esperando.
 *   TS-6  Las miniaturas del selector de mapa del padre (la del satélite es una tesela del PNOA; las otras dos, imágenes de
 *         la app), vigiladas como una tesela (`vigilarTesela`): la que falla la primera vez se vuelve a pedir, con otra
 *         dirección, y carga.
 *   TS-5  Lo dice el código: cada capa de teselas de la app (cada `L.tileLayer(` y cada `new maplibregl.Map(`, en los
 *         frames y en js/) vuelve a pedir la que no llega: la de Leaflet, con vigilarTeselas; la de MapLibre, con su
 *         `transformRequest` al protocolo. Un mapa nuevo sin reintentos hace caer el test.
 *
 * ROJO ANTES QUE VERDE: sin reintentos caen TS-1 (cada tesela se pide una vez), TS-2, TS-2b y TS-2c (las que fallan o no
 * contestan se quedan sin cargar) y TS-5, y TS-3, TS-3b, TS-3c y TS-4 no tienen a quién medir; sin mirar si la tesela
 * sigue en el mapa, cae TS-3b; sin plazo, TS-2c. TS-1b pasa con los dos.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { abrirHijoEnMarco, injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');
const { arrancarConMapLibreReal } = require('./helpers/maplibre-real');

const TESELA = fs.readFileSync(path.join(__dirname, '../../imagenes/imagenes-aplicación/logo-splash-192.png'));
const INICIO = { lat: 39.47876, lng: -0.37626 };
const OSM = /https:\/\/[abc]\.tile\.openstreetmap\.org\//;
const PAGINA = '/__spec253.html';
// La miniatura del satélite del selector de mapa (`_THUMB_SAT`) es una tesela del PNOA, pero no es del mapa: su reintento
// (por otra dirección) lo mide TS-6, y aquí no cuenta.
const MINIATURA_SATELITE = 'tilematrix=13&tilerow=3115&tilecol=4088';
const deSatelite = (teselas) => [...teselas.pedidas].filter(([url]) => url.includes('/wmts/pnoa-ma') && !url.includes(MINIATURA_SATELITE));

/** Una página en blanco del mismo origen, para llamar a js/utils.js sin arrancar ningún marco. */
async function paginaEnBlanco(page) {
  await page.route(`**${PAGINA}`, (route) => route.fulfill({
    contentType: 'text/html',
    body: '<!doctype html><meta charset="utf-8"><title>spec 253</title><body></body>',
  }));
  await page.goto(PAGINA);
}

/** El reloj simulado, parado: solo avanza con runFor (con install a secas sigue al tiempo real). */
async function pararElReloj(page) {
  await page.clock.install();
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1_000));
}

/** Las teselas de OpenStreetMap: la primera petición de cada una contesta un 503. Devuelve las de cada tesela (su `?`). */
async function teselasQueFallanUnaVez(page) {
  const pedidas = new Map();
  await page.route(/https:\/\/[abc]\.tile\.openstreetmap\.org\/\d+\//, (route) => {
    const url = new URL(route.request().url());
    pedidas.set(url.pathname, [...(pedidas.get(url.pathname) || []), url.search]);
    if (pedidas.get(url.pathname).length === 1) return route.fulfill({ status: 503, body: 'caído' });
    return route.fulfill({ contentType: 'image/png', body: TESELA });
  });
  return pedidas;
}

/** Todas las teselas del mapa de Leaflet de `marco`, cargadas; y cada una, pedida otra vez con otra dirección. */
async function comprobarQueCargan(marco, pedidas, { timeout = 30_000 } = {}) {
  await expect.poll(() => marco.evaluate(() => {
    const imgs = [...document.querySelectorAll('.leaflet-tile-pane img.leaflet-tile')];
    return imgs.length > 0 && imgs.every((i) => i.classList.contains('leaflet-tile-loaded'));
  }), { timeout, message: 'todas sus teselas, cargadas' }).toBe(true);
  const vistas = [...pedidas.values()];
  expect(vistas.length, 'control: el mapa pide sus teselas').toBeGreaterThan(0);
  expect(vistas.filter((p) => p.length < 2 || !/_v=/.test(p[1])), 'cada una, otra vez y con otra dirección').toEqual([]);
}

// Sin el service worker: con él activo, en WebKit `context.route` no atiende las teselas que pide la página (salen a la
// red de verdad), ni `page.route` una navegación (feedback del proyecto, specs 89, 114, 117 y 200).
test.use({ serviceWorkers: 'block' });

test.describe('TS — Una tesela que falla se vuelve a pedir, en los tres mapas', () => {
  test('TS-1. El mapa del padre: cada tesela de satélite que falla la primera vez se vuelve a pedir', async ({ page, context }) => {
    test.setTimeout(120_000);
    const teselas = await arrancarConMapLibreReal(page, context, INICIO, { fallos: 1 });
    await expect.poll(() => deSatelite(teselas).length, { timeout: 30_000, message: 'control: el mapa pide sus teselas de satélite' }).toBeGreaterThan(0);
    await expect.poll(() => deSatelite(teselas).every(([, veces]) => veces >= 2), { timeout: 30_000, message: 'cada una, otra vez' }).toBe(true);
  });

  test('TS-1b. Control: sin fallos, cada tesela de satélite se pide una vez', async ({ page, context }) => {
    test.setTimeout(120_000);
    const teselas = await arrancarConMapLibreReal(page, context, INICIO);
    await expect.poll(() => page.evaluate(() => globalThis.__e2eMapa.areTilesLoaded()), { timeout: 30_000 }).toBe(true);
    expect(deSatelite(teselas).length, 'el mapa pide sus teselas de satélite').toBeGreaterThan(0);
    expect(deSatelite(teselas).filter(([, veces]) => veces !== 1), 'ninguna, dos veces').toEqual([]);
  });

  test('TS-2. El mapa completo: cada tesela que falla la primera vez se vuelve a pedir, con otra dirección, y carga', async ({ page }) => {
    test.setTimeout(120_000);
    const pedidas = await teselasQueFallanUnaVez(page);
    const marco = await abrirHijoEnMarco(page, 'mapa-completo.html', { esperarPreparado: false });
    await marco.waitForFunction(() => typeof globalThis.L !== 'undefined' && document.querySelector('#map .leaflet-tile-pane'), null, { timeout: 30_000 });
    await comprobarQueCargan(marco, pedidas);
  });

  test('TS-2b. El mapa del vídeo de introducción: cada tesela que falla la primera vez se vuelve a pedir, con otra dirección, y carga', async ({ page }) => {
    test.setTimeout(120_000);
    const pedidas = await teselasQueFallanUnaVez(page);
    await page.goto('/video-intro.html?lang=es');
    // La primera escena en pantalla (su logo): el vídeo ya no esconde el mapa hasta que se pulse «siguiente».
    await page.waitForFunction(() => typeof globalThis.L?.map === 'function' && document.querySelector('.s1-w'), null, { timeout: 30_000 });
    // El mapa existe desde el arranque (MC.init), pero sin vista Leaflet no pide ninguna tesela: las que cuenta el test
    // son las de MC.show().
    expect(pedidas.size, 'control: con el mapa sin enseñar, ninguna tesela pedida').toBe(0);
    // El mapa, como lo enseña la escena que lo lleva. MC es una constante del <script> clásico, no una propiedad de
    // globalThis: se nombra en una expresión de la página.
    await page.evaluate('MC.show()');
    await comprobarQueCargan(page, pedidas);
  });

  test('TS-2c. El mapa completo: cada tesela que no contesta se vuelve a pedir al vencer su plazo, y carga', async ({ page }) => {
    test.setTimeout(120_000);
    const pedidas = new Map();
    const instantes = new Map();
    let soltar;
    const suelta = new Promise((r) => { soltar = r; });
    await page.route(/https:\/\/[abc]\.tile\.openstreetmap\.org\/\d+\//, async (route) => {
      const url = new URL(route.request().url());
      pedidas.set(url.pathname, [...(pedidas.get(url.pathname) || []), url.search]);
      instantes.set(url.pathname, [...(instantes.get(url.pathname) || []), Date.now()]);
      if (pedidas.get(url.pathname).length === 1) {
        // La primera petición de cada tesela no contesta hasta el final del test.
        await suelta;
        return route.fulfill({ status: 503, body: 'tarde' }).catch(() => {});
      }
      return route.fulfill({ contentType: 'image/png', body: TESELA });
    });
    try {
      // Sin esperar el `load` del marco: WebKit no lo da hasta que llegan las imágenes que el documento pidió al arrancar,
      // y las primeras teselas no contestan hasta el final.
      const marco = await abrirHijoEnMarco(page, 'mapa-completo.html', { esperarPreparado: false, esperarCarga: false });
      await marco.waitForFunction(() => typeof globalThis.L !== 'undefined' && document.querySelector('#map .leaflet-tile-pane'), null, { timeout: 30_000 });
      await comprobarQueCargan(marco, pedidas, { timeout: 60_000 });
      const antesDelPlazo = [...instantes].filter(([, t]) => t[1] - t[0] < 15_000).map(([tesela]) => tesela);
      expect(antesDelPlazo, 'ninguna se vuelve a pedir antes de su plazo, 15 s').toEqual([]);
    } finally {
      soltar();
    }
  });

  test('TS-3. La pauta de reintentarTesela: a los 1, 2, 4 y 8 s, y al quinto fallo se rinde y lo dice', async ({ page }) => {
    test.setTimeout(90_000);
    const avisos = [];
    page.on('console', (m) => { if (m.type() === 'warning') avisos.push(m.text()); });
    await page.route(OSM, (route) => route.fulfill({ status: 503, body: 'caído' }));
    await paginaEnBlanco(page);
    await pararElReloj(page);
    await page.evaluate(async () => {
      const { reintentarTesela } = await import('/js/utils.js');
      const img = document.body.appendChild(document.createElement('img'));
      globalThis.__ts3 = { img, reintentarTesela, url: 'https://a.tile.openstreetmap.org/15/16000/12000.png' };
    });
    const fallo = () => page.evaluate(() => globalThis.__ts3.reintentarTesela(globalThis.__ts3.img, globalThis.__ts3.url));
    const direccion = () => page.evaluate(() => globalThis.__ts3.img.getAttribute('src'));
    for (const espera of [1_000, 2_000, 4_000, 8_000]) {
      const antes = await direccion();
      expect(await fallo(), `a los ${espera} ms la vuelve a pedir`).toBe(true);
      await page.clock.runFor(espera - 1);
      expect(await direccion(), `antes de ${espera} ms, todavía no`).toBe(antes);
      await page.clock.runFor(1);
      expect(await direccion(), `a los ${espera} ms, con otra dirección`).toMatch(/_v=/);
      expect(await direccion()).not.toBe(antes);
    }
    expect(await fallo(), 'al quinto fallo se rinde').toBe(false);
    await expect.poll(() => avisos.some((t) => t.includes('una tesela del mapa') && t.includes('se rinde')), { timeout: 5_000 }).toBe(true);
  });

  test('TS-3b. Una tesela que el mapa ya ha quitado cuando le toca el reintento no se vuelve a pedir', async ({ page }) => {
    await page.route(OSM, (route) => route.fulfill({ status: 503, body: 'caído' }));
    await paginaEnBlanco(page);
    await pararElReloj(page);
    await page.evaluate(async () => {
      const { reintentarTesela } = await import('/js/utils.js');
      const url = 'https://a.tile.openstreetmap.org/15/16000/12000.png';
      const sigue = document.body.appendChild(document.createElement('img'));
      const quitada = document.body.appendChild(document.createElement('img'));
      reintentarTesela(sigue, url);
      reintentarTesela(quitada, url);
      quitada.remove();
      globalThis.__ts3b = { sigue, quitada };
    });
    await page.clock.runFor(1_000);
    expect(await page.evaluate(() => globalThis.__ts3b.sigue.getAttribute('src')), 'control: la que sigue en el mapa, otra vez').toMatch(/_v=/);
    expect(await page.evaluate(() => globalThis.__ts3b.quitada.getAttribute('src')), 'la quitada, no').toBeNull();
  });

  test('TS-3c. Una tesela con un reintento programado no programa otro, y la que llega mientras espera no se vuelve a pedir', async ({ page }) => {
    await page.route(OSM, (route) => route.fulfill({ status: 503, body: 'caído' }));
    await paginaEnBlanco(page);
    await pararElReloj(page);
    const llegada = `data:image/png;base64,${TESELA.toString('base64')}`;
    await page.evaluate(async (src) => {
      const { reintentarTesela } = await import('/js/utils.js');
      const url = 'https://a.tile.openstreetmap.org/15/16000/12000.png';
      const dosVeces = document.body.appendChild(document.createElement('img'));
      const llega = document.body.appendChild(document.createElement('img'));
      const primera = reintentarTesela(dosVeces, url);
      const segunda = reintentarTesela(dosVeces, url);
      reintentarTesela(llega, url);
      // Mientras espera su reintento, su petición contesta al fin.
      llega.src = src;
      await llega.decode();
      globalThis.__ts3c = { dosVeces, llega, primera, segunda };
    }, llegada);
    expect(await page.evaluate(() => [globalThis.__ts3c.primera, globalThis.__ts3c.segunda]), 'las dos llamadas: tiene otro intento').toEqual([true, true]);
    expect(await page.evaluate(() => globalThis.__ts3c.dosVeces.dataset.reintentos), 'pero uno solo').toBe('1');
    await page.clock.runFor(1_000);
    expect(await page.evaluate(() => globalThis.__ts3c.dosVeces.getAttribute('src')), 'control: la que no ha llegado, otra vez').toMatch(/_v=/);
    expect(await page.evaluate(() => globalThis.__ts3c.llega.getAttribute('src')), 'la que llegó, no').toBe(llegada);
  });

  test('TS-4. Una tesela que quien la pide cancela mientras llega deja de pedirse en el acto, sin reintento', async ({ page }) => {
    const pedidas = { cancelada: 0, control: 0 };
    let soltar;
    const suelta = new Promise((r) => { soltar = r; });
    // Las dos teselas no contestan hasta el final: la cancelación las pilla llegando.
    await page.route('**/__ts4/*.png', async (route) => {
      pedidas[route.request().url().includes('/cancelada.png') ? 'cancelada' : 'control'] += 1;
      await suelta;
      await route.fulfill({ contentType: 'image/png', body: TESELA }).catch(() => {});
    });
    await paginaEnBlanco(page);
    await pararElReloj(page);
    await page.evaluate(async () => {
      const { pedirTesela } = await import('/js/utils.js');
      const fin = {};
      const deQuienLaPide = new AbortController();
      const otra = new AbortController();
      pedirTesela('/__ts4/cancelada.png', { cancelacion: deQuienLaPide.signal }).then(() => { fin.cancelada = 'llegó'; }, (e) => { fin.cancelada = e.name; });
      pedirTesela('/__ts4/control.png').then(() => { fin.control = 'llegó'; }, (e) => { fin.control = e.name; });
      globalThis.__ts4 = { fin, cancelar: () => { deQuienLaPide.abort(); otra.abort(); } };
    });
    try {
      await expect.poll(() => pedidas.cancelada + pedidas.control, { message: 'las dos, pedidas' }).toBe(2);
      expect(await page.evaluate(() => ({ ...globalThis.__ts4.fin })), 'las dos, esperando la respuesta').toEqual({});
      await page.evaluate(() => globalThis.__ts4.cancelar());
      await expect.poll(() => page.evaluate(() => globalThis.__ts4.fin.cancelada), {
        timeout: 5_000, message: 'la cancelada, cortada en el acto (el reloj está parado: un reintento no llegaría nunca)',
      }).toBe('AbortError');
      expect(await page.evaluate(() => globalThis.__ts4.fin.control), 'control: la que no lleva la señal sigue esperando').toBeUndefined();
      expect(pedidas, 'cada una, una sola vez').toEqual({ cancelada: 1, control: 1 });
    } finally {
      soltar();
    }
  });

  test.describe('sin service worker', () => {
  // El padre registra su service worker, y lo que pasa por él no lo ve page.route: el reintento iría a la red de verdad.
  // El worker no toca lo que se pide a otro origen (sw.js), así que bloquearlo no cambia lo que se mide.
  test.use({ serviceWorkers: 'block' });
  test('TS-6. Las miniaturas del selector de mapa: la que falla la primera vez se vuelve a pedir, con otra dirección, y carga', async ({ page, context }) => {
    test.setTimeout(120_000);
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: INICIO.lat, longitude: INICIO.lng });
    await page.addInitScript({ path: path.join(__dirname, 'helpers/maplibre-stub.js') });
    await injectInitSpy(page);
    await stubCDNResources(page);
    const pedidas = new Map();
    const unaVezNo = (route) => {
      const url = new URL(route.request().url());
      pedidas.set(url.pathname, [...(pedidas.get(url.pathname) || []), url.search]);
      if (pedidas.get(url.pathname).length === 1) return route.fulfill({ status: 503, body: 'caído' });
      return route.fulfill({ contentType: 'image/png', body: TESELA });
    };
    await page.route(/\/wmts\/pnoa-ma\?.*tilematrix=13&tilerow=3115&tilecol=4088/, unaVezNo);
    await gotoAndWaitForFase1(page);
    await expect.poll(() => page.evaluate(() => {
      const imgs = [...document.querySelectorAll('#selector-tipo-mapa img')];
      return imgs.length === 3 && imgs.every((img) => img.complete && img.naturalWidth > 0);
    }), { timeout: 30_000, message: 'las tres miniaturas, cargadas' }).toBe(true);
    const vistas = [...pedidas.values()];
    expect(vistas.length, 'control: la miniatura de proveedor (la del satélite), pedida').toBe(1);
    expect(vistas.filter((p) => p.length < 2 || !/_v=/.test(p[1])), 'cada una, otra vez y con otra dirección').toEqual([]);
  });
  });

  test('TS-5. Lo dice el código: cada capa de teselas de la app vuelve a pedir la que falla', () => {
    const raiz = path.join(__dirname, '..', '..');
    const ficheros = [
      ...fs.readdirSync(raiz).filter((f) => f.endsWith('.html')),
      ...fs.readdirSync(path.join(raiz, 'js')).filter((f) => f.endsWith('.js')).map((f) => `js/${f}`),
    ];
    // Lo que sigue a cada aparición, hasta 400 caracteres: ahí está su manejador.
    const tras = (texto, patron) => [...texto.matchAll(patron)].map((m) => texto.slice(m.index, m.index + 400));
    const capas = {};
    const cuantas = (texto, patron) => (texto.match(patron) || []).length;
    for (const f of ficheros) {
      const texto = fs.readFileSync(path.join(raiz, f), 'utf8');
      // Cada llamada, se escriba como se escriba (con espacios, en mayúsculas, con un método detrás como `tileLayer.wms(`),
      // frente a la forma exacta: la que la forma exacta no ve, sale en `sinCasar`. Un tipo de JSDoc o un `!!maplibregl.Map`
      // no son llamadas.
      const llamadas = { leaflet: cuantas(texto, /tilelayer\s*(?:\.\s*\w+\s*)?\(/gi), maplibre: cuantas(texto, /maplibregl\s*\.\s*map\s*\(/gi) };
      if (!llamadas.leaflet && !llamadas.maplibre) continue;
      const exactas = { leaflet: cuantas(texto, /L\.tileLayer\(/g), maplibre: cuantas(texto, /new maplibregl\.Map\(/g) };
      capas[f] = {
        ...exactas,
        sinCasar: llamadas.leaflet - exactas.leaflet + llamadas.maplibre - exactas.maplibre,
        leafletVigiladas: tras(texto, /L\.tileLayer\(/g).filter((t) => /vigilarTeselas\(/.test(t)).length,
        transformRequestAlProtocolo: tras(texto, /transformRequest:/g).filter((t) => t.includes('reintento://')).length,
        protocolo: texto.includes("addProtocol('reintento'"),
      };
    }
    expect(capas, 'las capas de teselas de la app, y cada una con su reintento').toEqual({
      'codigo-padre.html': { leaflet: 0, maplibre: 1, sinCasar: 0, leafletVigiladas: 0, transformRequestAlProtocolo: 1, protocolo: true },
      'mapa-completo.html': { leaflet: 1, maplibre: 0, sinCasar: 0, leafletVigiladas: 1, transformRequestAlProtocolo: 0, protocolo: false },
      'video-intro.html': { leaflet: 1, maplibre: 0, sinCasar: 0, leafletVigiladas: 1, transformRequestAlProtocolo: 0, protocolo: false },
    });
  });
});
