/**
 * controladores-padre.js — Controladores de datos del padre (DATOS.SOLICITAR_AUDIOS y DATOS.SOLICITAR_RETOS)
 *
 * Viven aparte de codigo-padre.html, que los registra desde Script 1 (registrarControladoresDatos). De globalThis.* leen, al
 * llegar cada mensaje, lo de Script 2 que busca y entrega cada cosa: _resolverAudioData y _entregarAudio, _conseguirReto y
 * _enviarRetoMostrar.
 *
 * @module controladores-padre
 */

import { TIPOS_MENSAJE } from './constants.js';
import logger from './logger.js';

/**
 * Registra los controladores de solicitud de datos del padre.
 * @param {Function} registrarControladorSeguro - cómo registra el padre un controlador (codigo-padre.html, Script 1)
 */
export function registrarControladoresDatos(registrarControladorSeguro) {

    // ============================================================
    // CONTROLADORES: SOLICITAR_AUDIOS / SOLICITAR_RETOS
    // Patrón request-response: un hijo al que le falta un dato lo pide.
    // El padre responde con el de la aventura actual: AUDIO.REPRODUCIR_REQUEST o RETO.MOSTRAR
    // ============================================================

    // Protección pasiva por parada (ver docs/GUIA-COMPLETA.md §16): SOLICITAR_AUDIOS no reenvía la aventura completa. hijo3 pide
    // un audioId concreto, el que no tiene, y el padre busca y entrega solo ese, por las mismas dos funciones que el audio del
    // cambio de parada (_resolverAudioData y _entregarAudio, codigo-padre.html): un único camino para buscar un audio y para
    // entregarlo. La respuesta, en el acuse: { exito: true } con el audio ya en hijo3, que está esperando para ponerlo a sonar.
    registrarControladorSeguro(TIPOS_MENSAJE.DATOS.SOLICITAR_AUDIOS, async (mensaje) => {
        const logPrefix = `[PADRE][SOLICITAR_AUDIOS][${mensaje.origen}]`;
        try {
            const { audioId } = mensaje.datos || {};
            const audioData = await globalThis._resolverAudioData(audioId, logPrefix);
            if (!audioData) return { exito: false, error: 'audio_not_found' }; // lo dice _resolverAudioData
            const entregado = await globalThis._entregarAudio(audioId, audioData, logPrefix);
            if (entregado) logger.info(`${logPrefix} ✅ Audio ${audioId} entregado a ${mensaje.origen}`);
            return { exito: entregado };
        } catch (error) {
            logger.error(`${logPrefix} Error entregando el audio:`, error);
            return { exito: false, error: error.message };
        }
    });

    // Protección pasiva por parada (ver docs/GUIA-COMPLETA.md §16): SOLICITAR_RETOS no reenvía la aventura completa. El
    // hijo pide un retoId concreto (cache-miss local) y el padre prepara solo ese reto, por la misma función que el reto que
    // pide el usuario (_conseguirReto, codigo-padre.html: el reto y, si es un puzzle, la imagen de su puzzle), y se lo entrega
    // por la misma función que el reto que se pide (_enviarRetoMostrar): un único camino para preparar un reto y para entregarlo.
    registrarControladorSeguro(TIPOS_MENSAJE.DATOS.SOLICITAR_RETOS, async (mensaje) => {
        const logPrefix = `[PADRE][SOLICITAR_RETOS][${mensaje.origen}]`;
        try {
            const { retoId } = mensaje.datos || {};
            if (!retoId) {
                logger.debug(`${logPrefix} Solicitud sin retoId, omitiendo`);
                return;
            }
            const encontrado = await globalThis._conseguirReto(retoId, logPrefix);
            if (!encontrado) return; // lo dice _conseguirReto
            await globalThis._enviarRetoMostrar(retoId, [encontrado], logPrefix);
            logger.info(`${logPrefix} ✅ Reto ${retoId} reenviado a ${mensaje.origen}`);
        } catch (error) {
            logger.error(`${logPrefix} Error reenviando reto:`, error);
        }
    });

}
