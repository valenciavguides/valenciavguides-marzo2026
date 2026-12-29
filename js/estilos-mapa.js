/**
 * Los mapas de la app hechos con datos del Instituto Geográfico Nacional (IGN): el satélite, con las ortofotos del PNOA, y
 * el callejero, que la app dibuja con las teselas vectoriales del mapa base del IGN. Aquí están sus fuentes, la pintura del
 * satélite, las capas del callejero, sus atribuciones, las líneas que dibuja la app y el hueco libre en que encuadra, una
 * sola vez: los mapas que los pintan los montan con estas piezas. Los tres mapas de la app son de MapLibre: el del padre,
 * con sus tres modos, y el mapa completo y el del vídeo de introducción, con el callejero (mapaDelCallejero).
 *
 * Lo que la app dibuja en esos mapas (las líneas de la ruta, del tramo y de navegación, y el círculo de llegada) va encima
 * del mapa y debajo de sus nombres de calle, para que ninguna línea tape un nombre (decisión del usuario), con
 * anadirDebajoDeLosNombres (en el padre, sobre un estilo con los nombres arriba: conLosNombresArriba); cada línea, en los
 * tres mapas, sale de lineaDebajoDeLosNombres, y todo espera a su estilo con dibujarCuandoSePueda.
 *
 * Los dibujos de los monumentos (js/dibujos-del-mapa.js) son parte del fondo: el estilo lleva sus capas desde que nace
 * (capasDeLosDibujos), encima de las calles y debajo de todo lo que dibuja la app y de los nombres —las líneas, el
 * círculo y los nombres pasan por encima de ellos (decisión del usuario)—, y lo que enseñan lo pone ponerLosDibujos. Los
 * llevan el mapa del padre, en el callejero y en el nocturno, y el mapa completo. El del padre lleva además los planos de
 * pájaro (ponerElPlano), debajo de los dibujos: de lejos, una zona entera dibujada desde arriba, que se desvanece al
 * acercarse; y encima de todo, el nombre de la población de cada uno (capaNombresDeLosPlanos).
 *
 * La licencia del IGN (Orden FOM/2807/2015: uso «libre y gratuito», CC BY 4.0) los deja usar también en una app de pago, con
 * la atribución a la vista junto al mapa. Un mapa que retoca la foto o dibuja los datos con un estilo propio es una «obra
 * derivada» (punto 4 de la licencia), y lo dice delante de la atribución. Las teselas vectoriales no traen los nombres de los
 * monumentos, y los números de portal no se dibujan: el callejero enseña calles, carreteras, manzanas, edificios, zonas verdes
 * y agua, y de lejos, el mar y los nombres de las poblaciones, que enseña también el satélite.
 */

import { CONFIG } from './config.js';
import { cargarScriptConReintentos, importarConReintentos, transformRequestConReintentos } from './utils.js';
import logger from './logger.js';
import { NOMBRES_DE_LOS_PLANOS, PLANOS_DE_PAJARO } from './valencia/planos-de-pajaro.js';

/** Las ortofotos del PNOA (máxima actualidad), en el servicio WMTS del IGN, con la rejilla de teselas de la web (z/x/y). */
export const URL_TESELAS_PNOA = 'https://www.ign.es/wmts/pnoa-ma?request=GetTile&service=WMTS&version=1.0.0&layer=OI.OrthoimageCoverage&style=default&tilematrixset=GoogleMapsCompatible&tilematrix={z}&tilerow={y}&tilecol={x}&format=image/jpeg';

/** Las teselas vectoriales del mapa base del IGN: tienen datos hasta el zoom 17, y MapLibre las amplía más allá. */
const URL_TESELAS_IGN = 'https://vt-mapabase.idee.es/1.0.0/mapabase/{z}/{x}/{y}.pbf';

/** Las letras de los textos de los mapas (Noto Sans Regular), las de OpenFreeMap. */
export const GLIFOS = 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf';

/** El tamaño de los nombres del callejero, [zoom, px]: más pequeños que los de las calles del satélite, como los del IGN. */
export const TAMANO_TEXTO_CALLEJERO = [[15, 9], [17, 11], [19, 13]];

/**
 * El tamaño de los nombres de las poblaciones, [zoom, px], el mismo en los tres modos del padre y en los otros dos mapas:
 * se ven de lejos, desde el zoom mínimo del mapa (CONFIG.MAPA.ZOOM_MIN, el 9) hasta el 14.
 */
export const TAMANO_TEXTO_POBLACIONES = [[9, 11], [13, 14]];

/**
 * El `text-size` de un texto del mapa: crece con el zoom entre sus paradas [zoom, px], multiplicadas por `escala` (la de la
 * pantalla en el padre, `_tamanoDeTextoDelMapa`; 1 en el mapa completo y en el del vídeo).
 */
export function textoPorZoom(paradas, escala = 1) {
    return ['interpolate', ['linear'], ['zoom'], ...paradas.flatMap(([zoom, px]) => [zoom, px * escala])];
}

// La atribución del IGN para un servicio (el <AccessConstraints> de sus capacidades) es «CC BY 4.0 scne.es», con «Obra
// derivada de» y el producto delante cuando se retoca: el satélite lleva su pintura y nuestros nombres de calle; el
// callejero, nuestro dibujo. La licencia pide el enlace cuando se puede. Las dos caben en una línea en un móvil de 360 px.
const SCNE = '<a href="https://www.scne.es" target="_blank" rel="noopener">scne.es</a>';
const ATRIBUCION_SATELITE = `Obra derivada de PNOA y Mapa base IGN · CC BY 4.0 ${SCNE}`;
export const ATRIBUCION_CALLEJERO = `Obra derivada de Mapa base IGN · CC BY 4.0 ${SCNE}`;

/** Una expresión de MapLibre que cambia con el zoom, lineal entre sus paradas: porZoom(zoom1, valor1, zoom2, valor2, …). */
const porZoom = (...paradas) => ['interpolate', ['linear'], ['zoom'], ...paradas];

/**
 * La pintura del satélite, más viva que la foto tal cual, cambia con el zoom (las muestras elegidas por el usuario): de
 * lejos, hasta el zoom 12, el tope T2, casi la foto tal cual (con la D, del 9 al 12 el mapa tiene demasiado tinte, a juicio
 * del usuario sobre las muestras); del 13 al 15,5, la muestra D; de cerca, del 17,5 al 18, la B, y en el zoom máximo, la de
 * muy cerca (abajo); entre cada dos, la mezcla,
 * que MapLibre calcula a cada zoom (PINTURA_SATELITE). Las imágenes de la ruta de P7 (tools/build-mapas-de-ruta.js), que se
 * ven enteras y pequeñas, llevan la D.
 */
const PINTURA_SATELITE_TOPE = { 'raster-saturation': 0.15, 'raster-contrast': 0.05, 'raster-brightness-min': 0.02 };
export const PINTURA_SATELITE_LEJOS = { 'raster-saturation': 0.65, 'raster-contrast': 0.3, 'raster-brightness-min': 0.05 };
const PINTURA_SATELITE_CERCA = { 'raster-saturation': 0.7, 'raster-contrast': 0.2, 'raster-brightness-min': 0.08 };
/**
 * En el zoom máximo, la pintura de muy cerca, menos viva (decisión del usuario: «tiene mucha intensidad de color en su zoom
 * al máximo, bájele a la misma intensidad que tiene el zoom un poco más alejado»). Medida sobre el mismo suelo, la foto sale
 * igual de saturada en el 18 que en el 19, pero en el 19 cada color ocupa el doble de pantalla y se ve más intenso: del 18
 * al 19, la saturación baja de 0,7 a 0,55.
 */
const PINTURA_SATELITE_DE_MUY_CERCA = { 'raster-saturation': 0.55, 'raster-contrast': 0.2, 'raster-brightness-min': 0.08 };
/** Las paradas de la pintura del satélite, [zoom, pintura], de lejos a cerca: entre dos seguidas, la mezcla en línea recta. */
const PARADAS_DEL_SATELITE = [[12, PINTURA_SATELITE_TOPE], [13, PINTURA_SATELITE_LEJOS], [15.5, PINTURA_SATELITE_LEJOS], [17.5, PINTURA_SATELITE_CERCA],
    [18, PINTURA_SATELITE_CERCA], [CONFIG.MAPA.ZOOM_MAX, PINTURA_SATELITE_DE_MUY_CERCA]];
export const PINTURA_SATELITE = Object.fromEntries(Object.keys(PINTURA_SATELITE_LEJOS)
    .map((clave) => [clave, porZoom(...PARADAS_DEL_SATELITE.flatMap(([zoom, pintura]) => [zoom, pintura[clave]]))]));

/**
 * La pintura del satélite en un zoom, en números: lo que MapLibre saca de PINTURA_SATELITE en ese zoom (antes de la primera
 * parada, la suya; después de la última, la suya; entre dos, la mezcla). La usa la miniatura del satélite del selector del
 * padre, que la imita con un filtro (`_filtroComoLaPintura`, spec 255).
 */
export function pinturaSateliteEnZoom(zoom) {
    const siguiente = PARADAS_DEL_SATELITE.findIndex(([parada]) => parada >= zoom);
    if (siguiente === -1) return { ...PARADAS_DEL_SATELITE[PARADAS_DEL_SATELITE.length - 1][1] };
    if (siguiente === 0) return { ...PARADAS_DEL_SATELITE[0][1] };
    const [[desde, de], [hasta, a]] = [PARADAS_DEL_SATELITE[siguiente - 1], PARADAS_DEL_SATELITE[siguiente]];
    const t = (zoom - desde) / (hasta - desde);
    return Object.fromEntries(Object.keys(de).map((clave) => [clave, de[clave] + (a[clave] - de[clave]) * t]));
}

/** Los nombres de calle sobre un fondo cualquiera (la foto del satélite, el fondo oscuro del nocturno): blancos con halo negro. */
export const PINTURA_NOMBRES_DE_CALLE = { 'text-color': '#ffffff', 'text-halo-color': '#000000', 'text-halo-width': 1.2, 'text-halo-blur': 0.4 };

/** La fuente de las ortofotos del PNOA, con la atribución del satélite. */
export function fuentePNOA() {
    return { type: 'raster', tiles: [URL_TESELAS_PNOA], tileSize: 256, maxzoom: 20, attribution: ATRIBUCION_SATELITE };
}

/**
 * Una fuente de las teselas vectoriales del IGN, con la atribución que se le da (o sin ella). El satélite pinta sus nombres de
 * calle con una fuente sin atribución, porque la suya (la del PNOA) ya nombra el mapa base; el callejero, con la suya.
 */
export function fuenteIGN(atribucion) {
    return { type: 'vector', tiles: [URL_TESELAS_IGN], minzoom: 0, maxzoom: 17, ...(atribucion ? { attribution: atribucion } : {}) };
}

// El callejero B, la muestra elegida por el usuario: colores como los del estilo estándar de OpenStreetMap (el del callejero
// que enseñaba antes la app), con más contraste que él: las manzanas y los edificios algo más oscuros, sus bordes y los de las
// calles más oscuros y más gruesos, y los nombres más oscuros, con más halo. Los nombres de calle, en mayúsculas, como los del
// IGN. Las carreteras, también como en ese estilo: rosa las autovías y las autopistas, salmón las nacionales, melocotón las
// autonómicas de primer nivel y amarillo claro las de segundo. El spec 319 lo exige.
const CALLEJERO = {
    fondo: '#f2efe9', manzana: '#dcdad6', verde: '#cdebb0', agua: '#aad3df',
    edificio: '#d4c9bf', edificioSingular: '#c7b6a8', bordeEdificio: '#a39282',
    calle: '#ffffff', bordeCalle: '#8c8c8c', texto: '#1a1a1a', halo: '#ffffff',
    autovia: '#e892a2', nacional: '#f9b29c', autonomica1: '#fcd6a4', autonomica2: '#f7fabf',
};

/** Los nombres del callejero, los de las calles y los de las poblaciones: oscuros, con halo blanco. */
export const PINTURA_NOMBRES_DEL_CALLEJERO = { 'text-color': CALLEJERO.texto, 'text-halo-color': CALLEJERO.halo, 'text-halo-width': 1.6 };

// Las carreteras que se dibujan: las que están en uso y fuera de los túneles (las teselas traen también las que están en
// construcción y los tramos bajo tierra). Su grosor, en px: de lejos, las autovías y las autopistas, más anchas que las demás;
// de cerca, todas como las calles.
const CARRETERA_A_LA_VISTA = ['all', ['==', ['get', 'estado'], 'en_uso'], ['!=', ['get', 'tunel'], 'T']];
const ANCHO_VIA_RAPIDA = porZoom(9, 1.5, 12, 2.5, 15, 4, 17, 8.5, 19, 20);
const ANCHO_CARRETERA = porZoom(9, 1, 12, 1.8, 15, 3, 17, 8.5, 19, 20);

/**
 * Las capas del callejero, de abajo arriba: fondo, tierra, los pueblos de lejos, manzanas, zonas verdes, agua, edificios (los
 * singulares, como la Catedral, de otro color), calles con su borde, caminos y sendas, carreteras, y los nombres de calle y
 * de las poblaciones.
 * Sus ids empiezan por `callejero-`.
 *
 * El mar: las teselas no lo traen, y el callejero lo pinta de lejos, hasta el zoom 13, con el fondo del color del agua y la
 * tierra encima (las comunidades autónomas, `comunidad_autonoma_pol`, que vienen en las teselas de todos los zooms). Del 12
 * al 13 el fondo pasa a su color de siempre, el que tiene de cerca: así una tesela que tarda en llegar no se ve azul.
 * @param {{fuente: string, tamanoTexto: unknown, tamanoPoblaciones: unknown, visible?: boolean}} opciones
 *   `tamanoTexto` y `tamanoPoblaciones` = el `text-size` de los nombres de calle y de los de las poblaciones, que pone quien
 *   pinta el mapa (en el padre, `_tamanoDeTextoDelMapa`).
 */
export function capasCallejero({ fuente, tamanoTexto, tamanoPoblaciones, visible = true }) {
    const layout = { visibility: visible ? 'visible' : 'none' };
    const lineas = { ...layout, 'line-cap': 'round', 'line-join': 'round' };
    const de = (sourceLayer) => ({ source: fuente, 'source-layer': sourceLayer });
    const carretera = (nombre, sourceLayer, color, ancho) => ({
        id: `callejero-${nombre}`, type: 'line', ...de(sourceLayer), filter: CARRETERA_A_LA_VISTA, layout: lineas, paint: { 'line-color': color, 'line-width': ancho },
    });
    return [
        { id: 'callejero-fondo', type: 'background', layout, paint: { 'background-color': porZoom(12, CALLEJERO.agua, 13, CALLEJERO.fondo) } },
        { id: 'callejero-tierra', type: 'fill', ...de('comunidad_autonoma_pol'), maxzoom: 13, layout, paint: { 'fill-color': CALLEJERO.fondo } },
        // Los pueblos y las ciudades de lejos: los núcleos urbanos, que las teselas traen desde el zoom 10 (las manzanas, solo desde
        // el 12), del color de las manzanas y hasta el 12, donde las manzanas toman el relevo sin cambio de color (spec 282).
        { id: 'callejero-nucleos', type: 'fill', ...de('nucleo_urbano_pol'), maxzoom: 12, layout, paint: { 'fill-color': CALLEJERO.manzana } },
        { id: 'callejero-manzanas', type: 'fill', ...de('manzana_pol'), layout, paint: { 'fill-color': CALLEJERO.manzana } },
        { id: 'callejero-verde', type: 'fill', ...de('zona_verde_pol'), layout, paint: { 'fill-color': CALLEJERO.verde } },
        { id: 'callejero-agua', type: 'fill', ...de('lamina_agua_pol'), layout, paint: { 'fill-color': CALLEJERO.agua } },
        { id: 'callejero-rio', type: 'fill', ...de('hidrografia_pol'), layout, paint: { 'fill-color': CALLEJERO.agua } },
        {
            id: 'callejero-edificios', type: 'fill', ...de('edificio_pol'), minzoom: 14, layout,
            paint: { 'fill-color': ['match', ['get', 'tipo'], 'generico', CALLEJERO.edificio, CALLEJERO.edificioSingular], 'fill-outline-color': CALLEJERO.bordeEdificio },
        },
        { id: 'callejero-edificios-borde', type: 'line', ...de('edificio_pol'), minzoom: 14, layout, paint: { 'line-color': CALLEJERO.bordeEdificio, 'line-width': porZoom(14, 0.5, 17, 0.9, 19, 1.3) } },
        { id: 'callejero-calles-borde', type: 'line', ...de('via_urbana_lin'), layout: lineas, paint: { 'line-color': CALLEJERO.bordeCalle, 'line-width': porZoom(13, 1.5, 15, 5, 17, 11.5, 19, 24) } },
        { id: 'callejero-calles', type: 'line', ...de('via_urbana_lin'), layout: lineas, paint: { 'line-color': CALLEJERO.calle, 'line-width': porZoom(13, 0.5, 15, 3, 17, 8.5, 19, 20) } },
        { id: 'callejero-caminos', type: 'line', ...de('camino_lin'), layout, paint: { 'line-color': CALLEJERO.calle, 'line-width': porZoom(14, 1, 17, 3) } },
        { id: 'callejero-sendas', type: 'line', ...de('senda_lin'), layout, paint: { 'line-color': CALLEJERO.calle, 'line-width': porZoom(14, 1, 17, 3) } },
        // Las carreteras, de la menos a la más importante: cada una, encima de las de debajo.
        carretera('autonomicas-2', 'carretera_autonomica_2do_nivel_lin', CALLEJERO.autonomica2, ANCHO_CARRETERA),
        carretera('autonomicas-1', 'carretera_autonomica_1er_nivel_lin', CALLEJERO.autonomica1, ANCHO_CARRETERA),
        carretera('nacionales', 'carretera_general_lin', CALLEJERO.nacional, ANCHO_CARRETERA),
        carretera('autovias', 'autovia_lin', CALLEJERO.autovia, ANCHO_VIA_RAPIDA),
        carretera('autopistas', 'autopista_lin', CALLEJERO.autovia, ANCHO_VIA_RAPIDA),
        {
            id: 'callejero-nombres', type: 'symbol', ...de('via_urbana_lin'), minzoom: 15,
            layout: {
                ...layout, 'symbol-placement': 'line', 'symbol-spacing': 500, 'text-field': ['upcase', ['get', 'nombre']],
                'text-font': ['Noto Sans Regular'], 'text-rotation-alignment': 'map', 'text-size': tamanoTexto, 'text-letter-spacing': 0.04,
            },
            paint: PINTURA_NOMBRES_DEL_CALLEJERO,
        },
        capaNombresDePoblacion({ fuente, id: 'callejero-poblaciones', tamanoTexto: tamanoPoblaciones, pintura: PINTURA_NOMBRES_DEL_CALLEJERO, visible }),
    ];
}

/**
 * El hueco libre de un mapa para encuadrar en él: lo que tapan, alrededor del mapa, las piezas que la pantalla le pone
 * encima, más la holgura de cada lado, la que necesita lo que se dibuja en los puntos para quedar entero a la vista. Es el
 * padding de los encuadres que esquivan lo que tapa el mapa: el del alejamiento del padre (_margenesDelHuecoLibre,
 * js/funciones-mapa.js) y el del mapa del vídeo de introducción (MC.encuadrar). Cada pieza se mide contra `caja` (la del
 * mapa, o la de la capa a la que van ancladas las piezas): las de `arriba`, por su borde de abajo; las de la `izquierda`,
 * por el derecho; las de la `derecha`, por el izquierdo; y las de `abajo`, por el de arriba. De cada lado manda la que más
 * tapa, y lo que no se ve (sin caja, o de ancho o alto 0) no tapa.
 * @param {{top:number, left:number, right:number, bottom:number}} caja
 * @param {{arriba?: Array, izquierda?: Array, derecha?: Array, abajo?: Array}} piezas - Los elementos de cada lado
 * @param {{top:number, left:number, right:number, bottom:number}} holgura
 * @returns {{top:number, left:number, right:number, bottom:number}}
 */
export function margenesDelHuecoLibre(caja, piezas, holgura) {
    const tapa = (lista, cuanto) => Math.max(0, ...(lista ?? []).map((pieza) => {
        const r = pieza?.getBoundingClientRect();
        return r && r.width > 0 && r.height > 0 ? cuanto(r) : 0;
    }));
    return {
        top: tapa(piezas.arriba, (r) => r.bottom - caja.top) + holgura.top,
        left: tapa(piezas.izquierda, (r) => r.right - caja.left) + holgura.left,
        right: tapa(piezas.derecha, (r) => caja.right - r.left) + holgura.right,
        bottom: tapa(piezas.abajo, (r) => caja.bottom - r.top) + holgura.bottom,
    };
}

/**
 * MapLibre, para el mapa completo y el del vídeo de introducción (el padre lo carga en su cabecera): la librería, de
 * js/vendor/, con cargarScriptConReintentos, y su worker. Quien la pide lo hace como lo que pide el usuario (conseguir,
 * js/mensajeria.js).
 * @returns {Promise<object>} MapLibre (`maplibregl`)
 */
export async function cargarMapLibre() {
    const maplibregl = await cargarScriptConReintentos('js/vendor/maplibre-gl-csp.js', { global: 'maplibregl' });
    maplibregl.setWorkerUrl('js/vendor/maplibre-gl-csp-worker.js');
    return maplibregl;
}

/**
 * El mapa del callejero, el del mapa completo y el del vídeo de introducción: un mapa de MapLibre con las capas del
 * callejero, sus letras y sus teselas con reintentos (spec 253), que se aleja y se acerca lo mismo que el mapa del padre
 * (CONFIG.MAPA.ZOOM_MIN y ZOOM_MAX; specs 181, 282 y 283) y no gira ni se inclina con ningún gesto: el norte, siempre
 * arriba. Su atribución, a la vista, en una línea y sin nada que pulsar (spec 276), en la esquina `atribucion`, con la
 * banda de los tres mapas (css/atribucion.css). Nace en `centro` ([lat, lng]) y `zoom` o, con `limites` (limitesDe),
 * encuadrado en ellos. `interactivo: false`, el del vídeo: solo lo mueve su página. Con MapLibre ya cargado
 * (cargarMapLibre). Con `dibujos`, el del mapa completo, su estilo lleva la fuente y las capas de los dibujos de los
 * monumentos, sin placa, de pie sobre su punto y solo al acercarse (capasDeLosDibujos, APARECEN_LOS_DIBUJOS_DEL_MAPA_COMPLETO).
 * @param {string|HTMLElement} contenedor
 * @param {{centro?: number[], zoom?: number, limites?: number[][], atribucion?: string, interactivo?: boolean, dibujos?: boolean}} opciones
 * @returns {object} El mapa de MapLibre
 */
export function mapaDelCallejero(contenedor, { centro, zoom, limites, atribucion = 'bottom-right', interactivo = true, dibujos = false }) {
    const maplibregl = globalThis.maplibregl;
    const mapa = new maplibregl.Map({
        container: contenedor,
        style: {
            version: 8, glyphs: GLIFOS,
            sources: { ign: fuenteIGN(ATRIBUCION_CALLEJERO), ...(dibujos ? { [FUENTE_DE_LOS_DIBUJOS]: fuenteDeLosDibujos() } : {}) },
            layers: conLosNombresArriba([
                ...capasCallejero({ fuente: 'ign', tamanoTexto: textoPorZoom(TAMANO_TEXTO_CALLEJERO), tamanoPoblaciones: textoPorZoom(TAMANO_TEXTO_POBLACIONES) }),
                ...(dibujos ? capasDeLosDibujos({ dePie: true, aparecen: APARECEN_LOS_DIBUJOS_DEL_MAPA_COMPLETO }) : []),
            ]),
        },
        ...(limites ? { bounds: limites } : { center: [centro[1], centro[0]], zoom }),
        minZoom: CONFIG.MAPA.ZOOM_MIN,
        maxZoom: CONFIG.MAPA.ZOOM_MAX,
        interactive: interactivo,
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        maxPitch: 0,
        attributionControl: false,
        transformRequest: transformRequestConReintentos(maplibregl),
    });
    if (interactivo) {
        mapa.touchZoomRotate.disableRotation();
        mapa.keyboard.disableRotation();
    }
    mapa.addControl(new maplibregl.AttributionControl({ compact: false }), atribucion);
    return mapa;
}

/** Los límites de unos puntos [lat, lng], como los quiere MapLibre: [[oeste, sur], [este, norte]]. */
export function limitesDe(puntos) {
    const latitudes = puntos.map((p) => p[0]);
    const longitudes = puntos.map((p) => p[1]);
    return [[Math.min(...longitudes), Math.min(...latitudes)], [Math.max(...longitudes), Math.max(...latitudes)]];
}

/**
 * Los nombres de calle sobre el satélite, de las teselas vectoriales del IGN, siguiendo el ángulo de la calle. En mayúsculas,
 * como en el Callejero y en el Nocturno (decisión del usuario): el IGN escribe la misma calle de maneras distintas según el
 * trozo («Calle PALAU DE JUSTÍCIA» y «Calle Palau»).
 * @param {{fuente: string, tamanoTexto: unknown}} opciones
 */
export function capaNombresSatelite({ fuente, tamanoTexto }) {
    return {
        id: 'satelite-nombres', type: 'symbol', source: fuente, 'source-layer': 'via_urbana_lin', minzoom: 15,
        layout: {
            visibility: 'visible', 'symbol-placement': 'line', 'symbol-spacing': 600, 'text-field': ['upcase', ['get', 'nombre']],
            'text-font': ['Noto Sans Regular'], 'text-rotation-alignment': 'map', 'text-size': tamanoTexto,
        },
        paint: PINTURA_NOMBRES_DE_CALLE,
    };
}

/**
 * Hasta dónde se ven los nombres de las poblaciones de los tres modos (su `maxzoom`), y desde dónde los de las poblaciones
 * de los planos de pájaro (capaNombresDeLosPlanos).
 */
export const POBLACIONES_HASTA_EL_ZOOM = 14;

/**
 * Las poblaciones con dos nombres oficiales que se escriben con los dos: [sus dos nombres, como los traen las teselas del
 * IGN, y lo que se escribe]. Las teselas las traen dos veces en el mismo punto, una con cada nombre; aquí las dos llevan el
 * mismo texto, y como caen en el mismo sitio, se escribe una vez. El texto es el del mapa Nocturno, que las escribe así
 * (decisión del usuario: «los dos si es posible», como el Nocturno), y el de Benicull, el que da Google Maps (decisión del
 * usuario: «Benicull de Xúquer»). Las otras diez con dos nombres en el IGN, a las que el Nocturno da uno solo (Benisoda y
 * Benissoda, Guadalest y el Castell de Guadalest…), no están: su nombre, por decisión del usuario, es el que da Google
 * Maps, y está por contrastar; se escriben con uno de los dos, el que MapLibre coloca primero.
 */
export const POBLACIONES_CON_DOS_NOMBRES = [
    [['Alacant', 'Alicante'], 'Alacant / Alicante'],
    [['Alboraia', 'Alboraya'], 'Alboraia / Alboraya'],
    [['Alcoi', 'Alcoy'], 'Alcoi / Alcoy'],
    [['Benicasim', 'Benicàssim'], 'Benicàssim / Benicasim'],
    [['Benicull', 'Benicull de Xúquer'], 'Benicull de Xúquer'],
    [['Borriana', 'Burriana'], 'Borriana / Burriana'],
    [['Castelló de la Plana', 'Castellón de la Plana'], 'Castelló de la Plana / Castellón de la Plana'],
    [['Campo de Mirra', 'el Camp de Mirra'], 'el Camp de Mirra / Campo de Mirra'],
    [['Hondón de las Nieves', 'el Fondó de les Neus'], 'el Fondó de les Neus / Hondón de las Nieves'],
    [['Pinoso', 'el Pinós'], 'el Pinós / Pinoso'],
    [['Benitachell', 'el Poble Nou de Benitatxell'], 'el Poble Nou de Benitatxell / Benitachell'],
    [['Elche', 'Elx'], 'Elx / Elche'],
    [['Lorcha', "l'Orxa"], "l'Orxa / Lorcha"],
    [['Torremanzanas', 'la Torre de les Maçanes'], 'la Torre de les Maçanes / Torremanzanas'],
    [['Villajoyosa', 'la Vila Joiosa'], 'la Vila Joiosa / Villajoyosa'],
    [['Alquerías del Niño Perdido', 'les Alqueries'], 'les Alqueries / Alquerías del Niño Perdido'],
    [['Useras', 'les Useres'], 'les Useres / Useras'],
    [['Llucena', 'Lucena del Cid'], 'Llucena / Lucena del Cid'],
    [['Mogente', 'Moixent'], 'Moixent / Mogente'],
    [['Monòver', 'Monóvar'], 'Monòver / Monóvar'],
    [['Moncada', 'Montcada'], 'Montcada / Moncada'],
    [['Montichelvo', 'Montitxelvo'], 'Montitxelvo / Montichelvo'],
    [['Montroi', 'Montroy'], 'Montroi / Montroy'],
    [['Nàquera', 'Náquera'], 'Nàquera / Náquera'],
    [['Oropesa del Mar', 'Orpesa'], 'Orpesa / Oropesa del Mar'],
    [['Peníscola', 'Peñíscola'], 'Peníscola / Peñíscola'],
    [['Sagunt', 'Sagunto'], 'Sagunt / Sagunto'],
    [['San Jorge', 'Sant Jordi'], 'Sant Jordi / San Jorge'],
    [['San Vicente del Raspeig', 'Sant Vicent del Raspeig'], 'Sant Vicent del Raspeig / San Vicente del Raspeig'],
    [['Suera', 'Sueras'], 'Suera / Sueras'],
    [['Vilafranca', 'Villafranca del Cid'], 'Vilafranca / Villafranca del Cid'],
    [['Vilallonga', 'Villalonga'], 'Vilallonga / Villalonga'],
    [['Jávea', 'Xàbia'], 'Xàbia / Jávea'],
    [['Chilches', 'Xilxes'], 'Xilxes / Chilches'],
    [['Jijona', 'Xixona'], 'Xixona / Jijona'],
    [['Chodos', 'Xodos'], 'Xodos / Chodos'],
];

/** El texto del nombre de una población de las teselas del IGN: el de POBLACIONES_CON_DOS_NOMBRES, o su `nombre`. */
const NOMBRE_DE_POBLACION = ['match', ['get', 'nombre'], ...POBLACIONES_CON_DOS_NOMBRES.flat(), ['get', 'nombre']];

/**
 * Los nombres de las poblaciones, de las teselas vectoriales del IGN, de lejos (hasta el zoom 14): el de cada capital de
 * municipio y, hasta el 10, también el de cada capital de provincia, que se coloca antes que los demás (`symbol-sort-key`):
 * ningún pueblo vecino lo tapa. València viene dos veces, como capital de provincia y como capital de municipio, a 600 m una
 * de otra: hasta el 10 quedan a menos de 21 px, y con su margen (`text-padding`) la del municipio choca con la de la
 * provincia y no se dibuja; desde el 11 queda solo la del municipio. Una población con dos nombres oficiales viene dos veces
 * en el mismo punto, una con cada uno: las de POBLACIONES_CON_DOS_NOMBRES llevan las dos su texto, que se escribe una vez
 * («Sagunt / Sagunto»), y las demás, uno de los dos, el que MapLibre coloca primero. Sin mayúsculas: los pinta el Callejero, con su
 * pintura, y el Satélite, con la de sus nombres de calle.
 * @param {{fuente: string, id: string, tamanoTexto: unknown, pintura: object, visible?: boolean}} opciones
 */
export function capaNombresDePoblacion({ fuente, id, tamanoTexto, pintura, visible = true }) {
    return {
        id, type: 'symbol', source: fuente, 'source-layer': 'nombre_poblacion_construccion_pto', maxzoom: POBLACIONES_HASTA_EL_ZOOM,
        filter: ['any',
            ['==', ['get', 'clase'], 'capital_municipio'],
            ['all', ['==', ['get', 'clase'], 'capital_provincia'], ['<', ['zoom'], 11]]],
        layout: {
            visibility: visible ? 'visible' : 'none', 'symbol-sort-key': ['match', ['get', 'clase'], 'capital_provincia', 0, 1],
            'text-field': NOMBRE_DE_POBLACION, 'text-font': ['Noto Sans Regular'], 'text-size': tamanoTexto, 'text-padding': 6,
        },
        paint: pintura,
    };
}

/**
 * El rótulo «Mar Mediterráneo»: uno, fijo, en el mar frente a València (MAR_MEDITERRANEO), donde cabe entero en el móvil de
 * referencia en los zooms 9 y 10 (el spec 337 lo mide). Las teselas del IGN solo traen el nombre del mar del zoom 8 al 11, como
 * un polígono partido en teselas, con un rótulo en cada trozo y no siempre donde se ve (decisión del usuario: «poner mar
 * mediterráneo» y, ante la muestra de los dos, «sí, hazlo así»). En cursiva, como el nombre del agua, y de lejos, como los
 * nombres de las poblaciones (hasta POBLACIONES_HASTA_EL_ZOOM), con su mismo tamaño. Lo escriben el Satélite, en blanco con
 * halo negro, como sus nombres (PINTURA_NOMBRES_DE_CALLE), y el Callejero, en azul con halo blanco (PINTURA_DEL_MAR_DEL_CALLEJERO).
 */
export const MAR_MEDITERRANEO = [-0.272, 39.405];
export const FUENTE_DEL_MAR = 'mar';
export const PINTURA_DEL_MAR_DEL_CALLEJERO = { 'text-color': '#4d80b3', 'text-halo-color': CALLEJERO.halo, 'text-halo-width': 1.6 };

/** La fuente del rótulo del mar: su punto. */
export function fuenteDelMar() {
    return { type: 'geojson', data: { type: 'Feature', geometry: { type: 'Point', coordinates: MAR_MEDITERRANEO }, properties: {} } };
}

/**
 * La capa del rótulo del mar, de la fuente FUENTE_DEL_MAR.
 * @param {{id: string, tamanoTexto: unknown, pintura: object, visible?: boolean}} opciones
 *   `tamanoTexto` = su `text-size`, el de los nombres de las poblaciones, que pone quien la usa.
 */
export function capaNombreDelMar({ id, tamanoTexto, pintura, visible = true }) {
    return {
        id, type: 'symbol', source: FUENTE_DEL_MAR, maxzoom: POBLACIONES_HASTA_EL_ZOOM,
        layout: {
            visibility: visible ? 'visible' : 'none', 'text-field': 'Mar Mediterráneo', 'text-font': ['Noto Sans Italic'],
            'text-size': tamanoTexto, 'text-letter-spacing': 0.15,
        },
        paint: pintura,
    };
}

/** La fuente de MapLibre de los dibujos de los monumentos, con un punto por dibujo, y el principio del id de sus capas. */
export const FUENTE_DE_LOS_DIBUJOS = 'dibujos';
export const CAPAS_DE_LOS_DIBUJOS = 'dibujos-';
/** Las distancias a las que puede salir la placa de un dibujo: cada una, con su par de capas (capasDeLosDibujos). */
export const ZOOMS_DE_LA_PLACA = [15, 15.5, 16, 16.5, 17, 17.5, 18, 18.5, 19];

const esDeLosDibujos = (id) => id.startsWith(CAPAS_DE_LOS_DIBUJOS);

/** La fuente de los dibujos, vacía: sus puntos los pone ponerLosDibujos. */
export function fuenteDeLosDibujos() {
    return { type: 'geojson', data: { type: 'FeatureCollection', features: [] } };
}

/**
 * Las capas de los dibujos de los monumentos, de la fuente FUENTE_DE_LOS_DIBUJOS. Cada dibujo tiene tres imágenes, la de
 * lejos, la de media distancia y la de cerca (la misma, cada vez con más píxeles), y cada punto trae el id de las tres
 * (`deLejos`, `deMedio`, `deCerca`), desde qué zoom se ve (`desdeZoom`) —y, el que deja su sitio a sus partes, hasta
 * cuál (`hastaZoom`)— y desde cuál pasa a la de media distancia
 * (`medioDesde`) y a la de cerca (`cercaDesde`): el mapa pide solo la que toca a cada distancia. Con placa, además, el id de
 * su imagen con la placa (`conPlaca`) y desde qué zoom sale (`placaDesde`, uno de ZOOMS_DE_LA_PLACA). Los dibujos van
 * siempre derechos en la pantalla y se pisan sin quitarse el sitio; donde se pisan, encima el de más abajo en la pantalla.
 * Su tamaño (`icon-size`) lo pone ponerLosDibujos, con sus puntos.
 *
 * Sin placa (el mapa completo), tres capas, una por imagen. Con placa (el mapa del padre), las de lejos y de media
 * distancia; por cada distancia a la que puede salir una placa, dos: la de los dibujos de cerca solos, hasta esa distancia, y
 * la de los dibujos con su placa, desde ella. Los nombres pasan por encima de los dibujos (decisión del usuario: «con los
 * nombres encima»): ningún dibujo le quita el sitio a un nombre (`icon-ignore-placement`).
 * @param {{conPlaca?: boolean, dePie?: boolean, visible?: boolean, aparecen?: {desde: number, hasta: number}}} [opciones] - `dePie`: los dibujos cuyo punto lo dice
 *   (`dePie`, los de un número en el mapa completo), de pie sobre él, y los demás centrados; sin él, todos centrados.
 *   `aparecen` (sin placa, el mapa completo): ningún dibujo antes del zoom `desde`, y de él al `hasta`, poco a poco
 */
export function capasDeLosDibujos({ conPlaca = false, dePie = false, visible = true, aparecen = null } = {}) {
    const layout = {
        visibility: visible ? 'visible' : 'none', 'icon-anchor': dePie ? ['case', ['get', 'dePie'], 'bottom', 'center'] : 'center', 'icon-allow-overlap': true,
        'icon-rotation-alignment': 'viewport', 'icon-pitch-alignment': 'viewport', 'symbol-z-order': 'viewport-y',
        // Los dibujos ni quitan sitio ni lo piden: los nombres pasan por encima de ellos (decisión del usuario).
        'icon-ignore-placement': true,
    };
    const yaSeVe = ['<=', ['get', 'desdeZoom'], ['zoom']];
    // Hasta su `hastaZoom` el que lo tiene (el que deja su sitio a sus partes); los demás (99), a todos los zooms.
    const todaviaSeVe = ['<', ['zoom'], ['coalesce', ['get', 'hastaZoom'], 99]];
    const antesDe = (cual) => ['<', ['zoom'], ['get', cual]];
    const desde = (cual) => ['>=', ['zoom'], ['get', cual]];
    const capa = (nombre, imagen, filtros, resto = {}) => ({
        id: `${CAPAS_DE_LOS_DIBUJOS}${nombre}`, type: 'symbol', source: FUENTE_DE_LOS_DIBUJOS, ...resto,
        filter: ['all', yaSeVe, todaviaSeVe, ...filtros], layout: { ...layout, 'icon-image': ['get', imagen] },
    });
    const capas = [capa('lejos', 'deLejos', [antesDe('medioDesde')]), capa('medio', 'deMedio', [desde('medioDesde'), antesDe('cercaDesde')])];
    if (!conPlaca) {
        const sinPlaca = [...capas, capa('cerca', 'deCerca', [desde('cercaDesde')])];
        if (!aparecen) return sinPlaca;
        // Desde un zoom entero, como todas las capas de los dibujos (abajo, spec 323), y lo de medio zoom, con la opacidad.
        return sinPlaca.map((una) => ({
            ...una, minzoom: Math.floor(aparecen.desde),
            paint: { 'icon-opacity': ['interpolate', ['linear'], ['zoom'], aparecen.desde, 0, aparecen.hasta, 1] },
        }));
    }
    for (const zoom of ZOOMS_DE_LA_PLACA) {
        const laSuya = ['==', ['get', 'placaDesde'], zoom];
        // Cada capa empieza y acaba en un zoom entero, y la placa que sale a medio zoom (17,5) cambia con la opacidad: una
        // capa de dibujos que empieza o acaba a medio zoom tiene sus puntos en las teselas del zoom de debajo (17) sin que
        // MapLibre la coloque ahí, y como sus dibujos se pintan aunque se pisen, les apunta un «colocado» por defecto
        // (updateBucketOpacities) que en la vuelta siguiente ya no está: lo cuenta como un cambio, vuelve a colocar, y el
        // mapa se repinta sin parar con el teléfono quieto en la mano (spec 323).
        const aMedias = !Number.isInteger(zoom);
        const opacidad = (antes, despues) => (aMedias ? { paint: { 'icon-opacity': ['step', ['zoom'], antes, zoom, despues] } } : {});
        capas.push(
            capa(`cerca-${zoom}`, 'deCerca', [desde('cercaDesde'), laSuya], { maxzoom: Math.ceil(zoom), ...opacidad(1, 0) }),
            capa(`placa-${zoom}`, 'conPlaca', [laSuya], { minzoom: Math.floor(zoom), ...opacidad(0, 1) }),
        );
    }
    return capas;
}

/**
 * Las capas de un estilo en su orden, de abajo arriba: las que no son de texto ni de los dibujos, en el suyo; los dibujos
 * de los monumentos; las de texto (`symbol`), en el suyo; y las de los nombres de las poblaciones de los planos
 * (capaNombresDeLosPlanos), las últimas: MapLibre coloca los nombres de la última capa a la primera, y el de una de esas
 * poblaciones no se queda nunca sin sitio por otro nombre. El padre junta en un estilo
 * los tres modos de su mapa, cada uno con sus nombres encima de su fondo; así todos los nombres quedan encima de todos los
 * fondos, y lo que dibuja la app (anadirDebajoDeLosNombres) entra entre los dibujos y los nombres.
 */
export function conLosNombresArriba(capas) {
    const deLosPlanos = (capa) => capa.id.startsWith(CAPAS_DE_LOS_NOMBRES_DE_LOS_PLANOS);
    const deNombres = (capa) => capa.type === 'symbol' && !esDeLosDibujos(capa.id) && !deLosPlanos(capa);
    return [
        ...capas.filter((capa) => capa.type !== 'symbol'),
        ...capas.filter((capa) => esDeLosDibujos(capa.id)),
        ...capas.filter(deNombres),
        ...capas.filter(deLosPlanos),
    ];
}

/**
 * Añade capas a un mapa de MapLibre, en su orden, debajo de la primera capa de texto de su estilo (los nombres de calle): lo
 * que dibuja la app queda encima del mapa y de los dibujos de los monumentos —sus capas también son `symbol`, y no
 * cuentan— y debajo de sus nombres. Sin capas de texto, encima de todo.
 */
export function anadirDebajoDeLosNombres(mapa, capas) {
    const nombres = mapa.getLayersOrder().find((id) => mapa.getLayer(id)?.type === 'symbol' && !esDeLosDibujos(id));
    for (const capa of capas) mapa.addLayer(capa, nombres);
}

/**
 * El borde blanco de una línea: cuánto más ancho que ella, en px del móvil de referencia (la mitad a cada lado), y su
 * opacidad. Los de la muestra elegida por el usuario para la línea del tramo.
 */
export const BORDE_DE_LINEA = 4;
const OPACIDAD_DEL_BORDE = 0.85;

/**
 * La línea del botón de ubicación: la recta de puntos verdes de la posición del usuario a su destino, la del padre
 * (dibujarPolylineNavegacion, js/funciones-mapa.js) y la que la enseña en el vídeo de introducción (MC.showSec). Su grosor
 * es el de la línea de la ruta de cada mapa. Las rayas de MapLibre se miden en grosores de la línea, y con los extremos
 * redondeados de capasDeLinea, [0, 2] son puntos del grosor de la línea, uno cada dos grosores.
 */
export const LINEA_DEL_BOTON_DE_UBICACION = Object.freeze({ color: '#3eff3f', opacity: 0.8, dashArray: Object.freeze([0, 2]) });

/**
 * La pintura del borde blanco de una línea de `ancho` px, `masAncho` px más ancho que ella. Se ve con OPACIDAD_DEL_BORDE
 * mientras se ve su línea, y con su línea oculta (`opacidadDeLaLinea`, 0), se oculta con ella.
 */
function pinturaDelBorde(ancho, masAncho, opacidadDeLaLinea) {
    return { 'line-color': '#ffffff', 'line-width': ancho + masAncho, 'line-opacity': opacidadDeLaLinea === 0 ? 0 : OPACIDAD_DEL_BORDE };
}

/**
 * Las capas de una línea, de abajo arriba: su borde blanco (`<id>-borde`), si lo lleva —`borde`, cuánto más ancho que la
 * línea, en px—, y la línea (`<id>`), las dos de la fuente `fuente`, con las juntas y los extremos redondeados. El grosor de
 * la línea (`line-width` de `pintura`), en px.
 */
export function capasDeLinea(id, fuente, pintura, { borde = 0 } = {}) {
    const layout = { 'line-join': 'round', 'line-cap': 'round' };
    const linea = { id, type: 'line', source: fuente, layout, paint: pintura };
    if (!borde) return [linea];
    const delBorde = pinturaDelBorde(pintura['line-width'], borde, pintura['line-opacity']);
    return [{ id: `${id}-borde`, type: 'line', source: fuente, layout, paint: delBorde }, linea];
}

/**
 * True si el error es el que da MapLibre al pedirle una fuente o una capa antes de que su estilo esté cargado («Style is not
 * done loading.»). Es lo único que impide crearlas: las teselas que falten por llegar no lo impiden (medido con el MapLibre
 * de verdad, spec 168). Por eso las capas se crean en el acto y solo esta respuesta las aplaza. Preguntar antes con
 * isStyleLoaded() no sirve: dice que no mientras a cualquier fuente le queda una tesela por llegar, y en AVENTURA el mapa
 * casi siempre se está moviendo (el vuelo a cada parada, la cámara que sigue al usuario) — así el círculo naranja del padre
 * no llegaba a dibujarse nunca.
 */
function esEstiloSinCargar(error) {
    return /Style is not done loading/.test(String(error?.message || ''));
}

/**
 * La espera de todo lo que la app dibuja en un mapa, la única: llama a `dibujar()`, que crea en `mapa` una fuente y sus
 * capas, en el acto; y si el estilo del mapa no ha cargado todavía (esEstiloSinCargar), lo dice en el registro y la vuelve a
 * llamar en el 'idle' de su mapa, el que sale cada vez que queda quieto y con todo cargado. En 'load' no: sale una sola vez
 * en la vida del mapa, y una espera enganchada después no llegaba nunca. `dibujar` crea lo de ese momento y mira antes si
 * sigue haciendo falta: lo que se quita mientras espera no se dibuja. La usan las líneas (lineaDebajoDeLosNombres) y el
 * círculo naranja del padre (_crearCirculoGeografico, js/funciones-mapa.js); `queEs`, lo que espera, para el registro.
 */
export function dibujarCuandoSePueda(mapa, dibujar, queEs) {
    try {
        dibujar();
    } catch (error) {
        if (!esEstiloSinCargar(error)) throw error;
        logger.warn(`[MAPA] ${queEs}: el estilo del mapa aún no está cargado; se dibuja cuando el mapa quede quieto`);
        mapa.once('idle', () => dibujarCuandoSePueda(mapa, dibujar, queEs));
    }
}

/**
 * Lo que enseñan las capas de los dibujos de un mapa (capasDeLosDibujos): el tamaño de cada dibujo (el `icon-size` de
 * todas) y sus puntos, los de `deAhora()` —`{ tamano, datos }`— en el momento de ponerlos. Cuando se puede
 * (dibujarCuandoSePueda): antes de que cargue el estilo, MapLibre no deja cambiar una capa.
 * @param {object} mapa - El de MapLibre, con la fuente y las capas de los dibujos en su estilo
 * @param {boolean} conPlaca - Las capas que lleva su estilo: con placa o sin ella
 * @param {() => {tamano: unknown, datos: object}} deAhora
 */
export function ponerLosDibujos(mapa, conPlaca, deAhora) {
    dibujarCuandoSePueda(mapa, () => {
        const { tamano, datos } = deAhora();
        for (const { id } of capasDeLosDibujos({ conPlaca })) mapa.setLayoutProperty(id, 'icon-size', tamano);
        mapa.getSource(FUENTE_DE_LOS_DIBUJOS).setData(datos);
    }, 'los dibujos de los monumentos');
}

/**
 * Los dibujos de los monumentos, más arriba de su punto: lo que da `deAhora()` en el momento de ponerlo, su
 * `icon-translate` —[0, -px], o una expresión del zoom que lo da—, en la pantalla, derecho aunque el mapa gire. Cuando se
 * puede (dibujarCuandoSePueda), desde la capa de lejos, que llevan todos los estilos con dibujos: antes de que cargue el
 * estilo, el mapa aún no tiene ninguna capa, y MapLibre no deja cambiar esa. El mapa completo los pone de pie sobre su
 * píldora.
 * @param {object} mapa - El de MapLibre, con las capas de los dibujos en su estilo
 * @param {() => unknown} deAhora
 */
export function subirLosDibujos(mapa, deAhora) {
    dibujarCuandoSePueda(mapa, () => {
        const traslado = deAhora();
        const deLejos = `${CAPAS_DE_LOS_DIBUJOS}lejos`;
        for (const id of [deLejos, ...mapa.getLayersOrder().filter((otra) => esDeLosDibujos(otra) && otra !== deLejos)]) {
            mapa.setPaintProperty(id, 'icon-translate', traslado);
            mapa.setPaintProperty(id, 'icon-translate-anchor', 'viewport');
        }
    }, 'la subida de los dibujos de los monumentos');
}

/** Los dibujos de cada mapa que los ha pedido (dibujosDeLosMonumentosEn). */
const _dibujosDeCadaMapa = new WeakMap();

/**
 * Los dibujos de los monumentos en `mapa`, cuyo estilo lleva sus capas (capasDeLosDibujos): pide su constructor
 * (dibujosEnElMapa, js/dibujos-del-mapa.js) y los pone con `opciones`, las suyas. De fondo, como las teselas: adornan el
 * mapa, que sigue sin ellos; si no llegan, lo dice y los vuelve a pedir cada vez que el mapa se mueve, hasta que llegan.
 * Una vez por mapa: pedirlos otra vez da los mismos. El único que los pide: el mapa del padre (js/funciones-mapa.js) y el
 * mapa completo.
 * @param {object} mapa - El de MapLibre
 * @param {object} opciones - Las de dibujosEnElMapa
 * @returns {Promise<{ruta: (entradas: Array<object>) => void, dibujoDe: (id: string) => object|undefined, mirarLosPlanos: () => void, cuantoSobresalen: (zoom: number) => {arriba: number, lados: number}}>} Se cumple con
 *   los dibujos puestos; no rechaza
 */
export function dibujosDeLosMonumentosEn(mapa, opciones) {
    let suyos = _dibujosDeCadaMapa.get(mapa);
    if (!suyos) {
        suyos = new Promise((puestos) => {
            const pedir = () => {
                importarConReintentos(new URL('./dibujos-del-mapa.js', import.meta.url), { deFondo: true })
                    .then(({ dibujosEnElMapa }) => dibujosEnElMapa(mapa, opciones))
                    .then(puestos, (error) => {
                        logger.warn('[MAPA] Los dibujos de los monumentos no han llegado; se piden otra vez cuando el mapa se mueva:', error?.message ?? error);
                        mapa.once('moveend', pedir);
                    });
            };
            pedir();
        });
        _dibujosDeCadaMapa.set(mapa, suyos);
    }
    return suyos;
}

/**
 * Los planos de pájaro (js/valencia/planos-de-pajaro.js): cada uno, una imagen con sus cuatro esquinas en el mapa (una fuente
 * `image`) y su capa `raster`, debajo de los dibujos de los monumentos y de lo que dibuja la app. En el mapa del padre se
 * ve entero hasta el zoom FUNDIDO_DE_LOS_PLANOS.desde, se desvanece hasta FUNDIDO_DE_LOS_PLANOS.hasta, un zoom entero, y
 * desde él no se pinta (su `maxzoom`): ahí salen los dibujos de lo que hay dentro (js/dibujos-del-mapa.js). El estilo no
 * los lleva desde que nace: una fuente `image` descarga su imagen en cuanto está en el mapa, se vea o no, y los doce pesan
 * unos 3 MB. El mapa del padre pone cada uno cuando se acerca a su zona (ponerElPlano) y lo quita cuando se aleja
 * (quitarElPlano); el mapa completo pone los de su ruta al abrirse, con su fundido (APARECEN_LOS_DIBUJOS_DEL_MAPA_COMPLETO)
 * o, el de una zona en la que la ruta no entra, sin ninguno: ese se ve a todas las distancias.
 */
export const CAPAS_DE_LOS_PLANOS = 'planos-';
// Del 17,5 al 18 (decisión del usuario): el punto medio entre el 16,5–17, con los dibujos de dentro desde muy lejos, y el
// 18,5–19, con los dibujos de dentro solo en el zoom máximo, donde ya no se ve cada uno con los de su alrededor.
export const FUNDIDO_DE_LOS_PLANOS = Object.freeze({ desde: 17.5, hasta: 18 });
/**
 * El mapa completo (decisión del usuario): de lejos, la ruta, sus planos de pájaro y sus píldoras, y ningún dibujo suelto;
 * al acercarse, del zoom `desde` al `hasta`, los planos se desvanecen y aparecen los dibujos (capasDeLosDibujos,
 * dibujosEnElMapa en js/dibujos-del-mapa.js).
 */
export const APARECEN_LOS_DIBUJOS_DEL_MAPA_COMPLETO = Object.freeze({ desde: 15, hasta: 15.5 });
/** Las capas de todos los planos: el padre las enseña y las esconde con los dibujos al cambiar de mapa, las que estén puestas. */
export const IDS_DE_LOS_PLANOS = Object.freeze(PLANOS_DE_PAJARO.map((plano) => `${CAPAS_DE_LOS_PLANOS}${plano.id}`));

/**
 * Pone un plano en el mapa (`plano`, uno de PLANOS_DE_PAJARO), con la imagen de `url`: debajo de los dibujos, justo antes
 * de la capa de lejos, y a la vista si los dibujos lo están (con ellos lo esconde el padre al cambiar de mapa). Se
 * desvanece con `fundido` ({desde, hasta}; si no se dice, el del mapa del padre), y desde el zoom entero que lo sigue no
 * se pinta; con `fundido` null, no se desvanece. Si ya está, nada. Cuando el mapa lo admite (dibujarCuandoSePueda).
 */
export function ponerElPlano(mapa, plano, url, fundido = FUNDIDO_DE_LOS_PLANOS) {
    const id = `${CAPAS_DE_LOS_PLANOS}${plano.id}`;
    dibujarCuandoSePueda(mapa, () => {
        if (mapa.getLayer(id)) return;
        const deLejos = `${CAPAS_DE_LOS_DIBUJOS}lejos`;
        mapa.addSource(id, { type: 'image', url, coordinates: plano.esquinas });
        mapa.addLayer({
            id, type: 'raster', source: id, ...(fundido ? { maxzoom: Math.ceil(fundido.hasta) } : {}),
            layout: { visibility: mapa.getLayoutProperty(deLejos, 'visibility') ?? 'visible' },
            paint: {
                'raster-opacity': fundido ? ['interpolate', ['linear'], ['zoom'], fundido.desde, 1, fundido.hasta, 0] : 1,
                'raster-fade-duration': 0, 'raster-resampling': 'linear',
            },
        }, deLejos);
    }, `el plano de pájaro ${plano.id}`);
}

/** La fuente de MapLibre de los nombres de las poblaciones de los planos, y el principio del id de sus capas. */
export const FUENTE_DE_LOS_NOMBRES_DE_LOS_PLANOS = 'nombres-de-los-planos';
export const CAPAS_DE_LOS_NOMBRES_DE_LOS_PLANOS = 'nombres-de-los-planos-';

/** La fuente de los nombres de las poblaciones de los planos (NOMBRES_DE_LOS_PLANOS, js/valencia/planos-de-pajaro.js): un punto por nombre. */
export function fuenteDeLosNombresDeLosPlanos() {
    return {
        type: 'geojson',
        data: {
            type: 'FeatureCollection',
            features: NOMBRES_DE_LOS_PLANOS.map(({ nombre, punto, hasta }) => ({
                type: 'Feature', properties: { nombre, ...(hasta ? { hasta } : {}) }, geometry: { type: 'Point', coordinates: punto },
            })),
        },
    };
}

/**
 * Los nombres de las poblaciones de los planos de pájaro (NOMBRES_DE_LOS_PLANOS, js/valencia/planos-de-pajaro.js), en el mapa del
 * padre: desde donde se acaban los de las poblaciones de los tres modos (POBLACIONES_HASTA_EL_ZOOM) mientras se ven los
 * planos, y se desvanecen con ellos (FUNDIDO_DE_LOS_PLANOS); el que trae su `hasta`, hasta ese zoom. Con la letra, el
 * tamaño y el margen de los de las poblaciones, y la pintura de su modo (`pintura`). Van encima de todo
 * (conLosNombresArriba): ningún dibujo ni ningún otro nombre los tapa, y el nombre de calle que los pisaría no se escribe.
 * @param {{id: string, tamanoTexto: unknown, pintura: object, visible?: boolean}} opciones - `id`, que empieza por
 *   CAPAS_DE_LOS_NOMBRES_DE_LOS_PLANOS
 */
export function capaNombresDeLosPlanos({ id, tamanoTexto, pintura, visible = true }) {
    return {
        id, type: 'symbol', source: FUENTE_DE_LOS_NOMBRES_DE_LOS_PLANOS,
        minzoom: POBLACIONES_HASTA_EL_ZOOM, maxzoom: Math.ceil(FUNDIDO_DE_LOS_PLANOS.hasta),
        filter: ['<', ['zoom'], ['coalesce', ['get', 'hasta'], 99]],
        layout: {
            visibility: visible ? 'visible' : 'none',
            'text-field': ['get', 'nombre'], 'text-font': ['Noto Sans Regular'], 'text-size': tamanoTexto, 'text-padding': 6,
        },
        paint: { ...pintura, 'text-opacity': ['interpolate', ['linear'], ['zoom'], FUNDIDO_DE_LOS_PLANOS.desde, 1, FUNDIDO_DE_LOS_PLANOS.hasta, 0] },
    };
}

/** Quita un plano del mapa, su capa y su imagen, si está: el mapa suelta su imagen de la memoria. */
export function quitarElPlano(mapa, plano) {
    const id = `${CAPAS_DE_LOS_PLANOS}${plano.id}`;
    if (mapa.getLayer(id)) mapa.removeLayer(id);
    if (mapa.getSource(id)) mapa.removeSource(id);
}

/** Las líneas que hay en cada mapa (lineaDebajoDeLosNombres) y a quién se avisa cuando cambian las que se ven. */
const _lineasDeCadaMapa = new WeakMap();
function lineasDe(mapa) {
    let suyas = _lineasDeCadaMapa.get(mapa);
    if (!suyas) {
        suyas = { lineas: new Set(), atentos: new Set(), porAvisar: false };
        _lineasDeCadaMapa.set(mapa, suyas);
    }
    return suyas;
}

/**
 * Avisa a quien sigue las líneas de `mapa` de que las que se ven han cambiado, una vez por vuelta: las que cambian seguidas
 * (un cambio de parada quita una línea y dibuja otra) dan un solo aviso, con el mapa ya como queda.
 */
function avisarDeLasLineas(mapa) {
    const suyas = lineasDe(mapa);
    if (suyas.porAvisar || !suyas.atentos.size) return;
    suyas.porAvisar = true;
    globalThis.queueMicrotask(() => {
        suyas.porAvisar = false;
        for (const atento of suyas.atentos) {
            try { atento(); } catch (error) { logger.error('[MAPA] Lo que hace quien sigue las líneas del mapa ha fallado:', error); }
        }
    });
}

/**
 * Las líneas de la app que se ven en `mapa`: de cada una, sus puntos { lat, lng }. Las placas de los dibujos de los
 * monumentos se apartan de ellas (js/dibujos-del-mapa.js).
 * @returns {Array<Array<{lat: number, lng: number}>>}
 */
export function lineasALaVista(mapa) {
    return [...lineasDe(mapa).lineas].filter((linea) => linea.seVe()).map((linea) => linea.camino);
}

/** Llama a `atento()` cada vez que cambian las líneas que se ven en `mapa`: una nueva, una que se quita, y una que se oculta o se enseña. */
export function alCambiarLasLineas(mapa, atento) {
    lineasDe(mapa).atentos.add(atento);
}

let _lineas = 0;

/**
 * Una línea en un mapa de MapLibre, debajo de sus nombres de calle (anadirDebajoDeLosNombres): todas las que dibuja la app,
 * en sus tres mapas —en el del padre, la del tramo (dibujarTramo) y la del botón de ubicación (dibujarPolylineNavegacion,
 * js/funciones-mapa.js); la ruta del mapa completo; y las tres del mapa del vídeo (MC._linea)—. `puntos`, [lat, lng];
 * `pintura`, la de una capa 'line' de MapLibre (su `line-width`, un número, y su `line-dasharray`, en grosores de la línea);
 * `borde`, el de capasDeLinea. Su grosor y su borde, en px del móvil de referencia: se dibujan por u (la regla de tres,
 * js/escala.js), la de cada momento, como cada medida de la app. Se dibuja cuando se puede (dibujarCuandoSePueda). Con
 * `desdeZoom`, solo desde ese zoom (el `minzoom` de sus capas): más lejos, el mapa no la pinta, como la ruta de dentro de los
 * Jardines del Real en el mapa completo.
 *
 * `grosor(px)`, en px del móvil de referencia, y `opacidad(o)` la cambian, y su borde la sigue: crece con ella, y se oculta
 * y se enseña con ella. Lo que se le pide mientras espera a dibujarse sale ya al dibujarla.
 *
 * Cada línea dice por dónde pasa (`camino`, sus puntos { lat, lng }) y si se ve (`seVe()`: ni quitada ni oculta; la que
 * espera a dibujarse cuenta, porque va a salir). Con eso, lineasALaVista da las que se ven en un mapa y alCambiarLasLineas
 * avisa de cada cambio, sin que quien dibuja una línea tenga que acordarse de decírselo a nadie.
 * @returns {{camino: Array<{lat: number, lng: number}>, seVe: () => boolean, grosor: (px: number) => void, opacidad: (o: number) => void, remove: () => void}}
 */
export function lineaDebajoDeLosNombres(mapa, puntos, pintura, { borde = 0, desdeZoom = null } = {}) {
    const id = `vv-linea-${_lineas++}`;
    const { 'line-width': grosorInicial, ...resto } = pintura;
    let grosor = grosorInicial;
    // Una copia de sus rayas: cada línea, las suyas (las de la línea del botón de ubicación van en una constante congelada).
    const actual = { ...resto, ...(resto['line-dasharray'] ? { 'line-dasharray': [...resto['line-dasharray']] } : {}) };
    const linea = { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: puntos.map(([lat, lng]) => [lng, lat]) } };
    let quitada = false;
    /**
     * Sus capas con lo de ahora: la línea y su borde, con el grosor y la opacidad que lleva, por la u de este momento, y
     * desde su zoom, si lo lleva.
     */
    const capas = () => {
        const u = globalThis.escala.factor();
        const suyas = capasDeLinea(id, id, { ...actual, 'line-width': grosor * u }, { borde: borde * u });
        return desdeZoom === null ? suyas : suyas.map((capa) => ({ ...capa, minzoom: desdeZoom }));
    };
    /** Lo que ha cambiado (`propiedad`), en la línea y en su borde, si ya están dibujados. */
    const repintar = (propiedad) => {
        for (const capa of capas()) if (mapa.getLayer(capa.id)) mapa.setPaintProperty(capa.id, propiedad, capa.paint[propiedad]);
    };
    dibujarCuandoSePueda(mapa, () => {
        if (quitada) return;
        mapa.addSource(id, { type: 'geojson', data: linea });
        anadirDebajoDeLosNombres(mapa, capas());
    }, 'una línea');
    const suya = {
        camino: puntos.map(([lat, lng]) => ({ lat, lng })),
        seVe: () => !quitada && actual['line-opacity'] !== 0,
        grosor(px) {
            grosor = px;
            repintar('line-width');
        },
        opacidad(o) {
            const seVeia = suya.seVe();
            actual['line-opacity'] = o;
            // Antes de repintar: si MapLibre lanza, quien sigue las líneas ya lo sabe.
            if (suya.seVe() !== seVeia) avisarDeLasLineas(mapa);
            repintar('line-opacity');
        },
        remove() {
            quitada = true;
            lineasDe(mapa).lineas.delete(suya);
            avisarDeLasLineas(mapa);
            for (const capa of capas()) if (mapa.getLayer(capa.id)) mapa.removeLayer(capa.id);
            if (mapa.getSource(id)) mapa.removeSource(id);
        },
    };
    lineasDe(mapa).lineas.add(suya);
    avisarDeLasLineas(mapa);
    return suya;
}

/**
 * El monumento de salida de una aventura: la referencia con el número 1 del mapa. Destaca en morado y más grande que los demás
 * en las imágenes de la ruta de P7 (tools/build-mapas-de-ruta.js) y en el mapa completo (decisión del usuario), con el
 * morado de css/textos.css (--vv-color-salida).
 */
export function esElMonumentoDeSalida(referencia) {
    return String(referencia?.mapa_numero) === '1';
}
