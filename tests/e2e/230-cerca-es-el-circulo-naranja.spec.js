/**
 * 230 — «Cerca» es el círculo naranja, y en un tramo se mide hasta su camino
 *
 * POR QUE EXISTE
 *
 * «Cerca» decidía tres cosas con 50 m (CONFIG.GPS.CERCA_M), y en un tramo cada una contra un punto distinto de su camino:
 * los recordatorios «pulse play», «pulse saltar» y «pulse retos» (estado.gps.proximidadReal), contra su FINAL, así que
 * mientras se andaba el tramo no salían; la línea verde del botón de ubicación, que iba al INICIO del tramo y solo se
 * quitaba a 50 m de él, así que a quien se desviaba a mitad lo mandaba atrás y le escondía el trazado; y la visita de
 * «Ha vuelto», con esa misma distancia al inicio. A 50 m, además, el usuario puede estar al otro lado de la manzana sin
 * saber volver al camino.
 *
 * Decisión del usuario: «cerca» es el círculo naranja (CONFIG.GPS.RADIO_LLEGADA_M, 15 m), hasta el punto de una parada o
 * hasta el camino de un tramo (distanciaAlCamino); y la línea de ubicación de un tramo va al punto de su camino más cercano
 * al usuario. CERCA_M sigue siendo el final de la franja «fuera».
 *
 *   CN-1  En un tramo, la línea de ubicación va al punto de su camino más cercano al usuario (a mitad de un segmento, no
 *         a un vértice), no a su inicio.
 *   CN-2  Control: en una parada, va a su punto.
 *   CN-3  En una parada, la línea se quita dentro del círculo naranja: a 30 m sigue, a 5 m se quita.
 *   CN-4  En un tramo, se quita al volver a su camino, también a mitad de él; a 40 m del camino, no.
 *   CN-5  En un tramo, «cerca» es su camino: a mitad de él, sí; a 40 m del camino, no.
 *   CN-6  En una parada, «cerca» es su círculo naranja: a 30 m, no; a 5 m, sí.
 *   CN-7  «Ha vuelto» en un tramo: quien estuvo en su camino, se fue, pidió la línea y vuelve a él a mitad, lo ve.
 *
 * Por los caminos reales: el padre con sus hijos en AVENTURA, las lecturas por el mapa, la línea pedida con el mismo
 * mensaje que manda el botón de ubicación de hijo2 (NAVEGACION.MOSTRAR_UBICACION_POLYLINE) y los carteles vistos al crearse.
 * Que la línea se ha quitado se ve en el trazado del elemento: dibujar la línea lo oculta, y quitarla por cercanía lo
 * vuelve a enseñar (estado.gps.visualActivo; con el cambio de elemento ya terminado, nada más lo toca).
 *
 * ROJO ANTES QUE VERDE: con «cerca» a 50 m del punto de destino y la línea al inicio del tramo caen CN-1, CN-3, CN-4, CN-5,
 * CN-6 y CN-7; CN-2 pasa antes y después.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
// La parada 1 y el tramo 1 de la Aventura1 (js/coordenadas-aventuras.js), en inglés.
const PARADA = { id: 'Av1-P-1', lat: 39.47959, lng: -0.37583 };
const TRAMO = { id: 'Av1-TR-1' };
const R = 6371000; // el radio de la Tierra de calcularDistancia (js/utils.js)
/** Un punto a `norte` metros al norte y `este` metros al este de `p` (negativos: al sur y al oeste). */
const desplazar = (p, norte, este = 0) => ({
  lat: p.lat + (norte / R) * (180 / Math.PI),
  lng: p.lng + (este / (R * Math.cos((p.lat * Math.PI) / 180))) * (180 / Math.PI),
});

const lectura = (page, p) => page.evaluate((x) => globalThis.funcionesMapa.procesarPosicionGPSParaAventura({ coords: { latitude: x.lat, longitude: x.lng, accuracy: 5 }, timestamp: Date.now() }), p);
const cerca = (page) => page.evaluate(() => globalThis.estadoPadre.gps?.proximidadReal === true);
const trazadoALaVista = (page) => page.evaluate(() => globalThis.estadoPadre.gps?.visualActivo === true);
const hijosListos = (page) => page.waitForFunction(
  () => ['hijo2', 'hijo3', 'hijo4'].every((h) => globalThis.estadoPadre?.hijosInicializados?.has(h)),
  null, { timeout: 90_000 },
);

/** El padre real con sus hijos reales, en AVENTURA, con el punto activado, tomado por hijo2 y ya dibujado por el mapa. */
async function prepararCon(page, logs, id) {
  await page.evaluate(async () => {
    globalThis.aventuraSeleccionada = 'Aventura1';
    globalThis.idiomaSeleccionado = 'en';
    if (typeof globalThis.__cargarDatosAventuraDiferidos === 'function') await globalThis.__cargarDatosAventuraDiferidos();
    if (!globalThis.AVENTURA_PARADAS?.length) {
      const coords = globalThis.__vv_DATOS_AVENTURAS?.Aventura1?.['coordenadas-hijo2.html']?.coordenadas;
      if (coords?.length) globalThis.AVENTURA_PARADAS = coords;
    }
  });
  await cargarHijosDelPadre(page);
  await hijosListos(page);
  await page.evaluate(() => globalThis.mensajeria.despacharLocal({ tipo: 'SISTEMA.CAMBIO_MODO', datos: { modo: 'aventura' } }));
  await expect.poll(() => page.evaluate(() => globalThis.estadoPadre.modo?.actual), { timeout: 15_000 }).toBe('aventura');
  const marca = logs.length;
  const r = await page.evaluate((i) => globalThis.mensajeria.despacharLocal({ tipo: 'NAVEGACION.CAMBIO_PARADA', datos: { idPunto: i } }), id);
  expect(r?.exito, `el punto ${id} tiene que activarse: ${JSON.stringify(r)}`).toBe(true);
  await expect.poll(() => logs.slice(marca).some((l) => l.includes(`[hijo2][CAMBIO_PARADA] parada=${id} `)), { timeout: 10_000, message: `hijo2 toma ${id}` }).toBe(true);
  // El cambio de elemento del mapa (completarCambioParada) quita la línea y enseña el trazado: tiene que haber terminado
  // antes de pedir la línea, o lo que se mide después sería suyo.
  await expect.poll(() => {
    const desde = logs.findIndex((l, k) => k >= marca && l.includes(`Completando cambio de parada ${id}`));
    return desde >= 0 && logs.slice(desde).some((l) => l.includes('Cambio de parada completado exitosamente'));
  }, { timeout: 15_000, message: `el mapa termina de activar ${id}` }).toBe(true);
}

/** Los puntos del camino del tramo, el punto de mitad (su tercer waypoint, a unos 80 m del inicio) y su primer segmento. */
const caminoDelTramo = (page) => page.evaluate((i) => {
  const el = globalThis.AVENTURA_PARADAS.find((c) => c.id === i);
  return { inicio: el.inicio, fin: el.fin, puntos: [el.inicio, ...el.waypoints, el.fin], mitad: el.waypoints[2], primerWaypoint: el.waypoints[0] };
}, TRAMO.id);

/** La distancia en metros entre dos puntos y la de un punto al camino, con las funciones de la app. */
const distancia = (page, a, b) => page.evaluate(async ({ a, b }) => {
  const { calcularDistancia } = await import('/js/utils.js');
  return calcularDistancia(a.lat, a.lng, b.lat, b.lng);
}, { a, b });
const alCamino = (page, p, puntos) => page.evaluate(async ({ p, puntos }) => {
  const { puntoMasCercanoEnLinea, calcularDistancia } = await import('/js/utils.js');
  const c = puntoMasCercanoEnLinea(p, puntos);
  return { punto: c, metros: calcularDistancia(p.lat, p.lng, c.lat, c.lng) };
}, { p, puntos });

/** La línea de ubicación, pedida con el mismo mensaje que manda el botón de ubicación de hijo2. */
const pedirLaLinea = (page, desde) => page.evaluate((u) => globalThis.mensajeria.despacharLocal({ tipo: 'NAVEGACION.MOSTRAR_UBICACION_POLYLINE', datos: { ubicacionUsuario: u, centrar: false } }), desde);

/** Los carteles que se crean desde que se llama, por su id. */
async function contarCarteles(page) {
  await page.evaluate(() => {
    globalThis.__e2eCarteles = [];
    new MutationObserver((cambios) => {
      for (const c of cambios) for (const n of c.addedNodes) if (n.id && n.id.startsWith('cartel-')) globalThis.__e2eCarteles.push(n.id);
    }).observe(document.body, { childList: true });
  });
}
const carteles = (page) => page.evaluate(() => [...(globalThis.__e2eCarteles || [])]);

test.describe('CN — «Cerca» es el círculo naranja, y en un tramo se mide hasta su camino', () => {
  let logs;

  test.beforeEach(async ({ page, context }) => {
    test.setTimeout(150_000);
    // Antes del goto: sin esto, el watchPosition real que arranca al entrar en AVENTURA se queda colgado en Firefox. El
    // sensor emulado está lejos de la parada y del tramo: lo que mande no acerca a nadie.
    await context.grantPermissions(['geolocation']);
    const lejos = desplazar(PARADA, 400);
    await context.setGeolocation({ latitude: lejos.lat, longitude: lejos.lng });
    logs = [];
    page.on('console', (m) => logs.push(m.text()));
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
  });

  test('CN-1. En un tramo, la línea de ubicación va al punto de su camino más cercano al usuario, no a su inicio', async ({ page }) => {
    await prepararCon(page, logs, TRAMO.id);
    const camino = await caminoDelTramo(page);
    // A 30 m al oeste de la mitad del primer segmento: lo más cercano del camino está a mitad de ese segmento, lejos de
    // todos sus vértices, así que ni el inicio ni el waypoint más cercano aciertan.
    const medio = { lat: (camino.inicio.lat + camino.primerWaypoint.lat) / 2, lng: (camino.inicio.lng + camino.primerWaypoint.lng) / 2 };
    const desde = desplazar(medio, 0, -30);
    const esperado = await alCamino(page, desde, camino.puntos);
    for (const v of camino.puntos) {
      expect(await distancia(page, esperado.punto, v), `control: lo más cercano del camino no es un vértice (${JSON.stringify(v)})`).toBeGreaterThan(5);
    }
    const r = await pedirLaLinea(page, desde);
    expect(r?.exito, `la línea se dibuja: ${JSON.stringify(r)}`).toBe(true);
    expect(await distancia(page, r.destino, esperado.punto), `la línea va al punto del camino más cercano (${JSON.stringify(esperado.punto)}), no a su inicio (${JSON.stringify(camino.inicio)}): fue a ${JSON.stringify(r.destino)}`).toBeLessThan(1);
  });

  test('CN-2. Control: en una parada, la línea va a su punto', async ({ page }) => {
    await prepararCon(page, logs, PARADA.id);
    const r = await pedirLaLinea(page, desplazar(PARADA, 60));
    expect(r?.exito, `la línea se dibuja: ${JSON.stringify(r)}`).toBe(true);
    expect(r.destino, 'en una parada, a su punto').toEqual({ lat: PARADA.lat, lng: PARADA.lng });
  });

  test('CN-3. En una parada, la línea se quita dentro del círculo naranja: a 30 m sigue, a 5 m se quita', async ({ page }) => {
    await prepararCon(page, logs, PARADA.id);
    await lectura(page, desplazar(PARADA, 120));
    await pedirLaLinea(page, desplazar(PARADA, 120));
    expect(await trazadoALaVista(page), 'precondición: con la línea puesta, el trazado se oculta').toBe(false);
    await lectura(page, desplazar(PARADA, 30));
    await lectura(page, desplazar(PARADA, 30));
    expect(await trazadoALaVista(page), 'a 30 m, fuera del círculo naranja, la línea sigue').toBe(false);
    await lectura(page, desplazar(PARADA, 5));
    expect(await trazadoALaVista(page), 'a 5 m, dentro del círculo naranja, la línea se quita y el trazado vuelve').toBe(true);
  });

  test('CN-4. En un tramo, la línea se quita al volver a su camino, también a mitad de él; a 40 m del camino, no', async ({ page }) => {
    await prepararCon(page, logs, TRAMO.id);
    const camino = await caminoDelTramo(page);
    expect(await distancia(page, camino.mitad, camino.inicio), 'precondición: el punto de mitad está a más de 50 m del inicio').toBeGreaterThan(50);
    await lectura(page, desplazar(camino.mitad, 120));
    await pedirLaLinea(page, desplazar(camino.mitad, 120));
    expect(await trazadoALaVista(page), 'precondición: con la línea puesta, el trazado se oculta').toBe(false);
    const aCuarenta = desplazar(camino.mitad, 40);
    expect((await alCamino(page, aCuarenta, camino.puntos)).metros, 'precondición: el punto está a más de 15 m del camino').toBeGreaterThan(15);
    await lectura(page, aCuarenta);
    expect(await trazadoALaVista(page), 'a más de 15 m del camino, la línea sigue').toBe(false);
    await lectura(page, camino.mitad);
    expect(await trazadoALaVista(page), 'de vuelta en el camino, a mitad, la línea se quita y el trazado vuelve').toBe(true);
  });

  test('CN-5. En un tramo, «cerca» es su camino: a mitad de él, sí; a 40 m del camino, no', async ({ page }) => {
    await prepararCon(page, logs, TRAMO.id);
    const camino = await caminoDelTramo(page);
    await lectura(page, camino.mitad);
    expect(await cerca(page), 'en el camino, a mitad del tramo: cerca').toBe(true);
    const fuera = desplazar(camino.mitad, 40);
    expect((await alCamino(page, fuera, camino.puntos)).metros, 'precondición: el punto está a más de 15 m del camino').toBeGreaterThan(15);
    await lectura(page, fuera);
    expect(await cerca(page), 'a más de 15 m del camino: no').toBe(false);
  });

  test('CN-6. En una parada, «cerca» es su círculo naranja: a 30 m, no; a 5 m, sí', async ({ page }) => {
    await prepararCon(page, logs, PARADA.id);
    await lectura(page, desplazar(PARADA, 30));
    expect(await cerca(page), 'a 30 m: no').toBe(false);
    await lectura(page, desplazar(PARADA, 5));
    expect(await cerca(page), 'a 5 m: sí').toBe(true);
  });

  test('CN-7. «Ha vuelto» en un tramo: quien estuvo en su camino y vuelve a él a mitad, con la línea, lo ve', async ({ page }) => {
    await prepararCon(page, logs, TRAMO.id);
    const camino = await caminoDelTramo(page);
    await lectura(page, camino.mitad);
    await lectura(page, desplazar(camino.mitad, 120));
    await pedirLaLinea(page, desplazar(camino.mitad, 120));
    await contarCarteles(page);
    await lectura(page, camino.mitad);
    await expect.poll(() => carteles(page), { timeout: 10_000, message: 'de vuelta en su camino, a mitad: «Ha vuelto al camino»' }).toContain('cartel-bienvenida-tramo');
  });
});
