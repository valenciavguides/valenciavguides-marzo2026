/**
 * portada.js — la portada (portada.html), BORRADOR: funciona, y su estética se decide después con el usuario.
 *
 * Cuatro pasos, uno a la vez (la clase `visible`):
 *   1. el logo de España, que gira, con las tres frases fijas (2 s cada una, o su vuelta entera si corre en marquesina)
 *      y la barra de carga, de mentira, que se llena con ellas; después, la bola verde para seguir y, hasta que se pulsa,
 *      las frases de carga, que rotan (rotarFrasesDeCarga);
 *   2. el idioma: las doce banderas del catálogo (MAPEO_IDIOMAS), con montarBanderas, como P2 de la selección; se
 *      guarda en la misma clave que lee la app (almacen.CLAVES.IDIOMA);
 *   3. la ciudad: las de js/ciudades.js; solo las activas se pueden elegir; se guarda en almacen.CLAVES.CIUDAD, y la
 *      pestaña pasa a decir «<ciudad> be Guides»;
 *   4. los banners de la ciudad, que se deslizan con el dedo, con su logo encima y, debajo, sus flechas a los lados de
 *      sus puntos. El primero, «En busca del tesoro», abre los tres de la aventura: «Juegue ya» (la app,
 *      codigo-padre.html), las instrucciones en vídeo y las instrucciones por escrito. Cada banner es una tarjeta: arriba,
 *      su imagen o su emoji, y debajo, su recuadro, solo con el texto. El tesoro, el vídeo y «Juegue ya» llevan su imagen
 *      (la `imagen` de su banner) en lugar del emoji y del título; el texto del tesoro, con el nombre de la ciudad en el
 *      idioma elegido. El vídeo y las instrucciones por escrito llevan encima, además, la imagen del tesoro (`cabecera`).
 * El vídeo de introducción se abre en la ventana de encima, sin su ✗ de saltar (la única ✗ es la de la ventana); habla
 * por el bus, como en el asistente, y su bola verde del final cierra la ventana.
 * Lo que dice cada uno, en los doce idiomas: TRADUCCIONES_PORTADA (js/traducciones-ui.js).
 */
import logger from './logger.js';
import * as bus from './mensajeria.js';
import { montarBanderas, ponerEnMarquesina, rotarFrasesDeCarga } from './utils.js';
import { MAPEO_IDIOMAS } from './indice-aventuras.js';
import { LANG_ARCHIVO_PARRAFOS } from './data-loader.js';
import { TRADUCCIONES_PORTADA, TRADUCCIONES_REANUDACION } from './traducciones-ui.js';
import { CIUDADES } from './ciudades.js';
import { EVENTOS } from './valencia/eventos.js';
import { volverAlFinal } from './final-aventura.js';
import { TIPOS_MENSAJE } from './constants.js';

const almacen = globalThis.almacen;

// Quien vuelve con su final sin cerrar, o con una aventura a medias, no pasa por la portada: lo mismo que hace el padre al
// arrancar. El final, con volverAlFinal (js/final-aventura.js, el único que lee lo guardado de él), que se va a él; la
// aventura a medias (CLAVES.AVENTURA_INICIADA), a la app, que le pregunta si sigue.
if (volverAlFinal()) await new Promise(() => {});
if (almacen.local.leer(almacen.CLAVES.AVENTURA_INICIADA) !== null) {
    logger.info('[PORTADA] Hay una aventura a medias: a la app, que pregunta si sigue, sin pasar por la portada');
    globalThis.location.replace('codigo-padre.html');
    await new Promise(() => {});
}
// El vídeo de introducción de la ventana de encima habla por el bus, como en el asistente (chat-hijo6.html): la portada
// lo registra al abrirlo, lo vigila como el padre vigila a sus hijos y, con el aviso de su bola verde del final, cierra
// la ventana (abrirVideo y cerrarVentana, más abajo).
await bus.inicializarMensajeria({ id: 'portada' });
await bus.vigilarMisIframes();

let idioma = almacen.local.leer(almacen.CLAVES.IDIOMA) || 'es';
if (!TRADUCCIONES_PORTADA[idioma]) idioma = 'es';

/** Lo que dice `clave` en el idioma elegido (en español, si ese idioma no lo tiene). */
function texto(clave) {
    return TRADUCCIONES_PORTADA[idioma]?.[clave] ?? TRADUCCIONES_PORTADA.es[clave] ?? '';
}

/**
 * La carpeta del idioma elegido en LANG_ARCHIVO_PARRAFOS, la que da nombre a sus imágenes «En busca del tesoro»: la de
 * dos líneas (`en-busca-<carpeta>.png`, la del banner del tesoro y la de encima del vídeo y de las instrucciones por
 * escrito) y la de solo el título (`en-busca-titulo-<carpeta>.png`, la de «Juegue ya»), la regla de P5 de la selección y
 * del listado de paradas del padre (spec 210). Un idioma sin carpeta deja esos banners con el emoji y el título (y sin
 * la imagen de encima), y lo dice el registro.
 */
function carpetaDelIdioma() {
    const carpeta = LANG_ARCHIVO_PARRAFOS[idioma];
    if (!carpeta) logger.error(`[PORTADA] Sin carpeta para el idioma ${idioma}: los banners salen sin su imagen «En busca del tesoro»`);
    return carpeta;
}

/** El nombre de la ciudad `c` en el idioma elegido (sus `nombres`, js/ciudades.js), o el de su pestaña si no lo tiene. */
function nombreEnElIdioma(c) {
    return c.nombres?.[idioma] ?? c.nombre;
}

/** Lo que dice cada elemento con `data-texto` y el título de cada botón con `data-titulo`, en el idioma elegido. */
function ponerLosTextos() {
    document.documentElement.lang = idioma;
    for (const el of document.querySelectorAll('[data-texto]')) el.textContent = texto(el.dataset.texto);
    for (const el of document.querySelectorAll('[data-titulo]')) {
        el.title = texto(el.dataset.titulo);
        el.setAttribute('aria-label', texto(el.dataset.titulo));
    }
}

function mostrarPaso(id) {
    for (const paso of document.querySelectorAll('.paso')) paso.classList.toggle('visible', paso.id === id);
}

// ── 1. El logo ──
const lineaDelLogo = document.querySelector('#paso-logo .frase-fija');
/** La que para las frases de carga del logo mientras rotan (la devuelve rotarFrasesDeCarga). */
let pararLasFrasesDeCarga = null;
document.getElementById('seguir-del-logo').addEventListener('click', () => {
    pararLasFrasesDeCarga?.();
    pararLasFrasesDeCarga = null;
    mostrarPaso('paso-idioma');
});

/** La barra de carga del logo, de mentira: `valor`, de 0 a 100, en la barra y en su porcentaje. */
function ponerLaBarra(valor) {
    const v = Math.round(Math.max(0, Math.min(100, valor)));
    document.querySelector('#paso-logo .barra-de-carga progress').value = v;
    document.querySelector('#paso-logo .barra-de-carga-porcentaje').textContent = `${v}%`;
}
/** Cuántas veces se ha empezado a llenar: el llenado que ya no es el último se para. */
let llenados = 0;
/** La barra, de `desde` a `hasta` en `ms` milisegundos, a cada fotograma. */
function llenarLaBarra(desde, hasta, ms) {
    const este = ++llenados;
    const empieza = performance.now();
    const paso = (ahora) => {
        if (este !== llenados) return;
        const hecho = Math.min(1, Math.max(0, (ahora - empieza) / ms));
        ponerLaBarra(desde + (hasta - desde) * hecho);
        if (hecho < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
}

/**
 * Las tres frases fijas, una detrás de otra, 2 s cada una (o su vuelta entera, si no cabe y corre), y la barra, que se
 * llena un tercio con cada una; después, la barra llena, la bola verde y, hasta que se pulsa, las frases de carga, que
 * rotan como en la pantalla de carga de la app.
 */
const FRASES_FIJAS = ['frase1', 'frase2', 'frase3'];
const DURA_CADA_FRASE = 2000;
function decirLaFraseFija(i) {
    if (i === FRASES_FIJAS.length) {
        llenados++;
        ponerLaBarra(100);
        document.getElementById('seguir-del-logo').classList.remove('esperando');
        if (!document.getElementById('paso-logo').classList.contains('visible')) return;
        const frases = TRADUCCIONES_REANUDACION[idioma]?.frasesCarga ?? TRADUCCIONES_REANUDACION.es.frasesCarga;
        pararLasFrasesDeCarga = rotarFrasesDeCarga(lineaDelLogo, frases);
        return;
    }
    void ponerEnMarquesina(lineaDelLogo, texto(FRASES_FIJAS[i])).then((ciclo) => {
        const dura = Math.max(DURA_CADA_FRASE, ciclo);
        llenarLaBarra((i * 100) / FRASES_FIJAS.length, ((i + 1) * 100) / FRASES_FIJAS.length, dura);
        setTimeout(() => decirLaFraseFija(i + 1), dura);
    });
}

// ── 2. El idioma ──
montarBanderas(document.querySelector('#paso-idioma .banderas'), MAPEO_IDIOMAS, (elegido) => {
    idioma = TRADUCCIONES_PORTADA[elegido] ? elegido : 'es';
    almacen.local.escribir(almacen.CLAVES.IDIOMA, elegido);
    logger.info(`[PORTADA] idioma: ${elegido}`);
    ponerLosTextos();
    pintarCiudades();
    mostrarPaso('paso-ciudad');
});

// ── 3. La ciudad ──
function pintarCiudades() {
    const caja = document.querySelector('#paso-ciudad .ciudades');
    caja.replaceChildren(...CIUDADES.map((c) => {
        const boton = document.createElement('button');
        boton.type = 'button';
        boton.className = 'ciudad';
        boton.setAttribute('aria-label', c.nombre);
        boton.disabled = !c.activa;
        const imagen = document.createElement('img');
        imagen.src = c.imagen;
        imagen.alt = '';
        boton.append(imagen);
        if (c.activa) {
            boton.addEventListener('click', () => elegirCiudad(c));
        } else {
            const rotulo = document.createElement('span');
            rotulo.className = 'en-proyecto';
            rotulo.textContent = texto('enProyecto');
            boton.append(rotulo);
        }
        return boton;
    }));
}

function elegirCiudad(c) {
    almacen.local.escribir(almacen.CLAVES.CIUDAD, c.id);
    document.title = `${c.nombre} be Guides`;
    // La pestaña y el logo de los banners (los de la ciudad y los de la aventura), los de la ciudad; hasta elegirla, los de
    // España.
    document.querySelector('link[rel="icon"]')?.setAttribute('href', c.logoRedondo);
    for (const logo of document.querySelectorAll('.logo-de-la-ciudad')) logo.src = c.imagen;
    logger.info(`[PORTADA] ciudad: ${c.id}`);
    montarCarrusel(document.querySelector('[data-carrusel="principal"]'), bannersDeLaCiudad(c));
    montarCarrusel(document.querySelector('[data-carrusel="aventura"]'), bannersDeLaAventura());
    mostrarPaso('paso-banners');
}

// ── 4. Los banners ──
/** Abre en su pestaña una de las páginas de la ciudad (las del menú de hijo1), en el idioma elegido, como hijo1. */
function abrirPagina(url) {
    globalThis.open(`${url}?lang=${encodeURIComponent(idioma)}`, '_blank');
}

// La imagen «Presenta sus Aventuras / En busca del tesoro» del idioma: la del banner del tesoro, y la que llevan encima
// el vídeo y las instrucciones por escrito, que son del juego, como él (decisión del usuario).
function imagenDelTesoro() {
    const carpeta = carpetaDelIdioma();
    return carpeta && `imagenes/imagenes-aplicación/en-busca-${carpeta}.png`;
}

// El vídeo, con Jaime y María con la cámara: la imagen del vídeo de introducción.
const VIDEO = { id: 'video', icono: '🎬', cabecera: imagenDelTesoro, imagen: () => 'imagenes/imagenes video intro/pareja_camara.png', abre: abrirVideo };
const ESCRITAS = { id: 'escritas', icono: '📖', cabecera: imagenDelTesoro, abre: () => abrirVentana(proximamente()) };

function bannersDeLaCiudad(c) {
    return [
        {
            id: 'tesoro',
            icono: '🗺️',
            clase: 'banner-texto-largo',
            imagen: imagenDelTesoro,
            texto: () => texto('tesoroTexto').replace('{ciudad}', nombreEnElIdioma(c)),
            abre: () => mostrarPaso('paso-aventura'),
        },
        VIDEO,
        ESCRITAS,
        { id: 'informacion', icono: 'ℹ️', abre: () => abrirPagina(c.paginas.informacion) },
        { id: 'museos', icono: '🏛️', abre: () => abrirPagina(c.paginas.museos) },
        { id: 'historia', icono: '📜', abre: () => abrirPagina(c.paginas.historia) },
        { id: 'gastronomia', icono: '🥘', abre: () => abrirPagina(c.paginas.gastronomia) },
        { id: 'vmp', icono: '🛴', abre: () => abrirVentana(proximamente()) },
        { id: 'tours', icono: '🧭', abre: () => abrirVentana(proximamente()) },
        { id: 'eventos', icono: '🎉', abre: () => abrirVentana(listaDeEventos()) },
    ];
}

function bannersDeLaAventura() {
    return [
        {
            id: 'juegueYa',
            icono: '▶️',
            imagen: () => {
                const carpeta = carpetaDelIdioma();
                return carpeta && `imagenes/imagenes-aplicación/en-busca-titulo-${carpeta}.png`;
            },
            clase: 'banner-juegue-ya',
            abre: () => { globalThis.location.href = 'codigo-padre.html'; },
        },
        VIDEO,
        ESCRITAS,
    ];
}

/**
 * Un carrusel: una tarjeta por banner en su pista, que se desliza con el dedo (scroll-snap); las flechas pasan de una
 * en una y los puntos dicen en cuál está y llevan a la suya.
 */
function montarCarrusel(carrusel, banners) {
    const pista = carrusel.querySelector('.carrusel-pista');
    const puntos = carrusel.querySelector('.carrusel-puntos');
    const anterior = carrusel.querySelector('.anterior');
    const siguiente = carrusel.querySelector('.siguiente');
    pista.replaceChildren(...banners.map((b) => {
        const banner = document.createElement('div');
        banner.className = `banner ${b.clase || ''}`.trim();
        banner.dataset.banner = b.id;
        const tarjeta = document.createElement('button');
        tarjeta.type = 'button';
        tarjeta.className = 'banner-tarjeta';
        // Lo que no es texto, la imagen o el emoji, va encima; debajo, el recuadro, solo con el texto (decisión del usuario:
        // «el recuadro verde es solamente para el texto»). Con imagen, la imagen dice lo que dirían el emoji y el título, que
        // queda como su texto alternativo; sin ella, los dos. Los del juego llevan, encima de todo, la imagen del tesoro
        // (`cabecera`), de adorno: lo que es cada banner lo dicen su imagen o su título.
        const recuadro = document.createElement('div');
        recuadro.className = 'banner-recuadro';
        const cabecera = b.cabecera?.();
        if (cabecera) {
            const imagen = document.createElement('img');
            imagen.className = 'banner-cabecera';
            imagen.src = cabecera;
            imagen.alt = '';
            tarjeta.append(imagen);
        }
        const src = b.imagen?.();
        if (src) {
            const imagen = document.createElement('img');
            imagen.className = 'banner-imagen';
            imagen.src = src;
            imagen.alt = texto(`${b.id}Titulo`);
            tarjeta.append(imagen);
        } else {
            const icono = document.createElement('span');
            icono.className = 'banner-icono';
            icono.textContent = b.icono;
            const titulo = document.createElement('p');
            titulo.className = 'banner-titulo';
            titulo.textContent = texto(`${b.id}Titulo`);
            tarjeta.append(icono);
            recuadro.append(titulo);
        }
        const explica = document.createElement('p');
        explica.className = 'banner-texto';
        explica.textContent = b.texto ? b.texto() : texto(`${b.id}Texto`);
        recuadro.append(explica);
        tarjeta.append(recuadro);
        tarjeta.addEventListener('click', b.abre);
        banner.append(tarjeta);
        return banner;
    }));
    puntos.replaceChildren(...banners.map((b, i) => {
        const punto = document.createElement('button');
        punto.type = 'button';
        punto.className = 'carrusel-punto';
        punto.setAttribute('aria-label', texto(`${b.id}Titulo`));
        punto.addEventListener('click', () => irA(i));
        return punto;
    }));
    const cuantos = banners.length;
    const actual = () => Math.round(pista.scrollLeft / Math.max(1, pista.clientWidth));
    function irA(i) {
        pista.scrollTo({ left: Math.max(0, Math.min(cuantos - 1, i)) * pista.clientWidth, behavior: 'smooth' });
    }
    function pintarDondeEsta() {
        const i = actual();
        puntos.querySelectorAll('.carrusel-punto').forEach((p, j) => p.classList.toggle('actual', j === i));
        anterior.disabled = i <= 0;
        siguiente.disabled = i >= cuantos - 1;
    }
    // Los oyentes, una sola vez por carrusel: al volver a montarlo (otra ciudad, otro idioma) se quedan los de la primera.
    if (!carrusel.dataset.montado) {
        carrusel.dataset.montado = 'si';
        anterior.addEventListener('click', () => irA(actual() - 1));
        siguiente.addEventListener('click', () => irA(actual() + 1));
        pista.addEventListener('scroll', () => carrusel.pintarDondeEsta?.(), { passive: true });
    }
    carrusel.pintarDondeEsta = pintarDondeEsta;
    pista.scrollLeft = 0;
    pintarDondeEsta();
}

// ── La ventana de encima ──
const ventana = document.getElementById('ventana-portada');
const contenido = ventana.querySelector('.ventana-portada-contenido');

function abrirVentana(...hijos) {
    contenido.replaceChildren(...hijos);
    ventana.classList.add('visible');
}
// Al cerrar se vacía: el vídeo de introducción, si estaba, deja de sonar; antes, se da de baja en el bus, como en el
// asistente (un registro que apunta a un marco que ya no está se quedaría ahí).
function cerrarVentana() {
    ventana.classList.remove('visible');
    bus.desregistrarIframe('video-intro');
    contenido.replaceChildren();
}
document.getElementById('cerrar-ventana').addEventListener('click', cerrarVentana);
// La bola verde del final del vídeo avisa por el bus (SELECCION.VIDEO_INTRO_TERMINADO, que el bus solo acepta del marco
// registrado) y cierra la ventana: el usuario vuelve a las tarjetas desde las que lo abrió (decisión del usuario).
void bus.registrarControlador(TIPOS_MENSAJE.SELECCION.VIDEO_INTRO_TERMINADO, async () => {
    cerrarVentana();
    return true;
});
document.querySelector('.volver-a-los-banners').addEventListener('click', () => mostrarPaso('paso-banners'));

function abrirVideo() {
    const marco = document.createElement('iframe');
    // Registrado ANTES del src: el bus solo acepta mensajes de un marco registrado. Con ?portada=1, sin su ✗ de saltar.
    bus.registrarIframe('video-intro', marco, { supervisado: true });
    marco.src = `video-intro.html?lang=${encodeURIComponent(idioma)}&portada=1`;
    marco.allow = 'autoplay; fullscreen';
    marco.title = texto('videoTitulo');
    abrirVentana(marco);
}

/** Un aviso de la ventana, en su caja (la de un evento): sin ella, se leería encima del banner que se ve debajo. */
function avisoEnSuCaja(clave) {
    const caja = document.createElement('div');
    caja.className = 'evento';
    const p = document.createElement('p');
    p.className = 'banner-titulo';
    p.textContent = texto(clave);
    caja.append(p);
    return caja;
}

function proximamente() {
    return avisoEnSuCaja('proximamente');
}

/** Los eventos de la ciudad que no han acabado (js/valencia/eventos.js), por su fecha de comienzo. */
function listaDeEventos() {
    const hoy = new Date().toISOString().slice(0, 10);
    const vigentes = EVENTOS.filter((e) => e.hasta >= hoy).sort((a, b) => a.desde.localeCompare(b.desde));
    if (!vigentes.length) return avisoEnSuCaja('sinEventos');
    const lista = document.createElement('div');
    lista.className = 'ventana-portada-contenido';
    lista.append(...vigentes.map((e) => {
        const caja = document.createElement('article');
        caja.className = 'evento';
        const titulo = document.createElement('h2');
        titulo.textContent = e.titulo[idioma] || e.titulo.es;
        const fechas = document.createElement('p');
        fechas.className = 'evento-fechas';
        const formato = new Intl.DateTimeFormat(idioma, { day: 'numeric', month: 'long' });
        fechas.textContent = `${formato.format(new Date(`${e.desde}T12:00`))} – ${formato.format(new Date(`${e.hasta}T12:00`))}`;
        const explica = document.createElement('p');
        explica.textContent = e.texto?.[idioma] || e.texto?.es || '';
        caja.append(titulo, fechas, explica);
        if (e.enlace) {
            const enlace = document.createElement('a');
            enlace.href = e.enlace;
            enlace.target = '_blank';
            enlace.rel = 'noopener';
            enlace.textContent = texto('masInformacion');
            caja.append(enlace);
        }
        return caja;
    }));
    return lista;
}

ponerLosTextos();
logger.info(`[PORTADA] lista, en ${idioma}`);
decirLaFraseFija(0);
