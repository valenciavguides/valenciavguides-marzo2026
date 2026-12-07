/**
 * 174 — Las pantallas del dispositivo: la brújula y los ajustes, tras confirmar el idioma y al continuar una aventura
 *
 * POR QUE EXISTE
 *
 * Tras el «Sí» de P3 (la confirmación del idioma, antes del vídeo de introducción) y al continuar una aventura guardada, el
 * padre enseña dos pantallas seguidas (mostrarAvisosDelDispositivo): «Calibración de la brújula» y «Ajustes de su
 * dispositivo» (giro automático y ahorro de batería y, en un segundo párrafo, no borrar los datos de navegación ni usar la
 * navegación privada durante la aventura). La ventana flotante común, como la de la imagen, encima de la
 * selección; el botón del mundo verde pasa de la primera a la segunda, y en la segunda la cierra. Textos del usuario, de
 * usted, con el logo en línea, en los 12 idiomas (TRADUCCIONES_AVISOS_DISPOSITIVO), en el idioma elegido. El «Sí» llega al
 * padre en SELECCION.IDIOMA_CONFIRMADO, y el cierre vuelve a la selección en SELECCION.AVISOS_DISPOSITIVO_CERRADOS, que la
 * lleva al vídeo; mientras, los dos botones de P3 se esconden (decisión del usuario).
 *
 * «Se ve» es su estilo calculado y, además, que lo que hay en el centro de su caja sea ella (EJE 29): una ventana tapada por
 * otra capa no se ve aunque su estilo diga que sí.
 *
 *   AD-1  La primera pantalla, con su título, su texto y el logo; el botón, pulsado de verdad, pasa a la segunda, con sus
 *         dos párrafos del mismo tamaño y color; y otra vez, la cierra.
 *   AD-2  Los 12 idiomas tienen los seis textos, con el logo una vez en cada texto que lo lleva y ninguna marca en la frase
 *         de los datos de navegación; los del español, los del usuario.
 *   AD-3  Tras el «Sí» de P3 (pulsado de verdad), en el idioma elegido: los botones de P3 se esconden y el vídeo espera; al
 *         cerrarlas, el vídeo.
 *   AD-4  No tapan lo que se abre después ni se ven durante la carga o un diálogo: z-index por debajo de los retos, la
 *         imagen, el vídeo, el mapa completo, el chat y las pantallas del GPS, y por encima de la selección; con
 *         body.loading, ocultas.
 *   AD-5  La función que pone el logo en línea (renderTextoConImagenes, js/utils.js) es la de la ayuda de hijo6: sus
 *         respuestas siguen con sus imágenes en línea y sin ninguna marca {{IMG:…}} a la vista.
 *   AD-6  Al empezar la aventura (P17) no salen; al continuarla tras recargar, sí, en el idioma guardado.
 *
 * ROJO ANTES QUE VERDE: con las pantallas al activar la aventura, caen AD-3 (tras el «Sí» se iba directo al vídeo) y AD-6
 * (salían al empezar); sin la frase de los datos de navegación, AD-1 (la segunda pantalla, con un párrafo) y AD-2 (falta
 * `ajustesNavegacion` en los 12 idiomas).
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const INICIO = { latitude: 39.47876, longitude: -0.37626 };
const IDIOMAS = ['es', 'en', 'fr', 'it', 'nl', 'ja', 'de', 'zh', 'pl', 'pt', 'ru', 'uk'];
const LOGO = '{{IMG:logo_alargado_3}}';
const ES = {
  brujulaTitulo: 'Calibración de la brújula',
  brujulaTexto: `${LOGO} le recomienda mover el dispositivo varias veces en el aire, dibujando un ocho, para calibrar correctamente su brújula y mejorar la precisión de la orientación.`,
  ajustesTitulo: 'Ajustes de su dispositivo',
  ajustesTexto: `${LOGO} recomienda desactivar el giro automático de pantalla y el modo de ahorro de batería para mantener la visualización en formato vertical y garantizar la máxima precisión posible de la señal GPS.`,
  ajustesNavegacion: 'Le recomendamos no borrar los datos de navegación ni usar la navegación privada durante el transcurso de su aventura.',
};

const seleccion = (page) => page.frames().find((f) => f.name() === 'seleccion');

/**
 * Lo que enseña la ventana: cuál de las dos, el título, sus párrafos (con el logo por su texto alternativo), el logo, si se
 * ve, y el tamaño y el color de la letra de sus párrafos, sin repetir (uno solo si todos miden y se pintan igual).
 */
const ventana = (page) => page.evaluate(() => {
  const p = document.getElementById('avisos-dispositivo');
  if (!p) return null;
  const parrafos = [...p.querySelectorAll('p')];
  const logo = p.querySelector('p img');
  const cs = getComputedStyle(p);
  const r = p.getBoundingClientRect();
  const enElCentro = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return {
    pantalla: p.dataset.pantalla,
    titulo: p.querySelector('h2').textContent,
    textos: parrafos.map((parrafo) => [...parrafo.childNodes].map((n) => (n.nodeType === 3 ? n.textContent : `[${n.alt}]`)).join('')),
    logo: logo ? { src: decodeURIComponent(logo.getAttribute('src')), clase: logo.className } : null,
    seVe: cs.visibility === 'visible' && Number(cs.opacity) > 0 && cs.display !== 'none' && !!enElCentro && p.contains(enElCentro),
    letra: [...new Set(parrafos.map((parrafo) => `${getComputedStyle(parrafo).fontSize} ${getComputedStyle(parrafo).color}`))].length,
  };
});

/** Los textos de la ventana en un idioma, de su tabla. */
const textosDe = (page, idioma) => page.evaluate(async (i) => (await import('/js/traducciones-ui.js')).TRADUCCIONES_AVISOS_DISPOSITIVO[i], idioma);

async function prepararPagina(page, context) {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation(INICIO);
  await page.addInitScript({ path: MAPLIBRE_STUB });
  await injectInitSpy(page);
  await stubCDNResources(page);
}

/** El padre arrancado y a la vista: sin body.loading y con la pantalla de carga desvanecida. */
async function padreALaVista(page) {
  await page.waitForFunction(() => globalThis.sistemaInicializado === true, null, { timeout: 45_000 });
  await page.waitForFunction(() => !document.body.classList.contains('loading'), null, { timeout: 60_000 });
  await page.waitForFunction(() => getComputedStyle(document.getElementById('loading-overlay')).display === 'none', null, { timeout: 30_000 });
}

const seleccionLista = (page) => page.waitForFunction(
  () => document.getElementById('seleccion')?.contentWindow?.mensajeria?.tieneControlador?.('SISTEMA.PADRE_CONFIRMA_HIJO_LISTO') === true,
  null, { timeout: 30_000 },
);

/** El recorrido real desde elegir hasta la aventura en marcha (el de los specs 128, 131 y 164), sin pasar por el «Sí» de P3. */
async function empezarAventura(page, idioma = 'es') {
  await seleccionLista(page);
  const f = seleccion(page);
  await f.evaluate((i) => globalThis.seleccionarIdioma(i), idioma);
  await f.evaluate(() => mostrar(7));
  await f.waitForFunction(() => document.querySelectorAll('#aventuras-dinamicas button:not([disabled])').length >= 2, null, { timeout: 20_000 });
  await f.evaluate(() => globalThis.seleccionarAventura('Aventura1'));
  await f.evaluate(() => { if (getComputedStyle(document.getElementById('mapa-vintage-overlay')).display !== 'none') cerrarMapaVintage(); });
  await f.evaluate(() => mostrar(15));
  await page.waitForFunction(() => globalThis._iframesPreCargadosP15 === true, null, { timeout: 90_000 });
  await f.evaluate(() => mostrar(17));
  await f.evaluate(() => document.querySelector('#pantalla17 .btn-mundo-verde').click());
  await page.waitForFunction(
    () => globalThis.estadoPadre?.modo?.actual === 'aventura' && globalThis.aventuraSeleccionada === 'Aventura1'
      && getComputedStyle(document.getElementById('seleccion')).display === 'none' && !!globalThis.estadoPadre?.elementoActual,
    null, { timeout: 60_000 },
  );
  await padreALaVista(page);
}

/** El botón del mundo verde de la ventana, pulsado como lo pulsa una persona. */
const pulsarSiguiente = (page) => page.locator('#avisos-dispositivo .btn-mundo-verde').click();

test.describe('AD — Las pantallas del dispositivo', () => {
  test('AD-1. La brújula, el botón la pasa a los ajustes, y otra vez la cierra', async ({ page, context }) => {
    await prepararPagina(page, context);
    await gotoAndWaitForFase1(page);
    await padreALaVista(page);
    await page.evaluate(() => {
      globalThis.idiomaSeleccionado = 'es';
      globalThis.__avisosCerrados = null;
      globalThis.mostrarAvisosDelDispositivo().then((r) => { globalThis.__avisosCerrados = r; });
    });
    await expect.poll(() => ventana(page), { timeout: 10_000 }).not.toBeNull();
    const logo = { src: 'imagenes/imagenes-aplicación/logo_alargado_3.png', clase: 'texto-imagen-inline' };
    expect(await ventana(page)).toEqual({
      pantalla: 'brujula', titulo: ES.brujulaTitulo, textos: [ES.brujulaTexto.replace(LOGO, '[València be Guides]')], logo, seVe: true, letra: 1,
    });
    expect(await page.evaluate(() => document.querySelector('#avisos-dispositivo .btn-mundo-verde').getAttribute('aria-label'))).toBe('Siguiente');

    await pulsarSiguiente(page);
    expect(await ventana(page), 'los ajustes: el giro y la batería, y los datos de navegación, con la misma letra').toEqual({
      pantalla: 'ajustes', titulo: ES.ajustesTitulo, textos: [ES.ajustesTexto.replace(LOGO, '[València be Guides]'), ES.ajustesNavegacion], logo, seVe: true, letra: 1,
    });

    await pulsarSiguiente(page);
    expect(await ventana(page), 'la segunda pulsación la cierra').toBeNull();
    await expect.poll(() => page.evaluate(() => globalThis.__avisosCerrados)).toBe(true);
  });

  test('AD-2. Los 12 idiomas tienen sus seis textos, con el logo una vez en cada texto que lo lleva; el español, el del usuario', async ({ page }) => {
    await page.goto('/tests/e2e/helpers/marco-vacio.html');
    const textos = await page.evaluate(async () => (await import('/js/traducciones-ui.js')).TRADUCCIONES_AVISOS_DISPOSITIVO);
    expect(Object.keys(textos).sort()).toEqual([...IDIOMAS].sort());
    for (const idioma of IDIOMAS) {
      const t = textos[idioma];
      for (const campo of ['brujulaTitulo', 'brujulaTexto', 'ajustesTitulo', 'ajustesTexto', 'ajustesNavegacion', 'siguiente']) {
        expect(typeof t[campo] === 'string' && t[campo].trim().length > 0, `${idioma}.${campo}`).toBe(true);
      }
      for (const campo of ['brujulaTexto', 'ajustesTexto']) {
        expect(t[campo].split(LOGO).length - 1, `${idioma}.${campo}: el logo, una vez`).toBe(1);
        expect(t[campo].replace(LOGO, ''), `${idioma}.${campo}: ninguna otra marca`).not.toContain('{{');
      }
      expect(t.ajustesNavegacion, `${idioma}.ajustesNavegacion: sin logo ni ninguna otra marca`).not.toContain('{{');
    }
    expect({ ...textos.es, siguiente: undefined }).toEqual({ ...ES, siguiente: undefined });
  });

  test('AD-3. Tras el «Sí» de P3, en el idioma elegido, antes del vídeo; al cerrarlas, el vídeo', async ({ page, context }) => {
    test.setTimeout(120_000);
    await prepararPagina(page, context);
    await gotoAndWaitForFase1(page);
    await padreALaVista(page);
    await seleccionLista(page);
    const f = seleccion(page);
    await f.evaluate(() => globalThis.seleccionarIdioma('de'));
    await f.waitForFunction(() => getComputedStyle(document.getElementById('pantalla3')).display !== 'none', null, { timeout: 10_000 });
    const de = await textosDe(page, 'de');

    await f.locator('#pantalla3 .btn-mundo-verde').click();
    await expect.poll(async () => (await ventana(page))?.pantalla, { timeout: 10_000, message: 'tras el «Sí», la brújula' }).toBe('brujula');
    expect((await ventana(page)).titulo, 'en el idioma elegido').toBe(de.brujulaTitulo);
    expect((await ventana(page)).seVe, 'a la vista, encima de la selección').toBe(true);
    expect(await f.evaluate(() => [...document.querySelectorAll('#pantalla3 button')].map((b) => getComputedStyle(b).pointerEvents)),
      'los dos botones de P3 dejan de aceptar pulsaciones en el acto').toEqual(['none', 'none']);
    await expect.poll(() => f.evaluate(() => [...document.querySelectorAll('#pantalla3 button')].map((b) => getComputedStyle(b).visibility)),
      { timeout: 5_000, message: 'y se esconden, al acabar su fundido de 0,2 s' }).toEqual(['hidden', 'hidden']);
    expect(await f.evaluate(() => getComputedStyle(document.getElementById('pantalla4')).display), 'el vídeo espera').toBe('none');

    await pulsarSiguiente(page);
    expect((await ventana(page)).titulo).toBe(de.ajustesTitulo);
    await pulsarSiguiente(page);
    expect(await ventana(page), 'la segunda pulsación la cierra').toBeNull();
    await expect.poll(() => f.evaluate(() => getComputedStyle(document.getElementById('pantalla4')).display !== 'none'),
      { timeout: 10_000, message: 'al cerrarlas, el vídeo' }).toBe(true);
  });

  test('AD-4. Por debajo de lo que se abre después, encima de la selección, y oculta durante la carga o un diálogo', async ({ page, context }) => {
    await prepararPagina(page, context);
    await gotoAndWaitForFase1(page);
    await padreALaVista(page);
    await page.evaluate(() => { globalThis.idiomaSeleccionado = 'es'; void globalThis.mostrarAvisosDelDispositivo(); });
    await expect.poll(() => ventana(page), { timeout: 10_000 }).not.toBeNull();

    const capas = await page.evaluate(() => {
      const z = (el) => Number(getComputedStyle(el).zIndex);
      const deClase = (clase) => { const el = document.createElement('div'); el.className = clase; document.body.appendChild(el); const v = z(el); el.remove(); return v; };
      const ids = ['hijo4', 'hijo6-chat', 'gps-signal-overlay', 'foto-fuera-rango-overlay', 'foto-desviado-overlay', 'foto-lejos-overlay', 'foto-perdido-overlay', 'gps-precision-overlay'];
      const porId = {};
      for (const id of ids) {
        let el = document.getElementById(id);
        let creado = false;
        if (!el) { el = document.createElement('div'); el.id = id; document.body.appendChild(el); creado = true; }
        porId[id] = z(el);
        if (creado) el.remove();
      }
      return { ventana: z(document.getElementById('avisos-dispositivo')), seleccion: z(document.getElementById('seleccion')), media: deClase('media-overlay'), ...porId };
    });
    expect(capas.ventana).toBe(1000008);
    expect(capas.seleccion, 'la selección, por debajo de la ventana').toBeLessThan(capas.ventana);
    for (const [capa, valor] of Object.entries(capas)) {
      if (capa !== 'ventana' && capa !== 'seleccion') expect(valor, `${capa} por encima de la ventana`).toBeGreaterThan(capas.ventana);
    }

    await page.evaluate(() => document.body.classList.add('loading'));
    expect((await ventana(page)).seVe, 'con body.loading no se ve').toBe(false);
    await page.evaluate(() => document.body.classList.remove('loading'));
    expect((await ventana(page)).seVe, 'sin body.loading vuelve a verse').toBe(true);
  });

  test('AD-5. La ayuda de hijo6 pinta sus imágenes en línea con la misma función, sin marcas a la vista', async ({ page }) => {
    // hijo6 en el marco vacío, como en el spec 172: el marco hace de padre y le manda PADRE_DATOS, con el que construye su ayuda.
    await page.goto('/tests/e2e/helpers/marco-vacio.html');
    await page.evaluate(() => new Promise((resolve) => {
      globalThis.__preparado = false;
      globalThis.addEventListener('message', (ev) => { if (ev.data?.tipo === 'SISTEMA.HIJO_PREPARADO') globalThis.__preparado = true; });
      const el = document.createElement('iframe');
      el.id = 'marco-hijo';
      el.src = '/chat-hijo6.html';
      el.addEventListener('load', () => resolve(), { once: true });
      document.body.appendChild(el);
    }));
    await expect.poll(() => page.evaluate(() => globalThis.__preparado === true), { timeout: 15_000 }).toBe(true);
    await page.evaluate(() => document.getElementById('marco-hijo').contentWindow.postMessage(
      { tipo: 'SISTEMA.PADRE_DATOS', origen: 'padre', destino: 'hijo6-chat', datos: { modo: 'casa', idioma: 'es', timestamp: Date.now() } },
      globalThis.location.origin));
    const ayuda = () => page.evaluate(() => {
      const doc = document.getElementById('marco-hijo').contentDocument;
      const imgs = [...doc.querySelectorAll('img.respuesta-imagen-inline')];
      return {
        imagenes: imgs.length,
        rutas: imgs.every((i) => /^imagenes\/imagenes-aplicación\/[^/]+\.png$/.test(decodeURIComponent(i.getAttribute('src')))),
        decorativas: imgs.every((i) => i.alt === ''),
        // Solo el texto que se pinta: el de los <script> y los <style> del body no se ve.
        marcasALaVista: (() => {
          let n = 0;
          const w = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
          for (let t = w.nextNode(); t; t = w.nextNode()) {
            if (!t.parentElement.closest('script, style') && t.textContent.includes('{{IMG:')) n++;
          }
          return n;
        })(),
      };
    });
    await expect.poll(async () => (await ayuda()).imagenes, { timeout: 15_000, message: 'la ayuda tiene imágenes en línea' }).toBeGreaterThan(0);
    expect(await ayuda()).toMatchObject({ rutas: true, decorativas: true, marcasALaVista: 0 });
  });

  test('AD-6. Al empezar la aventura no salen; al continuarla, sí, en el idioma guardado', async ({ page, context }) => {
    test.setTimeout(240_000);
    await prepararPagina(page, context);
    await gotoAndWaitForFase1(page);
    await padreALaVista(page);
    await empezarAventura(page, 'de');
    // VENTANA-OBSERVACION: comprobar que la ventana NO sale al empezar no admite poll; la activación ya ha terminado
    await page.waitForTimeout(2_000);
    expect(await ventana(page), 'al empezar la aventura (P17) no salen: salen tras el «Sí» de P3').toBeNull();

    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#btn-continuar-aventura', { timeout: 60_000 });
    expect(await ventana(page), 'el diálogo de continuar va antes que las pantallas').toBeNull();
    await page.locator('#btn-continuar-aventura').click();
    await expect.poll(async () => (await ventana(page))?.pantalla, { timeout: 90_000, message: 'al continuar, la brújula' }).toBe('brujula');
    await padreALaVista(page);
    expect((await ventana(page)).titulo, 'en el idioma guardado').toBe((await textosDe(page, 'de')).brujulaTitulo);
    expect((await ventana(page)).seVe).toBe(true);
  });
});
