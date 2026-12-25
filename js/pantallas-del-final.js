/**
 * js/pantallas-del-final.js — el final de la aventura: sus pantallas, seguidas y en este orden, en la página de la selección
 * (En-busca-del-tesoro.html?despedida=…). A ella llega el padre cuando la aventura acaba (js/final-aventura.js).
 *
 *   tiempo           el caballero triste: solo si la aventura ha acabado porque se ha agotado el tiempo.
 *   valoracion       las estrellas, el comentario y su botón, que vale también sin valorar. Con el tiempo agotado, solo para quien ha
 *                    completado el 40 % de las paradas o más: con una parada no se sabe si la aventura ha gustado.
 *   agradecimientos  P18, la ventana de texto de la selección, que se lee hasta abajo. Para todos.
 *   salidas          las aventuras que hay, de muestra, con la recién hecha en rojo; y hacer otra aventura o terminar.
 *
 * VOLVER. En cada paso se guarda dónde está la persona y lo que lleva marcado y escrito (`vv_final`): si cierra la aplicación, entra una
 * llamada o pulsa «atrás», vuelve a la misma pantalla con lo suyo.
 *
 * DOS HORAS. Sin tocar nada durante dos horas, con la aplicación abierta o cerrada, el final se cierra solo: manda lo marcado, limpia el
 * dispositivo y vuelve a la primera pantalla.
 *
 * LA VALORACIÓN —las estrellas, el comentario o los dos— se manda al dejar su pantalla, mientras se leen los agradecimientos, y la
 * limpieza espera a que haya salido o se haya rendido (js/feedback-forms.js); si se rindió, se intenta otra vez al salir.
 *
 * LA LIMPIEZA borra todo lo de la aplicación, también lo que la abre sin red. Por eso la vuelta a la primera pantalla espera a que haya
 * red; mientras tanto, se queda a la vista la despedida.
 */
import * as bus from './mensajeria.js';
import logger from './logger.js';
import { importarConReintentos, montarEstrellas, pedirJson, sleep } from './utils.js';
import { finalGuardado, guardarFinal } from './final-aventura.js';
import { limpiarDatosAventura } from './reciclaje-digital.js';
import { TEXTOS_VALORACION, TRADUCCIONES_DESPEDIDA, TRADUCCIONES_FINALIZACION, TRADUCCIONES_TIEMPO_AGOTADO } from './traducciones-ui.js';

const PREFIJO = '[FINAL]';
const AUSENCIA_MS = 2 * 60 * 60 * 1000;
/** La parte de las paradas que hay que haber completado para que, con el tiempo agotado, se pida la valoración. */
const PARTE_PARA_VALORAR = 0.4;
/** Lo que se deja leer la despedida antes de volver a la primera pantalla. */
const LECTURA_DE_LA_DESPEDIDA_MS = 2000;
/** Cada paso, con su pantalla (el final de su id, `pantalla…`). */
const PANTALLA = { tiempo: 'Tiempo', valoracion: 'Valoracion', agradecimientos: 18, salidas: 'Salidas' };

let final = null;
let idioma = null;
let mostrar = null;
let pintarAventuras = null;
let envio = null;
let cuentaAtras = null;
let saliendo = false;

const el = (id) => document.getElementById(id);

/**
 * Abre el final, por donde se quedó. Lo llama la página de la selección cuando su dirección lleva `despedida`.
 * @param {{ como: string, idioma: string, mostrar: (pantalla: string | number) => void, pintarAventuras: (hecha: string | null) => void }}
 *   datos - cómo ha acabado la aventura ('completada' o 'tiempo', de la dirección), el idioma de sus textos, quien enseña una pantalla
 *   de la selección y quien pinta las aventuras de la última, con la que se acaba de hacer
 */
export function abrirElFinal(datos) {
    ({ idioma, mostrar, pintarAventuras } = datos);
    final = finalGuardado();
    if (!final) {
        logger.error(`${PREFIJO} Sin vv_final: el final empieza por el principio, sin la aventura ni sus paradas`);
        final = { como: datos.como, aventura: null, paradas: null, paso: datos.como === 'tiempo' ? 'tiempo' : 'valoracion', visto: Date.now(), estrellas: 0, comentario: '', enviada: false };
    }
    if (Date.now() - final.visto >= AUSENCIA_MS) {
        void _salir('abandono');
        return;
    }
    _montar();
    for (const gesto of ['pointerdown', 'keydown', 'scroll']) document.addEventListener(gesto, _seToca, { capture: true, passive: true });
    // El teléfono duerme el temporizador con la aplicación en segundo plano: al volver, la ausencia se mira otra vez.
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') _mirarAusencia(); });
    _ir(final.paso);
}

/** Los textos de las pantallas, en el idioma de la aventura, y lo que hace cada botón. */
function _montar() {
    const t = TRADUCCIONES_FINALIZACION[idioma];
    const tiempo = TRADUCCIONES_TIEMPO_AGOTADO[idioma];
    const conTiempoAgotado = final.como === 'tiempo';

    if (conTiempoAgotado) el('final-caballero').src = 'imagenes/imagenes video intro/caballero_llorando.png';
    el('final-tiempo-titulo').textContent = tiempo.titulo;
    el('final-tiempo-cuerpo').textContent = tiempo.cuerpo;
    el('final-tiempo-seguir').addEventListener('click', () => _ir(_seLePideValorar() ? 'valoracion' : 'agradecimientos'));

    el('final-valoracion-titulo').textContent = conTiempoAgotado ? t.preguntaTiempo : t.titulo;
    el('final-valoracion-cuerpo').textContent = conTiempoAgotado ? '' : t.acabada;
    el('final-comentario-texto').textContent = t.comentario;
    const facebook = el('final-facebook');
    facebook.textContent = TEXTOS_VALORACION[idioma].botonFacebook;
    const pintar = montarEstrellas(el('final-estrellas'), (estrellas) => {
        _guardar({ estrellas });
        ponerEstrellas();
    });
    const ponerEstrellas = () => {
        pintar(final.estrellas);
        facebook.style.display = final.estrellas >= 4 ? '' : 'none';
    };
    ponerEstrellas();
    const comentario = el('final-comentario');
    comentario.value = final.comentario;
    comentario.addEventListener('input', () => _guardar({ comentario: comentario.value }));
    el('final-valoracion-seguir').addEventListener('click', () => {
        void _mandarLaValoracion();
        _ir('agradecimientos');
    });

    el('btn-siguiente-agradecimientos').addEventListener('click', () => _ir('salidas'));

    el('final-salidas-titulo').textContent = t.pregunta;
    const otra = el('final-otra-aventura');
    otra.textContent = t.btn_otra;
    otra.addEventListener('click', () => void _salir('otra_aventura'));
    const terminar = el('final-terminar');
    terminar.textContent = t.btn_terminar;
    terminar.addEventListener('click', () => void _salir('terminada'));
}

/** Con el tiempo agotado, quien ha completado el 40 % de las paradas o más. */
function _seLePideValorar() {
    const { hechas, total } = final.paradas ?? {};
    return total > 0 && hechas / total >= PARTE_PARA_VALORAR;
}

function _ir(paso) {
    logger.info(`${PREFIJO} → ${paso}`);
    _guardar({ paso });
    mostrar(PANTALLA[paso]);
    if (paso === 'salidas') pintarAventuras(final.aventura);
}

function _guardar(cambios = {}) {
    Object.assign(final, cambios, { visto: Date.now() });
    guardarFinal(final);
    clearTimeout(cuentaAtras);
    cuentaAtras = setTimeout(_mirarAusencia, AUSENCIA_MS);
}

/** Cualquier gesto cuenta como estar. Se apunta, como mucho, cada diez segundos: un desplazamiento son decenas de avisos. */
function _seToca() {
    if (!saliendo && Date.now() - final.visto > 10_000) _guardar();
}

function _mirarAusencia() {
    if (Date.now() - final.visto >= AUSENCIA_MS) void _salir('abandono');
}

/** Manda lo marcado y lo escrito, una vez. Resuelve cuando ha salido o se ha rendido; nunca rechaza. */
function _mandarLaValoracion() {
    const { estrellas, aventura, paradas, como } = final;
    const comentario = final.comentario.trim();
    if (final.enviada || (!estrellas && !comentario)) return Promise.resolve();
    envio ??= (async () => {
        try {
            const { enviarValoracion } = await importarConReintentos('./js/feedback-forms.js', { deFondo: true });
            const haSalido = await enviarValoracion({
                estrellas, comentario, momento: como === 'tiempo' ? 'tiempo agotado' : 'fin',
                idioma, aventura, paradas: paradas ? `${paradas.hechas} de ${paradas.total}` : null,
            });
            if (haSalido) {
                final.enviada = true;
                guardarFinal(final);
            }
        } catch (error) {
            logger.warn(`${PREFIJO} La valoración no ha salido:`, error?.message || error);
        } finally {
            envio = null;
        }
    })();
    return envio;
}

/**
 * Se acaba el final: lo marcado, mandado; el dispositivo, limpio; y la primera pantalla.
 * @param {'otra_aventura' | 'terminada' | 'abandono'} motivo
 */
async function _salir(motivo) {
    if (saliendo) return;
    saliendo = true;
    clearTimeout(cuentaAtras);
    logger.info(`${PREFIJO} Se cierra el final — motivo: ${motivo}`);
    mostrar(PANTALLA.salidas);
    const despedida = motivo === 'terminada' ? sleep(LECTURA_DE_LA_DESPEDIDA_MS) : null;
    const { titulo, cuerpo } = motivo === 'terminada' ? TRADUCCIONES_DESPEDIDA[idioma] : { titulo: '', cuerpo: '' };
    el('final-salidas-titulo').textContent = titulo;
    el('final-salidas-cuerpo').textContent = cuerpo;
    for (const id of ['final-aventuras', 'final-salidas-botones']) el(id).style.display = 'none';
    el('final-salidas-espera').style.display = motivo === 'terminada' ? 'none' : '';

    await _mandarLaValoracion();
    await limpiarDatosAventura(motivo);
    await despedida;

    const irALaPrimeraPantalla = () => globalThis.location.replace('codigo-padre.html');
    // La versión publicada, con una dirección que no está en ninguna caché: si llega, hay red, y nuestra web contesta. Si no, el bus la
    // vuelve a pedir (la vuelta de la red o su ritmo).
    const hayRed = () => pedirJson(`version.json?_v=${Date.now().toString(36)}`, { deFondo: true });
    try {
        await bus.conseguir('final-primera-pantalla', hayRed, { alLlegarTarde: irALaPrimeraPantalla });
    } catch {
        // El bus ya lo ha dicho en el registro, y la vuelta queda en sus manos: alLlegarTarde.
        return;
    }
    irALaPrimeraPantalla();
}
