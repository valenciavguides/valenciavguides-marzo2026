/**
 * 252 — La posición del GPS tiene un solo dueño: el padre
 *
 * POR QUE EXISTE
 *
 * La última lectura del GPS la escribe el padre al recibirla (`estadoPadre.gps.posicionUsuario`: `{ lat, lng, accuracy,
 * timestamp }`, en `_watchPositionSuccess`, en la posición inicial y en la de reserva, y la vacía el cambio de modo), y
 * la lee `_obtenerUbicacionUsuario` cuando falla una petición puntual. El mapa (js/funciones-mapa.js) guarda la suya, para
 * dibujar, en `estadoMapa`, y al padre le copia solo lo que decide él: `visualActivo` y `proximidadReal`. Con el mapa
 * copiando también la posición, el mismo campo tendría dos dueños y dos formas (la suya lleva `precision` y la hora en que
 * la apuntó), y una limpieza del mapa borraría la última lectura del padre.
 *
 *   GP-1  En el código, leído con el extractor de estado (tools/auditoria/extract-estado.cjs): la posición del padre solo
 *         la escriben el padre y el cambio de modo (js/app.js); el mapa solo escribe en el estado GPS del padre
 *         `visualActivo` y `proximidadReal`; el padre no tiene `ultimaUbicacion` ni `precision` (nadie los leía); y no
 *         copia su estado GPS sobre sí mismo. Control: el padre escribe la posición en cuatro sitios.
 *   GP-2  Una limpieza del mapa no borra la última lectura del padre.
 *   GP-3  Una lectura que procesa el mapa no cambia la posición del padre ni su forma.
 *
 * ROJO ANTES QUE VERDE: con el mapa copiando la posición caen los tres: GP-2 y GP-3 la dejan en null (el mapa copiaba
 * encima su posición, vacía si no había apuntado ninguna).
 */
'use strict';

const { test, expect } = require('@playwright/test');
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const RAIZ = path.join(__dirname, '..', '..');
const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const LECTURA = { lat: 39.47959, lng: -0.37583, accuracy: 7, timestamp: 1_700_000_000_000 };

function escrituras() {
  const salida = fs.mkdtempSync(path.join(os.tmpdir(), 'vv-gp-'));
  execFileSync(process.execPath, [path.join(RAIZ, 'tools', 'auditoria', 'extract-estado.cjs')], {
    cwd: RAIZ, env: { ...process.env, AUDITORIA_SALIDA: salida }, stdio: 'ignore',
  });
  return JSON.parse(fs.readFileSync(path.join(salida, 'estado-writes.json'), 'utf8'));
}

async function arrancarPadre(page) {
  await page.addInitScript({ path: MAPLIBRE_STUB });
  await injectInitSpy(page);
  await stubCDNResources(page);
  await gotoAndWaitForFase1(page);
}

test.describe('GP — La posición del GPS tiene un solo dueño: el padre', () => {
  test('GP-1. La posición la escribe el padre; el mapa le copia solo lo suyo; sin campos que nadie lee', () => {
    // En el padre, `est` (activarGPS) y `estadoPadre` son el mismo objeto que `estado` (guía §26.2): el extractor los
    // apunta como están escritos, y aquí se juntan.
    const w = escrituras().map((e) => ({ ...e, path: e.path.replace(/^(est|estadoPadre)\./, 'estado.') }));
    const de = (ruta) => w.filter((e) => e.path === ruta);
    const donde = (e) => `${e.rel}::${e.fn}`;
    expect(de('estado.gps.posicionUsuario').filter((e) => e.rel === 'codigo-padre.html').length, 'control: el padre escribe la posición').toBeGreaterThanOrEqual(4);
    expect([...new Set(de('estado.gps.posicionUsuario').map((e) => e.rel))].sort(), 'quién escribe la posición del padre').toEqual(['codigo-padre.html', 'js/app.js']);
    expect([...new Set(w.filter((e) => e.rel === 'js/funciones-mapa.js' && e.path.startsWith('estado.gps.')).map((e) => e.path))].sort(),
      'lo que el mapa escribe en el estado GPS del padre').toEqual(['estado.gps.proximidadReal', 'estado.gps.visualActivo']);
    expect([...de('estado.gps.ultimaUbicacion'), ...de('estado.gps.precision')].map(donde), 'ultimaUbicacion y precision del padre').toEqual([]);
    expect(fs.readFileSync(path.join(RAIZ, 'codigo-padre.html'), 'utf8').includes('Object.assign(globalThis.estadoPadre.gps'), 'el estado GPS copiado sobre sí mismo').toBe(false);
  });

  test.describe('en el padre', () => {
    test.beforeEach(async ({ page }) => {
      test.setTimeout(90_000);
      await arrancarPadre(page);
      await page.evaluate((l) => { globalThis.estadoPadre.gps.posicionUsuario = { ...l }; }, LECTURA);
    });

    test('GP-2. Una limpieza del mapa no borra la última lectura del padre', async ({ page }) => {
      await page.evaluate(() => globalThis.funcionesMapa.limpiarRecursos());
      expect(await page.evaluate(() => globalThis.estadoPadre.gps.posicionUsuario)).toEqual(LECTURA);
    });

    test('GP-3. Una lectura que procesa el mapa no cambia la posición del padre ni su forma', async ({ page }) => {
      await page.evaluate(() => globalThis.funcionesMapa.procesarPosicionGPSParaAventura({
        coords: { latitude: 39.47, longitude: -0.37, accuracy: 30 }, timestamp: 1_800_000_000_000,
      }));
      expect(await page.evaluate(() => globalThis.estadoPadre.gps.posicionUsuario)).toEqual(LECTURA);
    });
  });
});
