/**
 * Reproducción robusta de <video> servido progresivamente desde red — funciona
 * igual de bien para un clip de 17s que para uno de 5 minutos, porque nunca
 * depende del tamaño total del archivo: arranca en cuanto el navegador tiene
 * buffer suficiente para reproducir sin cortes, o ha dejado de descargar por su
 * cuenta (puedeArrancar), con un timeout de seguridad para no bloquear la escena
 * si no llega a ninguna de las dos. El vídeo que llega ya cargado (la precarga)
 * arranca al momento. Una vez arrancada la reproducción, listeners de
 * `stalled`/`waiting` le piden que siga (seguirTrasElCorte) tras un micro-corte de
 * red puntual.
 *
 * Si la carga falla del todo (evento `error` — corte de cobertura móvil,
 * timeout de red), vuelve a pedirlo (volverAPedir) hasta `MAX_REINTENTOS`
 * veces con backoff simple, en vez de dejar el vídeo roto para siempre. Cada
 * intento de recuperación (rechazo de `.play()`, error final tras agotar
 * reintentos) se registra vía `logger` para poder diagnosticar fallos reales
 * sin necesidad de depuración remota en el dispositivo.
 *
 * Uso: reproducirVideoConBuffer(videoEl) (los specs le pasan otro `timeoutMs`) —
 * videoEl ya debe tener `src` asignado (nunca un blob: eso obliga a
 * descargar el archivo entero antes de reproducir, lo cual no escala a
 * vídeos largos).
 */
import { seguirTrasElCorte, volverAPedir } from './utils.js';
import logger from './logger.js';

// Handlers de recuperación de micro-cortes, definidos una sola vez a nivel de
// módulo (no dentro de reproducirVideoConBuffer): addEventListener con la MISMA
// referencia de función es un no-op la segunda vez (deduplica según
// especificación), así que nunca se acumulan duplicados aunque
// reproducirVideoConBuffer se llame varias veces sobre el mismo elemento.
//
// Ojo con el ciclo de vida real del <video> de #video-overlay, porque es fácil
// razonar mal sobre él: NO es persistente entre visionados. cerrarVideoOverlay()
// (codigo-padre.html) hace overlay.remove() 400 ms después de cerrar, y
// _crearVideoOverlayEl() lo reconstruye cuando vuelve a hacer falta. El elemento
// vive desde que lo crea la primera precarga o el primer visionado hasta el
// siguiente cierre, y los listeners de abajo mueren con él.
// Que siga en marcha (seguirTrasElCorte) no es una precaucion: cubre una ventana concreta. Estos dos
// listeners no se retiran en limpiar() (a proposito, para seguir cubriendo micro-cortes
// durante toda la reproduccion), asi que estan armados desde que el usuario abre un video
// hasta que ese elemento muere. Y en esa ventana _precargarVideoParada()
// (codigo-padre.html) puede reutilizar ese mismo elemento para descargar el video del
// siguiente tramo en segundo plano: un hipo de red durante esa precarga disparaba play() y
// el video se reproducia sin que nadie pulsara #btn-video, el unico camino legitimo.
// Los videos no llevan pista de audio, asi que no se oia nada — el usuario se lo
// encontraba empezado o terminado al abrirlo, mas el gasto de datos y bateria.
//
// _precargarVideoParada() lleva ademas su propio guard (no toca el elemento si el overlay
// esta visible). Los dos son necesarios y cubren cosas distintas: aquel protege el video
// que el usuario esta viendo AHORA; este protege los ~400 ms entre cerrar el overlay y su
// remove(), en los que `visible` ya es false pero el elemento sigue vivo y armado.
//
// En marcha es sin parar y sin acabar (estaEnMarcha, js/utils.js), y un stalled/waiting real no lo
// para (la especificacion no pausa el elemento por falta de datos: solo refleja si se pidio
// reproducir), asi que el micro-corte legitimo a mitad de reproduccion se recupera.
function _onStalled() { seguirTrasElCorte(this, 300); }
function _onWaiting() { seguirTrasElCorte(this, 500); }

/** Cuántas veces se vuelve a pedir un vídeo que falla antes de arrancar con lo que haya. */
const MAX_REINTENTOS = 2;

/** Los avisos del <video> con los que puede haber pasado a poder arrancar. */
const AVISOS_DE_LA_CARGA = ['loadedmetadata', 'suspend', 'canplaythrough'];

/**
 * Si un <video> puede arrancar ya: tiene buffer para llegar al final sin cortes o, con sus medidas sabidas, el navegador ha
 * dejado de descargarlo por su cuenta (con los datos del móvil se queda en los metadatos) y no sigue hasta que se le da al
 * play. Se mira su estado, y no solo sus avisos: el vídeo precargado los dio antes de que nadie lo pidiera, y esperarlos
 * era agotar el timeout, con el vídeo entero ya en el dispositivo. El que ha fallado no puede: uno cortado a medias
 * también se queda con sus medidas y la descarga parada.
 */
const puedeArrancar = (video) => video.error === null && (video.readyState >= video.HAVE_ENOUGH_DATA
    || (video.readyState >= video.HAVE_METADATA && video.networkState === video.NETWORK_IDLE));

export function reproducirVideoConBuffer(videoEl, { timeoutMs = 15000 } = {}) {
    return new Promise((resolve) => {
        if (!videoEl) { resolve(); return; }

        let resuelto = false;
        let timeoutId = null;
        let reintentos = 0;

        const limpiar = () => {
            for (const aviso of AVISOS_DE_LA_CARGA) videoEl.removeEventListener(aviso, arrancarSiPuede);
            videoEl.removeEventListener('error', onError);
            if (timeoutId) clearTimeout(timeoutId);
        };

        const arrancar = () => {
            if (resuelto) return;
            resuelto = true;
            limpiar();
            // Si el usuario ya cerró el overlay (p.ej. mostrarVideoOverlay/
            // cerrarVideoOverlay en codigo-padre.html quita el elemento del DOM
            // ~400ms después de cerrar), no reanudar la reproducción de un
            // <video> pausado y desconectado solo porque su carga llegó tarde.
            if (videoEl.isConnected === false) { resolve(); return; }
            videoEl.play().catch(err => {
                logger.warn(`[video-playback-utils] .play() rechazado (${videoEl.currentSrc || videoEl.src}): ${err.name} — ${err.message}`);
            });
            resolve();
        };

        // Cada reintento reinicia el timeout de seguridad — un corte de red que
        // se recupera a la primera o segunda no debe perder su ventana de espera
        // solo porque el timeout original ya estaba corriendo desde antes del corte.
        const rearmarTimeout = () => {
            if (timeoutId) clearTimeout(timeoutId);
            timeoutId = setTimeout(arrancar, timeoutMs);
        };

        const arrancarSiPuede = () => { if (puedeArrancar(videoEl)) arrancar(); };

        // Fallo real de carga (404, corte de red, formato no soportado): un corte
        // momentáneo de cobertura en móvil es habitual y no debe dejar el vídeo
        // roto para siempre — volver a pedirlo (volverAPedir, con backoff)
        // antes de rendirse. Tras agotar los reintentos, arrancar igualmente
        // (mismo comportamiento de antes) para no bloquear la escena indefinidamente.
        const onError = () => {
            if (resuelto) return;
            if (reintentos >= MAX_REINTENTOS) {
                logger.warn(`[video-playback-utils] error de carga tras ${MAX_REINTENTOS} reintentos, se arranca con lo que haya: ${videoEl.currentSrc || videoEl.src}`);
                arrancar();
                return;
            }
            reintentos++;
            logger.warn(`[video-playback-utils] error de carga, reintento ${reintentos}/${MAX_REINTENTOS}: ${videoEl.currentSrc || videoEl.src}`);
            setTimeout(() => {
                if (resuelto) return;
                volverAPedir(videoEl);
                rearmarTimeout();
            }, 600 * reintentos);
        };

        for (const aviso of AVISOS_DE_LA_CARGA) videoEl.addEventListener(aviso, arrancarSiPuede);
        // NOT { once: true }: tras cada vuelta a pedirlo puede volver a
        // dispararse 'error', y hace falta seguir escuchándolo para reintentar de nuevo.
        videoEl.addEventListener('error', onError);

        // Recuperación de micro-cortes de red durante la reproducción — no
        // resuelve un bitrate inviable (eso se arregla en la codificación,
        // ver docs/GUIA-COMPLETA.md §15), pero sí cortes puntuales.
        videoEl.addEventListener('stalled', _onStalled);
        videoEl.addEventListener('waiting', _onWaiting);

        // Como esté al llegar: listo, fallado (su error ya pasó: se vuelve a pedir) o todavía descargándose.
        if (puedeArrancar(videoEl)) arrancar();
        else if (videoEl.error) onError();
        else rearmarTimeout();
    });
}
