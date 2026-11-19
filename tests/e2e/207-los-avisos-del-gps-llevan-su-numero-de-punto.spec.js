/**
 * 207 — Los avisos del GPS y el del botón de retos llevan el número de punto del elemento en `idPunto`
 *
 * POR QUE EXISTE
 *
 * El número del elemento que se mide viajaba con un nombre distinto en cada aviso: `idParada` en la lectura del mapa a
 * hijo2 y en la distancia de hijo2 al padre, `elementoMasCercano` en el fuera de rango (y no es el más cercano: es el que
 * hijo2 mide), `paradaId` y `parada_id` a la vez en la llegada, y `paradaId` en el aviso del botón de retos a hijo4. Es el
 * mismo número que el cambio de parada lleva en `idPunto` (spec 206), y cada aviso lo lleva igual, en una sola casilla.
 *
 *   GN-1  La lectura que el mapa le manda a hijo2 lleva `idPunto` (el elemento contra el que mide), sin `idParada`.
 *   GN-2  Fuera de rango, hijo2 le cuenta al padre la distancia y el fuera de rango con `idPunto`, sin `idParada` ni
 *         `elementoMasCercano`; el padre apunta el fuera de rango (control de que lo lee).
 *   GN-3  La llegada, de los dos sensores (hijo2 y el mapa), lleva `idPunto`, sin `paradaId` ni `parada_id`; el padre la
 *         apunta en la ficha del elemento (control de que la lee).
 *   GN-4  Con el audio escuchado, el aviso del botón de retos a hijo4 lleva `{ idPunto, razon }`, sin `paradaId`.
 *   GN-5  Ningún envío de la aplicación (las páginas y js/) lleva el número de un elemento con otro nombre: lo lee con el
 *         parser (helpers/claves-de-los-envios.js), y los envíos cuyo `datos` no puede resolver tienen que ser los que
 *         ya se han mirado. No abre la aplicación.
 *
 * Por los caminos reales: el padre con sus hijos en AVENTURA, las lecturas por el mapa (como el spec 183) y el fin del
 * audio por el bus de hijo3 (como el spec 123).
 *
 * ROJO ANTES QUE VERDE: con los nombres anteriores caen los cuatro, por el nombre de la casilla. GN-5, sobre el código de antes del paso 3, encuentra 20 envíos con nombres viejos, y 8 sobre el de antes de este.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');
const { clavesDeLosEnvios } = require('./helpers/claves-de-los-envios');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
// Parada real de la Aventura1 (js/aventuras-ID-padre.js y js/coordenadas-aventuras.js), con audio y con reto.
const PARADA = { id: 'Av1-P-1', clave: 'padre-P1', lat: 39.47959, lng: -0.37583, audio: 'audio-Av1-P-1-es' };
const R = 6371000; // el radio de la Tierra de calcularDistancia (js/utils.js)
const alNorte = (metros) => ({ lat: PARADA.lat + (metros / R) * (180 / Math.PI), lng: PARADA.lng });
const NOMBRES_VIEJOS = ['idParada', 'paradaId', 'parada_id', 'elementoMasCercano'];

const lectura = (page, p) => page.evaluate((x) => globalThis.funcionesMapa.procesarPosicionGPSParaAventura({ coords: { latitude: x.lat, longitude: x.lng, accuracy: 5 } }), p);
const activar = (page, id) => page.evaluate((i) => globalThis.mensajeria.despacharLocal({ tipo: 'NAVEGACION.CAMBIO_PARADA', datos: { idPunto: i } }), id);
const sinNombresViejos = (datos) => NOMBRES_VIEJOS.filter((k) => datos && k in datos);

/** Lo que oye cada uno: hijo2 del padre, el padre de hijo2, hijo4 del padre, y la llegada que el mapa despacha en el padre. */
async function ponerOidos(page) {
  await page.evaluate(() => {
    const apuntar = (w, nombre, filtro) => {
      w[nombre] = [];
      w.addEventListener('message', (e) => { if (filtro(e)) w[nombre].push({ tipo: e.data.tipo, datos: e.data.datos ?? null }); });
    };
    const h2 = document.getElementById('hijo2').contentWindow;
    const h4 = document.getElementById('hijo4').contentWindow;
    apuntar(h2, '__delPadre', (e) => e.source === h2.parent && e.data?.tipo === 'NAVEGACION.ACTUALIZAR_ESTADO');
    apuntar(h4, '__delPadre', (e) => e.source === h4.parent && e.data?.tipo === 'RETO.HABILITAR');
    apuntar(globalThis, '__deHijo2', (e) => e.data?.origen === 'hijo2' && /^NAVEGACION\.(USUARIO_FUERA_RANGO|GPS\.RESTRINGIDO|LLEGADA_DETECTADA)$/.test(e.data?.tipo));
    const bus = globalThis.mensajeria;
    const orig = bus.despacharLocal;
    globalThis.__delMapa = [];
    bus.despacharLocal = function (m) {
      if (m?.tipo === 'NAVEGACION.LLEGADA_DETECTADA') globalThis.__delMapa.push({ tipo: m.tipo, datos: m.datos ?? null });
      return orig.apply(this, arguments);
    };
  });
}
const oido = (page, quien, tipo) => page.evaluate(({ q, t }) => {
  const w = q === 'hijo2' ? document.getElementById('hijo2').contentWindow.__delPadre
    : q === 'hijo4' ? document.getElementById('hijo4').contentWindow.__delPadre
      : q === 'padre' ? globalThis.__deHijo2 : globalThis.__delMapa;
  return (w || []).filter((m) => m.tipo === t).map((m) => m.datos);
}, { q: quien, t: tipo });

test.describe('GN — Los avisos del GPS y del botón de retos llevan `idPunto`', () => {
  test.beforeEach(async ({ page, context }) => {
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: PARADA.lat, longitude: PARADA.lng });
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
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
    await ponerOidos(page);
    // hijo2 toma la parada de este cambio; las lecturas de cada caso se repiten hasta que la mide.
    expect((await activar(page, PARADA.id))?.exito).toBe(true);
  });

  test('GN-1. La lectura del mapa a hijo2 lleva idPunto', async ({ page }) => {
    await expect.poll(async () => { await lectura(page, alNorte(30)); return (await oido(page, 'hijo2', 'NAVEGACION.ACTUALIZAR_ESTADO')).filter((d) => typeof d?.distanciaAlDestino === 'number').length; },
      { timeout: 15_000, intervals: [300], message: 'hijo2 recibe la lectura' }).toBeGreaterThan(0);
    const d = (await oido(page, 'hijo2', 'NAVEGACION.ACTUALIZAR_ESTADO')).filter((x) => typeof x?.distanciaAlDestino === 'number').at(-1);
    expect(d.idPunto, 'la lectura nombra el elemento contra el que mide').toBe(PARADA.id);
    expect(sinNombresViejos(d)).toEqual([]);
  });

  test('GN-2. Fuera de rango, la distancia y el fuera de rango llevan idPunto, y el padre lo apunta', async ({ page }) => {
    // A 300 m: la franja «lejos», sin gracia (CONFIG.GPS).
    await expect.poll(async () => { await lectura(page, alNorte(300)); return (await oido(page, 'padre', 'NAVEGACION.USUARIO_FUERA_RANGO')).length; },
      { timeout: 15_000, intervals: [300], message: 'hijo2 cuenta el fuera de rango' }).toBeGreaterThan(0);
    const fuera = (await oido(page, 'padre', 'NAVEGACION.USUARIO_FUERA_RANGO')).at(-1);
    const distancia = (await oido(page, 'padre', 'NAVEGACION.GPS.RESTRINGIDO')).at(-1);
    expect(fuera.idPunto).toBe(PARADA.id);
    expect(sinNombresViejos(fuera)).toEqual([]);
    expect(distancia?.idPunto).toBe(PARADA.id);
    expect(sinNombresViejos(distancia)).toEqual([]);
    await expect.poll(() => page.evaluate(() => globalThis.estadoPadre.usuarioFueraRango?.activo === true), { timeout: 10_000, message: 'el padre lo apunta' }).toBe(true);
  });

  test('GN-3. La llegada de los dos sensores lleva idPunto, y el padre la apunta en la ficha', async ({ page }) => {
    await expect.poll(async () => {
      await lectura(page, alNorte(5));
      return (await oido(page, 'padre', 'NAVEGACION.LLEGADA_DETECTADA')).length > 0 && (await oido(page, 'mapa', 'NAVEGACION.LLEGADA_DETECTADA')).length > 0;
    }, { timeout: 15_000, intervals: [300], message: 'llegan las dos llegadas' }).toBe(true);
    for (const [quien, d] of [['hijo2', (await oido(page, 'padre', 'NAVEGACION.LLEGADA_DETECTADA')).at(-1)], ['el mapa', (await oido(page, 'mapa', 'NAVEGACION.LLEGADA_DETECTADA')).at(-1)]]) {
      expect(d.idPunto, `la llegada de ${quien}`).toBe(PARADA.id);
      expect(sinNombresViejos(d), `la llegada de ${quien}`).toEqual([]);
    }
    await expect.poll(() => page.evaluate((c) => globalThis.estadoPadre.pendingCompleciones?.[c]?.llegada === true, PARADA.clave),
      { timeout: 10_000, message: 'el padre apunta la llegada' }).toBe(true);
  });

  test('GN-4. Con el audio escuchado, el aviso del botón de retos a hijo4 lleva idPunto', async ({ page }) => {
    const enviado = await page.evaluate((a) => document.getElementById('hijo3').contentWindow.mensajeria.enviarMensaje({ tipo: 'AUDIO.FIN_REPRODUCCION', destino: 'padre', datos: { audioId: a, duracion: 10 } }), PARADA.audio);
    expect(enviado, 'hijo3 manda el fin del audio').toBe(true);
    await expect.poll(async () => (await oido(page, 'hijo4', 'RETO.HABILITAR')).length, { timeout: 15_000, message: 'hijo4 recibe el aviso' }).toBeGreaterThan(0);
    const d = (await oido(page, 'hijo4', 'RETO.HABILITAR')).at(-1);
    expect(d).toEqual({ idPunto: PARADA.id, razon: 'audio_escuchado_1vez' });
  });
});

test.describe('GN — Ningún envío lleva el número de un elemento con otro nombre', () => {
  test('GN-5. En las páginas y en js/, ningún envío lleva idParada, paradaId, parada_id, padreId, padreid ni elementoMasCercano', () => {
    const NOMBRES = [...NOMBRES_VIEJOS, 'padreId', 'padreid'];
    const { envios, sinCasar } = clavesDeLosEnvios();
    expect(envios.length, 'el censo ve los envíos de la aplicación').toBeGreaterThan(100);
    expect(envios.filter((e) => e.claves.some((k) => NOMBRES.includes(k))).map((e) => `${e.rel}:${e.linea} ${e.tipo}`)).toEqual([]);
    // Los envíos cuyo `datos` es una llamada o una variable sin objeto en su bloque, mirados uno a uno: ninguno lleva el número.
    expect(sinCasar.sort()).toEqual([
      'codigo-padre.html: TIPOS_MENSAJE.CHAT.ESTADO_PADRE, datos = CallExpression',
      'extrainfo-hijo1.html: TIPOS_MENSAJE.AVENTURA.ESTADISTICAS_TIEMPO, datos = stats',
      'retos-hijo4.html: TIPOS_MENSAJE.RETO.COMPLETADO, datos = datosCompletado',
      'retos-hijo4.html: TIPOS_MENSAJE.RETO.COMPLETADO, datos = datosCompletado',
    ]);
  });
});
