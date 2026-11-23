/**
 * 168-circulo-y-lineas-con-maplibre-real.spec.js
 *
 * El círculo naranja de la llegada y las líneas del mapa existen aunque se pidan con teselas bajando (K-181).
 *
 * Arranca el padre con el MapLibre DE VERDAD (`js/vendor/maplibre-gl-csp.js`), como el 222, con `helpers/maplibre-real.js`; los demás cargan
 * `helpers/maplibre-stub.js`, cuyo `isStyleLoaded()` dice siempre que sí, y con él no se ve lo que aquí se mide. En el de
 * verdad, `isStyleLoaded()` dice que no mientras a cualquier fuente le queda una tesela por llegar —el mapa casi siempre se
 * está moviendo en AVENTURA: el vuelo a cada parada, la cámara que sigue al usuario—, y el evento `load` sale una sola vez
 * en la vida del mapa. Las teselas no salen de internet: las sirve `context.route`, con el retraso que pide cada caso.
 *
 *   CR-1  Con teselas bajando, actualizarMarcadorUsuario() en AVENTURA deja el círculo en el mapa.
 *   CR-2  Con teselas bajando, dibujarPolylineNavegacion() deja la línea en el mapa.
 *   CR-3  El camino real: paso a AVENTURA por su handler y primera lectura del GPS; con el mapa ya quieto, el círculo está.
 *
 * El mapa se lee en el prototipo de MapLibre (diagnosticarMapa() llama a getCenter()), sin publicar nada en la app.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const { arrancarConMapLibreReal } = require('./helpers/maplibre-real');

const INICIO = { lat: 39.478760, lng: -0.376260 };

test.use({ serviceWorkers: 'block' });

/** Mueve el mapa a una zona sin teselas todavía, con las nuevas tardando `ms`: queda con teselas pendientes. */
async function moverConTeselasBajando(page, teselas, ms) {
  teselas.retrasoMs = ms;
  await page.evaluate((c) => globalThis.__e2eMapa.jumpTo({ center: [c.lng + 0.004, c.lat], zoom: 17 }), INICIO);
  await expect.poll(() => page.evaluate(() => globalThis.__e2eMapa.isStyleLoaded()), { timeout: 2_000 }).toBe(false);
}

const capas = (page, prefijo) => page.evaluate((p) => globalThis.__e2eMapa.getStyle().layers.map((l) => l.id).filter((id) => id.startsWith(p)), prefijo);
const quieto = (page) => expect.poll(() => page.evaluate(() => globalThis.__e2eMapa.loaded()), { timeout: 30_000 }).toBe(true);

test.describe('CR — El círculo y las líneas del mapa existen aunque bajen teselas (MapLibre de verdad)', () => {
  test('CR-1. Con teselas bajando, el círculo naranja de AVENTURA queda en el mapa', async ({ page, context }) => {
    test.setTimeout(120_000);
    const teselas = await arrancarConMapLibreReal(page, context, INICIO);
    await moverConTeselasBajando(page, teselas, 3000);
    await page.evaluate(async (c) => {
      const mod = await import('/js/funciones-mapa.js');
      mod.actualizarMarcadorUsuario(c.lat, c.lng, 8, 'aventura');
    }, INICIO);
    await quieto(page);
    expect(await capas(page, 'vv-circulo'), 'el círculo naranja, en el mapa').toHaveLength(2);
  });

  test('CR-2. Con teselas bajando, la línea de navegación queda en el mapa', async ({ page, context }) => {
    test.setTimeout(120_000);
    const teselas = await arrancarConMapLibreReal(page, context, INICIO);
    await moverConTeselasBajando(page, teselas, 3000);
    await page.evaluate(async (c) => {
      const mod = await import('/js/funciones-mapa.js');
      mod.dibujarPolylineNavegacion({ origen: { lat: c.lat - 0.001, lng: c.lng }, destino: { lat: c.lat, lng: c.lng } });
    }, INICIO);
    await quieto(page);
    expect((await capas(page, 'vv-polyline')).length, 'la línea, en el mapa').toBeGreaterThan(0);
  });

  test('CR-3. Paso a AVENTURA por su handler y primera lectura del GPS: con el mapa quieto, el círculo está', async ({ page, context }) => {
    test.setTimeout(120_000);
    const teselas = await arrancarConMapLibreReal(page, context, INICIO);
    teselas.retrasoMs = 1500;
    await page.evaluate(async () => {
      globalThis.aventuraSeleccionada = 'Aventura1';
      globalThis.idiomaSeleccionado = 'es';
      await globalThis.__cargarDatosAventuraDiferidos();
      if (!globalThis.AVENTURA_PARADAS?.length) globalThis.AVENTURA_PARADAS = globalThis.__vv_DATOS_AVENTURAS?.Aventura1?.['coordenadas-hijo2.html']?.coordenadas;
      await globalThis.mensajeria.despacharLocal({ tipo: 'SISTEMA.CAMBIO_MODO', datos: { modo: 'aventura' } });
      // Como al activar la aventura: el padre manda la parada de inicio, y el mapa vuela a ella (zoom 18, teselas nuevas).
      await globalThis.mensajeria.despacharLocal({ tipo: 'NAVEGACION.CAMBIO_PARADA', datos: { idPunto: 'Av1-P-0' } });
    });
    await page.waitForTimeout(300); // VENTANA-OBSERVACION: el vuelo a la parada ya en marcha cuando llega la lectura
    await page.evaluate((c) => globalThis.funcionesMapa.procesarPosicionGPSParaAventura({ coords: { latitude: c.lat - 0.0003, longitude: c.lng, accuracy: 8 } }), INICIO);
    await quieto(page);
    expect(await capas(page, 'vv-circulo'), 'el círculo naranja, en el mapa').toHaveLength(2);
  });
});
