'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

/**
 * ES — los dos avisos que el padre atendía con una escucha suelta
 *
 *   ES-1  la selección enciende el modo de desarrollo
 *   ES-2  el asistente pide que se le cierre y el padre lo cierra
 *   ES-3  ninguno de los dos se atiende sin `origen`
 *
 * POR QUÉ EXISTE
 *
 * Los dos viajaban con `parent.postMessage` a pelo y el padre los recogía con un
 * `addEventListener('message')` suelto que solo comprobaba el dominio, sin test.
 *
 * Lo que eso permitía, y es la razón de ES-3: cualquier frame del dominio podía encender el
 * modo de desarrollo o cerrarle el asistente al usuario. El bus solo acepta a los iframes que
 * el padre registra.
 *
 * ROJO ANTES QUE VERDE: los tres caen si se quita su `registrarControladorSeguro` de
 * `_regCtrl_UI()`; ES-3 cae además si el bus dejara de exigir `origen`.
 *
 * QUÉ SE MIRA: el efecto en el padre —`_devModeActivo`, el iframe del chat oculto—, no que se
 * haya llamado a nada.
 *
 * LO QUE ESTE FICHERO NO CUBRE, Y CONVIENE SABERLO
 *
 * Estos casos mandan el aviso llamando al bus del frame emisor, así que prueban el HANDLER
 * del padre y el viaje, no al emisor: un emisor que llamara a una función que no existe en su
 * ámbito (un `<script>` clásico no ve los bindings de un módulo) pasaría igual. El botón de
 * cerrar del asistente está en su propio HTML; el de modo dev no tiene test de emisor (§24 de
 * la guía).
 */

/** Arranca el padre de verdad, con el mapa apagado para no depender de la red. */
async function arrancarPadre(page) {
  await page.addInitScript({ path: MAPLIBRE_STUB });
  await injectInitSpy(page);
  await stubCDNResources(page);
  await gotoAndWaitForFase1(page);
  // Los handlers de estos tres viven en Script 2: esperar a que estén puestos, o el mensaje
  // llegaría a un padre que todavía no escucha y el test mediría el arranque, no el código.
  await expect
    .poll(() => page.evaluate(() => globalThis.mensajeria.tieneControlador('SELECCION.CODIGO_DEV_VALIDADO')), { timeout: 25_000 })
    .toBe(true);
}

/** El frame de la pantalla de selección, que el padre carga al arrancar y tiene registrado. */
async function frameSeleccion(page) {
  let frame = null;
  await expect.poll(() => {
    frame = page.frames().find((f) => /En-busca-del-tesoro/.test(f.url()));
    return !!frame;
  }, { timeout: 20_000 }).toBe(true);
  await expect
    .poll(() => frame.evaluate(() => !!globalThis.mensajeria?.enviarMensaje), { timeout: 20_000 })
    .toBe(true);
  return frame;
}

/** Manda el aviso DESDE la selección, por su propio bus: el camino real. */
function avisarDesdeSeleccion(frame, mensaje) {
  return frame.evaluate((m) => globalThis.mensajeria.enviarMensaje(m), mensaje);
}

test.describe('ES — los avisos que el padre atendía con una escucha suelta', () => {
  test('ES-1. La selección enciende el modo de desarrollo', async ({ page }) => {
    await arrancarPadre(page);
    const seleccion = await frameSeleccion(page);

    await page.evaluate(() => { globalThis._devModeActivo = false; });

    await avisarDesdeSeleccion(seleccion, { tipo: 'SELECCION.CODIGO_DEV_VALIDADO', destino: 'padre' });
    await expect.poll(() => page.evaluate(() => globalThis._devModeActivo === true), { timeout: 8_000 })
      .toBe(true);
  });

  test('ES-2. El asistente pide que se le cierre y el padre lo cierra', async ({ page }) => {
    await arrancarPadre(page);

    // Los hijos se cargan juntos, el asistente entre ellos (como en P15); su botón solo lo enseña.
    await cargarHijosDelPadre(page);
    await page.evaluate(() => document.getElementById('btn-chat-soporte').click());
    await expect
      .poll(() => page.evaluate(() => !!document.getElementById('hijo6-chat')?.contentWindow?.mensajeria), { timeout: 20_000 })
      .toBe(true);

    const chat = page.frames().find((f) => /chat-hijo6/.test(f.url()));
    expect(chat, 'el asistente tiene que haberse abierto').toBeTruthy();

    await chat.evaluate(() => globalThis.mensajeria.enviarMensaje({ tipo: 'CHAT.CERRAR', destino: 'padre' }));

    await expect.poll(() => page.evaluate(() => {
      const f = document.getElementById('hijo6-chat');
      return !f || f.style.display === 'none' || !f.classList.contains('visible');
    }), { timeout: 8_000 }).toBe(true);
  });

  test('ES-3. Sin `origen` no se atiende ninguno de los dos', async ({ page }) => {
    await arrancarPadre(page);
    await page.evaluate(() => { globalThis._devModeActivo = false; });

    // A pelo y sin remite: una escucha suelta los aceptaría.
    await page.evaluate(() => {
      for (const tipo of ['SELECCION.CODIGO_DEV_VALIDADO', 'CHAT.CERRAR']) {
        globalThis.postMessage({ tipo, datos: { value: true } }, globalThis.location.origin);
      }
    });

    // VENTANA-OBSERVACION: se comprueba que NO ocurre nada; no hay condición a la que esperar
    await page.waitForTimeout(1200);

    expect(await page.evaluate(() => globalThis._devModeActivo === true),
      'un aviso sin remite no puede encender el modo de desarrollo').toBe(false);
  });
});
