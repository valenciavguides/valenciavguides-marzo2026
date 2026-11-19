/**
 * 11-constants-integrity.spec.js
 *
 * Tests de regresión sobre la integridad de TIPOS_MENSAJE y las funciones
 * globales clave. Detecta:
 *
 *   CI-1/2  GPS.VISUAL_ACTIVAR y GPS.VISUAL_DESACTIVAR eliminados
 *           (eran handlers huérfanos — ningún hijo emitía esos mensajes;
 *           la visibilidad de polylines la gestiona funciones-mapa.js internamente)
 *
 *   CI-3    GPS funcionales conservados (ACTIVAR, RESTRINGIDO); CI-3b: ninguno para desactivarlo (el GPS no se detiene nunca)
 *
 *   CI-4    TIPOS_MENSAJE.CHAT.ESTADO_PADRE existe (usado por construirEstadoChat)
 *
 *   CI-5    limpiarDatosAventura y verificarTimeoutAventura expuestas (reciclaje-digital.js)
 *
 *   CI-6    Cada alias global (TIPOS_MENSAJE, MODOS, registrarControlador, enviarMensaje,
 *           enviarMensajeConConfirmacion, ajustarTimeoutPorConexion) se publica como mucho en un
 *           sitio de cada fichero. Un segundo «si no está» no corre nunca mientras el primero
 *           funcione, y si el primero se rompiera lo taparía en silencio. Que existan lo vigila
 *           el spec 02.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const fs = require('fs');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

test.describe('CI — Integridad de constantes y funciones globales', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
  });

  // ── GPS — código muerto eliminado ────────────────────────────────────────

  test('CI-1. GPS.VISUAL_ACTIVAR NO existe en TIPOS_MENSAJE (handler huérfano eliminado)', async ({ page }) => {
    const exists = await page.evaluate(() =>
      'VISUAL_ACTIVAR' in (globalThis.TIPOS_MENSAJE?.NAVEGACION?.GPS ?? {})
    );
    expect(exists).toBe(false);
  });

  test('CI-2. GPS.VISUAL_DESACTIVAR NO existe en TIPOS_MENSAJE (handler huérfano eliminado)', async ({ page }) => {
    const exists = await page.evaluate(() =>
      'VISUAL_DESACTIVAR' in (globalThis.TIPOS_MENSAJE?.NAVEGACION?.GPS ?? {})
    );
    expect(exists).toBe(false);
  });

  // ── GPS — constantes funcionales conservadas ─────────────────────────────

  test('CI-3a. GPS.ACTIVAR existe en TIPOS_MENSAJE', async ({ page }) => {
    const val = await page.evaluate(() => globalThis.TIPOS_MENSAJE?.NAVEGACION?.GPS?.ACTIVAR);
    expect(typeof val).toBe('string');
    expect(val).toBe('NAVEGACION.GPS.ACTIVAR');
  });

  test('CI-3b. No hay mensaje para desactivar el GPS: no se detiene nunca', async ({ page }) => {
    const r = await page.evaluate(() => ({
      hayGps: typeof globalThis.TIPOS_MENSAJE?.NAVEGACION?.GPS?.ACTIVAR === 'string',
      desactivar: 'DESACTIVAR' in (globalThis.TIPOS_MENSAJE?.NAVEGACION?.GPS ?? {}),
    }));
    expect(r.hayGps, 'control: los tipos del GPS están publicados').toBe(true);
    expect(r.desactivar).toBe(false);
  });

  test('CI-3c. GPS.RESTRINGIDO existe en TIPOS_MENSAJE', async ({ page }) => {
    const val = await page.evaluate(() => globalThis.TIPOS_MENSAJE?.NAVEGACION?.GPS?.RESTRINGIDO);
    expect(typeof val).toBe('string');
    expect(val).toBe('NAVEGACION.GPS.RESTRINGIDO');
  });

  // ── Chat — ESTADO_PADRE y construirEstadoChat ────────────────────────────

  test('CI-4. TIPOS_MENSAJE.CHAT.ESTADO_PADRE existe', async ({ page }) => {
    const val = await page.evaluate(() => globalThis.TIPOS_MENSAJE?.CHAT?.ESTADO_PADRE);
    expect(typeof val).toBe('string');
    expect(val.length).toBeGreaterThan(0);
  });

  // ── Reciclaje digital ────────────────────────────────────────────────────

  test('CI-5a. limpiarDatosAventura está expuesta como función global', async ({ page }) => {
    const ok = await page.evaluate(() => typeof globalThis.limpiarDatosAventura === 'function');
    expect(ok).toBe(true);
  });

  test('CI-5b. verificarTimeoutAventura está expuesta como función global', async ({ page }) => {
    const ok = await page.evaluate(() => typeof globalThis.verificarTimeoutAventura === 'function');
    expect(ok).toBe(true);
  });
});

test.describe('CI-6 — Los alias globales se publican en un solo sitio', () => {
  const RAIZ = path.resolve(__dirname, '../..');
  const ALIAS = ['TIPOS_MENSAJE', 'MODOS', 'enviarMensaje', 'enviarMensajeConConfirmacion', 'ajustarTimeoutPorConexion'];
  // Una asignación `globalThis.X = …` (no una comparación `===`). `enviarMensaje` no casa con
  // `enviarMensajeConConfirmacion` ni `ajustarTimeoutPorConexion` con su versión `Safe`: tras el nombre
  // solo puede venir espacio o el `=`.
  const asignaciones = (texto, nombre) => (texto.match(new RegExp(`globalThis\\.${nombre}\\s*=(?!=)`, 'g')) || []).length;
  /** Los ficheros de producción que el navegador ejecuta: los HTML de la raíz y js/*.js (sin el servidor). */
  const ficheros = () => [
    ...fs.readdirSync(RAIZ).filter((f) => f.endsWith('.html')),
    ...fs.readdirSync(path.join(RAIZ, 'js')).filter((f) => f.endsWith('.js') && f !== 'server.js').map((f) => `js/${f}`),
  ];

  test('CI-6. Cada alias se publica como mucho una vez por fichero', () => {
    for (const rel of ficheros()) {
      const texto = fs.readFileSync(path.join(RAIZ, rel), 'utf8');
      for (const nombre of ALIAS) {
        const n = asignaciones(texto, nombre);
        expect(n, `${rel} publica globalThis.${nombre} en ${n} sitios`).toBeLessThanOrEqual(1);
      }
    }
  });
});
