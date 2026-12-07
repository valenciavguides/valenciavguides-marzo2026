/**
 * 21-llegada-ruido-gps.spec.js
 *
 * Prueba de humo end-to-end para el arreglo de confirmación de llegada por ventana
 * deslizante (ver docs/GUIA-COMPLETA.md), a raíz de un reporte de campo: en Av1-P-1,
 * con GPS real de móvil, la aproximación de 200m se seguía con distancia decreciente
 * correcta (polyline verde incluida), pero al llegar a la diana física la llegada nunca
 * se detectaba, ni esperando un buen rato parado en el sitio.
 *
 * Causa raíz confirmada: la confirmación de llegada de hijo2 (hoy _confirmarPorVentana()) exigía 2 lecturas GPS SEGUIDAS
 * dentro de radio. El ruido real de GPS urbano (calles estrechas, edificios altos) hace
 * que la distancia oscile alrededor de un umbral fijo — basta con que una lectura de cada
 * dos caiga fuera del radio para que el contador de "seguidas" nunca llegue a 2, sin
 * importar cuánto tiempo pase. El arreglo confirma con 2 de las últimas 4 lecturas (no
 * necesariamente seguidas), tolerando ese patrón sin perder la protección original
 * contra una única lectura ruidosa aislada.
 *
 * La llegada la decide hijo2, y solo él (`_detectarLlegadaParada()` en coordenadas-hijo2.html, con el radio de llegada,
 * CONFIG.GPS.RADIO_LLEGADA_M, 15 m): el mapa mide la distancia y se la manda en NAVEGACION.ACTUALIZAR_ESTADO, y el padre
 * apunta la llegada que hijo2 le da en la ficha del elemento. Por el camino real: el padre con sus hijos en AVENTURA, la
 * parada activada por su cambio de parada y cada lectura por `funcionesMapa.procesarPosicionGPSParaAventura()`; lo que
 * se mira es la ficha (`pendingCompleciones[padreid].llegada`).
 *
 *   RG-1  Caso limpio (sin ruido): 2 lecturas exactas en la diana SÍ confirman la
 *         llegada — control de que el arreglo no rompió el caso normal.
 *   RG-2  Una única lectura ruidosa aislada (1 de 4) NO confirma la llegada — la
 *         ventana deslizante conserva la protección original contra falsos positivos.
 *   RG-3  Ruido oscilando 12 m/18 m alrededor del radio de 15 m (nunca 2 lecturas
 *         SEGUIDAS dentro), reproduciendo el patrón de campo original con datos reales
 *         de Av1-P-1: SÍ confirma la llegada — con "2 seguidas", este patrón nunca la
 *         confirmaba.
 *   RG-5  El radio de llegada a una parada es 15 m: a 25 m no se llega; a 14 m, sí.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

// Av1-P-1 real (js/coordenadas-aventuras.js y js/aventuras-ID-padre.js).
const PARADA = { id: 'Av1-P-1', clave: 'padre-P1', lat: 39.47959, lng: -0.37583 };

function puntoADistancia(lat, lng, metros, rumboDeg) {
  const R = 6371000;
  const brng = rumboDeg * Math.PI / 180;
  const lat1 = lat * Math.PI / 180, lng1 = lng * Math.PI / 180;
  const lat2 = Math.asin(Math.sin(lat1) * Math.cos(metros / R) + Math.cos(lat1) * Math.sin(metros / R) * Math.cos(brng));
  const lng2 = lng1 + Math.atan2(Math.sin(brng) * Math.sin(metros / R) * Math.cos(lat1), Math.cos(metros / R) - Math.sin(lat1) * Math.sin(lat2));
  return { lat: lat2 * 180 / Math.PI, lng: lng2 * 180 / Math.PI };
}

const llegadaEnLaFicha = (page) => page.evaluate((c) => globalThis.estadoPadre?.pendingCompleciones?.[c]?.llegada === true, PARADA.clave);

async function enviarLectura(page, coords) {
  await page.evaluate(async (c) => {
    await globalThis.funcionesMapa.procesarPosicionGPSParaAventura({
      coords: { latitude: c.lat, longitude: c.lng, accuracy: 8 },
    });
  }, coords);
}

test.describe('RG — Llegada por ventana deslizante, tolerante a ruido GPS real', () => {
  test.beforeEach(async ({ page, context }) => {
    // Antes del goto: el GPS real se enciende al entrar en AVENTURA. El sensor emulado está a 80 m de la parada: lo que
    // mande no da ninguna llegada.
    await context.grantPermissions(['geolocation']);
    const lejos = puntoADistancia(PARADA.lat, PARADA.lng, 80, 180);
    await context.setGeolocation({ latitude: lejos.lat, longitude: lejos.lng });
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
    const logs = [];
    page.on('console', (msg) => logs.push(msg.text()));

    await page.evaluate(async () => {
      globalThis.aventuraSeleccionada = 'Aventura1';
      globalThis.idiomaSeleccionado = 'es';
      if (typeof globalThis.__cargarDatosAventuraDiferidos === 'function') await globalThis.__cargarDatosAventuraDiferidos();
      if (!globalThis.AVENTURA_PARADAS?.length) {
        const coords = globalThis.__vv_DATOS_AVENTURAS?.Aventura1?.coordenadas;
        if (coords?.length) globalThis.AVENTURA_PARADAS = coords;
      }
    });
    await cargarHijosDelPadre(page);
    await page.waitForFunction(() => ['hijo2', 'hijo3', 'hijo4'].every((h) => globalThis.estadoPadre?.hijosInicializados?.has(h)), null, { timeout: 90_000 });
    await page.evaluate(() => globalThis.mensajeria.despacharLocal({ tipo: 'SISTEMA.CAMBIO_MODO', datos: { modo: 'aventura' } }));
    await expect.poll(() => page.evaluate(() => globalThis.estadoPadre.modo?.actual), { timeout: 15_000 }).toBe('aventura');
    const cambio = await page.evaluate((i) => globalThis.mensajeria.despacharLocal({ tipo: 'NAVEGACION.CAMBIO_PARADA', datos: { idPunto: i } }), PARADA.id);
    expect(cambio?.exito, `la parada tiene que activarse: ${JSON.stringify(cambio)}`).toBe(true);
    // hijo2 dice en su log que ha tomado el elemento, después de tomarlo: desde ahí mide las lecturas contra la parada.
    await expect.poll(() => logs.some((l) => l.includes(`[hijo2][CAMBIO_PARADA] parada=${PARADA.id} tipo=parada`)),
      { timeout: 10_000, message: 'hijo2 toma la parada' }).toBe(true);
  });

  /** Que una llegada NO llega no admite poll: se le da a hijo2 el tiempo de juzgar las lecturas ya dadas. */
  const sinLlegada = async (page, motivo) => {
    // VENTANA-OBSERVACION: hijo2 juzga cada lectura al recibirla; medio segundo cubre la ida y la vuelta del bus
    await page.waitForTimeout(500);
    expect(await llegadaEnLaFicha(page), motivo).toBe(false);
  };
  const conLlegada = (page, motivo) => expect.poll(() => llegadaEnLaFicha(page), { timeout: 10_000, message: motivo }).toBe(true);

  test('RG-1. Caso limpio: 2 lecturas exactas en la diana confirman la llegada', async ({ page }) => {
    await enviarLectura(page, PARADA);
    await enviarLectura(page, PARADA);
    await conLlegada(page, 'Caso limpio debe confirmar llegada');
  });

  test('RG-2. Una única lectura ruidosa aislada (1 de 4) NO confirma la llegada', async ({ page }) => {
    // 1 lectura dentro del radio de 15 m (a 10 m) rodeada de lecturas lejos (80 m) — nunca debe acumular 2 de 4 dentro.
    const lejos = puntoADistancia(PARADA.lat, PARADA.lng, 80, 0);
    const cerca = puntoADistancia(PARADA.lat, PARADA.lng, 10, 0);
    for (const pt of [lejos, cerca, lejos, lejos]) await enviarLectura(page, pt);
    await sinLlegada(page, 'Una única lectura dentro de radio (aislada) no debe confirmar llegada');
  });

  test('RG-3. Ruido 12m/18m alrededor del radio real de 15m SÍ confirma llegada (reporte de campo)', async ({ page }) => {
    // 12 m/18 m caen uno a cada lado del radio de llegada de 15 m — nunca 2 lecturas SEGUIDAS dentro, por construcción.
    // Con "2 seguidas" esto no confirmaba la llegada nunca, por muchas lecturas que pasaran. Lo que este test comprueba
    // es la ventana deslizante, no el radio (eso es RG-5): los valores tienen que caer uno a cada lado de ese radio. Una
    // lectura por vuelta, cada 300 ms como el GPS (spec 229, llegar), hasta que la llegada consta en la ficha: lo que pasa
    // si la oscilación sigue después de llegar es la salida de rango (spec 229). A unos milisegundos una de otra, la de
    // 18 m llega a hijo2 antes de que el padre le confirme la llegada, y eso no lo hace ningún GPS.
    let lecturas = 0;
    await expect.poll(async () => {
      await enviarLectura(page, puntoADistancia(PARADA.lat, PARADA.lng, lecturas++ % 2 === 0 ? 12 : 18, 90));
      return llegadaEnLaFicha(page);
    }, { timeout: 15_000, intervals: [300], message: 'Ruido oscilando alrededor del radio real debe confirmar llegada con la ventana deslizante' }).toBe(true);
    expect(lecturas, 'en pocas lecturas').toBeLessThanOrEqual(12);
  });

  // RG-3 comprueba la ventana deslizante, no el radio: 12m y 18m caerían los dos dentro de
  // un radio de 50m y pasaría igual. Este fija el radio en sí — lo que se vio mal en campo
  // (una parada dada por alcanzada a 50m de distancia).
  test('RG-5. El radio de llegada a una parada es 15 m', async ({ page }) => {
    // Primero lejos y luego cerca, en la misma página: se ve la transición, no solo los dos extremos por separado.
    for (let i = 0; i < 6; i++) await enviarLectura(page, puntoADistancia(PARADA.lat, PARADA.lng, 25, 30));
    await sinLlegada(page, 'a 25 m NO se puede dar la parada por alcanzada: ese era el fallo, marcarla desde 50 m');

    for (let i = 0; i < 6; i++) await enviarLectura(page, puntoADistancia(PARADA.lat, PARADA.lng, 14, 30));
    await conLlegada(page, 'a 14 m de la parada la llegada sí debe confirmarse');
  });
});
