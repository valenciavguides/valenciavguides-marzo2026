/**
 * 212 — Los siete toques del panel de registros, solo con el modo desarrollo encendido
 *
 * POR QUE EXISTE
 *
 * Siete toques en menos de 3 s en cualquier parte del padre abren la ventana del código del panel de registros (§24). Es una
 * herramienta de desarrollo: con el modo desarrollo encendido (`globalThis._devModeActivo`, en CASA o en AVENTURA) el gesto
 * abre la ventana; en la aventura de un usuario los toques no cuentan y no sale nada.
 *
 *   ST-1  Con el modo desarrollo encendido, siete toques abren la ventana del código del panel: el control de que el gesto
 *         está vivo.
 *   ST-2  En la misma página, con el modo desarrollo apagado, siete toques no abren nada.
 *   ST-3  Con el modo desarrollo encendido, seis toques no abren nada: hacen falta siete.
 *
 * ROJO ANTES QUE VERDE: con el gesto que cuenta cualquier toque, ST-2 cae (la ventana sale en modo usuario). ST-1 y ST-3
 * pasan con los dos.
 *
 * CÓMO MIDE: los toques son `click` sobre el documento del padre. Al arrancar, la selección (un iframe) cubre la pantalla y
 * una pulsación de verdad le llegaría a ella; el escucha del gesto está en el documento del padre. El escucha se pone al
 * final del arranque del padre (su último bloque), así que el control toca hasta que la ventana sale, de uno en uno, y para
 * en el toque que la abre: la cuenta del gesto queda vacía. La ventana la crea `pedirCodigoDev` en el mismo toque que la
 * pide, así que su ausencia se lee al volver de los toques, sin esperar.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const CAMPO = '#_vvlog-code-input';

const modoDesarrollo = (page, encendido) => page.evaluate((e) => { globalThis._devModeActivo = e; }, encendido);

/** `n` toques en el documento del padre; dice si la ventana del código del panel está abierta al terminar. */
const toques = (page, n) => page.evaluate(({ k, campo }) => {
  for (let i = 0; i < k; i++) document.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  return !!document.querySelector(campo);
}, { k: n, campo: CAMPO });

/**
 * Con el modo desarrollo encendido, toca de uno en uno hasta que el gesto abre la ventana (como mucho siete toques por
 * intento) y la cierra con Escape. Al abrirse, el gesto vacía su cuenta.
 */
async function gestoVivo(page) {
  await modoDesarrollo(page, true);
  await expect.poll(() => page.evaluate((campo) => {
    for (let i = 0; i < 7; i++) {
      document.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      if (document.querySelector(campo)) return true;
    }
    return false;
  }, CAMPO), { message: 'con el modo desarrollo encendido, siete toques abren la ventana del código del panel' }).toBe(true);
  await page.locator(CAMPO).press('Escape');
  await expect(page.locator(CAMPO)).toHaveCount(0);
}

test.describe('ST — los siete toques del panel de registros, solo con el modo desarrollo', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
  });

  test('ST-1. Con el modo desarrollo encendido, siete toques abren la ventana del código del panel', async ({ page }) => {
    await gestoVivo(page);
    expect(await toques(page, 7), 'la ventana vuelve a abrirse con otros siete').toBe(true);
  });

  test('ST-2. Con el modo desarrollo apagado, siete toques no abren nada', async ({ page }) => {
    await gestoVivo(page);
    await modoDesarrollo(page, false);
    expect(await toques(page, 7), 'sin el modo desarrollo, la ventana del panel no sale').toBe(false);
  });

  test('ST-3. Con el modo desarrollo encendido, seis toques no bastan', async ({ page }) => {
    await gestoVivo(page);
    expect(await toques(page, 6), 'con seis toques, la ventana no sale').toBe(false);
  });
});
