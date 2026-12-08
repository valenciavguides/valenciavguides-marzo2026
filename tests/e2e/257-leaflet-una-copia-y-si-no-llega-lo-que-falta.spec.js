/**
 * 257 — Leaflet: una sola copia, en js/vendor/, guardada por el service worker; y si no llega, lo que falta
 *
 * POR QUE EXISTE
 *
 * El mapa completo cargaba Leaflet de cdnjs y el vídeo de introducción de unpkg: dos copias de dos sitios, y el service
 * worker no guarda nada de otro origen, así que sin red los dos mapas se quedaban sin él. Y si no llegaba, el mapa completo
 * se paraba antes de decir «preparado», y el padre lo recargaba una y otra vez, sin aviso. Leaflet es js/vendor/leaflet.js
 * (la copia oficial de npm 1.9.4), está en lo que precarga el worker, y cada mapa lo pide como lo que pide el usuario
 * (conseguir, js/mensajeria.js, con cargarScriptConReintentos, js/utils.js): con el aviso de lo que falta y su 🌐🔄. Con él
 * van MapLibre y el complemento oficial que pinta con MapLibre el fondo de un mapa de Leaflet (js/vendor/leaflet-maplibre-gl.js,
 * de @maplibre/maplibre-gl-leaflet 0.1.4, con su licencia ISC al lado): los tres se piden juntos, en ese orden
 * (cargarLeafletConMapLibre, js/estilos-mapa.js).
 *
 *   LF-1  En el código: ninguna página pide código ni estilos a otro origen; los dos mapas piden las tres librerías con
 *         cargarLeafletConMapLibre, que las pide con cargarScriptConReintentos de js/vendor/, y enlazan js/vendor/leaflet.css
 *         y js/vendor/maplibre-gl.css; los ficheros están en el APP_SHELL de sw.js; Leaflet y el complemento son la copia
 *         oficial (sus huellas sha512, las de los paquetes de npm), y la licencia del complemento va a su lado.
 *   LF-2  El mapa completo sin Leaflet: sale el aviso del padre, el frame está vigilado y listo y no se recarga, y no hay
 *         mapa; el 🌐🔄 lo trae, el mapa se monta y pinta la ruta, y el aviso se quita.
 *   LF-3  El vídeo de introducción sin Leaflet: no empieza (ni bocadillo ni caballero), con el aviso; el 🌐🔄 lo trae y el
 *         vídeo empieza con su primer bocadillo.
 *
 * La red cortada la pone page.route, así que el service worker va bloqueado: una petición que hace él no la ve page.route.
 *
 * ROJO ANTES QUE VERDE: con los mapas anteriores (Leaflet de cdnjs y de unpkg) caen los tres: LF-1 por los dos CDN; LF-2,
 * sin aviso y sin «preparado» (el mapa se para en su primer L.map); LF-3, sin aviso.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');
const { INICIO_AVENTURA1 } = require('./helpers/aventura');
const { capturarMapaLeaflet, lineasDelFondo } = require('./helpers/mapa-leaflet');

const RAIZ = path.join(__dirname, '..', '..');
const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
// Las del paquete leaflet@1.9.4 de npm (dist/), las mismas que publicaba cdnjs como SRI; y la de leaflet-maplibre-gl.js del
// paquete @maplibre/maplibre-gl-leaflet@0.1.4 de npm.
const HUELLAS = {
  'js/vendor/leaflet.js': 'sha512-BwHfrr4c9kmRkLw6iXFdzcdWV/PGkVgiIyIWLLlTSXzWQzxuSg4DiQUCpauz/EWjgk5TYQqX/kvn9pG1NpYfqg==',
  'js/vendor/leaflet.css': 'sha512-Zcn6bjR/8RZbLEpLIeOwNtzREBAJnUKESxces60Mpoj+2okopSAcSUIUOseddDm0cxnGQzxIR7vJgsLZbdLE3w==',
  'js/vendor/leaflet-maplibre-gl.js': 'sha512-YPKqmSND1Yli/sZJnJGnkkG+vt/ZPbxt7iLLHlf/47hyiFZXtH8kP6T9gwUNGSSleb+dwgc6FNb0tQUEyxo7rg==',
};
// Las tres librerías de los mapas de Leaflet, en el orden en que se piden (cargarLeafletConMapLibre), con su global.
const LIBRERIAS = [['js/vendor/leaflet.js', 'L'], ['js/vendor/maplibre-gl-csp.js', 'maplibregl'], ['js/vendor/leaflet-maplibre-gl.js', 'MaplibreGLLeaflet']];

const leer = (rel) => fs.readFileSync(path.join(RAIZ, rel), 'utf8');
const cuantas = (texto, trozo) => texto.split(trozo).length - 1;

const aviso = (page) => page.evaluate(() => document.getElementById('internet-overlay')?.classList.contains('show') === true);
const marcoPorDireccion = (page, trozo) => page.frames().find((f) => f.url().includes(trozo));

/** Corta lo que case con `patron` hasta abrir(). */
async function cortar(page, patron) {
  const estado = { red: 'cortada' };
  await page.route(patron, (route) => (estado.red === 'cortada' ? route.abort('failed') : route.continue()));
  return { abrir() { estado.red = 'buena'; } };
}

async function arrancarPadre(page, context) {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation(INICIO_AVENTURA1);
  await page.addInitScript({ path: MAPLIBRE_STUB });
  await injectInitSpy(page);
  await stubCDNResources(page);
  await gotoAndWaitForFase1(page);
}

/** El iframe `id` del padre: ¿vigilado y listo? (la lista de listos del supervisor). */
const vigiladoYListo = (page, id) => page.evaluate(async (hijo) => {
  const registro = globalThis.mensajeria.getIframesRegistrados().get(hijo);
  const { faltan } = await globalThis.mensajeria.esperarHijosListos(0);
  return registro?.supervisado === true && !faltan.some((f) => f.id === hijo);
}, id);

test.describe('LF — Leaflet, una sola copia', () => {
  test('LF-1. En el código: nada de otro origen; los dos mapas, de js/vendor/; en el APP_SHELL; la copia oficial', () => {
    const paginas = fs.readdirSync(RAIZ).filter((f) => f.endsWith('.html'));
    const externos = [];
    let locales = 0;
    for (const f of paginas) {
      const texto = leer(f);
      for (const m of texto.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/gi)) (/^(https?:)?\/\//i.test(m[1]) ? externos.push(`${f}: ${m[1]}`) : locales++);
      for (const m of texto.matchAll(/<link\b[^>]*\bhref=["']([^"']+)["'][^>]*>/gi)) {
        if (/^(https?:)?\/\//i.test(m[1]) && /rel=["'](stylesheet|preload|modulepreload)["']/i.test(m[0])) externos.push(`${f}: ${m[1]}`);
      }
    }
    expect(locales, 'control: el lector ve los <script src> de las páginas').toBeGreaterThan(5);
    expect(externos, 'ninguna página pide código ni estilos a otro origen').toEqual([]);

    for (const pagina of ['mapa-completo.html', 'video-intro.html']) {
      const texto = leer(pagina);
      expect({
        conseguir: cuantas(texto, "bus.conseguir('leaflet', cargarLeafletConMapLibre, "),
        estilosLeaflet: cuantas(texto, 'href="js/vendor/leaflet.css"'),
        estilosMapLibre: cuantas(texto, 'href="js/vendor/maplibre-gl.css"'),
      }, `${pagina}: las librerías del mapa, pedidas como lo que pide el usuario, y sus estilos`).toEqual({ conseguir: 1, estilosLeaflet: 1, estilosMapLibre: 1 });
    }
    // Las tres, de js/vendor/, una detrás de otra, en cargarLeafletConMapLibre (js/estilos-mapa.js).
    const estilos = leer('js/estilos-mapa.js');
    const cargador = estilos.slice(estilos.indexOf('export async function cargarLeafletConMapLibre()'));
    const posiciones = LIBRERIAS.map(([f, global]) => cargador.indexOf(`cargarScriptConReintentos('${f}', { global: '${global}' })`));
    expect(posiciones.every((p) => p >= 0), 'cargarLeafletConMapLibre pide las tres de js/vendor/').toBe(true);
    expect([...posiciones].sort((a, b) => a - b), 'en ese orden: Leaflet, MapLibre y el complemento').toEqual(posiciones);

    const sw = leer('sw.js');
    const shell = sw.slice(sw.indexOf('const APP_SHELL = ['), sw.indexOf('];', sw.indexOf('const APP_SHELL = [')));
    const enLaCopia = ['/js/vendor/leaflet.js', '/js/vendor/leaflet.css', '/js/vendor/maplibre-gl-csp.js', '/js/vendor/maplibre-gl-csp-worker.js', '/js/vendor/maplibre-gl.css', '/js/vendor/leaflet-maplibre-gl.js'];
    expect(enLaCopia.filter((f) => !shell.includes(`'${f}'`)), 'todas, en el APP_SHELL').toEqual([]);
    expect(fs.existsSync(path.join(RAIZ, 'js/vendor/leaflet-maplibre-gl.LICENSE.txt')), 'la licencia del complemento, a su lado').toBe(true);

    for (const [rel, huella] of Object.entries(HUELLAS)) {
      const real = 'sha512-' + crypto.createHash('sha512').update(fs.readFileSync(path.join(RAIZ, rel))).digest('base64');
      expect(real, `${rel}: la copia oficial`).toBe(huella);
    }
  });
});

test.describe('LF — Leaflet que no llega', () => {
  test.use({ serviceWorkers: 'block' });

  test('LF-2. El mapa completo sin Leaflet: el aviso, sano y sin recargarse; el 🌐🔄 lo trae y el mapa pinta la ruta', async ({ page, context }) => {
    test.setTimeout(150_000);
    const corte = await cortar(page, '**/js/vendor/leaflet.js*');
    await arrancarPadre(page, context);
    await page.evaluate(async () => {
      globalThis.aventuraSeleccionada = 'Aventura1';
      globalThis.idiomaSeleccionado = 'es';
      await globalThis.__cargarDatosAventuraDiferidos();
      await globalThis.mensajeria.despacharLocal({ tipo: globalThis.TIPOS_MENSAJE.NAVEGACION.MOSTRAR_MAPA_COMPLETO, datos: {} });
    });
    await expect.poll(() => aviso(page), { timeout: 15_000, message: 'con el primer intento fallido, el aviso del padre' }).toBe(true);
    await expect.poll(() => vigiladoYListo(page, 'mapa-completo'), { timeout: 30_000, message: 'sin Leaflet, el frame está sano: vigilado y listo' }).toBe(true);
    const mapa = () => marcoPorDireccion(page, 'mapa-completo.html');
    await mapa().evaluate(() => { globalThis.__sinRecargar = true; });
    await expect.poll(() => mapa().evaluate(() => globalThis.mensajeria.estadoDe('leaflet')), { timeout: 40_000, message: 'se rinde' }).toBe('falta');
    expect(await mapa().evaluate(() => ({
      sinRecargar: globalThis.__sinRecargar === true,
      mapa: document.querySelector('#map.leaflet-container') !== null,
    })), 'rendido: el mismo frame, sin recargarse, y sin mapa').toEqual({ sinRecargar: true, mapa: false });

    corte.abrir();
    await page.locator('#internet-action').click();
    // La ruta va dentro del fondo de MapLibre del mapa, debajo de sus nombres de calle (helpers/mapa-leaflet.js).
    await capturarMapaLeaflet(mapa());
    await expect.poll(async () => (await lineasDelFondo(mapa()))?.lineas.length ?? 0, {
      timeout: 20_000, message: 'el 🌐🔄 lo trae: el mapa se monta y pinta la ruta',
    }).toBeGreaterThan(0);
    await expect.poll(() => aviso(page), { timeout: 10_000, message: 'y el aviso se quita' }).toBe(false);
  });

  test('LF-3. El vídeo sin Leaflet: no empieza, con el aviso; el 🌐🔄 lo trae y empieza con su bocadillo', async ({ page, context }) => {
    test.setTimeout(150_000);
    const corte = await cortar(page, '**/js/vendor/leaflet.js*');
    await arrancarPadre(page, context);
    await page.waitForFunction(() => document.getElementById('seleccion')?.contentWindow?.mensajeria?.tieneControlador?.('SISTEMA.PADRE_CONFIRMA_HIJO_LISTO') === true, null, { timeout: 30_000 });
    await page.frames().find((f) => f.name() === 'seleccion').evaluate(() => { idiomaSeleccionado = 'es'; void mostrar(4); });
    await expect.poll(() => Boolean(marcoPorDireccion(page, 'video-intro.html')), { timeout: 10_000, message: 'el vídeo, en P4' }).toBe(true);
    const vi = () => marcoPorDireccion(page, 'video-intro.html');
    const empezado = () => vi().evaluate(() => ({
      bocadillo: document.getElementById('jaime-band')?.classList.contains('on') === true,
      caballero: document.getElementById('knight')?.classList.contains('show') === true,
    }));
    await expect.poll(() => aviso(page), { timeout: 15_000, message: 'con el primer intento fallido, el aviso del padre' }).toBe(true);
    await expect.poll(() => vi().evaluate(() => globalThis.mensajeria?.estadoDe?.('leaflet') ?? null), { timeout: 40_000, message: 'se rinde' }).toBe('falta');
    expect(await empezado(), 'sin Leaflet, el vídeo no empieza').toEqual({ bocadillo: false, caballero: false });

    corte.abrir();
    await page.locator('#internet-action').click();
    await expect.poll(() => empezado().then((e) => e.bocadillo), { timeout: 20_000, message: 'el 🌐🔄 lo trae: el vídeo empieza con su primer bocadillo' }).toBe(true);
    await expect.poll(() => aviso(page), { timeout: 10_000, message: 'y el aviso se quita' }).toBe(false);
  });
});
