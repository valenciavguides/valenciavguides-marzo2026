/**
 * 206 — El cambio de parada lleva el número de punto del elemento, en una sola casilla: `idPunto`
 *
 * POR QUE EXISTE
 *
 * El número de un elemento viajaba en el cambio de parada con cuatro nombres (`paradaId`, `parada_id`, `padreId`, `padreid`)
 * y dos formatos: el número de punto (`Av1-P-1`) por los caminos del padre y la clave con su prefijo (`padre-P1`) en el toque
 * de hijo5, y cada receptor lo traducía a su manera. Medido en ejecución: con un tramo, la confirmación del mapa a hijo5
 * llevaba una clave fabricada (`padre-Av1-TR-1`) con la que hijo5 no encontraba su botón. El cambio de parada, su
 * confirmación, el evento del mapa y la lista de hijo5 llevan el número de punto, el id de la entrada del elemento en la
 * tabla del mapa, en `idPunto`; la fila la busca solo el padre, por su tabla.
 *
 *   CC-1  El cambio de parada que reparte el padre lleva `{ idPunto }` a hijo3 y a hijo5 y `{ idPunto, tipo }` a hijo2; el
 *         evento del mapa, `{ origen, datos: { idPunto } }`; y la confirmación de hijo3, `{ idPunto }`. Control: los tres
 *         hijos, el mapa y el padre los reciben.
 *   CC-2  La lista de hijo5 es una fila `{ idPunto, tipo, nombre }` por punto del recorrido, en su orden: los puntos de la
 *         tabla del mapa, sin las filas pre-intro ni la intro.
 *   CC-3  El toque de un tramo en hijo5 manda `{ idPunto }` y deja el padre en ese tramo, y la confirmación del mapa
 *         (`{ idPunto }`) marca el botón del tramo ella sola.
 *   CC-4  Una fila de la lista sin número de punto no se pinta, y se dice; una sin nombre sí se pinta.
 *
 * Por los caminos reales: el padre con sus hijos, en CASA con el modo DEV (hijo5 a la vista); el toque, con el botón de
 * hijo5. CC-4 abre hijo5 solo en un marco, como el spec 119.
 *
 * ROJO ANTES QUE VERDE: con el contrato anterior caen los cuatro: CC-1 (los cuatro nombres, y el evento con el mensaje
 * entero), CC-2 (todas las filas, con `id` fabricado en los tramos y las columnas de la fila), CC-3 (el toque manda los
 * cuatro nombres con la clave, y la confirmación del mapa no marca el tramo) y CC-4 (sin `id` ni `parada_id`, hijo5 no
 * pinta ninguna de las tres).
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre, abrirHijoEnMarco, recibidosPorElMarco, enviarAlHijo } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

// Aventura1 (js/aventuras-ID-padre.js y js/coordenadas-aventuras.js).
const INICIO = { lat: 39.47876, lng: -0.37626 };
const TRAMO = 'Av1-TR-1';
const MARCAS = ['NAVEGACION.CAMBIO_PARADA', 'NAVEGACION.CAMBIO_PARADA_CONFIRMADO', 'NAVEGACION.RESPUESTA_DATOS_PARADAS'];

async function prepararPadre(page, context) {
  // Antes del goto, para que el watchPosition real no se quede colgado en Firefox (spec 123).
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: INICIO.lat, longitude: INICIO.lng });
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
  await cargarHijosDelPadre(page, { casa: true });
  await page.waitForFunction(() => ['hijo2', 'hijo3', 'hijo4', 'hijo5'].every((h) => globalThis.estadoPadre?.hijosInicializados?.has(h)), null, { timeout: 90_000 });
  // En CASA con el modo DEV, como lo deja la activación de desarrollo: hijo5 a la vista con sus botones (spec 205).
  await page.evaluate(() => { globalThis._devModeActivo = true; });
  await page.evaluate(() => globalThis.mensajeria.despacharLocal({ tipo: 'SISTEMA.CAMBIO_MODO', datos: { modo: 'casa' } }));
  await expect.poll(() => page.evaluate(() => globalThis.estadoPadre?.modo?.actual), { timeout: 30_000 }).toBe('casa');
  const hijo5 = marco(page, 'hijo5');
  await hijo5.waitForFunction(() => document.querySelectorAll('.parada-tramo-btn').length > 0, null, { timeout: 30_000 });
}

const marco = (page, nombre) => page.frames().find((f) => f.name() === nombre);

/** Apunta lo que recibe cada hijo (de las MARCAS) y, en el padre, lo que le mandan hijo3 y hijo5 y el evento del mapa. */
async function espiar(page) {
  for (const nombre of ['hijo2', 'hijo3', 'hijo5']) {
    await marco(page, nombre).evaluate((marcas) => {
      globalThis.__vistos = [];
      globalThis.addEventListener('message', (e) => {
        if (marcas.includes(e.data?.tipo)) globalThis.__vistos.push({ tipo: e.data.tipo, datos: e.data.datos ?? null });
      });
    }, MARCAS);
  }
  await page.evaluate((marcas) => {
    globalThis.__deHijos = [];
    globalThis.__eventosMapa = [];
    globalThis.addEventListener('message', (e) => {
      if (marcas.includes(e.data?.tipo) && (e.data.origen === 'hijo3' || e.data.origen === 'hijo5')) {
        globalThis.__deHijos.push({ origen: e.data.origen, tipo: e.data.tipo, datos: e.data.datos ?? null });
      }
    });
    globalThis.addEventListener('vv-parada-cambiada', (e) => { globalThis.__eventosMapa.push(JSON.parse(JSON.stringify(e.detail))); });
  }, MARCAS);
}

const vistosEn = (page, nombre, tipo) => marco(page, nombre).evaluate((t) => globalThis.__vistos.filter((m) => m.tipo === t).map((m) => m.datos), tipo);
const deHijo = (page, origen, tipo) => page.evaluate(({ o, t }) => globalThis.__deHijos.filter((m) => m.origen === o && m.tipo === t).map((m) => m.datos), { o: origen, t: tipo });
// Los de este tramo, lleven el número en idPunto o en cualquiera de los nombres de antes: el arranque y el cambio de modo
// mandan sus propios cambios de parada, y con el contrato de antes la comparación tiene que caer diciendo qué llegó.
const delTramo = (lista) => lista.filter((d) => [d?.idPunto, d?.paradaId, d?.parada_id, d?.padreId, d?.padreid].includes(TRAMO) || d?.padreId === 'padre-TR1' || d?.paradaId === 'padre-TR1');

test.describe('CC — El cambio de parada lleva su número de punto en idPunto', () => {
  test('CC-1. El reparto, el evento del mapa y la confirmación de hijo3 llevan idPunto, y solo eso', async ({ page, context }) => {
    await prepararPadre(page, context);
    await espiar(page);
    const r = await page.evaluate((p) => globalThis.mensajeria.despacharLocal({ tipo: 'NAVEGACION.CAMBIO_PARADA', datos: { idPunto: p } }), TRAMO);
    expect(r?.exito, `control: el tramo se activa (${JSON.stringify(r)})`).toBe(true);

    const cambio = 'NAVEGACION.CAMBIO_PARADA';
    await expect.poll(() => vistosEn(page, 'hijo2', cambio).then(delTramo), { timeout: 15_000, message: 'hijo2: el número de punto y el tipo' }).toEqual([{ idPunto: TRAMO, tipo: 'tramo' }]);
    await expect.poll(() => vistosEn(page, 'hijo3', cambio).then(delTramo), { timeout: 15_000, message: 'hijo3: el número de punto' }).toEqual([{ idPunto: TRAMO }]);
    await expect.poll(() => vistosEn(page, 'hijo5', cambio).then(delTramo), { timeout: 15_000, message: 'hijo5: el número de punto' }).toEqual([{ idPunto: TRAMO }]);
    await expect.poll(() => page.evaluate(() => globalThis.__eventosMapa).then((l) => l.filter((ev) => delTramo([ev.datos]).length)), { timeout: 15_000, message: 'el mapa: quién lo pidió y el número de punto' })
      .toEqual([{ origen: 'padre', datos: { idPunto: TRAMO } }]);
    await expect.poll(() => deHijo(page, 'hijo3', 'NAVEGACION.CAMBIO_PARADA_CONFIRMADO').then(delTramo), { timeout: 15_000, message: 'la confirmación de hijo3' })
      .toEqual([{ idPunto: TRAMO }]);
  });

  test('CC-2. La lista de hijo5 es una fila { idPunto, tipo, nombre } por punto del recorrido, en su orden', async ({ page, context }) => {
    await prepararPadre(page, context);
    await espiar(page);
    // El reparto de la aventura (distribuirDatosAventura) se la manda a hijo5; aquí se le vuelve a mandar para leerla.
    await page.evaluate(() => globalThis.distribuirDatosAventura('Aventura1', 'es'));
    await expect.poll(() => vistosEn(page, 'hijo5', 'NAVEGACION.RESPUESTA_DATOS_PARADAS').then((l) => l.length), { timeout: 15_000, message: 'control: la lista llega' }).toBeGreaterThan(0);
    const { paradas } = (await vistosEn(page, 'hijo5', 'NAVEGACION.RESPUESTA_DATOS_PARADAS')).at(-1);
    // Los puntos del recorrido, de la otra tabla: las entradas del mapa que no son de referencia, en su orden.
    const puntos = await page.evaluate(() => globalThis.__vv_DATOS_AVENTURAS.Aventura1['coordenadas-hijo2.html'].coordenadas
      .filter((c) => c.tipo !== 'referencia').map((c) => ({ id: c.id, tipo: c.tipo })));
    expect(paradas.map((p) => Object.keys(p).sort().join(',')).filter((k) => k !== 'idPunto,nombre,tipo'), 'cada fila lleva idPunto, tipo y nombre, y nada más').toEqual([]);
    expect(paradas.map((p) => ({ id: p.idPunto, tipo: p.tipo })), 'los puntos del recorrido, en su orden').toEqual(puntos);
    expect(paradas.filter((p) => typeof p.nombre !== 'string' || p.nombre === ''), 'todas con nombre').toEqual([]);
  });

  test('CC-3. El toque de un tramo manda idPunto y deja el padre en él; la confirmación del mapa marca su botón ella sola', async ({ page, context }) => {
    await prepararPadre(page, context);
    await espiar(page);
    const hijo5 = marco(page, 'hijo5');
    await hijo5.locator(`.parada-tramo-btn[data-id-punto="${TRAMO}"]`).click({ timeout: 15_000 });
    await expect.poll(() => deHijo(page, 'hijo5', 'NAVEGACION.CAMBIO_PARADA').then(delTramo), { timeout: 15_000, message: 'el toque manda el número de punto' }).toEqual([{ idPunto: TRAMO }]);
    await expect.poll(() => page.evaluate(() => globalThis._idDelElementoActual?.() ?? null), { timeout: 15_000, message: 'el padre queda en el tramo' }).toBe(TRAMO);
    await expect.poll(() => vistosEn(page, 'hijo5', 'NAVEGACION.CAMBIO_PARADA_CONFIRMADO').then(delTramo), { timeout: 15_000, message: 'la confirmación del mapa' }).toEqual([{ idPunto: TRAMO }]);

    // Sin la marca del toque, la confirmación sola tiene que marcar el botón del tramo.
    await hijo5.evaluate(() => document.querySelectorAll('.parada-tramo-btn').forEach((b) => b.classList.remove('actual')));
    await page.evaluate((t) => globalThis.mensajeria.enviarMensaje({ destino: 'hijo5', tipo: 'NAVEGACION.CAMBIO_PARADA_CONFIRMADO', datos: { idPunto: t } }), TRAMO);
    await expect.poll(() => hijo5.evaluate(() => [...document.querySelectorAll('.parada-tramo-btn.actual')].map((b) => b.dataset.idPunto)), { timeout: 10_000, message: 'marcado, y solo él' })
      .toEqual([TRAMO]);
  });

  test('CC-4. Una fila sin número de punto no se pinta, y se dice; una sin nombre sí', async ({ page }) => {
    const errores = [];
    page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
    const hijo = await abrirHijoEnMarco(page, 'boton-casa-hijo5.html');
    await enviarAlHijo(page, {
      tipo: 'NAVEGACION.RESPUESTA_DATOS_PARADAS',
      origen: 'padre',
      destino: 'hijo5',
      datos: {
        paradas: [
          { idPunto: 'Av1-P-1', tipo: 'parada', nombre: 'Parada 1' },
          { idPunto: 'Av1-P-2', tipo: 'parada' },
          { tipo: 'parada', nombre: 'Sin número de punto' },
        ],
      },
    });
    await expect
      .poll(() => recibidosPorElMarco(page).then((r) => r.find((m) => m.tipo === 'VV:PARADAS:READY')?.datos?.count), { timeout: 10_000 })
      .toBe(2);
    expect(await hijo.evaluate(() => [...document.querySelectorAll('.parada-tramo-btn')].map((b) => b.dataset.idPunto))).toEqual(['Av1-P-1', 'Av1-P-2']);
    expect(errores.some((t) => t.includes('no puede pintar')), `lo dice en la consola: ${errores.join(' | ').slice(0, 300)}`).toBe(true);
  });
});
