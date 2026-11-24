/**
 * 57-llegada-tramo-recorrido.spec.js
 *
 * Un TRAMO solo confirma su llegada si además de estar en el destino se ha recorrido el
 * 40% de su camino real (`recorridoSuficiente`, js/funciones-mapa.js). Es lo que impide
 * completar un tramo atravesando un obstáculo, o quedándose quieto en el punto final.
 *
 * EL FALLO QUE ESTOS TESTS FIJAN
 *
 * `_acumularDistanciaRecorrida()` movía su punto de referencia en CADA lectura GPS y
 * exigía que el salto respecto a él superase el ruido esperado (10 m, o 1,5× la precisión).
 * Andando, dos lecturas consecutivas distan 1-2 m: no sumaba nunca. Ningún tramo llegaba a
 * completarse por GPS — reportado en uso real ("nunca he acabado un tramo").
 *
 * La llegada la decide hijo2 con ese cálculo: el mapa lo mide y se lo manda en NAVEGACION.ACTUALIZAR_ESTADO
 * (`recorridoSuficiente`), y hijo2 no da la llegada a un tramo sin él. Por el camino real: el padre con sus hijos en
 * AVENTURA, el elemento activado por su cambio de parada, y las llegadas contadas en los NAVEGACION.LLEGADA_DETECTADA que
 * hijo2 le manda al padre.
 *
 * POR QUÉ NO BASTABA CON LOS TESTS QUE YA HABÍA
 *
 * TR-1/TR-2/TR-3 de `13-gps-tramo-fix.spec.js` cubren el requisito, en verde, con el camino
 * real — pero avanzan a saltos de 35-40 m entre lecturas, que superan el umbral de ruido por
 * sí solos. Andar de verdad es otro régimen: pasos de 1-2 m con ruido gaussiano encima.
 * Ver GUIA-COMPLETA §36.27.6.
 *
 *   TA-1  Recorriendo el tramo entero a paso humano, la llegada se notifica.
 *   TA-2  Quieto en el destino sin haberlo recorrido, NO se notifica (±10/±20/±30 m).
 *   TA-3  Control: una parada sí se detecta al llegar — no exige recorrido.
 *   TA-4  Un corte de GPS de cientos de metros, andando, no deja el contador clavado: el salto cuenta por su velocidad.
 *   TA-5  Un tramo más corto que el umbral de ruido se puede completar andándolo.
 */

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

/**
 * Deja la app en AVENTURA, con sus hijos, y con `elementoId` activado por su cambio de parada; devuelve un array vivo con
 * los ids que `procesarPosicionGPSParaAventura()` va resolviendo lectura a lectura desde ahí.
 *
 * Ese array es la precondición del test, no un adorno: si el elemento activo no fuera el pedido,
 * `_siguienteIdElementoNavegable()` mediría otro (Av1-P-0, el primero de la aventura) y el test mediría una parada creyendo
 * medir un tramo: las paradas no exigen recorrido, así que pasaría con el bug delante.
 */
async function prepararAventura(page, context, elementoId, aventura = 'Aventura1') {
  // Antes del goto: el GPS real se enciende al entrar en AVENTURA. El sensor emulado está en el centro de Valencia: su
  // lectura llega antes de activar el elemento, y lo que se mide empieza después.
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: 39.4699, longitude: -0.3763 });
  await page.addInitScript({ path: MAPLIBRE_STUB });
  await injectInitSpy(page);
  await stubCDNResources(page);
  await gotoAndWaitForFase1(page);
  const logs = [];
  page.on('console', (m) => logs.push(m.text()));

  await page.evaluate(async (av) => {
    globalThis.aventuraSeleccionada = av;
    globalThis.idiomaSeleccionado = 'es';
    if (typeof globalThis.__cargarDatosAventuraDiferidos === 'function') await globalThis.__cargarDatosAventuraDiferidos();
    globalThis.AVENTURA_PARADAS = globalThis.__vv_DATOS_AVENTURAS?.[av]?.['coordenadas-hijo2.html']?.coordenadas || [];
  }, aventura);
  await cargarHijosDelPadre(page);
  await page.waitForFunction(() => ['hijo2', 'hijo3', 'hijo4'].every((h) => globalThis.estadoPadre?.hijosInicializados?.has(h)), null, { timeout: 90_000 });
  await page.evaluate(() => globalThis.mensajeria.despacharLocal({ tipo: 'SISTEMA.CAMBIO_MODO', datos: { modo: 'aventura' } }));
  await expect.poll(() => page.evaluate(() => globalThis.estadoPadre.modo?.actual), { timeout: 15_000 }).toBe('aventura');
  // Las llegadas que hijo2 le manda al padre.
  await page.evaluate(() => {
    globalThis.__llegadasDeHijo2 = [];
    globalThis.addEventListener('message', (e) => {
      if (e.data?.origen === 'hijo2' && e.data?.tipo === 'NAVEGACION.LLEGADA_DETECTADA') globalThis.__llegadasDeHijo2.push(e.data.datos?.idPunto ?? '(sin id)');
    });
  });
  const cambio = await page.evaluate((i) => globalThis.mensajeria.despacharLocal({ tipo: 'NAVEGACION.CAMBIO_PARADA', datos: { idPunto: i } }), elementoId);
  expect(cambio?.exito, `${elementoId} tiene que activarse: ${JSON.stringify(cambio)}`).toBe(true);
  // hijo2 dice en su log que ha tomado el elemento, después de tomarlo: desde ahí mide las lecturas contra él.
  await expect.poll(() => logs.some((l) => l.includes(`[hijo2][CAMBIO_PARADA] parada=${elementoId} `)),
    { timeout: 10_000, message: `hijo2 toma ${elementoId}` }).toBe(true);

  const resueltos = [];
  page.on('console', (m) => {
    const g = m.text().match(/Distancia a ([^:]+):/);
    if (g && !resueltos.includes(g[1])) resueltos.push(g[1]);
  });
  return resueltos;
}

/** Las llegadas a `id` que hijo2 le ha mandado al padre. */
const llegadas = (page, id) => page.evaluate((i) => (globalThis.__llegadasDeHijo2 || []).filter((x) => x === i).length, id);
const conLlegada = (page, id, motivo) => expect.poll(() => llegadas(page, id), { timeout: 15_000, message: motivo }).toBeGreaterThan(0);

/**
 * Le da lecturas GPS al elemento activo y devuelve cuántas.
 * `modo` decide el recorrido: 'andando' recorre el camino real a 1,4 m/s con lecturas a
 * 1 Hz (pasos de 1-2 m); 'quieto' se planta en el destino sin haberlo recorrido.
 */
async function recorrer(page, { id, modo, precision, corteMetros = 0 }) {
  return page.evaluate(async ({ id: objetivo, modo: m, precision: prec, corteMetros: corte }) => {
    const fm = globalThis.funcionesMapa;
    const el = globalThis.AVENTURA_PARADAS.find((c) => c.id === objetivo);

    const D = (a, b) => {
      const R = 6371000, t = (x) => x * Math.PI / 180;
      const dLat = t(b.lat - a.lat), dLng = t(b.lng - a.lng);
      const s = Math.sin(dLat / 2) ** 2 + Math.cos(t(a.lat)) * Math.cos(t(b.lat)) * Math.sin(dLng / 2) ** 2;
      return 2 * R * Math.asin(Math.sqrt(s));
    };
    const M = 111320;
    const destino = el.coordenadas || el.fin;
    const posiciones = [];

    if (m === 'andando') {
      const pts = el.inicio ? [el.inicio, ...(el.waypoints || []), el.fin]
        : [{ lat: destino.lat - 0.0009, lng: destino.lng - 0.0009 }, destino];
      for (let i = 0; i < pts.length - 1; i++) {
        const n = Math.max(1, Math.round(D(pts[i], pts[i + 1]) / 1.4));   // 1,4 m/s a 1 Hz
        for (let k = 0; k < n; k++) {
          const f = k / n;
          posiciones.push({ lat: pts[i].lat + (pts[i + 1].lat - pts[i].lat) * f, lng: pts[i].lng + (pts[i + 1].lng - pts[i].lng) * f });
        }
      }
      for (let i = 0; i < 10; i++) posiciones.push(destino);   // parado al llegar
      // La hora de cada lectura (1 Hz), antes de quitar el corte: tras él, la lectura llega con el tiempo que ha pasado.
      posiciones.forEach((p, i) => { posiciones[i] = { lat: p.lat, lng: p.lng, t: i * 1000 }; });
      if (corte > 0) {
        // Corte de GPS: se pierden las lecturas de un trecho contiguo de `corte` metros a
        // partir de los 100 m de camino. Al recuperar señal el usuario reaparece mucho más
        // allá, que es lo que un móvil en el bolsillo o un callejón sin cobertura producen.
        const desde = Math.round(100 / 1.4);
        posiciones.splice(desde, Math.round(corte / 1.4));
      }
    } else {
      for (let i = 0; i < 150; i++) posiciones.push({ lat: destino.lat, lng: destino.lng, t: i * 1000 });  // aparece en el destino sin recorrer
    }

    // Ruido DETERMINISTA (mulberry32 sembrado con la precisión): un test de la suite no
    // puede depender de Math.random(), sería intermitente por construcción.
    let semilla = (0x9e3779b9 ^ (prec * 2654435761)) >>> 0;
    const aleatorio = () => {
      semilla = (semilla + 0x6d2b79f5) >>> 0;
      let t = semilla;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };

    // Cada lectura con su hora, como la trae un GPS (Position.timestamp): el contador juzga cada salto por su velocidad.
    const base = Date.now();
    for (const p0 of posiciones) {
      // Ruido gaussiano (suma de 3 uniformes) dentro del círculo de precisión, como en la calle.
      const rl = (aleatorio() + aleatorio() + aleatorio() - 1.5) * prec / 1.5;
      const rg = (aleatorio() + aleatorio() + aleatorio() - 1.5) * prec / 1.5;
      await fm.procesarPosicionGPSParaAventura({
        coords: { latitude: p0.lat + rl / M, longitude: p0.lng + rg / (M * Math.cos(p0.lat * Math.PI / 180)), accuracy: prec },
        timestamp: base + p0.t,
      });
    }
    return { lecturas: posiciones.length };
  }, { id, modo, precision, corteMetros });
}

test.describe('TA — llegada a un tramo: exige recorrido real, y el recorrido debe contarse', () => {

  test('TA-1. Recorriendo el tramo entero a paso humano, la llegada se notifica', async ({ page, context }) => {
    const resueltos = await prepararAventura(page, context, 'Av1-TR-1');
    const r = await recorrer(page, { id: 'Av1-TR-1', modo: 'andando', precision: 5 });
    expect(resueltos, 'precondición: el elemento medido debe ser el tramo, no otro').toEqual(['Av1-TR-1']);
    await conLlegada(page, 'Av1-TR-1', `tras recorrer los 142 m del tramo en ${r.lecturas} lecturas de 1-2 m, la llegada debe notificarse`);
  });

  // Una prueba por precisión, cada una en su propia página: el contador solo se reinicia
  // cuando `procesarPosicionGPSParaAventura()` ve un tramo distinto del anotado, así que
  // repetir el mismo tramo en la misma página encadenaría las tres tandas de lecturas.
  for (const precision of [10, 20, 30]) {
    test(`TA-2.${precision}. Quieto en el destino con ±${precision} m, NO se notifica`, async ({ page, context }) => {
      const resueltos = await prepararAventura(page, context, 'Av1-TR-1');
      const r = await recorrer(page, { id: 'Av1-TR-1', modo: 'quieto', precision });
      expect(resueltos, 'precondición: el elemento medido debe ser el tramo, no otro').toEqual(['Av1-TR-1']);
      // VENTANA-OBSERVACION: que una llegada NO llega no admite poll; hijo2 juzga cada lectura al recibirla, y un segundo
      // cubre las últimas que le quedan por juzgar
      await page.waitForTimeout(1_000);
      expect(
        await llegadas(page, 'Av1-TR-1'),
        `con ±${precision} m y ${r.lecturas} lecturas quieto, un tramo NO puede completarse sin haberlo andado`
      ).toBe(0);
    });
  }

  test('TA-3. Control: una parada sí se detecta al llegar a ella', async ({ page, context }) => {
    // Las paradas no exigen recorrido: `recorridoSuficiente` es `!esTramoActivo || …`.
    const resueltos = await prepararAventura(page, context, 'Av1-P-1');
    await recorrer(page, { id: 'Av1-P-1', modo: 'andando', precision: 5 });
    expect(resueltos, 'precondición: el elemento medido debe ser la parada, no otro').toEqual(['Av1-P-1']);
    await conLlegada(page, 'Av1-P-1', 'una parada debe detectarse al llegar a ella');
  });

  // Un corte de GPS de cientos de metros no puede inutilizar el tramo: la lectura que llega tras él trae la hora, y a
  // paso humano su salto cuenta por su velocidad (CONFIG.GPS.RECORRIDO_VELOCIDAD_MAXIMA_KMH). Av4-TR-15 es el tramo más
  // largo del proyecto (1917 m, exige 767 m).
  for (const corteMetros of [200, 400]) {
    test(`TA-4.${corteMetros}. Un corte de GPS de ${corteMetros} m no deja el contador clavado`, async ({ page, context }) => {
      const resueltos = await prepararAventura(page, context, 'Av4-TR-15', 'Aventura4');
      await recorrer(page, { id: 'Av4-TR-15', modo: 'andando', precision: 5, corteMetros });
      expect(resueltos, 'precondición: el elemento medido debe ser el tramo largo').toEqual(['Av4-TR-15']);
      await conLlegada(page, 'Av4-TR-15', `con un hueco de ${corteMetros} m sin señal a mitad del tramo, el resto del recorrido debe seguir contando`);
    });
  }

  // El umbral de conteo del acumulador es absoluto —max(10, precisión × 1,5)— y el requisito
  // es relativo a la longitud del tramo. En un tramo de 12 m con ±15 m de precisión el umbral
  // pedía un paso de 22,5 m: más largo que el tramo entero, así que no se contaba nunca nada
  // y el tramo era IMPOSIBLE de acabar por GPS. Medido sobre los 239 tramos reales: 6
  // bloqueados con ±15 m y 24 (el 10 %) con ±30 m. Por eso el umbral se acota por la distancia
  // que el propio tramo exige.
  for (const precision of [15, 30]) {
    test(`TA-5.${precision}. Un tramo de 12 m (Av1-TR-18) se completa andándolo con ±${precision} m`, async ({ page, context }) => {
      const resueltos = await prepararAventura(page, context, 'Av1-TR-18');
      await recorrer(page, { id: 'Av1-TR-18', modo: 'andando', precision });
      expect(resueltos, 'precondición: el elemento medido debe ser el tramo corto').toEqual(['Av1-TR-18']);
      await conLlegada(page, 'Av1-TR-18', `un tramo de 12 m no puede exigir un paso de ${Math.max(10, precision * 1.5)} m para contar: seria imposible de acabar`);
    });
  }
});
