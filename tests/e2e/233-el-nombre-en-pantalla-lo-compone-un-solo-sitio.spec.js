/**
 * 233 — El nombre en pantalla lo compone un solo sitio, en el idioma elegido
 *
 * POR QUE EXISTE
 *
 * El nombre de un elemento salía de tres sitios, cada uno con su forma: el título de su audio (js/audios-aventuras.js,
 * «Parada 1: …», la palabra traducida y el nombre en español) en el banner de hijo3, el listado y la ventana de la imagen;
 * el `nombre` de la tabla del mapa en los carteles de llegada y de bienvenida; y el de la fila del padre en los carteles de
 * transición y el rescate. Ninguno en el idioma del usuario.
 *
 * Decisión del usuario (puntos 10 y 11 de su lista): una tabla de nombres por idioma (js/traducciones-nombres.js, la genera
 * tools/nombres-en-pantalla/generar.cjs) y un solo compositor (js/nombres-en-pantalla.js): una parada, «📌N: nombre»; un
 * tramo, «📌N: inicio → 🎯: fin»; en el banner del audio, « 🧭» al final. N es el número del id del elemento. Sin nombre en
 * el idioma elegido, el español, y se dice en la consola.
 *
 *   CO-1  Una parada: «📌N: nombre», con el nombre corregido de la tabla (no el de los datos).
 *   CO-2  Un tramo: «📌N: inicio → 🎯: fin»; con el banner, « 🧭» al final.
 *   CO-3  El inicio lleva el 0; un tramo sin flecha en los datos tiene el mismo inicio y fin.
 *   CO-4  Un idioma sin tabla (la del francés, quitada en la página): el español, y se dice una vez; un punto que no existe:
 *         null, y se dice.
 *   CO-5  Una referencia del mapa: su nombre tal cual; una sin nombre, vacío y sin aviso.
 *   CO-6  Cada idioma de la app tiene su tabla, con todos los puntos del español en cada aventura.
 *   BN-1  El banner de hijo3 enseña el rótulo del elemento al activarse, una parada y un tramo, con su 🧭.
 *   BN-2  Recargado hijo3, el banner vuelve con el rótulo del elemento.
 *   IM-1  La ventana de la imagen lleva el rótulo del elemento en el encabezado de su texto y su nombre en el alt de la foto.
 *   CA-1  El cartel de paso a un tramo nombra lo terminado y el tramo con los nombres de la tabla.
 *   CA-2  El cartel de paso entre dos paradas, también.
 *   CA-3  Dos paradas seguidas con el mismo nombre en la tabla (dos de la Lonja, que en las filas del padre se llaman
 *         distinto): el cartel no lo repite y dice que la siguiente está en el mismo lugar.
 *   CA-4  El cartel «Ha llegado» del inicio lleva el nombre de la tabla.
 *   CA-5  Las dos pantallas del rescate llevan el nombre de la tabla.
 *   CA-6  El padre manda al mapa completo cada referencia con su nombre de la tabla, y a los puntos de la ruta, ninguno: el
 *         mapa completo no los enseña.
 *   CA-7  Cada botón de hijo5 lleva el nombre de su punto de la tabla.
 *
 * Por los caminos reales: el módulo importado en la página; y el padre con sus hijos en AVENTURA, el elemento activado por
 * su cambio de parada y hijo3 recargado por su supervisor (como el spec 125). Los CA ponen en la tabla nombres centinela
 * (NOMBRES, js/traducciones-nombres.js, el mismo módulo que lee el compositor): si un cartel enseña el centinela, su nombre
 * sale de la tabla.
 *
 * ROJO ANTES QUE VERDE: sin el compositor caen todos; con los nombres de los datos en los carteles, el rescate, el mapa
 * completo y hijo5, caen CA-1 a CA-7.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const PARADA = { id: 'Av1-P-1', rotulo: '📌1: Plaza de la Crida (Puente de Serranos)' };
const TRAMO = { id: 'Av1-TR-1', rotulo: '📌1: Torres de Serranos → 🎯: Plaza de la Crida (Puente de Serranos)' };

/** Llama al compositor en la página y devuelve lo que contesta, con lo que dijo en la consola mientras. */
const componer = (page, fn, args) => page.evaluate(async ({ fn, args }) => {
  const m = await import('/js/nombres-en-pantalla.js');
  const dichos = [];
  const avisa = console.warn, falla = console.error;
  console.warn = (...a) => { dichos.push(['warn', a.join(' ')]); avisa(...a); };
  console.error = (...a) => { dichos.push(['error', a.join(' ')]); falla(...a); };
  const logger = globalThis.logger; globalThis.logger = undefined;
  try { return { r: m[fn](...args), dichos }; } finally { console.warn = avisa; console.error = falla; globalThis.logger = logger; }
}, { fn, args });

test.describe('CO — El compositor de los nombres en pantalla', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
  });

  test('CO-1. Una parada: «📌N: nombre», con el nombre corregido de la tabla', async ({ page }) => {
    expect((await componer(page, 'rotuloDelElemento', ['Aventura1', 'es', PARADA.id])).r).toBe(PARADA.rotulo);
    expect((await componer(page, 'rotuloDelElemento', ['Aventura1', 'es', 'Av1-P-23'])).r).toBe('📌23: Palacio de Comunicaciones (Correos)');
    const enLosDatos = await page.evaluate(async () => (await import('/js/coordenadas-aventuras.js')).DATOS_AVENTURAS.Aventura1.coordenadas.find((c) => c.id === 'Av1-P-23').nombre);
    expect(enLosDatos, 'control: en los datos se llama de otra forma').toBe('Palacio de Comunicaciones: Correos');
  });

  test('CO-2. Un tramo: «📌N: inicio → 🎯: fin»; con el banner, « 🧭» al final', async ({ page }) => {
    expect((await componer(page, 'rotuloDelElemento', ['Aventura1', 'es', TRAMO.id])).r).toBe(TRAMO.rotulo);
    expect((await componer(page, 'rotuloDelElemento', ['Aventura1', 'es', TRAMO.id, { banner: true }])).r).toBe(`${TRAMO.rotulo} 🧭`);
    expect((await componer(page, 'rotuloDelElemento', ['Aventura1', 'es', PARADA.id, { banner: true }])).r).toBe(`${PARADA.rotulo} 🧭`);
  });

  test('CO-3. El inicio lleva el 0; un tramo sin flecha tiene el mismo inicio y fin', async ({ page }) => {
    expect((await componer(page, 'rotuloDelElemento', ['Aventura1', 'es', 'Av1-P-0'])).r).toBe('📌0: Torres de Serranos');
    expect((await componer(page, 'rotuloDelElemento', ['Aventura1', 'es', 'Av1-TR-19'])).r)
      .toBe('📌19: Lonja de València (Mercado de la Seda) → 🎯: Lonja de València (Mercado de la Seda)');
  });

  test('CO-4. Un idioma sin tabla: el español, y se dice una vez; un punto que no existe: null, y se dice', async ({ page }) => {
    // Los doce idiomas tienen tabla (CO-6): para el caso sin tabla, se quita la del francés del mismo módulo que lee el compositor.
    await page.evaluate(async () => { delete (await import('/js/traducciones-nombres.js')).NOMBRES.fr; });
    const a = await componer(page, 'rotuloDelElemento', ['Aventura1', 'fr', PARADA.id]);
    expect(a.r, 'sin tabla en francés, el español').toBe(PARADA.rotulo);
    expect(a.dichos.filter(([n, t]) => n === 'warn' && t.includes('fr')).length, 'y se dice').toBe(1);
    const b = await componer(page, 'rotuloDelElemento', ['Aventura1', 'fr', TRAMO.id]);
    expect(b.dichos.filter(([n]) => n === 'warn').length, 'una vez por idioma, no en cada nombre').toBe(0);
    const c = await componer(page, 'rotuloDelElemento', ['Aventura1', 'es', 'Av1-P-999']);
    expect(c.r, 'un punto que no existe').toBeNull();
    expect(c.dichos.filter(([n]) => n === 'error').length, 'y se dice').toBe(1);
  });

  test('CO-5. Una referencia del mapa: su nombre tal cual; una sin nombre, vacío y sin aviso', async ({ page }) => {
    expect((await componer(page, 'nombreDelPunto', ['Aventura1', 'es', 'REF-1'])).r).toBe('Torres de Serranos');
    const v = await componer(page, 'nombreDelPunto', ['Aventura4', 'es', 'REF-39']);
    expect(v.r, 'las huellas v13 de la Aventura4 no tienen nombre').toBe('');
    expect(v.dichos, 'y no es un fallo').toEqual([]);
    expect((await componer(page, 'nombreDelPunto', ['Aventura1', 'es', TRAMO.id])).r, 'un tramo, «inicio → fin»')
      .toBe('Torres de Serranos → Plaza de la Crida (Puente de Serranos)');
  });

  test('CO-6. Cada idioma de la app tiene su tabla, con todos los puntos del español en cada aventura', async ({ page }) => {
    const r = await page.evaluate(async () => {
      const { NOMBRES } = await import('/js/traducciones-nombres.js');
      // Los idiomas de la app: los que tienen carpeta en LANG_ARCHIVO_PARRAFOS (js/data-loader.js).
      const idiomas = Object.keys((await import('/js/data-loader.js')).LANG_ARCHIVO_PARRAFOS);
      const faltan = [];
      for (const i of idiomas) {
        if (!NOMBRES[i]) { faltan.push(`${i}: sin tabla`); continue; }
        for (const [av, puntos] of Object.entries(NOMBRES.es)) {
          for (const id of Object.keys(puntos)) if (NOMBRES[i][av]?.[id] === undefined) faltan.push(`${i} ${av} ${id}`);
        }
      }
      return { idiomas: idiomas.length, faltan };
    });
    expect(r.idiomas, 'precondición: los doce idiomas de la app').toBe(12);
    expect(r.faltan, 'cada idioma, con todos los puntos').toEqual([]);
  });
});

const hijosListos = (page) => page.waitForFunction(
  () => ['hijo2', 'hijo3', 'hijo4'].every((h) => globalThis.estadoPadre?.hijosInicializados?.has(h)),
  null, { timeout: 90_000 },
);
const banner = (page) => page.evaluate(() => document.getElementById('hijo3')?.contentDocument?.getElementById('titulo-parada-text')?.textContent ?? null);

/** La Aventura1 en español, con sus datos, para el padre. */
const enLaAventura1 = (page) => page.evaluate(async () => {
  globalThis.aventuraSeleccionada = 'Aventura1';
  globalThis.idiomaSeleccionado = 'es';
  if (typeof globalThis.__cargarDatosAventuraDiferidos === 'function') await globalThis.__cargarDatosAventuraDiferidos();
  if (!globalThis.AVENTURA_PARADAS?.length) {
    const coords = globalThis.__vv_DATOS_AVENTURAS?.Aventura1?.coordenadas;
    if (coords?.length) globalThis.AVENTURA_PARADAS = coords;
  }
});

/** El padre con sus hijos reales en AVENTURA, en la Aventura1 en español; el sensor emulado, en Av1-P-1. */
async function enAventuraConLosHijos(page, context) {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: 39.47959, longitude: -0.37583 });
  await page.addInitScript({ path: MAPLIBRE_STUB });
  await injectInitSpy(page);
  await stubCDNResources(page);
  await gotoAndWaitForFase1(page);
  await enLaAventura1(page);
  await cargarHijosDelPadre(page);
  await hijosListos(page);
  await page.evaluate(() => globalThis.mensajeria.despacharLocal({ tipo: 'SISTEMA.CAMBIO_MODO', datos: { modo: 'aventura' } }));
  await expect.poll(() => page.evaluate(() => globalThis.estadoPadre.modo?.actual), { timeout: 15_000 }).toBe('aventura');
}

/** Activa `id` por su cambio de parada, como lo hace el padre. */
const activar = async (page, id) => {
  const r = await page.evaluate((i) => globalThis.mensajeria.despacharLocal({ tipo: 'NAVEGACION.CAMBIO_PARADA', datos: { idPunto: i } }), id);
  expect(r?.exito, `${id} tiene que activarse: ${JSON.stringify(r)}`).toBe(true);
};

test.describe('BN — El banner de hijo3 enseña el rótulo del elemento', () => {
  test.beforeEach(async ({ page, context }) => {
    test.setTimeout(150_000);
    await enAventuraConLosHijos(page, context);
  });

  test('BN-1. Al activarse un elemento, el banner enseña su rótulo con 🧭: una parada y un tramo', async ({ page }) => {
    await activar(page, PARADA.id);
    await expect.poll(() => banner(page), { timeout: 10_000, message: 'la parada' }).toContain(`${PARADA.rotulo} 🧭`);
    await activar(page, TRAMO.id);
    await expect.poll(() => banner(page), { timeout: 10_000, message: 'el tramo' }).toContain(`${TRAMO.rotulo} 🧭`);
  });

  test('IM-1. La ventana de la imagen: el rótulo en el encabezado del texto y el nombre en el alt de la foto', async ({ page }) => {
    await activar(page, PARADA.id);
    // Como la pide el botón de la imagen de hijo2 (UI.ACCION_USUARIO, spec 152): el padre resuelve lo del elemento actual.
    await page.evaluate(() => globalThis.mensajeria.despacharLocal({ tipo: 'UI.ACCION_USUARIO', datos: { accion: 'mostrar-imagen' } }));
    const ventana = () => page.evaluate(() => ({
      encabezado: document.querySelector('#imagen-overlay .texto-parada-titulo')?.textContent ?? null,
      alt: document.getElementById('galeria-img')?.getAttribute('alt') ?? null,
    }));
    await expect.poll(() => ventana(), { timeout: 15_000, message: 'la ventana de la imagen de la parada' })
      .toEqual({ encabezado: PARADA.rotulo, alt: 'Plaza de la Crida (Puente de Serranos)' });
  });

  test('BN-2. Recargado hijo3, el banner vuelve con el rótulo del elemento', async ({ page }) => {
    await activar(page, TRAMO.id);
    await expect.poll(() => banner(page), { timeout: 10_000, message: 'precondición: el rótulo en el banner' }).toContain(TRAMO.rotulo);
    // hijo3 deja de contestar (su documento pasa a about:blank) y su supervisor lo recarga, como en el spec 125: tres latidos
    // sin respuesta y el documento nuevo, que hace otra vez su apretón de manos.
    await page.evaluate(() => { document.getElementById('hijo3').contentWindow.location.replace('about:blank'); });
    await page.waitForFunction(() => {
      globalThis.__e2e_cayo3 = globalThis.__e2e_cayo3 || !globalThis.__vv_stateManager.hijoEstaListo('hijo3');
      return globalThis.__e2e_cayo3 && globalThis.__vv_stateManager.hijoEstaListo('hijo3')
        && document.getElementById('hijo3').contentWindow.location.href.includes('audio-hijo3.html');
    }, null, { timeout: 90_000 });
    await expect.poll(() => banner(page), { timeout: 20_000, message: 'el banner del hijo3 recargado' }).toContain(`${TRAMO.rotulo} 🧭`);
  });
});

/** Pone en la tabla de los nombres en español de la Aventura1 un nombre centinela para `id` (en un tramo, [inicio, fin]). */
const centinela = (page, id, nombre) => page.evaluate(async ({ id, nombre }) => {
  (await import('/js/traducciones-nombres.js')).NOMBRES.es.Aventura1[id] = nombre;
}, { id, nombre });

/** Completa `id` por la rama real de marcarParadaCompletada, con él como elemento en curso y sin retos (como el CI-6 del spec 22). */
const completar = (page, id) => page.evaluate(async (i) => {
  const filas = globalThis.DATOS_PADRE.Aventura1.es.elementosIDpadre;
  globalThis.estadoPadre.indiceProgreso = filas.findIndex((f) => globalThis.idPuntoDe(f) === i);
  globalThis.estadoPadre.retoActual = { id: null, cola: [], colaCompletados: new Set() };
  await globalThis.marcarParadaCompletada({ idPunto: i, origen: 'test', causa: 'audio_reto' });
}, id);

/** El texto de un elemento del padre, o null mientras no está. */
const textoDe = (page, selector) => page.evaluate((s) => document.querySelector(s)?.textContent ?? null, selector);

/** El punto que sigue a `id` en las filas del padre. */
const siguienteDe = (page, id) => page.evaluate((i) => {
  const filas = globalThis.DATOS_PADRE.Aventura1.es.elementosIDpadre;
  return globalThis.idPuntoDe(filas[filas.findIndex((f) => globalThis.idPuntoDe(f) === i) + 1]);
}, id);

test.describe('CA — Los carteles, el rescate y el mapa completo enseñan el nombre de la tabla', () => {
  test.beforeEach(async ({ page, context }) => {
    test.setTimeout(150_000);
    await enAventuraConLosHijos(page, context);
  });

  test('CA-1. El cartel de paso a un tramo nombra lo terminado y el tramo con los nombres de la tabla', async ({ page }) => {
    expect(await siguienteDe(page, 'Av1-P-0'), 'precondición: tras el inicio va Av1-TR-1').toBe('Av1-TR-1');
    await activar(page, 'Av1-P-0');
    await centinela(page, 'Av1-P-0', 'Centinela del inicio');
    await centinela(page, 'Av1-TR-1', ['Centinela de salida', 'Centinela de llegada']);
    await completar(page, 'Av1-P-0');
    await expect.poll(() => textoDe(page, '#cartel-inicio-tramo'), { timeout: 10_000, message: 'el cartel de inicio de tramo' })
      .toContain('Ha terminado la parada Centinela del inicio — va a empezar el tramo Centinela de salida → Centinela de llegada.');
  });

  test('CA-2. El cartel de paso entre dos paradas, también con los nombres de la tabla', async ({ page }) => {
    expect(await siguienteDe(page, 'Av1-P-30'), 'precondición: tras Av1-P-30 va Av1-P-31').toBe('Av1-P-31');
    await activar(page, 'Av1-P-30');
    await centinela(page, 'Av1-P-30', 'Centinela 30');
    await centinela(page, 'Av1-P-31', 'Centinela 31');
    await completar(page, 'Av1-P-30');
    await expect.poll(() => textoDe(page, '#cartel-transicion'), { timeout: 10_000, message: 'el cartel de transición' })
      .toContain('Ha terminado la parada Centinela 30 — va a empezar la parada Centinela 31');
  });

  // Dos paradas de la Lonja de la Aventura1: en las filas del padre, cada una con su nombre; en la tabla, el mismo, el que
  // eligió el usuario para toda la Lonja.
  test('CA-3. Dos paradas seguidas con el mismo nombre en la tabla: el cartel no lo repite y dice que están en el mismo lugar', async ({ page }) => {
    const n = await page.evaluate(async () => {
      const m = await import('/js/nombres-en-pantalla.js');
      const filas = globalThis.DATOS_PADRE.Aventura1.es.elementosIDpadre;
      const fila = (i) => filas.find((f) => globalThis.idPuntoDe(f) === i);
      return { tabla: [m.nombreDelPunto('Aventura1', 'es', 'Av1-P-30'), m.nombreDelPunto('Aventura1', 'es', 'Av1-P-31')], filas: [fila('Av1-P-30').nombre, fila('Av1-P-31').nombre] };
    });
    expect(n.tabla[0], 'precondición: en la tabla se llaman igual').toBe(n.tabla[1]);
    expect(n.filas[0], 'control: en las filas del padre, distinto').not.toBe(n.filas[1]);
    await activar(page, 'Av1-P-30');
    await completar(page, 'Av1-P-30');
    await expect.poll(() => textoDe(page, '#cartel-transicion'), { timeout: 10_000, message: 'el cartel de transición' })
      .toContain(`Ha terminado la parada ${n.tabla[0]} — va a empezar la siguiente, en el mismo lugar`);
  });

  test('CA-4. El cartel «Ha llegado» del inicio lleva el nombre de la tabla', async ({ page }) => {
    await activar(page, 'Av1-P-0');
    await centinela(page, 'Av1-P-0', 'Centinela del inicio');
    // La llegada, como la manda hijo2 al confirmarla: el padre la apunta en la ficha y saca el cartel, una vez.
    await page.evaluate(() => globalThis.mensajeria.despacharLocal({ tipo: 'NAVEGACION.LLEGADA_DETECTADA', datos: { idPunto: 'Av1-P-0', distancia: 3 } }));
    await expect.poll(() => textoDe(page, '#cartel-llegada-parada'), { timeout: 10_000, message: 'el cartel «Ha llegado»' })
      .toContain('Ha llegado a la parada Centinela del inicio.');
  });

  // Av1-P-30, lejos del sensor emulado: sin llegada, se puede rescatar.
  test('CA-5. Las dos pantallas del rescate llevan el nombre de la tabla', async ({ page }) => {
    await activar(page, 'Av1-P-30');
    await centinela(page, 'Av1-P-30', 'Centinela 30');
    await expect.poll(() => page.evaluate(() => globalThis._estadoRescate().puede), { timeout: 10_000, message: 'precondición: se puede rescatar' }).toBe(true);
    await page.evaluate(() => globalThis.mensajeria.despacharLocal({ tipo: 'CHAT.RESCATE_SOLICITADO', datos: {} }));
    const pulsar = (clave) => page.locator(`#decision-rescate button[data-clave="${clave}"]`).click({ timeout: 10_000 });
    await pulsar('si');
    await expect.poll(() => textoDe(page, '#decision-rescate'), { timeout: 10_000, message: 'la segunda confirmación' })
      .toContain('Está a punto de usar un rescate en Centinela 30.');
    await pulsar('si');
    await expect.poll(() => textoDe(page, '#decision-rescate'), { timeout: 10_000, message: 'el rescate concedido' })
      .toContain('Rescate utilizado. Centinela 30 queda atrás.');
  });

  test('CA-6. El padre manda al mapa completo cada referencia con su nombre de la tabla, y a los puntos de la ruta ninguno', async ({ page }) => {
    await centinela(page, 'REF-1', 'Centinela REF-1');
    const d = await page.evaluate(async () => {
      // Lo que el padre manda al mapa completo, sin cambiar el envío (como el MC-9 del spec 54).
      let mandado = null;
      const enviar = globalThis.mensajeria.enviarMensaje;
      globalThis.mensajeria.enviarMensaje = (m, ...resto) => {
        if (m?.tipo === 'MAPA_COMPLETO.DATOS') mandado = m.datos;
        return enviar.call(globalThis.mensajeria, m, ...resto);
      };
      try { await globalThis.mensajeria.despacharLocal({ tipo: 'MAPA_COMPLETO.SOLICITAR_DATOS', datos: {} }); } finally { globalThis.mensajeria.enviarMensaje = enviar; }
      const ref1 = globalThis.__vv_DATOS_AVENTURAS.Aventura1.coordenadas.find((c) => c.id === 'REF-1');
      // Al mapa, las referencias le llegan sin id (no lo lee): la de REF-1 es la de su número y su sitio.
      const enviada = (mandado?.coordenadas || []).find((c) => c.tipo === 'referencia' && c.mapa_numero === ref1.mapa_numero && c.coordenadas?.lat === ref1.coordenadas.lat && c.coordenadas?.lng === ref1.coordenadas.lng);
      const puntos = (mandado?.coordenadas || []).filter((c) => c.tipo !== 'referencia');
      return { ref: enviada?.nombre ?? null, refDatos: ref1.nombre, puntos: puntos.length, conNombre: puntos.filter((c) => 'nombre' in c).length };
    });
    expect(d.ref, 'la referencia, con su nombre de la tabla').toBe('Centinela REF-1');
    expect(d.refDatos, 'y los datos del padre, sin tocar').not.toBe('Centinela REF-1');
    expect(d.puntos, 'control: van los puntos de la ruta').toBeGreaterThan(0);
    expect(d.conNombre, 'ninguno con nombre: el mapa completo no lo enseña').toBe(0);
  });
});

test.describe('H5 — Los botones de hijo5 llevan el nombre de la tabla', () => {
  test('CA-7. Cada botón de hijo5 lleva el nombre de su punto de la tabla', async ({ page, context }) => {
    test.setTimeout(150_000);
    // La lista le llega a hijo5 al conectarse (su HIJO_LISTO): se apunta desde que arranca su documento (como el CC-2 del
    // spec 206). El nombre del iframe se mira al recibir: el mismo `window` puede venir del documento vacío del iframe.
    await page.addInitScript(() => {
      if (globalThis.top === globalThis) return;
      globalThis.__listas = [];
      globalThis.addEventListener('message', (e) => {
        if (globalThis.name === 'hijo5' && e.data?.tipo === 'NAVEGACION.LISTA_PARADAS') globalThis.__listas.push(e.data.datos);
      });
    });
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: 39.47959, longitude: -0.37583 });
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
    await enLaAventura1(page);
    await cargarHijosDelPadre(page, { casa: true });
    const hijo5 = () => page.frames().find((f) => f.name() === 'hijo5');
    await expect.poll(async () => (await hijo5()?.evaluate(() => globalThis.__listas?.length ?? 0)) ?? 0,
      { timeout: 60_000, message: 'control: la lista llega a hijo5' }).toBeGreaterThan(0);
    const { paradas } = (await hijo5().evaluate(() => globalThis.__listas)).at(-1);
    const c = await page.evaluate(async (ps) => {
      const m = await import('/js/nombres-en-pantalla.js');
      const filas = globalThis.DATOS_PADRE.Aventura1.es.elementosIDpadre;
      const deLaTabla = (id) => m.nombreDelPunto('Aventura1', 'es', id);
      return {
        distintos: ps.filter((p) => p.nombre !== deLaTabla(p.idPunto)).map((p) => `${p.idPunto}: ${p.nombre}`),
        conOtroNombreEnSuFila: ps.filter((p) => filas.find((f) => globalThis.idPuntoDe(f) === p.idPunto)?.nombre !== deLaTabla(p.idPunto)).length,
      };
    }, paradas);
    expect(c.conOtroNombreEnSuFila, 'control: hay botones cuyo nombre de la tabla no es el de su fila').toBeGreaterThan(0);
    expect(c.distintos, 'cada botón, con el nombre de la tabla').toEqual([]);
  });
});
