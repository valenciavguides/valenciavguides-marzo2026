/**
 * 13-gps-tramo-fix.spec.js
 *
 * Lo que el mapa mide de un tramo, y la llegada a él, que decide hijo2 con esas medidas. Usa datos reales de Av1-TR-1
 * (js/coordenadas-aventuras.js) y ejecuta las funciones reales de funciones-mapa.js y de hijo2 en un navegador real — no
 * mocks de la lógica bajo prueba.
 *
 * Contexto del bug: la distancia a un tramo se medía contra su punto de INICIO en vez de su punto de FIN
 * (coordsSiguiente = .coordenadas || .inicio || .fin, orden invertido). Efecto: la "llegada" a un tramo se daba casi al
 * empezar a caminarlo, no al terminarlo, lo que a su vez borraba la polyline del tramo prematuramente (bug 4) y podía
 * avanzar el progreso de la aventura sin haber llegado de verdad.
 *
 * LO QUE MIDE EL MAPA (sin hijo2: el mapa mide, y la llegada no la decide él)
 *
 *   GT-1  En el punto de FIN de Av1-TR-1, la distancia al destino es 0 (en el de INICIO es grande: DC-1).
 *   GT-2  En el último waypoint de Av1-TR-1, a 21,5 m del fin, la distancia al destino es la del fin, no 0: se mide
 *         contra .fin, nunca contra el último waypoint.
 *   GT-6  _siguienteIdElementoNavegable() apunta al elemento ACTIVO (paradaActual mismo), no al siguiente en el array —
 *         antes buscaba desde indiceActual+1, así que mientras una parada/tramo estaba activo pero aún no alcanzado
 *         físicamente, el GPS ya apuntaba al que venía después (nunca se detectaba la llegada real, incluida la parada 0
 *         al empezar).
 *   PD-1  Una precisión mala (>50 m) no descarta la lectura: la distancia se calcula igual.
 *   PM-1  Volver al camino (a su .inicio) limpia la polyline manual; PM-2, a 40 m del camino (junto a su .fin) no se toca.
 *   DC-1  En el punto de INICIO de un tramo, distanciaAlCamino ≈0 m mientras distanciaAlDestino se mantiene grande (bug 3
 *         del reporte de campo: el aviso de "fuera de rango" saltaba nada más empezar a caminar).
 *   DC-2  Sobre un waypoint intermedio (lejos de .inicio y .fin), distanciaAlCamino también da ~0 m.
 *   DC-3  Para una PARADA (no tramo), distanciaAlCamino coincide siempre con distanciaAlDestino.
 *
 * LA LLEGADA AL TRAMO, QUE DECIDE HIJO2 (el padre con sus hijos en AVENTURA y el tramo activado por su cambio de parada;
 * la llegada se cuenta en los NAVEGACION.LLEGADA_DETECTADA que hijo2 le manda al padre)
 *
 *   GT-3  Tras un rodeo, la primera lectura en el fin no da la llegada y la segunda sí; nunca un CAMBIO_PARADA directo.
 *   GT-4  Una tercera lectura en el mismo punto no la vuelve a dar.
 *   PD-2/PD-3  Dos lecturas en el fin con precisión peor que 50 m no la dan; dos buenas, sí.
 *   PD-4  Ventana deslizante: dos lecturas dentro del radio NO seguidas (con una fuera entre medias) la dan.
 *   TR-1  Sin haber recorrido nada, estar en .fin no basta: la llegada a un tramo exige además haber recorrido el 40 %
 *         de su camino (recorridoSuficiente, que mide el mapa).
 *   TR-2  Tras caminar el camino oficial (inicio→waypoints) de verdad, sí.
 *   TR-3  Tras un rodeo que NO sigue los waypoints oficiales (obras, calle cortada) pero cubre distancia real
 *         equivalente, también — el requisito es distancia recorrida, no seguir el trazado exacto.
 *
 * La llegada al inicio (tipo 'inicio', la parada 0) la cubren los specs 32 y 169; la de una parada, el 21.
 *
 * GT-3, GT-4, PD-2/PD-3 y PD-4 acumulan distancia con simularRodeoPorObras() antes de su comprobación real — no es lo
 * que prueban, pero hace falta satisfacer el requisito de TR-* para que su propia lectura en .fin pueda dar la llegada.
 * Las lecturas del rodeo quedan siempre a más de 86 m de .fin, fuera del radio de llegada: cada test empieza las suyas
 * sin ninguna lectura dentro en la ventana de hijo2. El camino oficial (simularCaminataOficial) es el de TR-2.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

// Datos reales de js/coordenadas-aventuras.js — Av1-TR-1 (Torres de Serranos → Plaza de la
// Crida). Distancia inicio↔fin ≈120m, muy por encima de cualquier tolerancia GPS real,
// así que discrimina con margen si el fix mide contra el punto correcto.
const TRAMO = {
  id: 'Av1-TR-1',
  tipo: 'tramo',
  inicio: { lat: 39.47876, lng: -0.37626 },
  waypoints: [
    { lat: 39.47905, lng: -0.37613 },
    { lat: 39.479341, lng: -0.376408 },
    { lat: 39.4795, lng: -0.37621 },
    { lat: 39.47943, lng: -0.37597 },
  ],
  fin: { lat: 39.47959, lng: -0.37583 },
};

async function esperarPipelineListo(page) {
  await page.waitForFunction(
    () => typeof globalThis.funcionesMapa?.procesarPosicionGPSParaAventura === 'function'
      && typeof globalThis.__cargarDatosAventuraDiferidos === 'function',
    null,
    { timeout: 15_000 }
  ).catch(() => { /* el test reportará el fallo real vía prep.tieneFunciones */ });
}

async function prepararEscenarioTramo(page) {
  await esperarPipelineListo(page);
  return page.evaluate(async (tramo) => {
    globalThis.aventuraSeleccionada = 'Aventura1';
    globalThis.idiomaSeleccionado = 'es';
    if (typeof globalThis.__cargarDatosAventuraDiferidos === 'function') {
      await globalThis.__cargarDatosAventuraDiferidos();
    }

    // AVENTURA_PARADAS: mismo lazy-init que usa manejarCambiarParada() cuando el
    // array todavía no está poblado — necesario para que procesarPosicionGPSParaAventura
    // pueda encontrar el tramo por id.
    if (!globalThis.AVENTURA_PARADAS?.length && globalThis.__vv_DATOS_AVENTURAS?.Aventura1) {
      const coords = globalThis.__vv_DATOS_AVENTURAS.Aventura1['coordenadas-hijo2.html']?.coordenadas;
      if (coords?.length) globalThis.AVENTURA_PARADAS = coords;
    }

    const fm = globalThis.funcionesMapa;
    // Modo AVENTURA (reset completo) y luego fijar paradaActual='Av1-TR-1' — el
    // tramo YA es el elemento activo (su audio ya se habría pedido a hijo3 en un
    // CAMBIO_PARADA real), así que _siguienteIdElementoNavegable() debe resolverlo
    // a sí mismo, no al que viene después (ver el fix del off-by-one en
    // _siguienteIdElementoNavegable, js/funciones-mapa.js).
    if (typeof fm?.limpiarPorEstado === 'function') {
      fm.limpiarPorEstado({ modo: 'aventura', resetCompleto: true });
      fm.limpiarPorEstado({ modo: 'aventura', paradaActual: 'Av1-TR-1' });
      // El elemento activo es el del padre, su dueño, que el mapa usa para medir (K-74): se le pone también ahí,
      // como tras un CAMBIO_PARADA real (el mismo atajo del arnés que el spec 20).
      const { DATOS_PADRE } = await import('/js/aventuras-ID-padre.js');
      globalThis.estadoPadre.elementoActual = DATOS_PADRE.Aventura1.es.elementosIDpadre.find((e) => (e.parada_id || e.tramo_id) === 'Av1-TR-1') || null;
    }

    return {
      tieneFunciones: !!fm?.procesarPosicionGPSParaAventura,
      totalParadas: globalThis.AVENTURA_PARADAS?.length || 0,
      tramoEncontrado: !!globalThis.AVENTURA_PARADAS?.find(p => p.id === tramo.id),
    };
  }, TRAMO);
}

// La hora de cada lectura, como la trae un GPS de verdad (Position.timestamp): 30 s entre una y la siguiente, el paso de
// quien anda. El recorrido de un tramo juzga cada salto por su velocidad (CONFIG.GPS.RECORRIDO_VELOCIDAD_MAXIMA_KMH).
let horaDeLaLectura = Date.now();
async function enviarLecturaGPS(page, coords, accuracy = 5) {
  horaDeLaLectura += 30_000;
  await page.evaluate(async ({ coords, accuracy, timestamp }) => {
    await globalThis.funcionesMapa.procesarPosicionGPSParaAventura({
      coords: { latitude: coords.lat, longitude: coords.lng, accuracy },
      timestamp,
    });
  }, { coords, accuracy, timestamp: horaDeLaLectura });
}

// Punto a una distancia y rumbo dados de un origen — mismo cálculo geodésico que
// 39-flujo-completo-parada-reto-tramo.spec.js, reutilizado aquí para el rodeo por obras.
function puntoADistancia(lat, lng, metros, rumboDeg) {
  const R = 6371000;
  const brng = rumboDeg * Math.PI / 180;
  const lat1 = lat * Math.PI / 180, lng1 = lng * Math.PI / 180;
  const lat2 = Math.asin(Math.sin(lat1) * Math.cos(metros / R) + Math.cos(lat1) * Math.sin(metros / R) * Math.cos(brng));
  const lng2 = lng1 + Math.atan2(Math.sin(brng) * Math.sin(metros / R) * Math.cos(lat1), Math.cos(metros / R) - Math.sin(lat1) * Math.sin(lat2));
  return { lat: lat2 * 180 / Math.PI, lng: lng2 * 180 / Math.PI };
}

// Camina inicio→wp1→wp2→wp3→wp4 de verdad (no incluye .fin — eso lo manda cada test por su
// cuenta como parte de lo que realmente comprueba). Acumula prácticamente el 100% de la
// longitud real del tramo, muy por encima del 40% exigido — satisface el requisito nuevo
// de distancia recorrida sin ser en sí mismo lo que cada test comprueba.
async function simularCaminataOficial(page, tramo) {
  for (const punto of [tramo.inicio, ...tramo.waypoints]) {
    await enviarLecturaGPS(page, punto);
    await page.waitForTimeout(50);
  }
}

function rumboEntre(lat1, lng1, lat2, lng2) {
  const φ1 = lat1 * Math.PI / 180, φ2 = lat2 * Math.PI / 180, Δλ = (lng2 - lng1) * Math.PI / 180;
  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
}

// Rodeo que NO sigue ningún waypoint oficial — 4 saltos de 40m en línea recta, en el rumbo
// exactamente opuesto a .fin desde .inicio, así la distancia a .fin crece sin parar en
// cada paso (nunca se acerca lo bastante como para contaminar la ventana deslizante de
// llegada de los tests que lo usan antes de sus propias lecturas). Acumula 3 saltos reales
// de 40m = 120m (el primer punto no cuenta — no hay posición previa de la que medir un
// salto), muy por encima de los ~57m que exige Av1-TR-1 (40% de su longitud real, 142m).
// Reproduce un rodeo real por obras/calle cortada: nunca pasa por el camino oficial y aun
// así cubre distancia real equivalente.
async function simularRodeoPorObras(page, tramo) {
  const rumboAFin = rumboEntre(tramo.inicio.lat, tramo.inicio.lng, tramo.fin.lat, tramo.fin.lng);
  const rumboOpuesto = (rumboAFin + 180) % 360;
  let punto = tramo.inicio;
  for (let i = 0; i < 4; i++) {
    punto = puntoADistancia(punto.lat, punto.lng, 40, rumboOpuesto);
    await enviarLecturaGPS(page, punto);
    await page.waitForTimeout(50);
  }
}

// El log de cada lectura del mapa: «Distancia a <id>: <al destino>m (camino: <al camino>m, tolerancia: <n>m)».
const LOG_DISTANCIA_RE = /Distancia a ([\w-]+): (\d+)m \(camino: (\d+)m, tolerancia: (\d+)m\)/;

test.describe('GT — Lo que el mapa mide de un tramo (sin hijo2)', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
  });

  /** Una lectura en `punto` y la distancia al destino que el mapa mide en ella, de su log. */
  const distanciaAlDestinoEn = async (page, punto) => {
    const logs = [];
    const escuchar = (msg) => logs.push(msg.text());
    page.on('console', escuchar);
    await enviarLecturaGPS(page, punto);
    await expect.poll(() => logs.some((l) => l.includes(`Distancia a ${TRAMO.id}:`)), { timeout: 5_000, message: 'el mapa mide la lectura' }).toBe(true);
    page.off('console', escuchar);
    const m = LOG_DISTANCIA_RE.exec(logs.find((l) => l.includes(`Distancia a ${TRAMO.id}:`)));
    expect(m, 'el log de la distancia tiene su formato').toBeTruthy();
    return Number(m[2]);
  };

  test('GT-1. En el fin de Av1-TR-1, la distancia al destino es 0', async ({ page }) => {
    const prep = await prepararEscenarioTramo(page);
    expect(!prep.tieneFunciones || !prep.tramoEncontrado, `Precondición no disponible: ${JSON.stringify(prep)}`).toBe(false);
    expect(await distanciaAlDestinoEn(page, TRAMO.fin), 'en el punto de FIN del tramo').toBe(0);
  });

  test('GT-2. En el último waypoint, la distancia al destino es la del fin (21,5 m), no 0', async ({ page }) => {
    // El último waypoint de Av1-TR-1 está a 21,5 m del fin: si el mapa midiera contra el último waypoint, aquí daría 0.
    const prep = await prepararEscenarioTramo(page);
    expect(!prep.tieneFunciones || !prep.tramoEncontrado, `Precondición no disponible: ${JSON.stringify(prep)}`).toBe(false);
    const d = await distanciaAlDestinoEn(page, TRAMO.waypoints.at(-1));
    expect(d, 'se mide contra .fin, no contra el último waypoint').toBeGreaterThanOrEqual(21);
    expect(d, 'y es la distancia al fin, redondeada hacia arriba').toBeLessThanOrEqual(23);
  });

  test('PD-1. Precisión GPS mala (>50m) ya no descarta la lectura: la distancia se calcula igual', async ({ page }) => {
    const logs = [];
    page.on('console', msg => logs.push(msg.text()));

    const prep = await prepararEscenarioTramo(page);
    expect(!prep.tieneFunciones || !prep.tramoEncontrado, `Precondición no disponible: ${JSON.stringify(prep)}`).toBe(false);

    await page.evaluate(async (tramo) => {
      await globalThis.funcionesMapa.procesarPosicionGPSParaAventura({
        coords: { latitude: tramo.fin.lat, longitude: tramo.fin.lng, accuracy: 120 },
      });
    }, TRAMO);
    await page.waitForTimeout(300);

    const logDistancia = logs.find(l => l.includes('Distancia a Av1-TR-1'));
    expect(logDistancia, `Con accuracy=120m la distancia debe seguir calculándose. Logs: ${JSON.stringify(logs.filter(l => /GPS|Distancia|precisión|Precisión/i.test(l)))}`).toBeTruthy();
  });

  test('GT-6. El GPS apunta al elemento activo (paradaActual), no al siguiente en el array', async ({ page }) => {
    const logs = [];
    page.on('console', msg => logs.push(msg.text()));

    await esperarPipelineListo(page);
    const prep = await page.evaluate(async () => {
      globalThis.aventuraSeleccionada = 'Aventura1';
      globalThis.idiomaSeleccionado = 'es';
      if (typeof globalThis.__cargarDatosAventuraDiferidos === 'function') {
        await globalThis.__cargarDatosAventuraDiferidos();
      }
      if (!globalThis.AVENTURA_PARADAS?.length && globalThis.__vv_DATOS_AVENTURAS?.Aventura1) {
        const coords = globalThis.__vv_DATOS_AVENTURAS.Aventura1['coordenadas-hijo2.html']?.coordenadas;
        if (coords?.length) globalThis.AVENTURA_PARADAS = coords;
      }
      const fm = globalThis.funcionesMapa;
      // paradaActual = 'Av1-P-0' simula el estado real nada más empezar la aventura:
      // la parada 0 ya es el elemento activo (su audio ya se pidió a hijo3), pero el
      // usuario todavía no ha llegado físicamente. El GPS debe apuntar a P-0 mismo.
      if (typeof fm?.limpiarPorEstado === 'function') {
        fm.limpiarPorEstado({ modo: 'aventura', resetCompleto: true });
        fm.limpiarPorEstado({ modo: 'aventura', paradaActual: 'Av1-P-0' });
        // El elemento activo es el del padre, su dueño, que el mapa usa para medir (K-74): se le pone también ahí,
        // como tras un CAMBIO_PARADA real (el mismo atajo del arnés que el spec 20).
        const { DATOS_PADRE } = await import('/js/aventuras-ID-padre.js');
        globalThis.estadoPadre.elementoActual = DATOS_PADRE.Aventura1.es.elementosIDpadre.find((e) => (e.parada_id || e.tramo_id) === 'Av1-P-0') || null;
      }
      return { tieneFunciones: !!(fm?.procesarPosicionGPSParaAventura), totalParadas: globalThis.AVENTURA_PARADAS?.length || 0 };
    });
    expect(!prep.tieneFunciones || !prep.totalParadas, `Precondición no disponible: ${JSON.stringify(prep)}`).toBe(false);

    // Posición lejana (no importa la exacta, solo que dispare el log de distancia)
    await page.evaluate(async () => {
      await globalThis.funcionesMapa.procesarPosicionGPSParaAventura({
        coords: { latitude: 39.4750, longitude: -0.3750, accuracy: 5 },
      });
    });
    await page.waitForTimeout(300);

    const logDistancia = logs.find(l => l.includes('Distancia a Av1-'));
    expect(logDistancia, `No se encontró ningún log de distancia. Logs GPS: ${JSON.stringify(logs.filter(l => /GPS|Distancia/i.test(l)))}`).toBeTruthy();
    expect(logDistancia, `El GPS debía apuntar a Av1-P-0 (el elemento activo), no al siguiente en el array: "${logDistancia}"`).toContain('Distancia a Av1-P-0');
  });

  // PM — La polyline manual (botón ubicación, siempre verde) se quita al volver al camino del tramo, dentro del
  // círculo naranja (CONFIG.GPS.RADIO_LLEGADA_M, 15 m), y a más distancia no se toca. A mitad del camino, con el padre
  // y sus hijos, lo mide el spec 230 (CN-4). La línea se dibuja aquí con dibujarPolylineNavegacion(): para quitarla no
  // cuenta su destino, sino la distancia al camino.
  test('PM-1. Volver al camino (a su .inicio) limpia la polyline manual', async ({ page }) => {
    const logs = [];
    page.on('console', msg => logs.push(msg.text()));

    const prep = await prepararEscenarioTramo(page);
    expect(!prep.tieneFunciones || !prep.tramoEncontrado, `Precondición no disponible: ${JSON.stringify(prep)}`).toBe(false);

    await page.evaluate(async (tramo) => {
      const { dibujarPolylineNavegacion } = await import('/js/funciones-mapa.js');
      await dibujarPolylineNavegacion({
        origen: tramo.fin,
        destino: tramo.inicio,
        opciones: { color: '#3eff3f', opacity: 0.8, dashArray: '0, 2' },
      });
    }, TRAMO);

    // Lectura en .inicio: en el camino, dentro del círculo naranja — debe limpiar la polyline manual.
    await page.evaluate(async (tramo) => {
      await globalThis.funcionesMapa.procesarPosicionGPSParaAventura({
        coords: { latitude: tramo.inicio.lat, longitude: tramo.inicio.lng, accuracy: 5 },
      });
    }, TRAMO);
    await page.waitForTimeout(300);

    const huboLimpieza = logs.some(l => l.includes('dentro del círculo naranja: removiendo polyline manual de navegación'));
    expect(huboLimpieza, 'Volver de verdad al camino (a su .inicio) debe limpiar la polyline manual').toBe(true);
  });

  test('PM-2. A 40 m del camino (al este de su .fin) la polyline manual no se toca', async ({ page }) => {
    const logs = [];
    page.on('console', msg => logs.push(msg.text()));

    const prep = await prepararEscenarioTramo(page);
    expect(!prep.tieneFunciones || !prep.tramoEncontrado, `Precondición no disponible: ${JSON.stringify(prep)}`).toBe(false);

    await page.evaluate(async (tramo) => {
      const { dibujarPolylineNavegacion } = await import('/js/funciones-mapa.js');
      await dibujarPolylineNavegacion({
        origen: tramo.fin,
        destino: tramo.inicio,
        opciones: { color: '#3eff3f', opacity: 0.8, dashArray: '0, 2' },
      });
    }, TRAMO);

    // A 40 m al este de .fin, a más de 15 m de todo el camino: no debe quitar la línea que el usuario acaba de pedir.
    const fuera = puntoADistancia(TRAMO.fin.lat, TRAMO.fin.lng, 40, 90);
    const alCamino = await page.evaluate(async ({ p, tramo }) => {
      const { puntoMasCercanoEnLinea, puntosDelCamino, calcularDistancia } = await import('/js/utils.js');
      const c = puntoMasCercanoEnLinea(p, puntosDelCamino(tramo));
      return calcularDistancia(p.lat, p.lng, c.lat, c.lng);
    }, { p: fuera, tramo: TRAMO });
    expect(alCamino, 'precondición: el punto está a más de 15 m del camino').toBeGreaterThan(15);
    await enviarLecturaGPS(page, fuera);
    await page.waitForTimeout(300);

    const huboLimpieza = logs.some(l => l.includes('removiendo polyline manual de navegación'));
    expect(huboLimpieza, 'A 40 m del camino, la polyline manual debe permanecer').toBe(false);
  });

  // DC — distanciaAlCamino: la distancia al camino real (inicio→waypoints→fin), separada
  // de distanciaAlDestino (siempre contra .fin), usada solo para decidir el aviso de
  // "fuera de rango" en tramos. Cubre el bug 3 reportado por el usuario: en Av1-TR-1 el
  // punto de INICIO ya está a ~99m en línea recta del .fin, muy por encima de la
  // tolerancia calculada (~61m) — con distanciaAlDestino el usuario aparecía "fuera de
  // rango" nada más empezar a caminar. distanciaAlCamino, al proyectar sobre el camino
  // real, debe dar ~0m en ese mismo punto.
  test('DC-1. En el punto de INICIO de un tramo, distanciaAlCamino ≈0 mientras distanciaAlDestino se mantiene grande', async ({ page }) => {
    const logs = [];
    page.on('console', msg => logs.push(msg.text()));

    const prep = await prepararEscenarioTramo(page);
    expect(!prep.tieneFunciones || !prep.tramoEncontrado, `Precondición no disponible: ${JSON.stringify(prep)}`).toBe(false);

    await page.evaluate(async (tramo) => {
      await globalThis.funcionesMapa.procesarPosicionGPSParaAventura({
        coords: { latitude: tramo.inicio.lat, longitude: tramo.inicio.lng, accuracy: 5 },
      });
    }, TRAMO);
    await page.waitForTimeout(300);

    const logDistancia = logs.find(l => l.includes('Distancia a Av1-TR-1'));
    expect(logDistancia, `No se encontró el log de distancia. Logs: ${JSON.stringify(logs.filter(l => /Distancia/i.test(l)))}`).toBeTruthy();

    const m = LOG_DISTANCIA_RE.exec(logDistancia);
    expect(m, `El log no tiene el formato esperado: "${logDistancia}"`).toBeTruthy();
    const [, , distanciaAlDestino, distanciaAlCamino] = m;
    expect(Number(distanciaAlCamino), `En el punto de inicio, distanciaAlCamino debe ser ~0m (medido: ${distanciaAlCamino}m)`).toBeLessThan(5);
    expect(Number(distanciaAlDestino), `distanciaAlDestino en el inicio debe seguir siendo grande, sin tocar (medido: ${distanciaAlDestino}m)`).toBeGreaterThan(80);
  });

  test('DC-2. Cerca de un waypoint intermedio (lejos de .fin), distanciaAlCamino es pequeña', async ({ page }) => {
    const logs = [];
    page.on('console', msg => logs.push(msg.text()));

    const prep = await prepararEscenarioTramo(page);
    expect(!prep.tieneFunciones || !prep.tramoEncontrado, `Precondición no disponible: ${JSON.stringify(prep)}`).toBe(false);

    // Segundo waypoint de Av1-TR-1 — a medio camino, lejos tanto de .inicio como de .fin.
    const wp = TRAMO.waypoints[1];
    await page.evaluate(async (coords) => {
      await globalThis.funcionesMapa.procesarPosicionGPSParaAventura({
        coords: { latitude: coords.lat, longitude: coords.lng, accuracy: 5 },
      });
    }, wp);
    await page.waitForTimeout(300);

    const logDistancia = logs.find(l => l.includes('Distancia a Av1-TR-1'));
    expect(logDistancia, `No se encontró el log de distancia. Logs: ${JSON.stringify(logs.filter(l => /Distancia/i.test(l)))}`).toBeTruthy();

    const m = LOG_DISTANCIA_RE.exec(logDistancia);
    expect(m, `El log no tiene el formato esperado: "${logDistancia}"`).toBeTruthy();
    const [, , , distanciaAlCamino] = m;
    // Se está de pie exactamente sobre un punto del camino: la proyección debe caer ~0m.
    expect(Number(distanciaAlCamino), `Sobre un waypoint, distanciaAlCamino debe ser ~0m (medido: ${distanciaAlCamino}m)`).toBeLessThan(5);
  });

  test('DC-3. Para una PARADA (no tramo), distanciaAlCamino coincide siempre con distanciaAlDestino', async ({ page }) => {
    const logs = [];
    page.on('console', msg => logs.push(msg.text()));

    await esperarPipelineListo(page);
    const prep = await page.evaluate(async () => {
      globalThis.aventuraSeleccionada = 'Aventura1';
      globalThis.idiomaSeleccionado = 'es';
      if (typeof globalThis.__cargarDatosAventuraDiferidos === 'function') {
        await globalThis.__cargarDatosAventuraDiferidos();
      }
      if (!globalThis.AVENTURA_PARADAS?.length && globalThis.__vv_DATOS_AVENTURAS?.Aventura1) {
        const coords = globalThis.__vv_DATOS_AVENTURAS.Aventura1['coordenadas-hijo2.html']?.coordenadas;
        if (coords?.length) globalThis.AVENTURA_PARADAS = coords;
      }
      const fm = globalThis.funcionesMapa;
      // Av1-P-1 es una parada normal (tipo:"parada"), no un tramo — su .coordenadas
      // coincide con Av1-TR-1.fin en los datos reales.
      if (typeof fm?.limpiarPorEstado === 'function') {
        fm.limpiarPorEstado({ modo: 'aventura', resetCompleto: true });
        fm.limpiarPorEstado({ modo: 'aventura', paradaActual: 'Av1-P-1' });
        // El elemento activo es el del padre, su dueño, que el mapa usa para medir (K-74): se le pone también ahí,
        // como tras un CAMBIO_PARADA real (el mismo atajo del arnés que el spec 20).
        const { DATOS_PADRE } = await import('/js/aventuras-ID-padre.js');
        globalThis.estadoPadre.elementoActual = DATOS_PADRE.Aventura1.es.elementosIDpadre.find((e) => (e.parada_id || e.tramo_id) === 'Av1-P-1') || null;
      }
      return {
        tieneFunciones: !!fm?.procesarPosicionGPSParaAventura,
        av1P1Encontrada: !!globalThis.AVENTURA_PARADAS?.find(p => p.id === 'Av1-P-1'),
      };
    });
    expect(!prep.tieneFunciones || !prep.av1P1Encontrada, `Precondición no disponible: ${JSON.stringify(prep)}`).toBe(false);

    // Posición lejana arbitraria (el propio inicio de Av1-TR-1) — lo único que importa
    // es que NO coincida con Av1-P-1, para que distanciaAlDestino sea > 0 y discrimine.
    await page.evaluate(async (tramo) => {
      await globalThis.funcionesMapa.procesarPosicionGPSParaAventura({
        coords: { latitude: tramo.inicio.lat, longitude: tramo.inicio.lng, accuracy: 5 },
      });
    }, TRAMO);
    await page.waitForTimeout(300);

    const logDistancia = logs.find(l => l.includes('Distancia a Av1-P-1'));
    expect(logDistancia, `No se encontró el log de distancia. Logs: ${JSON.stringify(logs.filter(l => /Distancia/i.test(l)))}`).toBeTruthy();

    const m = LOG_DISTANCIA_RE.exec(logDistancia);
    expect(m, `El log no tiene el formato esperado: "${logDistancia}"`).toBeTruthy();
    const [, , distanciaAlDestino, distanciaAlCamino] = m;
    expect(Number(distanciaAlDestino), 'La distancia debe ser significativa para que la comparación discrimine').toBeGreaterThan(50);
    expect(distanciaAlCamino, `En una parada, distanciaAlCamino no debe divergir de distanciaAlDestino (destino=${distanciaAlDestino}m, camino=${distanciaAlCamino}m)`).toBe(distanciaAlDestino);
  });
});

test.describe('GT — La llegada al tramo, que decide hijo2', () => {
  let logs;

  test.beforeEach(async ({ page, context }) => {
    // Antes del goto: el GPS real se enciende al entrar en AVENTURA. El sensor emulado está en el inicio del tramo, en
    // su camino: lo que mande no da ninguna llegada.
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: TRAMO.inicio.lat, longitude: TRAMO.inicio.lng });
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
    logs = [];
    page.on('console', (msg) => logs.push(msg.text()));

    await page.evaluate(async () => {
      globalThis.aventuraSeleccionada = 'Aventura1';
      globalThis.idiomaSeleccionado = 'es';
      if (typeof globalThis.__cargarDatosAventuraDiferidos === 'function') await globalThis.__cargarDatosAventuraDiferidos();
      if (!globalThis.AVENTURA_PARADAS?.length) {
        const coords = globalThis.__vv_DATOS_AVENTURAS?.Aventura1?.['coordenadas-hijo2.html']?.coordenadas;
        if (coords?.length) globalThis.AVENTURA_PARADAS = coords;
      }
    });
    await cargarHijosDelPadre(page);
    await page.waitForFunction(() => ['hijo2', 'hijo3', 'hijo4'].every((h) => globalThis.estadoPadre?.hijosInicializados?.has(h)), null, { timeout: 90_000 });
    await page.evaluate(() => globalThis.mensajeria.despacharLocal({ tipo: 'SISTEMA.CAMBIO_MODO', datos: { modo: 'aventura' } }));
    await expect.poll(() => page.evaluate(() => globalThis.estadoPadre.modo?.actual), { timeout: 15_000 }).toBe('aventura');
    // Las llegadas que hijo2 le manda al padre.
    await page.evaluate(() => {
      globalThis.__llegadasDeHijo2 = [];
      globalThis.addEventListener('message', (e) => {
        if (e.data?.origen === 'hijo2' && e.data?.tipo === 'NAVEGACION.LLEGADA_DETECTADA') globalThis.__llegadasDeHijo2.push(e.data.datos?.idPunto ?? null);
      });
    });
    const cambio = await page.evaluate((i) => globalThis.mensajeria.despacharLocal({ tipo: 'NAVEGACION.CAMBIO_PARADA', datos: { idPunto: i } }), TRAMO.id);
    expect(cambio?.exito, `el tramo tiene que activarse: ${JSON.stringify(cambio)}`).toBe(true);
    // hijo2 dice en su log que ha tomado el elemento, después de tomarlo: desde ahí mide las lecturas contra el tramo.
    await expect.poll(() => logs.some((l) => l.includes(`[hijo2][CAMBIO_PARADA] parada=${TRAMO.id} tipo=tramo`)),
      { timeout: 10_000, message: 'hijo2 toma el tramo' }).toBe(true);
  });

  const llegadas = (page) => page.evaluate((id) => (globalThis.__llegadasDeHijo2 || []).filter((x) => x === id).length, TRAMO.id);
  /** Que una llegada NO llega no admite poll: se le da a hijo2 el tiempo de juzgar las lecturas ya dadas. */
  const sinLlegada = async (page, motivo) => {
    // VENTANA-OBSERVACION: hijo2 juzga cada lectura al recibirla; medio segundo cubre la ida y la vuelta del bus
    await page.waitForTimeout(500);
    expect(await llegadas(page), motivo).toBe(0);
  };
  const conLlegada = (page, motivo) => expect.poll(() => llegadas(page), { timeout: 10_000, message: motivo }).toBeGreaterThan(0);

  test('GT-3. Tras un rodeo, la primera lectura en el fin no da la llegada y la segunda sí; nunca un CAMBIO_PARADA directo', async ({ page }) => {
    await simularRodeoPorObras(page, TRAMO);
    await enviarLecturaGPS(page, TRAMO.fin);
    await sinLlegada(page, 'la primera lectura en el fin, sola, no da la llegada (dos de las cuatro últimas)');
    await enviarLecturaGPS(page, TRAMO.fin);
    await conLlegada(page, 'la segunda lectura en el fin la da');
    // El atajo antiguo ("Activando parada secuencial") mandaba CAMBIO_PARADA sin pasar
    // por el sistema pending — no debe volver a aparecer bajo ningún caso.
    expect(logs.some((l) => l.includes('Activando parada secuencial')), 'El atajo GPS→CAMBIO_PARADA directo (sin gate de pending) no debe existir').toBe(false);
  });

  test('GT-4. Una tercera lectura en el mismo punto no vuelve a dar la llegada', async ({ page }) => {
    await simularRodeoPorObras(page, TRAMO);
    for (let i = 0; i < 2; i++) await enviarLecturaGPS(page, TRAMO.fin);
    await conLlegada(page, 'dos lecturas en el fin dan la llegada');
    await enviarLecturaGPS(page, TRAMO.fin);
    // VENTANA-OBSERVACION: que no llega una segunda llegada no admite poll; hijo2 ya ha juzgado la tercera lectura
    await page.waitForTimeout(500);
    expect(await llegadas(page), 'la llegada se da una vez').toBe(1);
  });

  test('PD-2/PD-3. Dos lecturas en el fin con precisión peor que 50 m no dan la llegada; dos buenas, sí', async ({ page }) => {
    await simularRodeoPorObras(page, TRAMO);
    // Con un círculo de error de ±90 m la posición real puede estar en cualquier punto de él: el mapa la manda con
    // `fiable: false`, y hijo2 no saca de ella la llegada (CONFIG.GPS.PRECISION_MINIMA).
    for (let i = 0; i < 2; i++) await enviarLecturaGPS(page, TRAMO.fin, 90);
    await sinLlegada(page, 'PD-2: dos lecturas de ±90 m no dan la llegada');
    for (let i = 0; i < 2; i++) await enviarLecturaGPS(page, TRAMO.fin, 5);
    await conLlegada(page, 'PD-3: dos lecturas de ±5 m sí la dan');
  });

  test('PD-4. Ventana deslizante: dos lecturas dentro del radio NO seguidas (con una fuera entre medias) dan la llegada', async ({ page }) => {
    // Sustituye al diseño anterior ("2 SEGUIDAS", que reiniciaba el contador entero al salir de radio una sola vez),
    // tras un reporte de campo real: GPS urbano oscilando alrededor del radio nunca daba 2 lecturas seguidas (ver
    // 21-llegada-ruido-gps.spec.js para la reproducción con una parada).
    await simularRodeoPorObras(page, TRAMO);
    await enviarLecturaGPS(page, TRAMO.fin);     // dentro: una de una
    await enviarLecturaGPS(page, TRAMO.inicio);  // fuera: una de dos
    await sinLlegada(page, 'con una sola lectura dentro del radio (de dos) todavía no');
    await enviarLecturaGPS(page, TRAMO.fin);     // dentro otra vez: dos de tres, no seguidas
    await conLlegada(page, 'dos de las últimas cuatro dentro del radio la dan, aunque no sean consecutivas');
  });

  test('TR-1. Sin haber recorrido nada, estar en .fin no basta para dar la llegada', async ({ page }) => {
    // Sin simularCaminataOficial/simularRodeoPorObras: dos lecturas directas en .fin, exactamente el patrón que sin el
    // requisito de distancia recorrida sí la daba.
    await enviarLecturaGPS(page, TRAMO.fin);
    await enviarLecturaGPS(page, TRAMO.fin);
    await sinLlegada(page, 'sin distancia recorrida, la llegada no se da aunque la posición esté justo en .fin');
  });

  test('TR-2. Tras caminar el camino oficial (inicio→waypoints) de verdad, la llegada sí se da', async ({ page }) => {
    await simularCaminataOficial(page, TRAMO);
    await enviarLecturaGPS(page, TRAMO.fin);
    await enviarLecturaGPS(page, TRAMO.fin);
    await conLlegada(page, 'tras caminar el camino oficial, la llegada en .fin se da');
  });

  test('TR-3. Tras un rodeo que no sigue los waypoints oficiales pero cubre distancia real equivalente, la llegada también se da', async ({ page }) => {
    await simularRodeoPorObras(page, TRAMO);
    await enviarLecturaGPS(page, TRAMO.fin);
    await enviarLecturaGPS(page, TRAMO.fin);
    await conLlegada(page, 'el requisito es distancia recorrida real, no seguir el trazado exacto');
  });
});
