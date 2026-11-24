/**
 * 05-queues-draining.spec.js
 *
 * El bus del padre, tras el arranque de FASE 1: inicializado, se identifica y es el frame de arriba.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

test.describe('Drenaje de colas tras FASE 1', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
  });

  // Aqui habia tres casos sobre la cola de controladores pendientes: que estuviera vacia,
  // que su funcion de drenaje existiera, y que llamarla dos veces la dejara vacia. La
  // cola la alimentaba una rama inalcanzable del registro del padre, asi que los tres
  // describian maquinaria que no podia dispararse — dos de ellos habrian pasado igual
  // con el mecanismo entero borrado. Lo que de verdad hay que garantizar es que al
  // marcarse `script2Listo` esten TODOS los controladores, y eso lo fija el spec 89.

  // ── Estado del mapa de mensajería ─────────────────────────────────────

  // El papel no se declara, se deduce: un frame es hijo si tiene ventana encima, y padre de los
  // iframes que registre. Por eso aquí no se pregunta "de qué tipo eres", que era una pregunta que
  // el bus respondía con undefined y dejaba la comprobación sin poder fallar nunca.
  test('el bus del padre está inicializado, se identifica y es el frame de arriba', async ({ page }) => {
    const estado = await page.evaluate(() => ({
      inicializado: globalThis.mensajeria?.estaInicializado?.() === true,
      id: globalThis.mensajeria?.getComponenteId?.() || null,
      esRaiz: globalThis.parent === globalThis,
    }));
    expect(estado.inicializado, 'la mensajería del padre tiene que estar inicializada').toBe(true);
    expect(estado.id, 'y tiene que identificarse: el bus descarta todo mensaje sin origen').toBeTruthy();
    expect(estado.esRaiz, 'el padre es el frame de arriba: no tiene a quién mandar hacia arriba').toBe(true);
  });
});
