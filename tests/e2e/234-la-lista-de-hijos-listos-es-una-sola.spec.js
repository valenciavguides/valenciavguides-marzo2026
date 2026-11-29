/**
 * 234 — La lista de los hijos listos es una sola
 *
 * POR QUE EXISTE
 *
 * Que un hijo ha completado el apretón de manos (HIJO_LISTO) desde su última carga lo dice una sola lista: la del estado del
 * padre (`estadoPadre.hijosInicializados`). La cambia el state-manager —`marcarHijoListo` con el HIJO_LISTO, `olvidarHijoListo`
 * al cargar o recargar el iframe— y la leen el padre (a quién le manda cada cosa) y el bus (a quién le exige latido, a quién
 * espera). Cuando el supervisor del bus recarga a un hijo que ha dejado de contestar, el hijo deja de estar listo para todos a
 * la vez: el padre no le manda nada a un documento que se está yendo, y lo que le toca se lo devuelve con su HIJO_LISTO nuevo.
 * Contra la aplicación de verdad: el padre, sus hijos, el bus y la caída de un hijo vista por el supervisor (su documento pasa a
 * `about:blank`), como en los specs 125 y 186.
 *
 *   LU-1  El supervisor recarga a hijo4: en el instante de la recarga, hijo4 ya no está listo ni para el padre ni para el bus, y
 *         con su HIJO_LISTO nuevo vuelve a estarlo para los dos. Control: el documento de hijo4 es otro, el suyo.
 *   LU-2  `olvidarHijoListo` y `marcarHijoListo` del state-manager cambian la lista del padre, y `hijoEstaListo` la lee.
 *   LU-3  El state-manager no guarda una copia del estado del padre: su objeto no tiene `getEstadoPadre` ni `setEstadoPadre`, y
 *         `getEstado()` no trae `estadoPadre`.
 *   LU-4  El state-manager se publica con un solo nombre (`__vv_stateManager`) y cada función con el suyo, el de su export
 *         (`registrarControladorCentral`, `getMapaControladoresSync`, `diagnosticarStateManager`): sin alias.
 *
 * ROJO ANTES QUE VERDE: con dos listas caen los tres primeros: LU-1 (en la recarga, el padre aún tiene a hijo4 por listo), LU-2
 * (olvidar y marcar no tocan la lista del padre) y LU-3 (la copia y sus dos accesores existen). Con los dos nombres y los alias
 * cae LU-4.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

test.describe('LU — La lista de los hijos listos es una sola', () => {
  test.beforeEach(async ({ page, context }) => {
    test.setTimeout(180_000);
    // Antes del goto, para que el watchPosition real no se quede colgado en Firefox (spec 123).
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: 39.47876, longitude: -0.37626 });
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
    await cargarHijosDelPadre(page);
    await page.waitForFunction(() => ['hijo2', 'hijo3', 'hijo4'].every((h) => globalThis.estadoPadre?.hijosInicializados?.has(h)), null, { timeout: 90_000 });
  });

  test('LU-1. El supervisor recarga a hijo4: deja de estar listo para el padre y para el bus a la vez, y vuelve con su HIJO_LISTO', async ({ page }) => {
    // Lo que dicen las dos lecturas en el instante en que el supervisor recarga a hijo4: el aviso previo a la recarga
    // (_vv_beforeHijoReload) lo llama el bus justo después de olvidar que estaba listo.
    await page.evaluate(() => {
      globalThis.__lu = null;
      const avisoOriginal = globalThis._vv_beforeHijoReload;
      globalThis._vv_beforeHijoReload = function (hijoId) {
        if (hijoId === 'hijo4' && globalThis.__lu === null) {
          globalThis.__lu = {
            paraElPadre: globalThis.estadoPadre.hijosInicializados.has('hijo4'),
            paraElBus: globalThis.__vv_stateManager.hijoEstaListo('hijo4'),
          };
        }
        return avisoOriginal.apply(this, arguments);
      };
      // hijo4 deja de contestar al latido: tres latidos sin respuesta (15 s) y el supervisor lo recarga.
      document.getElementById('hijo4').contentWindow.location.replace('about:blank');
    });

    await expect.poll(() => page.evaluate(() => globalThis.__lu), { timeout: 60_000, message: 'el supervisor recarga a hijo4' }).not.toBeNull();
    expect(await page.evaluate(() => globalThis.__lu), 'en la recarga, hijo4 no está listo para nadie').toEqual({ paraElPadre: false, paraElBus: false });

    await expect.poll(() => page.evaluate(() => ({
      paraElPadre: globalThis.estadoPadre.hijosInicializados.has('hijo4'),
      paraElBus: globalThis.__vv_stateManager.hijoEstaListo('hijo4'),
      suDocumento: document.getElementById('hijo4').contentWindow.location.href.includes('retos-hijo4.html'),
    })), { timeout: 60_000, message: 'con su HIJO_LISTO nuevo, hijo4 vuelve a estar listo para los dos, en su documento' })
      .toEqual({ paraElPadre: true, paraElBus: true, suDocumento: true });
  });

  test('LU-2. olvidarHijoListo y marcarHijoListo cambian la lista del padre, y hijoEstaListo la lee', async ({ page }) => {
    const r = await page.evaluate(() => {
      const sm = globalThis.__vv_stateManager;
      const lista = globalThis.estadoPadre.hijosInicializados;
      const leer = () => ({ padre: lista.has('hijo3'), bus: sm.hijoEstaListo('hijo3') });
      const antes = leer();
      sm.olvidarHijoListo('hijo3');
      const trasOlvidar = leer();
      sm.marcarHijoListo('hijo3');
      return { antes, trasOlvidar, trasMarcar: leer() };
    });
    expect(r.antes, 'precondición: hijo3 está listo').toEqual({ padre: true, bus: true });
    expect(r.trasOlvidar, 'olvidado, no está listo para nadie').toEqual({ padre: false, bus: false });
    expect(r.trasMarcar, 'marcado, está listo para los dos').toEqual({ padre: true, bus: true });
  });

  test('LU-3. El state-manager no guarda una copia del estado del padre', async ({ page }) => {
    const r = await page.evaluate(() => {
      const sm = globalThis.__vv_stateManager;
      return { getEstadoPadre: typeof sm.getEstadoPadre, setEstadoPadre: typeof sm.setEstadoPadre, enGetEstado: 'estadoPadre' in sm.getEstado() };
    });
    expect(r).toEqual({ getEstadoPadre: 'undefined', setEstadoPadre: 'undefined', enGetEstado: false });
  });

  test('LU-4. El state-manager se publica con un solo nombre, y cada función con el suyo', async ({ page }) => {
    const r = await page.evaluate(() => {
      const sm = globalThis.__vv_stateManager;
      return {
        otroNombre: typeof globalThis.__stateManager,
        alias: ['registrarManejador', 'getManejadores', 'diagnosticar'].filter((n) => n in sm),
        suyos: ['registrarControladorCentral', 'getMapaControladoresSync', 'diagnosticarStateManager'].map((n) => typeof sm[n]),
      };
    });
    expect(r).toEqual({ otroNombre: 'undefined', alias: [], suyos: ['function', 'function', 'function'] });
  });
});
