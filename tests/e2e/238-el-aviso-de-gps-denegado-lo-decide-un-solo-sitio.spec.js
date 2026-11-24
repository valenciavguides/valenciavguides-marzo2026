/**
 * 238 — El aviso de «GPS denegado» lo decide un solo sitio
 *
 * POR QUE EXISTE
 *
 * Al mostrarse P15 (la normativa), el padre carga los hijos y enciende el GPS (`_hdl_SELECCION_P15_MOSTRADA` →
 * `activarGPS`). Si el permiso está denegado, `activarGPS` enseña la pantalla de sin señal con el código 1 (los permisos) y
 * devuelve el error a quien la llamó: quien la llama no vuelve a enseñarla. Un solo sitio decide ese aviso, el que sabe por qué
 * no hay GPS.
 *
 *   GD-1  En P15, con el permiso de ubicación denegado, la pantalla de sin señal sale una vez, y se ve. Control: se ve, con el
 *         botón de los permisos, y los hijos se han cargado.
 *
 * ROJO ANTES QUE VERDE: con la llamada de P15 a `showGpsSignalOverlay` cae GD-1 (la consola dice dos veces que la enseña).
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

test.describe('GD — El aviso de GPS denegado lo decide un solo sitio', () => {
  test('GD-1. En P15, con el permiso denegado, la pantalla de sin señal sale una vez, y se ve', async ({ page }) => {
    test.setTimeout(150_000);
    const avisos = [];
    page.on('console', (m) => { if (/Overlay GPS sin señal mostrado/.test(m.text())) avisos.push(m.text()); });
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);

    // El permiso de ubicación, denegado (como en el spec 170): la consulta contesta «denied».
    await page.evaluate(() => {
      const permiso = { state: 'denied', addEventListener() {}, removeEventListener() {} };
      navigator.permissions.query = async () => permiso;
      globalThis.aventuraSeleccionada = 'Aventura1';
      globalThis.idiomaSeleccionado = 'es';
    });

    // P15: los hijos y el GPS, por el handler de verdad. Termina cuando termina el handler.
    await page.evaluate(() => globalThis.mensajeria.despacharLocal({ tipo: 'SELECCION.P15_MOSTRADA', datos: { timestamp: Date.now() } }));

    const pantalla = await page.evaluate(() => {
      const el = document.getElementById('gps-signal-overlay');
      return { visible: !!el && getComputedStyle(el).display !== 'none', boton: document.getElementById('gps-signal-action')?.textContent || '' };
    });
    expect(await page.evaluate(() => globalThis._iframesPreCargadosP15), 'control: los hijos se han cargado').toBe(true);
    expect(pantalla.visible, 'control: la pantalla de sin señal se ve').toBe(true);
    expect(pantalla.boton, 'control: con el botón de los permisos').toContain('⚙️');
    expect(avisos.length, `la pantalla sale una vez (avisos: ${JSON.stringify(avisos)})`).toBe(1);
  });
});
