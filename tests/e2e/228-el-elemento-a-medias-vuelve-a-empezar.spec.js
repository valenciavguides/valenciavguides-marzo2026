/**
 * 228 — Fuera de rango con la gracia agotada, el elemento a medias vuelve a empezar
 *
 * POR QUE EXISTE
 *
 * Decisión del usuario: lo que se deja a medias se repite entero, como si el usuario acabara de llegar (una vez de vuelta en
 * sus coordenadas). Al agotarse la gracia fuera de rango (NAVEGACION.USUARIO_FUERA_RANGO, de hijo2), el padre apagaba el
 * audio, el botón de retos y «avanzar», y la ficha seguía con lo hecho: al volver bastaba lo que faltaba.
 *
 * Una parada (y el inicio) vuelve a empezar entera: su llegada, su audio desde el principio —aunque ya estuviera escuchado: la
 * barra de progreso deja adelantarlo— y su reto, con la ventana del reto cerrada si estaba abierta. Un tramo conserva el
 * camino andado (el mapa lo cuenta por tramo, y es el mismo) y su audio si ya estaba escuchado; su llegada se pierde. Lo
 * completado que espera «avanzar» no se toca, ni lo que todavía no ha empezado: una parada a la que aún no se ha llegado.
 *
 *   RE-1  Una parada con la llegada y el reto hechos vuelve a empezar: la ficha a cero, la cola de retos sin hechos, el audio
 *         al principio (⏹) y, a hijo2, el cambio de parada sin la llegada; sigue fuera de rango. De vuelta, la llegada cuenta.
 *   RE-2  Con la ventana del reto abierta, la ventana se cierra.
 *   RE-3  Control: una parada completada, que espera «avanzar», no se toca.
 *   RE-4  Un tramo con el audio escuchado lo conserva, y el camino andado: de vuelta en su final, se completa sin volver a
 *         andarlo.
 *   RE-5  Un tramo con su llegada y el audio sin escuchar conserva la llegada, y su audio vuelve al principio (⏹).
 *   RE-6  Control: una parada a la que aún no se ha llegado no vuelve a empezar (su fuera de rango, sin gracia antes de la
 *         llegada, llega nada más alejarse).
 *   RE-7  hijo3, con su audio sonando, al pedírselo otra vez lo deja sonar donde va: lo que hace la recuperación de hijo2,
 *         que vuelve a activar el elemento, lo cortaba.
 *   RE-8  Con su audio sonando, al pedirle otro, para el que suena y le dice al padre que está en pausa: cambiar el fichero
 *         lo para sin el evento `pause`, y el recordatorio «pulse play» del padre lo daba por sonando.
 *
 * Por los caminos reales: el padre con sus hijos en AVENTURA, las lecturas por el mapa (como los specs 57 y 224), el botón de
 * saltar el audio (en inglés los audios no tienen fichero, como en el spec 124), el reto resuelto desde hijo4 y la ventana del
 * reto abierta con el botón de retos de hijo3 (como el spec 192). La salida de rango, de verdad: lecturas a 300 m hasta que
 * hijo2 la confirma. El fin de la gracia, el aviso que hijo2 manda entonces (USUARIO_FUERA_RANGO), por su propio bus: los 15
 * minutos de «lejos» no caben en un test, y que hijo2 lo mande a su hora lo fija el spec 229. RE-7 y RE-8, en hijo3 dentro del
 * marco, con audios reales.
 *
 * ROJO ANTES QUE VERDE: sin el reinicio caen RE-1 (la ficha conserva la llegada y el reto), RE-2 (la ventana sigue abierta),
 * RE-4 en su control (el tramo no vuelve a empezar) y RE-5 (su audio no vuelve al principio); RE-3 y RE-6 pasan antes y
 * después, que es lo que les toca: son lo que el reinicio no debe tocar. RE-7 cae mientras hijo3 vuelve a cargar el audio que
 * ya tiene, y RE-8 mientras cambia de fichero sin avisar de la pausa.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre, abrirHijoEnMarco, recibidosPorElMarco, enviarAlHijo } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
// Puntos reales de la Aventura1 en inglés (js/aventuras-ID-padre.js y js/coordenadas-aventuras.js): la parada 1, con audio y
// con reto, y el tramo 1, con audio y sin reto, que acaba en ella.
const PARADA = { id: 'Av1-P-1', clave: 'padre-P1', lat: 39.47959, lng: -0.37583, audio: 'audio-Av1-P-1-en', reto: 'R4-Av1-en' };
const TRAMO = { id: 'Av1-TR-1', clave: 'padre-TR1', audio: 'audio-Av1-TR-1-en' };
const R = 6371000; // el radio de la Tierra de calcularDistancia (js/utils.js)
const alNorte = (p, metros) => ({ lat: p.lat + (metros / R) * (180 / Math.PI), lng: p.lng });
// A 300 m de la parada y del final del tramo (son el mismo sitio): la franja «lejos».
const LEJOS = alNorte(PARADA, 300);

/**
 * Una lectura del GPS por el mismo sitio por el que entra la del sensor, con su hora: una por segundo, en un reloj de la
 * página que va por delante del real (el recorrido de un tramo juzga cada salto por su velocidad, y la lectura real del
 * sensor, más vieja que la referencia, no cuenta).
 */
const lectura = (page, p) => page.evaluate((x) => {
  globalThis.__horaGpsE2E = (globalThis.__horaGpsE2E ?? Date.now() + 5_000) + 1_000;
  return globalThis.funcionesMapa.procesarPosicionGPSParaAventura({ coords: { latitude: x.lat, longitude: x.lng, accuracy: 5 }, timestamp: globalThis.__horaGpsE2E });
}, p);

const padre = (page, p) => page.evaluate((x) => {
  const e = globalThis.estadoPadre;
  const f = e?.pendingCompleciones?.[x.clave];
  return {
    ficha: f ? { llegada: f.llegada, audio: f.audio, reto: f.reto } : null,
    completado: !!e?.paradasCompletadas?.has(x.id),
    listaParaAvanzar: e?.paradaListaParaAvanzar === true,
    fueraDeRango: e?.usuarioFueraRango?.activo === true,
    retosHechos: [...(e?.retoActual?.colaCompletados || [])],
  };
}, p);
const audioApagado = (page) => page.evaluate(() => document.getElementById('audio-main-toggle-btn')?.disabled ?? null);
const ventanaDelRetoAbierta = (page) => page.evaluate(() => document.getElementById('hijo4')?.classList.contains('visible') === true);
const marco = (page, nombre) => page.frames().find((f) => f.name() === nombre);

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

/**
 * Lo que oyen del padre hijo2 (el cambio de parada) e hijo3 (la petición de audio), y lo que el padre oye de hijo2 (el fuera de
 * rango).
 */
async function ponerOidos(page) {
  await page.evaluate(() => {
    const oir = (id, patron) => {
      const w = document.getElementById(id).contentWindow;
      w.__delPadre = [];
      w.addEventListener('message', (e) => { if (e.source === w.parent && patron.test(e.data?.tipo)) w.__delPadre.push(e.data.datos ?? null); });
    };
    oir('hijo2', /^NAVEGACION\.CAMBIO_PARADA$/);
    oir('hijo3', /^AUDIO\.REPRODUCIR_REQUEST$/);
    const h3 = document.getElementById('hijo3').contentWindow;
    h3.__ordenes = [];
    h3.addEventListener('message', (e) => { if (e.source === h3.parent && e.data?.tipo === 'UI.ACCION_USUARIO' && e.data.datos?.accion === 'audio_control') h3.__ordenes.push(e.data.datos.comando); });
    globalThis.__fuerasDeRango = [];
    globalThis.addEventListener('message', (e) => {
      if (e.data?.origen === 'hijo2' && e.data?.tipo === 'NAVEGACION.USUARIO_FUERA_RANGO') globalThis.__fuerasDeRango.push(e.data.datos?.idPunto ?? null);
    });
  });
}
const delPadre = (page, hijo) => page.evaluate((h) => [...(document.getElementById(h).contentWindow.__delPadre || [])], hijo);
const cambiosAHijo2 = async (page, id) => (await delPadre(page, 'hijo2')).filter((d) => d?.idPunto === id);
const audiosPedidos = async (page, audio) => (await delPadre(page, 'hijo3')).filter((d) => d?.audioId === audio).length;
const fuerasDeRango = (page, id) => page.evaluate((i) => (globalThis.__fuerasDeRango || []).filter((x) => x === i).length, id);
/** Las órdenes del audio (⏹, ▶…) que hijo3 recibe del padre. */
const ordenesDelAudio = (page) => page.evaluate(() => [...(document.getElementById('hijo3').contentWindow.__ordenes || [])]);

/** Activa el punto por el bus y espera a que hijo2 lo tome (lo dice en su registro, después de tomarlo). */
async function activar(page, logs, id) {
  const r = await page.evaluate((i) => globalThis.mensajeria.despacharLocal({ tipo: 'NAVEGACION.CAMBIO_PARADA', datos: { idPunto: i } }), id);
  expect(r?.exito, `el punto ${id} tiene que activarse: ${JSON.stringify(r)}`).toBe(true);
  await expect.poll(() => logs.some((l) => l.includes(`[hijo2][CAMBIO_PARADA] parada=${id} `)), { timeout: 10_000, message: `hijo2 toma ${id}` }).toBe(true);
}

/** Una lectura en el punto por vuelta, hasta que la llegada consta en su ficha (o lo completa: entonces ya no tiene ficha). */
async function llegar(page, donde, p) {
  await expect.poll(async () => { await lectura(page, donde); const e = await padre(page, p); return e.ficha?.llegada === true || e.completado; },
    { timeout: 15_000, intervals: [300], message: `la llegada a ${p.id} consta en su ficha` }).toBe(true);
}

/** Lecturas a 300 m, hasta que hijo2 confirma la salida y el padre la apunta (o, sin gracia, el fuera de rango). */
async function salirDeRango(page, p) {
  await expect.poll(async () => {
    await lectura(page, LEJOS);
    return page.evaluate((i) => globalThis.estadoPadre.salidaDeRango?.idPunto === i || globalThis.estadoPadre.usuarioFueraRango?.activo === true, p.id);
  }, { timeout: 15_000, intervals: [300], message: `a 300 m de ${p.id}, hijo2 confirma la salida y el padre la apunta` }).toBe(true);
}

/**
 * Sale de rango y se le agota la gracia: la salida, de verdad (salirDeRango); el fin de la gracia, el aviso que hijo2 manda
 * entonces, por su propio bus (ver la cabecera).
 */
async function alejarse(page, p) {
  await salirDeRango(page, p);
  const enviado = await page.evaluate((i) => document.getElementById('hijo2').contentWindow.mensajeria.enviarMensaje({
    tipo: 'NAVEGACION.USUARIO_FUERA_RANGO', destino: 'padre', datos: { distancia: 300, franja: 'lejos', idPunto: i, timestamp: Date.now() },
  }), p.id);
  expect(enviado, 'hijo2 tiene que poder mandar USUARIO_FUERA_RANGO').toBe(true);
  await expect.poll(async () => (await padre(page, p)).fueraDeRango, { timeout: 10_000, message: `agotada la gracia, el padre apunta el fuera de rango de ${p.id}` }).toBe(true);
}

async function saltarElAudio(page, p) {
  await page.evaluate(() => document.getElementById('audio-action-skip').click());
  await expect.poll(async () => (await padre(page, p)).ficha?.audio, { timeout: 10_000, message: 'el audio saltado consta como terminado' }).toBe(true);
}

async function resolverElReto(page) {
  const enviado = await page.evaluate((retoId) => document.getElementById('hijo4').contentWindow.mensajeria.enviarMensaje({ tipo: 'RETO.COMPLETADO', destino: 'padre', datos: { retoId, correcto: true } }), PARADA.reto);
  expect(enviado, 'hijo4 tiene que poder mandar RETO.COMPLETADO').toBe(true);
}

/** Recorre a paso humano (1,4 m por lectura) los puntos del tramo, del primero al último que se le pida, y se queda allí. */
async function andarElTramo(page, { hastaElFinal }) {
  await page.evaluate(async ({ id, hastaElFinal: entero }) => {
    const el = globalThis.AVENTURA_PARADAS.find((c) => c.id === id);
    const pts = [el.inicio, ...(el.waypoints || []), ...(entero ? [el.fin] : [])];
    const D = (a, b) => {
      const t = (x) => x * Math.PI / 180;
      const s = Math.sin(t(b.lat - a.lat) / 2) ** 2 + Math.cos(t(a.lat)) * Math.cos(t(b.lat)) * Math.sin(t(b.lng - a.lng) / 2) ** 2;
      return 2 * 6371000 * Math.asin(Math.sqrt(s));
    };
    const posiciones = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const n = Math.max(1, Math.round(D(pts[i], pts[i + 1]) / 1.4));
      for (let k = 0; k < n; k++) posiciones.push({ lat: pts[i].lat + (pts[i + 1].lat - pts[i].lat) * (k / n), lng: pts[i].lng + (pts[i + 1].lng - pts[i].lng) * (k / n) });
    }
    for (let i = 0; i < 6; i++) posiciones.push(pts.at(-1));
    // A 1,4 m/s, una lectura por segundo, con el reloj de `lectura`.
    for (const p of posiciones) {
      globalThis.__horaGpsE2E = (globalThis.__horaGpsE2E ?? Date.now() + 5_000) + 1_000;
      await globalThis.funcionesMapa.procesarPosicionGPSParaAventura({ coords: { latitude: p.lat, longitude: p.lng, accuracy: 5 }, timestamp: globalThis.__horaGpsE2E });
    }
  }, { id: TRAMO.id, hastaElFinal });
}

test.describe('RE — Fuera de rango con la gracia agotada, el elemento a medias vuelve a empezar', () => {
  let logs;

  test.beforeEach(async ({ page, context }) => {
    test.setTimeout(150_000);
    // Antes del goto: sin esto, el watchPosition real que arranca al entrar en AVENTURA se queda colgado en Firefox. El
    // sensor emulado está a 30 m de la parada (y del final del tramo): no da ninguna llegada que el caso no haya buscado.
    await context.grantPermissions(['geolocation']);
    const cerca = alNorte(PARADA, 30);
    await context.setGeolocation({ latitude: cerca.lat, longitude: cerca.lng });
    logs = [];
    page.on('console', (m) => logs.push(m.text()));
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
    await prepararPadreConHijos(page);
    await ponerOidos(page);
  });

  test('RE-1. Una parada con la llegada y el reto hechos vuelve a empezar entera; de vuelta, la llegada cuenta', async ({ page }) => {
    await activar(page, logs, PARADA.id);
    await llegar(page, PARADA, PARADA);
    await resolverElReto(page);
    await expect.poll(() => padre(page, PARADA), { timeout: 10_000, message: 'precondición: la parada a medias, con la llegada y el reto' })
      .toMatchObject({ ficha: { llegada: true, audio: false, reto: true }, retosHechos: [PARADA.reto], completado: false });
    const cambios = (await cambiosAHijo2(page, PARADA.id)).length;

    await alejarse(page, PARADA);

    await expect.poll(async () => (await padre(page, PARADA)).ficha, { timeout: 10_000, message: 'la ficha vuelve a cero' })
      .toEqual({ llegada: false, audio: false, reto: false });
    expect((await padre(page, PARADA)).retosHechos, 'y la cola de retos, sin ninguno hecho').toEqual([]);
    await expect.poll(() => ordenesDelAudio(page), { timeout: 10_000, message: 'el audio vuelve al principio: hijo3 recibe ⏹' }).toContain('stop');
    await expect.poll(async () => (await cambiosAHijo2(page, PARADA.id)).slice(cambios).at(-1) ?? null,
      { timeout: 10_000, message: 'a hijo2, el cambio de parada sin la llegada' }).toMatchObject({ idPunto: PARADA.id, llegada: false });
    expect((await padre(page, PARADA)).fueraDeRango, 'el elemento es el mismo: sigue fuera de rango').toBe(true);
    expect(await audioApagado(page), 'con el audio apagado').toBe(true);

    await llegar(page, PARADA, PARADA);
    await expect.poll(() => padre(page, PARADA), { timeout: 10_000, message: 'de vuelta en la parada: dentro de rango, con la llegada y nada más' })
      .toMatchObject({ ficha: { llegada: true, audio: false, reto: false }, fueraDeRango: false });
  });

  test('RE-2. Con la ventana del reto abierta, al volver a empezar la ventana se cierra', async ({ page }) => {
    await activar(page, logs, PARADA.id);
    await llegar(page, PARADA, PARADA);
    await saltarElAudio(page, PARADA);
    await expect.poll(() => marco(page, 'hijo3').evaluate(() => document.getElementById('retosBtn').disabled), { timeout: 10_000, message: 'precondición: el botón de retos, encendido' }).toBe(false);
    await marco(page, 'hijo3').evaluate(() => document.getElementById('retosBtn').click());
    await expect.poll(() => ventanaDelRetoAbierta(page), { timeout: 15_000, message: 'precondición: la ventana del reto, abierta' }).toBe(true);

    await alejarse(page, PARADA);

    await expect.poll(() => ventanaDelRetoAbierta(page), { timeout: 10_000, message: 'la ventana del reto se cierra' }).toBe(false);
    await expect.poll(async () => (await padre(page, PARADA)).ficha, { timeout: 10_000, message: 'y la ficha vuelve a cero' })
      .toEqual({ llegada: false, audio: false, reto: false });
  });

  test('RE-3. Control: una parada completada, que espera «avanzar», no se toca', async ({ page }) => {
    await activar(page, logs, PARADA.id);
    await llegar(page, PARADA, PARADA);
    await saltarElAudio(page, PARADA);
    await resolverElReto(page);
    await expect.poll(() => padre(page, PARADA), { timeout: 10_000, message: 'precondición: la parada completada, lista para avanzar' })
      .toMatchObject({ completado: true, listaParaAvanzar: true });
    const audios = await audiosPedidos(page, PARADA.audio);
    const cambios = (await cambiosAHijo2(page, PARADA.id)).length;

    await alejarse(page, PARADA);
    // VENTANA-OBSERVACION: que el padre NO vuelve a activar la parada no admite poll; el fuera de rango ya está apuntado
    await page.waitForTimeout(1_500);
    expect(await padre(page, PARADA), 'sigue completada y lista para avanzar').toMatchObject({ completado: true, listaParaAvanzar: true });
    expect(await audiosPedidos(page, PARADA.audio), 'sin volver a pedir el audio').toBe(audios);
    expect((await cambiosAHijo2(page, PARADA.id)).length, 'ni a hijo2 otro cambio de parada').toBe(cambios);
  });

  test('RE-4. Un tramo con el audio escuchado lo conserva, y el camino andado: de vuelta en su final, se completa', async ({ page }) => {
    await activar(page, logs, TRAMO.id);
    await saltarElAudio(page, TRAMO);
    await andarElTramo(page, { hastaElFinal: false });
    expect((await padre(page, TRAMO)).ficha, 'precondición: andado casi entero, sin llegar a su final, con el audio escuchado')
      .toEqual({ llegada: false, audio: true, reto: false });
    const cambios = (await cambiosAHijo2(page, TRAMO.id)).length;

    await alejarse(page, TRAMO);
    await expect.poll(async () => (await cambiosAHijo2(page, TRAMO.id)).length, { timeout: 10_000, message: 'control: el tramo vuelve a empezar (hijo2 recibe su cambio de parada)' }).toBeGreaterThan(cambios);
    expect((await padre(page, TRAMO)).ficha, 'conserva el audio escuchado').toEqual({ llegada: false, audio: true, reto: false });

    await llegar(page, PARADA, TRAMO);
    await expect.poll(() => padre(page, TRAMO), { timeout: 10_000, message: 'sin volver a andarlo, la llegada a su final lo completa' })
      .toMatchObject({ completado: true, listaParaAvanzar: true });
    expect(await ordenesDelAudio(page), 'su audio, escuchado, no vuelve al principio').not.toContain('stop');
  });

  test('RE-5. Un tramo con su llegada y el audio sin escuchar conserva la llegada, y su audio vuelve al principio', async ({ page }) => {
    await activar(page, logs, TRAMO.id);
    await andarElTramo(page, { hastaElFinal: true });
    await expect.poll(async () => (await padre(page, TRAMO)).ficha, { timeout: 10_000, message: 'precondición: andado entero, con la llegada y el audio sin escuchar' })
      .toEqual({ llegada: true, audio: false, reto: false });
    const cambios = (await cambiosAHijo2(page, TRAMO.id)).length;

    await alejarse(page, TRAMO);

    await expect.poll(async () => (await cambiosAHijo2(page, TRAMO.id)).slice(cambios).at(-1) ?? null,
      { timeout: 10_000, message: 'vuelve a empezar: a hijo2, el cambio de parada con la llegada que conserva' }).toMatchObject({ idPunto: TRAMO.id, llegada: true });
    expect((await padre(page, TRAMO)).ficha, 'conserva la llegada; el audio, sin escuchar').toEqual({ llegada: true, audio: false, reto: false });
    await expect.poll(() => ordenesDelAudio(page), { timeout: 10_000, message: 'y su audio vuelve al principio: hijo3 recibe ⏹' }).toContain('stop');
  });

  test('RE-6. Control: una parada a la que aún no se ha llegado no vuelve a empezar', async ({ page }) => {
    await activar(page, logs, PARADA.id);
    await expect.poll(() => audiosPedidos(page, PARADA.audio), { timeout: 10_000, message: 'precondición: la activación pide su audio' }).toBeGreaterThan(0);
    const audios = await audiosPedidos(page, PARADA.audio);
    const cambios = (await cambiosAHijo2(page, PARADA.id)).length;

    await salirDeRango(page, PARADA);
    await expect.poll(() => fuerasDeRango(page, PARADA.id), { timeout: 10_000, message: 'control: hijo2 avisa del fuera de rango, sin gracia antes de la llegada' }).toBeGreaterThan(0);
    await expect.poll(async () => (await padre(page, PARADA)).fueraDeRango, { timeout: 10_000, message: 'y el padre lo apunta' }).toBe(true);
    // VENTANA-OBSERVACION: que el padre NO vuelve a activar la parada no admite poll; el fuera de rango ya está apuntado
    await page.waitForTimeout(1_500);
    expect(await audiosPedidos(page, PARADA.audio), 'sin volver a pedir el audio').toBe(audios);
    expect((await cambiosAHijo2(page, PARADA.id)).length, 'ni a hijo2 otro cambio de parada').toBe(cambios);
  });
});

test.describe('RE — hijo3, al pedirle un audio con el suyo sonando', () => {
  const pedido = (audioId, fichero) => ({ tipo: 'AUDIO.REPRODUCIR_REQUEST', origen: 'padre', destino: 'hijo3',
    datos: { audioId, autoplay: false, audioData: { id: audioId, file: `/audios-aventuras/espanol/${fichero}` } } });
  const A = pedido('audio-de-prueba-a', '01-intro-espanol-1.mp3');
  const B = pedido('audio-de-prueba-b', '02-intro-espanol-2.mp3');
  const reproductor = (hijo) => hijo.evaluate(() => { const a = document.getElementById('audioPlayer'); return { pausado: a.paused, segundo: a.currentTime }; });
  const pausasDe = async (page, id) => (await recibidosPorElMarco(page)).filter((m) => m.tipo === 'AUDIO.ESTADO_ACTUALIZADO' && m.datos?.audioId === id && m.datos?.estado === 'pausado').length;

  /** hijo3 en el marco, con el audio A sonando (sin sonido: un audio silenciado puede sonar sin un gesto del usuario). */
  async function conAsonando(page) {
    const hijo = await abrirHijoEnMarco(page, 'audio-hijo3.html');
    await enviarAlHijo(page, A);
    await expect.poll(() => hijo.evaluate(() => document.getElementById('audioPlayer').src), { timeout: 5_000, message: 'precondición: hijo3 prepara el audio' }).toContain('01-intro-espanol-1.mp3');
    await hijo.evaluate(async () => { const a = document.getElementById('audioPlayer'); a.muted = true; await a.play(); });
    await expect.poll(async () => (await reproductor(hijo)).segundo, { timeout: 15_000, message: 'precondición: el audio suena' }).toBeGreaterThan(0.5);
    return hijo;
  }

  test('RE-7. El mismo, otra vez: lo deja sonar donde va', async ({ page }) => {
    const hijo = await conAsonando(page);
    const antes = (await reproductor(hijo)).segundo;

    await enviarAlHijo(page, A);

    // VENTANA-OBSERVACION: que hijo3 NO corta el audio no admite poll; un segundo para que el pedido llegue y se atienda
    await page.waitForTimeout(1_000);
    const despues = await reproductor(hijo);
    expect(despues.pausado, 'sigue sonando').toBe(false);
    expect(despues.segundo, 'donde iba, no al principio').toBeGreaterThan(antes);
  });

  test('RE-8. Otro: para el que suena y le dice al padre que está en pausa', async ({ page }) => {
    const hijo = await conAsonando(page);
    const antes = await pausasDe(page, A.datos.audioId);

    await enviarAlHijo(page, B);

    await expect.poll(() => hijo.evaluate(() => document.getElementById('audioPlayer').src), { timeout: 5_000, message: 'hijo3 prepara el audio nuevo' }).toContain('02-intro-espanol-2.mp3');
    await expect.poll(() => reproductor(hijo), { timeout: 5_000, message: 'parado y al principio' }).toEqual({ pausado: true, segundo: 0 });
    await expect.poll(() => pausasDe(page, A.datos.audioId), { timeout: 5_000, message: 'y el padre sabe que el que sonaba está en pausa' }).toBeGreaterThan(antes);
  });
});
