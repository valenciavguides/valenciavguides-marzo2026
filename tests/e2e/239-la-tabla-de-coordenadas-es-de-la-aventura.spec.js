/**
 * 239 — La tabla de coordenadas es de la aventura
 *
 * POR QUE EXISTE
 *
 * Las coordenadas de cada aventura —sus referencias, su punto de salida, sus paradas y sus tramos— son una tabla de la
 * aventura: `DATOS_AVENTURAS[aventura].coordenadas`, en `js/coordenadas-aventuras.js` (con la API, la respuesta de
 * `/coordenadas/:id` lleva esa misma forma: spec 153). La fase 2 del padre la guarda tal cual en
 * `__vv_DATOS_AVENTURAS[aventura]`, y de ahí la leen el padre y el mapa (`js/funciones-mapa.js`); las herramientas de
 * `tools/`, del fichero. hijo2 no la recibe: pide, y el padre resuelve (spec 152). Ni la tabla va dentro de una clave con
 * el nombre de un fichero ni el índice de las aventuras dice dónde está: todos la leen del mismo sitio.
 *
 *   TC-1  Cada aventura de `js/coordenadas-aventuras.js` es `{ coordenadas: [ … ] }`, sin más claves, con la tabla llena.
 *   TC-2  Ninguna entrada de `js/indice-aventuras.js` lleva `claveCoord`.
 *   TC-3  Con la fase 2 de la Aventura1, `__vv_DATOS_AVENTURAS.Aventura1` es `{ coordenadas: [ … ] }`, la de su fichero, y
 *         con ella el padre resuelve el punto de salida (`_coordenadasDelInicio`) y la entrada de un elemento por su id
 *         (`_entradaDeCoordenadas`). Control: las dos respuestas son las de la entrada `Av1-P-0` del fichero.
 *
 * ROJO ANTES QUE VERDE: con la tabla dentro de la clave `'coordenadas-hijo2.html'` caen los tres: TC-1 y TC-3 por esa
 * clave, y TC-2 por las siete `claveCoord`.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

test.describe('TC — La tabla de coordenadas es de la aventura', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
  });

  test('TC-1. Cada aventura del fichero de coordenadas es { coordenadas: [ … ] }, sin más claves', async ({ page }) => {
    const aventuras = await page.evaluate(async () => {
      const { DATOS_AVENTURAS } = await import('/js/coordenadas-aventuras.js');
      return Object.entries(DATOS_AVENTURAS).map(([id, av]) => ({
        id,
        claves: Object.keys(av),
        entradas: Array.isArray(av.coordenadas) ? av.coordenadas.length : -1,
      }));
    });
    expect(aventuras.length, 'el fichero trae las siete aventuras').toBe(7);
    expect(aventuras.filter((a) => a.claves.join() !== 'coordenadas').map((a) => `${a.id}: ${a.claves.join(', ')}`), 'solo la clave coordenadas').toEqual([]);
    expect(aventuras.filter((a) => a.entradas < 1).map((a) => a.id), 'con la tabla llena').toEqual([]);
  });

  test('TC-2. Ninguna entrada del índice de las aventuras dice dónde están sus coordenadas', async ({ page }) => {
    const conClave = await page.evaluate(async () => {
      const { INDICE_AVENTURAS } = await import('/js/indice-aventuras.js');
      return { total: Object.keys(INDICE_AVENTURAS).length, conClaveCoord: Object.keys(INDICE_AVENTURAS).filter((id) => 'claveCoord' in INDICE_AVENTURAS[id]) };
    });
    expect(conClave.total, 'el índice trae las siete aventuras').toBe(7);
    expect(conClave.conClaveCoord).toEqual([]);
  });

  test('TC-3. La fase 2 guarda la tabla tal cual, y el padre resuelve con ella', async ({ page }) => {
    const r = await page.evaluate(async () => {
      globalThis.aventuraSeleccionada = 'Aventura1';
      globalThis.idiomaSeleccionado = 'es';
      const ok = await globalThis.__cargarDatosAventuraDiferidos();
      const { DATOS_AVENTURAS } = await import('/js/coordenadas-aventuras.js');
      const delFichero = DATOS_AVENTURAS.Aventura1.coordenadas?.find((e) => e.id === 'Av1-P-0') ?? null;
      const guardada = globalThis.__vv_DATOS_AVENTURAS?.Aventura1;
      return {
        ok,
        claves: Object.keys(guardada || {}),
        entradas: guardada?.coordenadas?.length ?? 0,
        enElFichero: DATOS_AVENTURAS.Aventura1.coordenadas?.length ?? 0,
        inicio: globalThis._coordenadasDelInicio('[spec 239]'),
        entrada: globalThis._entradaDeCoordenadas('Av1-P-0')?.coordenadas ?? null,
        delFichero: delFichero?.coordenadas ?? null,
        tipoDelFichero: delFichero?.tipo ?? null,
      };
    });
    expect(r.ok, 'la fase 2 de la Aventura1 se carga').toBe(true);
    expect(r.claves, 'la guarda tal cual: { coordenadas }').toEqual(['coordenadas']);
    expect(r.entradas, 'con todas las entradas de su fichero').toBe(r.enElFichero);
    expect(r.tipoDelFichero, 'control: Av1-P-0 es el punto de salida en el fichero').toBe('inicio');
    expect(r.inicio, 'el punto de salida, de la tabla').toEqual({ lat: r.delFichero.lat, lng: r.delFichero.lng });
    expect(r.entrada, 'la entrada de Av1-P-0, de la tabla').toEqual(r.delFichero);
  });
});
