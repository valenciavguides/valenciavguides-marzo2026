/**
 * 276 — Cada mapa dice de quién son sus teselas
 *
 * POR QUE EXISTE
 *
 * Los datos de los mapas son de otros, y sus licencias piden decirlo a la vista, junto al mapa. Los dos mapas de Leaflet (el
 * mapa completo y el del vídeo de introducción) pintan teselas de los servidores de OpenStreetMap, cuya política pide la
 * atribución a la vista: ni debajo de otra cosa, ni tras un interruptor, ni fuera de la pantalla
 * (https://operations.osmfoundation.org/policies/tiles/). Los dos la llevan en el control de atribución de Leaflet, con
 * «© OpenStreetMap contributors» en la capa: el mapa completo, abajo a la derecha; el vídeo, arriba a la derecha y por
 * debajo de la franja superior de su maqueta, porque abajo, en la escena del mapa, la tapan la barra de audio, el botón de
 * volver a empezar y la columna derecha de la maqueta. El mapa del padre (MapLibre) pinta datos del IGN (el satélite y el
 * callejero, licencia CC BY 4.0) y de OpenStreetMap a través de OpenFreeMap (el nocturno): su atribución va siempre
 * desplegada (`attributionControl: { compact: false }`), en una línea por debajo de los botones, sin nada que pulsar.
 *
 *   AT-1  El mapa del vídeo de introducción, como en su escena (la maqueta de la app encima, `setScene(mainHTML())`, y
 *         `MC.show()`): la atribución está dentro del mapa, se ve entera en la ventana, dice «OpenStreetMap» y nada
 *         pinta encima de ella.
 *   AT-2  Lo mismo en el mapa completo.
 *   AT-3  El mapa del padre, con el MapLibre de verdad y la interfaz de la aventura a la vista, en sus tres modos, en la
 *         pantalla de cada proyecto y en un móvil estrecho (360×740): la atribución está desplegada (sin el modo
 *         plegado de MapLibre), ocupa una línea, se ve entera en la ventana, dice de quién son los datos de ese modo y
 *         nada pinta encima de ella.
 *
 * ROJO ANTES QUE VERDE: con el mapa del vídeo creado con `attributionControl: false` y la capa sin `attribution`, cae AT-1
 * (no hay control de atribución); con el control en su sitio por defecto (abajo a la derecha), cae AT-1 por lo que la
 * tapa (la barra de audio de la maqueta). AT-2 pasa con los tres. Con el padre en `compact: true`, cae AT-3 (plegada).
 */
'use strict';

const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { abrirHijoEnMarco, cargarHijosDelPadre } = require('./helpers/boot');
const { arrancarConMapLibreReal } = require('./helpers/maplibre-real');

const TESELA = fs.readFileSync(path.join(__dirname, '../../imagenes/imagenes-aplicación/logo-splash-192.png'));
// La capa del mapa entra en él al llegar su vigilancia de teselas (en el vídeo, tras importar js/utils.js): hasta
// entonces el control solo dice «Leaflet». Por eso el texto se espera junto con lo demás.
const SE_VE = { existe: true, visible: true, dentroDelMapa: true, enLaVentana: true, tapan: [], texto: expect.stringContaining('OpenStreetMap') };

/** Las teselas de OpenStreetMap, servidas en local: el test no sale a la red. */
async function teselasEnLocal(page) {
  await page.route(/https:\/\/[abc]\.tile\.openstreetmap\.org\//, (route) => route.fulfill({ contentType: 'image/png', body: TESELA }));
}

/**
 * La atribución del mapa de `marco`: si existe, si se ve, si cae dentro del mapa y de la ventana, lo que dice, y lo que
 * pinta encima de ella (`tapan`): todo lo que está fuera del mapa, se ve (ni él ni sus antepasados ocultos o
 * transparentes), cruza su caja y pinta algo: una imagen, un botón, un fondo o un desenfoque (un contenedor transparente,
 * como la maqueta entera, no tapa).
 */
async function atribucion(marco) {
  return marco.evaluate(() => {
    const mapa = document.querySelector('#map');
    const control = mapa && mapa.querySelector('.leaflet-control-attribution');
    if (!control) return { existe: false };
    const r = control.getBoundingClientRect();
    const m = mapa.getBoundingClientRect();
    const estilo = getComputedStyle(control);
    const aLaVista = (e) => {
      for (let n = e; n && n !== document.documentElement; n = n.parentElement) {
        const s = getComputedStyle(n);
        if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) <= 0.05) return false;
      }
      return true;
    };
    const pinta = (e) => {
      const s = getComputedStyle(e);
      return /^(img|button|video|canvas|svg)$/i.test(e.tagName) || s.backgroundImage !== 'none'
        || (s.backdropFilter && s.backdropFilter !== 'none') || !/^(transparent|rgba\(0, 0, 0, 0\))$/.test(s.backgroundColor);
    };
    const cruza = (e) => {
      const q = e.getBoundingClientRect();
      return q.width > 0 && q.height > 0 && q.left < r.right && q.right > r.left && q.top < r.bottom && q.bottom > r.top;
    };
    const tapan = [...document.body.querySelectorAll('*')]
      .filter((e) => !mapa.contains(e) && !e.contains(mapa) && cruza(e) && pinta(e) && aLaVista(e))
      .map((e) => (e.id ? `#${e.id}` : `${e.tagName.toLowerCase()}${[...e.classList].map((c) => `.${c}`).join('')}`));
    return {
      existe: true,
      visible: r.width > 0 && r.height > 0 && estilo.display !== 'none' && estilo.visibility === 'visible' && Number(estilo.opacity) > 0,
      dentroDelMapa: r.left >= m.left - 1 && r.right <= m.right + 1 && r.top >= m.top - 1 && r.bottom <= m.bottom + 1,
      enLaVentana: r.left >= 0 && r.top >= 0 && r.right <= globalThis.innerWidth + 1 && r.bottom <= globalThis.innerHeight + 1,
      tapan,
      texto: control.textContent.trim(),
    };
  });
}

/**
 * La atribución del mapa del padre (MapLibre): si está desplegada (sin la clase del modo plegado y abierta), cuántas líneas
 * ocupa su texto, si se ve entera en la ventana, lo que dice, y lo que pinta encima de ella: lo que hay arriba de todo
 * (`elementFromPoint`) en una rejilla de puntos de su caja, cada 2 px, que no es la propia atribución.
 */
async function atribucionDelPadre(page) {
  return page.evaluate(() => {
    const control = document.querySelector('#mapa .maplibregl-ctrl-attrib');
    if (!control) return { existe: false };
    const interior = control.querySelector('.maplibregl-ctrl-attrib-inner');
    const r = control.getBoundingClientRect();
    const rango = document.createRange();
    rango.selectNodeContents(interior);
    const lineas = new Set([...rango.getClientRects()].filter((q) => q.width > 0).map((q) => Math.round(q.top))).size;
    const tapan = new Set();
    for (let y = Math.ceil(r.top) + 1; y < r.bottom - 1; y += 2) {
      for (let x = Math.ceil(r.left) + 1; x < r.right - 1; x += 2) {
        const e = document.elementFromPoint(x, y);
        if (e && !control.contains(e)) tapan.add(e.id ? `#${e.id}` : `${e.tagName.toLowerCase()}${[...e.classList].map((c) => `.${c}`).join('')}`);
      }
    }
    return {
      existe: true,
      desplegada: !control.classList.contains('maplibregl-compact') && control.hasAttribute('open'),
      lineas,
      enLaVentana: r.width > 0 && r.left >= 0 && r.top >= 0 && r.right <= globalThis.innerWidth + 1 && r.bottom <= globalThis.innerHeight + 1,
      tapan: [...tapan],
      texto: interior.textContent.trim(),
    };
  });
}

// Lo que dice la atribución del padre en cada modo (el botón del modo, contado en el desplegable del selector de mapa).
const MODOS_DEL_PADRE = [
  { modo: 'satélite', boton: 0, dice: 'Obra derivada de PNOA y Mapa base IGN · CC BY 4.0 scne.es' },
  { modo: 'callejero', boton: 1, dice: 'Obra derivada de Mapa base IGN · CC BY 4.0 scne.es' },
  { modo: 'nocturno', boton: 2, dice: 'OpenFreeMap © OpenMapTiles Data from OpenStreetMap' },
];

// Sin el service worker: con él activo, en WebKit `page.route` no atiende las teselas que pide la página (spec 253).
test.use({ serviceWorkers: 'block' });

test.describe('AT — Cada mapa dice de quién son sus teselas', () => {
  test('AT-1. El mapa del vídeo de introducción enseña la atribución de OpenStreetMap, sin nada encima', async ({ page }) => {
    await teselasEnLocal(page);
    await page.goto('/video-intro.html?lang=es');
    await page.waitForFunction(() => typeof globalThis.L?.map === 'function' && document.querySelector('.s1-w'), null, { timeout: 30_000 });
    // La escena del mapa como la monta el vídeo: la maqueta de la app encima (setScene(mainHTML())) y el mapa debajo
    // (MC.show()). setScene, mainHTML y MC son del <script> clásico, no propiedades de globalThis: se nombran en una
    // expresión de la página.
    await page.evaluate("setScene(mainHTML('disabled')); MC.show()");
    await expect.poll(() => atribucion(page), { timeout: 15_000, message: 'la atribución de OpenStreetMap, a la vista y sin nada encima' })
      .toEqual(expect.objectContaining(SE_VE));
  });

  test('AT-2. El mapa completo enseña la atribución de OpenStreetMap, sin nada encima', async ({ page }) => {
    await teselasEnLocal(page);
    const marco = await abrirHijoEnMarco(page, 'mapa-completo.html', { esperarPreparado: false });
    await marco.waitForFunction(() => typeof globalThis.L !== 'undefined' && document.querySelector('#map .leaflet-tile-pane'), null, { timeout: 30_000 });
    await expect.poll(() => atribucion(marco), { timeout: 15_000, message: 'la atribución de OpenStreetMap, a la vista y sin nada encima' })
      .toEqual(expect.objectContaining(SE_VE));
  });

  test('AT-3. El mapa del padre enseña su atribución desplegada, en una línea y sin nada encima, en sus tres modos', async ({ page, context }) => {
    test.setTimeout(180_000);
    await arrancarConMapLibreReal(page, context, { lat: 39.47876, lng: -0.37626 });
    await cargarHijosDelPadre(page);
    // La interfaz de la aventura a la vista, como al activarse (_mostrarUIActivada, codigo-padre.html): los hijos, el
    // selector de mapa, la brújula y la banda del logo, sin la pantalla de carga ni la de selección.
    await page.evaluate(() => {
      document.body.classList.remove('loading');
      document.getElementById('seleccion').style.display = 'none';
      for (const id of ['hijo2', 'hijo3', 'hijo1-opciones', 'btn-chat-soporte']) {
        const e = document.getElementById(id);
        e.style.display = 'block';
        e.style.visibility = 'visible';
      }
      document.getElementById('selector-tipo-mapa').style.display = 'flex';
      document.getElementById('brujula-modo').style.display = 'flex';
      for (const id of ['logo-aventura', 'fondo-blanco']) document.getElementById(id).style.display = 'block';
    });
    const pantallas = [null, { width: 360, height: 740 }];
    for (const pantalla of pantallas) {
      if (pantalla) await page.setViewportSize(pantalla);
      for (const { modo, boton, dice } of MODOS_DEL_PADRE) {
        // El modo, por su botón del selector, como lo elige el usuario.
        await page.evaluate((i) => document.getElementById('selector-tipo-mapa').children[1].children[i].click(), boton);
        const donde = `${modo}, ${pantalla ? '360×740' : 'su pantalla'}`;
        await expect.poll(() => atribucionDelPadre(page), { timeout: 15_000, message: `la atribución del ${donde}` }).toEqual({
          existe: true, desplegada: true, lineas: 1, enLaVentana: true, tapan: [], texto: dice,
        });
      }
    }
  });
});
