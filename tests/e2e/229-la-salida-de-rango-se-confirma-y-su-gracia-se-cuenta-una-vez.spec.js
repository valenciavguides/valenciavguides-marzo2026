/**
 * 229 — La salida de rango se confirma, y su gracia se cuenta una vez
 *
 * POR QUE EXISTE
 *
 * Una sola lectura fuera del radio daba la salida de rango, y en las franjas «lejos» y «perdido» (más de 150 m) la gracia
 * era cero: un salto del GPS a 200 m, con el usuario quieto en la parada, la hacía volver a empezar (spec 228) y le borraba
 * el reto hecho. La gracia, además, vivía solo en hijo2: una recarga de la app o de hijo2 la volvía a dar entera. Y durante
 * la gracia «avanzar» seguía encendido a cualquier distancia.
 *
 * Ahora (decisión del usuario): la salida pide la misma confirmación que la llegada y que la vuelta —dos de las cuatro
 * últimas lecturas—, y cada cambio empieza a contar de cero; «lejos» y «perdido» tienen 15 minutos de gracia, como
 * «desviado»; la gracia se cuenta desde la primera salida —el padre apunta su hora, la guarda con el progreso y se la
 * devuelve a hijo2 con el cambio de parada— y solo la corta volver dentro de rango; y «avanzar» se apaga en cuanto la
 * salida se confirma, sin esperar a la gracia: la gracia protege lo hecho, el audio y el reto.
 *
 *   SR-1  Una lectura suelta fuera del radio no cambia nada; la segunda confirma la salida.
 *   SR-2  En «lejos» corre la gracia: a 300 m, con la llegada en la ficha, no hay fuera de rango.
 *   SR-3  Control: volver dentro de rango corta la gracia; una salida nueva empieza a contar de cero.
 *   SR-4  «Avanzar» se apaga en cuanto se confirma la salida, sin esperar a la gracia, y vuelve con la vuelta.
 *   SR-5  La hora de la salida se guarda con el progreso, y tras recargar la gracia sigue donde iba: agotada, no hay otra.
 *   SR-6  Control: tras recargar con la gracia corriendo, no hay fuera de rango.
 *   SR-7  Volver a activar el elemento le devuelve a hijo2 la hora de la salida (lo que hace la recuperación de hijo2).
 *
 * Por los caminos reales: el padre con sus hijos en AVENTURA, en inglés (los audios no tienen fichero y se saltan, como en
 * el spec 124), las lecturas por el mapa, el reto resuelto desde hijo4 y la recarga con su diálogo de reanudación.
 *
 * ROJO ANTES QUE VERDE: con una sola lectura para salir, gracia cero en «lejos» y la gracia solo en hijo2, caen SR-1, SR-2,
 * SR-4, SR-5 y SR-7; SR-3 y SR-6 pasan antes y después: son lo que el cambio no debe tocar.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
// La parada 1 de la Aventura1 en inglés (js/aventuras-ID-padre.js y js/coordenadas-aventuras.js), con audio y con reto.
const PARADA = { id: 'Av1-P-1', clave: 'padre-P1', lat: 39.47959, lng: -0.37583, reto: 'R4-Av1-en' };
const R = 6371000; // el radio de la Tierra de calcularDistancia (js/utils.js)
const alNorte = (p, metros) => ({ lat: p.lat + (metros / R) * (180 / Math.PI), lng: p.lng });
const A_30 = alNorte(PARADA, 30); // franja «fuera»: 7 min de gracia
const A_300 = alNorte(PARADA, 300); // franja «lejos»: 15 min de gracia

const lectura = (page, p) => page.evaluate((x) => globalThis.funcionesMapa.procesarPosicionGPSParaAventura({ coords: { latitude: x.lat, longitude: x.lng, accuracy: 5 }, timestamp: Date.now() }), p);
const padre = (page) => page.evaluate((c) => {
  const e = globalThis.estadoPadre;
  const f = e?.pendingCompleciones?.[c];
  return {
    ficha: f ? { llegada: f.llegada, audio: f.audio, reto: f.reto } : null,
    listaParaAvanzar: e?.paradaListaParaAvanzar === true,
    fueraDeRango: e?.usuarioFueraRango?.activo === true,
  };
}, PARADA.clave);
const avanzarApagado = (page) => page.evaluate(() => document.getElementById('hijo2')?.contentDocument?.getElementById('btn-avanzar')?.disabled ?? null);
const salidaGuardada = (page) => page.evaluate(() => { try { return JSON.parse(localStorage.getItem('vv_progreso') || 'null')?.salidaDeRango ?? null; } catch { return 'ILEGIBLE'; } });

const hijosListos = (page) => page.waitForFunction(
  () => ['hijo2', 'hijo3', 'hijo4'].every((h) => globalThis.estadoPadre?.hijosInicializados?.has(h)),
  null, { timeout: 90_000 },
);

/** El padre real con sus hijos reales, en AVENTURA, en inglés, sin ningún punto activado todavía. */
async function prepararPadreConHijos(page) {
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
}

/** Lo que el padre oye de hijo2 sobre el rango, y los cambios de parada que hijo2 oye del padre. */
async function ponerOidos(page) {
  await page.evaluate(() => {
    globalThis.__deHijo2 = [];
    globalThis.addEventListener('message', (e) => {
      if (e.data?.origen === 'hijo2' && /^NAVEGACION\.(USUARIO_FUERA_RANGO|GPS\.RESTRINGIDO|GPS\.DENTRO_DE_RANGO)$/.test(e.data?.tipo)) globalThis.__deHijo2.push({ tipo: e.data.tipo, datos: e.data.datos ?? null });
    });
    const h2 = document.getElementById('hijo2').contentWindow;
    h2.__cambios = [];
    h2.addEventListener('message', (e) => { if (e.source === h2.parent && e.data?.tipo === 'NAVEGACION.CAMBIO_PARADA') h2.__cambios.push(e.data.datos ?? null); });
  });
}
const oyeElPadre = (page, tipo) => page.evaluate((t) => (globalThis.__deHijo2 || []).filter((m) => m.tipo === t).map((m) => m.datos), tipo);
const cambiosDeHijo2 = (page) => page.evaluate(() => [...(document.getElementById('hijo2').contentWindow.__cambios || [])]);

async function activar(page, logs) {
  const r = await page.evaluate((i) => globalThis.mensajeria.despacharLocal({ tipo: 'NAVEGACION.CAMBIO_PARADA', datos: { idPunto: i } }), PARADA.id);
  expect(r?.exito, `el punto ${PARADA.id} tiene que activarse: ${JSON.stringify(r)}`).toBe(true);
  await expect.poll(() => logs.some((l) => l.includes(`[hijo2][CAMBIO_PARADA] parada=${PARADA.id} `)), { timeout: 10_000, message: `hijo2 toma ${PARADA.id}` }).toBe(true);
}

/** Una lectura en el punto por vuelta, hasta que la llegada consta en su ficha (o lo completa). */
async function llegar(page) {
  await expect.poll(async () => { await lectura(page, PARADA); const e = await padre(page); return e.ficha?.llegada === true || e.listaParaAvanzar; },
    { timeout: 15_000, intervals: [300], message: 'la llegada consta en la ficha' }).toBe(true);
}

/** Una lectura en `donde` por vuelta, hasta que hijo2 le cuenta al padre `tipo` (con `datos` que cumplan `cumple`). */
async function hastaQueOiga(page, donde, tipo, mensaje, cumple = () => true) {
  const antes = (await oyeElPadre(page, tipo)).length;
  await expect.poll(async () => { await lectura(page, donde); return (await oyeElPadre(page, tipo)).slice(antes).some(cumple); },
    { timeout: 15_000, intervals: [300], message: mensaje }).toBe(true);
}

async function saltarElAudio(page) {
  await page.evaluate(() => document.getElementById('audio-action-skip').click());
  await expect.poll(async () => (await padre(page)).ficha?.audio ?? (await padre(page)).listaParaAvanzar, { timeout: 10_000, message: 'el audio saltado consta como terminado' }).toBe(true);
}

async function resolverElReto(page) {
  const enviado = await page.evaluate((retoId) => document.getElementById('hijo4').contentWindow.mensajeria.enviarMensaje({ tipo: 'RETO.COMPLETADO', destino: 'padre', datos: { retoId, correcto: true } }), PARADA.reto);
  expect(enviado, 'hijo4 tiene que poder mandar RETO.COMPLETADO').toBe(true);
}

/** Recarga y reanuda por el diálogo real (como el spec 124). `antes` toca lo guardado justo antes de recargar. */
async function recargarYReanudar(page, logs, antes = null) {
  await page.evaluate(() => {
    localStorage.setItem('vv_aventura_iniciada', JSON.stringify({ aventura: 'Aventura1', idioma: 'en', modo: 'aventura', dev: false, timestamp: Date.now() }));
  });
  if (antes) await page.evaluate(antes);
  const marca = logs.length;
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#btn-continuar-aventura', { timeout: 60_000 });
  await page.evaluate(() => document.getElementById('btn-continuar-aventura').click());
  await hijosListos(page);
  await expect.poll(() => page.evaluate(() => globalThis._idDelElementoActual?.() ?? null), { timeout: 60_000, message: 'la reanudación restaura el punto' }).toBe(PARADA.id);
  await expect.poll(() => logs.slice(marca).some((l) => l.includes(`[hijo2][CAMBIO_PARADA] parada=${PARADA.id} `)), { timeout: 30_000, message: 'el hijo2 nuevo toma el punto' }).toBe(true);
  await ponerOidos(page);
}

test.describe('SR — La salida de rango se confirma, y su gracia se cuenta una vez', () => {
  let logs;

  test.beforeEach(async ({ page, context }) => {
    test.setTimeout(180_000);
    // Antes del goto: sin esto, el watchPosition real que arranca al entrar en AVENTURA se queda colgado en Firefox. El
    // sensor emulado está en la parada: lo que mande no saca a nadie de rango.
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: PARADA.lat, longitude: PARADA.lng });
    logs = [];
    page.on('console', (m) => logs.push(m.text()));
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
    await prepararPadreConHijos(page);
    await ponerOidos(page);
    await activar(page, logs);
    await llegar(page);
  });

  test('SR-1. Una lectura suelta fuera del radio no cambia nada; la segunda confirma la salida', async ({ page }) => {
    await lectura(page, A_300);
    // VENTANA-OBSERVACION: que hijo2 NO avisa no admite poll; la lectura ya está dada y hijo2 la juzga al recibirla
    await page.waitForTimeout(1_000);
    expect(await oyeElPadre(page, 'NAVEGACION.GPS.RESTRINGIDO'), 'una lectura suelta a 300 m no da la salida').toEqual([]);
    await lectura(page, A_300);
    await expect.poll(async () => (await oyeElPadre(page, 'NAVEGACION.GPS.RESTRINGIDO')).length, { timeout: 10_000, message: 'la segunda la confirma' }).toBeGreaterThan(0);
  });

  test('SR-2. En «lejos» corre la gracia: a 300 m, con la llegada en la ficha, no hay fuera de rango', async ({ page }) => {
    await hastaQueOiga(page, A_300, 'NAVEGACION.GPS.RESTRINGIDO', 'control: hijo2 mide la lectura en la franja «lejos»', (d) => d?.franja === 'lejos');
    // VENTANA-OBSERVACION: que el fuera de rango NO llega no admite poll; hijo2 ya ha juzgado las lecturas (la franja de arriba)
    await page.waitForTimeout(1_000);
    expect(await oyeElPadre(page, 'NAVEGACION.USUARIO_FUERA_RANGO'), 'en «lejos» hay gracia: sin fuera de rango').toEqual([]);
    expect((await padre(page)).ficha, 'y lo hecho sigue hecho').toMatchObject({ llegada: true });
  });

  test('SR-3. Control: volver dentro de rango corta la gracia; una salida nueva empieza a contar de cero', async ({ page }) => {
    await hastaQueOiga(page, A_30, 'NAVEGACION.GPS.RESTRINGIDO', 'sale de rango');
    const primera = (await oyeElPadre(page, 'NAVEGACION.GPS.RESTRINGIDO')).at(-1).timestampSalioDeRango;
    await hastaQueOiga(page, PARADA, 'NAVEGACION.GPS.DENTRO_DE_RANGO', 'vuelve dentro de rango');
    await hastaQueOiga(page, A_30, 'NAVEGACION.GPS.RESTRINGIDO', 'sale otra vez', (d) => d?.timestampSalioDeRango !== primera);
    const segunda = (await oyeElPadre(page, 'NAVEGACION.GPS.RESTRINGIDO')).at(-1).timestampSalioDeRango;
    expect(segunda, 'la gracia de la segunda salida empieza en la segunda salida').toBeGreaterThan(primera);
  });

  test('SR-4. «Avanzar» se apaga en cuanto se confirma la salida, sin esperar a la gracia, y vuelve con la vuelta', async ({ page }) => {
    await saltarElAudio(page);
    await resolverElReto(page);
    await expect.poll(() => avanzarApagado(page), { timeout: 15_000, message: 'precondición: la parada completada, «avanzar» encendido' }).toBe(false);

    await hastaQueOiga(page, A_30, 'NAVEGACION.GPS.RESTRINGIDO', 'sale de rango, a 30 m: la franja «fuera», con 7 minutos de gracia', (d) => d?.franja === 'fuera');
    await expect.poll(() => avanzarApagado(page), { timeout: 10_000, message: 'fuera de las coordenadas, «avanzar» se apaga sin esperar a la gracia' }).toBe(true);
    expect((await padre(page)).fueraDeRango, 'la gracia sigue corriendo').toBe(false);

    await hastaQueOiga(page, PARADA, 'NAVEGACION.GPS.DENTRO_DE_RANGO', 'vuelve dentro de rango');
    await expect.poll(() => avanzarApagado(page), { timeout: 10_000, message: 'de vuelta, «avanzar» se enciende' }).toBe(false);
  });

  test('SR-5. La hora de la salida se guarda con el progreso, y tras recargar la gracia sigue donde iba: agotada, no hay otra', async ({ page }) => {
    await hastaQueOiga(page, A_30, 'NAVEGACION.GPS.RESTRINGIDO', 'sale de rango, a 30 m: 7 minutos de gracia', (d) => d?.franja === 'fuera');
    const salida = (await oyeElPadre(page, 'NAVEGACION.GPS.RESTRINGIDO')).at(-1).timestampSalioDeRango;
    await expect.poll(() => salidaGuardada(page), { timeout: 10_000, message: 'la hora de la salida queda guardada con el progreso' }).toEqual({ idPunto: PARADA.id, desde: salida });

    // Como si hubieran pasado 8 minutos desde la salida: la gracia de «fuera» (7) ya se ha agotado.
    await recargarYReanudar(page, logs, () => {
      const p = JSON.parse(localStorage.getItem('vv_progreso'));
      p.salidaDeRango.desde -= 8 * 60 * 1000;
      localStorage.setItem('vv_progreso', JSON.stringify(p));
    });
    await hastaQueOiga(page, A_30, 'NAVEGACION.USUARIO_FUERA_RANGO', 'tras recargar sigue fuera, con la gracia ya agotada: no hay otra');
  });

  test('SR-6. Control: tras recargar con la gracia corriendo, no hay fuera de rango', async ({ page }) => {
    await hastaQueOiga(page, A_30, 'NAVEGACION.GPS.RESTRINGIDO', 'sale de rango, a 30 m: 7 minutos de gracia', (d) => d?.franja === 'fuera');
    await recargarYReanudar(page, logs);
    await hastaQueOiga(page, A_30, 'NAVEGACION.GPS.RESTRINGIDO', 'control: tras recargar, hijo2 mide la lectura fuera de rango');
    // VENTANA-OBSERVACION: que el fuera de rango NO llega no admite poll; hijo2 ya ha juzgado la lectura (el aviso de arriba)
    await page.waitForTimeout(1_000);
    expect(await oyeElPadre(page, 'NAVEGACION.USUARIO_FUERA_RANGO'), 'la gracia sigue corriendo: sin fuera de rango').toEqual([]);
  });

  test('SR-7. Volver a activar el elemento le devuelve a hijo2 la hora de la salida', async ({ page }) => {
    await hastaQueOiga(page, A_30, 'NAVEGACION.GPS.RESTRINGIDO', 'sale de rango');
    const salida = (await oyeElPadre(page, 'NAVEGACION.GPS.RESTRINGIDO')).at(-1).timestampSalioDeRango;
    const antes = (await cambiosDeHijo2(page)).length;
    await activar(page, logs);
    await expect.poll(async () => (await cambiosDeHijo2(page)).slice(antes).at(-1) ?? null, { timeout: 10_000, message: 'el cambio de parada a hijo2 lleva la hora de la salida' })
      .toMatchObject({ idPunto: PARADA.id, fueraDesde: salida });
  });
});
