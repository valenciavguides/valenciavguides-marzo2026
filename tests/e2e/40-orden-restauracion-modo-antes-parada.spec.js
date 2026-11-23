/**
 * 40-orden-restauracion-modo-antes-parada.spec.js
 *
 * ejecutarRestauracionAventura() (reanudar sesión al cerrar y reabrir la PWA) aplica su
 * modo a través de _activarModoRest(), que desde la unificación de caminos delega en el
 * mismo _hdl_SISTEMA_CAMBIO_MODO que cualquier otro cambio de modo, marcando el mensaje
 * con restaurado:true (ver tests/e2e/46-reanudacion-un-solo-camino.spec.js). Lo que este
 * archivo fija es independiente de ese enrutado: el ORDEN de llamadas dentro de
 * ejecutarRestauracionAventura() importa porque _restaurarProgresoRest()
 * dispara el NAVEGACION.CAMBIO_PARADA real del elemento restaurado (_restoreBroadcast()
 * -> despacharLocal -> _hdl_NAVEGACION_CAMBIO_PARADA), y esa función
 * decide varias cosas según estado.modo?.actual === MODOS.AVENTURA: si arranca el
 * recordatorio de audio, si el elemento ya completado queda listo para avanzar y cómo
 * queda «avanzar».
 *
 * estado.modo.actual se aplica en un único punto de la reanudación: dentro de
 * _activarModoRest() (hoy, vía el handler único).
 *
 * _activarModoRest() ahora se llama ANTES que _restaurarProgresoRest() — con el modo
 * ya aplicado cuando se procesa el CAMBIO_PARADA restaurado, en vez de con el modo
 * aún en su valor de arranque (null). Como efecto secundario, el CAMBIO_MODO que
 * _activarModoRest() difunde a los hijos también llega antes que el CAMBIO_PARADA:
 * en hijo2 esto significa que _resetarEstadoParaModo() limpia el estado antes de que
 * lleguen los datos reales de la parada restaurada, en vez de después (lo que
 * borraría esos datos justo después de fijarlos).
 *
 * Verificado aislando la variable exacta que importa (estado.modo.actual en el
 * instante del CAMBIO_PARADA), sin pasar por el arranque en frío completo de la PWA
 * — más preciso y sin la fricción de temporización del arnés de test para ese
 * camino, que solo replicaría lo mismo con mucho más ruido.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const P0 = { id: 'Av1-P-0' };

test.describe('OR — Orden modo/parada en la restauración de sesión', () => {
  test.beforeEach(async ({ page, context }) => {
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: 39.47876, longitude: -0.37626 });
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
    await page.waitForFunction(
      () => typeof globalThis.__cargarDatosAventuraDiferidos === 'function' && globalThis.mensajeria?.tieneControlador?.('NAVEGACION.CAMBIO_PARADA') === true,
      null, { timeout: 15000 }
    ).catch(() => {});
    await page.evaluate(async () => {
      globalThis.aventuraSeleccionada = 'Aventura1';
      globalThis.idiomaSeleccionado = 'es';
      if (typeof globalThis.__cargarDatosAventuraDiferidos === 'function') await globalThis.__cargarDatosAventuraDiferidos();
      globalThis._devModeActivo = true;
      globalThis.estadoPadre.hijosInicializados = new Set(['hijo2', 'hijo3', 'hijo4']);
      // Despachar CAMBIO_PARADA no monta un hijo3 real que pueda confirmar la
      // recepción de AUDIO.REPRODUCIR_REQUEST (_enviarAudioRequestConReintento, §31.7) —
      // sin este stub, esos reintentos se agotarían de verdad (~2.4s) y, al no haber
      // llegado nunca ninguna confirmación real, _marcarAudioNoDisponible() apagaría el
      // recordatorio que este test está verificando, por una falsa alarma ajena a lo que
      // se prueba aquí.
      globalThis.enviarMensajeConConfirmacion = () => Promise.resolve({ exito: true });
    });
  });

  test('OR-1. Con el modo todavía sin aplicar AVENTURA (aquí, en CASA) en el momento del CAMBIO_PARADA, el recordatorio de audio NO arranca solo', async ({ page }) => {
    const modoEnElMomento = await page.evaluate(async ({ p0 }) => {
      globalThis.estadoPadre.modo = { actual: 'casa', anterior: null };
      await globalThis.mensajeria.despacharLocal({ tipo: 'NAVEGACION.CAMBIO_PARADA', datos: { idPunto: p0.id } });
      return globalThis.estadoPadre.modo.actual;
    }, { p0: P0 });
    expect(modoEnElMomento).toBe('casa');

    // Se SOSTIENE `proximidadReal`, no basta con ponerlo una vez: la app lo recalcula sola
    // (`sincronizarEstadoGPSConPadre()`, js/funciones-mapa.js, copia encima el valor de
    // `estadoMapa`, que sin GPS real es `false`). Aquí importa más que en OR-2: este test
    // afirma que el cartel NO aparece, y su razón de ser es que la causa sea el modo CASA. Si
    // la proximidad se pusiera a false por el camino, el test pasaría igual con el bug del
    // orden puesto — verde por el motivo equivocado, que es no valer nada.
    await page.evaluate(() => {
      globalThis.estadoPadre.gps = globalThis.estadoPadre.gps || {};
      globalThis.estadoPadre.gps.proximidadReal = true;
      globalThis.__e2e_sostenProximidad = setInterval(() => {
        if (globalThis.estadoPadre?.gps) globalThis.estadoPadre.gps.proximidadReal = true;
      }, 100);
    });
    await page.waitForTimeout(11000);
    const proximidadAlFinal = await page.evaluate(() => {
      clearInterval(globalThis.__e2e_sostenProximidad);
      return globalThis.estadoPadre?.gps?.proximidadReal;
    });
    expect(proximidadAlFinal, 'la precondición tiene que seguir en pie: si no, el cartel falta por falta de proximidad, no por el modo').toBe(true);
    const cartel = await page.evaluate(() => !!document.getElementById('cartel-recordatorio-audio'));
    expect(cartel, 'con el modo todavía en casa cuando se procesa la parada, el recordatorio no debe arrancar solo').toBe(false);
  });

  test('OR-2. Con el modo ya en AVENTURA antes del CAMBIO_PARADA, el recordatorio de audio SÍ arranca solo — el orden correcto que aplica ejecutarRestauracionAventura() tras el arreglo', async ({ page }) => {
    const trazas = [];
    page.on('console', (m) => {
      const t = m.text();
      if (/recordatorio|RECORDATORIO|proximidadReal|CAMBIO_PARADA|mensajeria\]/i.test(t)) trazas.push(t.slice(0, 170));
    });

    const modoEnElMomento = await page.evaluate(async ({ p0 }) => {
      globalThis.estadoPadre.modo = { actual: 'aventura', anterior: 'casa' };
      // El inicio se reanuda con su llegada en la ficha, como una sesión guardada con ella: el audio de una parada (y del
      // inicio) espera a la llegada (K-185), y sin él no hay play que recordar.
      globalThis.estadoPadre.pendingCompleciones = { ...(globalThis.estadoPadre.pendingCompleciones || {}), 'padre-P0': { llegada: true, audio: false, reto: false, retosTotal: 0, retosCompletadosCount: 0, timestamp: Date.now(), ttlMs: 600000 } };
      await globalThis.mensajeria.despacharLocal({ tipo: 'NAVEGACION.CAMBIO_PARADA', datos: { idPunto: p0.id } });
      return globalThis.estadoPadre.modo.actual;
    }, { p0: P0 });
    expect(modoEnElMomento).toBe('aventura');

    // Mismo motivo que en OR-1: `proximidadReal` lo recalcula la app y hay que sostenerlo.
    // Aquí el síntoma es el contrario — el cartel no llega y el test falla sin que nada esté
    // roto. Medido antes de esto: 3 fallos en 32 ejecuciones, con `proximidad: false` al final.
    await page.evaluate(() => {
      globalThis.estadoPadre.gps = globalThis.estadoPadre.gps || {};
      globalThis.estadoPadre.gps.proximidadReal = true;
      globalThis.__e2e_sostenProximidad = setInterval(() => {
        if (globalThis.estadoPadre?.gps) globalThis.estadoPadre.gps.proximidadReal = true;
      }, 100);
    });
    // Se espera AL CARTEL, no a un tiempo. Antes eran 11 s fijos para un aviso que aparece
    // a los 10: un segundo de margen, que la máquina cargada se come — cayendo solo en
    // tandas completas (EJE 23). El margen amplio de aquí no oculta nada: si el cartel no
    // llegara, el test sigue fallando, solo que sin depender de cuán rápida sea la máquina.
    const cartel = await page.waitForFunction(
      () => !!document.getElementById('cartel-recordatorio-audio'),
      null, { timeout: 30000 }
    ).then(() => true).catch(() => false);
    await page.evaluate(() => { clearInterval(globalThis.__e2e_sostenProximidad); });

    const estadoFinal = await page.evaluate(() => ({
      modo: globalThis.estadoPadre?.modo?.actual,
      parada: globalThis._idDelElementoActual?.() ?? null,
      elemento: globalThis.estadoPadre?.elementoActual?.parada_id ?? null,
      proximidad: globalThis.estadoPadre?.gps?.proximidadReal,
      hayTimer: typeof globalThis._detenerRecordatorioAudio === 'function',
    }));
    expect(
      cartel,
      'con el modo ya en aventura cuando se procesa la parada, el recordatorio debe arrancar solo'
      + `\n  estado al final: ${JSON.stringify(estadoFinal)}`
      + `\n  trazas (${trazas.length}): ${JSON.stringify(trazas.slice(-10), null, 1)}`,
    ).toBe(true);
  });
});
