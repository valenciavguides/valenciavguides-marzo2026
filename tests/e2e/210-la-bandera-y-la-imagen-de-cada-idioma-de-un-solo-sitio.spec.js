/**
 * 210 — La bandera y la imagen «En busca del tesoro» de cada idioma salen de un solo sitio
 *
 * POR QUE EXISTE
 *
 * La bandera de cada idioma está en un solo sitio, el catálogo de idiomas (`MAPEO_IDIOMAS`, js/indice-aventuras.js): P2 de
 * la selección pinta con él sus doce botones (`montarBanderas`, js/utils.js), P3 enseña la del idioma elegido, y la ventana
 * del botón de idioma del vídeo de introducción, las doce (spec 278). La imagen «En busca del tesoro» de cada idioma no está
 * en ninguna tabla: se llama como la carpeta del idioma en `LANG_ARCHIVO_PARRAFOS` (`en-busca-espanol.png`,
 * `en-busca-ingles.png`…), la misma forma de nombrar un idioma en una ruta que los audios, la carpeta pública y las imágenes
 * por idioma, y la enseñan con esa regla P5 de la selección y el listado de paradas del padre.
 *
 *   IB-1  P2 pinta un botón por idioma del catálogo, en su orden, con su código en `data-idioma`, su nombre como etiqueta y
 *         su bandera, y sin `onclick`; los códigos son los de `LANG_ARCHIVO_PARRAFOS`. Pulsar uno elige su idioma: P3 con su
 *         bandera.
 *   IB-2  Al elegir el español, P3 enseña su bandera del catálogo, y P5 la imagen `en-busca-espanol.png`, cargada.
 *   IB-3  Lo mismo con el ucraniano, el último de los doce: su bandera del catálogo y `en-busca-ucraniano.png`.
 *   IB-4  El listado de paradas del padre, en español, enseña `en-busca-espanol.png`, cargada.
 *   IB-5  Ninguna página, ningún módulo de js/ y ninguna hoja de css/ nombra un fichero de bandera: solo el catálogo.
 *
 * ROJO ANTES QUE VERDE (medido en chromium): con las banderas escritas en P2 y en la ventana del vídeo, y P3 leyendo la suya
 * del botón de P2, caen IB-1, IB-2 e IB-3 (el catálogo no trae banderas) e IB-5 (las nombran la selección y el vídeo); y en
 * el spec 278, VP-2 y VP-3.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const RAIZ = path.join(__dirname, '..', '..');
const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

const seleccion = (page) => page.frames().find((f) => f.name() === 'seleccion');
const aLaVista = (f) => f.evaluate(() => [...document.querySelectorAll('.pantalla.visible')].map((p) => p.id));

/** El `src` de una imagen cuando ya ha cargado de verdad (null mientras no). */
const srcCargado = (contexto, selector) => contexto.evaluate((s) => {
  const img = document.querySelector(s);
  return img && img.complete && img.naturalWidth > 0 ? img.getAttribute('src') : null;
}, selector);

/** La bandera de P3 cuando sale P3, y la del idioma en el catálogo. */
async function banderaDeP3(page, f, idioma) {
  await expect.poll(() => page.evaluate(() => localStorage.getItem('vv_idioma')), { timeout: 10_000 }).toBe(idioma);
  await expect.poll(() => aLaVista(f), { timeout: 10_000 }).toEqual(['pantalla3']);
  return f.evaluate(async (i) => ({
    p3: document.getElementById('idioma-bandera-confirmacion').getAttribute('src'),
    catalogo: (await import('./js/indice-aventuras.js')).MAPEO_IDIOMAS[i]?.bandera ?? null,
  }), idioma);
}

/** Elige un idioma como su bandera de P2, espera P3 y confirma: la imagen de P5 se pone al confirmar. */
async function elegirYConfirmar(page, f, idioma) {
  await f.evaluate((i) => globalThis.seleccionarIdioma(i), idioma);
  const banderas = await banderaDeP3(page, f, idioma);
  await f.evaluate(() => globalThis.confirmarIdioma());
  await expect.poll(() => srcCargado(f, '#en-busca-imagen'), { timeout: 10_000 }).not.toBeNull();
  return { ...banderas, p5: await srcCargado(f, '#en-busca-imagen') };
}

test.describe('IB — la bandera y la imagen de cada idioma, de un solo sitio', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
    await page.waitForFunction(
      () => document.getElementById('seleccion')?.contentWindow?.mensajeria?.tieneControlador?.('SISTEMA.PADRE_CONFIRMA_HIJO_LISTO') === true,
      null, { timeout: 20_000 },
    );
  });

  test('IB-1. P2 pinta un botón por idioma del catálogo, en su orden, y pulsarlo elige su idioma', async ({ page }) => {
    const f = seleccion(page);
    await f.evaluate(() => { void globalThis.mostrar(2); });
    await expect.poll(() => aLaVista(f), { timeout: 10_000 }).toEqual(['pantalla2']);
    await expect.poll(() => f.evaluate(() => document.querySelectorAll('#pantalla2 .bandera-btn img').length), { timeout: 10_000 }).toBe(12);
    const r = await f.evaluate(async () => {
      const { MAPEO_IDIOMAS } = await import('./js/indice-aventuras.js');
      const { LANG_ARCHIVO_PARRAFOS } = await import('./js/data-loader.js');
      return {
        botones: [...document.querySelectorAll('#pantalla2 .bandera-btn')].map((b) => ({
          idioma: b.dataset.idioma ?? null,
          nombre: b.getAttribute('aria-label'),
          bandera: b.querySelector('img')?.getAttribute('src') ?? null,
          onclick: b.hasAttribute('onclick'),
        })),
        catalogo: Object.entries(MAPEO_IDIOMAS).map(([idioma, { nombre, bandera }]) => ({ idioma, nombre, bandera: bandera ?? null, onclick: false })),
        carpetas: Object.keys(LANG_ARCHIVO_PARRAFOS).sort(),
      };
    });
    expect(r.catalogo.filter((i) => !i.bandera).map((i) => i.idioma), 'idiomas del catálogo sin bandera').toEqual([]);
    expect(r.botones, 'los botones de P2: los idiomas del catálogo, en su orden, con su nombre y su bandera, sin onclick').toEqual(r.catalogo);
    expect(r.catalogo.map((i) => i.idioma).sort(), 'los del catálogo son los de LANG_ARCHIVO_PARRAFOS').toEqual(r.carpetas);
    // Pulsar una bandera elige su idioma.
    await f.click('#pantalla2 .bandera-btn[data-idioma="fr"]');
    const fr = await banderaDeP3(page, f, 'fr');
    expect(fr.p3, 'P3 enseña la bandera francesa del catálogo').toBe(fr.catalogo);
  });

  test('IB-2. El español: su bandera del catálogo en P3 y en-busca-espanol.png en P5', async ({ page }) => {
    const r = await elegirYConfirmar(page, seleccion(page), 'es');
    expect(r.catalogo, 'el catálogo trae la bandera española').toBeTruthy();
    expect(r.p3, 'P3 enseña la bandera del catálogo').toBe(r.catalogo);
    expect(r.p5).toBe('imagenes/imagenes-aplicación/en-busca-espanol.png');
  });

  test('IB-3. El ucraniano: su bandera del catálogo en P3 y en-busca-ucraniano.png en P5', async ({ page }) => {
    const r = await elegirYConfirmar(page, seleccion(page), 'uk');
    expect(r.catalogo, 'el catálogo trae la bandera ucraniana').toBeTruthy();
    expect(r.p3, 'P3 enseña la bandera del catálogo').toBe(r.catalogo);
    expect(r.p5).toBe('imagenes/imagenes-aplicación/en-busca-ucraniano.png');
  });

  test('IB-4. El listado de paradas del padre, en español, enseña en-busca-espanol.png', async ({ page }) => {
    const ok = await page.evaluate(() => {
      globalThis.aventuraSeleccionada = 'Aventura1';
      globalThis.idiomaSeleccionado = 'es';
      return globalThis.__cargarDatosAventuraDiferidos();
    });
    expect(ok, 'la fase 2 de Aventura1 en español').toBe(true);
    await page.evaluate(() => globalThis.mensajeria.despacharLocal({ tipo: globalThis.TIPOS_MENSAJE.PARADAS.LISTADO_TOGGLE, datos: {} }));
    await expect.poll(() => srcCargado(page, '#ventana-listado-paradas-padre .listado-paradas-en-busca'), { timeout: 10_000 })
      .toBe('imagenes/imagenes-aplicación/en-busca-espanol.png');
  });
});

test('IB-5. Ninguna página, módulo de js/ ni hoja de css/ nombra un fichero de bandera: solo el catálogo', () => {
  const enCarpeta = (carpeta, extension) => fs.readdirSync(path.join(RAIZ, carpeta), { withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith(extension)).map((e) => (carpeta === '.' ? e.name : `${carpeta}/${e.name}`));
  const ficheros = [...enCarpeta('.', '.html'), ...enCarpeta('js', '.js'), ...enCarpeta('css', '.css')]
    .filter((f) => f !== 'js/indice-aventuras.js');
  expect(ficheros.length, 'páginas, módulos y hojas leídos').toBeGreaterThan(30);
  const conBandera = ficheros.filter((f) => /bandera_[^'"`\s]*\.png/i.test(fs.readFileSync(path.join(RAIZ, f), 'utf8')));
  expect(conBandera, 'ficheros que nombran una bandera fuera del catálogo').toEqual([]);
});
