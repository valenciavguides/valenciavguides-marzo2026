/**
 * js/reloj-aventura.js — el reloj de la aventura. Cuánto tiempo queda y si se ha acabado lo contesta este módulo, y ningún otro
 * sitio. Lo usa el padre (codigo-padre.html), que es quien ve la llegada al punto de salida y los problemas del GPS y de la red;
 * hijo1 solo pide que se enseñe.
 *
 * LO QUE CUENTA
 *   - Empieza con la primera llegada confirmada al punto de salida (arrancarReloj). Hasta entonces, el tiempo entero y quieto.
 *   - El plazo es esa llegada, más lo que dura la aventura (el `tiempoEstimado` de su entrada en js/indice-aventuras.js), más las
 *     pausas, y nunca más tarde de 7 días después de la llegada.
 *   - Activada y sin llegar nunca al punto de salida, vale 365 días desde la activación, lo que dura un código sin usar.
 *   - Con el modo DEV, 7 días desde la activación, sin esperar a la llegada y sin pausas.
 *   - La pausa dura lo que dura el problema que no deja seguir (problemaDelReloj), con la app a la vista. Sigue al problema, no a
 *     su aviso: cerrarlo con su ✗ no quita la pausa. Con la app cerrada o en segundo plano el tiempo corre: el teléfono duerme la
 *     página, y dormida no puede saber si el problema sigue.
 *
 * LO QUE GUARDA
 *   `vv_reloj` (js/almacenamiento.js): { inicio, pausado, pausa: { desde, visto } | null }, en milisegundos. En cada cambio se lee,
 *   se cambia y se escribe entero: con la app abierta en dos pestañas, cada una ve lo que ha escrito la otra. Con una pausa
 *   abierta, `visto` se pone al día cada 30 s: si el navegador muere sin avisar, al volver a abrir la app la pausa acaba ahí.
 */
import logger from './logger.js';

const PREFIJO = '[RELOJ]';
const DIA_MS = 24 * 60 * 60 * 1000;
/** Lo más que puede durar una aventura empezada, desde la llegada al punto de salida, y lo que dura una en modo DEV. */
const SEMANA_MS = 7 * DIA_MS;
/** Lo que espera una aventura activada a que se llegue al punto de salida. */
const SIN_EMPEZAR_MS = 365 * DIA_MS;
/** Lo que dura una aventura que no está en el índice o no dice cuánto dura: 60 h. */
const DURACION_DE_RESERVA_S = 216000;
const LATIDO_MS = 30 * 1000;
/** Lo más lejos que llega un setTimeout (unos 24,8 días): un plazo más largo se vuelve a mirar al cumplirse. */
const ESPERA_MAXIMA_MS = 2 ** 31 - 1;

const { almacen } = globalThis;
const CARGADO = Date.now();

/** Los problemas que hay ahora mismo, por su motivo. */
const problemas = new Set();
/** Lo último que se ha guardado: es lo que vale si el almacenamiento no guarda (el almacén lo dice), hasta que se cierre la página. */
let ultimoReloj = null;
let latido = null;
let plazoArmado = null;
let alAcabarse = null;

/** La aventura guardada. Si no se ha podido guardar, la que el padre tiene en memoria, desde que se abrió la página. */
function aventuraEnMarcha() {
    const enMemoria = { aventura: globalThis.aventuraSeleccionada, dev: globalThis._devModeActivo === true, timestamp: CARGADO };
    return { ...enMemoria, ...almacen.local.leerJSON(almacen.CLAVES.AVENTURA_INICIADA) };
}

/** El reloj, si ha empezado; si no, null. */
function leerReloj() {
    const reloj = almacen.local.leerJSON(almacen.CLAVES.RELOJ) ?? ultimoReloj;
    return typeof reloj?.inicio === 'number' ? reloj : null;
}

function guardarReloj(reloj) {
    ultimoReloj = reloj;
    almacen.local.escribirJSON(almacen.CLAVES.RELOJ, reloj);
}

/** Lo que dura la aventura, en milisegundos. Las siete lo traen en el índice; si falta, se dice con un error y son 60 h. */
function duracionDe(aventura) {
    const segundos = globalThis.__vv_INDICE_AVENTURAS?.[aventura]?.tiempoEstimado;
    if (segundos) return segundos * 1000;
    logger.error(`${PREFIJO} La aventura ${aventura} no tiene tiempoEstimado en el índice: se usan ${DURACION_DE_RESERVA_S} s (60 h)`);
    return DURACION_DE_RESERVA_S * 1000;
}

/** El color del reloj: verde con el 60 % del tiempo o más por delante, amarillo con el 20 % o más, y rojo por debajo. */
function colorDe(queda, total) {
    if (queda >= 0.6 * total) return 'verde';
    return queda >= 0.2 * total ? 'amarillo' : 'rojo';
}

/**
 * Cuánto queda.
 * @returns {{ fase: 'sin-empezar' | 'corriendo' | 'en-pausa' | 'agotado', segundos: number, color: 'verde' | 'amarillo' | 'rojo',
 *   plazo: number }} `segundos`, los que quedan; `plazo`, cuándo se acaba si nada cambia, en milisegundos.
 */
export function tiempoDeLaAventura() {
    const ahora = Date.now();
    const { aventura, dev, timestamp } = aventuraEnMarcha();
    const reloj = dev === true ? null : leerReloj();
    const total = dev === true ? SEMANA_MS : duracionDe(aventura);
    let fase = 'corriendo';
    let plazo = timestamp + SEMANA_MS;
    if (reloj) {
        const enPausa = reloj.pausa ? ahora - reloj.pausa.desde : 0;
        if (reloj.pausa) fase = 'en-pausa';
        plazo = Math.min(reloj.inicio + total + reloj.pausado + enPausa, reloj.inicio + SEMANA_MS);
    } else if (dev !== true) {
        fase = 'sin-empezar';
        plazo = timestamp + SIN_EMPEZAR_MS;
    }
    if (ahora >= plazo) return { fase: 'agotado', segundos: 0, color: 'rojo', plazo };
    const queda = fase === 'sin-empezar' ? total : plazo - ahora;
    return { fase, segundos: Math.ceil(queda / 1000), color: colorDe(queda, total), plazo };
}

/**
 * La llegada al punto de salida: el reloj empieza. Con el modo DEV, o si ya ha empezado, no hace nada.
 * @returns {boolean} si ha empezado ahora
 */
export function arrancarReloj() {
    if (aventuraEnMarcha().dev === true || leerReloj()) return false;
    guardarReloj({ inicio: Date.now(), pausado: 0, pausa: null });
    logger.info(`${PREFIJO} ⏱️ Ha llegado al punto de salida: el reloj empieza, con ${Math.round(tiempoDeLaAventura().segundos / 3600)} h`);
    ponerAlDia();
    return true;
}

/**
 * Un problema que no deja seguir empieza (`hay`) o se acaba: mientras haya alguno, el reloj está en pausa.
 * @param {'gps' | 'precision' | 'lo-que-falta'} motivo
 * @param {boolean} hay
 */
export function problemaDelReloj(motivo, hay) {
    if (problemas.has(motivo) === hay) return;
    if (hay) problemas.add(motivo); else problemas.delete(motivo);
    ponerAlDia();
}

function cerrarPausa(reloj, hasta) {
    const dura = Math.max(0, hasta - reloj.pausa.desde);
    guardarReloj({ ...reloj, pausado: reloj.pausado + dura, pausa: null });
    logger.info(`${PREFIJO} ▶️ El reloj sigue, tras ${Math.round(dura / 1000)} s de pausa`);
}

/** Abre, mantiene o cierra la pausa según lo que pasa ahora, y vuelve a armar el plazo, que se mueve con ella. */
function ponerAlDia() {
    const reloj = aventuraEnMarcha().dev === true ? null : leerReloj();
    const parado = reloj !== null && problemas.size > 0 && document.visibilityState === 'visible';
    if (parado) {
        const ahora = Date.now();
        if (!reloj.pausa) logger.info(`${PREFIJO} ⏸️ El reloj, en pausa (${[...problemas].join(', ')})`);
        guardarReloj({ ...reloj, pausa: { desde: reloj.pausa?.desde ?? ahora, visto: ahora } });
    } else if (reloj?.pausa) {
        cerrarPausa(reloj, Date.now());
    }
    clearInterval(latido);
    latido = parado ? setInterval(ponerAlDia, LATIDO_MS) : null;
    armarPlazo();
}

/**
 * Vigila el plazo: cuando se acabe —o ahora mismo, si ya se ha acabado— llama a `avisar`, una vez.
 * @param {() => void} avisar
 * @returns {string} en qué está el reloj (la `fase` de tiempoDeLaAventura)
 */
export function vigilarElPlazo(avisar) {
    alAcabarse = avisar;
    const { fase } = tiempoDeLaAventura();
    armarPlazo();
    return fase;
}

/** La aventura ha terminado: su plazo ya no avisa. */
export function dejarDeVigilarElPlazo() {
    alAcabarse = null;
    clearTimeout(plazoArmado);
}

function armarPlazo() {
    clearTimeout(plazoArmado);
    if (!alAcabarse) return;
    const { fase, plazo } = tiempoDeLaAventura();
    if (fase === 'agotado') {
        const avisar = alAcabarse;
        dejarDeVigilarElPlazo();
        logger.info(`${PREFIJO} ⏰ El tiempo de la aventura se ha acabado`);
        avisar();
        return;
    }
    plazoArmado = setTimeout(armarPlazo, Math.min(plazo - Date.now(), ESPERA_MAXIMA_MS));
}

// Una pausa que quedó abierta es de una app que se cerró sin avisar: acaba la última vez que se la vio.
const deLaVezAnterior = leerReloj();
if (deLaVezAnterior?.pausa) cerrarPausa(deLaVezAnterior, deLaVezAnterior.pausa.visto);
// En segundo plano la pausa se cierra; a la vuelta, si el problema sigue, se abre otra, y el plazo se vuelve a mirar: el teléfono
// pudo dormir el temporizador.
document.addEventListener('visibilitychange', ponerAlDia);
