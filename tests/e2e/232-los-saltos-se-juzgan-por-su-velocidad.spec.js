/**
 * 232 — Los saltos del recorrido de un tramo se juzgan por su velocidad
 *
 * POR QUE EXISTE
 *
 * La llegada al final de un tramo pide haber andado el 40 % de su camino, y el contador (_acumularDistanciaRecorrida,
 * js/funciones-mapa.js) no contaba un salto de más de 150 m entre dos lecturas, fuera cual fuera el tiempo entre ellas.
 * Con la pantalla apagada en el bolsillo un móvil puede no dar lecturas por el camino: la primera, al desbloquear, llega ya
 * en el final, y ese salto no contaba. Calculado con los datos: sin ninguna lectura entre el inicio y el final, 132 de los
 * 239 tramos no se completaban nunca. Y al revés, un coche a 50 km/h con una lectura cada 5 s avanza 69 m entre lecturas:
 * contaba como andado.
 *
 * Decisión del usuario: el salto se juzga por su velocidad, con la hora que trae cada lectura. Si cabe en lo que se recorre
 * andando, en bici o en patinete (hasta CONFIG.GPS.RECORRIDO_VELOCIDAD_MAXIMA_KMH, 30 km/h) en ese tiempo, más el error de
 * las dos lecturas, cuenta, con la confirmación de la lectura siguiente; si no cabe, es un fallo del GPS (o un vehículo) y
 * no cuenta. El error entra porque el temblor del GPS, a una lectura por segundo, parece velocidad (VS-5).
 *
 *   VS-1  Con el móvil en el bolsillo: una lectura en el inicio y, a paso humano, las siguientes ya en el final: cuenta.
 *   VS-2  Control: el mismo salto en dos segundos es un fallo del GPS: no cuenta.
 *   VS-3  En bici, a 25 km/h, con una lectura cada 30 s (208 m entre lecturas): cuenta.
 *   VS-4  En coche, a 50 km/h, con una lectura cada 5 s (69 m entre lecturas): no cuenta.
 *   VS-5  Andando con el GPS temblando, una lectura por segundo que cae a un lado y a otro de la calle (25 m a cada lado,
 *         con la precisión de 30 m que dice el GPS): cuenta.
 *
 * Por los caminos reales: el padre con sus hijos en AVENTURA, en inglés (como el spec 229), y las lecturas por el mapa con su
 * hora, como las trae un GPS (Position.timestamp). La llegada se mira en la ficha del tramo. El sensor emulado está a 3 km
 * del tramo: su lectura real, llegue cuando llegue, salta más deprisa de lo que nadie anda y no regala camino.
 *
 * ROJO ANTES QUE VERDE: con el tope fijo de 150 m caen VS-1, VS-3 y VS-4; con la velocidad sin el error de las dos lecturas,
 * VS-5; VS-2 pasa con las tres reglas.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
// Dos tramos de la Aventura1 (js/coordenadas-aventuras.js) con su recta de inicio a fin de más de 150 m y de más del 40 %
// de su camino: Av1-TR-10 (270 m de camino, 266 en recta) y Av1-TR-8 (644 m de camino, 590 en recta).
const TR10 = { id: 'Av1-TR-10', clave: 'padre-TR10' };
const TR8 = { id: 'Av1-TR-8', clave: 'padre-TR8' };
// Y uno recto: Av1-TR-13 (215 m de camino, 215 en recta).
const TR13 = { id: 'Av1-TR-13', clave: 'padre-TR13' };
const LEJOS = { latitude: 39.47959 + (3000 / 6371000) * (180 / Math.PI), longitude: -0.37583 }; // 3 km al norte del centro

/** Una lectura por el mapa, en `p`, con la hora `t` (ms) y la precisión que dice el GPS (m). */
const lectura = (page, p, t, precision = 5) => page.evaluate((x) => globalThis.funcionesMapa.procesarPosicionGPSParaAventura({ coords: { latitude: x.lat, longitude: x.lng, accuracy: x.precision }, timestamp: x.t }), { ...p, t, precision });

/** El punto `p` movido `metros` a la izquierda del rumbo de `a` a `b` (con metros negativos, a la derecha). */
function aUnLado(p, a, b, metros) {
  const grado = (1 / 6371000) * (180 / Math.PI); // los grados de latitud por metro, con el radio de calcularDistancia
  const porLng = grado / Math.cos((a.lat * Math.PI) / 180);
  const este = (b.lng - a.lng) / porLng;
  const norte = (b.lat - a.lat) / grado;
  const largo = Math.hypot(este, norte);
  return { lat: p.lat + (este / largo) * metros * grado, lng: p.lng - (norte / largo) * metros * porLng };
}
const llegadaEnLaFicha = (page, clave) => page.evaluate((c) => globalThis.estadoPadre?.pendingCompleciones?.[c]?.llegada === true, clave);
const hijosListos = (page) => page.waitForFunction(
  () => ['hijo2', 'hijo3', 'hijo4'].every((h) => globalThis.estadoPadre?.hijosInicializados?.has(h)),
  null, { timeout: 90_000 },
);

/** El padre real con sus hijos reales, en AVENTURA, en inglés, con el tramo activado y tomado por hijo2. */
async function prepararConElTramo(page, logs, id) {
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
  const r = await page.evaluate((i) => globalThis.mensajeria.despacharLocal({ tipo: 'NAVEGACION.CAMBIO_PARADA', datos: { idPunto: i } }), id);
  expect(r?.exito, `el tramo tiene que activarse: ${JSON.stringify(r)}`).toBe(true);
  await expect.poll(() => logs.some((l) => l.includes(`[hijo2][CAMBIO_PARADA] parada=${id} `)), { timeout: 10_000, message: 'hijo2 toma el tramo' }).toBe(true);
}

/** El camino del tramo, su longitud y lo que pide la llegada, y puntos a lo largo de él cada `paso` metros (sin el fin). */
const caminoDelTramo = (page, id, paso = null) => page.evaluate(async ({ id, paso }) => {
  const { puntosDelCamino, calcularDistancia } = await import('/js/utils.js');
  const el = globalThis.AVENTURA_PARADAS.find((c) => c.id === id);
  const puntos = puntosDelCamino(el);
  const tramos = [];
  let longitud = 0;
  for (let k = 0; k < puntos.length - 1; k++) {
    const d = calcularDistancia(puntos[k].lat, puntos[k].lng, puntos[k + 1].lat, puntos[k + 1].lng);
    tramos.push({ a: puntos[k], b: puntos[k + 1], desde: longitud, d });
    longitud += d;
  }
  const cada = [];
  if (paso) {
    for (let m = 0; m < longitud; m += paso) {
      const t = tramos.find((x) => m >= x.desde && m <= x.desde + x.d) || tramos.at(-1);
      const f = t.d > 0 ? (m - t.desde) / t.d : 0;
      cada.push({ lat: t.a.lat + (t.b.lat - t.a.lat) * f, lng: t.a.lng + (t.b.lng - t.a.lng) * f });
    }
  }
  return { inicio: el.inicio, fin: el.fin, longitud, exige: longitud * globalThis.__vv_config.GPS.RECORRIDO_MINIMO_TRAMO, cada };
}, { id, paso });

test.describe('VS — Los saltos del recorrido de un tramo se juzgan por su velocidad', () => {
  let logs;

  test.beforeEach(async ({ page, context }) => {
    test.setTimeout(150_000);
    // Antes del goto: sin esto, el watchPosition real que arranca al entrar en AVENTURA se queda colgado en Firefox.
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation(LEJOS);
    logs = [];
    page.on('console', (m) => logs.push(m.text()));
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
  });

  test('VS-1. Con el móvil en el bolsillo, el salto del inicio al final a paso humano cuenta', async ({ page }) => {
    await prepararConElTramo(page, logs, TR10.id);
    const c = await caminoDelTramo(page, TR10.id);
    let t = Date.now() + 5_000;
    await lectura(page, c.inicio, t);
    t += Math.round((c.longitud / 1.4) * 1000); // el tramo andado a 1,4 m/s, sin ninguna lectura por el camino
    await expect.poll(async () => { await lectura(page, c.fin, (t += 1_000)); return llegadaEnLaFicha(page, TR10.clave); },
      { timeout: 15_000, intervals: [300], message: `${Math.round(c.longitud)} m en ${Math.round(c.longitud / 1.4)} s: andando, la llegada cuenta` }).toBe(true);
  });

  test('VS-2. Control: el mismo salto en dos segundos es un fallo del GPS y no cuenta', async ({ page }) => {
    await prepararConElTramo(page, logs, TR10.id);
    const c = await caminoDelTramo(page, TR10.id);
    let t = Date.now() + 5_000;
    await lectura(page, c.inicio, t);
    t += 2_000;
    for (let k = 0; k < 4; k++) await lectura(page, c.fin, (t += 1_000));
    // VENTANA-OBSERVACION: que la llegada NO cuenta no admite poll; las lecturas ya están dadas y hijo2 las juzga al recibirlas
    await page.waitForTimeout(1_500);
    expect(await llegadaEnLaFicha(page, TR10.clave), 'saltar del inicio al final en dos segundos no es andar').toBe(false);
  });

  test('VS-3. En bici, a 25 km/h, con una lectura cada 30 s, cuenta', async ({ page }) => {
    await prepararConElTramo(page, logs, TR8.id);
    const paso = (25 / 3.6) * 30; // 208 m entre lecturas
    const c = await caminoDelTramo(page, TR8.id, paso);
    expect(c.cada.length, 'precondición: varias lecturas por el camino').toBeGreaterThan(2);
    let t = Date.now() + 5_000;
    for (const p of c.cada) { await lectura(page, p, t); t += 30_000; }
    await expect.poll(async () => { await lectura(page, c.fin, (t += 1_000)); return llegadaEnLaFicha(page, TR8.clave); },
      { timeout: 15_000, intervals: [300], message: `en bici, a 25 km/h (${Math.round(paso)} m cada 30 s), la llegada cuenta` }).toBe(true);
  });

  test('VS-4. En coche, a 50 km/h, con una lectura cada 5 s, no cuenta', async ({ page }) => {
    await prepararConElTramo(page, logs, TR8.id);
    const paso = (50 / 3.6) * 5; // 69 m entre lecturas
    const c = await caminoDelTramo(page, TR8.id, paso);
    expect(c.cada.length, 'precondición: varias lecturas por el camino').toBeGreaterThan(2);
    let t = Date.now() + 5_000;
    for (const p of c.cada) { await lectura(page, p, t); t += 5_000; }
    for (let k = 0; k < 4; k++) await lectura(page, c.fin, (t += 1_000));
    // VENTANA-OBSERVACION: que la llegada NO cuenta no admite poll; las lecturas ya están dadas y hijo2 las juzga al recibirlas
    await page.waitForTimeout(1_500);
    expect(await llegadaEnLaFicha(page, TR8.clave), 'en coche no se anda: la llegada no cuenta').toBe(false);
  });

  // Andando a 1,4 m/s, con una lectura por segundo que cae 25 m a un lado del camino y la siguiente 25 m al otro: dos
  // lecturas seguidas a 50 m en un segundo, que sin el error de las dos (30 m cada una) parecen 180 km/h.
  test('VS-5. Andando con el GPS temblando, una lectura por segundo a un lado y a otro de la calle, cuenta', async ({ page }) => {
    await prepararConElTramo(page, logs, TR13.id);
    const c = await caminoDelTramo(page, TR13.id, 1.4);
    expect(c.cada.length, 'precondición: una lectura por segundo, a 1,4 m/s').toBeGreaterThan(100);
    let t = Date.now() + 5_000;
    for (const [k, p] of c.cada.entries()) await lectura(page, aUnLado(p, c.inicio, c.fin, k % 2 === 0 ? 25 : -25), (t += 1_000), 30);
    await expect.poll(async () => { await lectura(page, c.fin, (t += 1_000), 30); return llegadaEnLaFicha(page, TR13.clave); },
      { timeout: 15_000, intervals: [300], message: 'andando, con el temblor del GPS, la llegada cuenta' }).toBe(true);
  });
});
