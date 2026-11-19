/**
 * 210 — La bandera y la imagen «En busca del tesoro» de cada idioma salen de un solo sitio
 *
 * POR QUE EXISTE
 *
 * La bandera de cada idioma está en un solo sitio, los doce botones de P2 de la selección: P3 enseña la del botón del
 * idioma elegido. La imagen «En busca del tesoro» de cada idioma no está en ninguna tabla: se llama como la carpeta del
 * idioma en `LANG_ARCHIVO_PARRAFOS` (`en-busca-espanol.png`, `en-busca-ingles.png`…), la misma forma de nombrar un idioma
 * en una ruta que los audios, la carpeta pública y las imágenes por idioma, y la enseñan con esa regla P5 de la selección
 * y el listado de paradas del padre.
 *
 *   IB-1  P2 tiene un botón por idioma, con su código en `data-idioma`, los mismos doce que el catálogo y que
 *         `LANG_ARCHIVO_PARRAFOS`; ninguno escribe el código en su `onclick`.
 *   IB-2  Al elegir el español, P3 enseña la bandera del botón español de P2, y P5 la imagen `en-busca-espanol.png`, cargada.
 *   IB-3  Lo mismo con el ucraniano, el último de los doce: la bandera de su botón y `en-busca-ucraniano.png`.
 *   IB-4  El listado de paradas del padre, en español, enseña `en-busca-espanol.png`, cargada.
 *
 * ROJO ANTES QUE VERDE (medido en chromium): con la selección y el padre de las tablas copiadas caen los cuatro (P2 sin
 * `data-idioma`, y P5 y el listado con `en-busca-español.png`). Con la regla y la imagen española con su nombre anterior,
 * caen IB-2 e IB-4: vigilan que la regla dé un fichero que existe.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

const seleccion = (page) => page.frames().find((f) => f.name() === 'seleccion');
const aLaVista = (f) => f.evaluate(() => [...document.querySelectorAll('.pantalla.visible')].map((p) => p.id));

/** El `src` de una imagen cuando ya ha cargado de verdad (null mientras no). */
const srcCargado = (contexto, selector) => contexto.evaluate((s) => {
  const img = document.querySelector(s);
  return img && img.complete && img.naturalWidth > 0 ? img.getAttribute('src') : null;
}, selector);

/** Elige un idioma como su bandera de P2, espera P3 y confirma: la imagen de P5 se pone al confirmar. */
async function elegirYConfirmar(page, f, idioma) {
  await f.evaluate((i) => globalThis.seleccionarIdioma(i), idioma);
  await expect.poll(() => page.evaluate(() => localStorage.getItem('vv_idioma')), { timeout: 10_000 }).toBe(idioma);
  await expect.poll(() => aLaVista(f), { timeout: 10_000 }).toEqual(['pantalla3']);
  const banderas = await f.evaluate((i) => ({
    p3: document.getElementById('idioma-bandera-confirmacion').getAttribute('src'),
    p2: document.querySelector(`#pantalla2 .bandera-btn[data-idioma="${i}"] img`)?.getAttribute('src') ?? null,
  }), idioma);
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

  test('IB-1. Un botón por idioma en P2, con su código en data-idioma, los doce del catálogo', async ({ page }) => {
    const r = await seleccion(page).evaluate(async () => {
      const { MAPEO_IDIOMAS } = await import('./js/indice-aventuras.js');
      const { LANG_ARCHIVO_PARRAFOS } = await import('./js/data-loader.js');
      const botones = [...document.querySelectorAll('#pantalla2 .bandera-btn')];
      return {
        codigos: botones.map((b) => b.dataset.idioma ?? null),
        conCodigoEnElOnclick: botones.filter((b) => /seleccionarIdioma\(\s*['"]/.test(b.getAttribute('onclick') || '')).length,
        conImagen: botones.filter((b) => b.querySelector('img')?.getAttribute('src')).length,
        catalogo: Object.keys(MAPEO_IDIOMAS).sort(),
        carpetas: Object.keys(LANG_ARCHIVO_PARRAFOS).sort(),
      };
    });
    expect(r.codigos.length, 'doce botones').toBe(12);
    expect([...r.codigos].sort(), 'los códigos de P2 son los del catálogo').toEqual(r.catalogo);
    expect(r.catalogo, 'y los de LANG_ARCHIVO_PARRAFOS').toEqual(r.carpetas);
    expect(r.conImagen, 'cada botón lleva su bandera').toBe(12);
    expect(r.conCodigoEnElOnclick, 'ningún onclick escribe el código').toBe(0);
  });

  test('IB-2. El español: la bandera de su botón en P3 y en-busca-espanol.png en P5', async ({ page }) => {
    const r = await elegirYConfirmar(page, seleccion(page), 'es');
    expect(r.p2, 'P2 tiene el botón español').toBeTruthy();
    expect(r.p3, 'P3 enseña la bandera del botón').toBe(r.p2);
    expect(r.p5).toBe('imagenes/imagenes-aplicación/en-busca-espanol.png');
  });

  test('IB-3. El ucraniano: la bandera de su botón en P3 y en-busca-ucraniano.png en P5', async ({ page }) => {
    const r = await elegirYConfirmar(page, seleccion(page), 'uk');
    expect(r.p2, 'P2 tiene el botón ucraniano').toBeTruthy();
    expect(r.p3, 'P3 enseña la bandera del botón').toBe(r.p2);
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
