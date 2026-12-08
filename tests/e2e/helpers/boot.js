/**
 * boot.js — Helpers compartidos para los tests E2E de Valencia VGuides
 *
 * Uso estándar en cada spec:
 *
 *   const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');
 *   const path = require('path');
 *
 *   test.beforeEach(async ({ page }) => {
 *     await page.addInitScript({ path: path.join(__dirname, 'helpers/maplibre-stub.js') });
 *     await injectInitSpy(page);
 *     await stubCDNResources(page);
 *     await gotoAndWaitForFase1(page);
 *   });
 */

'use strict';

/** Tiempo máximo para que FASE 1 complete (mensajeriaReady + __MENSAJERIA_INICIADA) */
const BOOT_TIMEOUT = 45_000;

/**
 * Inyecta un spy que registra el orden de inicialización.
 * DEBE llamarse ANTES de page.goto() para capturar eventos desde el inicio.
 *
 * Expone en window:
 *   __e2e_initOrder   — array de snapshots ordenados por evento
 *   __e2e_snapshots   — mismo array, alias semántico
 */
async function injectInitSpy(page) {
  await page.addInitScript(() => {
    globalThis.__e2e_initOrder = [];

    // Capturar el momento exacto en que mensajeriaReady se dispara
    // y el estado de las variables críticas en ese instante
    globalThis.addEventListener('mensajeriaReady', function () {
      globalThis.__e2e_initOrder.push({
        event: 'mensajeriaReady',
        ts: performance.now(),
        // ¿Estaba state-manager listo ANTES de que mensajeriaReady se disparara?
        hasStateManager: typeof globalThis.__vv_stateManager === 'object' && globalThis.__vv_stateManager !== null,
        // ¿Estaba globalThis.mensajeria disponible en ese momento?
        hasMensajeria: typeof globalThis.mensajeria === 'object' && globalThis.mensajeria !== null,
        // ¿Se había marcado como iniciada?
        mensajeriaIniciada: globalThis.__MENSAJERIA_INICIADA === true,
      });
    }, { once: true });
  });
}

/**
 * Sustituye el motor de mapas del padre, vendorizado en local (js/vendor/maplibre-gl-csp.js y su CSS), por un fichero
 * vacío, para que los tests no dependan de un contexto WebGL real: el MapLibre de mentira (maplibre-stub.js) se inyecta
 * con addInitScript, y si el script real llegara a ejecutarse, sobrescribiría globalThis.maplibregl y anularía el stub.
 * Solo en el documento de arriba, el padre: los marcos (el mapa completo y el vídeo de introducción) reciben el de verdad,
 * que pinta el fondo de su Leaflet (js/estilos-mapa.js), y el de mentira no se pone en ellos. Leaflet (js/vendor/leaflet.js)
 * no se sustituye: los dos corren con el de verdad.
 * Quien quiere el de mentira (helpers/leaflet-stub.js) lo pone con addInitScript: la petición de un frame que ya
 * controla el service worker no la ve page.route.
 *
 * DEBE llamarse ANTES de page.goto().
 */
async function stubCDNResources(page) {
  // js/vendor/maplibre-gl-csp.js — vendorizado localmente (no CDN). Sin esta
  // intercepción se ejecutaría de verdad y sobrescribiría globalThis.maplibregl
  // ya definido por maplibre-stub.js; nunca se solicita el worker porque el
  // stub no llega a crear un Map real que lo necesite.
  const deUnMarco = (route) => {
    try {
      return route.request().frame() !== page.mainFrame();
    } catch {
      return false;
    }
  };
  await page.route('**/js/vendor/maplibre-gl-csp.js', async route => {
    if (deUnMarco(route)) return route.continue();
    await route.fulfill({ contentType: 'text/javascript', body: '/* stubbed by E2E */' });
  });
  await page.route('**/js/vendor/maplibre-gl.css', async route => {
    if (deUnMarco(route)) return route.continue();
    await route.fulfill({ contentType: 'text/css', body: '/* stubbed by E2E */' });
  });
}

/**
 * Navega a /codigo-padre.html y espera hasta que FASE 1 haya completado.
 *
 * Indicador: globalThis.__MENSAJERIA_INICIADA === true
 * Este flag se pone a true justo después de:
 *   1. mensajeria.inicializarMensajeria() completado
 *   2. mensajeriaReady event disparado
 *
 * @param {import('@playwright/test').Page} page
 */
async function gotoAndWaitForFase1(page) {
  // Los tests corren con el CSP de produccion TAL CUAL, salvo la directiva
  // upgrade-insecure-requests que js/server.js retira al servir por HTTP (ver §22).
  // Antes se borraba aqui la meta CSP entera, con esta justificacion: "'unsafe-inline'
  // no cubre <script type=module> inline, asi que WebKit bloquea los modulos del padre".
  // Es FALSA — medido: con el CSP intacto menos esa directiva, WebKit completa FASE 1
  // con 0 violaciones y 0 errores. Lo que rompia WebKit era upgrade-insecure-requests,
  // y borrar la meta entera se lo llevaba de paso. Manteniendo el CSP real, una
  // violacion de CSP si la detectan los tests; con el borrado no la detectaba nadie.

  // Suprimir errores de consola que no son relevantes para los tests
  // (p. ej. warnings de serviceworker, stub de MapLibre, etc.)
  page.on('console', msg => {
    if (msg.type() === 'error') {
      // Solo loguear errores reales, no los esperables del stub
      const text = msg.text();
      if (!text.includes('maplibre') && !text.includes('stub') && !text.includes('Service Worker')) {
        // No lanzamos excepción — dejamos que los tests fallen por sus propias aserciones
        // console.error('[PAGE ERROR]', text);
      }
    }
  });

  await page.goto('/codigo-padre.html', { waitUntil: 'domcontentloaded' });

  // Esperar a que FASE 1 complete.
  // En WebKit/iOS algunos arranques pueden tardar más de lo esperado;
  // si expira, no abortamos el beforeEach y dejamos que las aserciones del test
  // reporten el estado real de disponibilidad de la API.
  try {
    await page.waitForFunction(
      () => {
        const listo = globalThis.__MENSAJERIA_INICIADA === true || (
          typeof globalThis.mensajeria === 'object' &&
          globalThis.mensajeria !== null &&
          typeof globalThis.mensajeria.registrarControlador === 'function' &&
          typeof globalThis.enviarMensaje === 'function' &&
          typeof globalThis.TIPOS_MENSAJE === 'object' &&
          globalThis.TIPOS_MENSAJE !== null
        );
        if (!listo) return false;
        // Snapshot tomado en el mismo tick del navegador en que se detecta FASE 1
        // completa — un page.evaluate() posterior y separado (como hacían las
        // aserciones "1c." de 04-iframe-dom.spec.js) deja una ventana real en la
        // que FASE 2 (carga de datos de aventura, arranca justo después de FASE 1
        // en la misma secuencia de arranque) puede colarse antes de que el test
        // llegue a leer el valor — más visible en motores más lentos (WebKit).
        if (!globalThis.__e2e_datosAventuraSnapshot) {
          globalThis.__e2e_datosAventuraSnapshot = {
            datos: globalThis.__vv_DATOS_AVENTURAS ?? null,
            audios: globalThis.__vv_AUDIOS_AVENTURAS ?? null,
          };
        }
        return true;
      },
      null,
      { timeout: BOOT_TIMEOUT }
    );
  } catch (_bootError) {
    await page.evaluate(() => {
      globalThis.__e2e_bootTimedOut = true;
    });
  }

  // Y esperar a que el padre haya registrado los controladores con los que arranca.
  //
  // FASE 1 solo garantiza la mensajería, que monta Script 1. Los handlers del padre —audio,
  // paradas, retos, SISTEMA.ERROR— los registran Script 1 y Script 2 DESPUÉS, y
  // `marcarScript2Listo()` se llama cuando han terminado los de los dos (codigo-padre.html,
  // "MARCAR SCRIPT 2 LISTO"), así que es la señal fiable. Los tres de heartbeat de Script 4
  // quedan fuera: ver el spec 89.
  //
  // Sin esta espera, un test que actúe nada más volver de aquí puede mandarle un mensaje al
  // padre cuando todavía no hay nadie escuchando: el bus avisa y lo descarta, y el test falla
  // sin motivo aparente. La ventana es de milisegundos en una máquina ociosa y se abre cuando
  // va cargada — por eso salía solo en tandas completas, en el navegador más lento y cambiando
  // de spec entre tanda y tanda. Medido con el diagnóstico de 28/SE-1: `handlers: 0` en el
  // instante del envío.
  //
  // No aborta si expira: se deja que la aserción del propio test reporte lo que encuentre, con
  // su mensaje, igual que la espera de FASE 1 de arriba.
  //
  // Sondeo con page.evaluate, NO waitForFunction: getScript2Listo() es async, y waitForFunction no
  // espera la promesa de su predicado — una Promise es truthy y la espera se da por cumplida al
  // instante. MEDIDO: con un predicado async que devuelve false, waitForFunction resuelve en
  // 16-43 ms en los cuatro navegadores. Asi esta espera no esperaba nunca, y 28/SE-1 lo delataba
  // con `script2Listo: false` en el mismo documento y sin ninguna espera expirada.
  const hasta = Date.now() + BOOT_TIMEOUT;
  for (;;) {
    const listo = await page.evaluate(async () => (await globalThis.__vv_stateManager?.getScript2Listo?.()) === true);
    if (listo) break;
    if (Date.now() > hasta) {
      await page.evaluate(() => { globalThis.__e2e_script2TimedOut = true; });
      break;
    }
    await page.waitForTimeout(50); // VENTANA-OBSERVACION: sondeo de script2Listo, acotado por BOOT_TIMEOUT
  }

  // Y esperar a que el padre termine de arrancar del todo (`globalThis.sistemaInicializado === true`, que el padre pone
  // al acabar su FASE 3: la pantalla de selección cargada). Son unas décimas de segundo más.
  //
  // Sin esta espera, un test corto acaba —y Playwright cierra su página— con el padre a medio arrancar y con cargas en
  // curso. En WebKit (el proyecto iphone12) los procesos de una página cerrada tardan unos diez segundos en retirarse, y
  // los de una página cerrada en ese punto gastan mientras tanto cerca de medio núcleo cada uno. Con tests de medio
  // segundo se juntan más de quince: la CPU sube del 28 % al 75-86 % en doce segundos y la temperatura del equipo, de
  // 57 a 85 °C en trece (medido; a 98 °C el sistema hiberna). Los de una página cerrada con el arranque terminado no
  // gastan nada (medido en la misma pasada: 0,0 núcleos frente a 2,0 con cinco páginas).
  //
  // No aborta si expira, igual que las dos esperas de arriba: marca `__e2e_arranqueTimedOut` y deja que informe el test.
  let arrancado = false;
  try {
    await page.waitForFunction(() => globalThis.sistemaInicializado === true, null, { timeout: BOOT_TIMEOUT });
    arrancado = true;
  } catch (_arranqueError) {
    await page.evaluate(() => { globalThis.__e2e_arranqueTimedOut = true; }).catch(() => {});
  }

  // Y esperar a la última comprobación del arranque: la de una aventura guardada. 300 ms después de
  // `sistemaInicializado`, `_finalizarInicializacion` retira la pantalla de carga y, en la misma tarea,
  // `_comprobarReanudacionAventura` lee `vv_aventura_iniciada`. Un test que arrancara una aventura antes dejaría esa marca
  // escrita y se encontraría el diálogo de reanudación, que a los 30 s continúa solo (docs/estudio-caminos.md, K-102).
  // La señal: el diálogo de reanudación o el modal de tiempo agotado en pantalla (había algo y ya se decidió qué enseñar), o
  // el body sin `loading` y ninguna sesión guardada completa, con aventura e idioma (no había nada que enseñar; es la misma
  // condición con la que decide `_comprobarReanudacionAventura` del padre: si cambia allí, cambia aquí). Solo `loading` no basta por dos lados: el diálogo la vuelve a poner para tapar la interfaz, y entre retirarla y
  // enseñar el diálogo el padre importa `js/indice-aventuras.js` si aún no lo tiene (medido: el diálogo llega 7-9 ms después
  // en chromium y 20-45 ms en firefox, donde AR-2 volvía en ese hueco). Lo vigilan AR-1 y AR-2 del spec 126.
  //
  // No aborta si expira, igual que las tres esperas de arriba: marca `__e2e_reanudacionTimedOut` y deja que informe el test.
  // Si el arranque no terminó, esta comprobación no llega a hacerse y no hay nada que esperar: un spec que deja el padre sin
  // arrancar adrede (RC-5 del spec 80) perdería 45 s más y, con ellos, la ventana del supervisor que mide.
  if (!arrancado) return;
  try {
    await page.waitForFunction(() => {
      if (document.getElementById('dialogo-reanudacion-overlay') || document.getElementById('modal-tiempo-agotado')) return true;
      if (document.body.classList.contains('loading')) return false;
      try {
        const guardada = JSON.parse(localStorage.getItem('vv_aventura_iniciada') || 'null');
        return !(guardada?.aventura && guardada?.idioma);
      } catch (_) { return true; }
    }, null, { timeout: BOOT_TIMEOUT });
  } catch (_reanudacionError) {
    await page.evaluate(() => { globalThis.__e2e_reanudacionTimedOut = true; }).catch(() => {});
  }
}

/**
 * Obtiene el snapshot del evento mensajeriaReady registrado por el spy.
 * Lanza AssertionError si el spy no capturó el evento.
 *
 * @param {import('@playwright/test').Page} page
 * @returns {Promise<Object>}
 */
async function getMensajeriaReadySnapshot(page) {
  const order = await page.evaluate(() => globalThis.__e2e_initOrder);
  const snapshot = (order || []).find(e => e.event === 'mensajeriaReady');
  if (!snapshot) {
    throw new Error(
      'El spy no capturó el evento mensajeriaReady. ' +
      '¿Se llamó injectInitSpy() antes de page.goto()?'
    );
  }
  return snapshot;
}

const MARCO_VACIO = '/tests/e2e/helpers/marco-vacio.html';

/**
 * Abre un hijo dentro de `marco-vacio.html`, que le hace de padre sin mandarle nada.
 *
 * Un hijo cargado como pagina de primer nivel NO puede enviar: su bus se queda sin padre y
 * corta el envio en voz alta. Los tests que lo hacian asi tenian que inventarse un
 * `globalThis.mensajeria`, y entonces comprobaban su propio muñeco en vez de la aplicacion.
 * Dentro del marco el camino es el de verdad, y lo que el hijo manda queda en
 * `globalThis.__recibidos` del marco.
 *
 * Espera al `SISTEMA.HIJO_PREPARADO` del propio hijo: el `load` del iframe no significa
 * "listo para recibir", porque su modulo tiene awaits de nivel superior.
 *
 * @param {import('@playwright/test').Page} page
 * @param {string} fichero  p.ej. 'retos-hijo4.html'
 * @param {{esperarPreparado?: boolean, confirmar?: boolean, esperarCarga?: boolean}} [opciones]  `esperarPreparado: false` para los
 *        nietos (puzzle, vídeo), que no hacen el saludo de los hijos: no mandan `HIJO_PREPARADO` ni lo tienen
 *        que mandar, porque no participan del arranque de la aplicación. `confirmar: true` le contesta el
 *        apretón de manos como el padre (`PADRE_CONFIRMA_HIJO_LISTO`) y espera a que enseñe su interfaz: sin
 *        confirmación un hijo sigue oculto, como en la aplicación (§26.13, spec 180). `esperarCarga: false` no espera
 *        el `load` del marco, solo a que su documento sea el del fichero: para un marco que retiene a propósito algo que
 *        pidió al arrancar (spec 253, TS-2c), porque WebKit no da el `load` hasta que llega.
 */
async function abrirHijoEnMarco(page, fichero, { esperarPreparado = true, confirmar = false, esperarCarga = true } = {}) {
  await page.goto(MARCO_VACIO);
  await page.evaluate(({ src, esperarCarga }) => new Promise((resolve) => {
    const el = document.createElement('iframe');
    el.id = 'marco-hijo';
    // Con el tamaño por defecto de un iframe (300x150) la maquetacion de las paginas que
    // miden en `em` se desborda y un elemento acaba tapando a otro: el clic se queda sin
    // llegar y parece un fallo del codigo. En la aplicacion el hijo ocupa su area entera.
    el.style.cssText = 'width:100vw;height:100vh;border:0;display:block;';
    // Ruta ABSOLUTA: el marco vive en /tests/e2e/helpers/, y una relativa cargaria un 404
    // —cuyo body tambien existe— culpando al codigo de un fallo del arnes.
    el.src = `/${src}`;
    if (esperarCarga) el.addEventListener('load', () => resolve(), { once: true });
    document.body.appendChild(el);
    if (!esperarCarga) resolve();
  }), { src: fichero, esperarCarga });

  if (!esperarCarga) {
    const hastaQueNavegue = Date.now() + BOOT_TIMEOUT;
    while (!page.frames().some((f) => f.url().includes(fichero))) {
      if (Date.now() > hastaQueNavegue) throw new Error(`El marco no llegó a ${fichero} en ${BOOT_TIMEOUT} ms`);
      await page.waitForTimeout(50); // VENTANA-OBSERVACION: sondeo de la navegación del marco, acotado arriba
    }
  }

  const url = await page.evaluate(() =>
    document.getElementById('marco-hijo')?.contentDocument?.location?.href || '');
  if (!url.includes(fichero)) {
    throw new Error(`El marco tenia que cargar ${fichero} y cargo ${url || '(nada)'}`);
  }

  const marco = page.frames().find((f) => f.url().includes(fichero));
  if (!marco) throw new Error(`No encuentro el frame de ${fichero}`);

  if (!esperarPreparado) return marco;

  // `load` no significa "listo para recibir": el modulo del hijo tiene awaits de nivel
  // superior y sus handlers se registran despues. La señal buena es la del propio protocolo.
  const hasta = Date.now() + BOOT_TIMEOUT;
  for (;;) {
    const listo = await page.evaluate(() =>
      (globalThis.__recibidos || []).some((m) => m.tipo === 'SISTEMA.HIJO_PREPARADO'));
    if (listo) break;
    if (Date.now() > hasta) throw new Error(`${fichero} no mando HIJO_PREPARADO en ${BOOT_TIMEOUT} ms`);
    await page.waitForTimeout(100); // VENTANA-OBSERVACION: sondeo del aviso del hijo, acotado arriba
  }

  if (!confirmar) return marco;

  // Como el padre real, que contesta el apreton de manos: con la confirmacion el hijo enseña su interfaz. Se le
  // confirma con el id con el que se ha presentado en su HIJO_PREPARADO.
  const id = await page.evaluate(() =>
    (globalThis.__recibidos || []).find((m) => m.tipo === 'SISTEMA.HIJO_PREPARADO')?.origen || null);
  if (!id) throw new Error(`${fichero} mando HIJO_PREPARADO sin origen`);
  await enviarAlHijo(page, { tipo: 'SISTEMA.PADRE_CONFIRMA_HIJO_LISTO', origen: 'padre', destino: id, datos: { timestamp: Date.now() } });
  const hastaQueSeVea = Date.now() + BOOT_TIMEOUT;
  for (;;) {
    if (await marco.evaluate(() => document.body?.style.display !== 'none')) break;
    if (Date.now() > hastaQueSeVea) throw new Error(`${fichero} no enseño su interfaz tras la confirmacion en ${BOOT_TIMEOUT} ms`);
    await page.waitForTimeout(100); // VENTANA-OBSERVACION: sondeo de la interfaz del hijo tras confirmarle, acotado arriba
  }

  return marco;
}

/** Los mensajes que el hijo ha mandado a su padre, en orden. */
function recibidosPorElMarco(page) {
  return page.evaluate(() => globalThis.__recibidos || []);
}

/** Hace llegar al hijo un mensaje, como lo mandaria el padre. */
function enviarAlHijo(page, mensaje) {
  return page.evaluate((m) => {
    document.getElementById('marco-hijo').contentWindow.postMessage(m, globalThis.location.origin);
  }, mensaje);
}

/**
 * Deja elegido el idioma en el padre por el camino de la app: el handler real de `SELECCION.IDIOMA_SELECCIONADO` (el único que escribe
 * `globalThis.idiomaSeleccionado` y `vv_idioma`), por el bus del propio padre (`despacharLocal`). En la app el idioma se elige en P2, antes que
 * todo lo que lo necesita, y el padre no tiene reserva: un spec que arranca el padre y salta a un momento posterior (un cartel, el modal de
 * tiempo agotado) lo deja elegido así.
 */
async function elegirIdioma(page, idioma = 'es') {
  await page.evaluate((i) => globalThis.mensajeria.despacharLocal({ tipo: 'SELECCION.IDIOMA_SELECCIONADO', datos: { idioma: i } }), idioma);
}

let _cargasDeHijos = 0;

/**
 * Carga los hijos del padre y espera a que TODOS hayan completado el apretón de manos (`HIJO_LISTO`): los de `cargarRestoDeiframes()` (hijo1-opciones,
 * hijo2, hijo3, hijo4 y el asistente) y, con `{ casa: true }`, también hijo5 por `cargarHijoCasa()`, con el modo desarrollo encendido (hijo5 solo se
 * carga con él, §24); con `{ resto: false, casa: true }`, solo hijo5.
 *
 * Es la única forma de cargarlos en un spec. No es un `page.evaluate` que espere la carga: ese `evaluate` es una petición de protocolo
 * (`awaitPromise`) pendiente todo el rato en que los iframes navegan, y si Playwright invalida en ese rato su contexto principal de la página
 * —con una frecuencia baja pero medida, sin que el documento cambie— se rechaza con «Execution context was destroyed, most likely because of a
 * navigation» aunque la página siga viva y cargando. Aquí todo va dentro de un único `waitForFunction`, que reintenta el predicado en el contexto
 * nuevo: la primera vez que se evalúa dispara la carga (una vez por llamada, por la clave `token`) y las siguientes solo miran si ha terminado.
 *
 * Solo sobrevive a esa invalidación, que deja el mismo documento. Si el documento del padre cambia de verdad mientras se cargan los hijos
 * (recarga, navegación o un cambio de URL en el mismo documento), lanza. Lo sabe por Playwright y no por la página: escucha `framenavigated` del marco principal mientras espera, sin
 * ninguna lectura previa con `page.evaluate`, que la misma invalidación podría tumbar. En el documento nuevo el predicado volvería a cargar y
 * acabaría bien, y eso taparía la recarga: por eso el aviso de navegación manda sobre el resultado de la espera.
 *
 * Si `cargarRestoDeiframes` o `cargarHijoCasa` no existen todavía, espera a que existan; si la carga falla, lanza con el mensaje de la página.
 */
async function cargarHijosDelPadre(page, { resto = true, casa = false, timeout = BOOT_TIMEOUT, idioma = 'es' } = {}) {
  const token = `carga-${++_cargasDeHijos}`;
  let navego = false;
  const alNavegar = (marco) => { if (marco === page.mainFrame()) navego = true; };
  page.on('framenavigated', alNavegar);
  let fallo = null;
  try {
    await page.waitForFunction(
      ({ conResto, conCasa, clave, idiomaSiFalta }) => {
        if ((conResto && typeof globalThis.cargarRestoDeiframes !== 'function') || (conCasa && typeof globalThis.cargarHijoCasa !== 'function')) return false;
        const cargas = (globalThis.__cargasHijosDelPadre = globalThis.__cargasHijosDelPadre || {});
        if (!cargas[clave]) {
          const estado = (cargas[clave] = { terminada: false, error: null });
          // Como en la app, los hijos se cargan con el idioma ya elegido (P2 va antes que P15): si el padre aún no lo tiene, se
          // elige por el handler real de SELECCION.IDIOMA_SELECCIONADO, como hace elegirIdioma().
          const eleccion = globalThis.idiomaSeleccionado ? Promise.resolve()
            : globalThis.mensajeria.despacharLocal({ tipo: 'SELECCION.IDIOMA_SELECCIONADO', datos: { idioma: idiomaSiFalta } });
          eleccion.then(() => {
            const promesas = [];
            if (conResto) promesas.push(globalThis.cargarRestoDeiframes());
            if (conCasa) {
              globalThis._devModeActivo = true;
              promesas.push(globalThis.cargarHijoCasa());
            }
            return Promise.all(promesas);
          }).then(
            () => { estado.terminada = true; },
            (e) => { estado.error = String((e && e.message) || e); }
          );
        }
        if (cargas[clave].error) throw new Error(`carga de los hijos del padre: ${cargas[clave].error}`);
        return cargas[clave].terminada;
      },
      { conResto: resto, conCasa: casa, clave: token, idiomaSiFalta: idioma },
      { timeout, polling: 50 }
    );
  } catch (e) {
    fallo = e;
  } finally {
    page.off('framenavigated', alNavegar);
  }
  if (navego) throw new Error('el marco principal del padre navegó mientras se cargaban los hijos');
  if (fallo) throw fallo;
}

module.exports = {
  BOOT_TIMEOUT,
  injectInitSpy,
  stubCDNResources,
  gotoAndWaitForFase1,
  getMensajeriaReadySnapshot,
  MARCO_VACIO,
  abrirHijoEnMarco,
  recibidosPorElMarco,
  enviarAlHijo,
  elegirIdioma,
  cargarHijosDelPadre,
};
