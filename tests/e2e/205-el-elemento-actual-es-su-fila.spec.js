/**
 * 205 — El elemento actual del padre es su fila, y de ella salen su número de punto y la clave de su ficha
 *
 * POR QUE EXISTE
 *
 * El padre llevaba el elemento actual dos veces: la fila (`estado.elementoActual`) y un id suelto (`estado.paradaActual`), que
 * guardaba tal cual llegaba en el mensaje: el número de punto (`Av1-P-1`) por los caminos del padre y la clave con su prefijo
 * (`padre-P1`) tras un toque de hijo5, en modo DEV. La clave de la ficha se repetía en catorce sitios, con una de reserva
 * fabricada con el prefijo (`padre-Av1-P-1`, que no es la de ninguna fila), y el número de punto en otros tantos. Ahora el
 * elemento es la fila; su número de punto sale de un solo sitio (`idPuntoDe`), su clave también (`claveDe`, la `padreid`), y
 * la fila de un número de punto, de una sola búsqueda (`filaPorPunto`). Lo guardado en el dispositivo no cambia de forma.
 *
 *   EA-1  Tras un toque de hijo5, el padre no guarda el id con su prefijo: no lleva `paradaActual`, y su elemento es la
 *         fila de la parada (su punto `Av1-P-1`, su clave `padre-P1`). Control: el toque cambia el elemento.
 *   EA-2  Al entrar en CASA otra vez tras ese toque, lo congelado es el número de punto (`Av1-P-1`), no el id del toque.
 *   EA-3  La ficha de un elemento no guarda su tipo, que no lee nadie. Control: la ficha existe, con la clave de la fila.
 *   EA-4  El padre publica sus tres ayudantes (idPuntoDe, claveDe y filaPorPunto) y no findIndexByPadreIdOrId.
 *   EA-5  Lo guardado con la forma de hoy (el registro de cada elemento completado con su `padreId` fabricado, el rescate
 *         por su número de punto) se reanuda igual: un tramo rescatado y completado vuelve listo para avanzar, con su rescate.
 *   EA-6  Y una parada a medias vuelve con su ficha (guardada por su `padreid`). EA-5 y EA-6 son lo que no puede cambiar:
 *         pasan antes y después.
 *   EA-7  En el padre, el número de punto de una fila lo calcula solo `idPuntoDe`: ningún otro sitio lo saca a mano de
 *         su `parada_id` y su `tramo_id`. No abre la aplicación: lee el código del padre.
 *
 * Por los caminos reales: el toque, con el botón de hijo5; la reanudación, recargando la página y pulsando «Continuar».
 *
 * ROJO ANTES QUE VERDE: con el padre anterior caen EA-1 (`paradaActual = 'padre-P1'`), EA-2 (congela `padre-P1`), EA-3
 * (la ficha lleva `tipo`) y EA-4 (no hay ayudantes); EA-5 y EA-6 pasan antes y después. EA-7 cae con los dos sitios que lo calculaban a mano.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

// Aventura1 (js/aventuras-ID-padre.js y js/coordenadas-aventuras.js).
const INICIO = { lat: 39.47876, lng: -0.37626 };
const P1 = { punto: 'Av1-P-1', clave: 'padre-P1' };

async function cargarAventura(page, { casa }) {
  await page.evaluate(async () => {
    globalThis.aventuraSeleccionada = 'Aventura1';
    globalThis.idiomaSeleccionado = 'es';
    if (typeof globalThis.__cargarDatosAventuraDiferidos === 'function') await globalThis.__cargarDatosAventuraDiferidos();
    if (!globalThis.AVENTURA_PARADAS?.length) {
      const coords = globalThis.__vv_DATOS_AVENTURAS?.Aventura1?.['coordenadas-hijo2.html']?.coordenadas;
      if (coords?.length) globalThis.AVENTURA_PARADAS = coords;
    }
  });
  await cargarHijosDelPadre(page, { casa });
  const hijos = casa ? ['hijo2', 'hijo3', 'hijo4', 'hijo5'] : ['hijo2', 'hijo3', 'hijo4'];
  await page.waitForFunction((hs) => hs.every((h) => globalThis.estadoPadre?.hijosInicializados?.has(h)), hijos, { timeout: 90_000 });
}

/** En CASA con el modo DEV, como lo deja la activación de desarrollo: hijo5 a la vista con sus botones. */
async function entrarEnCasa(page) {
  await page.evaluate(() => { globalThis._devModeActivo = true; });
  await page.evaluate(() => globalThis.mensajeria.despacharLocal({ tipo: 'SISTEMA.CAMBIO_MODO', datos: { modo: 'casa' } }));
  await expect.poll(() => page.evaluate(() => globalThis.estadoPadre?.modo?.actual), { timeout: 30_000 }).toBe('casa');
  const hijo5 = page.frames().find((f) => f.name() === 'hijo5');
  await hijo5.waitForFunction(() => document.querySelectorAll('.parada-tramo-btn').length > 0, null, { timeout: 30_000 });
  return hijo5;
}

/** El toque de hijo5 en el botón de ese número de punto (su data-id-punto). */
async function tocarEnHijo5(page, hijo5, punto) {
  await hijo5.locator(`.parada-tramo-btn[data-id-punto="${punto}"]`).click({ timeout: 15_000 });
  await expect.poll(() => page.evaluate(() => globalThis.estadoPadre.elementoActual?.parada_id ?? null), { timeout: 15_000, message: 'control: el toque cambia el elemento' }).toBe(punto);
}

test.describe('EA — El elemento actual del padre es su fila', () => {
  test.beforeEach(async ({ page, context }) => {
    // Antes del goto, para que el watchPosition real no se quede colgado en Firefox (spec 123).
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: INICIO.lat, longitude: INICIO.lng });
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
  });

  test('EA-1. Tras un toque de hijo5, el padre no guarda el id con su prefijo: su elemento es la fila', async ({ page }) => {
    await cargarAventura(page, { casa: true });
    const hijo5 = await entrarEnCasa(page);
    await tocarEnHijo5(page, hijo5, P1.punto);
    expect(await page.evaluate(() => ({
      paradaActual: 'paradaActual' in globalThis.estadoPadre,
      punto: globalThis._idDelElementoActual(),
      clave: globalThis.estadoPadre.elementoActual?.padreid ?? null,
    }))).toEqual({ paradaActual: false, punto: P1.punto, clave: P1.clave });
  });

  test('EA-2. Al entrar en CASA otra vez tras un toque, lo congelado es el número de punto', async ({ page }) => {
    await cargarAventura(page, { casa: true });
    const hijo5 = await entrarEnCasa(page);
    await tocarEnHijo5(page, hijo5, P1.punto);
    await page.evaluate(() => globalThis.mensajeria.despacharLocal({ tipo: 'SISTEMA.CAMBIO_MODO', datos: { modo: 'casa' } }));
    await expect.poll(() => page.evaluate(() => globalThis.estadoPadre.paradaRealCongelada ?? null), { timeout: 15_000 }).toBe(P1.punto);
  });

  test('EA-3. La ficha de un elemento no guarda su tipo', async ({ page }) => {
    await cargarAventura(page, { casa: false });
    await page.evaluate(() => globalThis.mensajeria.despacharLocal({ tipo: 'SISTEMA.CAMBIO_MODO', datos: { modo: 'aventura' } }));
    await expect.poll(() => page.evaluate(() => globalThis.estadoPadre.elementoActual?.parada_id ?? null), { timeout: 15_000 }).toBe('Av1-P-0');
    expect((await page.evaluate((p) => globalThis.mensajeria.despacharLocal({ tipo: 'NAVEGACION.CAMBIO_PARADA', datos: { idPunto: p } }), P1.punto))?.exito).toBe(true);
    const ficha = await page.evaluate((c) => {
      const f = globalThis.estadoPadre.pendingCompleciones?.[c];
      return f ? Object.keys(f).sort() : null;
    }, P1.clave);
    expect(ficha, 'control: la ficha existe, con la clave de la fila').not.toBeNull();
    expect(ficha).not.toContain('tipo');
  });

  test('EA-4. El padre publica idPuntoDe, claveDe y filaPorPunto, y no findIndexByPadreIdOrId', async ({ page }) => {
    await page.evaluate(() => { globalThis.aventuraSeleccionada = 'Aventura1'; globalThis.idiomaSeleccionado = 'es'; });
    expect(await page.evaluate(() => {
      const filas = globalThis.DATOS_PADRE.Aventura1.es.elementosIDpadre;
      const pre = filas.find((f) => f.tipo === 'pre-intro1');
      const p1 = filas.find((f) => f.parada_id === 'Av1-P-1');
      const tr1 = filas.find((f) => f.tramo_id === 'Av1-TR-1');
      // «No está publicada» y «devuelve null» son respuestas distintas: null es lo esperado para una fila sin punto y
      // para un punto que no existe, así que la ausencia se marca aparte (un `?? 'sin …'` taparía ese null).
      const llamar = (nombre, ...args) => (typeof globalThis[nombre] === 'function' ? globalThis[nombre](...args) : `sin ${nombre}`);
      return {
        findIndexByPadreIdOrId: typeof globalThis.findIndexByPadreIdOrId,
        puntoPreIntro: llamar('idPuntoDe', pre),
        puntoP1: llamar('idPuntoDe', p1),
        puntoTramo: llamar('idPuntoDe', tr1),
        claveTramo: llamar('claveDe', tr1),
        filaDelTramo: llamar('filaPorPunto', 'Av1-TR-1')?.padreid ?? 'sin fila',
        filaQueNoEsta: llamar('filaPorPunto', 'Av1-P-999'),
      };
    })).toEqual({
      findIndexByPadreIdOrId: 'undefined', puntoPreIntro: null, puntoP1: 'Av1-P-1', puntoTramo: 'Av1-TR-1',
      claveTramo: 'padre-TR1', filaDelTramo: 'padre-TR1', filaQueNoEsta: null,
    });
  });

  test('EA-5. Lo guardado con la forma de hoy se reanuda igual: un tramo rescatado vuelve listo para avanzar, con su rescate', async ({ page }) => {
    await reanudarCon(page,
      { indiceProgreso: 4, elementoActualId: 'Av1-TR-1', totalParadas: 68, tiempoRestante: null, tramoSkipsUsados: 1, rescateEnCurso: { elementoId: 'Av1-TR-1' }, ficha: null },
      [registro('Av1-P-0', 'audio_reto'), registro('Av1-TR-1', 'audio_llegada_tramo')]);
    await expect.poll(() => page.evaluate(() => ({
      punto: globalThis._idDelElementoActual?.() ?? null,
      listo: globalThis.estadoPadre?.paradaListaParaAvanzar === true,
      rescate: globalThis.estadoPadre?.rescateEnCurso?.elementoId ?? null,
      usados: globalThis.estadoPadre?.tramoSkipsUsados ?? null,
    })), { timeout: 60_000 }).toEqual({ punto: 'Av1-TR-1', listo: true, rescate: 'Av1-TR-1', usados: 1 });
  });

  test('EA-6. Lo guardado con la forma de hoy se reanuda igual: una parada a medias vuelve con su ficha', async ({ page }) => {
    await reanudarCon(page,
      { indiceProgreso: 5, elementoActualId: P1.punto, totalParadas: 68, tiempoRestante: null, tramoSkipsUsados: 1, rescateEnCurso: null,
        ficha: { clave: P1.clave, llegada: true, audio: true, reto: false, retosCompletadosCount: 0 } },
      [registro('Av1-P-0', 'audio_reto'), registro('Av1-TR-1', 'audio_llegada_tramo')]);
    await expect.poll(() => page.evaluate((c) => {
      const f = globalThis.estadoPadre?.pendingCompleciones?.[c];
      return { punto: globalThis._idDelElementoActual?.() ?? null, llegada: f?.llegada ?? null, audio: f?.audio ?? null, reto: f?.reto ?? null };
    }, P1.clave), { timeout: 60_000 }).toEqual({ punto: P1.punto, llegada: true, audio: true, reto: false });
  });
});

/** El registro de un elemento completado tal como lo guarda la app sin este cambio (medido): con el `padreId` fabricado. */
function registro(id, causa) {
  return [id, { paradaId: id, padreId: `padre-${id}`, origen: 'padre-pending', coordenadas: null, distancia: null, causa, timestamp: Date.now() - 60_000 }];
}

/** Escribe en el dispositivo una sesión guardada de hace un minuto, recarga y pulsa «Continuar» (como el spec 148). */
async function reanudarCon(page, progreso, completadas) {
  await page.evaluate(({ p, c }) => {
    const hace = Date.now() - 60_000;
    localStorage.setItem('vv_aventura_iniciada', JSON.stringify({ aventura: 'Aventura1', idioma: 'es', modo: 'aventura', dev: false, timestamp: hace }));
    localStorage.setItem('vv_progreso', JSON.stringify({ ...p, aventura: 'Aventura1', idioma: 'es', timestamp: hace }));
    localStorage.setItem('vv_paradas_completadas', JSON.stringify(c));
    localStorage.setItem('vv_idioma', 'es');
  }, { p: progreso, c: completadas });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#btn-continuar-aventura', { timeout: 60_000 });
  await page.evaluate(() => document.getElementById('btn-continuar-aventura').click());
}

test.describe('EA — El número de punto de una fila, de un solo sitio', () => {
  test('EA-7. En el padre, el número de punto de una fila solo lo calcula idPuntoDe', () => {
    const fs = require('fs');
    const codigo = fs.readFileSync(path.join(__dirname, '..', '..', 'codigo-padre.html'), 'utf8').replace(/\r\n/g, '\n');
    // `parada_id || tramo_id`, o al revés, con o sin `?.`: la forma de sacar el punto de una fila.
    const RE = /\b(?:parada_id|tramo_id)\s*\|\|\s*[\w$.?]*\b(?:tramo_id|parada_id)\b/g;
    const lineas = [...codigo.matchAll(RE)].map((m) => codigo.slice(0, m.index).split('\n').length);
    const inicio = codigo.split('\n').findIndex((l) => l.includes('function idPuntoDe(fila) {')) + 1;
    expect(inicio, 'idPuntoDe está en el padre').toBeGreaterThan(0);
    expect(lineas, 'el punto de una fila, solo en la primera línea de idPuntoDe').toEqual([inicio + 1]);
  });
});
