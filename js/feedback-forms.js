/**
 * feedback-forms.js — envío de sugerencias y valoraciones a Google Forms.
 *
 * Sin backend propio: cada función hace un POST directo al endpoint
 * "formResponse" de un Google Form ya creado (mismo mecanismo que usaría el
 * propio formulario al enviarse, sin pasar por su interfaz visual), con
 * mode:'no-cors': el navegador no permite leer la respuesta de un origen
 * distinto, así que el cliente no sabe si el formulario la aceptó; las
 * respuestas se comprueban en la Google Sheet vinculada a cada Form.
 *
 * Los dos salen igual (_mandar): por pedirConReintentos (js/utils.js), con el plazo y los
 * reintentos de todo lo que la app pide. Resuelve cuando la petición ha salido y el servidor ha
 * contestado; rechaza si no sale. Quien tiene algo que perder lo espera (guía §10.20): el buzón
 * conserva la sugerencia y la vuelve a enviar (lo que falta, js/mensajeria.js), y el final de la
 * aventura no limpia el dispositivo mientras su valoración esté saliendo (js/pantallas-del-final.js).
 * navigator.sendBeacon no sirve: sin conexión también contesta «en cola» (true; medido en los tres
 * motores).
 */
import { pedirConReintentos } from './utils.js';
import logger from './logger.js';

const FORM_SUGERENCIAS = {
    url: 'https://docs.google.com/forms/d/e/1FAIpQLSf2knzJxPVJK9DBM7CQA9ZYEaUS_3Xu_nrULEUqYo6saW8YJg/formResponse',
    entryMensaje: 'entry.1238853498',
};

const FORM_VALORACIONES = {
    url: 'https://docs.google.com/forms/d/e/1FAIpQLSdWVKkBg4XdeEocX-v0mqw_yaL2vMAnEDvDkIIjEIhGbIx0Fg/formResponse',
    entryEstrellas: 'entry.604639939',
    entryComentario: 'entry.1958435837',
    entryMomento: 'entry.1393335280',
};

/** El POST a un formulario: el único fetch de este módulo. Rechaza, con el error del último intento, si no sale. */
function _mandar(url, campos, opciones) {
    const body = new URLSearchParams(campos);
    return pedirConReintentos((_intento, signal) => fetch(url, {
        method: 'POST',
        mode: 'no-cors',
        keepalive: true,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
        signal,
    }), opciones);
}

/**
 * El contexto de lo que se envía, detrás de su texto y en la misma casilla, sin columnas nuevas en el formulario:
 * « [idioma:es · aventura:Aventura1 · paradas:36 de 41]». Lo que falta no sale; sin nada, el texto solo.
 */
function _conContexto(texto, { idioma, aventura, parada, paradas }) {
    const partes = Object.entries({ idioma, aventura, parada, paradas })
        .filter(([, valor]) => valor)
        .map(([nombre, valor]) => `${nombre}:${valor}`);
    return partes.length ? `${texto} [${partes.join(' · ')}]` : texto;
}

/**
 * La sugerencia del buzón. Resuelve con true cuando ha salido: la petición llega al servidor y este contesta (si el
 * formulario la aceptó no se puede leer, mode no-cors). Rechaza, con el error del último intento, si no sale tras los
 * reintentos: sin red, o el servidor no contesta. Sin texto no envía nada y devuelve false.
 * @param {string} mensaje - Texto libre de la sugerencia (obligatorio, no vacío).
 * @param {{idioma?:string, aventura?:string, parada?:string}} [contexto]
 * @returns {Promise<boolean>}
 */
export async function enviarSugerencia(mensaje, contexto = {}) {
    const texto = String(mensaje || '').trim();
    if (!texto) return false;
    await _mandar(FORM_SUGERENCIAS.url, { [FORM_SUGERENCIAS.entryMensaje]: _conContexto(texto, contexto) }, { descripcion: 'la sugerencia del buzón' });
    return true;
}

/**
 * Una valoración: las estrellas, el comentario o los dos (ninguna casilla del formulario es obligatoria); sin nada, no envía nada
 * y devuelve false. De fondo: nadie la espera en la pantalla, y si no sale no hay aviso. No rechaza nunca.
 * @param {{estrellas?:number, comentario?:string, momento:string, idioma?:string, aventura?:string, paradas?:string}} datos -
 *   `momento` dice en qué punto del recorrido se da ('P12', '40%', '66%', 'fin', 'tiempo agotado'), y va con el resto del
 *   contexto en su casilla.
 * @returns {Promise<boolean>} si ha salido
 */
export async function enviarValoracion({ estrellas = 0, comentario = '', momento, ...contexto }) {
    const texto = String(comentario || '').trim();
    const conEstrellas = estrellas >= 1 && estrellas <= 5;
    if (!conEstrellas && !texto) return false;
    try {
        await _mandar(FORM_VALORACIONES.url, {
            ...(conEstrellas ? { [FORM_VALORACIONES.entryEstrellas]: String(estrellas) } : {}),
            [FORM_VALORACIONES.entryComentario]: texto,
            [FORM_VALORACIONES.entryMomento]: _conContexto(String(momento || ''), contexto),
        }, { descripcion: 'la valoración', deFondo: true });
        return true;
    } catch (e) {
        logger.warn('[feedback-forms] La valoración no ha salido:', e?.message);
        return false;
    }
}
