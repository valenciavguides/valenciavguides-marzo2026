/**
 * 258 — Los errores que escribe un hijo (o un nieto) llegan al registro del padre, el que enseña su panel de registros
 *
 * POR QUE EXISTE
 *
 * Al padre ya le subían los errores no capturados de los hijos (ERROR_NO_CONTROLADO, specs 58 y 75), pero no los que cada
 * hijo escribe con su logger (`logger.error`), que son la mayoría: solo se veían en la consola de ese hijo, y en el
 * teléfono lo que se mira es el panel de registros del padre (§24). Suben por el mismo camino, `SISTEMA.ERROR`, con el
 * código ERROR_REGISTRADO (js/utils.js, logger.escucharErrores de js/logger.js); el padre los escribe en su registro, y
 * el panel enseña ese registro.
 *
 *   ER-1  Un error que escribe hijo3 sale en el registro del padre, con el hijo, el código, su texto y el de su error.
 *   ER-2  Un error que escribe el puzzle (un nieto, dentro de la selección) sale también, subido por su contenedor
 *         (`reenviadoDe: 'puzzle'`).
 *   ER-3  Sin bucle: lo que se escribe mientras se sube un error no sube (aquí, el envío que se queja), y el mismo error
 *         escrito tres veces sube una.
 *   ER-4  Los escritos tienen su propio cupo: pasados sus 20 distintos se anuncia su tope una vez, y un error no capturado
 *         sigue llegando.
 *
 * Lo que enseña el panel es el búfer del logger del padre (`__vv_logger.getBuffer()`, Script 5): es lo que se lee aquí.
 *
 * ROJO ANTES QUE VERDE: con la captura anterior (solo los no capturados) caen los cuatro: ningún error escrito sube.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');
const { seleccion, INICIO_AVENTURA1 } = require('./helpers/aventura');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

async function arrancarPadre(page, context) {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation(INICIO_AVENTURA1);
  await page.addInitScript({ path: MAPLIBRE_STUB });
  await injectInitSpy(page);
  await stubCDNResources(page);
  await gotoAndWaitForFase1(page);
}

/** Las líneas del registro del padre (lo que enseña su panel) que contienen `marca`. */
const enElPanel = (page, marca) => page.evaluate((m) => globalThis.__vv_logger.getBuffer()
  .map((e) => String(e.mensaje)).filter((t) => t.includes(m)), marca);

const marcoPorNombre = (page, nombre) => page.frames().find((f) => f.name() === nombre);

test.describe('ER — Los errores escritos de los hijos llegan al panel del padre', () => {
  test.describe('un hijo', () => {
    test.beforeEach(async ({ page, context }) => {
      test.setTimeout(120_000);
      await arrancarPadre(page, context);
      await cargarHijosDelPadre(page);
      await page.waitForFunction(() => globalThis.estadoPadre?.hijosInicializados?.has('hijo3'), null, { timeout: 60_000 });
    });

    test('ER-1. Un error que escribe hijo3 sale en el registro del padre', async ({ page }) => {
      await marcoPorNombre(page, 'hijo3').evaluate(() => globalThis.__vv_logger.error('[hijo3] marca-ER1', new Error('detalle-ER1')));
      await expect.poll(() => enElPanel(page, 'marca-ER1'), { timeout: 10_000, message: 'el error escrito, en el registro del padre' })
        .toEqual([expect.stringMatching(/\[SISTEMA\.ERROR\]\[hijo3\] ERROR_REGISTRADO: \[hijo3\] marca-ER1 Error: detalle-ER1/)]);
    });

    test('ER-3. Sin bucle: lo que se escribe al subir un error no sube, y el mismo error sube una vez', async ({ page }) => {
      const h3 = marcoPorNombre(page, 'hijo3');
      await h3.evaluate(() => {
        const m = globalThis.mensajeria;
        const enviar = m.enviarMensaje;
        // Un envío que se queja cada vez que manda algo: si lo que escribe subiera, daría otro envío, y otro.
        m.enviarMensaje = (mensaje) => { globalThis.__vv_logger.error('marca-ER3-dentro'); return enviar(mensaje); };
        for (let i = 0; i < 3; i++) globalThis.__vv_logger.error('marca-ER3-fuera');
        m.enviarMensaje = enviar;
      });
      await expect.poll(() => enElPanel(page, 'marca-ER3-fuera'), { timeout: 10_000, message: 'el error de fuera sube' }).toHaveLength(1);
      // VENTANA-OBSERVACION: ER-3 comprueba que no sube nada más; no hay condición que esperar
      await page.waitForTimeout(1500);
      expect(await enElPanel(page, 'marca-ER3-fuera'), 'escrito tres veces, sube una').toHaveLength(1);
      expect(await enElPanel(page, 'marca-ER3-dentro'), 'lo que se escribe al enviarlo no sube').toEqual([]);
    });

    test('ER-4. Los escritos tienen su cupo: su tope se anuncia una vez, y un no capturado sigue llegando', async ({ page }) => {
      await marcoPorNombre(page, 'hijo3').evaluate(() => {
        for (let i = 0; i < 25; i++) globalThis.__vv_logger.error(`marca-ER4-${i}`);
        setTimeout(() => { throw new Error('marca-ER4-no-capturado'); }, 0);
      });
      await expect.poll(() => enElPanel(page, 'marca-ER4-no-capturado'), { timeout: 10_000, message: 'el no capturado llega, con su código' })
        .toEqual([expect.stringMatching(/ERROR_NO_CONTROLADO: Error no capturado: .*marca-ER4-no-capturado/)]);
      await expect.poll(() => enElPanel(page, 'Tope de 20 errores escritos distintos'), { timeout: 10_000, message: 'el tope de los escritos, anunciado' }).toHaveLength(1);
      const escritos = (await enElPanel(page, 'marca-ER4-')).filter((t) => t.includes('ERROR_REGISTRADO'));
      expect(escritos.length, 'como mucho los 20 de su cupo').toBeLessThanOrEqual(20);
      expect(escritos.length, 'control: los escritos suben').toBeGreaterThan(0);
    });
  });

  test('ER-2. Un error que escribe el puzzle (un nieto) sale en el registro del padre, subido por la selección', async ({ page, context }) => {
    test.setTimeout(150_000);
    await arrancarPadre(page, context);
    await page.waitForFunction(
      () => document.getElementById('seleccion')?.contentWindow?.mensajeria?.tieneControlador?.('SISTEMA.PADRE_CONFIRMA_HIJO_LISTO') === true,
      null, { timeout: 30_000 },
    );
    const sel = seleccion(page);
    await sel.evaluate(() => { globalThis.seleccionarIdioma('es'); aventuraSeleccionada = 'Aventura1'; void mostrar(6); });
    await expect.poll(() => Boolean(page.frames().find((f) => f.url().includes('puzzle.html'))), { timeout: 30_000, message: 'el puzzle, en P6' }).toBe(true);
    const puzzle = page.frames().find((f) => f.url().includes('puzzle.html'));
    await expect.poll(() => puzzle.evaluate(() => typeof globalThis.mensajeria?.enviarMensaje === 'function').catch(() => false), { timeout: 30_000 }).toBe(true);
    await puzzle.evaluate(() => globalThis.__vv_logger.error('marca-ER2'));
    await expect.poll(() => enElPanel(page, 'marca-ER2'), { timeout: 10_000, message: 'el error del nieto, en el registro del padre' })
      .toEqual([expect.stringMatching(/\[SISTEMA\.ERROR\]\[seleccion\] ERROR_REGISTRADO: marca-ER2 .*"reenviadoDe":"puzzle"/)]);
  });
});
