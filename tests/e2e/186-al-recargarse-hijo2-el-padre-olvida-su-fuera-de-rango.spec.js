/**
 * 186 — Al recargarse hijo2, el padre olvida lo que hijo2 le había contado del rango
 *
 * POR QUE EXISTE
 *
 * El fuera de rango lo decide hijo2 y se lo cuenta al padre (GPS.RESTRINGIDO con su franja, USUARIO_FUERA_RANGO): el padre
 * apunta `estado.usuarioFueraRango`, enseña la pantalla de la franja y apaga el audio, el botón de retos y «avanzar». Si el
 * supervisor del bus recarga a hijo2, el hijo2 nuevo empieza de cero: no sabe que el usuario estaba fuera y, si ya está
 * dentro, no tiene nada que avisar (GPS.DENTRO_DE_RANGO solo sale tras una salida que él haya visto). Así que el padre lo
 * olvida al recibir al hijo2 recargado (_vv_afterHijoListo), antes de devolverle su elemento, y la lectura siguiente decide
 * (guía §31.4). Contra la aplicación de verdad: el padre, sus hijos, el bus y la caída de hijo2 vista por el supervisor (su
 * documento pasa a about:blank), como en el spec 125.
 *
 *   RH-1  Fuera de rango (a 100 m), hijo2 se cae y se recarga: el padre deja de apuntar el fuera de rango y quita la pantalla
 *         de la franja, y con el usuario ya dentro (a 5 m) sigue así.
 *   RH-2  Control: si el usuario sigue fuera (a 100 m), el hijo2 recargado se lo vuelve a contar al padre con la lectura
 *         siguiente, y su pantalla vuelve.
 *
 * ROJO ANTES QUE VERDE: con el padre sin olvidarlo cae RH-1 (sigue «fuera» con el usuario dentro); RH-2 pasa antes y después.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const PARADA = { id: 'Av1-P-1', lat: 39.47959, lng: -0.37583 };
const R = 6371000; // el radio de la Tierra de calcularDistancia (js/utils.js)
const FRANJAS = ['foto-perdido-overlay', 'foto-lejos-overlay', 'foto-desviado-overlay', 'foto-fuera-rango-overlay'];

/** Un punto a `metros` al norte de la parada: a lo largo de un meridiano, la distancia es exacta. */
const alNorte = (metros) => ({ lat: PARADA.lat + (metros / R) * (180 / Math.PI), lng: PARADA.lng });
const lectura = (page, p) => page.evaluate((x) => globalThis.funcionesMapa.procesarPosicionGPSParaAventura({ coords: { latitude: x.lat, longitude: x.lng, accuracy: 5 } }), p);
const fueraSegunElPadre = (page) => page.evaluate(() => globalThis.estadoPadre?.usuarioFueraRango?.activo === true);
const pantallasDeFranja = (page) => page.evaluate((ids) => ids.filter((id) => document.getElementById(id)?.classList.contains('show')), FRANJAS);
/** Lo que el hijo2 del documento actual ha recibido del padre (lo apunta el oído de `beforeEach`). */
const recibidoPorHijo2 = (page) => page.evaluate(() => document.getElementById('hijo2')?.contentWindow?.__recibido || []);
/** Los avisos de rango que le llegan al padre de hijo2, desde que se apuntan. */
const avisosDeRango = (page) => page.evaluate(() => globalThis.__avisosDeRango);

/** hijo2 deja de contestar (su documento pasa a `about:blank`), el supervisor lo recarga, y el padre le devuelve su elemento. */
async function caerYRecuperarHijo2(page) {
  await page.evaluate(() => { document.getElementById('hijo2').contentWindow.location.replace('about:blank'); });
  // Tres latidos sin respuesta (15 s) y la recarga: hijo2 deja de constar como listo y vuelve a constar.
  await page.waitForFunction(() => {
    globalThis.__e2e_cayo = globalThis.__e2e_cayo || false;
    const listo = globalThis.__vv_stateManager.hijoEstaListo('hijo2');
    if (!listo) globalThis.__e2e_cayo = true;
    return globalThis.__e2e_cayo && listo && document.getElementById('hijo2').contentWindow.location.href.includes('coordenadas-hijo2.html');
  }, null, { timeout: 90_000 });
  // Tras la confirmación, el padre le devuelve su elemento (_vv_afterHijoListo): con él, la restauración ya ha corrido.
  await expect.poll(async () => {
    const m = await recibidoPorHijo2(page);
    const confirmado = m.findIndex((x) => x.tipo === 'SISTEMA.PADRE_CONFIRMA_HIJO_LISTO');
    return confirmado >= 0 && m.slice(confirmado + 1).some((x) => x.tipo === 'NAVEGACION.CAMBIO_PARADA');
  }, { timeout: 30_000, message: 'el hijo2 recargado recibe su elemento' }).toBe(true);
}

test.describe('RH — Al recargarse hijo2, el padre olvida su fuera de rango', () => {
  test.beforeEach(async ({ page, context }) => {
    test.setTimeout(240_000);
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: PARADA.lat, longitude: PARADA.lng });
    await page.addInitScript({ path: MAPLIBRE_STUB });
    // Un oído en hijo2, puesto antes que su propio código en CADA documento que cargue: también en el recargado.
    await page.addInitScript(() => {
      if (!/coordenadas-hijo2\.html/.test(location.pathname)) return;
      window.__recibido = [];
      window.addEventListener('message', (e) => {
        if (e.source !== window.parent || !e.data?.tipo) return;
        window.__recibido.push({ tipo: e.data.tipo });
      });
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
    await page.waitForFunction(() => ['hijo2', 'hijo3', 'hijo4'].every((h) => globalThis.estadoPadre?.hijosInicializados?.has(h)), null, { timeout: 90_000 });
    await page.evaluate(() => globalThis.mensajeria.despacharLocal({ tipo: 'SISTEMA.CAMBIO_MODO', datos: { modo: 'aventura' } }));
    await expect.poll(() => page.evaluate(() => globalThis.estadoPadre.modo?.actual), { timeout: 15_000 }).toBe('aventura');
    expect((await page.evaluate((i) => globalThis.mensajeria.despacharLocal({ tipo: 'NAVEGACION.CAMBIO_PARADA', datos: { idPunto: i } }), PARADA.id))?.exito).toBe(true);
    await page.evaluate(() => {
      globalThis.__avisosDeRango = [];
      globalThis.addEventListener('message', (e) => {
        const m = e.data;
        if (m?.origen === 'hijo2' && (m.tipo === 'NAVEGACION.GPS.RESTRINGIDO' || m.tipo === 'NAVEGACION.USUARIO_FUERA_RANGO' || m.tipo === 'NAVEGACION.GPS.DENTRO_DE_RANGO')) {
          globalThis.__avisosDeRango.push({ tipo: m.tipo, franja: m.datos?.franja ?? null });
        }
      });
    });
    // Fuera de rango: a 100 m, antes de llegar (sin gracia), hijo2 se lo cuenta al padre y sale «desviado».
    await expect.poll(async () => { await lectura(page, alNorte(100)); return fueraSegunElPadre(page); },
      { timeout: 15_000, intervals: [500], message: 'precondición: a 100 m, el padre apunta el fuera de rango' }).toBe(true);
    await expect.poll(() => pantallasDeFranja(page), { timeout: 10_000, message: 'precondición: sale «desviado»' }).toEqual(['foto-desviado-overlay']);
  });

  test('RH-1. hijo2 se recarga: el padre olvida el fuera de rango, y con el usuario dentro sigue así', async ({ page }) => {
    await caerYRecuperarHijo2(page);
    expect(await fueraSegunElPadre(page), 'el hijo2 nuevo empieza de cero: el padre ya no apunta «fuera»').toBe(false);
    expect(await pantallasDeFranja(page), 'y quita la pantalla de la franja').toEqual([]);
    for (let i = 0; i < 4; i++) await lectura(page, alNorte(5));
    // VENTANA-OBSERVACION: comprobar que el padre NO vuelve a «fuera» no admite poll; las cuatro lecturas ya están juzgadas
    await page.waitForTimeout(1_000);
    expect(await fueraSegunElPadre(page), 'con el usuario dentro, el padre sigue sin apuntar «fuera»').toBe(false);
  });

  test('RH-2. Control: si sigue fuera, el hijo2 recargado se lo vuelve a contar', async ({ page }) => {
    await caerYRecuperarHijo2(page);
    const antes = (await avisosDeRango(page)).length;
    await expect.poll(async () => {
      await lectura(page, alNorte(100));
      return (await avisosDeRango(page)).slice(antes).some((m) => m.tipo === 'NAVEGACION.GPS.RESTRINGIDO' && m.franja === 'desviado');
    }, { timeout: 15_000, intervals: [500], message: 'el hijo2 recargado vuelve a contar «desviado»' }).toBe(true);
    await expect.poll(() => fueraSegunElPadre(page), { timeout: 10_000, message: 'y el padre vuelve a apuntar «fuera»' }).toBe(true);
    await expect.poll(() => pantallasDeFranja(page), { timeout: 10_000, message: 'con su pantalla' }).toEqual(['foto-desviado-overlay']);
  });
});
