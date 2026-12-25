import logger from './logger.js';

// Simple lock implementation for browser compatibility (no async-mutex dependency)
class SimpleMutex {
  constructor() {
    this.lock = Promise.resolve(); // inicialización intencional del mutex
  }

  async runExclusive(fn) {
    const prevLock = this.lock;
    let resolve;
    this.lock = new Promise(r => resolve = r);
    await prevLock;
    try {
      return await fn();
    } finally {
      resolve();
    }
  }
}

// Un mutex para el registro de controladores y otro para el reloj del supervisor. `script2Listo` no lleva: es un booleano que
// se escribe una vez y se lee con `getEstado()`. `hijosListosPromises` tampoco (ver crearPromiseHijoListo).
const mutexes = {
  controladores: new SimpleMutex(),
  heartbeat: new SimpleMutex(),
};

// Centralized state
const state = {
  script2Listo: false,
  controladores: new Map(),
  heartbeat: {
    activo: false,
    intervalo: null
  },
  hijosListosPromises: new Map(),
};

// Getters and setters with synchronization

export function setScript2Listo(value) {
  state.script2Listo = value;
}

/**
 * Resuelve cuando han terminado todos los registros de controladores encolados HASTA ESTE
 * MOMENTO.
 *
 * Registrar un controlador no es inmediato: `registrarControladorCentral` escribe en el mapa
 * DENTRO de `mutexes.controladores`, y cada registro espera al anterior. Quien lanza varios
 * seguidos sin `await` —Script 2 lanza decenas— sale de la llamada con los registros aun en
 * cola. MEDIDO: al marcar script2Listo justo despues, solo habia 17 de 65 controladores.
 *
 * Funciona porque SimpleMutex es FIFO: `runExclusive` fija el nuevo candado de forma
 * sincrona, antes de su primer await, asi que esta espera se pone en cola DETRAS de todos los
 * registros ya lanzados y solo resuelve cuando el ultimo de ellos ha terminado. No espera a
 * registros que se lancen despues de llamarla.
 */
export function esperarRegistrosPendientes() {
  return mutexes.controladores.runExclusive(() => true);
}

export async function getHeartbeat() {
  return await mutexes.heartbeat.runExclusive(() => _deepCopy(state.heartbeat));
}

function _deepMerge(target, source) {
  for (const key in source) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key]) && !(source[key] instanceof Set) && !(source[key] instanceof Map)) {
      if (!target[key]) target[key] = {};
      _deepMerge(target[key], source[key]);
    } else {
      target[key] = source[key];
    }
  }
}

export async function updateHeartbeat(updates) {
  await mutexes.heartbeat.runExclusive(() => {
    _deepMerge(state.heartbeat, updates);
  });
}

// Sistema de eventos para HIJO_LISTO
//
// La lista de los hijos que han hecho el apretón de manos (HIJO_LISTO) desde su última carga es una sola: la del estado del
// padre, `globalThis.estadoPadre.hijosInicializados`. Este módulo la cambia —marcarHijoListo al llegar el HIJO_LISTO,
// olvidarHijoListo al cargar o recargar el iframe— y la consulta para el bus (hijoEstaListo, crearPromiseHijoListo); los demás
// lectores del padre la leen ahí mismo. Así, cuando el supervisor del bus recarga a un hijo, deja de estar listo para todos a la
// vez: el padre no le manda nada mientras vuelve, y lo que le toca se lo devuelve el padre con su HIJO_LISTO nuevo.
const _hijosListos = () => globalThis.estadoPadre.hijosInicializados;

// Sin mutex: el browser es single-threaded; Map/Set ops son atómicas en este contexto.
// La espera NO tiene plazo: dura lo que tarde el hijo en completar el apretón de manos. Si no llega, lo recupera el supervisor del
// bus (js/mensajeria.js recarga su iframe), y un plazo aquí solo dejaría sin su hijo a quien espera mientras el supervisor aún lo
// está recuperando. Quien necesite acotar la espera la acota por fuera, con Promise.race (esperarHijosListos).
export function crearPromiseHijoListo(hijoId) {
  if (_hijosListos().has(hijoId)) {
    return Promise.resolve();
  }
  if (state.hijosListosPromises.has(hijoId)) {
    return state.hijosListosPromises.get(hijoId).promise;
  }
  const entry = {};
  entry.promise = new Promise((resolve) => {
    entry.resolve = resolve;
  });
  state.hijosListosPromises.set(hijoId, entry);
  return entry.promise;
}

export function marcarHijoListo(hijoId) {
  _hijosListos().add(hijoId);
  const entry = state.hijosListosPromises.get(hijoId);
  if (entry) {
    state.hijosListosPromises.delete(hijoId);
    entry.resolve();
  }
}

// Inverso de marcarHijoListo: quien carga o recarga un iframe (el cargador del padre, `cargarHijo`, y el supervisor del bus,
// `recargarIframe`) olvida que estaba listo. Si la lista conservara el id, crearPromiseHijoListo resolvería al instante y la
// espera de un HIJO_LISTO nuevo no esperaría, el supervisor le exigiría latidos a un iframe que acaba de empezar a cargar y el
// padre le mandaría lo suyo a un documento que se está yendo.
export function olvidarHijoListo(hijoId) {
  _hijosListos().delete(hijoId);
}

// ¿Ha hecho este hijo el apretón de manos (HIJO_LISTO) desde que se cargó por última vez? Es la pregunta con que el
// bus decide qué se le exige a cada iframe supervisado: latido si lo hizo, gracia de arranque si no.
export function hijoEstaListo(hijoId) {
  return _hijosListos().has(hijoId);
}

function _deepCopy(obj) {
  if (obj === null || typeof obj !== 'object') return obj;
  if (obj instanceof Set) return new Set(obj);
  if (obj instanceof Map) return new Map(obj);
  if (Array.isArray(obj)) return obj.map(_deepCopy);
  const copy = {};
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) copy[key] = _deepCopy(obj[key]);
  }
  return copy;
}

// ==================== CENTRALIZED CONTROLLER AND MESSAGE MANAGEMENT ====================

/**
 * Guarda un controlador en el mapa. Un id repetido se queda con el primero y se dice con un error: el bus lo mira antes
 * (registrarControlador), pero dos registros seguidos del mismo tipo pasan esa mirada los dos, porque este escribe cuando le
 * toca el turno en su cola, y el segundo se para aquí.
 * @param {string} controladorId - Su id: el tipo de mensaje que atiende
 * @param {Function} handler - Su función
 * @param {Object} opciones - tipoMensaje: el tipo de mensaje que atiende, que pone el bus
 * @returns {Promise<boolean>} - true si lo ha guardado; false si el id ya estaba
 */
export async function registrarControladorCentral(controladorId, handler, opciones = {}) {
  return await mutexes.controladores.runExclusive(() => {
    if (state.controladores.has(controladorId)) {
      logger.error(`[STATE-MGR] ${controladorId} ya tiene un controlador: se queda el primero y este se ignora`);
      return false;
    }

    state.controladores.set(controladorId, {
      handler,
      opciones,
      registradoEn: Date.now(),
      activo: true
    });

    logger.debug(`[STATE-MGR] Controlador registrado: '${controladorId}' total=${state.controladores.size}`);

    return true;
  });
}

/**
 * Mapa tipo -> handler de los controladores activos: el que consulta mensajeria.js
 * NOTA: Esta versión no usa mutex, es para uso en handlers síncronos
 * @returns {Map} - Map of tipo -> handler
 */
export function getMapaControladoresSync() {
  const mapa = new Map();
  for (const [, c] of state.controladores) {
    if (!c?.activo) continue;
    const tipo = c.opciones?.tipoMensaje;
    if (tipo && !mapa.has(tipo)) {
      mapa.set(tipo, c.handler);
    }
  }
  return mapa;
}

// Initialize the state manager
export async function inicializarStateManager() {
  logger.info('✅ [STATE-MANAGER] Inicializado correctamente');

  if (globalThis.window !== undefined) {
    // Objeto API completo del state-manager
    const stateManagerAPI = {
      // Funciones de controladores
      registrarControladorCentral,
      getMapaControladoresSync,

      // Funciones de estado
      setScript2Listo,
      esperarRegistrosPendientes,
      getHeartbeat,
      updateHeartbeat,

      // Sistema de eventos para HIJO_LISTO
      crearPromiseHijoListo,
      marcarHijoListo,
      olvidarHijoListo,
      hijoEstaListo,

      // Utilidad
      getEstado: () => ({
        controladores: state.controladores.size,
        flags: {
          script2Listo: state.script2Listo
        }
      })
    };

    // Un solo nombre, con el prefijo de los demás globales del proyecto: el bus y el padre lo leen por él.
    globalThis.__vv_stateManager = stateManagerAPI;

    logger.info('[STATE-MANAGER] API expuesta en globalThis.__vv_stateManager');
  }

}
