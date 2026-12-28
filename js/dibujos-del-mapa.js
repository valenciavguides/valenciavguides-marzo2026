/**
 * dibujos-del-mapa.js — los dibujos de los monumentos (js/valencia/monumentos.js) sobre un mapa de MapLibre: el del padre, en el
 * callejero y en el nocturno, con todos y con el nombre de cada uno en su placa; y el mapa completo, con los de su ruta y sin
 * placa. Un solo constructor para los dos, `dibujosEnElMapa`; las capas las lleva cada estilo desde que nace, con las piezas
 * de js/estilos-mapa.js (capasDeLosDibujos), y aquí está lo que decide qué se ve y dónde:
 *
 *   - EL TAMAÑO. Cada dibujo tiene su talla (`talla`, de la XS a la XL, en js/valencia/monumentos.js), la que le toca por lo que
 *     enseña —una puerta, pequeña; una catedral o una plaza, grande—, no por lo que mide el monumento (decisión del
 *     usuario). Cada talla es un cuadrado, el mismo para todos sus dibujos, que de lejos crece como el mapa y de cerca
 *     menos, para dejar ver las calles; el dibujo cabe dentro: una torre llena su alto, y un puente, su ancho
 *     (tamanoDelDibujoPorZoom, anchoDelDibujo).
 *   - DESDE DÓNDE SE VE CADA UNO. Ninguno pisa a otro: los más conocidos y los de la ruta van primero, y cada uno de los
 *     demás sale a la distancia desde la que ya no pisa a ninguno de los que se ven (repartirDeLejos); al acercarse, salen
 *     más. En el mapa completo, lo mismo con los de su ruta: primero los de sus números y después los de sus paradas.
 *   - QUÉ COPIA SE PIDE. Cada dibujo tiene tres copias (tools/build-monumentos.js): la de lejos, la de media distancia y la
 *     de cerca, la misma imagen cada vez con más píxeles. El mapa pide la que basta para lo que el dibujo mide en la pantalla
 *     a esa distancia, cuando la necesita, y suelta las de los dibujos que quedan lejos de la vista: de lejos, con cien
 *     dibujos en la pantalla, ni se descargan ni se guardan en la memoria las copias grandes.
 *   - LA PLACA. El nombre va escrito en un letrero de mármol, debajo del dibujo y lo más abajo posible, para taparlo lo
 *     menos que se pueda (decisión del usuario), tan ancho como haga falta para leerlo al andar; sale desde la distancia a
 *     la que su letra se lee (zoomDeLaPlaca) y a la que el dibujo con su placa no pisa a ninguno de los que se ven
 *     (placasSinPisar). El dibujo con su placa es una sola imagen, que se pinta en un lienzo la primera vez que hace falta
 *     (dibujoConPlaca).
 *   - LOS PLANOS DE PÁJARO (js/valencia/planos-de-pajaro.js): de lejos, cada zona con muchos monumentos se ve entera, dibujada
 *     desde arriba, y al acercarse se desvanece. En el mapa del padre (FUNDIDO_DE_LOS_PLANOS, js/estilos-mapa.js), los
 *     dibujos que tapa (js/valencia/planos-medidas.js) no salen hasta que se ha ido; el mapa pide cada plano al acercarse a su zona
 *     y lo suelta al alejarse (mirarLosPlanos), y tras un gesto del usuario no deja el zoom a medio fundido de uno que se
 *     ve. En el mapa completo (APARECEN_LOS_DIBUJOS_DEL_MAPA_COMPLETO), los de la zona de su ruta, desde que se abre: de
 *     lejos no sale ningún dibujo suelto, que aparecen mientras los planos se van, y tras un gesto del usuario el zoom no
 *     se queda a medio camino. El plano de una zona en la que la ruta no entra —de dentro solo lleva su dibujo entero, el
 *     que solo sale en las rutas— se ve a todas las distancias, en lugar de ese dibujo.
 *   - LAS LÍNEAS DE LA APP NO PISAN NINGUNA PLACA. Las líneas van por encima de los dibujos; si una pasa por la placa de
 *     uno, ese dibujo se aparta con su placa lo justo para que no la toque, a ninguna distancia a la que la placa se ve
 *     (apartarDeLaLinea). Qué líneas se ven lo dice el propio mapa (lineasALaVista, js/estilos-mapa.js), y avisa cuando
 *     cambian. Los dibujos van siempre derechos en la pantalla, así que con el mapa girado se mira otra vez.
 *
 * Los datos —la tabla de los dibujos, las medidas de sus copias y los que tapa cada plano de pájaro— se piden aquí, con
 * plazo y reintentos, la primera vez que
 * un mapa los necesita (tablaDeLosDibujos). Todas las medidas en píxeles son las del móvil de referencia, por u (la regla
 * de tres, js/escala.js).
 */

import { CONFIG } from './config.js';
import { APARECEN_LOS_DIBUJOS_DEL_MAPA_COMPLETO, CAPAS_DE_LOS_DIBUJOS, CAPAS_DE_LOS_PLANOS, FUENTE_DE_LOS_DIBUJOS, FUNDIDO_DE_LOS_PLANOS, ZOOMS_DE_LA_PLACA, alCambiarLasLineas, lineasALaVista, ponerElPlano, ponerLosDibujos, quitarElPlano } from './estilos-mapa.js';
import { PLANOS_DE_PAJARO } from './valencia/planos-de-pajaro.js';
import { importarConReintentos, pedirTesela } from './utils.js';
import logger from './logger.js';

/** La carpeta de las copias ligeras de los dibujos y del letrero (tools/build-monumentos.js), vista desde este módulo. */
const CARPETA = '../imagenes/monumentos/valencia/';
/** Las tres copias de cada dibujo, de la de menos píxeles a la de más: el nombre de cada una es el de su carpeta. */
const COPIAS = ['lejos', 'medio', 'cerca'];
/** Hasta qué ancho en la pantalla basta la copia de lejos de un dibujo, y hasta cuál la de media distancia. */
const BASTA_LA_DE_LEJOS = 64;
const BASTA_LA_DE_MEDIO = 128;
/** La carpeta de las copias ligeras de los planos de pájaro (tools/build-planos.js), vista desde este módulo. */
const CARPETA_DE_LOS_PLANOS = '../imagenes/planos/valencia/';
/** La dirección de la copia ligera de un plano de pájaro. */
const urlDelPlano = (plano) => new URL(`${CARPETA_DE_LOS_PLANOS}${plano.id}.png`, import.meta.url).href;
/** ¿Está el punto dentro del plano, entre sus cuatro esquinas en el mapa ([lng, lat]), girado o no? */
function dentroDelPlano(plano, { lat, lng }) {
    let dentro = false;
    const esquinas = plano.esquinas;
    for (let i = 0, j = esquinas.length - 1; i < esquinas.length; j = i++) {
        const [xi, yi] = esquinas[i];
        const [xj, yj] = esquinas[j];
        if ((yi > lat) !== (yj > lat) && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) dentro = !dentro;
    }
    return dentro;
}

/**
 * El cuadrado de la talla M (las demás, en veces el suyo: TALLAS, js/valencia/monumentos.js), en px del móvil de referencia: de lado
 * LADO_DE_LEJOS hasta el zoom CRECE_DESDE; después, el doble con cada nivel, como el mapa, hasta llegar a lo que mide de
 * cerca: LADO_AL_ANDAR al andar (ZOOM_AL_ANDAR), y CRECE_DE_CERCA veces más con cada nivel, menos que el mapa.
 */
const LADO_DE_LEJOS = 30;
const CRECE_DESDE = 15;
const LADO_AL_ANDAR = 130;
const CRECE_DE_CERCA = 1.44;
/**
 * Lo que mide un dibujo en la pantalla: de ancho, como poco, ANCHO_MINIMO; y su lado mayor, como mucho, esta parte del ancho del
 * móvil de referencia: una torre de una talla no sale más alta que el ancho que tiene de tope un dibujo de una talla mayor.
 */
const ANCHO_MINIMO = 12;
const ANCHO_MAXIMO = 0.5;
/** El zoom de andar (el de cada parada y cada tramo): a esa distancia se decide cuánto mide la placa junto a su dibujo. */
const ZOOM_AL_ANDAR = CONFIG.MAPA.ZOOM_ACERCADO;
/** La letra del nombre: lo que mide al andar y lo mínimo con que se lee (desde esa distancia sale la placa). */
const LETRA_AL_ANDAR = 14;
const LETRA_MINIMA = 12;
/** La parte de la placa que monta sobre el borde de abajo del dibujo; el resto cuelga por debajo. */
const PLACA_SOBRE_EL_DIBUJO = 0.1;
/** La placa, junto a su dibujo: como poco, esta parte de su ancho; como mucho, esta parte del ancho del móvil de referencia. */
const PLACA_MINIMA = 0.36;
const PLACA_MAXIMA = 0.9;
/** El mármol del letrero, donde va escrito el nombre: su caja dentro de la imagen de la placa, en partes de su ancho y de su alto. */
const MARMOL = { x: 102 / 1391, y: 100 / 575, w: 1189 / 1391, h: 375 / 575 };
/**
 * El nombre, en el mármol: la letra —la de los títulos de la app (css/textos.css), con `px` píxeles de la imagen de la
 * placa, no de la pantalla: el mapa la lleva a la pantalla con el tamaño de su dibujo— y los píxeles con los que se mide
 * un nombre; su color, lo que ocupa a lo ancho y a lo alto, y el salto de renglón.
 */
const letraDeLaPlaca = (px) => `600 ${px}px "VV Lexend"`;
const LETRA_DE_MEDIR = 100;
const COLOR_DEL_NOMBRE = '#3a2410';
const NOMBRE_A_LO_ANCHO = 0.93;
const NOMBRE_A_LO_ALTO = 0.88;
const RENGLON = 1.06;
/** Un nombre de un solo renglón no pasa de la mitad del alto del mármol. */
const LETRA_MAXIMA = 0.5;
/** Una imagen de dibujo con placa no pasa de este ancho, en sus píxeles. */
const ANCHO_DE_IMAGEN_MAXIMO = 900;
/** Los que salen primero de lejos, por este orden: los que cualquiera busca en el mapa. */
const LOS_MAS_CONOCIDOS = ['torres-serranos', 'miguelete', 'ayuntamiento', 'mercado-central', 'lonja', 'plaza-virgen', 'hemisferic', 'opera-reina-sofia', 'oceanografic',
    'torres-quart', 'plaza-toros', 'estacion-norte', 'mercado-colon-1', 'museo-bellas-artes'];
/** Al mirar si dos dibujos se pisan de lejos cuenta esta parte de cada uno, desde su centro: sus esquinas, casi vacías, pueden montarse. */
const PARTE_QUE_CUENTA = 0.42;
/** De la placa, al mirar si pisa: a lo ancho, esta parte a cada lado de su centro (casi todo su mármol); a lo alto, esta parte de lo que cuelga. */
const PLACA_QUE_CUENTA = { ancho: 0.43, cuelga: 0.85 };

/** Metros por grado, de latitud y —en el ecuador— de longitud. */
const METROS_POR_GRADO = 110996;
const METROS_POR_GRADO_EN_EL_ECUADOR = 111320;
/** La latitud de València: con ella se pasa de metros a píxeles del mapa en toda la zona (de Sagunto a la Albufera cambia un 0,3 %). */
const LATITUD = 39.47;
/** Los metros que mide un píxel del mapa en el zoom 0, a la latitud de València (teselas de 512 px). */
const METROS_POR_PIXEL_EN_EL_ZOOM_0 = 78271.517 * Math.cos(LATITUD * Math.PI / 180);

/** Los píxeles de pantalla que mide un metro del mapa en el zoom `zoom`. */
export const pixelesPorMetro = (zoom) => 2 ** zoom / METROS_POR_PIXEL_EN_EL_ZOOM_0;

/** El lado del cuadrado de la talla M en el zoom `zoom`, en px del móvil de referencia. */
/**
 * Lo que crecen los dibujos sobre esa medida, por zoom (decisión del usuario, boceto 1): un 35 % hasta el zoom 16, un 20 % en
 * el 17 y en el 18, y un 35 % en el 19; entre dos de estos zooms, seguido. Crece también su tope (ANCHO_MAXIMO).
 */
const CRECEN_POR_ZOOM = [[16, 1.35], [17, 1.2], [18, 1.2], [19, 1.35]];
function cuantoCrecen(zoom) {
    if (zoom <= CRECEN_POR_ZOOM[0][0]) return CRECEN_POR_ZOOM[0][1];
    for (let i = 1; i < CRECEN_POR_ZOOM.length; i++) {
        const [hasta, alli] = CRECEN_POR_ZOOM[i];
        const [desde, aqui] = CRECEN_POR_ZOOM[i - 1];
        if (zoom <= hasta) return aqui + (alli - aqui) * (zoom - desde) / (hasta - desde);
    }
    return CRECEN_POR_ZOOM.at(-1)[1];
}
const ladoDeLaM = (zoom) => cuantoCrecen(zoom) * Math.max(LADO_DE_LEJOS, Math.min(LADO_DE_LEJOS * 2 ** (zoom - CRECE_DESDE), LADO_AL_ANDAR * CRECE_DE_CERCA ** (zoom - ZOOM_AL_ANDAR)));

/**
 * Lo que mide de ancho en la pantalla, en px, un dibujo (con su `ancho` y su `alto`) en el zoom `zoom`, con la regla de tres
 * `u`: el lado del cuadrado de la M por sus `lados` (dibujosQueSeVen), y su lado mayor, como mucho, ANCHO_MAXIMO.
 */
export function anchoDelDibujo(dibujo, zoom, u) {
    return Math.min(ANCHO_MAXIMO * cuantoCrecen(zoom) * globalThis.escala.ANCHO * u * dibujo.ancho / Math.max(dibujo.ancho, dibujo.alto), Math.max(ANCHO_MINIMO * u, ladoDeLaM(zoom) * u * dibujo.lados));
}

/**
 * El `icon-size` de las capas de los dibujos: el ancho de cada dibujo en la pantalla (anchoDelDibujo) entre el de su imagen
 * (`ancho`, el de su copia de cerca: las otras dos entran en el mapa con esa misma medida), a cada zoom, con una parada cada
 * medio nivel: entre dos paradas MapLibre sigue la curva de lo que crecen de cerca (CRECE_DE_CERCA), y el mínimo y el
 * máximo cortan en la parada que les toca (el máximo, por su lado mayor: `aLoAlto`, su alto entre su ancho, si es más alto).
 * Cada punto trae sus `lados`.
 */
export function tamanoDelDibujoPorZoom(u) {
    const minimo = ANCHO_MINIMO * u;
    const maximo = ANCHO_MAXIMO * globalThis.escala.ANCHO * u;
    const expresion = ['interpolate', ['exponential', CRECE_DE_CERCA], ['zoom']];
    for (let zoom = CONFIG.MAPA.ZOOM_MIN; zoom <= CONFIG.MAPA.ZOOM_MAX; zoom += 0.5) {
        expresion.push(zoom, ['/', ['max', minimo, ['min', ['/', maximo * cuantoCrecen(zoom), ['get', 'aLoAlto']], ['*', ladoDeLaM(zoom) * u, ['get', 'lados']]]], ['get', 'ancho']]);
    }
    return expresion;
}

/**
 * El primer nivel de zoom desde el que un dibujo puede medir en la pantalla más de `ancho` px: las capas eligen la copia de
 * cada dibujo por niveles enteros (el de sus teselas), y dentro del nivel z el dibujo crece hasta lo que mide en el z + 1.
 */
function zoomDesdeElQuePasaDe(dibujo, ancho, u) {
    for (let zoom = CONFIG.MAPA.ZOOM_MIN; zoom <= CONFIG.MAPA.ZOOM_MAX; zoom++) {
        if (anchoDelDibujo(dibujo, zoom + 1, u) > ancho * u) return zoom;
    }
    return CONFIG.MAPA.ZOOM_MAX + 1;
}

/**
 * Desde qué zoom pide el mapa la copia de media distancia de un dibujo (`medioDesde`) y desde cuál la de cerca
 * (`cercaDesde`): cada una, desde que la anterior ya no basta. La placa se pinta con la copia de cerca: con `placaDesde`
 * (el zoom desde el que sale), la de cerca entra como tarde en ese nivel.
 * @returns {{medioDesde: number, cercaDesde: number}}
 */
export function zoomsDeLasCopias(dibujo, u, placaDesde) {
    const cerca = zoomDesdeElQuePasaDe(dibujo, BASTA_LA_DE_MEDIO, u);
    const cercaDesde = placaDesde === undefined ? cerca : Math.min(cerca, Math.floor(placaDesde));
    return { medioDesde: Math.min(zoomDesdeElQuePasaDe(dibujo, BASTA_LA_DE_LEJOS, u), cercaDesde), cercaDesde };
}

let _tabla = null;
/**
 * Los datos de los dibujos: la tabla (js/valencia/monumentos.js), las medidas de las copias de cerca y del letrero
 * (js/valencia/monumentos-medidas.js) y los dibujos que tapa cada plano de pájaro (js/valencia/planos-medidas.js), con plazo y reintentos
 * (importarConReintentos), en segundo plano: los dibujos adornan el
 * mapa, y si no llegan no sale el aviso de lo que falta. Una vez por documento; si no llegan, la próxima vez se vuelven a
 * pedir.
 * @returns {Promise<{monumentos: Array<object>, tallas: Record<string, number>, medidas: Record<string, number[]>, placa: number[], tapados: Record<string, string[]>}>}
 */
export function tablaDeLosDibujos() {
    _tabla ??= Promise.all([
        importarConReintentos(new URL('./valencia/monumentos.js', import.meta.url), { deFondo: true }),
        importarConReintentos(new URL('./valencia/monumentos-medidas.js', import.meta.url), { deFondo: true }),
        importarConReintentos(new URL('./valencia/planos-medidas.js', import.meta.url), { deFondo: true }),
    ]).then(([{ MONUMENTOS, TALLAS }, { MEDIDAS_DE_LOS_DIBUJOS, MEDIDAS_DE_LA_PLACA }, { TAPADOS_POR_LOS_PLANOS }]) => ({
        monumentos: MONUMENTOS, tallas: TALLAS, medidas: MEDIDAS_DE_LOS_DIBUJOS, placa: MEDIDAS_DE_LA_PLACA, tapados: TAPADOS_POR_LOS_PLANOS,
    }), (error) => {
        _tabla = null;
        throw error;
    });
    return _tabla;
}

/**
 * Los dibujos que se ven, con las medidas de su imagen (`ancho` y `alto`, las de su copia de cerca) y su ancho en lados del
 * cuadrado de la M (`lados`: el de su talla, y uno más alto que ancho, lo que cabe en su cuadrado): los de la tabla que
 * tienen sus copias y su talla, cada uno en su sitio.
 * @param {{monumentos: Array<object>, tallas: Record<string, number>, medidas: Record<string, number[]>}} tabla - tablaDeLosDibujos
 * @returns {Array<object>} Cada dibujo de js/valencia/monumentos.js con `ancho`, `alto` y `lados`
 */
export function dibujosQueSeVen({ monumentos, tallas, medidas }) {
    const vistos = [];
    for (const dibujo of monumentos) {
        const suyas = medidas[dibujo.id];
        if (!suyas) {
            logger.warn(`[DIBUJOS] ${dibujo.id}: sin las medidas de su copia (tools/build-monumentos.js); no se dibuja`);
            continue;
        }
        if (!(tallas[dibujo.talla] > 0)) {
            logger.warn(`[DIBUJOS] ${dibujo.id}: sin talla (la suya es «${dibujo.talla}», js/valencia/monumentos.js); no se dibuja`);
            continue;
        }
        const [ancho, alto] = suyas;
        vistos.push({ ...dibujo, ancho, alto, lados: tallas[dibujo.talla] / Math.max(1, alto / ancho) });
    }
    return vistos;
}

/**
 * Los dibujos de una ruta: los que nombra ella (js/valencia/coordenadas-aventuras.js), cada uno con la entrada que lo nombra.
 * Primero los de sus números (`dibujo` de una referencia: el número va en el sitio de su dibujo, que en el mapa completo
 * sale de pie sobre su píldora), y después los que van sin número (`dibujos` de una parada o un tramo), cada uno en el
 * suyo. Un dibujo sin sus copias no sale (dibujosQueSeVen lo dice), y uno que no está en la tabla tampoco: npm run
 * verificar-datos los para antes.
 * @param {object} tabla - tablaDeLosDibujos
 * @param {Array<object>} entradas - Las del mapa de la aventura (`tipo`, y `dibujo` o `dibujos`)
 * @returns {Array<{dibujo: object, entrada: object}>}
 */
export function dibujosDeLaRuta(tabla, entradas) {
    const porId = new Map(dibujosQueSeVen(tabla).map((dibujo) => [dibujo.id, dibujo]));
    const lista = (entradas ?? []).filter(Boolean);
    const nombrados = [
        ...lista.filter((entrada) => entrada.tipo === 'referencia').map((entrada) => [entrada.dibujo, entrada]),
        ...lista.filter((entrada) => entrada.tipo !== 'referencia').flatMap((entrada) => (entrada.dibujos ?? []).map((id) => [id, entrada])),
    ];
    const enLaRuta = new Map();
    for (const [id, entrada] of nombrados) if (porId.has(id) && !enLaRuta.has(id)) enLaRuta.set(id, { dibujo: porId.get(id), entrada });
    return [...enLaRuta.values()];
}

/** La latitud en la proyección del mapa (Mercator), en grados: con ella dos puntos distan en la pantalla lo que en el mapa. */
const latitudEnElMapa = (lat) => Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) * 180 / Math.PI;

/**
 * La caja que cuenta de un dibujo en la pantalla, en el zoom `zoom`, en px del mapa entero: [izquierda, arriba, derecha,
 * abajo]. Un dibujo de pie (`dePie`) va encima de su punto; si no, centrado en él. Con
 * `conSuPlaca`, la caja abarca también la placa que le cuelga debajo.
 */
export function cajaDeLejos(dibujo, zoom, u, conSuPlaca = false) {
    const pxPorGrado = 512 * 2 ** zoom / 360;
    const ancho = anchoDelDibujo(dibujo, zoom, u);
    const alto = ancho * dibujo.alto / dibujo.ancho;
    const donde = dibujo.coordenadas;
    const x = donde.lng * pxPorGrado;
    const y = -latitudEnElMapa(donde.lat) * pxPorGrado - (dibujo.dePie ? alto / 2 : 0);
    const caja = [x - ancho * PARTE_QUE_CUENTA, y - alto * PARTE_QUE_CUENTA, x + ancho * PARTE_QUE_CUENTA, y + alto * PARTE_QUE_CUENTA];
    if (conSuPlaca && dibujo.medidas) {
        const anchoPlaca = ancho * dibujo.medidas.parte;
        const altoPlaca = anchoPlaca * dibujo.medidas.proporcion;
        caja[0] = Math.min(caja[0], x - anchoPlaca * PLACA_QUE_CUENTA.ancho);
        caja[2] = Math.max(caja[2], x + anchoPlaca * PLACA_QUE_CUENTA.ancho);
        caja[3] = Math.max(caja[3], y + alto / 2 + altoPlaca * (1 - PLACA_SOBRE_EL_DIBUJO) * PLACA_QUE_CUENTA.cuelga);
    }
    return caja;
}

const sePisan = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

/**
 * El orden en que entran los dibujos: los más conocidos (LOS_MAS_CONOCIDOS, por el suyo), los de la ruta (`deLaRuta`, sus
 * ids) y los demás, y dentro de cada grupo, los mayores primero (`metros`).
 */
function enSuOrden(dibujos, deLaRuta) {
    const puesto = (dibujo) => {
        const conocido = LOS_MAS_CONOCIDOS.indexOf(dibujo.id);
        if (conocido >= 0) return conocido;
        return deLaRuta.has(dibujo.id) ? LOS_MAS_CONOCIDOS.length : LOS_MAS_CONOCIDOS.length + 1;
    };
    return [...dibujos].sort((a, b) => puesto(a) - puesto(b) || b.metros - a.metros);
}

/**
 * El zoom desde el que, en el mapa del padre, un dibujo que abarca a otros deja su sitio a sus partes
 * (elConjuntoYSusPartes).
 */
export const LAS_PARTES_DESDE = 19;

/**
 * En el mapa del padre, un dibujo que abarca a otros (`partes`, js/valencia/monumentos.js) se ve de lejos y, desde LAS_PARTES_DESDE,
 * sus partes en su lugar (decisión del usuario: «a 18 debería verse la de la plaza y a 19 desaparecer la de la plaza»):
 * él, hasta ese zoom (`hastaZoom`), y cada parte, no antes (`noAntesDe`). Así sus partes no le disputan el sitio antes
 * de salir, y él no se lo disputa a nadie desde que se va (repartirDeLejos, placasSinPisar).
 * @param {Array<object>} dibujos - Los que se ven (dibujosQueSeVen)
 */
export function elConjuntoYSusPartes(dibujos) {
    const deCadaId = new Map(dibujos.map((dibujo) => [dibujo.id, dibujo]));
    for (const conjunto of dibujos) {
        if (!conjunto.partes) continue;
        conjunto.hastaZoom = LAS_PARTES_DESDE;
        for (const id of conjunto.partes) {
            const parte = deCadaId.get(id);
            if (parte) parte.noAntesDe = Math.max(parte.noAntesDe ?? LAS_PARTES_DESDE, LAS_PARTES_DESDE);
        }
    }
}

/**
 * Desde qué zoom se ve cada dibujo: a cada nivel, de lejos a cerca, entran por su orden (enSuOrden) los que no pisan a
 * ninguno de los que ya están, mirado al zoom desde el que se ven los dos; el que no cabe ni de cerca sale en el último
 * zoom del mapa. Uno que ya ha entrado no sale al acercarse —el mapa crece tanto o más que los dibujos—, salvo el que deja
 * su sitio a sus partes (`hastaZoom`, elConjuntoYSusPartes), que desde ese zoom ni entra ni estorba a nadie. Uno con
 * `noAntesDe` (el que tapa un plano de pájaro, o una de esas partes) no entra antes de ese zoom. Con
 * `antesLosDeLaRuta` (el mapa completo), entran primero los de la ruta, a todos los zooms, y después los demás.
 * @param {Array<object>} dibujos - Con `lados`, `ancho`, `alto` y su punto (dibujosQueSeVen)
 * @param {number} u - La regla de tres
 * @param {Set<string>} [deLaRuta]
 * @param {boolean} [antesLosDeLaRuta]
 * @returns {Map<string, number>} id → zoom
 */
export function repartirDeLejos(dibujos, u, deLaRuta = new Set(), antesLosDeLaRuta = false) {
    const enOrden = enSuOrden(dibujos, deLaRuta);
    const grupos = antesLosDeLaRuta
        ? [enOrden.filter((dibujo) => deLaRuta.has(dibujo.id)), enOrden.filter((dibujo) => !deLaRuta.has(dibujo.id))]
        : [enOrden];
    const cajas = new Map();
    const cajaA = (dibujo, zoom) => {
        const clave = `${dibujo.id}|${zoom}`;
        if (!cajas.has(clave)) cajas.set(clave, cajaDeLejos(dibujo, zoom, u));
        return cajas.get(clave);
    };
    const desde = new Map();
    const puestos = [];
    for (const grupo of grupos) {
        for (let zoom = CONFIG.MAPA.ZOOM_MIN; zoom < CONFIG.MAPA.ZOOM_MAX; zoom++) {
            for (const dibujo of grupo) {
                if (desde.has(dibujo.id) || zoom < (dibujo.noAntesDe ?? zoom) || zoom >= (dibujo.hastaZoom ?? Infinity)) continue;
                const pisa = puestos.some((otro) => {
                    const momento = Math.max(zoom, desde.get(otro.id));
                    if (momento >= (otro.hastaZoom ?? Infinity)) return false;
                    return sePisan(cajaA(dibujo, momento), cajaA(otro, momento));
                });
                if (pisa) continue;
                desde.set(dibujo.id, zoom);
                puestos.push(dibujo);
            }
        }
    }
    for (const dibujo of dibujos) if (!desde.has(dibujo.id)) desde.set(dibujo.id, CONFIG.MAPA.ZOOM_MAX);
    return desde;
}

/**
 * Desde qué zoom sale la placa de cada dibujo (`placaDesde`): el primero de ZOOMS_DE_LA_PLACA en que su letra ya se lee
 * (zoomDeLaPlaca), el dibujo ya se ve y, con su placa, no pisa a ninguno de los que se ven, con la suya si ya ha salido;
 * si no cabe en ninguno, el último. Se mira en los momentos en que algo cambia —cuando sale la placa, cuando sale el otro
 * y cuando sale la placa del otro—: después todo crece menos que las distancias. Eligen por su orden (enSuOrden).
 */
export function placasSinPisar(dibujos, u, deLaRuta) {
    const decididos = new Set();
    for (const dibujo of enSuOrden(dibujos, deLaRuta)) {
        if (dibujo.placaDesde === undefined) continue;
        const candidatos = ZOOMS_DE_LA_PLACA.filter((zoom) => zoom >= dibujo.placaDesde && zoom >= dibujo.desdeZoom && zoom < (dibujo.hastaZoom ?? Infinity));
        let elegido = ZOOMS_DE_LA_PLACA.at(-1);
        for (const zoom of candidatos) {
            const pisa = dibujos.some((otro) => {
                if (otro === dibujo) return false;
                const momentos = [zoom];
                if (otro.desdeZoom > zoom) momentos.push(otro.desdeZoom);
                if (decididos.has(otro) && otro.placaDesde > zoom) momentos.push(otro.placaDesde);
                return momentos.some((momento) => {
                    if (otro.desdeZoom > momento || momento >= (otro.hastaZoom ?? Infinity) || momento >= (dibujo.hastaZoom ?? Infinity)) return false;
                    const conLaSuya = decididos.has(otro) && otro.placaDesde <= momento;
                    return sePisan(cajaDeLejos(dibujo, momento, u, true), cajaDeLejos(otro, momento, u, conLaSuya));
                });
            });
            if (!pisa) {
                elegido = zoom;
                break;
            }
        }
        dibujo.placaDesde = elegido;
        decididos.add(dibujo);
    }
}

/**
 * Los renglones del nombre en el mármol y su letra: en uno o en dos renglones, partido por el espacio que deja la letra más
 * grande que cabe —a lo ancho y a lo alto del mármol—; con `renglones`, esos. La letra, en partes del ancho de la placa.
 * `medir(texto)` da el ancho de `texto` con una letra de LETRA_DE_MEDIR píxeles; `proporcion`, el alto de la imagen de
 * la placa entre su ancho.
 * @returns {{renglones: string[], letra: number}}
 */
export function renglonesDelNombre(nombre, renglones, medir, proporcion) {
    const palabras = nombre.split(' ');
    const repartos = renglones ? [renglones] : palabras.map((_palabra, i) => (i ? [palabras.slice(0, i).join(' '), palabras.slice(i).join(' ')] : [nombre]));
    let mejor = null;
    for (const reparto of repartos) {
        const ancho = Math.max(...reparto.map((renglon) => medir(renglon)));
        const letra = Math.min(MARMOL.w * NOMBRE_A_LO_ANCHO / ancho * LETRA_DE_MEDIR, MARMOL.h * proporcion * NOMBRE_A_LO_ALTO / (reparto.length * RENGLON), MARMOL.h * proporcion * LETRA_MAXIMA);
        if (!mejor || letra > mejor.letra) mejor = { renglones: reparto, letra };
    }
    return mejor;
}

/**
 * Las medidas de un dibujo con su placa: cuánto mide la placa junto al dibujo (`parte`, de su ancho) para que el nombre se
 * lea al andar con su letra, y las de la imagen que los junta, en los píxeles de la imagen del dibujo: la placa (`anchoPlaca`
 * × `altoPlaca`), lo que cuelga por debajo del dibujo (`cuelga`), la imagen entera (`ancho` × `alto`) y su `escala` (una
 * imagen no pasa de ANCHO_DE_IMAGEN_MAXIMO). El dibujo queda en el centro de la imagen: arriba lleva de vacío lo mismo que
 * cuelga abajo, y así no se mueve al salir su placa.
 * @param {object} dibujo - Con `lados`, `ancho` y `alto` (dibujosQueSeVen)
 * @param {{renglones: string[], letra: number}} nombre - renglonesDelNombre
 * @param {number} u - La regla de tres
 * @param {number} proporcion - El alto de la imagen de la placa entre su ancho
 */
export function medidasConPlaca(dibujo, nombre, u, proporcion) {
    const dibujoAlAndar = anchoDelDibujo(dibujo, ZOOM_AL_ANDAR, u);
    const placaAlAndar = Math.min(PLACA_MAXIMA * globalThis.escala.ANCHO * u, Math.max(LETRA_AL_ANDAR * u / nombre.letra, dibujoAlAndar * PLACA_MINIMA));
    const parte = placaAlAndar / dibujoAlAndar;
    const anchoPlaca = Math.round(dibujo.ancho * parte);
    const altoPlaca = Math.round(anchoPlaca * proporcion);
    const cuelga = Math.round(altoPlaca * (1 - PLACA_SOBRE_EL_DIBUJO));
    const ancho = Math.max(dibujo.ancho, anchoPlaca);
    return {
        parte, proporcion, anchoPlaca, altoPlaca, cuelga, ancho, alto: dibujo.alto + 2 * cuelga,
        escala: Math.min(1, ANCHO_DE_IMAGEN_MAXIMO / ancho),
        letra: nombre.letra * anchoPlaca,
        letraAlAndar: nombre.letra * placaAlAndar,
    };
}

/** El zoom desde el que sale la placa de un dibujo: el primero de ZOOMS_DE_LA_PLACA al que la letra de su nombre ya se lee. */
export function zoomDeLaPlaca(dibujo, medidas, u) {
    const letraA = (zoom) => medidas.letraAlAndar * anchoDelDibujo(dibujo, zoom, u) / anchoDelDibujo(dibujo, ZOOM_AL_ANDAR, u);
    return ZOOMS_DE_LA_PLACA.find((zoom) => letraA(zoom) >= LETRA_MINIMA * u) ?? ZOOMS_DE_LA_PLACA.at(-1);
}

/**
 * La placa de un dibujo en el zoom `zoom`, en metros desde el centro del dibujo y en los ejes de la pantalla (x a la
 * derecha, y hacia arriba), con los píxeles por metro de ese zoom.
 */
function placaEnMetros(dibujo, medidas, zoom, u) {
    const pxPorMetro = pixelesPorMetro(zoom);
    const ancho = anchoDelDibujo(dibujo, zoom, u);
    const alto = ancho * dibujo.alto / dibujo.ancho;
    const anchoPlaca = ancho * medidas.parte;
    const altoPlaca = anchoPlaca * medidas.proporcion;
    const arriba = alto / 2 - altoPlaca * PLACA_SOBRE_EL_DIBUJO; // de su borde de arriba al centro del dibujo, hacia abajo
    return { x0: -anchoPlaca / 2 / pxPorMetro, x1: anchoPlaca / 2 / pxPorMetro, y0: -(arriba + altoPlaca) / pxPorMetro, y1: -arriba / pxPorMetro, pxPorMetro };
}

/** ¿Entra el segmento a–b en el rectángulo? (Liang–Barsky) */
function cortaElRectangulo(x0, y0, x1, y1, [ax, ay], [bx, by]) {
    let t0 = 0;
    let t1 = 1;
    const dx = bx - ax;
    const dy = by - ay;
    for (const [p, q] of [[-dx, ax - x0], [dx, x1 - ax], [-dy, ay - y0], [dy, y1 - ay]]) {
        if (p === 0) {
            if (q < 0) return false;
            continue;
        }
        const r = q / p;
        if (p < 0) {
            if (r > t1) return false;
            if (r > t0) t0 = r;
        } else {
            if (r < t0) return false;
            if (r < t1) t1 = r;
        }
    }
    return true;
}

/** Hasta dónde se busca sitio para un dibujo que hay que apartar, en metros, y los trozos de línea que se miran: los que pasan a menos de LEJOS. */
const ALCANCE = 120;
const LEJOS = 400;
/** El aire que se deja entre una línea y la placa, en px del móvil de referencia. */
const AIRE = 3;
/** Los sitios a los que se puede apartar un dibujo, de metro en metro, del más cercano al más lejano: [x, y, distancia]. */
let _sitios = null;
function sitios() {
    if (_sitios) return _sitios;
    _sitios = [];
    for (let x = -ALCANCE; x <= ALCANCE; x++) for (let y = -ALCANCE; y <= ALCANCE; y++) _sitios.push([x, y, Math.hypot(x, y)]);
    _sitios.sort((a, b) => a[2] - b[2]);
    return _sitios;
}

/**
 * Cuánto hay que apartar un dibujo para que las líneas que se ven no toquen su placa: `{ este, norte }`, en metros, lo
 * mínimo que la libra a todas las distancias a las que la placa se ve (de un cuarto en un cuarto de nivel de zoom: el dibujo
 * crece al acercarse como el mapa o menos, pero una línea mide casi lo mismo en la pantalla, y en cada distancia estorba
 * distinto). `{ este: 0, norte: 0 }` si ninguna la toca o si no hay sitio a menos de ALCANCE (entonces se queda, y `sinSitio`
 * lo dice). Con `anterior`, lo que ya estaba apartado: mientras ahí no la toquen, se queda como está, y el dibujo no baila
 * cuando el mapa gira un poco.
 * @param {object} dibujo - Con `lados`, `ancho`, `alto`, su punto y `desdeZoom` (repartirDeLejos) y `placaDesde` (placasSinPisar)
 * @param {object} medidas - medidasConPlaca
 * @param {Array<Array<{lat: number, lng: number}>>} lineas - Las que se ven: de cada una, sus puntos
 * @param {{rumbo: number, u: number, grosorDeLaLinea: (zoom: number) => number, anterior?: {este: number, norte: number}}} opciones -
 *   `rumbo`, el giro del mapa en grados; `grosorDeLaLinea(zoom)`, el de la más gruesa con su borde, en px de pantalla
 * @returns {{este: number, norte: number, tocaba: boolean, sinSitio?: boolean}}
 */
export function apartarDeLaLinea(dibujo, medidas, lineas, { rumbo, u, grosorDeLaLinea, anterior }) {
    const giro = rumbo * Math.PI / 180;
    const cos = Math.cos(giro);
    const sin = Math.sin(giro);
    const donde = dibujo.coordenadas;
    const metrosPorGradoDeLongitud = METROS_POR_GRADO_EN_EL_ECUADOR * Math.cos(donde.lat * Math.PI / 180);
    // De este–norte a los ejes de la pantalla, y al revés: el mapa girado `rumbo` grados.
    const aPantalla = (este, norte) => [este * cos - norte * sin, este * sin + norte * cos];
    const aTerreno = (x, y) => ({ este: x * cos + y * sin, norte: -x * sin + y * cos });
    const trozos = [];
    for (const linea of lineas) {
        const puntos = linea.map((p) => aPantalla((p.lng - donde.lng) * metrosPorGradoDeLongitud, (p.lat - donde.lat) * METROS_POR_GRADO));
        for (let i = 0; i + 1 < puntos.length; i++) {
            if (Math.min(Math.hypot(...puntos[i]), Math.hypot(...puntos[i + 1])) < LEJOS) trozos.push([puntos[i], puntos[i + 1]]);
        }
    }
    const quieto = { este: 0, norte: 0, tocaba: false };
    if (!trozos.length) return quieto;
    const placas = [];
    for (let zoom = Math.max(dibujo.desdeZoom, dibujo.placaDesde); zoom <= CONFIG.MAPA.ZOOM_MAX && zoom < (dibujo.hastaZoom ?? Infinity); zoom += 0.25) {
        const placa = placaEnMetros(dibujo, medidas, zoom, u);
        placas.push({ ...placa, margen: (grosorDeLaLinea(zoom) / 2 + AIRE * u) / placa.pxPorMetro });
    }
    const toca = (x, y) => placas.some((placa) => trozos.some(([a, b]) => cortaElRectangulo(placa.x0 + x - placa.margen, placa.y0 + y - placa.margen, placa.x1 + x + placa.margen, placa.y1 + y + placa.margen, a, b)));
    if (anterior && (anterior.este || anterior.norte)) {
        const [x, y] = aPantalla(anterior.este, anterior.norte);
        if (!toca(x, y)) return { este: anterior.este, norte: anterior.norte, tocaba: true };
    }
    const tocaba = toca(0, 0);
    if (!tocaba) return quieto;
    const sitio = sitios().find(([x, y]) => !toca(x, y));
    if (!sitio) return { ...quieto, tocaba, sinSitio: true };
    return { ...aTerreno(sitio[0], sitio[1]), tocaba };
}

/** El punto { lat, lng } que queda `este` y `norte` metros más allá de `donde`. */
function desplazado(donde, { este, norte }) {
    return {
        lat: donde.lat + norte / METROS_POR_GRADO,
        lng: donde.lng + este / (METROS_POR_GRADO_EN_EL_ECUADOR * Math.cos(donde.lat * Math.PI / 180)),
    };
}

/** La imagen de una dirección escrita desde este módulo, con los reintentos de lo que pide un mapa (pedirTesela). */
async function imagenDe(direccion) {
    const bytes = await pedirTesela(new URL(direccion, import.meta.url).href);
    return globalThis.createImageBitmap(new globalThis.Blob([bytes], { type: 'image/png' }));
}

/** La copia `copia` (una de COPIAS) del dibujo `id`. */
const copiaDelDibujo = (copia, id) => imagenDe(`${CARPETA}${copia}/${id}.png`);

let _placa = null;
/** La imagen del letrero, una vez por documento; si no llega, la próxima vez se vuelve a pedir. */
function imagenDeLaPlaca() {
    _placa ??= imagenDe(`${CARPETA}placa.png`).catch((error) => {
        _placa = null;
        throw error;
    });
    return _placa;
}

/**
 * El dibujo con su placa y su nombre, en una sola imagen (medidasConPlaca): el dibujo en el centro, la placa montada sobre
 * su borde de abajo y el nombre en el mármol, con la letra de la app.
 * @returns {{datos: ImageData, escala: number}} Los píxeles y cuántos de ellos hacen uno de la imagen del dibujo
 */
function dibujoConPlaca(dibujo, medidas, nombre, imagen, placa) {
    const lienzo = document.createElement('canvas');
    lienzo.width = Math.round(medidas.ancho * medidas.escala);
    lienzo.height = Math.round(medidas.alto * medidas.escala);
    const pluma = lienzo.getContext('2d');
    pluma.scale(medidas.escala, medidas.escala);
    pluma.imageSmoothingQuality = 'high';
    const xPlaca = (medidas.ancho - medidas.anchoPlaca) / 2;
    const yPlaca = medidas.cuelga + dibujo.alto - Math.round(medidas.altoPlaca * PLACA_SOBRE_EL_DIBUJO);
    pluma.drawImage(imagen, (medidas.ancho - dibujo.ancho) / 2, medidas.cuelga);
    pluma.drawImage(placa, xPlaca, yPlaca, medidas.anchoPlaca, medidas.altoPlaca);
    pluma.font = letraDeLaPlaca(medidas.letra);
    pluma.textAlign = 'center';
    pluma.textBaseline = 'middle';
    pluma.fillStyle = COLOR_DEL_NOMBRE;
    const centroX = xPlaca + (MARMOL.x + MARMOL.w / 2) * medidas.anchoPlaca;
    const centroY = yPlaca + (MARMOL.y + MARMOL.h / 2) * medidas.altoPlaca;
    nombre.renglones.forEach((renglon, i) => {
        pluma.fillText(renglon, centroX, centroY + (i - (nombre.renglones.length - 1) / 2) * medidas.letra * RENGLON + medidas.letra * 0.03);
    });
    return { datos: pluma.getImageData(0, 0, lienzo.width, lienzo.height), escala: lienzo.width / medidas.ancho };
}

/** Lo que tarda en mirarse otra vez, con el mapa girando, si una línea toca alguna placa (la brújula lo gira varias veces por segundo). */
const PAUSA_AL_GIRAR_MS = 400;
/** Un fotograma más tras cada movimiento: MapLibre puede quedarse quieto con el tamaño de la distancia anterior. */
const OTRO_FOTOGRAMA_MS = 700;
/** Una copia se suelta de la memoria cuando su dibujo queda a más de estas pantallas de la vista. */
const PANTALLAS_PARA_SOLTAR = 2;
/**
 * Lo que mide en la pantalla, como mucho, una tesela de los dibujos: 512 px en su nivel de zoom y hasta el doble justo antes
 * del siguiente; y MapLibre reparte los puntos de una fuente como la suya hasta el nivel 18, así que más cerca la misma
 * tesela sigue creciendo.
 */
const TESELA_MAYOR = 512 * 2 ** Math.max(1, CONFIG.MAPA.ZOOM_MAX - 18);
/** Lo que tarda el zoom en ir a un extremo del fundido de un plano de pájaro, cuando un gesto lo deja a medias. */
const AL_FINAL_DEL_FUNDIDO_MS = 300;
/** Lo que espera el toque en un dibujo antes de contarse: si llega otro (el doble toque que acerca el mapa), no cuenta. */
const TOQUE_SOLO_MS = 300;

/**
 * Pone los dibujos en un mapa cuyo estilo ya lleva su fuente y sus capas (capasDeLosDibujos, js/estilos-mapa.js): pide sus
 * datos (tablaDeLosDibujos), les da sus puntos y sus imágenes —la copia que toca a cada distancia, cuando el mapa la
 * necesita—, y los mantiene al cambiar la pantalla (la regla de tres) y, con `conPlaca`, al cambiar las líneas que se ven o
 * al girar el mapa. Una vez por mapa. Rechaza si los datos no llegan, sin haber dejado nada puesto: se puede llamar otra vez.
 *
 * @param {object} mapa - El de MapLibre
 * @param {object} [opciones]
 * @param {Array<object>} [opciones.entradas] - Las del mapa de la aventura: de ellas salen los dibujos de su ruta
 * @param {boolean} [opciones.soloLosDeLaRuta] - Solo los de la ruta (el mapa completo), primero los de sus números; si no,
 *   todos menos los que solo salen en el mapa completo (`soloEnLasRutas`), y los de la ruta salen antes de lejos (el mapa
 *   del padre)
 * @param {boolean} [opciones.conPlaca] - El nombre de cada uno, en su placa, y las líneas que se ven no la pisan
 * @param {boolean} [opciones.conPlanos] - Los planos de pájaro, cada uno al acercarse a su zona, y los dibujos que tapa,
 *   desde que se ha ido (el mapa del padre)
 * @param {boolean} [opciones.planosDeLaRuta] - Los planos de pájaro de la zona de la ruta, desde que se abre, y ningún
 *   dibujo suelto de lejos (el mapa completo, APARECEN_LOS_DIBUJOS_DEL_MAPA_COMPLETO)
 * @param {boolean} [opciones.dePie] - El de cada número, de pie sobre su píldora; los que van sin número, y sin él todos,
 *   centrados en su punto
 * @param {(zoom: number) => number} [opciones.grosorDeLaLinea] - El de la línea más gruesa, con su borde, en px de pantalla
 * @param {(tocado: {dibujo: object, entrada?: object}) => void} [opciones.alTocar] - El usuario toca un dibujo, y solo eso
 *   (no el doble toque ni el arrastre que mueven el mapa): con él, la entrada de la ruta sobre la que va
 * @returns {Promise<{ruta: (entradas: Array<object>) => void, dibujoDe: (id: string) => object|undefined, mirarLosPlanos: () => void, cuantoSobresalen: (zoom: number) => {arriba: number, lados: number}}>} `ruta`, para el
 *   mapa con todos: la aventura cambia, y los dibujos de la suya salen antes de lejos; `mirarLosPlanos`, para el mapa con
 *   planos: los dibujos se acaban de enseñar (el padre ha cambiado de mapa), y se piden los planos de la zona;
 *   `cuantoSobresalen`, para el mapa completo: lo que salen de su punto los dibujos que se ven a un zoom
 */
export async function dibujosEnElMapa(mapa, { entradas = null, soloLosDeLaRuta = false, conPlaca = false, conPlanos = false, planosDeLaRuta = false, dePie = false, grosorDeLaLinea = () => 0, alTocar = null } = {}) {
    const tabla = await tablaDeLosDibujos();
    // El nombre se mide y se escribe con la letra de la app: si no llega, lo dice, y van con la que haya.
    if (conPlaca) {
        await document.fonts.load(letraDeLaPlaca(LETRA_DE_MEDIR), 'València').catch((error) => {
            logger.warn('[DIBUJOS] La letra de las placas no ha llegado; los nombres van con la que haya:', error?.message ?? error);
        });
    }
    const proporcionDeLaPlaca = tabla.placa[1] / tabla.placa[0];
    let enLaRuta = dibujosDeLaRuta(tabla, entradas);
    const vistos = soloLosDeLaRuta ? enLaRuta.map((uno) => uno.dibujo) : dibujosQueSeVen(tabla).filter((dibujo) => !dibujo.soloEnLasRutas);
    const deUnNumero = new Set(enLaRuta.filter((uno) => uno.entrada.tipo === 'referencia').map((uno) => uno.dibujo.id));
    const porId = new Map(vistos.map((dibujo) => [dibujo.id, { ...dibujo, dePie: dePie && deUnNumero.has(dibujo.id), apartado: { este: 0, norte: 0 } }]));
    // Los que tapa algún plano de pájaro: con los planos, no salen hasta que se ha ido.
    const tapados = new Set(conPlanos ? Object.values(tabla.tapados).flat() : []);
    // El mapa completo: los planos de pájaro de la zona de su ruta, los que tienen dentro alguno de sus dibujos. Se
    // desvanecen al acercarse; el de una zona en la que la ruta no entra —de dentro solo lleva su dibujo entero, el que solo
    // sale en las rutas (`soloEnLasRutas`)— se queda a todas las distancias, en lugar de ese dibujo (decisión del usuario:
    // «la imagen que ocupa todo el parque»).
    const fundidoDe = new Map();
    if (planosDeLaRuta) {
        for (const plano of PLANOS_DE_PAJARO) {
            const dentro = [...porId.values()].filter((dibujo) => dentroDelPlano(plano, dibujo.coordenadas));
            if (!dentro.length) continue;
            const noEntra = dentro.every((dibujo) => dibujo.soloEnLasRutas);
            if (noEntra) for (const dibujo of dentro) porId.delete(dibujo.id);
            fundidoDe.set(plano, noEntra ? null : APARECEN_LOS_DIBUJOS_DEL_MAPA_COMPLETO);
        }
    }
    const pidiendo = new Map();
    // Las copias de media distancia y de cerca y las imágenes con placa que tiene el mapa: las que se sueltan de lejos.
    const puestas = new Map();
    let algunaNoHaLlegado = false;
    let tanda = 0; // cambia con la regla de tres: las imágenes con placa de una pantalla no valen para otra

    /** Los puntos de la fuente, con lo que cada capa necesita de cada dibujo. */
    const datos = () => ({
        type: 'FeatureCollection',
        features: [...porId.values()].map((dibujo) => {
            const donde = desplazado(dibujo.coordenadas, dibujo.apartado);
            return {
                type: 'Feature',
                geometry: { type: 'Point', coordinates: [donde.lng, donde.lat] },
                properties: {
                    id: dibujo.id, lados: dibujo.lados, ancho: dibujo.ancho, aLoAlto: Math.max(1, dibujo.alto / dibujo.ancho), dePie: dibujo.dePie,
                    deLejos: `${dibujo.id}|lejos`, deMedio: `${dibujo.id}|medio`, deCerca: `${dibujo.id}|cerca`, conPlaca: `${dibujo.id}|placa|${tanda}`,
                    desdeZoom: dibujo.desdeZoom, medioDesde: dibujo.medioDesde, cercaDesde: dibujo.cercaDesde, placaDesde: dibujo.placaDesde ?? null,
                    hastaZoom: dibujo.hastaZoom ?? null,
                },
            };
        }),
    });
    /** Da a las capas el tamaño y los puntos de ahora, cuando el mapa lo admite (ponerLosDibujos, js/estilos-mapa.js). */
    const pintar = () => ponerLosDibujos(mapa, conPlaca, () => ({ tamano: tamanoDelDibujoPorZoom(globalThis.escala.factor()), datos: datos() }));

    /** Las líneas de la app que se ven en el mapa (lineasALaVista, js/estilos-mapa.js): las que una placa esquiva. */
    const lineasQueSeVen = () => (conPlaca ? lineasALaVista(mapa).filter((camino) => camino.length > 1) : []);

    /**
     * Aparta de las líneas que se ven los dibujos cuya placa tocan; true si alguno ha cambiado de sitio. Cada uno se queda
     * donde está mientras ahí no la toquen; con `desdeCero` —las líneas o las placas han cambiado—, cada uno vuelve a su
     * sitio si ya no hay línea que lo estorbe.
     */
    const apartar = (desdeCero = false) => {
        let cambia = false;
        const lineas = lineasQueSeVen();
        const rumbo = mapa.getBearing();
        const u = globalThis.escala.factor();
        for (const dibujo of porId.values()) {
            const nuevo = lineas.length && dibujo.medidas
                ? apartarDeLaLinea(dibujo, dibujo.medidas, lineas, { rumbo, u, grosorDeLaLinea, anterior: desdeCero ? undefined : dibujo.apartado })
                : { este: 0, norte: 0 };
            if (nuevo.sinSitio && !dibujo.sinSitio) logger.info(`[DIBUJOS] ${dibujo.id}: una línea pasa por su placa y no hay sitio cerca al que apartarlo; se queda`);
            dibujo.sinSitio = nuevo.sinSitio === true;
            if (nuevo.este !== dibujo.apartado.este || nuevo.norte !== dibujo.apartado.norte) cambia = true;
            dibujo.apartado = { este: nuevo.este, norte: nuevo.norte };
        }
        return cambia;
    };

    /** Suelta una imagen del mapa: la próxima vez que haga falta, se pide otra vez (el navegador la tiene guardada). */
    const soltar = (idDeImagen) => {
        if (mapa.hasImage(idDeImagen)) mapa.removeImage(idDeImagen);
        puestas.delete(idDeImagen);
        pidiendo.delete(idDeImagen);
    };

    const pluma = conPlaca ? document.createElement('canvas').getContext('2d') : null;
    const anchoDe = (texto) => {
        pluma.font = letraDeLaPlaca(LETRA_DE_MEDIR);
        return pluma.measureText(texto).width;
    };

    /**
     * Lo que depende de la pantalla y de la ruta: desde dónde se ve cada dibujo, su placa y desde dónde sale, y qué copia
     * le toca a cada distancia. Con `cambiaLaPantalla`, fuera las imágenes con placa de la anterior.
     */
    const medir = (cambiaLaPantalla = false) => {
        const u = globalThis.escala.factor();
        const lista = [...porId.values()];
        if (conPlaca) {
            for (const dibujo of lista) {
                dibujo.nombreEnPlaca = renglonesDelNombre(dibujo.nombre, dibujo.renglones, anchoDe, proporcionDeLaPlaca);
                dibujo.medidas = medidasConPlaca(dibujo, dibujo.nombreEnPlaca, u, proporcionDeLaPlaca);
                dibujo.placaDesde = zoomDeLaPlaca(dibujo, dibujo.medidas, u);
            }
        }
        // Van antes los de la ruta: en el mapa completo, los de sus números (sus referencias); en el del padre, todos.
        const deLaRuta = new Set(enLaRuta.filter((uno) => !soloLosDeLaRuta || uno.entrada.tipo === 'referencia').map((uno) => uno.dibujo.id));
        for (const dibujo of lista) if (tapados.has(dibujo.id)) dibujo.noAntesDe = FUNDIDO_DE_LOS_PLANOS.hasta;
        // El que abarca a otros deja su sitio a sus partes al acercarse (con los planos: el mapa del padre).
        if (conPlanos) elConjuntoYSusPartes(lista);
        // En el mapa completo, ningún dibujo suelto de lejos: salen desde que empiezan a aparecer.
        if (planosDeLaRuta) for (const dibujo of lista) dibujo.noAntesDe = APARECEN_LOS_DIBUJOS_DEL_MAPA_COMPLETO.desde;
        const desde = repartirDeLejos(lista, u, deLaRuta, soloLosDeLaRuta);
        if (cambiaLaPantalla) {
            tanda++;
            for (const [idDeImagen, { clase }] of [...puestas]) if (clase === 'placa') soltar(idDeImagen);
            for (const idDeImagen of [...pidiendo.keys()]) if (idDeImagen.split('|')[1] === 'placa') pidiendo.delete(idDeImagen);
        }
        for (const dibujo of lista) dibujo.desdeZoom = desde.get(dibujo.id);
        if (conPlaca) placasSinPisar(lista, u, deLaRuta);
        for (const dibujo of lista) Object.assign(dibujo, zoomsDeLasCopias(dibujo, u, dibujo.placaDesde));
        apartar(true);
        pintar();
    };

    /** La imagen que pide el mapa: una copia de un dibujo, o un dibujo con su placa. Una que no llega se vuelve a pedir cuando el mapa la pida otra vez. */
    const traer = async (idDeImagen) => {
        const [id, clase, deTanda] = idDeImagen.split('|');
        const dibujo = porId.get(id);
        if (!dibujo) return;
        if (clase === 'placa') {
            if (Number(deTanda) !== tanda) return;
            const [imagen, placa] = await Promise.all([copiaDelDibujo('cerca', id), imagenDeLaPlaca()]);
            try {
                if (Number(deTanda) !== tanda || mapa.hasImage(idDeImagen)) return;
                const conSuPlaca = dibujoConPlaca(dibujo, dibujo.medidas, dibujo.nombreEnPlaca, imagen, placa);
                mapa.addImage(idDeImagen, conSuPlaca.datos, { pixelRatio: conSuPlaca.escala });
                puestas.set(idDeImagen, { dibujo, clase });
            } finally {
                imagen.close(); // el lienzo ya tiene sus píxeles
            }
            return;
        }
        if (!COPIAS.includes(clase)) return;
        const imagen = await copiaDelDibujo(clase, id);
        try {
            if (mapa.hasImage(idDeImagen)) return;
            // Las tres copias entran con la medida de la de cerca: cada píxel de una menor cuenta por los que le tocan.
            mapa.addImage(idDeImagen, imagen, { pixelRatio: imagen.width / dibujo.ancho });
            if (clase !== 'lejos') puestas.set(idDeImagen, { dibujo, clase });
        } finally {
            imagen.close(); // el mapa ya tiene sus píxeles
        }
    };
    /**
     * Suelta las copias grandes y las imágenes con placa de los dibujos que quedan lejos de la vista, o que a esta distancia
     * ya no se usan: las de lejos, pequeñas, se quedan. Sin esto, un paseo entero dejaría en la memoria las de todos los
     * dibujos por los que pasa. Lejos es a más de PANTALLAS_PARA_SOLTAR pantallas, y como poco a más de lo que mide la mayor
     * tesela que el mapa tiene a la vista: una imagen que aún usa una tesela de la vista se volvería a pedir enseguida.
     */
    const soltarLasLejanas = () => {
        if (!puestas.size) return;
        const lienzo = mapa.getCanvas();
        const margen = Math.max(PANTALLAS_PARA_SOLTAR * Math.max(lienzo.clientWidth, lienzo.clientHeight), TESELA_MAYOR);
        const zoom = Math.floor(mapa.getZoom());
        for (const [idDeImagen, { dibujo, clase }] of [...puestas]) {
            const donde = dibujo.coordenadas;
            const { x, y } = mapa.project([donde.lng, donde.lat]);
            const lejos = x < -margen || x > lienzo.clientWidth + margen || y < -margen || y > lienzo.clientHeight + margen;
            // Con un nivel de holgura: acercar y alejar un poco no las suelta y las vuelve a pedir.
            const deOtraDistancia = clase === 'medio' ? zoom < dibujo.medioDesde - 1 || zoom > dibujo.cercaDesde : zoom < dibujo.cercaDesde - 1;
            if (lejos || deOtraDistancia) soltar(idDeImagen);
        }
    };

    // Lo primero, lo que puede fallar: con los dibujos medidos y puestos, el mapa empieza a pedir sus imágenes (lo hace en
    // otra vuelta, cuando reparte los puntos en sus teselas), y debajo va quién le contesta y quién los mantiene.
    medir();
    globalThis.escala.alCambiar(() => medir(true));
    // Los planos de la ruta, en el mapa completo: desde el principio, porque al abrirse la ruta se ve entera.
    for (const [plano, fundido] of fundidoDe) ponerElPlano(mapa, plano, urlDelPlano(plano), fundido);

    /**
     * Lo que hacen los dibujos cuando el mapa avisa o cuando vence un reloj suyo, a salvo: si falla, lo dice, y ni el mapa
     * ni los que lo escuchan después —los de la app— se enteran. Los dibujos adornan: no pueden estropear lo demás.
     */
    const aSalvo = (queHacia, hacer) => (...argumentos) => {
        try {
            hacer(...argumentos);
        } catch (error) {
            logger.error(`[DIBUJOS] Ha fallado ${queHacia}:`, error);
        }
    };

    mapa.on('styleimagemissing', ({ id }) => {
        if (pidiendo.has(id)) return;
        pidiendo.set(id, traer(id).catch((error) => {
            logger.warn(`[DIBUJOS] ${id}: su imagen no ha llegado (${error?.message ?? error}); se pide otra vez cuando el mapa se mueva`);
            pidiendo.delete(id);
            algunaNoHaLlegado = true;
        }));
    });

    let fotograma = 0;
    let seHaMovido = false;
    /**
     * Un fotograma más cuando el mapa se queda quieto. Y si se ha movido (`movido`): fuera las copias que quedan lejos —solo
     * entonces, y no con cada tesela que llega: soltar una imagen hace que el mapa vuelva a repartir las teselas que la
     * usan— y otra vez las imágenes que no llegaron (repartir los puntos de nuevo hace que el mapa las pida).
     */
    const trasMoverse = (movido) => {
        seHaMovido ||= movido;
        clearTimeout(fotograma);
        fotograma = setTimeout(aSalvo('lo que toca cuando el mapa se queda quieto', () => {
            mapa.triggerRepaint();
            if (!seHaMovido) return;
            seHaMovido = false;
            soltarLasLejanas();
            if (algunaNoHaLlegado) {
                algunaNoHaLlegado = false;
                pintar();
            }
        }), OTRO_FOTOGRAMA_MS);
    };
    mapa.on('moveend', () => trasMoverse(true));

    /**
     * ¿Está el plano a menos de `pantallas` pantallas de la vista? Lo que cuenta es la caja de sus cuatro esquinas en la
     * pantalla, con el mapa como esté, girado o no.
     */
    const aMenosDe = (plano, pantallas) => {
        const lienzo = mapa.getCanvas();
        const margen = pantallas * Math.max(lienzo.clientWidth, lienzo.clientHeight);
        const esquinas = plano.esquinas.map((esquina) => mapa.project(esquina));
        const xs = esquinas.map((p) => p.x);
        const ys = esquinas.map((p) => p.y);
        return Math.max(...xs) >= -margen && Math.min(...xs) <= lienzo.clientWidth + margen && Math.max(...ys) >= -margen && Math.min(...ys) <= lienzo.clientHeight + margen;
    };
    const seVenLosDibujos = () => mapa.getLayoutProperty(`${CAPAS_DE_LOS_DIBUJOS}lejos`, 'visibility') !== 'none';
    /**
     * Los planos de pájaro de la zona: se pide el que queda a menos de una pantalla de la vista, mientras los dibujos se ven
     * y el zoom no pasa de un nivel más allá de su fundido (alejarse un poco lo vuelve a enseñar, y ya está); se suelta el que
     * queda a más de PANTALLAS_PARA_SOLTAR + 1, o con el mapa dos niveles más cerca que su fundido. Entre una cosa y otra, se
     * queda como está: acercarse y alejarse un poco no lo pide y lo suelta una y otra vez.
     */
    const mirarLosPlanos = () => {
        if (!conPlanos) return;
        const zoom = mapa.getZoom();
        const seVen = seVenLosDibujos();
        for (const plano of PLANOS_DE_PAJARO) {
            const puesto = Boolean(mapa.getLayer(`${CAPAS_DE_LOS_PLANOS}${plano.id}`));
            if (!puesto && seVen && zoom < FUNDIDO_DE_LOS_PLANOS.hasta + 1 && aMenosDe(plano, 1)) {
                ponerElPlano(mapa, plano, urlDelPlano(plano));
            } else if (puesto && (zoom >= FUNDIDO_DE_LOS_PLANOS.hasta + 2 || !aMenosDe(plano, PANTALLAS_PARA_SOLTAR + 1))) {
                quitarElPlano(mapa, plano);
            }
        }
    };
    if (conPlanos) mapa.on('moveend', aSalvo('pedir y soltar los planos de pájaro', mirarLosPlanos));
    if (conPlanos || planosDeLaRuta) {
        // Un plano cuya imagen no llega (tras sus reintentos, transformRequestConReintentos) se quita, y se pide otra vez
        // cuando el mapa se mueve: en el del padre, mirarLosPlanos; en el mapa completo, el mismo, con su fundido.
        mapa.on('error', aSalvo('quitar un plano de pájaro que no ha llegado', (evento) => {
            const plano = PLANOS_DE_PAJARO.find((uno) => evento?.sourceId === `${CAPAS_DE_LOS_PLANOS}${uno.id}`);
            if (!plano) return;
            logger.warn(`[DIBUJOS] El plano de pájaro ${plano.id} no ha llegado (${evento.error?.message ?? evento.error}); se pide otra vez cuando el mapa se mueva`);
            quitarElPlano(mapa, plano);
            if (fundidoDe.has(plano)) mapa.once('moveend', () => ponerElPlano(mapa, plano, urlDelPlano(plano), fundidoDe.get(plano)));
        }));
    }
    // El zoom no se queda a medio fundido (decisión del usuario): tras un gesto del usuario que lo deja ahí, va al extremo
    // más cercano. En el mapa del padre, el de un plano que se ve; en el mapa completo, siempre, porque ahí aparecen los
    // dibujos a la vez. Lo que mueve la app (sin `originalEvent`) va adonde lo manda.
    const fundido = conPlanos ? FUNDIDO_DE_LOS_PLANOS : planosDeLaRuta ? APARECEN_LOS_DIBUJOS_DEL_MAPA_COMPLETO : null;
    if (fundido) {
        mapa.on('moveend', aSalvo('no dejar el zoom a medio fundido', (evento) => {
            if (!evento?.originalEvent || !seVenLosDibujos()) return;
            const zoom = mapa.getZoom();
            const { desde, hasta } = fundido;
            if (zoom <= desde || zoom >= hasta) return;
            if (conPlanos && !PLANOS_DE_PAJARO.some((plano) => mapa.getLayer(`${CAPAS_DE_LOS_PLANOS}${plano.id}`) && aMenosDe(plano, 0))) return;
            mapa.easeTo({ zoom: zoom - desde < hasta - zoom ? desde : hasta, duration: AL_FINAL_DEL_FUNDIDO_MS });
        }));
    }
    if (conPlanos) mirarLosPlanos();
    mapa.on('sourcedata', (evento) => {
        if (evento.sourceId === FUENTE_DE_LOS_DIBUJOS && evento.tile) trasMoverse(false);
    });

    if (conPlaca) {
        // Las líneas que se ven cambian: cada dibujo, a su sitio, y se apartan los que la de ahora estorba.
        alCambiarLasLineas(mapa, () => {
            if (apartar(true)) pintar();
        });
        // El mapa gira: los dibujos siguen derechos, y una línea que no tocaba una placa puede tocarla.
        let ultimo = 0;
        let pendiente = 0;
        const alGirar = aSalvo('apartar las placas de la línea al girar el mapa', () => {
            if (!lineasQueSeVen().length) return;
            const falta = PAUSA_AL_GIRAR_MS - (Date.now() - ultimo);
            if (falta > 0) {
                pendiente ||= setTimeout(() => {
                    pendiente = 0;
                    alGirar();
                }, falta);
                return;
            }
            ultimo = Date.now();
            if (apartar()) pintar();
        });
        mapa.on('rotate', alGirar);
    }

    if (alTocar) {
        // Un toque en un dibujo cuenta cuando se queda solo: el doble toque y el arrastre mueven el mapa, y no cuentan.
        let espera = 0;
        const dejarlo = () => {
            clearTimeout(espera);
            espera = 0;
        };
        mapa.on('click', aSalvo('mirar si el toque es en un dibujo', (evento) => {
            const yaEsperaba = espera !== 0;
            dejarlo();
            if (yaEsperaba) return;
            // El mapa avisa también del toque en lo que lleva encima —un marcador, como la píldora de un número, o un control—:
            // ese toque es de quien lo recibe, no del dibujo que queda debajo.
            if (evento.originalEvent?.target !== mapa.getCanvas()) return;
            const capas = mapa.getLayersOrder().filter((id) => id.startsWith(CAPAS_DE_LOS_DIBUJOS));
            const [tocado] = mapa.queryRenderedFeatures(evento.point, { layers: capas });
            const dibujo = tocado && porId.get(tocado.properties.id);
            if (!dibujo) return;
            espera = setTimeout(aSalvo('lo que abre el toque en un dibujo', () => {
                espera = 0;
                alTocar({ dibujo, entrada: enLaRuta.find((uno) => uno.dibujo.id === dibujo.id)?.entrada });
            }), TOQUE_SOLO_MS);
        }));
        for (const gesto of ['dblclick', 'movestart', 'touchstart', 'mousedown']) mapa.on(gesto, dejarlo);
    }

    return {
        /** La aventura cambia: los dibujos de su ruta salen antes de lejos (en el mapa con todos; el de una ruta lleva los suyos desde que nace). */
        ruta(nuevas) {
            enLaRuta = dibujosDeLaRuta(tabla, nuevas);
            if (!soloLosDeLaRuta) medir();
        },
        dibujoDe: (id) => porId.get(id),
        /**
         * Lo que salen de su punto, en px de la pantalla, los dibujos que se ven a `zoom`: hacia arriba, el más alto —de pie,
         * entero; centrado, la mitad—, y a cada lado, la mitad del más ancho. Con ello encuadra el mapa completo.
         */
        cuantoSobresalen(zoom) {
            const u = globalThis.escala.factor();
            let arriba = 0;
            let lados = 0;
            for (const dibujo of porId.values()) {
                if (!(dibujo.desdeZoom <= zoom) || zoom >= (dibujo.hastaZoom ?? Infinity)) continue;
                const ancho = anchoDelDibujo(dibujo, zoom, u);
                const alto = ancho * dibujo.alto / dibujo.ancho;
                arriba = Math.max(arriba, dibujo.dePie ? alto : alto / 2);
                lados = Math.max(lados, ancho / 2);
            }
            return { arriba, lados };
        },
        mirarLosPlanos: aSalvo('pedir los planos de pájaro de la zona', mirarLosPlanos),
    };
}
