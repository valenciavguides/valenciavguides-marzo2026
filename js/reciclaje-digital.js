/**
 * reciclaje-digital.js - Limpieza total de datos de aventura
 *
 * limpiarDatosAventura() borra localStorage, sessionStorage, las cachés del Service Worker y desregistra el SW. Cierra el final
 * de una aventura (js/pantallas-del-final.js): al elegir una de sus dos salidas, o tras dos horas sin que nadie lo toque.
 */

import logger from './logger.js';

/**
 * Borra las cachés del service worker, una a una, y lo apunta en el registro. Un fallo se dice y no detiene la limpieza.
 */
async function _limpiarCaches(logPrefix) {
    if (!('caches' in globalThis)) return;
    try {
        const cacheNames = await caches.keys();
        let totalDeleted = 0;
        for (const cacheName of cacheNames) {
            const deleted = await caches.delete(cacheName);
            if (deleted) {
                totalDeleted++;
                logger.info(`${logPrefix} ♻️ Caché eliminada: ${cacheName}`);
            }
        }
        logger.info(`${logPrefix} ♻️ ${totalDeleted} cachés eliminadas del Service Worker`);
    } catch (e) {
        logger.warn(`${logPrefix} Error eliminando cachés:`, e);
    }
}

/**
 * Limpia el dispositivo por completo (reciclaje digital total)
 * @param {string} motivo - Razón de la limpieza (para logging)
 * @returns {Promise<Object>} Resultado de la operación
 */
export async function limpiarDatosAventura(motivo) {
    const logPrefix = '[RECICLAJE_DIGITAL]';

    try {
        logger.info(`${logPrefix} 🗑️ Iniciando limpieza TOTAL del dispositivo. Motivo: ${motivo}`);

        // ========================================
        // 1. BORRAR EL localStorage COMPLETO
        // ========================================
        if (globalThis.almacen.local.vaciar()) logger.info(`${logPrefix} ♻️ localStorage VACIADO COMPLETAMENTE`);

        // ========================================
        // 2. BORRAR EL sessionStorage COMPLETO
        // ========================================
        if (globalThis.almacen.sesion.vaciar()) logger.info(`${logPrefix} ♻️ sessionStorage VACIADO COMPLETAMENTE`);

        // ========================================
        // 3. ELIMINAR TODAS LAS CACHÉS DEL SERVICE WORKER
        // ========================================
        await _limpiarCaches(logPrefix);

        // ========================================
        // 4. DESREGISTRAR EL SERVICE WORKER (radical pero necesario)
        // ========================================
        if ('serviceWorker' in navigator) {
            try {
                const registrations = await navigator.serviceWorker.getRegistrations();
                for (const registration of registrations) {
                    await registration.unregister();
                    logger.info(`${logPrefix} ♻️ Service Worker desregistrado`);
                }
            } catch (e) {
                logger.warn(`${logPrefix} Error desregistrando SW:`, e);
            }
        }

        logger.info(`${logPrefix} ✅✅✅ LIMPIEZA TOTAL COMPLETADA`);
        logger.info(`${logPrefix} 📱 Dispositivo completamente limpio. Huella digital = 0 bytes`);

        return {
            exito: true,
            motivo,
            timestamp: new Date().toISOString()
        };

    } catch (error) {
        logger.error(`${logPrefix} ❌ Error durante limpieza total:`, error);
        return {
            exito: false,
            motivo,
            error: error.message
        };
    }
}
