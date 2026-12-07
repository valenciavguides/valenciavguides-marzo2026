/**
 * 273 — Cada página dice su idioma (`lang`), y con él la fuente de chino o japonés que va primero
 *
 * POR QUE EXISTE
 *
 * Todas las páginas decían `lang="es"`, en cualquier idioma (salvo el asistente). Los caracteres chinos y japoneses
 * comparten código y no dibujo: el navegador elige la variante por el idioma de la página, y css/textos.css pone primero la
 * fuente del idioma (`:root:lang(zh)` cambia --vv-fuentes-cjk). Toda la PWA sabe el idioma (decisión del usuario), de una
 * sola forma por clase de documento:
 *
 *   LG-1  El padre: el de su interfaz (idiomaDeLaInterfaz) al cargar, y el elegido en cada escritura de
 *         `globalThis.idiomaSeleccionado`; en chino, Noto Sans SC primero; en japonés, Noto Sans JP.
 *   LG-2  La selección: antes de elegir, el de la interfaz del padre (se lo da el apretón de manos); el elegido, en la
 *         pantalla siguiente.
 *   LG-3  Los hijos que carga el padre (hijo1 a hijo6): el del padre, que viaja en el apretón de manos (PADRE_DATOS, de
 *         contestarHijoPreparado) y que el bus de cada hijo pone en su documento.
 *         Firefox no calcula los estilos de un documento cuyo iframe está oculto (hijo4, hijo5 y hijo6 hasta que se
 *         usan): cada marco oculto se enseña un momento para medirlo, como lo enseña la aplicación al usarlo.
 *   LG-4  El puzzle y el mapa completo: el de quien los contiene, por el mismo apretón de manos.
 *   LG-5  Lo que se abre fuera del bus, por su `?lang=` (js/idioma-por-direccion.js): el vídeo de introducción y las cuatro
 *         páginas de hijo1, que hijo1 abre con el suyo; sin `?lang=`, la página se queda con el suyo.
 *
 * ROJO ANTES QUE VERDE: con todas las páginas en `lang="es"` caen los cinco (LG-4 y la parte de hijo6 de LG-3, que ya
 * ponía su idioma, por la fuente: sin la hoja común no hay ninguna de chino ni de japonés).
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { abrirHijoEnMarco, enviarAlHijo, injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const HIJOS = ['hijo1-opciones', 'hijo2', 'hijo3', 'hijo4', 'hijo5', 'hijo6-chat'];

/** El `lang` de un documento y la primera fuente de chino o japonés que le toca. */
const idiomaDe = (f) => f.evaluate(() => ({
  lang: document.documentElement.lang,
  cjk: getComputedStyle(document.documentElement).getPropertyValue('--vv-fuentes-cjk').split(',')[0].trim().replace(/["']/g, ''),
}));

/**
 * El idioma de un hijo del padre, medido con su marco a la vista: Firefox no calcula los estilos de un documento cuyo
 * iframe está oculto, y la fuente saldría vacía. Si lo está, se enseña un momento y se deja como estaba.
 */
async function idiomaDeHijo(page, nombre) {
  const antes = await page.evaluate((n) => {
    const el = document.querySelector(`iframe[name="${n}"]`);
    if (!el) return null;
    const estilo = el.getAttribute('style');
    el.style.setProperty('display', 'block', 'important');
    el.style.setProperty('visibility', 'visible', 'important');
    el.getBoundingClientRect(); // el marco, ya en la maqueta del padre: su documento tiene estilos
    return { estilo };
  }, nombre);
  if (!antes) return null;
  try {
    const marco = page.frames().find((f) => f.name() === nombre);
    return marco ? await idiomaDe(marco) : null;
  } finally {
    await page.evaluate(({ n, estilo }) => {
      const el = document.querySelector(`iframe[name="${n}"]`);
      if (estilo === null) el?.removeAttribute('style');
      else el?.setAttribute('style', estilo);
    }, { n: nombre, estilo: antes.estilo });
  }
}

async function arrancarPadre(page) {
  await page.addInitScript({ path: MAPLIBRE_STUB });
  await injectInitSpy(page);
  await stubCDNResources(page);
  await gotoAndWaitForFase1(page);
}

test.describe('LG — Cada página dice su idioma', () => {
  test('LG-1. El padre: el de su interfaz al cargar, y el elegido en cada escritura', async ({ page }) => {
    await arrancarPadre(page);
    const inicial = await page.evaluate(() => ({ lang: document.documentElement.lang, interfaz: globalThis.idiomaDeLaInterfaz() }));
    expect(inicial.lang, 'al cargar, el idioma de la interfaz').toBe(inicial.interfaz);
    await page.evaluate(() => { globalThis.idiomaSeleccionado = 'zh'; });
    expect(await idiomaDe(page), 'en chino, Noto Sans SC primero').toEqual({ lang: 'zh', cjk: 'VV Noto Sans SC' });
    await page.evaluate(() => { globalThis.idiomaSeleccionado = 'ja'; });
    expect(await idiomaDe(page), 'en japonés, Noto Sans JP primero').toEqual({ lang: 'ja', cjk: 'VV Noto Sans JP' });
    expect(await page.evaluate(() => globalThis.idiomaSeleccionado), 'el idioma elegido se sigue leyendo').toBe('ja');
  });

  test('LG-2. La selección: el de la interfaz del padre antes de elegir; el elegido, en la pantalla siguiente', async ({ page }) => {
    await arrancarPadre(page);
    const sel = page.frame({ name: 'seleccion' });
    expect(sel == null, 'el marco de la selección').toBe(false);
    await sel.waitForFunction(() => typeof globalThis.seleccionarIdioma === 'function');
    const interfaz = await page.evaluate(() => globalThis.idiomaDeLaInterfaz());
    expect((await idiomaDe(sel)).lang, 'antes de elegir, el de la interfaz del padre').toBe(interfaz);
    await sel.evaluate(() => { void globalThis.seleccionarIdioma('zh'); });
    await expect.poll(() => idiomaDe(sel), { timeout: 15_000 }).toEqual({ lang: 'zh', cjk: 'VV Noto Sans SC' });
  });

  test('LG-3. Los hijos que carga el padre: el del padre, por el apretón de manos', async ({ page }) => {
    test.setTimeout(120_000);
    await arrancarPadre(page);
    await page.evaluate(async () => {
      globalThis.aventuraSeleccionada = 'Aventura1';
      globalThis.idiomaSeleccionado = 'ja';
      await globalThis.__cargarDatosAventuraDiferidos();
    });
    await cargarHijosDelPadre(page, { casa: true, idioma: 'ja' });
    const idiomas = {};
    for (const nombre of HIJOS) {
      idiomas[nombre] = await idiomaDeHijo(page, nombre);
    }
    expect(idiomas, 'cada hijo, en japonés y con Noto Sans JP primero').toEqual(Object.fromEntries(HIJOS.map((h) => [h, { lang: 'ja', cjk: 'VV Noto Sans JP' }])));
  });

  for (const fichero of ['puzzle.html', 'mapa-completo.html']) {
    test(`LG-4. ${fichero}: el de quien lo contiene, por el apretón de manos`, async ({ page }) => {
      const hijo = await abrirHijoEnMarco(page, fichero);
      await enviarAlHijo(page, { tipo: 'SISTEMA.PADRE_DATOS', origen: 'padre', destino: fichero.replace('.html', ''), datos: { idioma: 'zh' } });
      await expect.poll(() => idiomaDe(hijo), { timeout: 10_000 }).toEqual({ lang: 'zh', cjk: 'VV Noto Sans SC' });
    });
  }

  test('LG-5. Lo que se abre fuera del bus, por su ?lang=: el vídeo y las páginas de hijo1, que hijo1 abre con el suyo', async ({ page }) => {
    await page.goto('/video-intro.html?lang=zh');
    expect(await idiomaDe(page), 'el vídeo de introducción').toEqual({ lang: 'zh', cjk: 'VV Noto Sans SC' });
    for (const pagina of ['gastronomia.html', 'consejos-valencia.html', 'videos-valencia-historica.html', 'paginas-oficiales-valencia.html']) {
      await page.goto(`/${pagina}?lang=ja`);
      expect(await idiomaDe(page), `${pagina}?lang=ja`).toEqual({ lang: 'ja', cjk: 'VV Noto Sans JP' });
    }
    await page.goto('/gastronomia.html');
    expect((await idiomaDe(page)).lang, 'sin ?lang=, el suyo').toBe('es');
    // hijo1 las abre con el idioma que le dio el padre.
    const hijo1 = await abrirHijoEnMarco(page, 'extrainfo-hijo1.html');
    await enviarAlHijo(page, { tipo: 'SISTEMA.PADRE_DATOS', origen: 'padre', destino: 'hijo1-opciones', datos: { idioma: 'ja' } });
    await expect.poll(() => hijo1.evaluate(() => document.documentElement.lang), { timeout: 10_000 }).toBe('ja');
    const abiertas = await hijo1.evaluate(() => {
      const urls = [];
      globalThis.open = (url) => { urls.push(url); return null; };
      for (const id of ['icono-gastronomia', 'icono-informacion', 'icono-historia', 'icono-paginas-oficiales']) document.getElementById(id).click();
      return new Promise((resolve) => setTimeout(() => resolve(urls), 500));
    });
    expect(abiertas.sort(), 'hijo1 abre cada página con su ?lang=').toEqual(['consejos-valencia.html?lang=ja', 'gastronomia.html?lang=ja', 'paginas-oficiales-valencia.html?lang=ja', 'videos-valencia-historica.html?lang=ja']);
  });
});
