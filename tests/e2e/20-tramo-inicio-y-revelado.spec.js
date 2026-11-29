/**
 * 20-tramo-inicio-y-revelado.spec.js
 *
 * Cobertura del diseño de visibilidad del trazado persistente en AVENTURA
 * (docs/GUIA-COMPLETA.md §4.5): se revela siempre de inmediato al activarse el elemento
 * (parada o tramo, cerca o lejos de verdad), nunca se oculta por distancia, y la única
 * forma de ocultarlo es pulsar btn-ubicacion — que dibuja una línea manual hasta el punto
 * del camino más cercano. Volver al camino, dentro del círculo naranja, limpia esa línea
 * y revela el trazado persistente de nuevo.
 *
 *   PC-1  Con un TRAMO activo, la polyline verde manual (botón ubicación,
 *         NAVEGACION.MOSTRAR_UBICACION_POLYLINE) va hasta el punto de su camino más cercano al
 *         usuario, no hasta el punto de inicio de la aventura (Torres de Serranos, P-0). El destino
 *         lo decide el padre, con el elemento en el que está el usuario y su propia tabla de
 *         coordenadas: _resolverCoordenadasElemento() proyecta al usuario sobre el camino del
 *         tramo (puntosDelCamino y puntoMasCercanoEnLinea, js/utils.js), porque un tramo no tiene
 *         `.coordenadas` (solo `.inicio`/`.fin`/`.waypoints`); sin eso, todo tramo caería al punto
 *         de inicio de la aventura (`_coordenadasDelInicio()`).
 *   RV-1  El trazado se revela sin depender de ninguna lectura GPS — completarCambioParada()
 *         llama a revelarNavegacion() sin condición al activar el elemento.
 *   RV-2  Una vez revelado, el trazado permanece visible aunque el usuario esté lejos de
 *         .inicio y de todo el camino — ya no existe ningún ocultado automático por
 *         distancia (el sistema de "cerca/lejos" con ventana deslizante se eliminó).
 *   PL-1  Pulsar el botón de ubicación (dibujarPolylineNavegacion) oculta el trazado
 *         persistente de inmediato — la única señal visible mientras se muestra la línea
 *         manual debe ser ella misma y su propia diana de destino.
 *   PL-2  Mientras la línea manual está activa, a más de 15 m del camino (junto a un
 *         waypoint o junto a .fin) no se limpia la línea ni se revela el trazado.
 *   PL-3  Volver al camino (a su .inicio) con la línea manual activa SÍ la limpia y revela el
 *         trazado persistente de nuevo; a mitad del camino lo mide el spec 230.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

// Mismos datos reales de Av1-TR-1 que usa 13-gps-tramo-fix.spec.js.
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
const R_TIERRA = 6371000; // el radio de la Tierra de calcularDistancia (js/utils.js)
/** Un punto a `norte` metros al norte y `este` metros al este de `p`. */
const desplazar = (p, norte, este) => ({
  lat: p.lat + (norte / R_TIERRA) * (180 / Math.PI),
  lng: p.lng + (este / (R_TIERRA * Math.cos((p.lat * Math.PI) / 180))) * (180 / Math.PI),
});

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
    if (!globalThis.AVENTURA_PARADAS?.length && globalThis.__vv_DATOS_AVENTURAS?.Aventura1) {
      const coords = globalThis.__vv_DATOS_AVENTURAS.Aventura1['coordenadas-hijo2.html']?.coordenadas;
      if (coords?.length) globalThis.AVENTURA_PARADAS = coords;
    }
    const fm = globalThis.funcionesMapa;
    if (typeof fm?.limpiarPorEstado === 'function') {
      fm.limpiarPorEstado({ modo: 'aventura', resetCompleto: true });
      fm.limpiarPorEstado({ modo: 'aventura', paradaActual: tramo.id });
    }
    return {
      tieneFunciones: !!(fm?.procesarPosicionGPSParaAventura),
      tramoEncontrado: !!globalThis.AVENTURA_PARADAS?.find(p => p.id === tramo.id),
    };
  }, TRAMO);
}

test.describe('PC — Polyline manual al camino del tramo (no a P-0)', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript({ path: MAPLIBRE_STUB });
    // Envuelve el constructor Map del stub para poder leer, desde el test, las fuentes
    // geojson reales que crea _crearPolyline() — _mapaInstance es privado del módulo
    // funciones-mapa.js y no hay otra forma de inspeccionar las coordenadas dibujadas.
    await page.addInitScript(() => {
      const OriginalMap = globalThis.maplibregl.Map;
      globalThis.maplibregl.Map = function (opts) {
        const instancia = OriginalMap(opts);
        globalThis.__testUltimoMapa = instancia;
        return instancia;
      };
    });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
  });

  test('PC-1. MOSTRAR_UBICACION_POLYLINE con un tramo activo dibuja hasta el punto de su camino más cercano, no hasta P-0', async ({ page }) => {
    const prep = await prepararEscenarioTramo(page);
    expect(!prep.tieneFunciones, `Precondición no disponible: ${JSON.stringify(prep)}`).toBe(false);

    const resultado = await page.evaluate(async () => {
      // Un tramo real de Aventura1 cuyo camino no pasa por el punto de inicio de la aventura, así que el destino dibujado
      // dice si el padre resolvió el tramo o cayó al punto de inicio. Se le pone como elemento actual del padre (atajo del
      // arnés, como limpiarPorEstado() más arriba): hijo2 solo manda su posición, y el destino sale de ahí. Lo esperado se
      // calcula con las funciones de la app (js/utils.js); que vaya a mitad de un segmento lo mide el spec 230 (CN-1).
      const { DATOS_PADRE } = await import('/js/aventuras-ID-padre.js');
      const { puntoMasCercanoEnLinea, puntosDelCamino } = await import('/js/utils.js');
      const fila = DATOS_PADRE.Aventura1.es.elementosIDpadre.find((f) => f.tramo_id === 'Av1-TR-4');
      const entradas = globalThis.__vv_DATOS_AVENTURAS.Aventura1['coordenadas-hijo2.html'].coordenadas;
      const tramo = entradas.find((e) => e.id === 'Av1-TR-4');
      const inicioAventura = entradas.find((e) => e.tipo === 'inicio').coordenadas;
      const usuario = { lat: 39.46000, lng: -0.39000 };
      const esperado = puntoMasCercanoEnLinea(usuario, puntosDelCamino(tramo));
      globalThis.estadoPadre.elementoActual = fila;
      globalThis.postMessage({
        tipo: 'NAVEGACION.MOSTRAR_UBICACION_POLYLINE',
        origen: 'hijo2',
        destino: 'padre',
        datos: { ubicacionUsuario: usuario, centrar: false },
      }, globalThis.location.origin);

      // Sondeo en vez de espera fija: el roundtrip async (postMessage → handler del padre →
      // dibujarPolylineNavegacion) puede tardar más de lo habitual bajo carga (toda la suite
      // corriendo a la vez) — un delay fijo corto volvía el test intermitente en proyectos más
      // lentos (pixel5), aunque la función real fuera correcta. Sondear hasta 3s, devolver en
      // cuanto aparezca la fuente.
      let fuentes = [];
      const limite = Date.now() + 3000;
      while (Date.now() < limite) {
        const mapa = globalThis.__testUltimoMapa;
        fuentes = mapa ? Object.entries(mapa._sources).filter(([id]) => id.startsWith('vv-polyline-')) : [];
        if (fuentes.length > 0) break;
        await new Promise(r => setTimeout(r, 100));
      }
      const ultima = fuentes[fuentes.length - 1];
      const coords = ultima ? ultima[1].data?.geometry?.coordinates : null;
      // El último punto de la polyline (usuario→destino) es el destino resuelto, en
      // formato MapLibre [lng, lat].
      const destinoDibujado = coords ? coords[coords.length - 1] : null;
      return { hayFila: !!fila, destinoDibujado, totalFuentes: fuentes.length, esperado, inicioAventura };
    });

    expect(resultado.hayFila, 'Av1-TR-4 tiene fila en el itinerario de Aventura1').toBe(true);
    // Control: el punto esperado no es el punto de inicio de la aventura (si coincidieran, acertar no probaría nada).
    const separacion = (a, b) => Math.abs(a.lat - b.lat) + Math.abs(a.lng - b.lng);
    expect(separacion(resultado.esperado, resultado.inicioAventura), 'el punto del camino no es el punto de inicio de la aventura').toBeGreaterThan(0.0005);
    expect(resultado.totalFuentes, `se dibuja la polyline: ${JSON.stringify(resultado)}`).toBeGreaterThan(0);

    const [lngDibujado, latDibujado] = resultado.destinoDibujado;
    expect(latDibujado, `La polyline debe apuntar al punto del camino más cercano, no a P-0. Destino dibujado: ${JSON.stringify(resultado.destinoDibujado)}`).toBeCloseTo(resultado.esperado.lat, 5);
    expect(lngDibujado, `La polyline debe apuntar al punto del camino más cercano, no a P-0. Destino dibujado: ${JSON.stringify(resultado.destinoDibujado)}`).toBeCloseTo(resultado.esperado.lng, 5);
  });
});

test.describe('RV — El trazado se revela de inmediato y no se oculta nunca por distancia', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
  });

  test('RV-1. revelarNavegacion() deja el trazado visible sin depender de ninguna lectura GPS', async ({ page }) => {
    const prep = await prepararEscenarioTramo(page);
    expect(!prep.tieneFunciones || !prep.tramoEncontrado, `Precondición no disponible: ${JSON.stringify(prep)}`).toBe(false);

    // completarCambioParada() llama a esto sin condición al activar el elemento, antes de
    // cualquier lectura GPS. Se invoca aquí directamente porque el arnés de test fija el
    // elemento activo con limpiarPorEstado() (atajo interno), no con el pipeline completo de
    // mensajería que dispara completarCambioParada() de verdad.
    await page.evaluate(async () => {
      const { revelarNavegacion } = await import('/js/funciones-mapa.js');
      revelarNavegacion();
    });

    // waitForFunction (no una espera fija): sincronizarEstadoGPSConPadre() escribe en
    // globalThis.estadoPadre.gps, y globalThis.estadoPadre.gps se actualiza a partir de ahí por
    // su propio camino — sondear evita depender de un margen de tiempo arbitrario.
    await page.waitForFunction(() => globalThis.estadoPadre?.gps?.visualActivo === true, null, { timeout: 5000 });
    const visualActivo = await page.evaluate(() => globalThis.estadoPadre?.gps?.visualActivo);
    expect(visualActivo, 'El trazado debe quedar visible de inmediato, sin ninguna lectura GPS').toBe(true);
  });

  test('RV-2. Una vez revelado, el trazado permanece visible aunque el usuario esté lejos de .inicio y de todo el camino', async ({ page }) => {
    const prep = await prepararEscenarioTramo(page);
    expect(!prep.tieneFunciones || !prep.tramoEncontrado, `Precondición no disponible: ${JSON.stringify(prep)}`).toBe(false);

    await page.evaluate(async () => {
      const { revelarNavegacion } = await import('/js/funciones-mapa.js');
      revelarNavegacion();
    });
    await page.waitForFunction(() => globalThis.estadoPadre?.gps?.visualActivo === true, null, { timeout: 5000 });
    let visualActivo = await page.evaluate(() => globalThis.estadoPadre?.gps?.visualActivo);
    expect(visualActivo, 'Precondición: revelado').toBe(true);

    // Lejos de .inicio, de todo el camino (waypoints/fin) y del tramo entero — ya no existe
    // ningún ocultado automático por distancia, así que ningún tick debe apagarlo.
    const PUNTO_LEJOS = { lat: 39.48250, lng: -0.37150 };
    for (let i = 0; i < 6; i++) {
      await page.evaluate(async (punto) => {
        await globalThis.funcionesMapa.procesarPosicionGPSParaAventura({
          coords: { latitude: punto.lat, longitude: punto.lng, accuracy: 5 },
        });
      }, PUNTO_LEJOS);
      await page.waitForTimeout(200);
      visualActivo = await page.evaluate(() => globalThis.estadoPadre?.gps?.visualActivo);
      expect(visualActivo, `Tick ${i + 1}: el trazado no debe ocultarse nunca por distancia`).toBe(true);
    }
  });
});

test.describe('PL — La polyline manual oculta el trazado; volver al camino la limpia y lo revela', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
  });

  // Garantía pedida por el usuario: "cuando sale la polyline verde, todos los emojis y
  // polyline de parada/tramo deben desaparecer" — la única forma de ocultar el trazado
  // persistente es pulsar btn-ubicacion.
  test('PL-1. dibujarPolylineNavegacion oculta el trazado ya revelado de inmediato', async ({ page }) => {
    const prep = await prepararEscenarioTramo(page);
    expect(!prep.tieneFunciones || !prep.tramoEncontrado, `Precondición no disponible: ${JSON.stringify(prep)}`).toBe(false);

    await page.evaluate(async () => {
      const { revelarNavegacion } = await import('/js/funciones-mapa.js');
      revelarNavegacion();
    });
    await page.waitForFunction(() => globalThis.estadoPadre?.gps?.visualActivo === true, null, { timeout: 5000 });
    let visualActivo = await page.evaluate(() => globalThis.estadoPadre?.gps?.visualActivo);
    expect(visualActivo, 'Precondición: el trazado debe estar revelado antes de pulsar el botón de ubicación').toBe(true);

    // No está expuesta en globalThis.funcionesMapa (esa es una lista manual que no la
    // incluye) — mismo patrón de import dinámico ya usado en 13-gps-tramo-fix.spec.js.
    await page.evaluate(async (tramo) => {
      const { dibujarPolylineNavegacion } = await import('/js/funciones-mapa.js');
      await dibujarPolylineNavegacion({
        origen: { lat: 39.46000, lng: -0.39000 },
        destino: tramo.inicio,
        opciones: { color: '#3eff3f' },
      });
    }, TRAMO);

    visualActivo = await page.evaluate(() => globalThis.estadoPadre?.gps?.visualActivo);
    expect(visualActivo, 'Al dibujar la polyline manual, el trazado persistente debe ocultarse inmediatamente').not.toBe(true);
  });

  // La línea se quita al volver al camino, dentro del círculo naranja (CONFIG.GPS.RADIO_LLEGADA_M, 15 m), en cualquier
  // punto de él (PL-3 en su .inicio; el spec 230 a mitad, con el padre y sus hijos); a más distancia del camino, no.
  test('PL-2. Con la línea manual activa, a más de 15 m del camino no se limpia ni se revela el trazado', async ({ page }) => {
    const prep = await prepararEscenarioTramo(page);
    expect(!prep.tieneFunciones || !prep.tramoEncontrado, `Precondición no disponible: ${JSON.stringify(prep)}`).toBe(false);

    await page.evaluate(async () => {
      const { revelarNavegacion } = await import('/js/funciones-mapa.js');
      revelarNavegacion();
    });
    await page.evaluate(async (tramo) => {
      const { dibujarPolylineNavegacion } = await import('/js/funciones-mapa.js');
      await dibujarPolylineNavegacion({
        origen: { lat: 39.46000, lng: -0.39000 },
        destino: tramo.inicio,
        opciones: { color: '#3eff3f' },
      });
    }, TRAMO);
    let visualActivo = await page.evaluate(() => globalThis.estadoPadre?.gps?.visualActivo);
    expect(visualActivo, 'Precondición: trazado oculto tras pulsar ubicación').not.toBe(true);

    // A 40 m al norte de un waypoint intermedio y a 40 m al este de .fin: los dos, a más de 15 m de todo el camino.
    const puntosFuera = [desplazar(TRAMO.waypoints[2], 40, 0), desplazar(TRAMO.fin, 0, 40)];
    for (const punto of puntosFuera) {
      const metros = await page.evaluate(async ({ p, tramo }) => {
        const { puntoMasCercanoEnLinea, puntosDelCamino, calcularDistancia } = await import('/js/utils.js');
        const c = puntoMasCercanoEnLinea(p, puntosDelCamino(tramo));
        return calcularDistancia(p.lat, p.lng, c.lat, c.lng);
      }, { p: punto, tramo: TRAMO });
      expect(metros, `precondición: ${JSON.stringify(punto)} está a más de 15 m del camino`).toBeGreaterThan(15);
      await page.evaluate(async (p) => {
        await globalThis.funcionesMapa.procesarPosicionGPSParaAventura({
          coords: { latitude: p.lat, longitude: p.lng, accuracy: 5 },
        });
      }, punto);
      visualActivo = await page.evaluate(() => globalThis.estadoPadre?.gps?.visualActivo);
      expect(visualActivo, `A ${Math.round(metros)} m del camino: el trazado no debe revelarse`).not.toBe(true);
    }
  });

  test('PL-3. Volver al camino, en su .inicio, con la línea manual activa la limpia y revela el trazado', async ({ page }) => {
    const prep = await prepararEscenarioTramo(page);
    expect(!prep.tieneFunciones || !prep.tramoEncontrado, `Precondición no disponible: ${JSON.stringify(prep)}`).toBe(false);

    await page.evaluate(async () => {
      const { revelarNavegacion } = await import('/js/funciones-mapa.js');
      revelarNavegacion();
    });
    await page.evaluate(async (tramo) => {
      const { dibujarPolylineNavegacion } = await import('/js/funciones-mapa.js');
      await dibujarPolylineNavegacion({
        origen: { lat: 39.46000, lng: -0.39000 },
        destino: tramo.inicio,
        opciones: { color: '#3eff3f' },
      });
    }, TRAMO);
    let visualActivo = await page.evaluate(() => globalThis.estadoPadre?.gps?.visualActivo);
    expect(visualActivo, 'Precondición: trazado oculto tras pulsar ubicación').not.toBe(true);

    // Usuario vuelve a estar cerca de .inicio — debe limpiar la línea manual y revelar el
    // trazado persistente en el mismo tick.
    await page.evaluate(async (tramo) => {
      await globalThis.funcionesMapa.procesarPosicionGPSParaAventura({
        coords: { latitude: tramo.inicio.lat, longitude: tramo.inicio.lng, accuracy: 5 },
      });
    }, TRAMO);
    await page.waitForTimeout(200);

    visualActivo = await page.evaluate(() => globalThis.estadoPadre?.gps?.visualActivo);
    expect(visualActivo, 'De vuelta en .inicio, la línea manual debe limpiarse y el trazado revelarse').toBe(true);
  });
});

test.describe('UB — _obtenerUbicacionUsuario(): fallback a GPS fresco cuando el mensaje no trae ubicación', () => {
  test.beforeEach(async ({ page, context }) => {
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: 39.47876, longitude: -0.37626 });
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
  });

  // Auditoría 2026-08-17/2026-08-19: _obtenerUbicacionUsuario() (Script 2) construía las
  // opciones de getCurrentPosition() con CONFIG y ajustarTimeoutPorConexion_S1 — ambos
  // alias LOCALES de Script 1, indefinidos en Script 2. El ReferenceError se lanzaba
  // dentro del executor de la Promise y quedaba enmascarado por el catch de la propia
  // función (cae a estado.gps.posicionUsuario o null) — getCurrentPosition() nunca
  // llegaba a ejecutarse en ningún caso desde que se escribió esta función.
  test('UB-1. Sin ubicacionUsuario en el mensaje, getCurrentPosition() se llama de verdad, con timeout numérico real', async ({ page }) => {
    await page.waitForFunction(
      () => typeof globalThis.__cargarDatosAventuraDiferidos === 'function',
      null, { timeout: 15_000 }
    ).catch(() => {});
    await page.evaluate(() => {
      globalThis.aventuraSeleccionada = 'Aventura1';
      globalThis.idiomaSeleccionado = 'es';
    });
    await page.evaluate(async () => {
      if (typeof globalThis.__cargarDatosAventuraDiferidos === 'function') {
        await globalThis.__cargarDatosAventuraDiferidos();
      }
    });

    // El registro del controlador NAVEGACION.MOSTRAR_UBICACION_POLYLINE en el state-manager
    // ocurre de forma asíncrona (IIFE de Script 2). Sin esta espera, el postMessage de abajo
    // puede llegar antes de que exista handler registrado y se pierde (sin buffering/replay).
    await page.waitForFunction(() => {
      const sm = globalThis.__vv_stateManager || globalThis.__vv_stateManager;
      return !!sm?.getMapaControladoresSync?.()?.has('NAVEGACION.MOSTRAR_UBICACION_POLYLINE');
    }, null, { timeout: 15_000 });

    const resultado = await page.evaluate(() => {
      return new Promise((resolve) => {
        const original = navigator.geolocation.getCurrentPosition.bind(navigator.geolocation);
        navigator.geolocation.getCurrentPosition = (success, error, options) => {
          resolve({ llamado: true, timeout: options?.timeout });
          original(success, error, options);
        };
        globalThis.postMessage({
          tipo: globalThis.TIPOS_MENSAJE.NAVEGACION.MOSTRAR_UBICACION_POLYLINE,
          origen: 'hijo2',
          destino: 'padre',
          datos: { ubicacionUsuario: null },
        }, globalThis.location.origin);
        setTimeout(() => resolve({ llamado: false }), 4000);
      });
    });

    expect(resultado.llamado, 'getCurrentPosition() debe llamarse de verdad — antes del fix, el ReferenceError ocurría evaluando el objeto de opciones, antes de llegar aquí').toBe(true);
    expect(resultado.timeout, 'timeout debe ser un número real (CONFIG.MENSAJERIA.TIMEOUTS.CONFIRMACION = 5000 vía globalThis.__vv_config), no NaN/undefined por una referencia rota').toBe(5000);
  });
});
