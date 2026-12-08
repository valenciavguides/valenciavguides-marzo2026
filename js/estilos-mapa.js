/**
 * Los mapas de la app hechos con datos del Instituto Geográfico Nacional (IGN): el satélite, con las ortofotos del PNOA, y
 * el callejero, que la app dibuja con las teselas vectoriales del mapa base del IGN. Aquí están sus fuentes, la pintura del
 * satélite, las capas del callejero, sus atribuciones y las líneas que dibuja la app, una sola vez: los mapas que los pintan
 * los montan con estas piezas. El del padre es de MapLibre; el mapa completo y el del vídeo de introducción son de Leaflet,
 * con el callejero de fondo pintado por MapLibre (el complemento oficial maplibre-gl-leaflet,
 * js/vendor/leaflet-maplibre-gl.js: capaDelCallejero).
 *
 * Lo que la app dibuja en esos mapas (las líneas de la ruta, del tramo y de navegación, y el círculo de llegada) va encima
 * del mapa y debajo de sus nombres de calle, para que ninguna línea tape un nombre (decisión del usuario): en el padre, con
 * anadirDebajoDeLosNombres, sobre un estilo con los nombres arriba (conLosNombresArriba); en los de Leaflet, dentro de su
 * mapa de MapLibre (lineaDebajoDeLosNombres), porque una L.polyline va en un panel de Leaflet por encima de todo el fondo.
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

/** Una expresión de MapLibre que cambia con el zoom, lineal entre sus paradas: porZoom(zoom1, valor1, zoom2, valor2, …). */
const porZoom = (...paradas) => ['interpolate', ['linear'], ['zoom'], ...paradas];

/**
 * La pintura del satélite, más viva que la foto tal cual, cambia con el zoom (la propuesta elegida por el usuario): de lejos,
 * hasta ZOOM_SATELITE_LEJOS, la muestra D; de cerca, desde ZOOM_SATELITE_CERCA, la B; entre los dos, la mezcla de las dos,
 * que MapLibre calcula a cada zoom (PINTURA_SATELITE). Las imágenes de la ruta de P7 (tools/build-mapas-de-ruta.js), que se
 * ven enteras y pequeñas, llevan la de lejos.
 */
export const PINTURA_SATELITE_LEJOS = { 'raster-saturation': 0.65, 'raster-contrast': 0.3, 'raster-brightness-min': 0.05 };
export const PINTURA_SATELITE_CERCA = { 'raster-saturation': 0.7, 'raster-contrast': 0.2, 'raster-brightness-min': 0.08 };
export const ZOOM_SATELITE_LEJOS = 15.5;
export const ZOOM_SATELITE_CERCA = 17.5;
export const PINTURA_SATELITE = Object.fromEntries(Object.entries(PINTURA_SATELITE_LEJOS)
    .map(([clave, lejos]) => [clave, porZoom(ZOOM_SATELITE_LEJOS, lejos, ZOOM_SATELITE_CERCA, PINTURA_SATELITE_CERCA[clave])]));

/**
 * La pintura del satélite en un zoom, en números: lo que MapLibre saca de PINTURA_SATELITE en ese zoom. La usa la miniatura
 * del satélite del selector del padre, que la imita con un filtro (`_filtroComoLaPintura`, spec 255).
 */
export function pinturaSateliteEnZoom(zoom) {
    const t = Math.min(1, Math.max(0, (zoom - ZOOM_SATELITE_LEJOS) / (ZOOM_SATELITE_CERCA - ZOOM_SATELITE_LEJOS)));
    return Object.fromEntries(Object.entries(PINTURA_SATELITE_LEJOS).map(([clave, lejos]) => [clave, lejos + (PINTURA_SATELITE_CERCA[clave] - lejos) * t]));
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

// El callejero E (la muestra elegida por el usuario): los colores del callejero del IGN en imagen (contados en sus teselas),
// con los bordes de los edificios y de las calles algo más marcados, y los nombres de calle en mayúsculas, como los suyos.
const CALLEJERO = {
    fondo: '#fcfbf9', manzana: '#f5f5f5', verde: '#c9e4ad', agua: '#a9d3f0',
    edificio: '#fdecd7', edificioSingular: '#ffdac1', bordeEdificio: '#d8ae88',
    calle: '#ffffff', bordeCalle: '#9e9e9e', texto: '#262626', halo: '#ffffff',
};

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

/**
 * Las capas de un estilo con los nombres arriba: primero las que no son de texto, en su orden, y después las de texto
 * (`symbol`), en el suyo. El padre junta en un estilo los tres modos de su mapa, cada uno con sus nombres encima de su fondo;
 * así todos los nombres quedan encima de todos los fondos, y lo que dibuja la app (anadirDebajoDeLosNombres) entra entre los
 * dos grupos.
 */
export function conLosNombresArriba(capas) {
    return [...capas.filter((capa) => capa.type !== 'symbol'), ...capas.filter((capa) => capa.type === 'symbol')];
}

/**
 * Añade capas a un mapa de MapLibre, en su orden, debajo de la primera capa de texto de su estilo (los nombres de calle): lo
 * que dibuja la app queda encima del mapa y debajo de sus nombres. Sin capas de texto, encima de todo.
 */
export function anadirDebajoDeLosNombres(mapa, capas) {
    const nombres = mapa.getLayersOrder().find((id) => mapa.getLayer(id)?.type === 'symbol');
    for (const capa of capas) mapa.addLayer(capa, nombres);
}

/**
 * El borde blanco de una línea: cuánto más ancho que ella, en px de pantalla (la mitad a cada lado), y su opacidad. Los de la
 * muestra elegida por el usuario para la línea del tramo.
 */
export const BORDE_DE_LINEA = 4;
export const OPACIDAD_DEL_BORDE = 0.85;

/** La pintura del borde blanco de una línea de `ancho` px, `masAncho` px más ancho que ella. */
export function pinturaDelBorde(ancho, masAncho = BORDE_DE_LINEA) {
    return { 'line-color': '#ffffff', 'line-width': ancho + masAncho, 'line-opacity': OPACIDAD_DEL_BORDE };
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
    return [{ id: `${id}-borde`, type: 'line', source: fuente, layout, paint: pinturaDelBorde(pintura['line-width'], borde) }, linea];
}

/**
 * True si el error es el que da MapLibre al pedirle una fuente o una capa antes de que su estilo esté cargado («Style is not
 * done loading.»). Es lo único que impide crearlas: las teselas que falten por llegar no lo impiden (medido con el MapLibre
 * de verdad, spec 168). Por eso las capas se crean en el acto y solo esta respuesta las aplaza. Preguntar antes con
 * isStyleLoaded() no sirve: dice que no mientras a cualquier fuente le queda una tesela por llegar, y en AVENTURA el mapa
 * casi siempre se está moviendo (el vuelo a cada parada, la cámara que sigue al usuario) — así el círculo naranja del padre
 * no llegaba a dibujarse nunca.
 */
export function esEstiloSinCargar(error) {
    return /Style is not done loading/.test(String(error?.message || ''));
}

let _lineasDeLeaflet = 0;

/**
 * Una línea en un mapa de Leaflet con el callejero de fondo (capaDelCallejero), dibujada dentro de ese mapa de MapLibre,
 * debajo de sus nombres de calle: una L.polyline va en un panel de Leaflet por encima del fondo y los taparía. `puntos`,
 * [lat, lng] o L.LatLng; `pintura`, la de una capa 'line' de MapLibre (su `line-width` mide en px de pantalla, como el
 * `weight` de Leaflet, y su `line-dasharray`, en grosores de la línea); `borde`, el de capasDeLinea. Si el fondo no ha
 * entrado todavía en el mapa, la línea espera a que entre; si su estilo no ha cargado (esEstiloSinCargar), al 'idle' de su
 * mapa, como las capas del padre (_crearCapaDiferida, js/funciones-mapa.js).
 * @returns {{setLatLngs: (puntos: Array) => void, remove: () => void}}
 */
export function lineaDebajoDeLosNombres(mapaLeaflet, puntos, pintura, { borde = 0 } = {}) {
    const id = `vv-linea-${_lineasDeLeaflet++}`;
    const datos = (pts) => ({
        type: 'Feature', properties: {},
        geometry: { type: 'LineString', coordinates: pts.map((p) => (Array.isArray(p) ? [p[1], p[0]] : [p.lng, p.lat])) },
    });
    let actuales = puntos;
    let gl = null;
    let quitada = false;
    const dibujar = () => {
        if (quitada) return;
        try {
            gl.addSource(id, { type: 'geojson', data: datos(actuales) });
        } catch (error) {
            if (!esEstiloSinCargar(error)) throw error;
            gl.once('idle', dibujar);
            return;
        }
        anadirDebajoDeLosNombres(gl, capasDeLinea(id, id, pintura, { borde }));
    };
    const buscarElFondo = () => {
        mapaLeaflet.eachLayer((capa) => { gl ??= capa.getMaplibreMap?.() || null; });
        if (!gl) return;
        mapaLeaflet.off('layeradd', buscarElFondo);
        dibujar();
    };
    mapaLeaflet.on('layeradd', buscarElFondo);
    buscarElFondo();
    return {
        setLatLngs(nuevos) {
            actuales = nuevos;
            gl?.getSource(id)?.setData(datos(nuevos));
        },
        remove() {
            quitada = true;
            mapaLeaflet.off('layeradd', buscarElFondo);
            if (!gl) return;
            for (const capa of [id, `${id}-borde`]) if (gl.getLayer(capa)) gl.removeLayer(capa);
            if (gl.getSource(id)) gl.removeSource(id);
        },
    };
}

/**
 * El monumento de salida de una aventura: la referencia con el número 1 del mapa. Destaca en morado y más grande que los demás
 * en las imágenes de la ruta de P7 (tools/build-mapas-de-ruta.js) y en el mapa completo (decisión del usuario), con el
 * morado de css/textos.css (--vv-color-salida).
 */
export function esElMonumentoDeSalida(referencia) {
    return String(referencia?.mapa_numero) === '1';
}
