/**
 * @fileoverview Sistema de mensajería para ValenciaVGuides
 * @version 2.0.0
 *
 * Sistema centralizado de comunicación entre padre e hijos (iframes).
 * En el padre, los controladores, el reloj del latido y la lista de hijos listos se guardan en el state-manager; lo demás
 * (el envío, los acuses, las filas) es de este módulo en todos los frames.
 */

import { TIPOS_MENSAJE } from './constants.js';
import logger from './logger.js';
import { generarIdUnico, escucharIntentosFallidos, clasificarFallo, clasificarFalloConSonda, ajustarTimeoutPorConexion, errorDePlazo, errorDeUnFichero, volverAPedir, PLAZO_PETICION_MS } from './utils.js';

/** Latidos seguidos sin respuesta antes de dar a un iframe por caído. */
const MAX_LATIDOS_SIN_RESPUESTA = 3;

/**
 * Latidos que un iframe tiene, desde que empieza a cargar, para completar el apretón de manos (HIJO_LISTO).
 *
 * Se cuenta en latidos y no en segundos para que el plazo escale con el intervalo del reloj, que el padre ya
 * ajusta a la conexión: con 5 s de intervalo son 15 s.
 */
const LATIDOS_DE_GRACIA = 3;

/**
 * Las recargas seguidas que esperan la gracia base, sin doblarla: lo que no llega se vuelve a pedir a los 15, 30, 45 y 60 s
 * (con el intervalo de 5 s). Es lo que decidió el usuario para la primera pantalla que no llega: «Reintentando…» a los 15, 30
 * y 45 s, y al minuto el aviso con su botón (en el padre, letreroReintentando; guía §2.7).
 */
const RECARGAS_CON_LA_GRACIA_BASE = 4;

/** Desde ahí, cada recarga seguida que no consigue un hijo sano duplica la gracia, hasta este múltiplo (120 s). */
const MULTIPLO_MAX_GRACIA = 8;

/**
 * Plazo tras el cual la fila de un tipo avanza aunque su handler siga sin terminar.
 *
 * Muy por encima de lo normal: un handler que espera la respuesta de otro frame está acotado por el
 * bus, que rechaza a los 5 s una petición con acuse sin contestar. Los que esperan algo de la red o a
 * que un hijo esté listo no tienen plazo propio, y con una red muy lenta pueden pasar de aquí: la fila
 * de su tipo avanza, y ellos terminan cuando llega lo que esperan. El que espera algo que no va a
 * llegar nunca tiene un fallo, y este aviso es lo que lo dice.
 */
const PLAZO_MAX_HANDLER = 20_000;

/**
 * Intentos de HIJO_LISTO, uno cada `INTERVALO_HIJO_LISTO_MS`, antes de que un hijo se rinda a esperar la confirmación
 * del padre (enviarHijoListoConReintento).
 */
const MAX_INTENTOS_HIJO_LISTO = 30;
const INTERVALO_HIJO_LISTO_MS = 1000;

// =====================================================
// ESTADO LOCAL (mínimo, delegamos al state-manager)
// =====================================================

/**
 * Referencia al state-manager centralizado
 * @type {Object|null}
 */
let stateManager = null;

/**
 * Indica si la mensajería está inicializada
 * @type {boolean}
 */
let inicializado = false;

/**
 * ID del componente actual (padre o hijo)
 * @type {string}
 */
let componenteId = '';

/**
 * Ventana de arriba, si este frame la tiene.
 *
 * El papel no se declara, se deduce: un frame es hijo si tiene ventana de arriba, y es padre de
 * los iframes que registre. Los dos papeles conviven — hijo4 es hijo del padre y padre del
 * puzzle. Declararlo a mano era una fuente de fallos: un frame declarado 'padre' manda al sitio
 * equivocado y no se entera nadie.
 * @type {Window|null}
 */
let ventanaPadre = null;

/** El aviso de "este frame no tiene padre" se da una vez, no uno por envío. */
let avisoSinPadreDado = false;

/**
 * Los iframes registrados de este frame: los que tiene dentro (en el padre, sus hijos y el mapa completo; en hijo4, el puzzle;
 * en la selección, el puzzle y el vídeo de introducción; en hijo6, el vídeo)
 * @type {Map<string, Object>}
 */
const iframesRegistrados = new Map();

/**
 * Callbacks pendientes de confirmación
 * @type {Map<string, Object>}
 */
const confirmacionesPendientes = new Map();

/** Guard síncrono para evitar doble inicio de heartbeat */
let _heartbeatIniciando = false;

/** Intervalo del reloj del latido, en ms: la unidad en que se mide la gracia de arranque. */
let intervaloLatidoMs = 5000;

/**
 * El montaje de este frame, el que declara justo antes de decir «preparado» (declararMontaje): los tipos con handler en ese
 * momento y las piezas que conecta. El bus lo vuelve a comprobar en cada latido (la autocomprobación, guía §2.7).
 * @type {{controladores: string[], piezas: Object<string, Element|null|undefined>}|null}
 */
let _montaje = null;

/** Si el padre ya confirmó el apretón de manos (PADRE_CONFIRMA_HIJO_LISTO): desde entonces, la interfaz tiene que verse. */
let _confirmadoPorElPadre = false;

/**
 * Los mensajes que van muy seguidos: el latido y su respuesta (de cada hijo, cada 5 s), la lupa (uno por fotograma mientras
 * dura el gesto, js/lupa.js) y el giro de un botón de un hijo (cada 3 s mientras recuerda que hay que pulsarlo,
 * js/halos-de-la-u.js). El registro apunta cada uno como mucho una vez cada REGISTRO_DE_SEGUIDOS_MS por tipo y origen al
 * recibirlo, y ninguno al mandarlo: con todos, en sus 500 líneas no quedaría sitio para lo demás.
 * @type {Map<string, number>} la última vez que se apuntó cada tipo y origen
 */
const _ultimoRegistroDeSeguidos = new Map();
const REGISTRO_DE_SEGUIDOS_MS = 300000;
const TIPOS_SEGUIDOS = new Set([TIPOS_MENSAJE.SISTEMA.HEARTBEAT, TIPOS_MENSAJE.SISTEMA.HEARTBEAT_RESPONSE, TIPOS_MENSAJE.UI.LUPA, TIPOS_MENSAJE.UI.GIRO]);

// =====================================================
// INICIALIZACIÓN
// =====================================================

/**
 * Inicializa el sistema de mensajería
 * @param {Object} opciones - Opciones de configuración
 * @param {string} [opciones.id] - ID del componente
 * @param {Object} [opciones.stateManager] - Referencia al state-manager
 * @returns {Promise<boolean>} True si se inicializó correctamente
 *
 * No espera a nada asíncrono —ni red ni temporizadores—. Si un día esperara (a un servidor, por ejemplo), cada hijo
 * conectaría sus botones y diría «preparado» más tarde, en el mismo orden: ninguno registra detrás de este `await` nada
 * que dependa de un evento que ya haya podido pasar (guía §26.13 y §36.5, punto 9).
 */
export async function inicializarMensajeria(opciones = {}) {
    if (inicializado) {
        logger.warn('[mensajeria] Ya inicializado, ignorando llamada duplicada');
        return true;
    }

    const { id = generarIdUnico('comp'), stateManager: sm } = opciones;

    componenteId = id;
    stateManager = sm || (globalThis.window === undefined ? null : globalThis.__vv_stateManager);
    // Solo el padre tiene state-manager: lo arranca antes que el bus y se lo pasa aquí. En los demás frames el almacén de los
    // controladores es el suyo (`__vv_manejadoresLocales`), que es el camino normal: por eso el aviso es solo del padre. Si
    // apareciera después, obtenerStateManager() lo encuentra en cada operación.
    if (!stateManager && id === 'padre') {
        logger.warn('[mensajeria] ⚠️ state-manager no disponible en init — se usará fallback local. obtenerStateManager() lo buscará dinámicamente en cada operación.');
    }

    logger.info(`[mensajeria] Inicializando ${id}`);

    // Configurar listener de mensajes
    if (globalThis.window !== undefined) {
        globalThis.addEventListener('message', manejarMensajeEntrante);

        ventanaPadre = (globalThis.parent && globalThis.parent !== globalThis) ? globalThis.parent : null;
    }

    inicializado = true;

    // Lo que faltara antes de inicializar no pudo subir a la ventana de arriba: sube ahora (LO QUE FALTA).
    if (_ultimaLista !== '[]') _cambioEnLoQueFalta({ forzar: true });

    logger.info(`[mensajeria] Inicialización completada`);
    return true;
}

/**
 * ¿Hay un handler registrado para ese tipo en ESTE frame?
 *
 * Existe para que nadie tenga que mirar por dentro. Antes, un test que necesitaba saber si un
 * hijo ya estaba escuchando preguntaba por `messagingAdapter._listenerRegistry`, la estructura
 * privada del envoltorio de ese hijo: cuando el envoltorio desaparece, el test se cae sin que
 * nada de la aplicación se haya roto.
 * @param {string} tipo
 * @returns {boolean}
 */
export function tieneControlador(tipo) {
    if (!tipo) return false;
    return obtenerMapaManejadores().has(tipo);
}

/**
 * Expone la API de mensajería en globalThis.mensajeria
 */
function exponerAPIGlobal() {
    if (globalThis.window === undefined) return;

    globalThis.mensajeria = {
        // Funciones principales
        inicializarMensajeria,
        registrarControlador,
        tieneControlador,
        enviarMensaje,
        enviarMensajeConConfirmacion,
        despacharLocal,
        marcarScript2Listo,

        // Funciones de heartbeat
        iniciarHeartbeat,
        procesarHeartbeatResponse,
        contestarHijoPreparado,
        confirmarHijoListo,
        vigilarMisIframes,
        esperarHijosListos,
        graciaDeArranque,
        reintentarArranques,

        // Lo que falta: lo que el usuario ha pedido y no ha llegado
        conseguir,
        apuntarFalta,
        quitarFalta,
        vigilarFichero,
        vigilarImagenes,
        estadoDe,
        volverAPedirTodo,
        loQueFalta,
        alCambiarLoQueFalta,

        // La autocomprobación: «estoy montado entero»
        declararMontaje,
        comprobarMontaje,
        anunciarPreparado,

        // El idioma: lo pone el de arriba y baja
        cambiarIdioma,

        // Funciones de consulta
        estaInicializado: () => inicializado,
        getComponenteId: () => componenteId,

        // Funciones de iframe
        registrarIframe,
        desregistrarIframe,
        getIframesRegistrados: () => new Map(iframesRegistrados)
    };
}

// =====================================================
// REGISTRO DE CONTROLADORES
// =====================================================

/**
 * Obtiene la referencia al state-manager (dinámicamente)
 * @returns {Object|null} State manager o null
 */
function obtenerStateManager() {
    // Prioridad: variable local -> window global
    if (stateManager) return stateManager;
    if (globalThis.window !== undefined && globalThis.__vv_stateManager) {
        return globalThis.__vv_stateManager;
    }
    return null;
}

/**
 * Lo que el supervisor guarda de este frame: su reloj (`getHeartbeat`, `updateHeartbeat`) y la lista de sus iframes listos
 * (`marcarHijoListo`, `olvidarHijoListo`, `hijoEstaListo`, `crearPromiseHijoListo`). En el padre, su gestor de estado, la
 * única lista del padre (§5); en un frame sin gestor (uno que contiene nietos: la selección, hijo4, hijo6), esta, con la
 * misma forma y la misma espera sin plazo (§2.7).
 */
const _supervisionLocal = (() => {
    const listos = new Set();
    const esperas = new Map();
    let reloj = { activo: false, intervalo: null };
    return {
        getHeartbeat: async () => ({ ...reloj }),
        updateHeartbeat: async (cambios) => { reloj = { ...reloj, ...cambios }; },
        crearPromiseHijoListo(id) {
            if (listos.has(id)) return Promise.resolve();
            if (!esperas.has(id)) {
                const espera = {};
                espera.promesa = new Promise((resolver) => { espera.resolver = resolver; });
                esperas.set(id, espera);
            }
            return esperas.get(id).promesa;
        },
        marcarHijoListo(id) {
            listos.add(id);
            const espera = esperas.get(id);
            if (espera) {
                esperas.delete(id);
                espera.resolver();
            }
        },
        olvidarHijoListo: (id) => { listos.delete(id); },
        hijoEstaListo: (id) => listos.has(id),
    };
})();

function _supervision() {
    return obtenerStateManager() ?? _supervisionLocal;
}

/**
 * Registra un controlador para un tipo de mensaje
 * Delega al state-manager si está disponible
 *
 * @param {string} tipo - Tipo de mensaje a manejar
 * @param {Function} handler - Función manejadora
 * @param {Object} [opciones] - Opciones adicionales
 * @returns {Promise<boolean>} True si se registró correctamente
 */
export async function registrarControlador(tipo, handler, opciones = {}) {
    if (!tipo || typeof handler !== 'function') {
        logger.error('[mensajeria] registrarControlador: tipo y handler son requeridos');
        return false;
    }

    // Dos handlers para el mismo tipo es un fallo, no una opción: uno de los dos no se ejecuta
    // y nadie se entera. Ya pasó — hay comentarios en el padre, app.js y funciones-mapa.js
    // esquivando a mano esa "carrera de inserción". Se queda el primero y se dice en voz alta.
    if (obtenerMapaManejadores().has(tipo)) {
        logger.error(`[mensajeria] ${componenteId} ya tiene un handler para ${tipo}: se queda el primero y este se ignora`);
        return false;
    }

    // El latido, lo que falta y el idioma los atiende el bus (contestarLatido, LO QUE FALTA, cambiarIdioma), igual en todos los frames: un handler propio sería un segundo camino
    // para la misma respuesta, con su propia forma.
    if ([TIPOS_MENSAJE.SISTEMA.HEARTBEAT, TIPOS_MENSAJE.SISTEMA.LO_QUE_FALTA, TIPOS_MENSAJE.SISTEMA.VOLVER_A_PEDIR, TIPOS_MENSAJE.SISTEMA.IDIOMA].includes(tipo)) {
        logger.error(`[mensajeria] ${componenteId} registra un handler para ${tipo}, y lo atiende el bus: se ignora`);
        return false;
    }

    logger.debug(`[mensajeria] Registrando controlador para: ${tipo}`);

    // En el padre, al registro del state-manager, que es de donde lee la entrega (obtenerMapaManejadores): `tipoMensaje` es su
    // índice. En los demás frames, que no tienen state-manager, al mapa local.
    const sm = obtenerStateManager();
    if (sm) return sm.registrarControladorCentral(tipo, handler, { ...opciones, tipoMensaje: tipo });
    obtenerMapaManejadores().set(tipo, handler);

    return true;
}

/**
 * Obtiene el mapa de manejadores (local o del state-manager)
 * @returns {Map} Mapa de manejadores
 */
function obtenerMapaManejadores() {
    // Intentar obtener del state-manager (buscar dinámicamente)
    const sm = obtenerStateManager();
    if (sm && typeof sm.getMapaControladoresSync === 'function') {
        return sm.getMapaControladoresSync();
    }

    // Crear mapa local como último recurso
    if (globalThis.window !== undefined) {
        if (!globalThis.__vv_manejadoresLocales) {
            globalThis.__vv_manejadoresLocales = new Map();
        }
        return globalThis.__vv_manejadoresLocales;
    }

    return new Map();
}

// =====================================================
// ENVÍO DE MENSAJES
// =====================================================

/**
 * Envía un mensaje
 *
 * El mensaje es siempre un objeto, `{ tipo, datos, destino }`: con los argumentos sueltos no envía, y lo dice (§8.1 de la guía).
 *
 * @param {Object} mensaje - Mensaje a enviar
 * @param {string} mensaje.tipo - Tipo de mensaje (obligatorio)
 * @param {*} [mensaje.datos] - Datos del mensaje
 * @param {string} mensaje.destino - Destino del mensaje (obligatorio: 'padre', el nombre de un iframe registrado, o 'broadcast' para todos). Sin él, no se envía.
 * El `origen` lo pone el bus, siempre el nombre de este frame: si quien llama pasa uno, se ignora.
 * Un frame que todavía no ha llamado a `inicializarMensajeria` no envía: saldría sin nombre y el
 * receptor lo descartaría.
 * @returns {Promise<boolean>} true si ha salido y false si no, y entonces aquí mismo se dice por qué: no lanza ni rechaza nunca
 */
export function enviarMensaje(mensaje) {
    if (!mensaje || typeof mensaje !== 'object' || !mensaje.tipo) {
        logger.error('[mensajeria] enviarMensaje: tipo es requerido');
        return Promise.resolve(false);
    }
    if (!inicializado) {
        _avisarDescarte(_avisadosSinInicializar, mensaje.tipo,
            `[mensajeria] No se envía ${mensaje.tipo}: el bus de este frame aún no está inicializado (falta inicializarMensajeria)`);
        return Promise.resolve(false);
    }
    const { tipo, destino } = mensaje;
    if (!TIPOS_SEGUIDOS.has(tipo)) logger.debug(`[mensajeria] Enviando mensaje: ${tipo}`, { destino });
    return enviarMensajeInterno(crearMensaje(mensaje), destino);
}

/**
 * Envía un mensaje y espera el acuse de quien lo recibe. Como enviarMensaje, un objeto, `{ tipo, datos, destino, timeout }`:
 * con los argumentos sueltos no envía, y lo dice.
 *
 * @param {Object} mensaje - Mensaje a enviar
 * @param {string} mensaje.tipo - Tipo de mensaje (obligatorio)
 * @param {*} [mensaje.datos] - Datos del mensaje
 * @param {string} mensaje.destino - Destino del mensaje (obligatorio: 'padre' o el nombre de un iframe registrado)
 * @param {number} [mensaje.timeout=5000] - Cuánto se espera el acuse, en ms
 * @returns {Promise<*>} Lo que devuelve el handler de quien lo recibe. Rechaza, con su `motivo` (_errorBus), si no sale, si nadie
 *   contesta en el plazo o si ese handler falla.
 */
export function enviarMensajeConConfirmacion(mensaje) {
    return new Promise((resolve, reject) => {
        const { tipo, destino, timeout = 5000 } = mensaje ?? {};
        if (!tipo) {
            logger.error('[mensajeria] enviarMensajeConConfirmacion: tipo es requerido');
            reject(_errorBus('no-enviado', 'No se envió nada: el mensaje no trae tipo'));
            return;
        }
        if (!inicializado) {
            _avisarDescarte(_avisadosSinInicializar, tipo,
                `[mensajeria] No se envía ${tipo}: el bus de este frame aún no está inicializado (falta inicializarMensajeria)`);
            reject(_errorBus('no-enviado', `No se envió ${tipo}: el bus de este frame aún no está inicializado`));
            return;
        }
        const completo = { ...crearMensaje(mensaje), requiereConfirmacion: true };
        const idConfirmacion = completo.id;

        // Registrar callback pendiente
        const timeoutId = setTimeout(() => {
            confirmacionesPendientes.delete(idConfirmacion);
            reject(_errorBus('sin-respuesta', `Nadie contestó a ${tipo} en ${timeout} ms`));
        }, timeout);

        confirmacionesPendientes.set(idConfirmacion, {
            resolve,
            reject,
            timeoutId,
            tipo
        });

        // Si no sale (un destino que no existe, por ejemplo), se dice en el momento, sin esperar al plazo.
        enviarMensajeInterno(completo, destino).then(enviado => {
            if (!enviado) {
                clearTimeout(timeoutId);
                confirmacionesPendientes.delete(idConfirmacion);
                reject(_errorBus('no-enviado', `No se pudo enviar ${tipo} a '${destino}'`));
            }
        });
    });
}

/**
 * El mensaje que viaja, el mismo para los tres envíos del bus: lo que da quien lo manda (tipo, datos y destino) y lo que pone
 * el bus: su id, su hora y, en `origen`, el nombre de este frame. Nada más de lo que traiga viaja.
 * @param {{tipo: string, datos?: *, destino?: string}} mensaje
 * @returns {Object}
 */
function crearMensaje({ tipo, datos, destino }) {
    return { tipo, datos, destino, id: generarIdUnico('msg'), timestamp: Date.now(), origen: componenteId };
}

/**
 * Error de un envío con acuse. `motivo` dice QUÉ pasó, que es lo que necesita quien envía para
 * decidir: no es lo mismo "no contestó" (reintentar puede servir) que "se rompió al procesarlo"
 * (reintentar repite el fallo) o "no se envió" (el destino no existe).
 * @param {'no-enviado'|'sin-respuesta'|'fallo-handler'} motivo
 * @param {string} texto
 */
function _errorBus(motivo, texto) {
    const error = new Error(texto);
    error.motivo = motivo;
    return error;
}

/**
 * Avisa UNA vez de que este frame no tiene ventana de arriba. Pasa de verdad: la pantalla de
 * selección se abre como página suelta en el final de la aventura, y los tests abren hijos sin padre.
 */
function _avisarSinPadre() {
    if (avisoSinPadreDado) return;
    avisoSinPadreDado = true;
    logger.warn(`[mensajeria] ${componenteId} está sin padre: lo que se mande hacia arriba no sale de aquí. Este aviso no se repite.`);
}

/** "A todos" = a los iframes registrados de este frame. Nunca sube ni alcanza a los nietos. */
function _enviarATodos(mensaje) {
    let enviados = 0;
    for (const [, info] of iframesRegistrados) {
        const ventana = info?.elemento?.contentWindow;
        if (ventana) {
            ventana.postMessage(mensaje, globalThis.location.origin);
            enviados++;
        }
    }
    return enviados > 0;
}

function enviarMensajeInterno(mensaje, destino) {
    // Contesta siempre con una promesa que se cumple, nunca rechazada: true si el mensaje ha salido y false si no, y aquí
    // mismo queda dicho por qué. Por eso quien envía no lleva `try` ni `.catch` (guía §8.1; spec 307, SF-8).
    // Un frame no se manda nada a sí mismo por aquí: nadie lo recibiría —el padre no tiene ventana
    // de arriba y un hijo no está entre sus propios iframes—. Para eso está despacharLocal, que pasa por la misma fila.
    // Sin destino no se envía nada, y se dice: "a todos" es solo el literal 'broadcast', explícito. Un envío sin destino por
    // descuido saldría a todos los iframes de este frame o, si no tiene ninguno, a nadie (guía §10.24, BC-20).
    if (destino === undefined || destino === null) {
        _avisarDescarte(_avisadosSinDestino, mensaje.tipo,
            `[mensajeria] ${componenteId} no envía ${mensaje.tipo}: falta destino ('padre', el nombre de un iframe registrado, o 'broadcast' para todos)`);
        return Promise.resolve(false);
    }

    if (destino === componenteId) {
        _avisarDescarte(_avisadosAutoenvio, mensaje.tipo,
            `[mensajeria] ${componenteId} no se envía ${mensaje.tipo} a sí mismo por enviarMensaje: eso se hace con despacharLocal`);
        return Promise.resolve(false);
    }
    try {
        let resultado = false;
        const aTodos = destino === 'broadcast';

        if (destino === 'padre') {
            if (ventanaPadre) {
                ventanaPadre.postMessage(mensaje, globalThis.location.origin);
                resultado = true;
            } else {
                _avisarSinPadre();
            }
        } else if (aTodos) {
            resultado = _enviarATodos(mensaje);
        } else {
            const info = iframesRegistrados.get(destino);
            const ventana = info?.elemento?.contentWindow;
            if (ventana) {
                ventana.postMessage(mensaje, globalThis.location.origin);
                resultado = true;
            } else {
                logger.warn(`[mensajeria] Destino desconocido desde ${componenteId}: '${destino}' no es la ventana de arriba ni un iframe registrado aquí`);
            }
        }
        return Promise.resolve(resultado);
    } catch (error) {
        logger.error(`[mensajeria] Error enviando mensaje: ${error.message}`);
        return Promise.resolve(false);
    }
}

// =====================================================
// MANEJO DE MENSAJES ENTRANTES
// =====================================================

/**
 * Cola de ejecución por tipo de mensaje: cada `message` event dispara su handler en
 * una tarea separada del event loop, así que sin esto dos mensajes del mismo tipo que
 * llegan con pocos milisegundos de diferencia (dos lecturas seguidas del GPS, por ejemplo)
 * se procesan en paralelo, sin ninguna garantía de que terminen en el orden en que
 * llegaron. Aquí se encadena cada ejecución detrás de la anterior DEL MISMO TIPO —
 * tipos distintos siguen siendo completamente concurrentes entre sí (un CAMBIO_PARADA
 * lento no bloquea un HEARTBEAT), solo se serializa lo que comparte tipo.
 * @type {Map<string, Promise>}
 */
const _colaPorTipo = new Map();

/**
 * Encola la ejecución de `handler` para que corra después de cualquier ejecución previa
 * pendiente del mismo `mensaje.tipo`, preservando el orden de llegada real.
 * @param {Object} mensaje
 * @param {MessageEvent} event
 * @param {Function} handler
 */
function _encolarEjecucionHandler(mensaje, event, handler) {
    const tipo = mensaje.tipo;
    const colaAnterior = _colaPorTipo.get(tipo) || Promise.resolve();

    const ejecucion = colaAnterior.then(() => _ejecutarYContestar(mensaje, event, handler));

    // La fila NO puede morir. Antes, un fallo dentro del propio catch (leer `.message` de algo
    // que no es un error) dejaba esta cadena rechazada, y todo mensaje posterior de ese tipo
    // se quedaba sin procesar para siempre, en silencio. El .catch de aquí corta esa herencia:
    // el eslabón que se guarda siempre resuelve.
    const terminada = ejecucion.catch(() => { /* el fallo ya está dicho: _ejecutarYContestar lo registra y lo relanza a quien despacha */ });

    // Y tampoco puede quedarse parada. Un handler que no termina nunca —no que falle, que se
    // quede a medias esperando algo que no llega— tiene el mismo efecto que matarla, y un
    // try/catch no protege de eso. Como la fila es por tipo, solo ese tipo deja de procesarse
    // mientras todo lo demás sigue funcionando: es justo el fallo imposible de diagnosticar.
    // Pasado el plazo, la fila sigue adelante sin él y se dice en voz alta. El handler no se
    // corta: sigue por su cuenta, y si acaba terminando, su resultado llega igual.
    _colaPorTipo.set(tipo, Promise.race([terminada, _plazoDeFila(tipo, mensaje, terminada)]));
    return ejecucion;
}

/**
 * Promesa que resuelve si `terminada` tarda más de `PLAZO_MAX_HANDLER`, gritándolo. Si la
 * ejecución acaba antes, el temporizador se cancela y esto no dice nada ni deja nada vivo.
 * @param {string} tipo
 * @param {Object} mensaje
 * @param {Promise} terminada
 * @returns {Promise<void>}
 */
function _plazoDeFila(tipo, mensaje, terminada) {
    return new Promise((resolve) => {
        const temporizador = setTimeout(() => {
            logger.error(
                `[mensajeria] ${componenteId}: el handler de ${tipo} (mensaje ${mensaje.id}) lleva `
                + `${PLAZO_MAX_HANDLER} ms sin terminar. La fila de ese tipo sigue adelante sin él, `
                + 'que termina cuando llegue lo que espera: la red va muy lenta, o espera algo que no va a llegar (un fallo suyo).'
            );
            resolve();
        }, PLAZO_MAX_HANDLER);
        terminada.finally(() => clearTimeout(temporizador));
    });
}

/** Texto de un fallo, venga como venga: nadie garantiza que sea un Error. */
function _textoDeError(error) {
    if (error instanceof Error && error.message) return error.message;
    if (typeof error === 'string' && error) return error;
    try { return JSON.stringify(error) ?? String(error); } catch { return String(error); }
}

/**
 * Ejecuta el handler y contesta si el mensaje venía con acuse.
 *
 * El acuse dice "alguien lo procesó", no "salió bien": el resultado va dentro. Si el handler
 * se rompe, se contesta igual, pero con el fallo en la raíz, para que quien envió pueda
 * distinguirlo de un mensaje perdido y no reintente en balde.
 */
async function _ejecutarYContestar(mensaje, event, handler) {
    const ventana = event?.source;
    try {
        const resultado = await Promise.resolve(handler(mensaje, event));
        if (mensaje.requiereConfirmacion && ventana) {
            enviarConfirmacion(mensaje, { datos: resultado }, ventana);
        }
        return resultado;
    } catch (error) {
        const texto = _textoDeError(error);
        logger.error(`[mensajeria] El handler de ${mensaje.tipo} se rompió: ${texto}`);
        if (mensaje.requiereConfirmacion && ventana) {
            enviarConfirmacion(mensaje, { error: { mensaje: texto } }, ventana);
        }
        throw error;
    }
}

/**
 * Entrega un mensaje a los handlers de ESTE frame, por la misma fila que los que llegan de
 * fuera. Es la única forma de que un frame se mande algo a sí mismo: `enviarMensaje` no lo envía, y
 * lo dice.
 * @param {Object} mensaje
 * @returns {Promise<*>} lo que devuelva el handler
 */
export function despacharLocal(mensaje) {
    if (!mensaje || !mensaje.tipo) {
        logger.error('[mensajeria] despacharLocal necesita un mensaje con tipo');
        return Promise.resolve(undefined);
    }
    const completo = crearMensaje(mensaje);
    const handler = obtenerMapaManejadores().get(completo.tipo);
    if (!handler) {
        logger.warn(`[mensajeria] ${componenteId} se despachó ${completo.tipo} a sí mismo y no tiene handler para ese tipo`);
        return Promise.resolve(undefined);
    }
    return _encolarEjecucionHandler(completo, null, handler);
}

/** Tipos ya avisados, para no repetir el mismo descarte en cada mensaje. */
const _avisadosSinOrigen = new Set();
const _avisadosPorFuente = new Set();
const _avisadosSuplantacion = new Set();
const _avisadosSinInicializar = new Set();
const _avisadosAutoenvio = new Set();
const _avisadosSinDestino = new Set();

function _avisarDescarte(yaAvisados, tipo, texto) {
    if (yaAvisados.has(tipo)) return;
    yaAvisados.add(tipo);
    logger.warn(texto);
}

/**
 * Quién puede hablarle a este frame: su ventana de arriba, los iframes que él mismo ha
 * registrado, y él mismo. Cualquier otro frame del dominio queda fuera — con el listener
 * abierto, un frame que no es de la conversación podía activar el modo dev o cerrar el chat.
 * @param {MessageEvent} event
 */
function _fuenteAutorizada(event) {
    if (!event.source) return false;
    if (event.source === globalThis) return true;
    if (ventanaPadre && event.source === ventanaPadre) return true;
    return _vieneDeIframePropio(event);
}

/** ¿El mensaje viene de un iframe que este frame ha registrado? */
function _vieneDeIframePropio(event) {
    return _idDeIframePropio(event) !== false;
}

/**
 * El nombre con que este frame registró el iframe que manda el mensaje, o `false` si no es suyo.
 * Es la identidad de verdad: la da la ventana que envía, no lo que el mensaje dice de sí mismo.
 */
function _idDeIframePropio(event) {
    for (const [, info] of iframesRegistrados) {
        if (info?.elemento?.contentWindow === event.source) return info.id;
    }
    return false;
}

/**
 * Manejador principal de mensajes entrantes
 * @param {MessageEvent} event - Evento de mensaje
 */
function manejarMensajeEntrante(event) {
    // Mismo origen y nada más. El protocolo file:// no se contempla: los módulos ES no cargan
    // ahí, así que la app no puede funcionar así (lo documenta tests/e2e/18).
    if (event.origin !== globalThis.location.origin) {
        return;
    }

    const mensaje = event.data;

    // Ignorar mensajes inválidos — schema mínimo: tipo + origen obligatorios
    if (!mensaje || typeof mensaje !== 'object' || !mensaje.tipo) {
        return;
    }
    if (!_fuenteAutorizada(event)) {
        _avisarDescarte(_avisadosPorFuente, mensaje.tipo,
            `[mensajeria] ${componenteId} descarta ${mensaje.tipo}: viene de un frame que no es su padre ni un iframe registrado aquí`);
        return;
    }
    if (!mensaje.origen) {
        // En silencio, este descarte esconde el fallo entero: un mensaje que sale, no llega y no
        // deja rastro parece "no me ha llegado nada" (pasó con SELECCION.REINICIAR).
        _avisarDescarte(_avisadosSinOrigen, mensaje.tipo,
            `[mensajeria] ${componenteId} descarta ${mensaje.tipo}: el mensaje no dice de quién viene (le falta 'origen')`);
        return;
    }

    // Quien dice ser, lo es: un iframe registrado solo puede hablar con su nombre de registro. El
    // `origen` lo pone el bus de quien envía, así que uno distinto es un frame haciéndose pasar por
    // otro. De la ventana de arriba no hay a quién confundir (solo hay una), y los mensajes del propio
    // frame no salen de otra ventana.
    const idRegistrado = _idDeIframePropio(event);
    if (idRegistrado !== false && mensaje.origen !== idRegistrado) {
        _avisarDescarte(_avisadosSuplantacion, mensaje.tipo,
            `[mensajeria] ${componenteId} descarta ${mensaje.tipo}: dice venir de '${mensaje.origen}' pero lo envía '${idRegistrado}'`);
        return;
    }

    // Un mensaje de este mismo frame no se atiende: lo que se manda a sí mismo va por despacharLocal.
    if (mensaje.origen === componenteId) {
        return;
    }

    // Los muy seguidos (TIPOS_SEGUIDOS), como mucho una vez cada REGISTRO_DE_SEGUIDOS_MS (5 minutos) por tipo y origen.
    if (TIPOS_SEGUIDOS.has(mensaje.tipo)) {
        const ahora = Date.now();
        const key = `${mensaje.tipo}:${mensaje.origen}`;
        const ultimo = _ultimoRegistroDeSeguidos.get(key) || 0;
        if ((ahora - ultimo) >= REGISTRO_DE_SEGUIDOS_MS) {
            _ultimoRegistroDeSeguidos.set(key, ahora);
            logger.debug(`[mensajeria] Mensaje recibido (de los seguidos): ${mensaje.tipo}`, { origen: mensaje.origen });
        }
    } else {
        logger.debug(`[mensajeria] Mensaje recibido: ${mensaje.tipo}`, { origen: mensaje.origen });
    }

    // Verificar si es una confirmación
    if (mensaje.tipo === TIPOS_MENSAJE.SISTEMA.CONFIRMACION && mensaje.idOriginal) {
        manejarConfirmacion(mensaje);
        return;
    }

    // Lo que falta de un iframe propio, y «volver a pedirlo» de la ventana de arriba: los atiende el bus (LO QUE FALTA, abajo).
    if (mensaje.tipo === TIPOS_MENSAJE.SISTEMA.LO_QUE_FALTA && _vieneDeIframePropio(event)) {
        _deMisIframes.set(mensaje.origen, Array.isArray(mensaje.datos?.faltan) ? mensaje.datos.faltan : []);
        _cambioEnLoQueFalta();
        return;
    }
    if (mensaje.tipo === TIPOS_MENSAJE.SISTEMA.VOLVER_A_PEDIR && event.source === ventanaPadre) {
        volverAPedirTodo();
        return;
    }

    // El latido de la ventana de arriba lo contesta el bus, con la autocomprobación de este frame (contestarLatido).
    if (mensaje.tipo === TIPOS_MENSAJE.SISTEMA.HEARTBEAT && event.source === ventanaPadre) {
        contestarLatido(mensaje);
        return;
    }

    // El idioma de este frame es el del frame que lo contiene: llega en el apretón de manos (PADRE_DATOS, que manda
    // contestarHijoPreparado), y el bus lo pone en el documento (`lang`) antes de pasarle el mensaje a su controlador.
    // De él depende la variante de cada carácter chino o japonés (css/textos.css) y lo que leen los lectores de pantalla.
    if (mensaje.tipo === TIPOS_MENSAJE.SISTEMA.PADRE_DATOS && event.source === ventanaPadre && mensaje.datos?.idioma) {
        document.documentElement.lang = mensaje.datos.idioma;
    }
    // Y cuando el de arriba lo cambia (SISTEMA.IDIOMA, que manda cambiarIdioma), el bus lo pone aquí y lo baja a los
    // iframes de este frame. Solo de la ventana de arriba: el aviso que sube no cambia el idioma de nadie.
    if (mensaje.tipo === TIPOS_MENSAJE.SISTEMA.IDIOMA && event.source === ventanaPadre) {
        cambiarIdioma(mensaje.datos?.idioma);
        return;
    }

    // Buscar handler registrado
    const manejadores = obtenerMapaManejadores();
    const handler = manejadores.get(mensaje.tipo);

    // DEBUG: Log disponibles para diagnóstico
    if (!handler) {
        const tiposDisponibles = Array.from(manejadores.keys()).join(', ') || '(ninguno)';
        logger.debug(`[mensajeria] Sin handler para: ${mensaje.tipo} | Disponibles: ${tiposDisponibles}`);
    }

    // Los errores de un frame de abajo suben hasta el padre de todos: es donde se miran. El frame
    // de en medio no escribe nada para esto — si tuviera que acordarse cada contenedor, el día que
    // aparezca uno nuevo sus errores se perderían en silencio.
    if (mensaje.tipo === TIPOS_MENSAJE.SISTEMA.ERROR && ventanaPadre && _vieneDeIframePropio(event)) {
        enviarMensaje({
            tipo: TIPOS_MENSAJE.SISTEMA.ERROR,
            destino: 'padre',
            datos: { ...mensaje.datos, reenviadoDe: mensaje.origen },
        });
    }

    if (handler) {
        // Aquí nadie espera el resultado, y no hace falta: el rechazo ya queda atendido por el
        // `.catch` con el que `_encolarEjecucionHandler` guarda el eslabón de la fila, así que un
        // handler roto no deja una promesa suelta que `instalarReporteErroresAlPadre` (js/utils.js)
        // convertiría en un segundo aviso al padre por el mismo fallo. Lo cubre BC-13.
        _encolarEjecucionHandler(mensaje, event, handler);
    } else if (mensaje.requiereConfirmacion) {
        // Sin handler NO se contesta: nadie ha procesado nada. Contestar aquí le diría al emisor
        // "entregado" y le quitaría el reintento — que es justo lo que salva al audio cuando
        // hijo3 aún no ha terminado de cargar.
        logger.warn(`[mensajeria] ${componenteId} recibió ${mensaje.tipo} con acuse y no tiene handler para ese tipo: no se contesta, y quien lo envió agotará su plazo`);
    }
    // El log de "Sin handler" ya se hizo arriba con la lista de disponibles
}

/**
 * Maneja una confirmación recibida
 * @param {Object} mensaje - Mensaje de confirmación
 */
function manejarConfirmacion(mensaje) {
    const pendiente = confirmacionesPendientes.get(mensaje.idOriginal);

    if (pendiente) {
        clearTimeout(pendiente.timeoutId);
        confirmacionesPendientes.delete(mensaje.idOriginal);

        if (mensaje.error) {
            pendiente.reject(_errorBus('fallo-handler', mensaje.error.mensaje || `El handler de ${pendiente.tipo} se rompió`));
        } else {
            pendiente.resolve(mensaje.datos);
        }
    }
}

/**
 * Contesta a un mensaje que pedía acuse.
 * @param {Object} mensajeOriginal - Mensaje original
 * @param {{datos?: *, error?: {mensaje: string}}} contenido - Lo que devolvió el handler, o el
 *   fallo EN LA RAÍZ. Van separados a propósito: un handler puede devolver `{ error: ... }`
 *   como resultado legítimo (hijo3 lo hace cuando un audio no carga), y eso no es lo mismo que
 *   romperse.
 * @param {Window} destino - Ventana destino
 */
function enviarConfirmacion(mensajeOriginal, contenido, destino) {
    const confirmacion = {
        tipo: TIPOS_MENSAJE.SISTEMA.CONFIRMACION,
        idOriginal: mensajeOriginal.id,
        timestamp: Date.now(),
        origen: componenteId,
        ...contenido
    };

    if (destino && typeof destino.postMessage === 'function') {
        destino.postMessage(confirmacion, globalThis.location.origin);
    }
}

// =====================================================
// GESTIÓN DE IFRAMES
// =====================================================

/**
 * Registra un iframe
 *
 * `supervisado: true` es para el iframe que hace el apretón de manos (HIJO_PREPARADO → HIJO_LISTO) y contesta al
 * latido: el reloj de este frame lo vigila y, si deja de estar sano, lo recarga. Lo son todos los de la aplicación: los
 * hijos y el mapa completo, en el padre; y los nietos (el puzzle y el vídeo de introducción), en el frame que los
 * contiene, que los vigila con vigilarMisIframes. Uno sin supervisar ni recibe latidos ni se recarga.
 * @param {string} id - ID del iframe
 * @param {HTMLIFrameElement} iframe - Elemento iframe
 * @param {{supervisado?: boolean}} [opciones]
 * @returns {boolean} True si se registró
 */
export function registrarIframe(id, iframe, opciones = {}) {
    if (!id || !iframe) {
        logger.error('[mensajeria] registrarIframe: id e iframe son requeridos');
        return false;
    }

    // Sin guardar `contentWindow`: la ventana se lee del elemento en cada envío, porque
    // recargar un iframe la sustituye y la guardada se queda vieja.
    //
    // `cargaDesde` es el momento en que el iframe empezó a cargar: de ahí corre la gracia de arranque.
    // `latidosSinRespuesta` y `recargas` son del iframe, no del reloj: viven aquí y no en el state-manager
    // porque nadie más los lee.
    _deMisIframes.delete(id);
    iframesRegistrados.set(id, {
        id,
        elemento: iframe,
        supervisado: opciones.supervisado === true,
        cargaDesde: Date.now(),
        latidosSinRespuesta: 0,
        recargas: 0,
        problemas: null
    });

    logger.info(`[mensajeria] Iframe registrado: ${id}${opciones.supervisado === true ? ' (supervisado)' : ''}`);
    return true;
}

/**
 * Da de baja un iframe: deja de recibir mensajes de este frame, los suyos dejan de aceptarse y deja de estar listo
 * (el que vuelva a registrarse con ese nombre empieza de cero). Hace falta porque hay iframes que van y vienen — el
 * puzzle se crea y se destruye en cada reto, y el mapa completo cambia de página en cada apertura.
 * @param {string} id
 * @returns {boolean} true si estaba registrado
 */
export function desregistrarIframe(id) {
    const estaba = iframesRegistrados.delete(id);
    _supervision().olvidarHijoListo(id);
    if (_deMisIframes.delete(id)) _cambioEnLoQueFalta();
    if (estaba) logger.info(`[mensajeria] Iframe dado de baja: ${id}`);
    return estaba;
}

// =====================================================
// UTILIDADES
// =====================================================

/**
 * Marca script2 como listo en el state-manager centralizado.
 *
 * El dato vive SOLO ahí: el bus no guarda copia propia. Tenerla era una segunda verdad que
 * nadie leía — quien lo consulta (la espera del final del arranque del padre, su vigilante y los tests) lo hace contra el
 * state-manager, con `getEstado().flags.script2Listo`.
 *
 * Solo la llama el padre (Script 2), que inicializa el state-manager en su FASE 1, antes de importar
 * este módulo.
 */
export function marcarScript2Listo() {
    logger.info('[mensajeria] Script2 marcado como listo');
    obtenerStateManager().setScript2Listo(true);
}

// =====================================================
// AUTOCOMPROBACIÓN: «ESTOY MONTADO ENTERO»
// =====================================================

/**
 * Declara el montaje de este frame: lo que tiene que tener conectado para estar entero (guía §2.7). Se llama
 * justo antes de decir «preparado» (anunciarPreparado), con los handlers ya registrados y los botones ya conectados: los
 * tipos con handler en ese momento quedan apuntados, y `piezas` nombra los elementos que el frame conecta (sus botones,
 * su reproductor…), cada uno con el nombre con que lo dirá la consola si falta. Desde entonces, el bus lo vuelve a
 * comprobar en cada latido.
 * @param {{piezas?: Object<string, Element|null|undefined>}} [montaje]
 * @returns {string[]} Lo que falta ya al declararlo (vacío si está entero)
 */
export function declararMontaje({ piezas = {} } = {}) {
    _montaje = { controladores: [...obtenerMapaManejadores().keys()], piezas: { ...piezas } };
    return comprobarMontaje();
}

const _atributosSinComprobarAvisados = new Set();
const _PALABRAS_RESERVADAS = new Set(['if', 'for', 'while', 'switch', 'return', 'typeof', 'new', 'function', 'catch', 'with', 'do', 'else', 'try', 'delete', 'throw', 'await', 'async', 'class', 'const', 'let', 'var', 'yield', 'super', 'this', 'import']);

/**
 * Los nombres de función a los que llaman los atributos de evento del documento (`onclick="mostrar(2)"`,
 * `onchange="void habilitar()"`…) y que no existen: el botón se ve, pero al pulsarlo no hace nada. Un atributo que no empieza
 * por una llamada a una función no se puede comprobar así: la consola lo avisa una vez, y no cuenta como que falte algo.
 * @returns {string[]}
 */
function _funcionesQueFaltanEnLosAtributos() {
    const documento = globalThis.document;
    if (typeof documento?.querySelectorAll !== 'function') return [];
    const faltan = new Set();
    for (const elemento of documento.querySelectorAll('*')) {
        for (const atributo of elemento.getAttributeNames()) {
            if (!atributo.startsWith('on')) continue;
            const codigo = elemento.getAttribute(atributo) || '';
            const llamada = /^\s*(?:void\s+)?([A-Za-z_$][\w$]*)\s*\(/.exec(codigo);
            if (!llamada || _PALABRAS_RESERVADAS.has(llamada[1])) {
                if (!_atributosSinComprobarAvisados.has(codigo)) {
                    _atributosSinComprobarAvisados.add(codigo);
                    logger.warn(`[mensajeria] ${componenteId}: el atributo ${atributo}="${codigo}" no se puede comprobar en la autocomprobación`);
                }
                continue;
            }
            if (typeof globalThis[llamada[1]] !== 'function') faltan.add(llamada[1]);
        }
    }
    return [...faltan];
}

/**
 * Lo que le falta a este frame para estar entero, en palabras; vacío si está entero. Mira que el bus esté arrancado, que
 * siga teniendo cada handler y cada pieza que declaró (una pieza que no está en el documento —un botón que no existe, o
 * que se ha sustituido por otro— cuenta como que falta) y, si el padre ya confirmó el apretón de manos, que su interfaz
 * no siga oculta (la oculta hasta entonces `ocultarInterfazHastaConfirmar`, js/utils.js). Y, en cualquier frame, que cada
 * botón que se conecta en el propio HTML (`onclick="…"`) llame a una función que existe.
 * @returns {string[]}
 */
export function comprobarMontaje() {
    const problemas = [];
    if (!inicializado) problemas.push('el bus no está arrancado');
    if (!_montaje) {
        problemas.push('no ha declarado su montaje');
        return problemas;
    }
    for (const tipo of _montaje.controladores) {
        if (!tieneControlador(tipo)) problemas.push(`falta el handler de ${tipo}`);
    }
    for (const [nombre, elemento] of Object.entries(_montaje.piezas)) {
        if (!elemento?.isConnected) problemas.push(`falta ${nombre}`);
    }
    for (const funcion of _funcionesQueFaltanEnLosAtributos()) {
        problemas.push(`un botón del HTML llama a ${funcion}, que no existe`);
    }
    if (_confirmadoPorElPadre && globalThis.document?.body?.style?.display === 'none') {
        problemas.push('su interfaz sigue oculta después de la confirmación del padre');
    }
    return problemas;
}

/**
 * El «preparado» del apretón de manos (HIJO_PREPARADO), solo con el montaje entero. Si falta algo, no se dice: la consola
 * escribe lo que falta, y el supervisor del padre, al no completarse el apretón, recarga el iframe.
 * @returns {Promise<boolean>} Lo que devuelve el envío (true si salió), o false si no se dice
 */
export function anunciarPreparado() {
    const problemas = comprobarMontaje();
    if (problemas.length > 0) {
        logger.error(`[mensajeria] ${componenteId} no dice «preparado»: no está entero (${problemas.join('; ')}). Sin el apretón de manos, el padre lo recarga.`);
        return Promise.resolve(false);
    }
    return enviarMensaje({ destino: 'padre', tipo: TIPOS_MENSAJE.SISTEMA.HIJO_PREPARADO, datos: { timestamp: Date.now() } });
}

/**
 * La respuesta al latido, la misma en todos los frames: a qué latido contesta (`latido`, el `timestamp` que
 * trae), cuándo contesta, y si está entero, con lo que le falte.
 */
function contestarLatido(mensaje) {
    const problemas = comprobarMontaje();
    enviarMensaje({
        destino: 'padre',
        tipo: TIPOS_MENSAJE.SISTEMA.HEARTBEAT_RESPONSE,
        datos: { latido: mensaje?.datos?.timestamp ?? null, timestamp: Date.now(), sano: problemas.length === 0, problemas }
    });
}

// =====================================================
// HEARTBEAT - DETECCIÓN DE HIJOS CAÍDOS
// =====================================================

/**
 * Enciende el reloj del supervisor (ver `supervisarHijos`). Una vez por sesión, en cuanto el padre arranca, y no se apaga.
 *
 * Es el único latido: sin pausa en CASA ni arranque propio de AVENTURA, porque un hijo puede caerse en cualquier modo y
 * hay un iframe que vigilar desde que el padre carga la pantalla de selección. Idempotente: si ya está encendido no hace nada.
 * @param {number} [intervalo] - Intervalo en ms. Lo decide el bus, el mismo para el padre y para cada frame que vigila a sus
 *   nietos: 5000 ajustados por la conexión (ajustarTimeoutPorConexion); quien enciende el latido no lo pasa (los specs del
 *   bus, sí, uno corto). La gracia de arranque se mide en vueltas de este reloj.
 * @returns {Promise<boolean>} True si el reloj queda encendido
 */
export async function iniciarHeartbeat(intervalo = ajustarTimeoutPorConexion(5000)) {
    if (_heartbeatIniciando) {
        logger.debug('[mensajeria] Heartbeat ya está iniciando');
        return true;
    }
    _heartbeatIniciando = true;

    const sm = _supervision();

    try {
        const estado = await sm.getHeartbeat();
        if (estado?.activo) {
            logger.debug('[mensajeria] Heartbeat ya está activo');
            return true;
        }

        await sm.updateHeartbeat({ activo: true });
        intervaloLatidoMs = intervalo;

        const intervalId = setInterval(async () => {
            await supervisarHijos();
        }, intervalo);

        await sm.updateHeartbeat({ intervalo: intervalId });
        logger.debug(`[mensajeria] Heartbeat iniciado (intervalo: ${intervalo} ms)`);
        return true;
    } catch (error) {
        logger.error('[mensajeria] Error iniciando heartbeat:', error);
        return false;
    } finally {
        _heartbeatIniciando = false;
    }
}

/**
 * El último paso del apretón de manos, del lado del hijo: manda HIJO_LISTO al padre y lo repite cada segundo hasta que
 * el padre lo confirma (PADRE_CONFIRMA_HIJO_LISTO, cuyo controlador llama a `parar()`), 30 veces como mucho. La llama
 * el controlador de PADRE_DATOS de cada hijo, una sola vez (GUIA-COMPLETA.md §26.13).
 *
 * Un intento que no sale lo dice `enviarMensaje`, y no corta la serie. Agotados los intentos,
 * avisa y llama a `alAgotarse`, el último recurso de cada hijo (el que oculta su interfaz hasta la confirmación la
 * enseña ahí). Una serie parada no programa nada más.
 *
 * @param {Object} opciones
 * @param {string} [opciones.prefijoLog] - Cómo firma este hijo sus líneas del log.
 * @param {Function} [opciones.alAgotarse] - El último recurso, si el padre no confirma.
 * @returns {{ parar: Function }}
 */
export function enviarHijoListoConReintento({ prefijoLog = `[${componenteId}]`, alAgotarse = null } = {}) {
    let intentos = 0;
    let temporizador = null;
    let parada = false;
    const intentar = async () => {
        await enviarMensaje({ destino: 'padre', tipo: TIPOS_MENSAJE.SISTEMA.HIJO_LISTO, datos: { timestamp: Date.now() } });
        intentos++;
        logger.info(`${prefijoLog} HIJO_LISTO enviado al padre (intento ${intentos}/${MAX_INTENTOS_HIJO_LISTO})`);
        if (parada) return;
        if (intentos < MAX_INTENTOS_HIJO_LISTO) {
            temporizador = setTimeout(intentar, INTERVALO_HIJO_LISTO_MS);
            return;
        }
        logger.warn(`${prefijoLog} ${MAX_INTENTOS_HIJO_LISTO} intentos de HIJO_LISTO sin PADRE_CONFIRMA_HIJO_LISTO: último recurso`);
        try { alAgotarse?.(); } catch (error) { logger.error(`${prefijoLog} El último recurso tras HIJO_LISTO falló:`, error); }
    };
    void intentar();
    return {
        parar() {
            // Quien para la serie es el controlador de PADRE_CONFIRMA_HIJO_LISTO: desde aquí, la interfaz tiene que verse
            // (comprobarMontaje), y cada hijo la enseña en ese mismo controlador, sin esperas en medio.
            _confirmadoPorElPadre = true;
            parada = true;
            if (temporizador) {
                clearTimeout(temporizador);
                temporizador = null;
                logger.info(`${prefijoLog} Reintentos de HIJO_LISTO parados: el padre lo confirmó`);
            }
        },
    };
}

// Espera, como mucho `plazoMs`, a que los hijos que vigila el supervisor (los iframes registrados como supervisados en el bus
// de este frame) hayan completado el apretón de manos (HIJO_LISTO). Los marcos sin supervisar no hacen ese apretón, y no se
// esperan. Solo la llama el padre, al entrar en AVENTURA (`_esperarHijosAlEntrarEnAventura`, js/app.js).
// Contesta `{ listos: true, faltan: [] }` si llegaron todos, y `{ listos: false, faltan }` si venció el plazo: por cada uno
// que falta, `{ id, cargandoDesdeMs, recargas }` (desde cuándo carga y cuántas recargas seguidas lleva). Al que falta no lo
// espera nadie más: lo sigue recuperando el supervisor, sin tope, y al conectarse recibe el modo vigente en la confirmación de
// su apretón de manos.
export async function esperarHijosListos(plazoMs) {
    const sm = _supervision();
    const supervisados = [...iframesRegistrados.values()].filter((registro) => registro.supervisado);
    let plazo = null;
    await Promise.race([
        Promise.all(supervisados.map((registro) => sm.crearPromiseHijoListo(registro.id))),
        new Promise((resolve) => { plazo = setTimeout(resolve, plazoMs); })
    ]);
    clearTimeout(plazo);
    const ahora = Date.now();
    const faltan = supervisados
        .filter((registro) => !sm.hijoEstaListo(registro.id))
        .map((registro) => ({ id: registro.id, cargandoDesdeMs: ahora - registro.cargaDesde, recargas: registro.recargas }));
    return { listos: faltan.length === 0, faltan };
}

/**
 * Una vuelta del reloj: vigila a cada iframe supervisado según el punto de su vida en que está.
 *
 * Para cada punto hay una sola regla:
 *  - Ya hizo el apretón de manos (HIJO_LISTO): se le manda un latido, y si pasan `MAX_LATIDOS_SIN_RESPUESTA`
 *    vueltas sin que conteste, está caído.
 *  - Todavía no lo hizo: no se le manda latido, porque aún no tiene nada que contestar. Tiene una gracia
 *    desde que empezó a cargar, y si se agota está caído.
 *
 * La lista son los iframes registrados como supervisados, no una escrita a mano: con una lista fija, un frame
 * que no estuviera en ella podía colgarse sin que nadie lo notara, y uno que ya no existiera se seguía vigilando.
 */
async function supervisarHijos() {
    const sm = _supervision();

    try {
        const estado = await sm.getHeartbeat();
        if (!estado?.activo) return;

        for (const registro of [...iframesRegistrados.values()]) {
            if (!registro.supervisado) continue;
            try {
                if (sm.hijoEstaListo(registro.id)) vigilarLatido(registro);
                else vigilarArranque(registro);
            } catch (error) {
                logger.warn(`[mensajeria] Error supervisando a ${registro.id}:`, error);
            }
        }
    } catch (error) {
        logger.error('[mensajeria] Error en supervisarHijos:', error);
    }
}

/** Iframe que ya hizo el apretón de manos: un latido por vuelta. */
function vigilarLatido(registro) {
    enviarMensaje({
        tipo: TIPOS_MENSAJE.SISTEMA.HEARTBEAT,
        destino: registro.id,
        datos: { timestamp: Date.now() }
    });

    // La respuesta llega después de esta línea y deja el contador a cero (procesarHeartbeatResponse):
    // solo llega al máximo quien no contesta a ninguno.
    registro.latidosSinRespuesta += 1;
    if (registro.latidosSinRespuesta >= MAX_LATIDOS_SIN_RESPUESTA) {
        recuperarHijo(registro, registro.problemas
            ? `contesta al latido pero no está entero (${registro.problemas}), ${MAX_LATIDOS_SIN_RESPUESTA} latidos seguidos`
            : `dejó de contestar al latido (${MAX_LATIDOS_SIN_RESPUESTA} seguidos sin respuesta)`);
    }
}

/**
 * La gracia de arranque tras `recargas` recargas seguidas: `LATIDOS_DE_GRACIA` vueltas del reloj, la misma en las
 * `RECARGAS_CON_LA_GRACIA_BASE` primeras y doblada desde ahí por cada recarga seguida, hasta `MULTIPLO_MAX_GRACIA` (15 s, 15 s,
 * 15 s, 15 s, 30 s, 60 s, 120 s, 120 s… con el intervalo de 5 s). La misma para los hijos (vigilarArranque), para el padre,
 * cuyo vigilante del arranque la lee de aquí, y para el ritmo con que se vuelve a pedir lo que se rindió (guía §2.7, §31.1).
 * @param {number} recargas
 * @returns {number} milisegundos
 */
export function graciaDeArranque(recargas) {
    const dobladas = Math.max(0, recargas - (RECARGAS_CON_LA_GRACIA_BASE - 1));
    return LATIDOS_DE_GRACIA * intervaloLatidoMs * Math.min(2 ** dobladas, MULTIPLO_MAX_GRACIA);
}

/**
 * Iframe que todavía no hizo el apretón de manos: no se le manda nada, se le deja la gracia. Las cuatro primeras recargas
 * seguidas esperan la base, y desde ahí cada una la duplica (30 s, 60 s, 120 s con el intervalo de 5 s) hasta
 * `MULTIPLO_MAX_GRACIA`, para no recargar a quien tarda porque la conexión es mala una y otra vez antes de que le dé tiempo
 * a terminar. Vuelve a la base en cuanto el hijo contesta un latido (procesarHeartbeatResponse).
 *
 * La gracia se cumple en la vuelta del reloj que cae a menos de media vuelta de ella: al recargar, `cargaDesde` queda unos
 * milisegundos después de su vuelta, y la vuelta que cumple la gracia puede llegar esos milisegundos antes; contada al
 * milisegundo, esa recarga esperaría una vuelta de más (20 s en vez de 15).
 */
function vigilarArranque(registro) {
    const gracia = graciaDeArranque(registro.recargas);
    const transcurrido = Date.now() - registro.cargaDesde;
    if (transcurrido + intervaloLatidoMs / 2 >= gracia) {
        recuperarHijo(registro, `no completó el apretón de manos (HIJO_LISTO) en ${Math.round(transcurrido / 1000)} s desde que empezó a cargar`);
    }
}

/**
 * La única acción ante un hijo que no está sano: dejarlo dicho en consola y recargarle el iframe.
 *
 * Sin tope de recargas: un hijo que no llega a arrancar deja a la aplicación sin una pieza, y rendirse con él es
 * peor que seguir intentándolo. Lo que sí se modera es el ritmo (la gracia de `vigilarArranque`).
 * Es un error y no un aviso porque es un fallo de la aplicación o de la conexión: el usuario no ve nada de esto,
 * pero quien lea la consola tiene que saber qué hijo falló, en qué fase y cuántas veces seguidas.
 */
function recuperarHijo(registro, motivo) {
    registro.recargas += 1;
    logger.error(`[mensajeria] ${registro.id}: ${motivo}. Se recarga su iframe (recarga seguida n.º ${registro.recargas}).`);
    recargarIframe(registro);
}

/**
 * Recarga el iframe de un hijo y lo deja como recién cargado: vuelve a no estar listo (su apretón de manos empieza
 * de nuevo, y hasta que lo termine rige la gracia de arranque, no el latido) y la cuenta de latidos y de tiempo
 * parte de cero.
 */
function recargarIframe(registro) {
    _supervision().olvidarHijoListo(registro.id);
    registro.cargaDesde = Date.now();
    if (_deMisIframes.delete(registro.id)) _cambioEnLoQueFalta();
    registro.problemas = null;
    registro.latidosSinRespuesta = 0;

    // Aviso al padre para que tome el snapshot del estado antes de recargar. Si falla, la recarga sigue:
    // lo que no puede pasar es que un hijo caído se quede sin recargar por un fallo del aviso.
    try {
        if (typeof globalThis._vv_beforeHijoReload === 'function') globalThis._vv_beforeHijoReload(registro.id);
    } catch (error) {
        logger.warn(`[mensajeria] El aviso previo a recargar ${registro.id} falló; se recarga igualmente:`, error);
    }
    registro.elemento.src = registro.elemento.src; // auto-asignar el src fuerza la recarga del iframe
}

/**
 * Vuelve a cargar ya, sin esperar a que se le agote una gracia que a estas alturas puede ser de minutos, cada iframe que no
 * ha conseguido arrancar (ya se recargó al menos una vez). Lo piden la vuelta de la red y volverAPedirTodo cuando se pide a
 * todos los frames (el 🌐🔄 del aviso de lo que no llega, en el padre, y su petición en cada frame); `motivo` es lo que dice
 * la consola. No cuenta como recarga seguida, porque no es un fallo suyo. Solo actúa con el reloj ya encendido.
 * @param {string} [motivo]
 */
export function reintentarArranques(motivo = 'vuelve la conexión') {
    const sm = _supervision();
    sm.getHeartbeat()
        .then((estado) => {
            if (!estado?.activo) return;
            for (const registro of [...iframesRegistrados.values()]) {
                if (!registro.supervisado || registro.recargas === 0 || sm.hijoEstaListo(registro.id)) continue;
                logger.warn(`[mensajeria] ${registro.id}: ${motivo}; se reintenta su carga sin esperar a que se agote la gracia.`);
                recargarIframe(registro);
            }
        })
        .catch((error) => logger.debug(`[mensajeria] No se pudieron reintentar los arranques (${motivo}):`, error?.message));
}

if (globalThis.window !== undefined) globalThis.addEventListener('online', () => reintentarArranques());

/**
 * El lado de arriba del apretón de manos, a un `HIJO_PREPARADO`: contesta `PADRE_DATOS` a quien lo manda, con lo que
 * añada el frame que lo contiene (`datos`). Un solo núcleo para el padre (sus controladores, con lo de cada hijo) y para
 * los frames que contienen nietos (vigilarMisIframes) (§26.13).
 * Lleva siempre el idioma de este frame (`idioma`, el `lang` de su documento), que el bus del que lo recibe pone en el
 * suyo: así lo sabe cada frame, de una sola forma (§21.4).
 * @param {Object} mensaje - El HIJO_PREPARADO
 * @param {Object} [datos]
 */
export function contestarHijoPreparado(mensaje, datos = {}) {
    return enviarMensaje({ destino: mensaje.origen, tipo: TIPOS_MENSAJE.SISTEMA.PADRE_DATOS, datos: { timestamp: Date.now(), idioma: document.documentElement.lang, ...datos } });
}

/**
 * El lado de arriba del apretón de manos, a un `HIJO_LISTO`: apunta a quien lo manda en la lista de listos de este frame
 * (la del supervisor) y le contesta `PADRE_CONFIRMA_HIJO_LISTO`, con lo que añada el frame que lo contiene (`datos`).
 * @param {Object} mensaje - El HIJO_LISTO
 * @param {Object} [datos]
 */
export async function confirmarHijoListo(mensaje, datos = {}) {
    await _supervision().marcarHijoListo(mensaje.origen);
    return enviarMensaje({ destino: mensaje.origen, tipo: TIPOS_MENSAJE.SISTEMA.PADRE_CONFIRMA_HIJO_LISTO, datos: { timestamp: Date.now(), ...datos } });
}

/**
 * Un frame que contiene iframes supervisados sin ser el padre (la selección, hijo4 y hijo6, con sus nietos: el puzzle y
 * el vídeo de introducción) los vigila como el padre a sus hijos (§2.7): contesta su apretón de manos
 * (contestarHijoPreparado, confirmarHijoListo), procesa sus respuestas al latido (procesarHeartbeatResponse) y enciende su
 * reloj (iniciarHeartbeat, con el intervalo del bus). Una vez por frame, con su bus ya arrancado.
 * @returns {Promise<boolean>} Lo que devuelve iniciarHeartbeat
 */
export async function vigilarMisIframes() {
    await registrarControlador(TIPOS_MENSAJE.SISTEMA.HIJO_PREPARADO, (mensaje) => contestarHijoPreparado(mensaje));
    await registrarControlador(TIPOS_MENSAJE.SISTEMA.HIJO_LISTO, (mensaje) => confirmarHijoListo(mensaje));
    await registrarControlador(TIPOS_MENSAJE.SISTEMA.HEARTBEAT_RESPONSE, (mensaje) => procesarHeartbeatResponse(mensaje));
    return iniciarHeartbeat();
}

/**
 * Procesa la respuesta al latido de un hijo (`{ latido, timestamp, sano, problemas }`, la del bus: contestarLatido).
 *
 * - La respuesta a un latido de antes de su última recarga es del iframe anterior: no cuenta.
 * - Sano: la cuenta de latidos sin respuesta vuelve a cero, y como quien contesta ya hizo el apretón de manos (el latido
 *   solo va a quien lo hizo), también la de recargas seguidas: su gracia vuelve a la base.
 * - No sano: cuenta como no contestar (la cuenta no vuelve a cero, y al tercero seguido se recarga), y la consola dice
 *   qué le falta, una vez cada vez que cambia.
 * @param {Object} mensaje - Mensaje HEARTBEAT_RESPONSE
 */
export function procesarHeartbeatResponse(mensaje) {
    const registro = iframesRegistrados.get(mensaje?.origen);
    if (!registro) return;

    const { latido, sano, problemas } = mensaje.datos || {};
    if (typeof latido === 'number' && latido < registro.cargaDesde) return;
    if (sano !== true) {
        const texto = Array.isArray(problemas) && problemas.length > 0 ? problemas.join('; ') : 'sin decir qué le falta';
        if (registro.problemas !== texto) logger.error(`[mensajeria] ${registro.id} contesta al latido, pero no está entero: ${texto}`);
        registro.problemas = texto;
        return;
    }
    registro.problemas = null;
    registro.latidosSinRespuesta = 0;
    registro.recargas = 0;
}

// =====================================================
// LO QUE FALTA: LO QUE EL USUARIO HA PEDIDO Y NO HA LLEGADO
// =====================================================
//
// Cada frame lleva su lista de lo que falta (guía §31.1): lo que se está pidiendo y ya ha tenido algún
// intento fallido, y lo que se rindió y espera a volver a pedirse. Sube por el bus hasta el padre: cada frame manda la
// suya, junto con las de sus iframes, cada vez que cambia (SISTEMA.LO_QUE_FALTA). El padre, con la lista entera, enseña o
// quita el aviso de lo que no llega (alCambiarLoQueFalta). Su 🌐🔄 pide volver a pedirlo todo, y la petición baja por el
// bus hasta los nietos (SISTEMA.VOLVER_A_PEDIR). Cada frame vuelve a pedir lo suyo también al volver la red y, mientras le
// falte algo, con el ritmo de la gracia de arranque (15 s cuatro veces, y luego 30 s, 60 s y 120 s). Una sola petición en marcha por cosa: pedir lo
// que ya se está pidiendo devuelve la misma promesa. Lo que se pide de fondo (deFondo, js/utils.js) no entra.

/** Lo que se está pidiendo: id → { promesa, fallo: {clase, numero, desde}|null, alguienEspera } */
const _enMarcha = new Map();
/** Lo que se rindió: id → { reintentar, fallo: {clase, numero, desde} } */
const _pendientes = new Map();
/** Lo que falta en cada iframe propio, según su última lista: id del iframe → [{ id, clase, numero, desde }] */
const _deMisIframes = new Map();
let _alCambiar = null;
let _ultimaLista = '[]';
let _temporizadorDeReintentos = null;
let _rondasSinLlegar = 0;

/**
 * El fallo de un intento, con su clase y su número (clasificarFallo, js/utils.js) y el momento. Si nadie contesta y el
 * teléfono dice que tiene red, se pregunta a nuestra web (clasificarFalloConSonda): si ella contesta, lo que no contesta es
 * el servidor, y la clase se corrige al llegar la respuesta. El fallo es un objeto compartido por todo lo que marca (un
 * intento fallido marca todo lo que está en marcha): corregirlo lo corrige en todos.
 */
function _falloDe(error) {
    const fallo = { ...clasificarFallo(error), desde: Date.now() };
    if (fallo.clase === 'sin-red') {
        void clasificarFalloConSonda(error).then((clase) => {
            if (clase.clase === fallo.clase) return;
            Object.assign(fallo, clase);
            _cambioEnLoQueFalta();
        });
    }
    return fallo;
}

/**
 * Pide algo que el usuario necesita, y si no llega lo apunta en lo que falta. `pedir()` hace la petición entera (con
 * pedirConReintentos debajo: el plazo y los reintentos son suyos). Con el primer intento fallido, lo que se está pidiendo
 * entra en la lista (y el padre enseña el aviso); si llega, sale. Si `pedir()` se rinde, queda apuntado para volver a
 * pedirse, y la promesa rechaza con el error, para que quien llama deje la pantalla esperando. Pedir lo que ya se está
 * pidiendo devuelve la misma promesa, sin otra petición; pedir lo que se rindió lo pide otra vez. Lo que llega cuando lo
 * vuelve a pedir el bus (el 🌐🔄, la vuelta de la red o el ritmo de reintentos) y nadie espera su promesa se entrega a
 * `alLlegarTarde(resultado)`.
 * @template T
 * @param {string} id - Qué es, único en este frame: con el mismo id, una sola petición en marcha
 * @param {() => Promise<T>} pedir
 * @param {{alLlegarTarde?: (resultado: T) => void}} [opciones]
 * @returns {Promise<T>}
 */
export function conseguir(id, pedir, opciones = {}) {
    const enMarcha = _enMarcha.get(id);
    if (enMarcha) {
        enMarcha.alguienEspera = true;
        return enMarcha.promesa;
    }
    return _pedirLoQueFalta(id, pedir, opciones, true);
}

/** Una petición de conseguir(). Sin `alguienEspera` la ha pedido el bus, y lo que llega va a `alLlegarTarde`. */
function _pedirLoQueFalta(id, pedir, opciones, alguienEspera) {
    const registro = { fallo: null, alguienEspera, promesa: null };
    // En marcha antes de pedir: si `pedir()` lanza sin esperar a nada, su catch ya lo encuentra apuntado.
    _enMarcha.set(id, registro);
    registro.promesa = (async () => {
        try {
            const resultado = await pedir();
            _enMarcha.delete(id);
            _pendientes.delete(id);
            _cambioEnLoQueFalta();
            if (!registro.alguienEspera) {
                try { opciones.alLlegarTarde?.(resultado); } catch (error) { logger.error(`[mensajeria] ${componenteId}: lo que hace ${id} al llegar tarde ha fallado:`, error); }
            }
            return resultado;
        } catch (error) {
            _enMarcha.delete(id);
            _pendientes.set(id, { reintentar: () => _pedirLoQueFalta(id, pedir, opciones, false), fallo: _falloDe(error) });
            logger.error(`[mensajeria] ${componenteId}: ${id} no ha llegado; se volverá a pedir`, error);
            _cambioEnLoQueFalta();
            throw error;
        }
    })();
    return registro.promesa;
}

/**
 * Lo que falta y no se pide con conseguir(): el fichero de un elemento (lo apunta vigilarFichero, abajo), o el de quien
 * reintenta a su manera (la foto de la galería y el audio de hijo3). Se apunta con su primer fallo, con lo que hay que hacer
 * para volver a pedirlo; quitarFalta() lo quita cuando llega.
 * @param {string} id
 * @param {{reintentar: () => void, error?: *}} falta
 */
export function apuntarFalta(id, { reintentar, error = null }) {
    _pendientes.set(id, { reintentar, fallo: _falloDe(error) });
    _cambioEnLoQueFalta();
}

/**
 * Cómo va algo de este frame: 'pidiendo' mientras se pide con conseguir() (también lo que se rindió y se está volviendo a
 * pedir), 'falta' si se rindió o está apuntado con apuntarFalta(), y null si no falta. Lo lee quien apaga lo que depende de
 * ello mientras no llega (el botón de retos del padre).
 * @param {string} id
 * @returns {'pidiendo'|'falta'|null}
 */
export function estadoDe(id) {
    if (_enMarcha.has(id)) return 'pidiendo';
    if (_pendientes.has(id)) return 'falta';
    return null;
}

/** Lo apuntado con apuntarFalta() ya ha llegado. */
export function quitarFalta(id) {
    if (_pendientes.delete(id)) _cambioEnLoQueFalta();
}

/** Los ficheros vigilados: el elemento → con qué dejar de vigilarlo. */
const _vigilados = new WeakMap();

/**
 * Vigila el fichero de un <img>, un <audio> o un <video> que el usuario ha pedido. El que no llega —da `error`, o es una imagen
 * y se le acaba el plazo de todo lo que la app descarga (PLAZO_PETICION_MS), que con la red colgada no da `error`— va a lo que
 * falta, con el número de su respuesta (errorDeUnFichero, js/utils.js), y volverlo a pedir lo pide con una dirección nueva
 * (volverAPedir): con la misma, WebKit no vuelve a pedir un <img> que dio error. Al llegar, sale. Un audio o un vídeo no tiene
 * plazo: cuándo lo descarga es cosa del navegador (`preload` es una sugerencia). Si al vigilarlo ya había fallado, se apunta
 * enseguida; y vigilar otra vez el mismo elemento, con otro fichero, acaba la vigilancia de antes. Quien pide otro en el mismo
 * elemento le pone el `src` antes de vigilarlo, o le quita antes el que tenía: si no, el fallo del de antes, o su llegada,
 * contaría como del nuevo.
 * @param {string} id - Qué es, único en este frame
 * @param {HTMLImageElement|HTMLMediaElement} elemento
 * @param {string} url
 * @param {{alFaltar?: () => void}} [opciones] - Lo que hace quien lo enseña cuando queda en lo que falta
 * @returns {() => void} Con qué dejar de vigilarlo, al cerrar su ventana o dejar su pantalla: sale también de lo que falta
 */
export function vigilarFichero(id, elemento, url, { alFaltar } = {}) {
    _vigilados.get(elemento)?.();
    const esImagen = elemento.tagName === 'IMG';
    const cuandoLlega = esImagen ? 'load' : 'loadedmetadata';
    const haFallado = () => (esImagen
        ? Boolean(elemento.getAttribute('src')) && elemento.complete && elemento.naturalWidth === 0
        : elemento.error !== null);
    const haLlegado = () => (esImagen
        ? elemento.complete && elemento.naturalWidth > 0
        : elemento.error === null && elemento.readyState >= elemento.HAVE_METADATA);
    // Una imagen con dueño: el padre no le pone su hueco (ponerHuecoDeImagen), que contaría como llegada.
    elemento.dataset.vvConDueno = '1';
    let vigilando = true;
    let preguntando = false;
    let plazo = null;
    const apuntar = (error) => {
        if (!vigilando || haLlegado()) return;
        apuntarFalta(id, { reintentar: () => volverAPedir(elemento, url), error });
        alFaltar?.();
    };
    const alLlegar = () => {
        clearTimeout(plazo);
        quitarFalta(id);
    };
    const alFallar = async () => {
        clearTimeout(plazo);
        if (preguntando) return;
        preguntando = true;
        const error = await errorDeUnFichero(url);
        preguntando = false;
        apuntar(error);
    };
    elemento.addEventListener(cuandoLlega, alLlegar);
    elemento.addEventListener('error', alFallar);
    if (haFallado()) void alFallar();
    else if (esImagen && !haLlegado()) plazo = setTimeout(() => apuntar(errorDePlazo(url, PLAZO_PETICION_MS)), PLAZO_PETICION_MS);
    const dejar = () => {
        if (!vigilando) return;
        vigilando = false;
        clearTimeout(plazo);
        elemento.removeEventListener(cuandoLlega, alLlegar);
        elemento.removeEventListener('error', alFallar);
        if (_vigilados.get(elemento) === dejar) _vigilados.delete(elemento);
        quitarFalta(id);
    };
    _vigilados.set(elemento, dejar);
    return dejar;
}

/** Vigila (vigilarFichero) cada imagen de `imagenes` que tiene dirección, como `<nombre>-1`, `<nombre>-2`…; devuelve con qué dejar de vigilarlas. */
export function vigilarImagenes(nombre, imagenes) {
    const dejares = [...imagenes].filter((imagen) => imagen.getAttribute('src'))
        .map((imagen, i) => vigilarFichero(`${nombre}-${i + 1}`, imagen, imagen.getAttribute('src')));
    return () => dejares.forEach((dejar) => dejar());
}

/**
 * Vuelve a pedir todo lo que se rindió en este frame (lo que ya se está pidiendo no se pide otra vez) y, con `aLosIframes`,
 * vuelve a cargar los iframes propios que no consiguen arrancar (reintentarArranques) y pide a sus iframes que hagan lo mismo
 * con lo suyo. Lo piden el 🌐🔄 del aviso (en el padre, con los iframes), la vuelta de la red y el ritmo de reintentos de
 * este frame (solo lo propio: cada frame tiene los suyos).
 */
export function volverAPedirTodo({ aLosIframes = true } = {}) {
    for (const [id, pendiente] of [..._pendientes]) {
        if (_enMarcha.has(id)) continue;
        try { void Promise.resolve(pendiente.reintentar()).catch(() => { /* si vuelve a fallar, lo apunta quien lo pide, y el aviso de lo que falta sigue */ }); } catch (error) { logger.error(`[mensajeria] ${componenteId}: volver a pedir ${id} ha fallado:`, error); }
    }
    if (aLosIframes) reintentarArranques('se pide volver a pedirlo todo');
    if (aLosIframes && iframesRegistrados.size > 0) void enviarMensaje({ destino: 'broadcast', tipo: TIPOS_MENSAJE.SISTEMA.VOLVER_A_PEDIR, datos: {} });
}

/**
 * Pone `idioma` en el documento de este frame (`lang`: la variante de cada carácter chino o japonés, css/textos.css, y lo
 * que leen los lectores de pantalla) y se lo manda a sus iframes (SISTEMA.IDIOMA), que hacen lo mismo con los suyos. Lo
 * llama el padre al cambiar el idioma de la aventura; lo que cada frame muestra en ese idioma lo vuelve a pedir el padre
 * (guía §10.24, BC-12m). Devuelve si lo ha cambiado: sin idioma, no cambia nada y lo dice.
 */
export function cambiarIdioma(idioma) {
    if (!idioma || typeof idioma !== 'string') {
        logger.error(`[mensajeria] ${componenteId}: cambiarIdioma sin idioma (${idioma}): no se cambia`);
        return false;
    }
    document.documentElement.lang = idioma;
    if (iframesRegistrados.size > 0) void enviarMensaje({ destino: 'broadcast', tipo: TIPOS_MENSAJE.SISTEMA.IDIOMA, datos: { idioma } });
    return true;
}

/**
 * Lo que falta en este frame y en sus iframes: [{ id, clase, numero, desde }]; los de un iframe, con su nombre delante. Lo
 * que se rindió y se está volviendo a pedir sale una vez, con su fallo más reciente.
 */
export function loQueFalta() {
    const lista = [];
    for (const [id, pendiente] of _pendientes) lista.push({ id, ...(_enMarcha.get(id)?.fallo ?? pendiente.fallo) });
    for (const [id, registro] of _enMarcha) if (registro.fallo && !_pendientes.has(id)) lista.push({ id, ...registro.fallo });
    for (const [iframe, suyos] of _deMisIframes) {
        if (!iframesRegistrados.has(iframe)) continue;
        for (const falta of suyos) lista.push({ ...falta, id: `${iframe}/${falta.id}` });
    }
    return lista;
}

/** Solo en el padre: quien enseña o quita el aviso, con la lista entera cada vez que cambia. */
export function alCambiarLoQueFalta(oyente) {
    _alCambiar = oyente;
    if (_ultimaLista !== '[]') oyente(JSON.parse(_ultimaLista));
}

/**
 * La lista ha podido cambiar: arma o para el ritmo de reintentos de lo propio y, si la lista es otra (o con `forzar`), la
 * manda a la ventana de arriba, o en el padre, a quien enseña el aviso.
 */
function _cambioEnLoQueFalta({ forzar = false } = {}) {
    const lista = loQueFalta();
    const texto = JSON.stringify(lista);
    if (_pendientes.size > 0 && !_temporizadorDeReintentos) {
        _temporizadorDeReintentos = setTimeout(_rondaDeReintentos, graciaDeArranque(_rondasSinLlegar));
    } else if (_pendientes.size === 0 && _temporizadorDeReintentos) {
        clearTimeout(_temporizadorDeReintentos);
        _temporizadorDeReintentos = null;
        _rondasSinLlegar = 0;
    }
    if (texto === _ultimaLista && !forzar) return;
    _ultimaLista = texto;
    if (ventanaPadre) void enviarMensaje({ destino: 'padre', tipo: TIPOS_MENSAJE.SISTEMA.LO_QUE_FALTA, datos: { faltan: lista } });
    else {
        try { _alCambiar?.(lista); } catch (error) { logger.error('[mensajeria] Quien enseña el aviso de lo que falta ha fallado:', error); }
    }
}

function _rondaDeReintentos() {
    _temporizadorDeReintentos = null;
    _rondasSinLlegar += 1;
    volverAPedirTodo({ aLosIframes: false });
    _cambioEnLoQueFalta();
}

if (globalThis.window !== undefined) {
    // Cada intento fallido de lo que pide el usuario (pedirConReintentos, salvo lo de fondo) pone en la lista lo que se está
    // pidiendo en este frame: el aviso sale con el primero, sin esperar a que se agoten los reintentos. Sin saber de cuál de
    // las peticiones en marcha es el intento, las marca todas: las que llegan salen enseguida.
    escucharIntentosFallidos((error) => {
        if (_enMarcha.size === 0) return;
        const fallo = _falloDe(error);
        for (const registro of _enMarcha.values()) registro.fallo = fallo;
        _cambioEnLoQueFalta();
    });
    // Vuelve la red: lo que falta en este frame se pide otra vez enseguida. Cada iframe recibe su propio `online`.
    globalThis.addEventListener('online', () => volverAPedirTodo({ aLosIframes: false }));
}

// =====================================================
// LA PUBLICACIÓN DEL BUS
// Una sola vez, al cargarse el módulo, antes de inicializarlo: el objeto es el mismo durante toda la vida de la página, así que
// quien lo toma una vez (`const bus = globalThis.mensajeria`, en el padre) lo tiene para siempre.
// =====================================================
exponerAPIGlobal();
logger.info('[mensajeria] API expuesta globalmente (pre-inicialización)');