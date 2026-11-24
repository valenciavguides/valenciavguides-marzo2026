/**
 * 237 — Los avisos que nadie usa no viajan
 *
 * POR QUE EXISTE
 *
 * Un mensaje del bus vale por lo que hace quien lo recibe. Seis avisos solo se apuntaban en el registro de quien los recibía,
 * y nada dependía de ellos: `RETO.MOSTRADO` (hijo4 → padre, «he pintado el reto») con su respuesta `RETO.CONFIRMADO`
 * (padre → hijo4), `NAVEGACION.CAMBIO_PARADA_CONFIRMADO` (hijo3 → padre), `SELECCION.PREPARAR_HIJOS` (selección → padre),
 * `SISTEMA.APLICACION_INICIALIZADA` (el padre a sí mismo) y `NAVEGACION.GPS.ERROR` (padre → hijo2, con el error del GPS que el
 * padre ya escribe en su registro). Lo que sí falla sigue diciéndose con detalle: el bus escribe «El handler de … se rompió» en
 * el frame que lo recibe, y `SISTEMA.ERROR` y `SISTEMA.NACK` llevan el código, el mensaje y los datos del caso.
 * Se quedan, aunque hoy solo se apunten, `SELECCION.CODIGO_VALIDADO` y `SELECCION.TERMINOS_ACEPTADOS`: son para el backend.
 *
 *   AN-1  Ninguno de los seis está en `TIPOS_MENSAJE` (js/constants.js).
 *   AN-2  Ni el padre ni hijo2, hijo3 o hijo4 tienen un handler para ninguno de los seis.
 *   AN-3  Por el camino real —el padre y sus hijos en AVENTURA, un elemento con reto activado y su reto a la vista— ningún
 *         frame recibe ninguno de los seis. Control: hijo3 recibe el cambio de parada y hijo4 el reto.
 *
 * ROJO ANTES QUE VERDE: con los seis avisos caen los tres: están en `TIPOS_MENSAJE` (AN-1), el padre e hijo4 tienen sus
 * handlers (AN-2), y en el recorrido hijo3 confirma el cambio de parada, hijo4 avisa de que ha pintado el reto y el padre le
 * contesta (AN-3).
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const SEIS = [
  'RETO.MOSTRADO',
  'RETO.CONFIRMADO',
  'NAVEGACION.CAMBIO_PARADA_CONFIRMADO',
  'SELECCION.PREPARAR_HIJOS',
  'SISTEMA.APLICACION_INICIALIZADA',
  'NAVEGACION.GPS.ERROR',
];
const HIJOS = ['hijo2', 'hijo3', 'hijo4'];

test.describe('AN — Los avisos que nadie usa no viajan', () => {
  test.beforeEach(async ({ page, context }) => {
    test.setTimeout(180_000);
    // Antes del goto, para que el watchPosition real no se quede colgado en Firefox (spec 123).
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: 39.47876, longitude: -0.37626 });
    await page.addInitScript({ path: MAPLIBRE_STUB });
    // En cada frame, el tipo de cada mensaje que le llega, desde que existe su documento.
    await page.addInitScript(() => {
      globalThis.__tiposRecibidos = [];
      globalThis.addEventListener('message', (e) => { if (e.data?.tipo) globalThis.__tiposRecibidos.push(e.data.tipo); });
    });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
    await page.evaluate(async () => {
      globalThis.aventuraSeleccionada = 'Aventura1';
      globalThis.idiomaSeleccionado = 'es';
      if (typeof globalThis.__cargarDatosAventuraDiferidos === 'function') await globalThis.__cargarDatosAventuraDiferidos();
    });
    await cargarHijosDelPadre(page);
    await page.waitForFunction((h) => h.every((id) => globalThis.estadoPadre?.hijosInicializados?.has(id)), HIJOS, { timeout: 90_000 });
  });

  test('AN-1. Ninguno de los seis está en TIPOS_MENSAJE', async ({ page }) => {
    const tipos = await page.evaluate(async () => {
      const { TIPOS_MENSAJE } = await import('/js/constants.js');
      const todos = [];
      const recorrer = (o) => { for (const v of Object.values(o)) { if (typeof v === 'string') todos.push(v); else if (v && typeof v === 'object') recorrer(v); } };
      recorrer(TIPOS_MENSAJE);
      return todos;
    });
    expect(tipos.length, 'control: TIPOS_MENSAJE se lee').toBeGreaterThan(50);
    expect(tipos.filter((t) => SEIS.includes(t))).toEqual([]);
  });

  test('AN-2. Ni el padre ni hijo2, hijo3 o hijo4 tienen un handler para ninguno de los seis', async ({ page }) => {
    const conHandler = await page.evaluate(([seis, hijos]) => {
      const marcos = [['padre', globalThis], ...hijos.map((h) => [h, document.getElementById(h).contentWindow])];
      const out = [];
      for (const [nombre, w] of marcos) for (const t of seis) if (w.mensajeria.tieneControlador(t)) out.push(`${nombre}: ${t}`);
      return out;
    }, [SEIS, HIJOS]);
    const control = await page.evaluate(() => globalThis.mensajeria.tieneControlador('NAVEGACION.CAMBIO_PARADA'));
    expect(control, 'control: el padre tiene el handler del cambio de parada').toBe(true);
    expect(conHandler).toEqual([]);
  });

  test('AN-3. Por el camino real, ningún frame recibe ninguno de los seis', async ({ page }) => {
    await page.evaluate(() => globalThis.mensajeria.despacharLocal({ tipo: 'SISTEMA.CAMBIO_MODO', datos: { modo: 'aventura' } }));
    await expect.poll(() => page.evaluate(() => globalThis.estadoPadre.modo?.actual), { timeout: 30_000 }).toBe('aventura');
    const parada = await page.evaluate(() => {
      const els = globalThis.DATOS_PADRE.Aventura1.es.elementosIDpadre;
      return els.find((p) => p.tipo === 'parada' && p.reto_id)?.parada_id ?? null;
    });
    expect(parada, 'precondición: la aventura tiene una parada con reto').not.toBeNull();
    const cambio = await page.evaluate((p) => globalThis.mensajeria.despacharLocal({ tipo: 'NAVEGACION.CAMBIO_PARADA', datos: { idPunto: p } }), parada);
    expect(cambio?.exito, 'la parada se activa').toBe(true);
    const reto = await page.evaluate(() => globalThis.mensajeria.despacharLocal({ tipo: 'RETO.SOLICITAR_RETO', origen: 'hijo3', datos: {} }));
    expect(reto?.exito, `el reto se pide (${JSON.stringify(reto)})`).toBe(true);

    const recibidos = () => page.evaluate((hijos) => ({
      padre: globalThis.__tiposRecibidos,
      ...Object.fromEntries(hijos.map((h) => [h, document.getElementById(h).contentWindow.__tiposRecibidos || []])),
    }), HIJOS);
    await expect.poll(async () => (await recibidos()).hijo4.includes('RETO.MOSTRAR'), { timeout: 15_000, message: 'control: hijo4 recibe el reto' }).toBe(true);
    expect((await recibidos()).hijo3.includes('NAVEGACION.CAMBIO_PARADA'), 'control: hijo3 recibe el cambio de parada').toBe(true);
    // Los avisos de vuelta (hijo3 al cambio de parada, hijo4 al reto, el padre a hijo4) saldrían a continuación.
    // VENTANA-OBSERVACION: lo que se mide es que NO llega ninguno.
    await page.waitForTimeout(1_500);
    const todos = await recibidos();
    const deLosSeis = Object.entries(todos).flatMap(([frame, tipos]) => tipos.filter((t) => SEIS.includes(t)).map((t) => `${frame}: ${t}`));
    expect(deLosSeis).toEqual([]);
  });
});
