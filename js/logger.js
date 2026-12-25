/**
 * @fileoverview Sistema de logging centralizado para ValenciaVGuides
 *
 * Cada línea tiene su nivel (LOG_LEVELS), sale por la consola con su color y se guarda en un búfer en memoria, que es lo que
 * enseña el panel de registros del padre.
 */

import { LOG_LEVELS } from './constants.js';

/**
 * Nivel actual de logging (puede ser configurado externamente): uno de LOG_LEVELS
 * @type {number}
 */
let nivelActual = LOG_LEVELS.DEBUG;

/**
 * True en cuanto alguien llama a setNivel(). A partir de ahi manda `nivelActual` y se deja
 * de mirar CONFIG: una orden explicita en runtime gana sobre el fichero de configuracion.
 * @type {boolean}
 */
let _nivelForzadoEnRuntime = false;

/**
 * Lo último que se ha escrito, en memoria: lo enseña el panel de registros del padre
 * @type {Array<Object>}
 */
const bufferLogs = [];

/**
 * Tamaño máximo del buffer de logs
 * @type {number}
 */
const MAX_BUFFER_SIZE = 500;

/**
 * Quien escucha los errores que escribe este frame (logger.escucharErrores): la captura de js/utils.js, que en un
 * iframe los sube al padre para que salgan en su panel de registros. Un oyente que falla se dice por la consola, no
 * con el logger: con él, su fallo volvería a pasar por aquí.
 * @type {Set<function(Object): void>}
 */
const _oyentesDeErrores = new Set();

function _avisarError(entrada) {
    for (const oyente of _oyentesDeErrores) {
        try { oyente(entrada); } catch (e) { console.warn('[logger] Quien escucha los errores ha fallado:', e); }
    }
}

/**
 * Los niveles que se pueden pedir: los de LOG_LEVELS, cuyo número es ya su orden. NONE es uno de ellos aunque ninguna línea
 * salga con él: setNivel() y la lectura de CONFIG validan contra este conjunto, y como es el más alto, con él no sale nada.
 * @type {Set<number>}
 */
const NIVELES = new Set(Object.values(LOG_LEVELS));

/**
 * Estilos de consola para cada nivel
 * @type {Object<string, string>}
 */
const ESTILOS = {
    [LOG_LEVELS.DEBUG]: 'color: #6c757d; font-style: italic;',
    [LOG_LEVELS.INFO]: 'color: #0d6efd;',
    [LOG_LEVELS.WARN]: 'color: #ffc107; font-weight: bold;',
    [LOG_LEVELS.ERROR]: 'color: #dc3545; font-weight: bold;'
};

/**
 * Prefijos para cada nivel
 * @type {Object<string, string>}
 */
const PREFIJOS = {
    [LOG_LEVELS.DEBUG]: '🔍',
    [LOG_LEVELS.INFO]: 'ℹ️',
    [LOG_LEVELS.WARN]: '⚠️',
    [LOG_LEVELS.ERROR]: '❌'
};

/**
 * Método de la consola de cada nivel
 * @type {Object<string, string>}
 */
const METODOS = {
    [LOG_LEVELS.DEBUG]: 'debug',
    [LOG_LEVELS.INFO]: 'info',
    [LOG_LEVELS.WARN]: 'warn',
    [LOG_LEVELS.ERROR]: 'error'
};

/**
 * Formatea un timestamp para los logs
 * @returns {string} Timestamp formateado
 */
function formatearTimestamp() {
    const ahora = new Date();
    return ahora.toISOString().replace('T', ' ').substring(0, 23);
}

/** El nivel que manda ahora: el de setNivel() si alguien lo ha llamado y, si no, el de CONFIG. Uno de LOG_LEVELS. */
function nivelEfectivo() {
    // CONFIG se consulta en CADA llamada, no una sola vez al cargarse: en el padre este módulo se ejecuta antes que `config.js`,
    // así que entonces no hay ningún nivel que leer, y se quedaría el de partida para siempre.
    if (_nivelForzadoEnRuntime) return nivelActual;
    // El de la ventana de arriba de todas, la única que lo publica (js/config.js): el padre. Desde cualquier frame, también
    // desde un nieto (el puzzle y el vídeo de introducción, dentro de otro iframe), y en el propio padre, donde `top` es su
    // ventana. Mirar hacia arriba en vez de importar `config.js` en cada frame deja UNA sola fuente del nivel para toda la
    // app. Mismo origen, así que la lectura es legal; el try/catch cubre el día en que deje de serlo.
    let configurado;
    try { configurado = globalThis.top.__vv_config?.DEBUG?.NIVEL_LOG; } catch (e) { void e; }
    return NIVELES.has(configurado) ? configurado : nivelActual;
}

/** True si una línea de ese nivel (uno de LOG_LEVELS) sale con el nivel que manda ahora. */
function debeLoguear(nivel) {
    return nivel >= nivelEfectivo();
}

/**
 * Almacena un log en el buffer
 * @param {Object} entrada - Entrada de log
 */
function almacenarEnBuffer(entrada) {
    bufferLogs.push(entrada);
    if (bufferLogs.length > MAX_BUFFER_SIZE) {
        bufferLogs.shift();
    }
}

/**
 * Función principal de logging
 * @param {number} nivel - Nivel del log: uno de LOG_LEVELS, menos NONE
 * @param {string} mensaje - Mensaje principal
 * @param {...any} args - Argumentos adicionales
 */
function log(nivel, mensaje, ...args) {
    if (!debeLoguear(nivel)) return;

    const timestamp = formatearTimestamp();
    const entrada = { timestamp, nivel, mensaje, args: args.length > 0 ? args : undefined };

    almacenarEnBuffer(entrada);
    if (nivel === LOG_LEVELS.ERROR) _avisarError(entrada);

    console[METODOS[nivel]](`%c${PREFIJOS[nivel]} [${timestamp}] ${mensaje}`, ESTILOS[nivel], ...args);
}

/**
 * Logger principal exportado
 */
const logger = {
    /**
     * Log de nivel debug
     * @param {string} mensaje - Mensaje
     * @param {...any} args - Argumentos adicionales
     */
    debug(mensaje, ...args) {
        log(LOG_LEVELS.DEBUG, mensaje, ...args);
    },

    /**
     * Log de nivel info
     * @param {string} mensaje - Mensaje
     * @param {...any} args - Argumentos adicionales
     */
    info(mensaje, ...args) {
        log(LOG_LEVELS.INFO, mensaje, ...args);
    },

    /**
     * Log de nivel warn
     * @param {string} mensaje - Mensaje
     * @param {...any} args - Argumentos adicionales
     */
    warn(mensaje, ...args) {
        log(LOG_LEVELS.WARN, mensaje, ...args);
    },

    /**
     * Log de nivel error
     * @param {string} mensaje - Mensaje
     * @param {...any} args - Argumentos adicionales
     */
    error(mensaje, ...args) {
        log(LOG_LEVELS.ERROR, mensaje, ...args);
    },

    /**
     * Log de nivel success (usa INFO con formato especial)
     * @param {string} mensaje - Mensaje
     * @param {...any} args - Argumentos adicionales
     */
    success(mensaje, ...args) {
        // Success usa INFO pero con un prefijo especial
        const mensajeConFormato = `✅ ${mensaje}`;
        log(LOG_LEVELS.INFO, mensajeConFormato, ...args);
    },

    /**
     * Establece el nivel mínimo de logging
     * @param {number} nivel - Nuevo nivel: uno de LOG_LEVELS
     */
    setNivel(nivel) {
        if (NIVELES.has(nivel)) {
            nivelActual = nivel;
            _nivelForzadoEnRuntime = true;   // una orden explicita gana sobre CONFIG
            this.info(`Nivel de log cambiado a: ${nivel}`);
        } else {
            this.warn(`Nivel de log inválido: ${nivel}`);
        }
    },

    /**
     * Obtiene el nivel actual de logging
     * @returns {number} Nivel actual: uno de LOG_LEVELS
     */
    getNivel() {
        return nivelEfectivo();
    },

    /**
     * Lo que hay en el búfer, de lo más viejo a lo último
     * @returns {Array<{timestamp: string, nivel: number, mensaje: *, args: Array|undefined}>}
     */
    getBuffer() {
        return [...bufferLogs];
    },

    /**
     * Escucha cada error que escribe este frame (los de nivel ERROR que pasan el nivel configurado), con su entrada
     * del búfer: `{ timestamp, nivel, mensaje, args }`.
     * @param {function(Object): void} oyente
     * @returns {function(): void} Con qué dejar de escuchar
     */
    escucharErrores(oyente) {
        _oyentesDeErrores.add(oyente);
        return () => _oyentesDeErrores.delete(oyente);
    },

    /**
     * Limpia el buffer de logs
     */
    limpiarBuffer() {
        bufferLogs.length = 0;
        this.debug('Buffer de logs limpiado');
    }
};

// El registro de este documento, para quien no puede importarlo: los scripts clásicos, `(globalThis.logger || console).x(…)`.
// Cada documento —el padre, cada hijo y cada nieto— tiene el suyo, y lo publica este módulo al cargarse: ninguna página lo
// escribe. Los módulos lo importan.
if (globalThis.window !== undefined) {
    globalThis.logger = logger;
}

export default logger;