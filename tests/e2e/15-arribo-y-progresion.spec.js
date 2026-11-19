/**
 * 15-arribo-y-progresion.spec.js
 *
 * Prueba de humo end-to-end para el pipeline llegada→pending→progresión descrito en
 * docs/GUIA-COMPLETA.md: NAVEGACION.LLEGADA_DETECTADA (de hijo2 o de funciones-mapa.js,
 * confirmada por 2 lecturas GPS seguidas dentro de radio — ver 13-gps-tramo-fix.spec.js)
 * marca `pending.llegada = true` en el padre; AUDIO.FIN_REPRODUCCION marca `pending.audio
 * = true`. Con ambos resueltos, intentarCompletarElemento() llama a
 * marcarParadaCompletada(), que deja el elemento listo para avanzar y espera la confirmación explícita
 * del usuario — parada y tramo por igual (§4.7d de la guía, Caso D). Solo al recibir
 * NAVEGACION.GPS.ACTIVAR (el mensaje real que hijo2 envía al pulsar btn-avanzar) se llama
 * progresarSiguienteElemento(), que limpia el pending del elemento anterior ANTES de
 * reenviar CAMBIO_PARADA a los hijos (audio incluido). Todo el pipeline se ejercita aquí
 * vía los mensajes reales que envían hijo2/hijo3 en producción, no llamando a funciones
 * internas directamente.
 *
 *   AP-1  NAVEGACION.LLEGADA_DETECTADA sintético marca pending.llegada=true para el
 *         elemento activo (estado.elementoActual).
 *   AP-2  Con llegada (AP-1) y AUDIO.FIN_REPRODUCCION del audio del tramo, el tramo se
 *         marca completado y queda listo para avanzar — pero NO avanza indiceProgreso por sí
 *         solo, ni cambia estado.elementoActual: espera la pulsación del usuario.
 *   AP-3  Al recibir NAVEGACION.GPS.ACTIVAR (btn-avanzar pulsado), progresarSiguienteElemento()
 *         avanza indiceProgreso y estado.elementoActual ya apunta al siguiente — no hay solape
 *         con el pending del elemento anterior, que sigue limpio desde AP-2.
 *   AP-4  manejarCambiarParada() (funciones-mapa.js) encuentra el nuevo elemento en
 *         AVENTURA_PARADAS por el número de punto (idPunto) — antes fallaba siempre en la
 *         progresión y dejaba el marcador/diana del elemento anterior sin actualizar en
 *         el mapa.
 *   AP-5  Tras completar el tramo, se pide a hijo3 exactamente el audio del siguiente
 *         elemento (la parada contigua) — una sola solicitud, sin repetir el audio del
 *         tramo recién completado ni adelantarse al elemento posterior.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

// Av1-TR-1: mismo tramo real usado en 13-gps-tramo-fix.spec.js.
const TRAMO_ID = 'Av1-TR-1';
const TRAMO_PADREID = 'padre-TR1';
const TRAMO_AUDIO_ID = 'audio-Av1-TR-1-es';

async function prepararEscenario(page) {
  await page.waitForFunction(
    () => typeof globalThis.funcionesMapa?.limpiarPorEstado === 'function'
      && typeof globalThis.__cargarDatosAventuraDiferidos === 'function'
      && typeof globalThis.estadoPadre === 'object'
      && globalThis.estadoPadre !== null
      && typeof globalThis.DATOS_PADRE === 'object',
    null,
    { timeout: 15_000 }
  ).catch(() => {});

  return page.evaluate(async ({ tramoId, tramoPadreid }) => {
    globalThis.aventuraSeleccionada = 'Aventura1';
    globalThis.idiomaSeleccionado = 'es';
    if (typeof globalThis.__cargarDatosAventuraDiferidos === 'function') {
      await globalThis.__cargarDatosAventuraDiferidos();
    }

    const fm = globalThis.funcionesMapa;
    if (typeof fm?.limpiarPorEstado === 'function') {
      fm.limpiarPorEstado({ modo: 'aventura', resetCompleto: true });
    }

    // estado.elementoActual (padre) es una copia de estado independiente de
    // estadoMapa.paradaActual (funciones-mapa.js) — hay que fijarla aparte para que
    // el guard de _hdl_NAVEGACION_LLEGADA_DETECTADA la reconozca.
    const elementos = globalThis.DATOS_PADRE?.[globalThis.aventuraSeleccionada]?.[globalThis.idiomaSeleccionado]?.elementosIDpadre;
    const tramo = elementos?.find(e => e.tramo_id === tramoId || e.padreid === tramoPadreid);
    if (tramo) {
      // estado.modo.actual (padre) es, otra vez, una copia de estado independiente de
      // estadoMapa.modo (funciones-mapa.js) — marcarParadaCompletada() solo progresa
      // automáticamente un tramo en modo AVENTURA, así que hay que fijarlo aparte.
      if (!globalThis.estadoPadre.modo) globalThis.estadoPadre.modo = {};
      globalThis.estadoPadre.modo.actual = 'aventura';
      globalThis.estadoPadre.elementoActual = tramo;
      globalThis.estadoPadre.pendingCompleciones = {};
      globalThis.estadoPadre.paradasCompletadas = new Map();
      globalThis.estadoPadre.indiceProgreso = elementos.indexOf(tramo);
      globalThis.estadoPadre.audioActual = { id: tramo.audio_id, estado: 'reproduciendo' };
    }

    return {
      tieneEstado: !!globalThis.estadoPadre,
      tramoEncontrado: !!tramo,
      indiceProgreso: globalThis.estadoPadre?.indiceProgreso,
      totalElementos: elementos?.length || 0,
    };
  }, { tramoId: TRAMO_ID, tramoPadreid: TRAMO_PADREID });
}

async function enviarMensajeSintetico(page, tipo, datos) {
  await page.evaluate(({ tipo, datos }) => {
    globalThis.postMessage({ tipo, origen: 'hijo2', destino: 'padre', datos }, globalThis.location.origin);
  }, { tipo, datos });
}

test.describe('AP — Llegada confirmada → pending → progresión (CAMBIO_PARADA)', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
  });

  test('AP-1. NAVEGACION.LLEGADA_DETECTADA sintético marca pending.llegada=true', async ({ page }) => {
    const prep = await prepararEscenario(page);
    expect(!prep.tieneEstado || !prep.tramoEncontrado, `Precondición no disponible: ${JSON.stringify(prep)}`).toBe(false);

    await enviarMensajeSintetico(page, 'NAVEGACION.LLEGADA_DETECTADA', {
      idPunto: TRAMO_ID, tipoParada: 'tramo', distancia: 3, timestamp: Date.now(),
    });
    await page.waitForTimeout(400);

    const pendingLlegada = await page.evaluate(({ tramoPadreid }) => {
      return globalThis.estadoPadre?.pendingCompleciones?.[tramoPadreid]?.llegada;
    }, { tramoPadreid: TRAMO_PADREID });

    expect(pendingLlegada, 'pending.llegada debe ser true tras el mensaje sintético de llegada').toBe(true);
  });

  test('AP-2. Llegada + fin de audio completan el tramo: queda listo para avanzar, no progresa solo', async ({ page }) => {
    const logs = [];
    page.on('console', msg => logs.push(msg.text()));

    const prep = await prepararEscenario(page);
    expect(!prep.tieneEstado || !prep.tramoEncontrado, `Precondición no disponible: ${JSON.stringify(prep)}`).toBe(false);

    // 1) Llegada confirmada (mismo mensaje real que envía hijo2 o funciones-mapa.js).
    await enviarMensajeSintetico(page, 'NAVEGACION.LLEGADA_DETECTADA', {
      idPunto: TRAMO_ID, tipoParada: 'tramo', distancia: 3, timestamp: Date.now(),
    });
    await page.waitForTimeout(300);

    const antesDeAudio = await page.evaluate(({ tramoPadreid }) => ({
      indiceProgreso: globalThis.estadoPadre.indiceProgreso,
      pendingLlegada: globalThis.estadoPadre?.pendingCompleciones?.[tramoPadreid]?.llegada,
    }), { tramoPadreid: TRAMO_PADREID });
    expect(antesDeAudio.pendingLlegada, 'Precondición: llegada debe estar confirmada antes de enviar el audio').toBe(true);

    // 2) Fin de audio (mismo mensaje real que envía hijo3) — con llegada ya true, esto
    // completa el tramo. Desde la unificación de la progresión (§4.7d), un tramo
    // completado se comporta exactamente igual que una parada: queda listo para avanzar y
    // espera la confirmación explícita del usuario, nunca avanza por sí solo.
    await enviarMensajeSintetico(page, 'AUDIO.FIN_REPRODUCCION', {
      audioId: TRAMO_AUDIO_ID, duracion: 42, timestamp: Date.now(),
    });
    await page.waitForTimeout(500);

    const despues = await page.evaluate(({ tramoPadreid }) => ({
      indiceProgreso: globalThis.estadoPadre.indiceProgreso,
      paradaListaParaAvanzar: globalThis.estadoPadre.paradaListaParaAvanzar,
      pendingAnteriorLimpio: !globalThis.estadoPadre.pendingCompleciones?.[tramoPadreid],
      completada: [...(globalThis.estadoPadre.paradasCompletadas?.keys() || [])],
      elementoActual: globalThis.estadoPadre.elementoActual?.padreid || null,
    }), { tramoPadreid: TRAMO_PADREID });

    expect(despues.indiceProgreso, 'indiceProgreso NO debe avanzar solo — el tramo completado espera btn-avanzar').toBe(antesDeAudio.indiceProgreso);
    expect(despues.elementoActual, 'estado.elementoActual debe seguir siendo el tramo recién completado, no el siguiente').toBe(TRAMO_PADREID);
    expect(despues.paradaListaParaAvanzar, 'paradaListaParaAvanzar debe quedar en true, habilitando btn-avanzar').toBe(true);
    expect(despues.pendingAnteriorLimpio, 'El pending del tramo completado debe quedar limpio aunque todavía no haya progresado (se borra al completar, no al progresar)').toBe(true);
    expect(despues.completada, `El tramo debe quedar registrado como completado: ${JSON.stringify(despues.completada)}`).toContain(TRAMO_ID);

    const huboListo = logs.some(l => l.includes('Tramo completado en aventura') && l.includes('listo para avanzar'));
    expect(huboListo, `Debe registrarse el log del tramo listo para avanzar. Logs: ${JSON.stringify(logs.filter(l => /btnAvanzar|Tramo completado/i.test(l)))}`).toBe(true);
  });

  test('AP-3/AP-4/AP-5. Al pulsar btn-avanzar, progresarSiguienteElemento() avanza, limpia el pending y pide el audio correcto', async ({ page }) => {
    const logs = [];
    page.on('console', msg => logs.push(msg.text()));

    const prep = await prepararEscenario(page);
    expect(!prep.tieneEstado || !prep.tramoEncontrado, `Precondición no disponible: ${JSON.stringify(prep)}`).toBe(false);

    // Mismo camino que AP-2 (llegada + fin de audio) para dejar el tramo completado y
    // esperando confirmación, sin repetir aquí sus aserciones.
    await enviarMensajeSintetico(page, 'NAVEGACION.LLEGADA_DETECTADA', {
      idPunto: TRAMO_ID, tipoParada: 'tramo', distancia: 3, timestamp: Date.now(),
    });
    await page.waitForTimeout(300);
    await enviarMensajeSintetico(page, 'AUDIO.FIN_REPRODUCCION', {
      audioId: TRAMO_AUDIO_ID, duracion: 42, timestamp: Date.now(),
    });
    await page.waitForTimeout(500);

    const antesDePulsar = await page.evaluate(() => ({
      indiceProgreso: globalThis.estadoPadre.indiceProgreso,
      paradaListaParaAvanzar: globalThis.estadoPadre.paradaListaParaAvanzar,
    }));
    expect(!antesDePulsar.paradaListaParaAvanzar, `Precondición no disponible: el tramo no quedó listo para avanzar: ${JSON.stringify(antesDePulsar)}`).toBe(false);

    // Pulsar btn-avanzar: mismo mensaje real que hijo2 envía al pulsar el botón.
    await enviarMensajeSintetico(page, 'NAVEGACION.GPS.ACTIVAR', {});
    await page.waitForTimeout(500);

    const despues = await page.evaluate(({ tramoPadreid }) => ({
      indiceProgreso: globalThis.estadoPadre.indiceProgreso,
      pendingAnteriorLimpio: !globalThis.estadoPadre.pendingCompleciones?.[tramoPadreid],
      nuevoElementoActual: globalThis.estadoPadre.elementoActual?.padreid || null,
    }), { tramoPadreid: TRAMO_PADREID });

    expect(despues.indiceProgreso, `indiceProgreso debe avanzar tras pulsar btn-avanzar (era ${antesDePulsar.indiceProgreso}, quedó ${despues.indiceProgreso})`).toBeGreaterThan(antesDePulsar.indiceProgreso);
    expect(despues.pendingAnteriorLimpio, 'El pending del tramo completado debe seguir limpio tras progresar').toBe(true);
    expect(despues.nuevoElementoActual, 'estado.elementoActual debe apuntar ya al siguiente elemento, no seguir en el tramo completado').not.toBe(TRAMO_PADREID);

    // AP-4: manejarCambiarParada() (funciones-mapa.js) debe encontrar el nuevo elemento en
    // AVENTURA_PARADAS y dibujar su marcador/polyline — antes fallaba siempre en este punto
    // porque priorizaba padreId ("padre-XXX") sobre paradaId ("AvN-XX-N") para buscar en un
    // array que solo tiene .id en formato paradaId, dejando el mapa con el marcador del
    // elemento anterior sin actualizar (dos "dianas" visibles a la vez).
    const errorMapaNoEncontrada = logs.find(l => l.includes('no encontrada en datos base'));
    expect(errorMapaNoEncontrada, `manejarCambiarParada no debe fallar al buscar el nuevo elemento en AVENTURA_PARADAS: ${errorMapaNoEncontrada}`).toBeFalsy();
    const huboDibujado = logs.some(l => l.includes('Completando cambio de parada'));
    expect(huboDibujado, 'El mapa debe procesar el cambio de parada del nuevo elemento activo').toBe(true);

    // AP-5: el padre no debe "mezclar" el tramo recien completado con el siguiente
    // elemento (Av1-P-1, la parada contigua) — se pide exactamente el audio de Av1-P-1,
    // nunca se repite el de Av1-TR-1 ni se adelanta al de Av1-TR-2 (el tramo siguiente a P-1).
    const solicitudesAudio = logs.filter(l => l.includes('Solicitando reproducción de audio a hijo3'));
    expect(solicitudesAudio.length, `Debe haber exactamente 1 solicitud de audio tras esta unica progresion: ${JSON.stringify(solicitudesAudio)}`).toBe(1);
    expect(solicitudesAudio[0], `La solicitud de audio debe ser la de Av1-P-1 (audio-Av1-P-1-es), no repetir Av1-TR-1 ni adelantarse a otro elemento: ${solicitudesAudio[0]}`).toContain('audio-Av1-P-1-es');
  });
});
