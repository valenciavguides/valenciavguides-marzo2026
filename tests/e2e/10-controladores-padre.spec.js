/**
 * 10-controladores-padre.spec.js
 *
 * Cobertura de js/controladores-padre.js (DT-1 Opción B).
 *
 * Verifica que tras FASE 1 (globalThis.__MENSAJERIA_INICIADA === true):
 *   CP-1  Los 2 tipos extraídos están en __CONTROLADOR_REGISTRADOS
 *         (confirma que el dynamic import de controladores-padre.js completó)
 *   CP-2  Los 2 tipos NO están en __vv_manejadoresLocales
 *         (confirma que llegaron al state-manager, no al fallback)
 *   CP-3  El total de tipos en __CONTROLADOR_REGISTRADOS incluye los 2 extraídos
 *         (regresión: el refactor no redujo el número total de controladores)
 *
 * Que el padre conteste a esas dos peticiones lo exigen los specs de quien las hace: 204 LN-1
 * (DATOS.SOLICITAR_AUDIOS de hijo3) y 120 ID-4 (DATOS.SOLICITAR_RETOS de hijo4).
 *
 * Los textos y las coordenadas no se piden: hijo2 no guarda ninguna lista, y lo que enseñan sus
 * botones lo resuelve el padre (docs/estudio-caminos.md, K-130; spec 152).
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

/** Los 2 tipos extraídos a js/controladores-padre.js */
const TIPOS_EXTRAIDOS = [
  'DATOS.SOLICITAR_AUDIOS',
  'DATOS.SOLICITAR_RETOS',
];

test.describe('CP — Controladores de datos extraídos (js/controladores-padre.js)', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
    // Script 2 registra los handlers de controladores-padre.js de forma asíncrona,
    // después de que __MENSAJERIA_INICIADA sea true (FASE 1). Esperamos a que
    // los 2 tipos aparezcan antes de que los tests los verifiquen.
    await page.waitForFunction(
      (tipos) => {
        const s = globalThis.__CONTROLADOR_REGISTRADOS;
        return (s instanceof Set) && tipos.every(t => s.has(t));
      },
      TIPOS_EXTRAIDOS,
      { timeout: 10_000 }
    ).catch(() => { /* si expira, el test CP-1 reportará el fallo correctamente */ });
  });

  // ── CP-1: Tipos extraídos en __CONTROLADOR_REGISTRADOS ──────────────────
  test('CP-1. Los 2 tipos extraídos están en __CONTROLADOR_REGISTRADOS', async ({ page }) => {
    const result = await page.evaluate((tipos) => {
      const registrados = globalThis.__CONTROLADOR_REGISTRADOS;
      if (!(registrados instanceof Set)) return { ok: false, razon: 'Set no existe' };
      const faltantes = tipos.filter(t => !registrados.has(t));
      return { ok: faltantes.length === 0, faltantes };
    }, TIPOS_EXTRAIDOS);

    expect(result.ok, `Tipos no registrados: ${JSON.stringify(result.faltantes)}`).toBe(true);
  });

  // ── CP-2: No están en __vv_manejadoresLocales ────────────────────────────
  test('CP-2. Los tipos extraídos NO están en __vv_manejadoresLocales', async ({ page }) => {
    const result = await page.evaluate((tipos) => {
      const local = globalThis.__vv_manejadoresLocales;
      if (!local) return { ok: true, fugas: [] }; // No hay fallback local — correcto
      const keys = local instanceof Map ? [...local.keys()] : Object.keys(local);
      const fugas = tipos.filter(t => keys.includes(t));
      return { ok: fugas.length === 0, fugas };
    }, TIPOS_EXTRAIDOS);

    expect(result.ok, `Fugas en manejadoresLocales: ${JSON.stringify(result.fugas)}`).toBe(true);
  });

  // ── CP-3: El total no se redujo respecto al baseline (≥ 11 tipos) ────────
  test('CP-3. El total de controladores registrados es >= 11 (incluye los 2 extraídos)', async ({ page }) => {
    const setSize = await page.evaluate(() => {
      const s = globalThis.__CONTROLADOR_REGISTRADOS;
      return (s instanceof Set) ? s.size : -1;
    });
    expect(setSize).toBeGreaterThanOrEqual(11);
  });
});
