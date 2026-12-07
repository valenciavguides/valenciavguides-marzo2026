/**
 * 276 — Cada mapa de Leaflet dice de quién son sus teselas
 *
 * POR QUE EXISTE
 *
 * Los dos mapas de Leaflet (el mapa completo y el del vídeo de introducción) pintan teselas de los servidores de
 * OpenStreetMap, y su política de uso pide la atribución a la vista en el mapa: ni debajo de otra cosa, ni tras un
 * interruptor, ni fuera de la pantalla (https://operations.osmfoundation.org/policies/tiles/). Los dos la llevan en el
 * control de atribución de Leaflet, con «© OpenStreetMap contributors» en la capa: el mapa completo, abajo a la derecha;
 * el vídeo, arriba a la derecha y por debajo de la franja superior de su maqueta, porque abajo, en la escena del mapa, la
 * tapan la barra de audio, el botón de volver a empezar y la columna derecha de la maqueta.
 *
 *   AT-1  El mapa del vídeo de introducción, como en su escena (la maqueta de la app encima, `setScene(mainHTML())`, y
 *         `MC.show()`): la atribución está dentro del mapa, se ve entera en la ventana, dice «OpenStreetMap» y nada
 *         pinta encima de ella.
 *   AT-2  Lo mismo en el mapa completo.
 *
 * ROJO ANTES QUE VERDE: con el mapa del vídeo creado con `attributionControl: false` y la capa sin `attribution`, cae AT-1
 * (no hay control de atribución); con el control en su sitio por defecto (abajo a la derecha), cae AT-1 por lo que la
 * tapa (la barra de audio de la maqueta). AT-2 pasa con los tres.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { abrirHijoEnMarco } = require('./helpers/boot');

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

// Sin el service worker: con él activo, en WebKit `page.route` no atiende las teselas que pide la página (spec 253).
test.use({ serviceWorkers: 'block' });

test.describe('AT — Cada mapa de Leaflet dice de quién son sus teselas', () => {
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
});
