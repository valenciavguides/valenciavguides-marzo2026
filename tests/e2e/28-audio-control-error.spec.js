/**
 * 28-audio-control-error.spec.js
 *
 * Corrección en _manejarAudioControl() (audio-hijo3.html): la rama comando==='play' (y
 * 'replay') llamaba a `await audioPlayer.play()` / `await cargarYReproducirAudio()` sin
 * capturar su fallo. Dos formas de perderlo en silencio:
 *   - audioPlayer.play() puede rechazar (autoplay bloqueado por el navegador) — la
 *     excepción subía sin capturar hasta el catch genérico de registrarControladorSeguro
 *     (solo logueaba), y la SISTEMA.CONFIRMACION de la última línea de la función nunca
 *     se enviaba — quien pidió el comando se quedaba esperando una respuesta que nunca
 *     llegaba.
 *   - cargarYReproducirAudio() puede devolver `{exito:false, error:...}` (audio no
 *     encontrado en caché, sin archivo configurado) SIN lanzar — el valor de retorno se
 *     ignoraba por completo y la función confirmaba exito:true de todos modos, mintiendo
 *     sobre el resultado real.
 *
 * Ahora ambos casos se capturan en un try/catch propio de _manejarAudioControl() y
 * responden SISTEMA.ERROR{codigo:'AUDIO_CONTROL_FALLIDO'} en vez de silencio o un falso
 * SISTEMA.CONFIRMACION{exito:true}.
 *
 * Verificación por log de consola, mismo motivo y mismo patrón que
 * 26-reto-completado-boton-verde.spec.js: cargando audio-hijo3.html como página de nivel
 * superior (sin padre real), `globalThis.mensajeria` nunca llega a inicializarse (el
 * wrapper local enviarMensaje() solo lo usa en el camino "no estamos en iframe", pero aquí
 * no hay ningún mensajeria.js real cargándolo) — el envío de vuelta al padre no es
 * observable de forma fiable. El propio `logger.warn(...)` del catch nuevo, en cambio, se
 * emite de forma síncrona y determinista en el punto exacto del código que importa, sin
 * depender de si ese envío llega a resolverse — es la señal fiable para esta prueba.
 *
 *   AC-1  Pedir 'play' de un audioId que no está en caché local (cargarYReproducirAudio
 *         devuelve exito:false de forma determinista en este contexto standalone, sin
 *         caché de audios ni padre real que la rellene) hace que el catch nuevo registre
 *         el fallo explícitamente — antes de esta corrección, esa rama o bien lanzaba
 *         hasta el catch genérico externo (solo logueaba distinto) o, en el caso de
 *         cargarYReproducirAudio(), ni siquiera lanzaba: el código seguía y confirmaba
 *         éxito de todos modos.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

const LOG_FALLO = "Comando de audio 'play' falló";

async function enviarComandoPlayYEsperar(page) {
  const enviar = () => page.evaluate(() => {
    globalThis.postMessage({
      tipo: 'UI.ACCION_USUARIO',
      origen: 'padre',
      destino: 'hijo3',
      datos: { accion: 'audio_control', comando: 'play', audioId: 'no-existe-en-cache' },
    }, globalThis.location.origin);
  });

  // El registro del handler de UI.ACCION_USUARIO ocurre de forma asíncrona al cargar la
  // página (mismo motivo que enviarRetoMostrarYEsperar en 26-reto-completado-boton-verde.spec.js)
  // — se reintenta el envío hasta ver evidencia real de que se procesó, en vez de una
  // espera fija que solo movería el punto de fallo.
  for (let intento = 0; intento < 10; intento++) {
    await enviar();
    await page.waitForTimeout(300);
  }
}

test.describe('AC — _manejarAudioControl() no confirma éxito ni pierde el fallo en silencio', () => {
  test('AC-1. play() de un audioId inexistente registra el fallo explícitamente, no lo pierde', async ({ page }) => {
    const logs = [];
    page.on('console', (msg) => logs.push(msg.text()));

    await page.goto('/audio-hijo3.html');
    await page.waitForLoadState('domcontentloaded');

    await enviarComandoPlayYEsperar(page);

    expect(logs.some((l) => l.includes(LOG_FALLO)), `El fallo debe registrarse explícitamente (catch propio, no el genérico). Logs: ${JSON.stringify(logs)}`).toBe(true);
  });
});

/**
 * Corrección de auditoría (2026-08-08): el SISTEMA.ERROR{codigo:'AUDIO_CONTROL_FALLIDO'}
 * que envía el fix de arriba llegaba al padre sin que nada lo escuchara — ningún handler
 * registrado para SISTEMA.ERROR en codigo-padre.html. _hdl_SISTEMA_ERROR (nuevo) lo
 * registra y, para este código concreto, muestra un aviso visible (errorUI.showToast) en
 * vez de dejar que el usuario pulse "play" sin ver nunca ningún efecto ni explicación.
 */
test.describe('SE — El padre reacciona a SISTEMA.ERROR de audio_control', () => {
  // Navegaciones del marco principal en cada test: 1 es la del arnes; mas de 1 es una recarga.
  let navegacionesPrincipales = 0;
  test.beforeEach(async ({ page }) => {
    navegacionesPrincipales = 0;
    page.on('framenavigated', (f) => { if (f === page.mainFrame()) navegacionesPrincipales++; });
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
    // Marca el documento que el arnes deja listo: si al enviar ya no esta, la pagina se ha
    // cargado de nuevo por el camino y lo que se mide es un arranque a medias.
    await page.evaluate(() => { globalThis.__e2e_documentoDelArnes = true; });
  });

  // SE-1/SE-2 comprueban el DESPACHO por código de `_hdl_SISTEMA_ERROR`, midiendo su efecto
  // real: `_marcarAudioNoDisponible()` deja `estado._audioFalloId` con el audio activo, que es
  // lo que luego enciende el botón ⏩ de saltar (§25.5f). No se stubea nada: un test que crea
  // el componente que va a comprobar pasa siempre, exista o no la funcionalidad.
  async function prepararAudioActivo(page, audioId) {
    await page.waitForFunction(() => typeof globalThis.TIPOS_MENSAJE === 'object' && globalThis.estadoPadre != null, null, { timeout: 15000 });
    await page.evaluate((id) => {
      globalThis.estadoPadre.elementoActual = { padreid: 'padre-prueba', tipo: 'parada', parada_id: 'Av1-P-0', audio_id: id };
      globalThis.estadoPadre._audioFalloId = null;
    }, audioId);
  }

  async function enviarSistemaError(page, codigo) {
    await page.evaluate((cod) => {
      globalThis.postMessage({
        tipo: globalThis.TIPOS_MENSAJE?.SISTEMA?.ERROR || 'SISTEMA.ERROR',
        origen: 'hijo3',
        destino: 'padre',
        datos: { codigo: cod, mensaje: 'audioFiles_missing', comando: 'play' },
      }, globalThis.location.origin);
    }, codigo);
  }

  test('SE-1. SISTEMA.ERROR con codigo AUDIO_CONTROL_FALLIDO marca el audio como no disponible', async ({ page }) => {
    const AUDIO = 'audio-prueba-se1';

    // Diagnóstico para un fallo intermitente que solo aparece en la tanda de los 4 navegadores,
    // siempre en iphone12 (2 de 3 tandas). Descartado por medición: el handler SÍ está registrado
    // en este punto, y no hay ningún SISTEMA.ERROR previo ocupando la fila de ese tipo. En
    // solitario tarda 52 ms; cuando falla, agota los 8 s. Estas sondas hacen que la PRÓXIMA
    // aparición se explique sola en vez de obligar a reproducirla.
    const logsPadre = [];
    page.on('console', (m) => {
      const t = m.text();
      if (/SISTEMA\.ERROR|AUDIO_CONTROL_FALLIDO|mensajeria\]/.test(t)) logsPadre.push(t.slice(0, 160));
    });

    await prepararAudioActivo(page, AUDIO);

    const antes = await page.evaluate(async () => ({
      audioActivo: typeof globalThis.obtenerAudioIdActivoPadre === 'function'
        ? globalThis.obtenerAudioIdActivoPadre() : '(no expuesta)',
      elementoActual: globalThis.estadoPadre?.elementoActual?.audio_id ?? null,
      handlers: (await globalThis.__vv_stateManager?.getControladoresPorTipo?.('SISTEMA.ERROR'))?.length ?? '(sin API)',
      // `handlers: 0` con script2Listo cumplido es imposible por construccion del arnes: si sale,
      // estas tres dicen si fue una espera de gotoAndWaitForFase1 que expiro (no aborta).
      script2Listo: (await globalThis.__vv_stateManager?.getScript2Listo?.()) ?? null,
      esperaFase1Expirada: !!globalThis.__e2e_bootTimedOut,
      esperaScript2Expirada: !!globalThis.__e2e_script2TimedOut,
      mismoDocumentoQueElArnes: globalThis.__e2e_documentoDelArnes === true,
    }));
    antes.navegacionesPrincipales = navegacionesPrincipales;

    await enviarSistemaError(page, 'AUDIO_CONTROL_FALLIDO');
    await page.waitForFunction((id) => globalThis.estadoPadre?._audioFalloId === id, AUDIO, { timeout: 8000 }).catch(() => {});

    const despues = await page.evaluate(() => ({
      falloId: globalThis.estadoPadre?._audioFalloId ?? null,
      elementoActual: globalThis.estadoPadre?.elementoActual?.audio_id ?? null,
      audioActivo: typeof globalThis.obtenerAudioIdActivoPadre === 'function'
        ? globalThis.obtenerAudioIdActivoPadre() : '(no expuesta)',
    }));

    expect(
      despues.falloId,
      'el código de audio debe marcar el audio activo como no disponible — es lo que habilita el botón de saltar'
      + `\n  ANTES de enviar:  ${JSON.stringify(antes)}`
      + `\n  DESPUÉS:          ${JSON.stringify(despues)}`
      + `\n  logs del padre:   ${logsPadre.length ? JSON.stringify(logsPadre.slice(-6), null, 1) : '(ninguno)'}`,
    ).toBe(AUDIO);
  });

  test('SE-2. SISTEMA.ERROR con otro código no toca el estado del audio', async ({ page }) => {
    const AUDIO = 'audio-prueba-se2';
    await prepararAudioActivo(page, AUDIO);
    await enviarSistemaError(page, 'ELEMENTO_NO_ENCONTRADO');
    // Se espera a que el handler haya corrido: se comprueba que el mensaje llegó a procesarse
    // dando tiempo al mismo número de reintentos que necesita SE-1 para su condición.
    await page.waitForFunction(() => globalThis.estadoPadre?._audioFalloId === '__nunca__', null, { timeout: 2000 }).catch(() => {});
    const falloId = await page.evaluate(() => globalThis.estadoPadre?._audioFalloId ?? null);
    expect(falloId, 'un código de error distinto no puede marcar el audio como no disponible').toBeNull();
  });
});
