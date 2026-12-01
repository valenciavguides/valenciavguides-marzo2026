/**
 * 262 — En el mapa, el 📌 y el 🎯 de la ruta miden al menos el doble que la línea sobre la que van
 *
 * POR QUE EXISTE
 *
 * La línea de un tramo engorda al acercar y los emojis encogen (las dos curvas de ESCALA_BASE, js/funciones-mapa.js, van en
 * sentidos opuestos a propósito). Al acercar mucho la línea acababa más gruesa que los emojis: en el zoom 19 de un móvil,
 * 17 px de línea y 13 de emoji. El usuario: el 📌 y el 🎯, al menos el doble que la línea («sería lo justo»).
 * getIconoEscalado les pone ese suelo; donde la curva ya da más, manda la curva.
 *
 *   ED-1  Con un tramo en el mapa (MapLibre de verdad), en los zooms 15, 17, 18 y 19, el 📌 y el 🎯 miden al menos el doble
 *         del grosor de la línea del tramo.
 *   ED-2  Donde la curva de los emojis ya daba más que el doble (el zoom 15), su tamaño es el de la curva: el suelo no lo
 *         toca.
 *
 * ROJO ANTES QUE VERDE: sin el suelo cae ED-1 desde el zoom 17; ED-2 pasa con los dos.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const { cargarHijosDelPadre } = require('./helpers/boot');
const { arrancarConMapLibreReal } = require('./helpers/maplibre-real');

const INICIO = { lat: 39.47876, lng: -0.37626 };

test.use({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } });

/** Con el mapa en `zoom` y quieto: el tamaño de letra del 📌 y del 🎯 del tramo, y el grosor de su línea. */
const medirEn = (page, zoom) => page.evaluate(async (z) => {
  const mapa = globalThis.__e2eMapa;
  mapa.jumpTo({ zoom: z });
  await new Promise((r) => { if (!mapa.isMoving()) r(); else mapa.once('moveend', r); });
  await new Promise((r) => setTimeout(r, 150)); // el reescalado corre en 'zoomend'
  const letra = (clase) => parseFloat(document.querySelector(`.${clase} div`)?.style.fontSize || 'NaN');
  const linea = mapa.getStyle().layers.filter((l) => /^vv-polyline-\d+-layer$/.test(l.id))
    .map((l) => mapa.getPaintProperty(l.id, 'line-width')).filter((w) => typeof w === 'number');
  return { zoom: mapa.getZoom(), inicio: letra('tramo-inicio-icon'), fin: letra('tramo-fin-icon'), linea: Math.max(...linea) };
}, zoom);

test.describe('ED — El 📌 y el 🎯 de la ruta, al menos el doble que su línea', () => {
  test('ED-1 y ED-2. En los zooms 15, 17, 18 y 19, con un tramo en el mapa', async ({ page, context }) => {
    test.setTimeout(150_000);
    await arrancarConMapLibreReal(page, context, INICIO);
    expect(await page.evaluate(async () => {
      globalThis.aventuraSeleccionada = 'Aventura1';
      globalThis.idiomaSeleccionado = 'es';
      return globalThis.__cargarDatosAventuraDiferidos();
    }), 'la fase 2 de la Aventura1 en español').toBe(true);
    await cargarHijosDelPadre(page);
    await page.evaluate(() => globalThis.dispatchEvent(new CustomEvent('vv-parada-cambiada', { detail: { origen: 'padre', datos: { idPunto: 'Av1-TR-1' } } })));
    await expect.poll(() => page.evaluate(() => !!document.querySelector('.tramo-inicio-icon') && !!document.querySelector('.tramo-fin-icon')), {
      timeout: 20_000, message: 'el tramo, con su 📌 y su 🎯',
    }).toBe(true);

    const medidas = [];
    for (const zoom of [15, 17, 18, 19]) medidas.push(await medirEn(page, zoom));
    for (const m of medidas) {
      expect(m.linea, `control: la línea del tramo en el zoom ${m.zoom}`).toBeGreaterThan(0);
      expect(m.inicio, `ED-1: el 📌 en el zoom ${m.zoom} (línea de ${m.linea} px)`).toBeGreaterThanOrEqual(2 * m.linea);
      expect(m.fin, `ED-1: el 🎯 en el zoom ${m.zoom} (línea de ${m.linea} px)`).toBeGreaterThanOrEqual(2 * m.linea);
    }
    // ED-2: en el 15 la curva ya da más que el doble (20 px de base frente a 5 de línea): manda la curva, el suelo no la toca.
    const en15 = medidas[0];
    expect(en15.inicio, 'ED-2: en el zoom 15, más del doble').toBeGreaterThan(2 * en15.linea);
  });
});
