/**
 * 181-el-mapa-completo-se-acerca-hasta-sus-teselas.spec.js
 *
 * El mapa completo se acerca hasta el 19, el mismo tope que el mapa del padre (`CONFIG.MAPA.ZOOM_MAX`; guía §32.4; el
 * usuario: «hagamos que pare también en ese punto, homogeneidad»), y ahí su fondo está pintado. El fondo es el callejero
 * del IGN, que MapLibre pinta como una capa de Leaflet (capaDelCallejero, js/estilos-mapa.js): sigue a Leaflet a su zoom
 * menos uno (MapLibre cuenta sus niveles con teselas de 512 px y Leaflet con las de 256). Y no tiene botones de zoom, como
 * el mapa del padre y el antiguo (decisión del usuario): se acerca con los dedos y con la rueda del ratón.
 * `mapa-completo.html` en `helpers/marco-vacio.html`, con Leaflet y MapLibre de verdad y las teselas servidas aquí, vacías.
 *
 * El spec acerca con la tecla «+» del teclado numérico, que Leaflet atiende con el mapa enfocado: llega igual a todos los
 * navegadores (la rueda no se puede mandar en el iPhone del arnés, ni un pellizco en ninguno). Pulsa más veces que niveles
 * hay del 15 al tope; las que sobran, o una que Leaflet no atienda a mitad de un acercamiento, dejan el mapa como estaba.
 * El mapa de Leaflet y el de MapLibre del fondo se leen en la página: el de Leaflet, al cambiar el tamaño de la ventana (la
 * página llama a su `invalidateSize()`, que empieza por `L.Map.prototype.getSize`); el del fondo, en la capa del mapa
 * (`getMaplibreMap()`).
 *
 *   ZM-1  El mapa se acerca como mucho al 19, y ahí su fondo está pintado: el MapLibre del fondo, en su 18 y cargado.
 *   ZM-2  Control: al abrirse, en el 15, su fondo está pintado: el MapLibre del fondo, en su 14 y cargado.
 *   ZM-3  El mapa no tiene botones de zoom: ni «+» ni «−».
 *
 * ROJO ANTES QUE VERDE: con el mapa hasta el 21 cae ZM-1 (llega al 21); con los botones de Leaflet, ZM-3. ZM-2 pasa antes y
 * después.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const { abrirHijoEnMarco } = require('./helpers/boot');

/** El mapa tal como está: el zoom de Leaflet, el de su fondo de MapLibre, si el fondo ha cargado, y si Leaflet anima. */
const estado = (marco) => marco.evaluate(() => {
  const mapa = globalThis.__leaflet;
  const fondo = Object.values(mapa._layers).find((c) => typeof c.getMaplibreMap === 'function')?.getMaplibreMap();
  return {
    zoom: mapa.getZoom(),
    zoomDelFondo: fondo ? Math.round(fondo.getZoom() * 100) / 100 : null,
    fondoCargado: Boolean(fondo?.loaded()),
    animando: document.querySelector('.leaflet-zoom-anim') !== null,
  };
});

/** Quieto: sin animación, y con el fondo cargado en el zoom de Leaflet menos uno. */
const quieto = (e) => !e.animando && e.fondoCargado && e.zoomDelFondo === e.zoom - 1;

async function abrirMapa(page) {
  await page.route('https://vt-mapabase.idee.es/**', (route) => route.fulfill({ status: 200, contentType: 'application/x-protobuf', body: Buffer.alloc(0) }));
  await page.route('https://tiles.openfreemap.org/**', (route) => route.fulfill({ status: 404, body: '' }));
  const marco = await abrirHijoEnMarco(page, 'mapa-completo.html', { esperarPreparado: false });
  await marco.waitForFunction(() => globalThis.L?.Map && document.querySelector('#map .leaflet-gl-layer canvas'), null, { timeout: 30_000 });
  // El mapa de Leaflet de la página: al cambiar el tamaño de la ventana, la página llama a su invalidateSize(), que empieza
  // por getSize().
  await marco.evaluate(() => {
    const getSize = globalThis.L.Map.prototype.getSize;
    globalThis.L.Map.prototype.getSize = function (...argumentos) { globalThis.__leaflet ??= this; return getSize.apply(this, argumentos); };
    globalThis.dispatchEvent(new Event('resize'));
  });
  await marco.waitForFunction(() => globalThis.__leaflet, null, { timeout: 10_000 });
  await expect.poll(async () => quieto(await estado(marco)), { message: 'al abrirse pinta su fondo', timeout: 15_000 }).toBe(true);
  return marco;
}

test.describe('ZM — el mapa completo se acerca hasta el 19 con su fondo pintado, sin botones', () => {
  test('ZM-1. El mapa se acerca como mucho al 19, y ahí su fondo está pintado', async ({ page }) => {
    test.setTimeout(120_000);
    const marco = await abrirMapa(page);

    // Se pulsa hasta que tres pulsaciones seguidas dejan el mapa como estaba: es el tope.
    let sinCambio = 0;
    let maximo = 0;
    for (let pulsaciones = 0; pulsaciones < 12 && sinCambio < 3; pulsaciones++) {
      const previo = JSON.stringify(await estado(marco));
      await marco.locator('#map').press('NumpadAdd');
      const cambio = await expect.poll(async () => { const e = await estado(marco); return quieto(e) && JSON.stringify(e) !== previo; }, { timeout: 4_000 })
        .toBe(true).then(() => true, () => false);
      sinCambio = cambio ? 0 : sinCambio + 1;
      const e = await estado(marco);
      if (quieto(e)) maximo = Math.max(maximo, e.zoom);
    }
    expect(sinCambio, 'se llega al tope: tres pulsaciones seguidas no lo cambian').toBe(3);
    expect(maximo, 'nunca pasa del 19').toBe(19);
    await expect.poll(() => estado(marco), { timeout: 10_000, message: 'en el 19, con el fondo pintado: su MapLibre, en el 18 y cargado' })
      .toEqual({ zoom: 19, zoomDelFondo: 18, fondoCargado: true, animando: false });
  });

  test('ZM-2. Control: al abrirse, en el 15, su fondo está pintado', async ({ page }) => {
    const marco = await abrirMapa(page);
    expect(await estado(marco)).toEqual({ zoom: 15, zoomDelFondo: 14, fondoCargado: true, animando: false });
  });

  test('ZM-3. El mapa no tiene botones de zoom: ni «+» ni «−»', async ({ page }) => {
    const marco = await abrirMapa(page);
    expect(await marco.locator('.leaflet-control-zoom').count(), 'sin el control de zoom de Leaflet').toBe(0);
  });
});
