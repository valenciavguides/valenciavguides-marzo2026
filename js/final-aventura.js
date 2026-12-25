/**
 * js/final-aventura.js — ir al final de la aventura, y lo que se guarda mientras dura.
 *
 * La aventura acaba completada o porque se le agota el tiempo: lo decide el padre (_acabarLaAventura, codigo-padre.html). Su final son
 * las pantallas de js/pantallas-del-final.js, en una página aparte, En-busca-del-tesoro.html?despedida=<cómo ha acabado>, y el padre se
 * va a ella con `replace` en vez de enseñarlas encima del mapa. Con el padre se van el GPS y sus pantallas de distancia, los
 * recordatorios, los carteles y el reloj: ninguno puede salir después del final, y no hay que callarlos uno a uno.
 *
 * LO QUE GUARDA
 *   `vv_final` (js/almacenamiento.js): { como, aventura, paradas: { hechas, total }, paso, visto, estrellas, comentario, enviada }. Lo
 *   crea irAlFinal(), lo mantienen las pantallas del final y se va con la limpieza del dispositivo. Mientras está, la aplicación es ese
 *   final: el padre, al arrancar, vuelve a él sin cargar nada más (volverAlFinal), se llegue como se llegue: al abrir otra vez la app,
 *   al recargarla o con «atrás».
 */
import logger from './logger.js';
import { sleep } from './utils.js';

const PREFIJO = '[FINAL]';
/** Lo más que se espera a que suene el efecto del tiempo agotado (dura unos 3 s): sin red, su fichero puede no llegar. */
const ESPERA_DEL_SONIDO_MS = 4000;

const { almacen } = globalThis;
let yendo = false;

/** Lo guardado del final, o null si no hay ninguno sin cerrar. */
export function finalGuardado() {
    return almacen.local.leerJSON(almacen.CLAVES.FINAL);
}

export function guardarFinal(final) {
    almacen.local.escribirJSON(almacen.CLAVES.FINAL, final);
}

/** Si la página ya se está yendo al final: la aventura ha acabado, y lo que quede en marcha no cambia nada. */
export function yendoAlFinal() {
    return yendo;
}

/**
 * La aventura acaba: guarda su final y se va a él. Solo cuenta la primera llamada.
 * @param {'completada' | 'tiempo'} como
 * @param {{ aventura: string, paradas: { hechas: number, total: number } }} datos
 */
export async function irAlFinal(como, { aventura, paradas }) {
    if (yendo) return;
    yendo = true;
    logger.info(`${PREFIJO} 🏁 La aventura ha acabado (${como}), con ${paradas.hechas} de ${paradas.total} paradas: a su final`);
    guardarFinal({ como, aventura, paradas, paso: como === 'tiempo' ? 'tiempo' : 'valoracion', visto: Date.now(), estrellas: 0, comentario: '', enviada: false });
    if (como === 'tiempo') await _sonarElTiempoAgotado();
    _saltar(como);
}

/**
 * Vuelve al final que se quedó sin cerrar, si lo hay. Lo primero que hace el padre al arrancar.
 * @returns {boolean} si lo hay: la página se va, y quien arranca no sigue
 */
export function volverAlFinal() {
    const final = finalGuardado();
    if (!final) return false;
    yendo = true;
    logger.info(`${PREFIJO} Hay un final sin cerrar (${final.como}, en «${final.paso}»): se vuelve a él`);
    _saltar(final.como);
    return true;
}

function _saltar(como) {
    // El navegador puede guardar vivo al padre y devolverlo con «atrás» (bfcache), con su aventura ya acabada: si vuelve, se recarga, y el
    // arranque decide adónde va.
    globalThis.addEventListener('pageshow', (evento) => { if (evento.persisted) globalThis.location.reload(); });
    globalThis.location.replace(`En-busca-del-tesoro.html?despedida=${como}`);
}

// El efecto del tiempo agotado suena aquí, antes de irse, y no en la pantalla del caballero triste: esa página acaba de nacer, y un
// iPhone no deja sonar nada en una página que no se ha tocado. El módulo de los efectos no es esencial: sin él, o sin red, se sigue
// sin sonido, y el plazo corre también para el propio módulo.
function _sonarElTiempoAgotado() {
    const sonando = import('./efectos-sonido.js')
        .then(({ EFECTOS, reproducirEfecto }) => reproducirEfecto(EFECTOS.TIEMPO_ACABADO))
        .catch((error) => logger.warn(`${PREFIJO} El efecto del tiempo agotado no ha sonado:`, error?.message || error));
    return Promise.race([sonando, sleep(ESPERA_DEL_SONIDO_MS)]);
}
