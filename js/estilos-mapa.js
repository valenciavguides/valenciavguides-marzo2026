/**
 * Los mapas de la app hechos con datos del Instituto Geográfico Nacional (IGN): el satélite, con las ortofotos del PNOA, y
 * el callejero, que la app dibuja con las teselas vectoriales del mapa base del IGN. Aquí están sus fuentes, la pintura del
 * satélite, las capas del callejero y sus atribuciones, una sola vez: los mapas que los pintan los montan con estas piezas.
 * El del padre es de MapLibre; el mapa completo y el del vídeo de introducción son de Leaflet, con el callejero de fondo
 * pintado por MapLibre (el complemento oficial maplibre-gl-leaflet, js/vendor/leaflet-maplibre-gl.js: capaDelCallejero).
 *
 * La licencia del IGN (Orden FOM/2807/2015: uso «libre y gratuito», CC BY 4.0) los deja usar también en una app de pago, con
 * la atribución a la vista junto al mapa. Un mapa que retoca la foto o dibuja los datos con un estilo propio es una «obra
 * derivada» (punto 4 de la licencia), y lo dice delante de la atribución. Las teselas vectoriales no traen los nombres de los
 * monumentos, y los números de portal no se dibujan: el callejero enseña calles, manzanas, edificios, zonas verdes y agua.
 */

import { cargarScriptConReintentos, transformRequestConReintentos } from './utils.js';

/** Las ortofotos del PNOA (máxima actualidad), en el servicio WMTS del IGN, con la rejilla de teselas de la web (z/x/y). */
export const URL_TESELAS_PNOA = 'https://www.ign.es/wmts/pnoa-ma?request=GetTile&service=WMTS&version=1.0.0&layer=OI.OrthoimageCoverage&style=default&tilematrixset=GoogleMapsCompatible&tilematrix={z}&tilerow={y}&tilecol={x}&format=image/jpeg';

/** Las teselas vectoriales del mapa base del IGN: tienen datos hasta el zoom 17, y MapLibre las amplía más allá. */
export const URL_TESELAS_IGN = 'https://vt-mapabase.idee.es/1.0.0/mapabase/{z}/{x}/{y}.pbf';

/** Las letras de los textos de los mapas (Noto Sans Regular), las de OpenFreeMap. */
export const GLIFOS = 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf';

/** El tamaño de los nombres del callejero, [zoom, px]: más pequeños que los de las calles del satélite, como los del IGN. */
export const TAMANO_TEXTO_CALLEJERO = [[15, 9], [17, 11], [19, 13]];

/**
 * El `text-size` de un texto del mapa: crece con el zoom entre sus paradas [zoom, px], multiplicadas por `escala` (la de la
 * pantalla en el padre, `_tamanoDeTextoDelMapa`; 1 en los mapas de Leaflet).
 */
export function textoPorZoom(paradas, escala = 1) {
    return ['interpolate', ['linear'], ['zoom'], ...paradas.flatMap(([zoom, px]) => [zoom, px * escala])];
}

// La atribución del IGN para un servicio (el <AccessConstraints> de sus capacidades) es «CC BY 4.0 scne.es», con «Obra
// derivada de» y el producto delante cuando se retoca: el satélite lleva su pintura y nuestros nombres de calle; el
// callejero, nuestro dibujo. La licencia pide el enlace cuando se puede. Las dos caben en una línea en un móvil de 360 px.
const SCNE = '<a href="https://www.scne.es" target="_blank" rel="noopener">scne.es</a>';
export const ATRIBUCION_SATELITE = `Obra derivada de PNOA y Mapa base IGN · CC BY 4.0 ${SCNE}`;
export const ATRIBUCION_CALLEJERO = `Obra derivada de Mapa base IGN · CC BY 4.0 ${SCNE}`;

/** La pintura del satélite: más viva que la foto tal cual (la muestra D, elegida por el usuario sobre el PNOA). */
export const PINTURA_SATELITE = { 'raster-saturation': 0.65, 'raster-contrast': 0.3, 'raster-brightness-min': 0.05 };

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

// El callejero E (la muestra elegida por el usuario): los colores del callejero del IGN en imagen (contados en sus teselas),
// con los bordes de los edificios y de las calles algo más marcados, y los nombres de calle en mayúsculas, como los suyos.
const CALLEJERO = {
    fondo: '#fcfbf9', manzana: '#f5f5f5', verde: '#c9e4ad', agua: '#a9d3f0',
    edificio: '#fdecd7', edificioSingular: '#ffdac1', bordeEdificio: '#d8ae88',
    calle: '#ffffff', bordeCalle: '#9e9e9e', texto: '#262626', halo: '#ffffff',
};
const porZoom = (...paradas) => ['interpolate', ['linear'], ['zoom'], ...paradas];

/**
 * Las capas del callejero, de abajo arriba: fondo, manzanas, zonas verdes, agua, edificios (los singulares, como la Catedral,
 * de otro color), calles con su borde, caminos y sendas, y los nombres de calle. Sus ids empiezan por `prefijo`.
 * @param {{fuente: string, prefijo?: string, tamanoTexto: unknown, visible?: boolean}} opciones `tamanoTexto` = el
 *   `text-size` de los nombres, que pone quien pinta el mapa (en el padre, `_tamanoDeTextoDelMapa`).
 */
export function capasCallejero({ fuente, prefijo = 'callejero', tamanoTexto, visible = true }) {
    const layout = { visibility: visible ? 'visible' : 'none' };
    const lineas = { ...layout, 'line-cap': 'round', 'line-join': 'round' };
    const de = (sourceLayer) => ({ source: fuente, 'source-layer': sourceLayer });
    return [
        { id: `${prefijo}-fondo`, type: 'background', layout, paint: { 'background-color': CALLEJERO.fondo } },
        { id: `${prefijo}-manzanas`, type: 'fill', ...de('manzana_pol'), layout, paint: { 'fill-color': CALLEJERO.manzana } },
        { id: `${prefijo}-verde`, type: 'fill', ...de('zona_verde_pol'), layout, paint: { 'fill-color': CALLEJERO.verde } },
        { id: `${prefijo}-agua`, type: 'fill', ...de('lamina_agua_pol'), layout, paint: { 'fill-color': CALLEJERO.agua } },
        { id: `${prefijo}-rio`, type: 'fill', ...de('hidrografia_pol'), layout, paint: { 'fill-color': CALLEJERO.agua } },
        {
            id: `${prefijo}-edificios`, type: 'fill', ...de('edificio_pol'), minzoom: 14, layout,
            paint: { 'fill-color': ['match', ['get', 'tipo'], 'generico', CALLEJERO.edificio, CALLEJERO.edificioSingular], 'fill-outline-color': CALLEJERO.bordeEdificio },
        },
        { id: `${prefijo}-edificios-borde`, type: 'line', ...de('edificio_pol'), minzoom: 14, layout, paint: { 'line-color': CALLEJERO.bordeEdificio, 'line-width': porZoom(14, 0.3, 17, 0.5, 19, 0.75) } },
        { id: `${prefijo}-calles-borde`, type: 'line', ...de('via_urbana_lin'), layout: lineas, paint: { 'line-color': CALLEJERO.bordeCalle, 'line-width': porZoom(13, 1, 15, 4, 17, 10, 19, 22) } },
        { id: `${prefijo}-calles`, type: 'line', ...de('via_urbana_lin'), layout: lineas, paint: { 'line-color': CALLEJERO.calle, 'line-width': porZoom(13, 0.5, 15, 3, 17, 8.5, 19, 20) } },
        { id: `${prefijo}-caminos`, type: 'line', ...de('camino_lin'), layout, paint: { 'line-color': CALLEJERO.calle, 'line-width': porZoom(14, 1, 17, 3) } },
        { id: `${prefijo}-sendas`, type: 'line', ...de('senda_lin'), layout, paint: { 'line-color': CALLEJERO.calle, 'line-width': porZoom(14, 1, 17, 3) } },
        {
            id: `${prefijo}-nombres`, type: 'symbol', ...de('via_urbana_lin'), minzoom: 15,
            layout: {
                ...layout, 'symbol-placement': 'line', 'symbol-spacing': 500, 'text-field': ['upcase', ['get', 'nombre']],
                'text-font': ['Noto Sans Regular'], 'text-rotation-alignment': 'map', 'text-size': tamanoTexto, 'text-letter-spacing': 0.04,
            },
            paint: { 'text-color': CALLEJERO.texto, 'text-halo-color': CALLEJERO.halo, 'text-halo-width': 1.2 },
        },
    ];
}

/**
 * Las librerías de los mapas de Leaflet: Leaflet, MapLibre (con su worker) y el complemento que pinta un mapa de MapLibre
 * como una capa de Leaflet, las tres de js/vendor/, en ese orden (el complemento las necesita a las dos al cargarse), cada
 * una con cargarScriptConReintentos. Quien las pide lo hace como lo que pide el usuario (conseguir, js/mensajeria.js).
 * @returns {Promise<object>} Leaflet (`L`), con `L.maplibreGL`
 */
export async function cargarLeafletConMapLibre() {
    await cargarScriptConReintentos('js/vendor/leaflet.js', { global: 'L' });
    const maplibregl = await cargarScriptConReintentos('js/vendor/maplibre-gl-csp.js', { global: 'maplibregl' });
    maplibregl.setWorkerUrl('js/vendor/maplibre-gl-csp-worker.js');
    await cargarScriptConReintentos('js/vendor/leaflet-maplibre-gl.js', { global: 'MaplibreGLLeaflet' });
    return globalThis.L;
}

/**
 * El callejero como capa de fondo de un mapa de Leaflet (el mapa completo y el del vídeo de introducción): un mapa de
 * MapLibre con las capas del callejero, sus teselas con reintentos y su atribución, que Leaflet enseña en su control. Con
 * las librerías ya cargadas (cargarLeafletConMapLibre).
 */
export function capaDelCallejero() {
    return globalThis.L.maplibreGL({
        style: {
            version: 8, glyphs: GLIFOS, sources: { ign: fuenteIGN(ATRIBUCION_CALLEJERO) },
            layers: capasCallejero({ fuente: 'ign', tamanoTexto: textoPorZoom(TAMANO_TEXTO_CALLEJERO) }),
        },
        transformRequest: transformRequestConReintentos(globalThis.maplibregl),
    });
}

/**
 * Los nombres de calle sobre el satélite, de las teselas vectoriales del IGN, tal como vienen (la opción B elegida por el
 * usuario), siguiendo el ángulo de la calle.
 * @param {{fuente: string, id?: string, tamanoTexto: unknown, visible?: boolean}} opciones
 */
export function capaNombresSatelite({ fuente, id = 'satelite-nombres', tamanoTexto, visible = true }) {
    return {
        id, type: 'symbol', source: fuente, 'source-layer': 'via_urbana_lin', minzoom: 15,
        layout: {
            visibility: visible ? 'visible' : 'none', 'symbol-placement': 'line', 'symbol-spacing': 600, 'text-field': ['get', 'nombre'],
            'text-font': ['Noto Sans Regular'], 'text-rotation-alignment': 'map', 'text-size': tamanoTexto,
        },
        paint: PINTURA_NOMBRES_DE_CALLE,
    };
}
