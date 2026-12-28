/**
 * portada.js — la portada (portada.html), BORRADOR: funciona, y su estética se decide después con el usuario.
 *
 * Cuatro pasos, uno a la vez (la clase `visible`):
 *   1. el logo de España, que gira, con las tres frases fijas (2 s cada una, o su vuelta entera si corre en marquesina)
 *      y, después, la bola verde para seguir;
 *   2. el idioma: las doce banderas del catálogo (MAPEO_IDIOMAS), con montarBanderas, como P2 de la selección; se
 *      guarda en la misma clave que lee la app (almacen.CLAVES.IDIOMA);
 *   3. la ciudad: las de js/ciudades.js; solo las activas se pueden elegir; se guarda en almacen.CLAVES.CIUDAD, y la
 *      pestaña pasa a decir «<ciudad> be Guides»;
 *   4. los banners de la ciudad, que se deslizan con el dedo, con sus flechas y sus puntos. El primero, «En busca del
 *      tesoro», abre los tres de la aventura: «Juegue ya» (la app, codigo-padre.html), las instrucciones en vídeo y las
 *      instrucciones por escrito.
 * Lo que dice cada uno, en los doce idiomas: TRADUCCIONES_PORTADA (js/traducciones-ui.js).
 */
import logger from './logger.js';
import { montarBanderas, ponerEnMarquesina } from './utils.js';
import { MAPEO_IDIOMAS } from './indice-aventuras.js';
import { TRADUCCIONES_PORTADA } from './traducciones-ui.js';
import { CIUDADES } from './ciudades.js';
import { EVENTOS } from './valencia/eventos.js';

const almacen = globalThis.almacen;
let idioma = almacen.local.leer(almacen.CLAVES.IDIOMA) || 'es';
if (!TRADUCCIONES_PORTADA[idioma]) idioma = 'es';

/** Lo que dice `clave` en el idioma elegido (en español, si ese idioma no lo tiene). */
function texto(clave) {
    return TRADUCCIONES_PORTADA[idioma]?.[clave] ?? TRADUCCIONES_PORTADA.es[clave] ?? '';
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
document.getElementById('seguir-del-logo').addEventListener('click', () => mostrarPaso('paso-idioma'));

/** Las tres frases fijas, una detrás de otra, 2 s cada una (o su vuelta entera, si no cabe y corre); después, la bola verde. */
const FRASES_FIJAS = ['frase1', 'frase2', 'frase3'];
const DURA_CADA_FRASE = 2000;
async function decirLasFrasesFijas() {
    const linea = document.querySelector('#paso-logo .frase-fija');
    for (const clave of FRASES_FIJAS) {
        const ciclo = await ponerEnMarquesina(linea, texto(clave));
        await new Promise((seguir) => { setTimeout(seguir, Math.max(DURA_CADA_FRASE, ciclo)); });
    }
    document.getElementById('seguir-del-logo').classList.remove('esperando');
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
    // La pestaña y el logo de los banners, los de la ciudad; hasta elegirla, los de España.
    document.querySelector('link[rel="icon"]')?.setAttribute('href', c.logoRedondo);
    document.getElementById('logo-de-la-ciudad').src = c.imagen;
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

const VIDEO = { id: 'video', icono: '🎬', abre: abrirVideo };
const ESCRITAS = { id: 'escritas', icono: '📖', abre: () => abrirVentana(proximamente()) };

function bannersDeLaCiudad(c) {
    return [
        { id: 'tesoro', icono: '🗺️', abre: () => mostrarPaso('paso-aventura') },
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
        { id: 'juegueYa', icono: '▶️', clase: 'banner-juegue-ya', abre: () => { globalThis.location.href = 'codigo-padre.html'; } },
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
        const icono = document.createElement('span');
        icono.className = 'banner-icono';
        icono.textContent = b.icono;
        const titulo = document.createElement('p');
        titulo.className = 'banner-titulo';
        titulo.textContent = texto(`${b.id}Titulo`);
        const explica = document.createElement('p');
        explica.className = 'banner-texto';
        explica.textContent = texto(`${b.id}Texto`);
        tarjeta.append(icono, titulo, explica);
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
// Al cerrar se vacía: el vídeo de introducción, si estaba, deja de sonar.
document.getElementById('cerrar-ventana').addEventListener('click', () => {
    ventana.classList.remove('visible');
    contenido.replaceChildren();
});
document.querySelector('.volver-a-los-banners').addEventListener('click', () => mostrarPaso('paso-banners'));

function abrirVideo() {
    const marco = document.createElement('iframe');
    marco.src = `video-intro.html?lang=${encodeURIComponent(idioma)}`;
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
void decirLasFrasesFijas();
