/**
 * @fileoverview Utilidades generales para ValenciaVGuides
 * @version 2.0.0
 *
 * Funciones de utilidad comunes usadas a lo largo de toda la aplicación.
 */

// El tipo del informe de errores (ver _mandarErrorAlPadre) sale de constants.js, igual en todos los
// frames. La copia `globalThis.TIPOS_MENSAJE` no sirve aquí: solo la publican el padre, la selección
// y video-intro, y en los seis hijos no existe.
import { TIPOS_MENSAJE } from './constants.js';
import logger from './logger.js';

/**
 * Genera un ID único
 * @param {string} [prefijo=''] - Prefijo opcional para el ID
 * @returns {string} ID único generado
 */
export function generarIdUnico(prefijo = '') {
    const timestamp = Date.now().toString(36);
    const aleatorio = Math.random().toString(36).substring(2, 9);
    return prefijo ? `${prefijo}_${timestamp}_${aleatorio}` : `${timestamp}_${aleatorio}`;
}

/**
 * ¿Este id es de un tramo? ÚNICO sitio donde eso se decide a partir de un id.
 *
 * El discriminante es el segmento `-TR-`, no el principio de la cadena: los ids reales
 * llevan delante la aventura (`Av1-TR-1`, `Av34km-TR-12`), así que ni `startsWith('TR-')`
 * ni `startsWith('TR')` aciertan jamás — medido sobre `js/coordenadas-aventuras.js`, 0 de
 * sus 846 ids empiezan por TR y 240 contienen `-TR-`.
 *
 * Un test que nunca acierta no da error: devuelve `false`, el `||` que suele rodearlo sigue
 * adelante con el otro operando, y la red de seguridad parece puesta sin estarlo. Por eso
 * esto es UNA función y no una comparación repetida: cuando la misma decisión se toma en
 * ocho sitios, lo que ocurre es que unos se arreglan y otros no.
 *
 * Esto es solo para cuando el id es lo ÚNICO que hay. Si se dispone de la entrada real de
 * `coordenadas-aventuras.js`, mandan su campo `.tipo` y esta función sobra.
 */
export function esIdDeTramo(id) {
    return typeof id === 'string' && id.includes('-TR-');
}

/**
 * Ajusta el timeout basado en la calidad de la conexión
 * @param {number} timeoutBase - Timeout base en ms
 * @param {number} [factor=1] - Factor multiplicador
 * @returns {number} Timeout ajustado
 */
export function ajustarTimeoutPorConexion(timeoutBase, factor = 1) {
    const connection = navigator.connection ||
                       navigator.mozConnection ||
                       navigator.webkitConnection;

    if (!connection) {
        return timeoutBase * factor;
    }

    // Ajustar según tipo de conexión. effectiveType solo vale slow-2g, 2g, 3g o 4g: «4g» es la categoría más rápida
    // y la que el navegador informa también con una conexión 5G, así que no hay factor propio de 5G
    // (docs/estudio-caminos.md, K-189).
    const ajustes = {
        'slow-2g': 4,
        '2g': 3,
        '3g': 2,
        '4g': 1
    };

    const ajuste = ajustes[connection.effectiveType] || 1;
    return Math.round(timeoutBase * factor * ajuste);
}

/**
 * Pide una posición suelta al GPS del dispositivo. Es la única llamada a `getCurrentPosition` de la aplicación: cada
 * sitio que necesita una lectura puntual (los intentos de la activación, los reintentos de las pantallas de señal y de
 * distancia, la ubicación para la línea discontinua, el diagnóstico) pasa su plazo y hace con la lectura lo suyo
 * (docs/estudio-caminos.md, K-17). Siempre con alta precisión.
 * @param {{ plazoMs: number, maximumAge?: number }} opciones - el plazo de la petición y la antigüedad máxima que se
 *   acepta de una lectura guardada (0 por defecto: una lectura nueva)
 * @returns {Promise<GeolocationPosition>} la posición; rechaza con el GeolocationPositionError del navegador, o con un
 *   Error si el dispositivo no tiene geolocalización
 */
export function pedirPosicionPuntual({ plazoMs, maximumAge = 0 } = {}) {
    return new Promise((resolve, reject) => {
        const geolocalizacion = globalThis.navigator?.geolocation;
        if (typeof geolocalizacion?.getCurrentPosition !== 'function') {
            reject(new Error('Geolocalización no soportada'));
            return;
        }
        geolocalizacion.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: plazoMs, maximumAge });
    });
}

/**
 * Consulta el permiso de geolocalización: la única consulta de la aplicación (docs/estudio-caminos.md, K-18). Cada sitio
 * decide con la respuesta lo suyo: activar el GPS, dejar pasar la validación de P14, vigilar que el permiso vuelva, el
 * diagnóstico.
 * @returns {Promise<PermissionStatus|null>} el estado del permiso (su `state` y su evento `change`), o `null` si el
 *   navegador no tiene la API de permisos; rechaza con el error del navegador si la consulta falla
 */
export function consultarPermisoGeolocalizacion() {
    const permisos = globalThis.navigator?.permissions;
    if (typeof permisos?.query !== 'function') return Promise.resolve(null);
    return permisos.query({ name: 'geolocation' });
}

/**
 * Una vibración corta: la única forma de vibrar de la aplicación (docs/estudio-caminos.md, K-28). Un solo pulso de
 * 300 ms, perceptible sin ser una vibración larga de llamada, y nunca en bucle. La usan los carteles y recordatorios del
 * padre (la única de sus señales que llega sin mirar la pantalla), hijo4 y la selección al fallar una respuesta.
 * `navigator.vibrate` no existe en escritorio ni en Safari/iOS: sin él no hace nada y nunca lanza.
 */
export function vibrar() {
    try {
        if (typeof globalThis.navigator?.vibrate === 'function') globalThis.navigator.vibrate(300);
    } catch (_e) { /* no crítico: sin vibración, el aviso sigue a la vista */ }
}

/**
 * La marquesina: la única forma de enseñar un texto de una línea que no cabe en su sitio, para que nunca se corte
 * (css/marquesina.css). Pone `contenido` —texto, o HTML ya preparado con `html: true`— en el texto de la caja (su hijo
 * `.marquesina-texto`, que crea si no lo tiene) y, en el fotograma siguiente, mide si cabe: si no, le añade detrás una
 * copia (`.marquesina-copia`, oculta a los lectores de pantalla) y la caja pasa a `.corre`, que lo hace correr en bucle,
 * con una vuelta que dura lo que tarda en pasar el texto entero a VELOCIDAD_MARQUESINA_EM_S (un texto más largo tarda
 * más, y se lee igual). Mide solo el último contenido que llegó a esa caja (su turno): con dos en el mismo fotograma, la
 * medida del primero ya no toca nada (spec 247). Y vuelve a medir cada vez que la caja cambia de tamaño: al enseñarse,
 * al girar el móvil. La usan el banner de hijo3, los botones de hijo5, el listado de paradas del padre, la línea de
 * datos de P7 y las frases de carga (rotarFrasesDeCarga), que con una frase que corre esperan su vuelta (spec 248).
 * @param {HTMLElement} caja - la que recorta
 * @param {string} contenido - lo que enseña; vacío, la deja vacía y quieta
 * @param {{ html?: boolean }} [opciones]
 * @returns {Promise<number>} lo que dura una vuelta, en ms, si corre; 0 si cabe, si está vacía o si antes de medirse
 *   le llegó a la caja otro contenido
 */
export function ponerEnMarquesina(caja, contenido, { html = false } = {}) {
    const texto = _textoDeMarquesina(caja);
    if (html) texto.innerHTML = contenido || '';
    else texto.textContent = contenido || '';
    caja.classList.remove('corre');
    _vueltasDeMarquesina.get(texto)?.cancel();
    const turno = (_turnosDeMarquesina.get(caja) || 0) + 1;
    _turnosDeMarquesina.set(caja, turno);
    _observarMarquesina(caja);
    if (!contenido) return Promise.resolve(0);
    return new Promise((resolver) => {
        requestAnimationFrame(() => resolver(_turnosDeMarquesina.get(caja) === turno ? _decidirMarquesina(caja) : 0));
    });
}

/** La velocidad a la que corre un texto en marquesina, en anchos de letra (em) por segundo: la de leerlo cómodo. */
const VELOCIDAD_MARQUESINA_EM_S = 4;
/** El turno de cada caja: el número del último contenido que le llegó (ponerEnMarquesina). */
const _turnosDeMarquesina = new WeakMap();
/** La vuelta de cada texto que corre (una animación de la página: el texto no lleva estilo en línea). */
const _vueltasDeMarquesina = new WeakMap();
/** Las cajas que ya se miran al cambiar de tamaño, y quien las mira. */
const _marquesinasObservadas = new WeakSet();
let _observadorDeMarquesinas = null;

/** El texto de la caja, su hijo `.marquesina-texto`; si no lo tiene, lo crea en lugar de lo que hubiera. */
function _textoDeMarquesina(caja) {
    caja.classList.add('marquesina');
    let texto = caja.querySelector(':scope > .marquesina-texto');
    if (!texto) {
        texto = document.createElement('span');
        texto.className = 'marquesina-texto';
        caja.replaceChildren(texto);
    }
    return texto;
}

/** Mide si el texto cabe en la caja: si no, le pone su copia y lo pone a correr. Lo que dura una vuelta, en ms, o 0. */
function _decidirMarquesina(caja) {
    const texto = caja.querySelector(':scope > .marquesina-texto');
    if (!texto) return 0;
    _vueltasDeMarquesina.get(texto)?.cancel();
    _vueltasDeMarquesina.delete(texto);
    texto.querySelector(':scope > .marquesina-copia')?.remove();
    caja.classList.remove('corre');
    if (!texto.textContent || caja.scrollWidth <= caja.clientWidth) return 0;
    const copia = document.createElement('span');
    copia.className = 'marquesina-copia';
    copia.setAttribute('aria-hidden', 'true');
    copia.append(...[...texto.childNodes].map((nodo) => nodo.cloneNode(true)));
    texto.append(copia);
    caja.classList.add('corre');
    // Una vuelta mueve el texto la mitad de su ancho con la copia: así la copia queda donde empezaba el original, y como
    // el hueco (2rem) va detrás del original y delante de la copia, la vuelta no da saltos.
    const em = Number.parseFloat(getComputedStyle(texto).fontSize) || 16;
    const vuelta = Math.round((texto.offsetWidth / 2) / (VELOCIDAD_MARQUESINA_EM_S * em) * 1000);
    _vueltasDeMarquesina.set(texto, texto.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-50%)' }], {
        duration: vuelta, iterations: Infinity, easing: 'linear',
    }));
    return vuelta;
}

/** Al cambiar la caja de tamaño (al enseñarse, al girar el móvil) se vuelve a medir; una caja que ya no está, se suelta. */
function _observarMarquesina(caja) {
    if (typeof ResizeObserver !== 'function' || _marquesinasObservadas.has(caja)) return;
    _marquesinasObservadas.add(caja);
    _observadorDeMarquesinas ??= new ResizeObserver((entradas) => {
        for (const { target } of entradas) {
            if (target.isConnected) _decidirMarquesina(target);
            else {
                _observadorDeMarquesinas.unobserve(target);
                _marquesinasObservadas.delete(target);
            }
        }
    });
    _observadorDeMarquesinas.observe(caja);
}

/**
 * Las frases que rotan en las pantallas de carga (la del padre y la de arrancar una aventura en la selección): una al
 * azar cada 5 s —o, si no cabe y corre en marquesina, cuando ha dado su vuelta entera—, sin repetir la anterior, con un
 * fundido de 400 ms (docs/estudio-caminos.md, K-28).
 * @param {HTMLElement} elemento - donde se pintan
 * @param {string[]} frases - el banco de frases del idioma (`TRADUCCIONES_REANUDACION[idioma].frasesCarga`)
 * @returns {() => void} la que las para: cancela también el fundido pendiente, para que ninguna frase vuelva a
 *   pintarse después, y deja el elemento vacío
 */
export function rotarFrasesDeCarga(elemento, frases) {
    let ultima = -1;
    let fundido = null;
    let siguiente = null;
    let parada = false;
    const mostrar = () => {
        let idx = Math.floor(Math.random() * frases.length);
        if (frases.length > 1 && idx === ultima) idx = (idx + 1) % frases.length;
        ultima = idx;
        elemento.style.opacity = '0';
        clearTimeout(fundido);
        fundido = setTimeout(() => {
            elemento.style.opacity = '1';
            // La siguiente, a los 5 s de esta; si esta corre en marquesina, cuando ha dado su vuelta entera.
            void ponerEnMarquesina(elemento, frases[idx]).then((vuelta) => {
                if (!parada) siguiente = setTimeout(mostrar, Math.max(4600, vuelta));
            });
        }, 400);
    };
    mostrar();
    return () => {
        parada = true;
        clearTimeout(siguiente);
        clearTimeout(fundido);
        elemento.style.opacity = '0';
        void ponerEnMarquesina(elemento, '');
    };
}

/**
 * La tarjeta de valoración: la única forma de pedir una valoración ligera, de una a cinco estrellas y sin comentario
 * (css/valoracion.css). La enseñan la selección, en P12, y el padre, al 33 % y al 66 % de la aventura; la capa la pone
 * cada uno en su hoja. Sale abajo en el centro, con un fundido, y una tarjeta nueva quita la que hubiera. Tocar una
 * estrella llama a `alElegir` con su número y la cierra; durante el fundido de salida (350 ms) la tarjeta aún se ve y se
 * puede tocar, y ese segundo toque no hace nada. Sin tocarla, se cierra sola a los 7 s (spec 249).
 * @param {{ pregunta: string, alElegir: (estrellas: number) => void }} datos - la pregunta, en el idioma elegido, y qué
 *   hacer con la valoración (enviarla, con `enviarValoracion` de js/feedback-forms.js)
 */
export function mostrarPulsoValoracion({ pregunta, alElegir }) {
    document.getElementById('pulso-valoracion')?.remove();
    const tarjeta = document.createElement('div');
    tarjeta.id = 'pulso-valoracion';
    tarjeta.className = 'pulso-valoracion';
    let cerrada = false;
    const cerrar = () => {
        if (cerrada) return;
        cerrada = true;
        tarjeta.classList.remove('visible');
        setTimeout(() => tarjeta.remove(), 350);
    };
    const texto = document.createElement('div');
    texto.className = 'pulso-valoracion-texto';
    texto.textContent = pregunta;
    const estrellas = document.createElement('div');
    estrellas.className = 'pulso-valoracion-estrellas';
    for (let n = 1; n <= 5; n++) {
        const estrella = document.createElement('button');
        estrella.type = 'button';
        estrella.className = 'pulso-valoracion-estrella';
        estrella.dataset.n = String(n);
        estrella.textContent = '★';
        estrella.addEventListener('click', () => {
            if (cerrada) return;
            alElegir(n);
            cerrar();
        });
        estrellas.append(estrella);
    }
    tarjeta.append(texto, estrellas);
    document.body.append(tarjeta);
    requestAnimationFrame(() => tarjeta.classList.add('visible'));
    setTimeout(cerrar, 7000);
}

/**
 * Las banderas de los idiomas: la única forma de montarlas, con su hoja (css/banderas.css). Un botón por idioma del
 * catálogo y en su orden (MAPEO_IDIOMAS, js/indice-aventuras.js, la única tabla de banderas), con su código en
 * `data-idioma` y su nombre como etiqueta; pulsarlo llama a `alElegir` con el código. Pone las banderas en `contenedor`
 * en lugar de lo que tuviera (el logo girando mientras llega el catálogo). Las monta P2 de la selección (spec 210).
 * @param {HTMLElement} contenedor - la rejilla (`.banderas`)
 * @param {Record<string, { nombre: string, bandera: string }>} catalogo - MAPEO_IDIOMAS
 * @param {(idioma: string) => void} alElegir - qué hacer con el idioma pulsado
 */
export function montarBanderas(contenedor, catalogo, alElegir) {
    const casillas = Object.entries(catalogo).map(([idioma, { nombre, bandera }]) => {
        const casilla = document.createElement('div');
        casilla.className = 'bandera-container';
        const boton = document.createElement('button');
        boton.type = 'button';
        boton.className = 'bandera-btn';
        boton.dataset.idioma = idioma;
        boton.setAttribute('aria-label', nombre);
        const imagen = document.createElement('img');
        imagen.className = 'bandera';
        imagen.src = bandera;
        imagen.alt = '';
        boton.append(imagen);
        boton.addEventListener('click', () => alElegir(idioma));
        casilla.append(boton);
        return casilla;
    });
    contenedor.replaceChildren(...casillas);
}

/**
 * Oculta la interfaz de un hijo (su `body`) hasta que el padre confirma el apretón de manos, y devuelve con qué
 * enseñarla: le devuelve al `body` su display propio, o `displayPorDefecto` si no tenía ninguno. La llaman hijo1 a
 * hijo5 en la parte síncrona de su módulo, antes de cualquier `await`: con `await` de nivel superior, el `load` del
 * iframe salta mientras el módulo espera, y un ocultado posterior dejaría la interfaz a la vista ese rato (spec 86).
 *
 * @param {string} [displayPorDefecto='block'] - El display del `body` al enseñarlo, si no tenía uno propio.
 * @returns {() => void} Enseñar la interfaz.
 */
export function ocultarInterfazHastaConfirmar(displayPorDefecto = 'block') {
    const displayPropio = globalThis.document?.body?.style?.display || '';
    if (globalThis.document?.body) globalThis.document.body.style.display = 'none';
    return () => {
        const body = globalThis.document?.body;
        if (body) body.style.display = displayPropio || displayPorDefecto;
    };
}

/**
 * Fuegos artificiales en un canvas: ráfagas de partículas que salen de un punto al azar, caen con la gravedad y brillan,
 * hasta que se acaba el plazo; entonces borra el canvas y llama a `alTerminar` (docs/estudio-caminos.md, K-28). Lo usan
 * el puzzle al resolverse y la escena final del vídeo de introducción, cada uno con sus números.
 * @param {HTMLCanvasElement} canvas - donde se dibujan (se borra al empezar y al acabar)
 * @param {Object} o - los números: `duracionMs`; `colores`; `velocidad` (cada componente sale entre -velocidad/2 y
 *   +velocidad/2); `vida` (fotogramas); `tamanoMinimo` y `tamanoRango` (el radio sale entre el mínimo y el mínimo más
 *   el rango); `maxParticulas` (no lanza otra ráfaga mientras haya tantas); `porRafaga`; `alturaRafaga` (fracción de
 *   la altura del canvas, desde arriba, en la que salen las ráfagas); `gravedad` (lo que gana la velocidad vertical en
 *   cada fotograma); `brillo` (el `shadowBlur`); y `alTerminar`, opcional
 */
export function lanzarFuegosArtificiales(canvas, {
    duracionMs, colores, velocidad, vida, tamanoMinimo, tamanoRango, maxParticulas, porRafaga, alturaRafaga, gravedad, brillo,
    alTerminar = null,
}) {
    const ctx = canvas.getContext('2d');
    const particulas = [];
    let inicio = null;
    const crear = (x, y) => ({
        x, y,
        vx: (Math.random() - 0.5) * velocidad,
        vy: (Math.random() - 0.5) * velocidad,
        vida,
        color: colores[Math.floor(Math.random() * colores.length)],
        tamano: Math.random() * tamanoRango + tamanoMinimo,
    });
    const fotograma = (ts) => {
        if (!inicio) inicio = ts;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (ts - inicio >= duracionMs) {
            if (alTerminar) alTerminar();
            return;
        }
        if (particulas.length < maxParticulas) {
            const x = Math.random() * canvas.width;
            const y = Math.random() * canvas.height * alturaRafaga;
            for (let i = 0; i < porRafaga; i++) particulas.push(crear(x, y));
        }
        for (let i = particulas.length - 1; i >= 0; i--) {
            const p = particulas[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += gravedad;
            p.vida--;
            if (p.vida <= 0) { particulas.splice(i, 1); continue; }
            ctx.beginPath();
            ctx.fillStyle = p.color;
            ctx.shadowColor = p.color;
            ctx.shadowBlur = brillo;
            ctx.arc(p.x, p.y, p.tamano, 0, Math.PI * 2);
            ctx.fill();
            ctx.closePath();
        }
        requestAnimationFrame(fotograma);
    };
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    requestAnimationFrame(fotograma);
}

/** El SHA-256 del código de desarrollador: el único sitio que lo guarda (docs/GUIA-COMPLETA.md §24). */
const CODIGO_DEV_HASH = 'b88919efac1f1343b21bbaa3cbc788362ee3e525d74f72c176616f71ddad0df8';

/** @returns {Promise<boolean>} si `codigo` es el de desarrollador (compara su SHA-256 con el guardado) */
export async function esCodigoDev(codigo) {
    if (!codigo) return false;
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(codigo));
    const hex = Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, '0')).join('');
    return hex === CODIGO_DEV_HASH;
}

/**
 * La ventana que pide el código de desarrollador: la única de la aplicación, para el modo desarrollador del padre y de la
 * selección y para el panel de registros (docs/estudio-caminos.md, K-28; docs/GUIA-COMPLETA.md §24). Con el código
 * bueno se cierra y corre `alAcertar`; con uno malo, lo dice y vacía el campo. Enter confirma y Escape la cierra. Si ya
 * está abierta, no abre otra.
 * @param {Object} o
 * @param {string} o.titulo - lo que dice arriba
 * @param {string} o.prefijoId - el de los ids de su campo, su error y sus botones (`-input`, `-error`, `-cancel`, `-ok`)
 * @param {number} o.zIndex - su capa
 * @param {number} [o.fondo=0.8] - la opacidad del fondo oscuro
 * @param {string} [o.registro='[DEV]'] - el prefijo de su error en el registro
 * @param {() => (void|Promise<void>)} o.alAcertar
 */
export function pedirCodigoDev({ titulo, prefijoId, zIndex, fondo = 0.8, registro = '[DEV]', alAcertar }) {
    if (document.getElementById(`${prefijoId}-input`)) return;
    const overlay = document.createElement('div');
    overlay.style.cssText = `position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,${fondo});z-index:${zIndex};display:flex;align-items:center;justify-content:center;font-family:Arial,Helvetica,sans-serif;`;
    overlay.innerHTML = `<div style="background:#1a1a2e;border-radius:1rem;padding:2rem 1.5rem;width:min(90vw,22rem);text-align:center;border:2px solid #f5a623;">
        <p style="color:#f5a623;font-size:1.1rem;font-weight:bold;margin:0 0 1rem 0;">${titulo}</p>
        <form autocomplete="off" onsubmit="return false" style="margin:0;">
        <input id="${prefijoId}-input" type="password" maxlength="20" autocomplete="off"
            style="width:100%;padding:0.9rem;border:2px solid #555;border-radius:0.6rem;font-size:1.6rem;text-align:center;letter-spacing:0.5rem;background:#0d0d1a;color:#fff;box-sizing:border-box;" />
        <p id="${prefijoId}-error" style="color:#ff4444;font-size:0.85rem;margin:0.5rem 0 0 0;min-height:1.2em;"></p>
        <div style="display:flex;gap:0.8rem;margin-top:0.8rem;">
            <button type="button" id="${prefijoId}-cancel" style="flex:1;padding:0.7rem;background:transparent;color:#aaa;border:1px solid #555;border-radius:0.6rem;cursor:pointer;font-size:0.95rem;">Cancelar</button>
            <button type="button" id="${prefijoId}-ok" style="flex:1;padding:0.7rem;background:#f5a623;color:#000;border:none;border-radius:0.6rem;cursor:pointer;font-size:0.95rem;font-weight:bold;">OK</button>
        </div>
        </form>
    </div>`;
    document.body.appendChild(overlay);
    const input = overlay.querySelector(`#${prefijoId}-input`);
    const errorEl = overlay.querySelector(`#${prefijoId}-error`);
    input.focus();
    const cerrar = () => { try { document.body.removeChild(overlay); } catch (_e) { /* ya cerrada */ } };
    let confirmando = false;
    const confirmar = async () => {
        if (confirmando) return;
        confirmando = true;
        try {
            const codigo = input.value.trim();
            if (!codigo) { errorEl.textContent = 'Introduce el código'; confirmando = false; return; }
            if (!(await esCodigoDev(codigo))) {
                errorEl.textContent = 'Código incorrecto';
                input.value = '';
                input.focus();
                confirmando = false;
                return;
            }
            cerrar();
            await alAcertar();
        } catch (err) {
            (globalThis.logger || console).error(`${registro} Error con el código de desarrollador:`, err?.message || err);
            confirmando = false;
        }
    };
    overlay.querySelector(`#${prefijoId}-cancel`).addEventListener('click', cerrar);
    overlay.querySelector(`#${prefijoId}-ok`).addEventListener('click', confirmar);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') confirmar(); if (e.key === 'Escape') cerrar(); });
}

/**
 * Reintenta una operación hasta que esté disponible
 * @param {Function} checkFn - Función que retorna true cuando está listo
 * @param {Object} [options] - Opciones
 * @param {number} [options.maxIntentos=10] - Máximo de intentos
 * @param {number} [options.intervalo=100] - Intervalo entre intentos (ms)
 * @param {string} [options.mensaje=''] - Mensaje de log
 * @returns {Promise<boolean>} Promise que resuelve cuando está listo
 */
export function retryUntilAvailable(checkFn, options) {
    const { maxIntentos = 10, intervalo = 100, mensaje = '' } = options ?? {};

    return new Promise((resolve) => {
        let intentos = 0;

        const intentar = function() {
            intentos++;

            try {
                if (checkFn()) {
                    if (mensaje) (globalThis.logger || console).info(`[utils] ${mensaje} - disponible después de ${intentos} intentos`);
                    resolve(true);
                    return;
                }
            } catch {
                // Ignorar errores en checkFn
            }

            if (intentos >= maxIntentos) {
                if (mensaje) (globalThis.logger || console).warn(`[utils] ${mensaje} - no disponible después de ${maxIntentos} intentos`);
                resolve(false);
                return;
            }

            setTimeout(intentar, intervalo);
        };

        intentar();
    });
}

/**
 * Debounce de una función
 * @param {Function} fn - Función a ejecutar
 * @param {number} espera - Tiempo de espera en ms
 * @returns {Function} Función con debounce
 */
export function debounce(fn, espera) {
    let timeoutId;

    return function(...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => fn.apply(this, args), espera);
    };
}

/**
 * Espera un tiempo determinado
 * @param {number} ms - Milisegundos a esperar
 * @returns {Promise<void>}
 */
export function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// ── Pedir un dato: una sola forma, con plazo y reintentos (estudio K-175, guía §25.18) ─────────────────────────────
//
// Todo lo que la app descarga a demanda pasa por pedirConReintentos(): la API (fetchWithRetry, js/api-client.js), los
// JSON que se piden sin token (pedirJson: los párrafos, la demo de la selección, los textos de Jaime) y los módulos de
// datos (importarConReintentos). Antes cada pieza pedía a su manera y solo la API tenía plazo y reintentos, con dos
// huecos medidos: el plazo agotado no se reintentaba, y en WebKit tampoco el corte de red, porque el filtro buscaba la
// palabra «fetch» en un mensaje que allí es «Load failed». Y el plazo solo llegaba hasta las cabeceras: un cuerpo que se
// atascaba no tenía límite.

/** Plazo de cada intento: hasta la respuesta ENTERA (cabeceras y cuerpo). */
const PLAZO_PETICION_MS = 15000;
/** Reintentos después del primer intento. */
const REINTENTOS_PETICION = 4;
/** Espera antes del primer reintento; se dobla en cada uno: 1 s, 2 s, 4 s y 8 s. */
const ESPERA_BASE_REINTENTO_MS = 1000;

/**
 * Lo que dice una cabecera `Retry-After` (segundos o una fecha), en milisegundos desde ahora; undefined si no dice nada.
 * @param {string|null} valor
 * @returns {number|undefined}
 */
export function msDeRetryAfter(valor) {
    if (!valor) return undefined;
    const segundos = Number(valor);
    if (Number.isFinite(segundos)) return Math.max(0, segundos * 1000);
    const fecha = Date.parse(valor);
    return Number.isFinite(fecha) ? Math.max(0, fecha - Date.now()) : undefined;
}

/**
 * La respuesta que se inventa el service worker cuando no hay red ni copia (`sinConexion`, sw.js) lleva esta cabecera: es
 * un 503 que no manda ningún servidor, y la app la lee como «sin red», no como un servidor caído (estudio K-199). El nombre
 * está escrito también en sw.js, que no puede importar este módulo.
 */
export const CABECERA_SIN_CONEXION = 'X-VV-Sin-Conexion';

/** ¿Es la respuesta que se inventa el service worker cuando no hay red? */
export function esRespuestaSinConexion(respuesta) {
    return respuesta?.headers?.get?.(CABECERA_SIN_CONEXION) === '1';
}

/** El error de una petición que no ha llegado a ningún servidor (la contestó el service worker, sin red). */
export function errorSinConexion(descripcion) {
    const error = new Error(`${descripcion}: sin conexión`);
    error.sinRed = true;
    return error;
}

/**
 * Si un fallo merece otro intento: el plazo vencido, el corte de red, un 5xx, un 429 y un 408 (el servidor se cansó de
 * esperar la petición: es un plazo, estudio K-200). El corte de red es un `TypeError` en los tres motores (su mensaje
 * cambia: «Failed to fetch», «NetworkError…», «Load failed»), y también lo es el de un `import()` que no llega, que además
 * no dice su estado HTTP; la respuesta que se inventa el service worker sin red llega con `sinRed`. Cualquier otro 4xx es
 * la respuesta del servidor y aquí no se reintenta; un error de formato (`SyntaxError`) tampoco.
 */
function _esReintentable(error) {
    if (error?.plazoVencido || error?.sinRed) return true;
    const estado = error?.status ?? error?.statusCode;
    if (Number.isInteger(estado) && estado > 0) return estado >= 500 || estado === 429 || estado === 408;
    return error?.name === 'TypeError';
}

function _motivoDelFallo(error) {
    if (error?.plazoVencido) return 'sin respuesta en el plazo';
    if (error?.sinRed) return 'sin conexión';
    const estado = error?.status ?? error?.statusCode;
    if (Number.isInteger(estado) && estado > 0) return `HTTP ${estado}`;
    return error?.message || String(error);
}

/**
 * La clase de un fallo para la imagen de aviso (guía §31.1, estudio K-176), con el número de la respuesta cuando lo hay:
 * - `sin-red`: el teléfono dice que no tiene red; nadie contesta (el corte o el plazo vencido); el servidor se cansó de
 *   esperar (408), o contesta el service worker por él. Sin número: no contestó ningún servidor.
 * - `servidor`: el servidor contesta con un error (un 5xx, un 429 o un 4xx), con su número; o llega algo que no se puede
 *   leer, sin número.
 * @param {*} error - El error con que se rinde una petición (el de pedirConReintentos, o un ApiClientError)
 * @returns {{clase: 'sin-red'|'servidor', numero: number|null}}
 */
export function clasificarFallo(error) {
    const sinRed = { clase: 'sin-red', numero: null };
    if (globalThis.navigator?.onLine === false) return sinRed;
    if (error?.plazoVencido || error?.sinRed) return sinRed;
    if (['OFFLINE', 'NETWORK_ERROR', 'TIMEOUT'].includes(error?.codigo)) return sinRed;
    const estado = error?.status ?? error?.statusCode;
    if (estado === 408) return sinRed;
    if (Number.isInteger(estado) && estado > 0) return { clase: 'servidor', numero: estado };
    if (error?.name === 'TypeError') return sinRed;
    return { clase: 'servidor', numero: null };
}

/**
 * La clase de un fallo, como clasificarFallo, y además: si nadie contesta pero el teléfono dice que tiene red, se pregunta
 * a nuestra propia web por `version.json` (el service worker nunca lo guarda: siempre va a la red). Si contesta, hay
 * internet y lo que no contesta es el servidor de los datos. Con el front y el back en sitios distintos, esto separa
 * «sin red» de «el servidor no contesta»; con un solo servidor, si él no contesta tampoco contesta la web, y sale «sin
 * red». La respuesta que se inventa el service worker no se pregunta: su `fetch` a la misma web ya falló.
 * @param {*} error
 * @param {{plazoMs?: number}} [opciones]
 * @returns {Promise<{clase: 'sin-red'|'servidor', numero: number|null}>}
 */
export async function clasificarFalloConSonda(error, { plazoMs = 3000 } = {}) {
    const clase = clasificarFallo(error);
    if (clase.clase !== 'sin-red' || globalThis.navigator?.onLine === false || error?.sinRed) return clase;
    const control = new AbortController();
    const temporizador = setTimeout(() => control.abort(), plazoMs);
    try {
        await fetch(`version.json?_v=${Date.now().toString(36)}`, { cache: 'no-store', signal: control.signal });
        return { clase: 'servidor', numero: null };
    } catch {
        return clase;
    } finally {
        clearTimeout(temporizador);
    }
}

/**
 * Por qué no llega un fichero que no dice su estado: el evento `error` de una foto, un audio, un vídeo o un script no trae el
 * número de la respuesta (estudio K-201). Una petición `HEAD` a la misma dirección lo averigua sin descargar el fichero; el
 * service worker solo atiende `GET`, así que va a la red. Devuelve el error con que clasificar el fallo (clasificarFallo):
 * el corte de red, tal cual; sin respuesta en el plazo, con `plazoVencido`; una respuesta de error, con su `status`; y si
 * la dirección contesta bien, un error sin número: el fichero llega y no se puede leer.
 * @param {string|URL} url
 * @param {{plazoMs?: number}} [opciones]
 * @returns {Promise<Error>}
 */
export async function errorDeUnFichero(url, { plazoMs = 5000 } = {}) {
    const control = new AbortController();
    const temporizador = setTimeout(() => control.abort(), plazoMs);
    try {
        const respuesta = await fetch(url, { method: 'HEAD', cache: 'no-store', signal: control.signal });
        if (!respuesta.ok) return Object.assign(new Error(`${url}: HTTP ${respuesta.status}`), { status: respuesta.status });
        return new Error(`${url}: llega y no se puede leer`);
    } catch (error) {
        if (control.signal.aborted) return Object.assign(new Error(`${url}: sin respuesta en ${plazoMs} ms`), { name: 'TimeoutError', plazoVencido: true });
        return error;
    } finally {
        clearTimeout(temporizador);
    }
}

/**
 * Quien escucha cada intento fallido de lo que pide el usuario: «lo que falta» del bus de cada frame (js/mensajeria.js), que con
 * el primero enseña la imagen de aviso, sin esperar a que se agoten los reintentos (estudio K-176).
 */
const _oyentesDeIntentosFallidos = new Set();

/** Escucha cada intento fallido de pedirConReintentos que no sea de fondo. Devuelve con qué dejar de escuchar. */
export function escucharIntentosFallidos(oyente) {
    _oyentesDeIntentosFallidos.add(oyente);
    return () => _oyentesDeIntentosFallidos.delete(oyente);
}

function _avisarIntentoFallido(error, descripcion) {
    for (const oyente of _oyentesDeIntentosFallidos) {
        try { oyente(error, descripcion); } catch (e) { (globalThis.logger || console).error('[pedir] Quien escucha los intentos fallidos falló:', e); }
    }
}

/**
 * Pide algo a la red con plazo y reintentos. `pedir(intento, señal)` hace UN intento (el primero es el 0) y recibe una
 * señal que se aborta al vencer su plazo: quien hace un `fetch` se la pasa, y así el plazo corta también el cuerpo. Un
 * intento que no termina en el plazo se da por perdido aunque no se pueda abortar (un `import()`). Entre intentos espera
 * la base doblada en cada uno, o lo que diga un 429 (`error.reintentarTrasMs`) si es más. Al rendirse lanza el error del
 * último intento, y cada llamador lo trata como siempre; el plazo vencido llega con `name === 'TimeoutError'` y
 * `plazoVencido: true`. Cada reintento y cada rendición se dicen en la consola, y cada intento fallido se avisa a quien
 * escucha (escucharIntentosFallidos), salvo con `deFondo`: lo que se pide antes de que el usuario lo pida (una descarga
 * adelantada) no enseña la imagen de aviso.
 * @template T
 * @param {(intento: number, señal: AbortSignal) => Promise<T>} pedir
 * @param {{plazoMs?: number, reintentos?: number, esperaBaseMs?: number, descripcion?: string, deFondo?: boolean}} [opciones]
 * @returns {Promise<T>}
 */
export async function pedirConReintentos(pedir, opciones = {}) {
    const {
        plazoMs = PLAZO_PETICION_MS,
        reintentos = REINTENTOS_PETICION,
        esperaBaseMs = ESPERA_BASE_REINTENTO_MS,
        descripcion = 'petición',
        deFondo = false,
    } = opciones;
    const logger = globalThis.logger || console;
    for (let intento = 0; ; intento++) {
        const control = new AbortController();
        let temporizador;
        const plazo = new Promise((_resuelve, rechaza) => {
            temporizador = setTimeout(() => {
                const vencido = new Error(`${descripcion}: sin respuesta en ${plazoMs} ms`);
                vencido.name = 'TimeoutError';
                vencido.plazoVencido = true;
                rechaza(vencido);
                control.abort(vencido);
            }, plazoMs);
        });
        try {
            return await Promise.race([pedir(intento, control.signal), plazo]);
        } catch (error) {
            if (!deFondo) _avisarIntentoFallido(error, descripcion);
            const reintentable = _esReintentable(error);
            if (intento >= reintentos || !reintentable) {
                if (reintentable) logger.warn(`[pedir] ${descripcion}: se rinde tras ${intento + 1} intentos (${_motivoDelFallo(error)})`);
                throw error;
            }
            const espera = Math.max(error?.reintentarTrasMs ?? 0, esperaBaseMs * 2 ** intento);
            logger.info(`[pedir] ${descripcion}: intento ${intento + 1} fallido (${_motivoDelFallo(error)}); otro en ${espera} ms`);
            await sleep(espera);
        } finally {
            clearTimeout(temporizador);
        }
    }
}

/**
 * Un JSON que se pide sin token: los párrafos (js/data-loader.js), la demo de la selección y los textos de Jaime. Por
 * pedirConReintentos; una respuesta que no es 2xx falla con su `status`, y la que se inventa el service worker sin red,
 * con `sinRed`.
 * @param {string|URL} url - Relativa a la página que llama, como cualquier fetch
 * @param {object} [opciones] - Las de pedirConReintentos
 * @returns {Promise<any>}
 */
export function pedirJson(url, opciones = {}) {
    return pedirConReintentos(async (_intento, senal) => {
        const respuesta = _comprobarRespuesta(await fetch(url, { signal: senal }), url);
        return respuesta.json();
    }, { descripcion: String(url), ...opciones });
}

/**
 * Una tesela de un mapa de MapLibre (el protocolo `reintento://`, transformRequestConReintentos): con el plazo y los reintentos de
 * pedirConReintentos, en segundo plano (los mapas no enseñan la imagen de aviso de lo que no llega), y como la pide quien
 * la usa: sus bytes, su JSON o su texto. Con `cancelacion`, la señal de quien la pide (MapLibre, cuando la tesela ya no
 * hace falta), deja de pedirla: una cancelación no se reintenta (spec 253).
 * @param {string} url
 * @param {{ tipo?: 'arrayBuffer'|'json'|'string', cancelacion?: AbortSignal }} [opciones]
 * @returns {Promise<ArrayBuffer|object|string>}
 */
export function pedirTesela(url, { tipo = 'arrayBuffer', cancelacion } = {}) {
    return pedirConReintentos(async (_intento, senal) => {
        if (cancelacion?.aborted) throw new DOMException('La tesela ya no hace falta', 'AbortError');
        const juntas = new AbortController();
        const cortar = () => juntas.abort();
        senal.addEventListener('abort', cortar, { once: true });
        cancelacion?.addEventListener('abort', cortar, { once: true });
        const respuesta = _comprobarRespuesta(await fetch(url, { signal: juntas.signal }), url);
        if (tipo === 'json') return respuesta.json();
        if (tipo === 'string') return respuesta.text();
        return respuesta.arrayBuffer();
    }, { descripcion: `una tesela del mapa (${url})`, deFondo: true });
}

/** Los MapLibre de este documento que ya tienen el protocolo `reintento://` (transformRequestConReintentos). */
const _conProtocoloDeReintentos = new WeakSet();

/**
 * Las teselas de un mapa de MapLibre, con reintentos: una que falla o no contesta en su plazo se vuelve a pedir, en vez de
 * quedarse sin pintar. Registra en `maplibregl`, una vez por documento, un protocolo propio, `reintento://`, que pide cada
 * tesela con pedirTesela, y devuelve el `transformRequest` que manda a él las teselas del mapa. Lo usan los tres mapas: el
 * del padre y el fondo de los dos de Leaflet (js/estilos-mapa.js). Sin addProtocol (el mapa falso de los tests), las
 * teselas van tal cual (spec 253).
 * @param {object} maplibregl - El MapLibre del documento
 * @returns {(url: string, tipo: string) => {url: string}}
 */
export function transformRequestConReintentos(maplibregl) {
    const conReintentos = typeof maplibregl.addProtocol === 'function';
    if (conReintentos && !_conProtocoloDeReintentos.has(maplibregl)) {
        maplibregl.addProtocol('reintento', (peticion, cancelacion) => pedirTesela(peticion.url.slice('reintento://'.length), {
            tipo: peticion.type === 'json' || peticion.type === 'string' ? peticion.type : 'arrayBuffer',
            cancelacion: cancelacion.signal,
        }).then((data) => ({ data })));
        _conProtocoloDeReintentos.add(maplibregl);
    }
    return (url, tipo) => ({ url: conReintentos && tipo === 'Tile' ? `reintento://${url}` : url });
}

/**
 * La respuesta de un fetch, si es buena; si no, el error que la describe: «sin red» la que se inventa el service worker, y
 * su número HTTP (con lo que diga su Retry-After) la que no es 2xx. La usan pedirJson y pedirTesela.
 */
function _comprobarRespuesta(respuesta, url) {
    if (esRespuestaSinConexion(respuesta)) throw errorSinConexion(String(url));
    if (!respuesta.ok) {
        const error = new Error(`${url}: HTTP ${respuesta.status}`);
        error.status = respuesta.status;
        error.reintentarTrasMs = msDeRetryAfter(respuesta.headers.get('Retry-After'));
        throw error;
    }
    return respuesta;
}

let _direccionesNuevas = 0;

/**
 * La misma dirección con un `_v` que no se repite nunca: para volver a pedir algo a la red. Un navegador puede no volver a
 * pedir una dirección que ya pidió: WebKit, la de un `<img>` que dio error; todos, la de un `import()` que falló (medido en
 * los cuatro navegadores, spec 198). Con una dirección nueva, la pide siempre. El service worker quita `_v` de la clave de
 * sus dos cachés (sw.js), así que la copia queda bajo la dirección de verdad, una sola vez. `set` cambia el `_v` que ya
 * llevara: nunca se acumulan.
 * @param {string|URL} url - Una dirección relativa se resuelve contra la página
 * @returns {string} La dirección absoluta, con su `_v`
 */
function direccionNueva(url) {
    const otra = new URL(url, globalThis.location?.href);
    _direccionesNuevas += 1;
    otra.searchParams.set('_v', `${Date.now().toString(36)}${_direccionesNuevas}`);
    return otra.href;
}

/**
 * Vuelve a pedir el fichero de un `<img>`, un `<audio>` o un `<video>`: la única forma de la app (ESLint no deja `.load()`
 * fuera de este fichero). Con una dirección nueva (direccionNueva), la que lo vuelve a pedir en los cuatro navegadores, con
 * un 404 y con la red colgada (medido; con la misma dirección o con `.load()`, una imagen no se vuelve a pedir en WebKit).
 * Poner `src` arranca la carga de un `<audio>` o un `<video>`, igual que `.load()`.
 * @param {HTMLImageElement|HTMLMediaElement} elemento
 * @param {string} [url] - La dirección del fichero; si no se da, la que el elemento tiene puesta
 */
export function volverAPedir(elemento, url) {
    const direccion = url || elemento.currentSrc || elemento.src;
    if (!direccion) {
        (globalThis.logger || console).warn('[utils] volverAPedir: el elemento no tiene ningún fichero que pedir');
        return;
    }
    elemento.src = direccionNueva(direccion);
}

/** Las imágenes con un reintento de tesela programado (reintentarTesela): no se les programa otro. */
const _teselasConReintentoPendiente = new WeakSet();

/** Si una imagen ha llegado entera: cargada y no rota. */
function _imagenCargada(img) {
    return img.complete && img.naturalWidth > 0;
}

/**
 * Una tesela de un mapa que no ha llegado, la de un `<img>` (las miniaturas del selector de mapa del padre, por vigilarTesela): la vuelve a
 * pedir con volverAPedir, con la pauta de pedirConReintentos (la espera base, doblada en cada intento, hasta
 * REINTENTOS_PETICION veces), y al rendirse lo dice en la consola. Los intentos se cuentan en la propia imagen, y la que ya
 * tiene uno programado no programa otro. Si cuando le toca la imagen ya ha llegado (la petición que se daba por perdida
 * contesta al fin) o el mapa ya la ha quitado, no la vuelve a pedir: ya no hace falta, como la que cancela MapLibre en
 * pedirTesela (spec 253).
 * @param {HTMLImageElement} img
 * @param {string} url - la dirección de la tesela
 * @param {() => void} [alVolverAPedir] - lo que se hace cada vez que la vuelve a pedir (vigilarTesela: ponerle su plazo)
 * @returns {boolean} true si tiene otro intento programado; false si se rinde
 */
export function reintentarTesela(img, url, alVolverAPedir) {
    if (_teselasConReintentoPendiente.has(img)) return true;
    const logger = globalThis.logger || console;
    const intento = Number(img.dataset.reintentos || 0);
    if (intento >= REINTENTOS_PETICION) {
        logger.warn(`[pedir] una tesela del mapa (${url}): se rinde tras ${intento + 1} intentos`);
        return false;
    }
    img.dataset.reintentos = String(intento + 1);
    const espera = ESPERA_BASE_REINTENTO_MS * 2 ** intento;
    logger.info(`[pedir] una tesela del mapa (${url}): intento ${intento + 1} fallido; otro en ${espera} ms`);
    _teselasConReintentoPendiente.add(img);
    setTimeout(() => {
        _teselasConReintentoPendiente.delete(img);
        if (!img.isConnected || _imagenCargada(img)) return;
        volverAPedir(img, url);
        alVolverAPedir?.();
    }, espera);
    return true;
}

/** Las imágenes de tesela vigiladas (vigilarTesela): su dirección y su plazo. Sus escuchas se ponen una sola vez. */
const _teselasVigiladas = new WeakMap();

/**
 * Una tesela que es un `<img>` (las miniaturas del selector de mapa del
 * padre), con la pauta de lo que la app descarga: la que falla (`error`) o no ha llegado en el plazo de una petición
 * (PLAZO_PETICION_MS, como las del mapa del padre en pedirTesela) se vuelve a pedir con reintentarTesela. El plazo corre
 * desde que se llama y desde cada reintento, y se quita al llegar (`load`) o con dejarDeVigilarTesela. Mientras se vigila,
 * la imagen tiene dueño (`data-vv-con-dueno`): el hueco de una imagen que no llega del padre no la toca (§25.18). Al
 * rendirse deja de tener dueño y llama a `alRendirse`, con el hueco que quiera quien la pidió. Se llama justo después de
 * darle su `src` (spec 253).
 * @param {HTMLImageElement} img
 * @param {string} url - la dirección de la tesela
 * @param {{ alRendirse?: (img: HTMLImageElement) => void }} [opciones]
 */
export function vigilarTesela(img, url, { alRendirse } = {}) {
    let vigilada = _teselasVigiladas.get(img);
    if (!vigilada) {
        vigilada = { url, plazo: null, alRendirse: null };
        _teselasVigiladas.set(img, vigilada);
        img.addEventListener('load', () => dejarDeVigilarTesela(img));
        img.addEventListener('error', () => _teselaQueNoLlega(img));
    }
    vigilada.url = url;
    if (alRendirse) vigilada.alRendirse = alRendirse;
    img.dataset.vvConDueno = '1';
    _plazoDeTesela(img);
}

/** Deja de vigilar una tesela (vigilarTesela): ha llegado, o el mapa la ha quitado. Sin plazo y sin dueño. */
export function dejarDeVigilarTesela(img) {
    _quitarPlazoDeTesela(img);
    delete img.dataset.vvConDueno;
}

function _quitarPlazoDeTesela(img) {
    const vigilada = _teselasVigiladas.get(img);
    if (!vigilada) return;
    clearTimeout(vigilada.plazo);
    vigilada.plazo = null;
}

function _plazoDeTesela(img) {
    const vigilada = _teselasVigiladas.get(img);
    _quitarPlazoDeTesela(img);
    vigilada.plazo = setTimeout(() => {
        vigilada.plazo = null;
        if (!img.isConnected || _imagenCargada(img)) return;
        (globalThis.logger || console).info(`[pedir] una tesela del mapa (${vigilada.url}): sin respuesta en ${PLAZO_PETICION_MS} ms`);
        _teselaQueNoLlega(img);
    }, PLAZO_PETICION_MS);
}

function _teselaQueNoLlega(img) {
    const vigilada = _teselasVigiladas.get(img);
    _quitarPlazoDeTesela(img);
    if (reintentarTesela(img, vigilada.url, () => _plazoDeTesela(img))) return;
    // Se rinde: deja de tener dueño, y el hueco lo pone quien la pidió.
    delete img.dataset.vvConDueno;
    vigilada.alRendirse?.(img);
}

/** Las direcciones cuyo `import()` ha fallado en este documento (importarConReintentos). */
const _importsFallidos = new Set();

/**
 * Un módulo de datos con `import()`, por pedirConReintentos. El navegador recuerda un `import()` que falla: la misma
 * dirección no se vuelve a pedir en ese documento (medido en los tres motores). Por eso cada reintento la pide con una dirección
 * nueva (direccionNueva), que no deja copias de más en la caché del service worker; y una dirección que ya falló se pide
 * desde el primer intento con otra: lo que se vuelve
 * a pedir más tarde (el 🌐🔄 del aviso, la vuelta de la red) llega al primer intento.
 * @param {string|URL} url - Una dirección relativa se resuelve contra la PÁGINA, no contra el módulo que llama: un módulo
 *   de js/ pasa `new URL('./x.js', import.meta.url)`
 * @param {object} [opciones] - Las de pedirConReintentos
 * @returns {Promise<object>} El espacio de nombres del módulo
 */
export function importarConReintentos(url, opciones = {}) {
    const direccion = new URL(url, globalThis.location?.href);
    return pedirConReintentos(async (intento) => {
        if (intento === 0 && !_importsFallidos.has(direccion.href)) {
            try {
                return await import(direccion.href);
            } catch (error) {
                _importsFallidos.add(direccion.href);
                throw error;
            }
        }
        return import(direccionNueva(direccion.href));
    }, { descripcion: `import ${direccion.pathname}`, ...opciones });
}

/**
 * Una librería de terceros que es un script clásico (js/vendor/), por pedirConReintentos: la gemela de importarConReintentos
 * para lo que no es un módulo. Cada intento pone un `<script>` nuevo en la cabecera; los reintentos, con una dirección nueva
 * (direccionNueva). El evento `error` de un script no dice por qué no llega: errorDeUnFichero lo averigua (el corte de red,
 * el plazo o el número de la respuesta), y con eso pedirConReintentos decide si reintenta, y el aviso de lo que falta, qué
 * imagen enseña. Un script que llega y no define su global llega roto, y no se reintenta. Si el global ya está (lo dejó un
 * intento anterior que llegó pasado su plazo), se devuelve sin pedir nada más.
 * @param {string|URL} url - Relativa a la página
 * @param {object} opciones - `global`: el nombre que el script define en globalThis (`L`, Leaflet); y las de pedirConReintentos
 * @returns {Promise<*>} Lo que el script deja en globalThis[global]
 */
export function cargarScriptConReintentos(url, { global, ...opciones }) {
    const direccion = new URL(url, globalThis.location?.href);
    return pedirConReintentos(async (intento) => {
        if (globalThis[global] !== undefined) return globalThis[global];
        const src = intento === 0 ? direccion.href : direccionNueva(direccion.href);
        await new Promise((resolver, rechazar) => {
            const script = document.createElement('script');
            script.src = src;
            script.addEventListener('load', () => resolver(), { once: true });
            script.addEventListener('error', () => {
                script.remove();
                void errorDeUnFichero(src).then(rechazar);
            }, { once: true });
            document.head.appendChild(script);
        });
        if (globalThis[global] === undefined) throw new Error(`${direccion.pathname}: llega y no define ${global}`);
        return globalThis[global];
    }, { descripcion: `script ${direccion.pathname}`, ...opciones });
}

/** La escala de cada texto que se agranda con los dedos, por su clave: la ventana que se vuelve a abrir la conserva. */
const _escalasDeTexto = new Map();

/**
 * Agranda o achica la letra de un texto con los gestos de acercar —el pellizco con dos dedos, o Ctrl+rueda (y el pellizco
 * del panel táctil del ordenador, que llega como Ctrl+rueda)—, y la deja así: el texto, no la página ni su ventana
 * (decisión del usuario). Pone la escala en la variable CSS `--escala-texto` del elemento, que su CSS multiplica por su
 * tamaño de letra; la guarda por `clave` mientras la app está abierta, y la ventana que se vuelve a abrir la conserva.
 * En la pantalla principal estos gestos no acercan la página (js/sin-zoom-de-pagina.js): aquí solo se leen.
 * @param {HTMLElement} elemento - El texto (su caja con scroll)
 * @param {string} clave - Qué texto es: la escala se recuerda por ella
 * @param {{minimo?: number, maximo?: number}} [opciones] - Los topes de la escala
 */
export function zoomDelTexto(elemento, clave, { minimo = 0.8, maximo = 3 } = {}) {
    const poner = (escala) => {
        const acotada = Math.min(maximo, Math.max(minimo, escala));
        _escalasDeTexto.set(clave, acotada);
        elemento.style.setProperty('--escala-texto', String(acotada));
    };
    const actual = () => _escalasDeTexto.get(clave) ?? 1;
    poner(actual());
    const distancia = (toques) => Math.hypot(toques[0].clientX - toques[1].clientX, toques[0].clientY - toques[1].clientY);
    let pellizco = null;
    elemento.addEventListener('touchstart', (evento) => {
        if (evento.touches.length !== 2) return;
        const d = distancia(evento.touches);
        pellizco = d > 0 ? { distancia: d, escala: actual() } : null;
    }, { passive: true });
    elemento.addEventListener('touchmove', (evento) => {
        if (!pellizco || evento.touches.length !== 2) return;
        evento.preventDefault();
        poner(pellizco.escala * distancia(evento.touches) / pellizco.distancia);
    }, { passive: false });
    elemento.addEventListener('touchend', (evento) => { if (evento.touches.length < 2) pellizco = null; });
    elemento.addEventListener('touchcancel', () => { pellizco = null; });
    elemento.addEventListener('wheel', (evento) => {
        if (!evento.ctrlKey) return;
        evento.preventDefault();
        poner(actual() * Math.exp(-evento.deltaY * 0.002));
    }, { passive: false });
}

/**
 * Escapa un valor para pintarlo en HTML, como texto o como valor de un atributo entre comillas
 * @param {*} valor - Lo que se va a pintar (se convierte a cadena)
 * @returns {string}
 */
export function escaparHTML(valor) {
    return String(valor).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/**
 * Pinta un texto en un contenedor y pone en línea, en el punto exacto donde aparece, la imagen de cada marca
 * {{IMG:fichero}} (`imagenes/imagenes-aplicación/fichero.png`). El texto entra como nodos de texto, nunca como HTML.
 * Lo usan la ayuda de hijo6 y las pantallas del dispositivo del padre.
 * @param {HTMLElement} contenedor - Dónde se pinta; se vacía antes
 * @param {string} texto - El texto, con sus marcas
 * @param {Object} [opciones]
 * @param {string} [opciones.claseImagen='respuesta-imagen-inline'] - La clase de cada imagen: su tamaño lo pone el CSS de cada frame
 * @param {function(string): string} [opciones.altDe] - El texto alternativo de cada imagen, por su fichero; sin él, vacío (decorativa)
 */
export function renderTextoConImagenes(contenedor, texto, { claseImagen = 'respuesta-imagen-inline', altDe = () => '' } = {}) {
    contenedor.innerHTML = '';
    const doc = contenedor.ownerDocument;
    texto.split(/\{\{IMG:([^}]+)\}\}/g).forEach((parte, i) => {
        if (i % 2 === 0) {
            if (parte) contenedor.appendChild(doc.createTextNode(parte));
            return;
        }
        const img = doc.createElement('img');
        img.src = `imagenes/imagenes-aplicación/${parte}.png`;
        img.alt = altDe(parte);
        img.className = claseImagen;
        contenedor.appendChild(img);
    });
}

/**
 * Distancia entre dos coordenadas geográficas (fórmula Haversine)
 * @param {number} lat1 - Latitud del primer punto
 * @param {number} lon1 - Longitud del primer punto
 * @param {number} lat2 - Latitud del segundo punto
 * @param {number} lon2 - Longitud del segundo punto
 * @returns {number} Distancia en metros
 */
export function calcularDistancia(lat1, lon1, lat2, lon2) {
    const R = 6371000;
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Los vértices del camino de un tramo, en orden: su inicio, sus waypoints y su fin, los que traen latitud y longitud. Es la
 * única definición del camino: la usan su longitud, su trazado, su encuadre, la distancia del usuario a él y el destino de
 * la línea de ubicación. Un tramo sin waypoints es la recta de su inicio a su fin.
 * @param {{inicio?:{lat:number,lng:number}, waypoints?:Array<{lat:number,lng:number}>, fin?:{lat:number,lng:number}}} tramo
 * @returns {Array<{lat:number,lng:number}>}
 */
export function puntosDelCamino(tramo) {
    return [tramo?.inicio, ...(tramo?.waypoints || []), tramo?.fin].filter((p) => p?.lat && p?.lng);
}

/**
 * Punto más cercano sobre una polilínea a un punto dado (sustituye a L.GeometryUtil.closest).
 * Proyección plana local (aplanando la longitud por cos(latitud)) — precisión suficiente
 * para las distancias de un tramo de aventura (decenas/cientos de metros); no válida para
 * líneas de muchos kilómetros.
 * @param {{lat:number,lng:number}} punto - Punto de referencia (ej. posición GPS del usuario)
 * @param {Array<{lat:number,lng:number}>} puntosLinea - Vértices consecutivos de la polilínea
 * @returns {{lat:number,lng:number}|null} Punto más cercano sobre algún segmento de la línea
 */
export function puntoMasCercanoEnLinea(punto, puntosLinea) {
    if (!punto || !Number.isFinite(punto.lat) || !Number.isFinite(punto.lng)) return null;
    if (!Array.isArray(puntosLinea) || puntosLinea.length < 2) return null;

    const cosLat = Math.cos(punto.lat * Math.PI / 180);
    const toXY = p => ({ x: p.lng * cosLat, y: p.lat });
    const p = toXY(punto);

    let mejor = null;
    let mejorDistSq = Infinity;

    for (let i = 0; i < puntosLinea.length - 1; i++) {
        const a = toXY(puntosLinea[i]);
        const b = toXY(puntosLinea[i + 1]);
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const lenSq = dx * dx + dy * dy;

        let t = lenSq > 0 ? ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq : 0;
        t = Math.max(0, Math.min(1, t));

        const cx = a.x + t * dx;
        const cy = a.y + t * dy;
        const distSq = (p.x - cx) ** 2 + (p.y - cy) ** 2;

        if (distSq < mejorDistSq) {
            mejorDistSq = distSq;
            mejor = { lat: cy, lng: cx / cosLat };
        }
    }

    return mejor;
}

/* ─── Reporte automático de errores (hijo → padre) ─────────────────────────────
 *
 * Los errores de un iframe suben al padre, que los escribe en su registro: es donde se miran, también en el panel de
 * registros en pantalla. Van por el canal que ya existe, `SISTEMA.ERROR`, cada clase con su código, no por un tipo de
 * mensaje nuevo ni un handler nuevo:
 *  - `ERROR_NO_CONTROLADO`: un error no capturado o una promesa rechazada sin capturar (las escuchas `error` y
 *    `unhandledrejection`).
 *  - `ERROR_REGISTRADO`: un error que el propio frame escribe con su logger (`logger.error`), que si no solo se vería en
 *    su consola.
 * `_hdl_SISTEMA_ERROR` en codigo-padre.html despacha por `codigo`: registra siempre, y actúa solo en los códigos que
 * tienen acción asociada; estos dos no la tienen a propósito (un fallo interno no es accionable por el usuario, no se le
 * saca cartel). El error de un nieto lo sube su contenedor: el bus reenvía al padre todo SISTEMA.ERROR que le llega de
 * abajo, con `reenviadoDe`.
 *
 * Vive aquí, en utils.js, porque lo carga todo frame que tiene el bus (js/mensajeria.js lo importa). Se instala solo al
 * cargarse el módulo: si dependiera de que alguien se acuerde en cada fichero, bastaría un olvido para dejarlo mudo.
 *
 * Contra la inundación y el bucle: cada código tiene su cupo de errores distintos (los escritos no gastan el de los no
 * capturados, que son los graves), la misma firma sube una sola vez, y lo que se escribe mientras se sube un error (el bus
 * que se queja al enviarlo, o esta misma captura) no se sube: daría otro, y otro.
 */

const _ERRORES_MAX_DISTINTOS = 20;
const _ERRORES_COLA_MAX = 10;
/** Lo más largo que sube el texto de un error escrito. */
const _LARGO_MAX_ERROR_ESCRITO = 500;
/** El cupo de cada código: las firmas ya subidas, si el tope ya se anunció, y cómo se dice en el anuncio. */
const _cupos = {
    ERROR_NO_CONTROLADO: { enviados: new Set(), topeAvisado: false, que: 'errores distintos' },
    ERROR_REGISTRADO: { enviados: new Set(), topeAvisado: false, que: 'errores escritos distintos' },
};
const _erroresEnCola = [];
let _capturaInstalada = false;
let _drenajePedido = false;
/** Mientras se sube un error, o mientras esta captura escribe lo suyo: lo que se escriba entonces no se sube. */
let _subiendo = false;

/** Lo que se hace sin que un error escrito por el camino se suba: el envío de un error y lo que escribe esta captura. */
function _sinSubir(hacer) {
    const antes = _subiendo;
    _subiendo = true;
    try { return hacer(); } finally { _subiendo = antes; }
}

/** Manda un SISTEMA.ERROR ya formado. Devuelve false si la mensajería aún no existe. */
function _mandarErrorAlPadre({ codigo, mensaje }) {
    const enviar = globalThis.mensajeria?.enviarMensaje;
    if (typeof enviar !== 'function') return false;
    return _sinSubir(() => {
        try {
            enviar({ tipo: TIPOS_MENSAJE.SISTEMA.ERROR, destino: 'padre', datos: { codigo, mensaje } });
            return true;
        } catch {
            return false;
        }
    });
}

/**
 * Vuelca los errores ocurridos antes de que existiera la mensajería. Si nunca llega a
 * existir, se queja en consola con la cola entera: no se pierde en silencio.
 */
function _drenarColaErrores() {
    if (_drenajePedido || _erroresEnCola.length === 0) return;
    _drenajePedido = true;
    // retryUntilAvailable devuelve una Promise<boolean>: resuelve true en cuanto checkFn
    // da true, y false al agotar los intentos. No admite callbacks.
    retryUntilAvailable(
        () => typeof globalThis.mensajeria?.enviarMensaje === 'function',
        { maxIntentos: 40, intervalo: 250 }
    ).then((listo) => {
        if (listo) {
            while (_erroresEnCola.length) _mandarErrorAlPadre(_erroresEnCola.shift());
        } else {
            _sinSubir(() => (globalThis.logger || console).error(
                `[utils][reporte de errores] La mensajería nunca estuvo disponible: ${_erroresEnCola.length} error(es) de arranque no llegaron al padre`,
                _erroresEnCola.slice()
            ));
            _erroresEnCola.length = 0;
        }
        _drenajePedido = false;
    });
}

/** Lo manda; sin mensajería todavía (un error durante el arranque), a la cola. */
function _mandarOEncolar(error) {
    if (_mandarErrorAlPadre(error)) return;
    if (_erroresEnCola.length < _ERRORES_COLA_MAX) _erroresEnCola.push(error);
    _drenarColaErrores();
}

/** Sube un error con su código: una vez por firma y dentro del cupo de su código. */
function _subirError(codigo, firma, mensaje) {
    const cupo = _cupos[codigo];
    // Deduplicación: la misma firma se manda UNA vez por sesión. Un error dentro de un
    // bucle, o en un render que se repite, inundaría el bus del padre.
    if (cupo.enviados.has(firma)) return;

    if (cupo.enviados.size >= _ERRORES_MAX_DISTINTOS) {
        _sinSubir(() => (globalThis.logger || console).warn(`[utils][${codigo}] suprimido (tope alcanzado): ${mensaje}`));
        // El tope se anuncia UNA vez: callarse sin avisar haría el silencio
        // indistinguible de "no ha vuelto a pasar nada".
        if (!cupo.topeAvisado) {
            cupo.topeAvisado = true;
            _mandarErrorAlPadre({ codigo, mensaje: `Tope de ${_ERRORES_MAX_DISTINTOS} ${cupo.que} alcanzado; los siguientes solo se registran en la consola del hijo` });
        }
        return;
    }

    cupo.enviados.add(firma);
    _mandarOEncolar({ codigo, mensaje });
}

/** Un error no capturado: sube como ERROR_NO_CONTROLADO, con su clase y su ubicación en el texto. */
function _reportarErrorNoControlado(clase, texto, fichero, linea) {
    const ubicacion = fichero ? ` (${fichero}${linea ? ':' + linea : ''})` : '';
    _subirError('ERROR_NO_CONTROLADO', `${clase}|${texto}|${fichero}|${linea}`, `${clase}: ${texto}${ubicacion}`);
}

/** El texto de un dato de un error escrito: de un error, su nombre y su mensaje; de lo demás, su JSON, corto. */
function _textoDeUnDato(dato) {
    if (typeof dato === 'string') return dato;
    if (dato && typeof dato === 'object' && typeof dato.message === 'string') return `${dato.name || 'Error'}: ${dato.message}`;
    try { return (JSON.stringify(dato) ?? String(dato)).slice(0, 200); } catch { return String(dato); }
}

/**
 * Un error que este frame escribe con su logger (logger.escucharErrores): sube como ERROR_REGISTRADO, con su texto y el
 * de sus datos. Lo que se escribe mientras se sube otro error no se sube (_subiendo).
 * @param {{contexto: string, mensaje: *, args?: Array}} entrada - La del búfer del logger
 */
function _subirErrorEscrito(entrada) {
    if (_subiendo) return;
    const contexto = entrada.contexto && entrada.contexto !== 'GLOBAL' ? `[${entrada.contexto}] ` : '';
    const datos = (entrada.args || []).map(_textoDeUnDato).join(' ');
    const mensaje = `${contexto}${String(entrada.mensaje)}${datos ? ` ${datos}` : ''}`.slice(0, _LARGO_MAX_ERROR_ESCRITO);
    _subirError('ERROR_REGISTRADO', mensaje, mensaje);
}

/**
 * El texto de un aviso para la consola, el de error (SISTEMA.ERROR) y el de rechazo (SISTEMA.NACK), el mismo en todos los
 * frames que los reciben (el padre, hijo2, hijo3, hijo4 e hijo5): `codigo: mensaje` y, detrás, el resto de sus datos, los
 * detalles de cada caso (el reto, la dirección del enlace, el controlador que falló, la pila…). Nadie los usa para decidir
 * nada; escritos aquí sirven para investigar el fallo, sin código aparte que los lea.
 * @param {Object} datos - los datos del aviso
 * @returns {string}
 */
export function textoDeUnAviso(datos) {
    const { codigo, mensaje, ...detalles } = datos || {};
    let resto = '';
    if (Object.keys(detalles).length) {
        try { resto = ` ${JSON.stringify(detalles)}`; } catch { resto = ' (detalles que no se pueden escribir)'; }
    }
    return `${codigo || 'sin código'}: ${mensaje || '(sin mensaje)'}${resto}`;
}

/**
 * Instala la captura, la de los errores no capturados y la de los escritos. Solo dentro de un iframe: en el padre, un `enviarMensaje` con
 * destino a sí mismo no encuentra su id en `iframesRegistrados` y se descarta en
 * silencio — y sus errores ya están en su propia consola.
 *
 * @returns {boolean} true si quedó instalada en esta llamada
 */
export function instalarReporteErroresAlPadre() {
    if (_capturaInstalada) return false;
    if (typeof globalThis.addEventListener !== 'function') return false;
    if (!globalThis.parent || globalThis.parent === globalThis.window) return false;
    _capturaInstalada = true;

    globalThis.addEventListener('error', (evento) => {
        _reportarErrorNoControlado(
            'Error no capturado',
            evento?.message || String(evento?.error || 'desconocido'),
            evento?.filename || null,
            evento?.lineno || null
        );
    });
    globalThis.addEventListener('unhandledrejection', (evento) => {
        const motivo = evento?.reason;
        _reportarErrorNoControlado(
            'Promesa rechazada sin capturar',
            motivo?.message || String(motivo ?? 'desconocido'),
            null,
            null
        );
    });
    // Los errores que este frame escribe con su logger, también (ERROR_REGISTRADO).
    logger.escucharErrores(_subirErrorEscrito);
    return true;
}

instalarReporteErroresAlPadre();
