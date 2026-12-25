/**
 * El cambio de modo del padre
 * @module App
 * @version 1.0.0
 *
 * IMPORTANTE — lógica dividida:
 * Este módulo exporta las funciones que orquestan el cambio de modo
 * (actualizarInterfazModo y manejarCambioModo) y registra sus acuses
 * (SISTEMA.CAMBIO_MODO_ENTENDIDO y SISTEMA.CAMBIO_MODO_EFECTUADO).
 *
 * Los demás controladores del padre están en codigo-padre.html: en Script 1,
 * los que nombra su cabecera, y todos los demás (los de la aventura y
 * SISTEMA.ERROR), en Script 2.
 */

import * as bus from './mensajeria.js';
import { TIPOS_MENSAJE, MODOS } from './constants.js';
import logger from './logger.js';
import { generarIdUnico, retryUntilAvailable } from './utils.js';

// Los hijos que han contestado al cambio de modo en curso: los handlers de CAMBIO_MODO_ENTENDIDO/EFECTUADO, registrados
// una sola vez, apuntan aquí a cada hijo cuya respuesta lleva el mensajeId de ese cambio (_mensajeIdModoEnCurso); una que
// llega tarde de un cambio anterior no cuenta para este. Se vacían al empezar y al acabar cada actualizarInterfazModo().
const _respuestasEntendidoActual = new Set();
const _respuestasEfectuadoActual = new Set();
let _mensajeIdModoEnCurso = null;

async function _registrarHandlersModo() {
    const apuntar = (respuestas, tipo) => async (msg) => {
        if (msg.datos?.mensajeId !== _mensajeIdModoEnCurso) {
            logger.debug(`[actualizarInterfazModo] ${tipo} de ${msg.origen} para otro cambio de modo (${msg.datos?.mensajeId}): no cuenta`);
            return;
        }
        respuestas.add(msg.origen);
        logger.debug(`[actualizarInterfazModo] ${tipo} recibido de ${msg.origen}`);
    };
    await bus.registrarControlador(TIPOS_MENSAJE.SISTEMA.CAMBIO_MODO_ENTENDIDO, apuntar(_respuestasEntendidoActual, 'ENTENDIDO'));
    await bus.registrarControlador(TIPOS_MENSAJE.SISTEMA.CAMBIO_MODO_EFECTUADO, apuntar(_respuestasEfectuadoActual, 'EFECTUADO'));
    logger.debug('[APP] Handlers ENTENDIDO/EFECTUADO registrados');
}
// Una sola vez, al cargarse este módulo: el primer cambio de modo llega mucho después (tras la activación).
_registrarHandlersModo()
    .catch((e) => logger.error('[APP] No se han podido registrar los handlers de ENTENDIDO/EFECTUADO:', e?.message || e));

// Estado global en codigo-padre.html

// ==================== FUNCIONES AUXILIARES ====================

// Helper: wrap a promise with a conservative timeout that resolves to null on timeout.
//
// El temporizador se cancela en cuanto la promesa se resuelve o se rechaza. Sin ese
// clearTimeout, `Promise.race` deja el `setTimeout` vivo aunque ya haya ganado la
// promesa real, y su callback acaba escribiendo un `[withTimeout] ... timed out`
// que es FALSO: la operación había terminado a tiempo (un cambio de modo que dura
// 113 ms deja igualmente tres avisos de "timed out after 15000ms" quince segundos
// después). No rompía nada — el valor bueno ya se había usado — pero convertía el
// log en una fuente de alarmas inventadas justo donde se va a mirar para diagnosticar
// cualquier otra cosa. `.finally()` propaga el rechazo igual que antes.
function withTimeout(promise, ms = 5000, desc = 'operation') {
    let timeoutId = null;
    const temporizador = new Promise(resolve => {
        timeoutId = setTimeout(() => {
            logger.warn(`[withTimeout] ${desc} timed out after ${ms}ms`);
            resolve(null);
        }, ms);
    });
    return Promise.race([promise, temporizador]).finally(() => clearTimeout(timeoutId));
}

// ============================================================
// Este modulo no arranca nada por su cuenta: no tiene funcion de inicializacion.
// Cada componente (el padre y cada hijo) registra sus controladores y hace su
// arranque dentro de su propio HTML — el del padre es inline en su Script 1.
// Lo que sale de aqui son utilidades que el padre importa.
// ============================================================

/**
 * Actualiza la interfaz de modo para todos los hijos inicializados
 * @param {Object} estado - Estado global de la aplicación
 * @param {string} modo - Nuevo modo ('casa' o 'aventura')
 */
export async function actualizarInterfazModo(estado, modo) {
    if (!estado) return;

    const hijosList = Array.from(estado.hijosInicializados);
    logger.info(`[actualizarInterfazModo] Protocolo bidireccional: cambio de modo '${modo}' a ${hijosList.length} hijos`);

    // Quién ha contestado ENTENDIDO y quién EFECTUADO en el cambio en curso: dos Set, los que llenan los
    // handlers persistentes (registrados una sola vez). Se vacían al empezar cada cambio.
    _respuestasEntendidoActual.clear();
    _respuestasEfectuadoActual.clear();
    const mensajeId = generarIdUnico('modo');
    _mensajeIdModoEnCurso = mensajeId;

    try {
        // 1. Enviar CAMBIO_MODO a todos los hijos
        logger.info(`[actualizarInterfazModo] Enviando CAMBIO_MODO a todos los hijos...`);
        await Promise.all(hijosList.map((hijoId) => bus.enviarMensaje({
            destino: hijoId,
            tipo: TIPOS_MENSAJE.SISTEMA.CAMBIO_MODO,
            datos: { modo, mensajeId }
        })));

        // 2. Esperar ENTENDIDO de todos (max 5s)
        logger.info(`[actualizarInterfazModo] Esperando ENTENDIDO de ${hijosList.length} hijos...`);
        await esperarRespuestas(_respuestasEntendidoActual, hijosList, 5000, 'ENTENDIDO');

        // 3. Esperar EFECTUADO de todos (max 10s)
        logger.info(`[actualizarInterfazModo] Esperando EFECTUADO de ${hijosList.length} hijos...`);
        await esperarRespuestas(_respuestasEfectuadoActual, hijosList, 10000, 'EFECTUADO');

        logger.success(`[actualizarInterfazModo] ✅ Protocolo bidireccional completado para modo '${modo}'`);

    } finally {
        // Los handlers se quedan registrados: sin cambio en curso, ninguna respuesta cuenta.
        if (_mensajeIdModoEnCurso === mensajeId) _mensajeIdModoEnCurso = null;
        _respuestasEntendidoActual.clear();
        _respuestasEfectuadoActual.clear();
    }
}

// Espera las respuestas de todos los hijos, con plazo: comprueba al empezar y cada 100 ms hasta `timeoutMs`, por
// retryUntilAvailable (js/utils.js). Agotado el plazo, la consola dice quién no contestó.
async function esperarRespuestas(respondieron, hijosEsperados, timeoutMs, tipoRespuesta) {
    const inicio = Date.now();
    const intervalo = 100;
    const todosRespondieron = await retryUntilAvailable(() => hijosEsperados.every((hijo) => respondieron.has(hijo)),
        { maxIntentos: Math.max(1, Math.ceil(timeoutMs / intervalo)), intervalo });
    if (todosRespondieron) {
        logger.info(`[esperarRespuestas] Todos los hijos respondieron ${tipoRespuesta} en ${Date.now() - inicio}ms`);
        return;
    }
    const noRespondieron = hijosEsperados.filter((hijo) => !respondieron.has(hijo));
    logger.warn(`[esperarRespuestas] Timeout esperando ${tipoRespuesta} de: ${noRespondieron.join(', ')}`);
}

// Al entrar en AVENTURA, la interfaz no se pone al día hasta que los hijos que vigila el supervisor del bus han completado el
// apretón de manos, como mucho ESPERA_HIJOS_AVENTURA_MS. Pasado el plazo sigue sin el que falte, y la consola dice quién es:
// a ese hijo lo sigue recuperando el supervisor, sin tope (lo recarga con una gracia creciente, guía §2.7), y al conectarse
// recibe el modo vigente en la confirmación de su apretón de manos (`modoInicial`). Nada se queda esperándolo.
// La parada por defecto no se elige aquí: la elige un solo sitio, ensureDefaultParada() del padre, que no hace nada si ya hay
// un elemento en curso (un segundo camino aquí activaba la parada de inicio en cada vuelta a AVENTURA desde CASA).
const ESPERA_HIJOS_AVENTURA_MS = 10_000;
async function _esperarHijosAlEntrarEnAventura() {
    try {
        const { listos, faltan } = await bus.esperarHijosListos(ESPERA_HIJOS_AVENTURA_MS);
        if (listos) {
            logger.info('[APP][CAMBIO_MODO] Los hijos están listos para AVENTURA');
            return;
        }
        const quienes = faltan.map((f) => `${f.id} (cargando desde hace ${Math.round(f.cargandoDesdeMs / 1000)} s; recargas seguidas: ${f.recargas})`).join(', ');
        logger.warn(`[APP][CAMBIO_MODO] Al entrar en AVENTURA, ${ESPERA_HIJOS_AVENTURA_MS / 1000} s sin el apretón de manos de ${quienes}. La interfaz se pone al día sin esperar más: el supervisor del bus sigue recuperando a quien falta y, al conectarse, recibe el modo AVENTURA.`);
    } catch (e) {
        logger.error('[APP][CAMBIO_MODO] La espera a los hijos al entrar en AVENTURA ha fallado; la interfaz se pone al día igualmente:', e);
    }
}

async function _notificarErrorCambioModo(mensaje, errorMsg, error, modo) {
    // Solo a otro frame. Un cambio de modo que el padre se despacha a sí mismo ya devuelve el
    // fallo a quien lo despachó (el resultado de despacharLocal), y enviárselo por el bus no
    // saldría. Sin `origen` no hay a quién contestar.
    if (!mensaje?.origen || mensaje.origen === 'padre') return;
    await bus.enviarMensaje({
        destino: mensaje.origen,
        tipo: TIPOS_MENSAJE.SISTEMA.ERROR,
        datos: {
            codigo: 'ERROR_CAMBIO_MODO',
            mensaje: errorMsg,
            detalles: error.message,
            modoSolicitado: modo
        }
    });
}

/**
 * Maneja los cambios de modo en la aplicación. La llama solo _hdl_SISTEMA_CAMBIO_MODO (codigo-padre.html), que
 * comprueba el modo al entrar. Este controlador se encarga de:
 * - Actualizar el estado global
 * - Limpiar los recursos del modo que se deja
 * - Notificar a los componentes afectados
 *
 * @param {Object} estado - Estado global de la aplicación
 * @param {Object} mensaje - El mensaje de cambio de modo
 * @param {string} mensaje.origen - Origen del mensaje
 * @param {Object} mensaje.datos - Datos del cambio de modo
 * @param {string} mensaje.datos.modo - Nuevo modo a establecer, ya comprobado (CASA o AVENTURA)
 * @returns {Promise<Object>} Resultado de la operación
 */
export async function manejarCambioModo(estado, mensaje) {
    const logPrefix = `[SISTEMA.CAMBIO_MODO][${mensaje.origen}]`;
    const timestamp = Date.now();

    // El modo llega comprobado: lo comprueba al entrar _hdl_SISTEMA_CAMBIO_MODO, la única puerta del cambio de modo.
    const { modo: modoPedido } = mensaje.datos;

    try {
        // 1. ¿Ya estamos en ese modo?
        // Sin fallback a CASA: el modo arranca en null (sin decidir), y con el fallback
        // antiguo la primera transición real hacia CASA se confundía con "ya estamos ahí".
        const modoActual = estado.modo?.actual ?? null;
        if (modoPedido === modoActual) {
            // "El padre ya cree estar en ese modo" NO significa "todos los hijos lo saben". Quien llama
            // (_hdl_SISTEMA_CAMBIO_MODO) lee exito:true como "todo aplicado" y sigue con la restauración del progreso y la
            // sesión: si la propagación no se repitiera aquí, un hijo que no recibió el cambio se quedaría en el modo anterior
            // sin que nada lo delatara (actualizarInterfazModo es la única fuente de verdad de la UI de los hijos). Se omiten
            // la limpieza de recursos y el registro de un cambio de modo que no ha ocurrido.
            logger.info(`${logPrefix} Modo ya establecido a '${modoPedido}' — resincronizando hijos sin repetir efectos`);
            let resincronizado = false;
            try {
                await withTimeout(actualizarInterfazModo(estado, modoPedido), 15000, 'actualizarInterfazModo(resync)');
                resincronizado = true;
            } catch (errResync) {
                logger.warn(`${logPrefix} Resincronización de hijos falló: ${errResync?.message}`);
            }
            return { exito: true, cambiado: false, resincronizado, modoActual };
        }

        // 2. Dejar en el registro que empieza
        logger.info(`${logPrefix} Iniciando cambio de modo '${modoActual}' a '${modoPedido}'`, {
            origen: mensaje.origen,
            timestamp: new Date(timestamp).toISOString()
        });

        // El bloqueo de cambios concurrentes (estado.sistema.cambiandoModo) ya lo aplica
        // _hdl_SISTEMA_CAMBIO_MODO (codigo-padre.html) ANTES de llamar a esta función, cubriendo
        // toda la secuencia (congelado→este cambio→restauración) — poner/quitar la misma
        // bandera aquí también reabriría exactamente la ventana sin proteger que ese guard
        // exterior cierra: este cuerpo terminaría y resetearía cambiandoModo=false antes de
        // que la restauración de progreso real (posterior a esta función) llegara a ejecutarse.

        // OPTIMISTIC UPDATE: el modo se fija aquí, antes de la primera espera de esta función. De eso depende la petición
        // del GPS de _hdl_SISTEMA_CAMBIO_MODO, hecha justo antes de llamarla: si el GPS falla, su aviso encuentra el modo
        // ya puesto (spec 299, GP-3).
        try {
            estado.modo = estado.modo || {};
            estado.modo.actual = modoPedido;
        } catch (e) {
            logger.warn(`${logPrefix} No se pudo aplicar optimistic update:`, e?.message);
        }

        // Limpiar los recursos del modo que se deja, justo después de fijar el nuevo
        try {
            limpiarRecursosPorModo(estado, modoPedido);
            logger.info(`${logPrefix} Recursos limpiados inmediatamente después del cambio de modo`);
        } catch (errorLimpieza) {
            logger.warn(`${logPrefix} Error limpiando recursos:`, errorLimpieza);
            // No bloquear el cambio de modo por errores de limpieza
        }

        try {
            // El cambio de modo no se anuncia a los hijos al empezar con un mensaje propio: cada uno recibe el modo por
            // SISTEMA.CAMBIO_MODO (paso 9 de la lavadora).

            // 3. Al entrar en AVENTURA, esperar a los hijos antes de actualizar la interfaz
            if (modoPedido === MODOS.AVENTURA) await _esperarHijosAlEntrarEnAventura();

            // 4. Actualizar interfaz según el modo (no bloquear>5s por interfaz)
            const hijosInicializados = Array.from(estado.hijosInicializados);
            logger.info(`${logPrefix} Iniciando actualización de interfaz para ${hijosInicializados.length} hijos: ${hijosInicializados.join(', ')}`);
            await withTimeout(actualizarInterfazModo(estado, modoPedido), 15000, 'actualizarInterfazModo');

            // El mapa no se toca aquí: lo vacía y le devuelve la vista por defecto manejarCambioModoMapa()
            // (js/funciones-mapa.js), que _hdl_SISTEMA_CAMBIO_MODO llama antes que a esta función.

            // Al terminar, como al empezar, el cambio no se anuncia a los hijos con un mensaje propio (paso 9 de la lavadora).

            // 5. Registrar éxito
            logger.info(`${logPrefix} Cambio de modo completado exitosamente`, {
                modoAnterior: modoActual,
                modoNuevo: modoPedido,
                duracion: `${Date.now() - timestamp}ms`
            });

            return {
                exito: true,
                cambiado: true,
                modoAnterior: modoActual,
                modoActual: modoPedido,
                timestamp
            };

        } catch (errorCambio) {
            const errorMsg = `Error durante el cambio de modo: ${errorCambio.message}`;
            logger.error(`${logPrefix} ${errorMsg}`, {
                error: errorCambio,
                stack: errorCambio.stack,
                modoActual,
                modoSolicitado: modoPedido
            });

            // Intentar restaurar el estado anterior
            try {
                await restaurarEstadoModoAnterior(estado, modoActual, modoPedido, errorMsg);
            } catch (errorRestauracion) {
                logger.error(`${logPrefix} Error al restaurar el modo anterior: ${errorRestauracion.message}`, {
                    error: errorRestauracion,
                    modoActual,
                    modoFallido: modoPedido
                });
            }

            return {
                exito: false,
                error: errorMsg,
                modoActual: estado.modo?.actual,
                modoAnterior: modoActual
            };
        }

    } catch (error) {
        const errorMsg = `Error al procesar el cambio de modo: ${error.message}`;
        logger.error(`${logPrefix} ${errorMsg}`, {
            error: error.message,
            stack: error.stack,
            modoSolicitado: modoPedido,
            mensajeOriginal: mensaje
        });

        // Notificar error sin causar bucle
        await _notificarErrorCambioModo(mensaje, errorMsg, error, modoPedido);

        return {
            exito: false,
            error: errorMsg,
            modoActual: estado.modo?.actual
        };
    }
}

/**
 * Limpia recursos específicos según el modo
 * @private
 * @param {Object} estado - Estado global de la aplicación
 * @param {string} modo - El modo al que se pasa
 */
function limpiarRecursosPorModo(estado, modo) {
    try {
        logger.info(`[APP][LIMPIAR_RECURSOS] Iniciando limpieza completa para cambio a modo '${modo}'`);
        // Resetear el estado de navegación para "empezar de nuevo"
        logger.info(`[APP][LIMPIAR_RECURSOS] Reseteando estado para cambio a modo '${modo}'`);

        // Resetear selecciones previas
        estado.elementoActual = null;

        // Resetear estado GPS — NUNCA tocar aquí estado.gps.activo ni estado.gps.watchId.
        // watchPosition() se enciende en P15 (una sesión reanudada, con su primer cambio a AVENTURA)
        // y no se apaga al cambiar de modo (ver docs/GUIA-COMPLETA.md §2.6 y §11, «Fuente única de
        // verdad del estado GPS») — el modo solo decide qué se hace con cada lectura (solo en
        // AVENTURA viaja a hijo2 la distancia al elemento, en
        // funciones-mapa.js:procesarPosicionGPSParaAventura), no si el sensor está encendido.
        // Poner watchId/activo a false aquí mentía sobre el estado real: el watch nativo
        // seguía vivo y disparando _watchPositionSuccess de fondo, pero activarGPS() usa
        // exactamente `estado.gps.activo && estado.gps.watchId !== null` para decidir si ya hay
        // uno corriendo — con watchId a null, la siguiente activación (reentrar en AVENTURA)
        // no reconocía el watch existente y arrancaba un SEGUNDO watchPosition en paralelo,
        // sin poder cancelar nunca el primero (su id ya se había perdido). Cada vuelta
        // CASA↔AVENTURA sin este fix sumaba un watch más, todos escribiendo sobre el mismo
        // estado.gps y mandando ACTUALIZAR_ESTADO duplicados a hijo2.
        estado.gps = estado.gps || {};
        estado.gps.posicionUsuario = null;

        logger.debug(`[APP][LIMPIAR_RECURSOS] Estado de navegación reseteado`);

        // Limpiar overlays activos (imágenes, videos)
        if (globalThis.cerrarImagenOverlay) {
            try {
                globalThis.cerrarImagenOverlay();
                logger.debug(`[APP][LIMPIAR_RECURSOS] Overlay de imagen cerrado`);
            } catch (e) {
                logger.warn(`[APP][LIMPIAR_RECURSOS] Error cerrando overlay de imagen:`, e);
            }
        }

        if (globalThis.cerrarVideoOverlay) {
            try {
                globalThis.cerrarVideoOverlay();
                logger.debug(`[APP][LIMPIAR_RECURSOS] Overlay de video cerrado`);
            } catch (e) {
                logger.warn(`[APP][LIMPIAR_RECURSOS] Error cerrando overlay de video:`, e);
            }
        }

        logger.info(`[APP][LIMPIAR_RECURSOS] Limpieza completa para modo ${modo} finalizada`);

    } catch (error) {
        logger.error('Error en limpieza de recursos por modo:', {
            error: error.message,
            stack: error.stack,
            modo
        });
        throw error; // Relanzar para manejarlo en el flujo principal
    }
}

/**
 * Restaura el estado anterior después de un fallo en el cambio de modo
 * @private
 * @param {Object} estado - Estado global de la aplicación
 */
async function restaurarEstadoModoAnterior(estado, modoAnterior, modoFallido, motivo) {
    // Restaurar el modo anterior
    if (estado.modo) {
        estado.modo.actual = modoAnterior;
    }

    // La restauración del modo tampoco se anuncia a los hijos con un mensaje propio (paso 9 de la lavadora; ver las
    // notas gemelas en manejarCambioModo()).

    // Actualizar la interfaz
    await actualizarInterfazModo(estado, modoAnterior);

    logger.warn(`Modo restaurado a '${modoAnterior}' después de fallo al cambiar a '${modoFallido}'`, {
        motivo
    });
}

// Quien avisa de que un hijo esta listo es SISTEMA.HIJO_PREPARADO; su handler vive en
// codigo-padre.html. En este fichero no hay ningun handler de inicializacion.

// La coordinación entre hijos no vive en este módulo: la hacen los controladores del padre, en
// codigo-padre.html (en Script 1, los que nombra su cabecera; los demás, en Script 2).
