/**
 * Módulo que maneja la visualización del mapa y la interacción con las paradas
 * Se comunica con el padre a través del sistema de mensajería
 *
 * DEPENDENCIAS CRÍTICAS (deben cargarse ANTES):
 * - constants.js
 * - logger.js
 * - utils.js
 * - mensajeria.js (OBLIGATORIO - sin esto el módulo no puede comunicarse)
 */

// Importar mensajería y configuración
import * as bus from './mensajeria.js';
import { CONFIG } from './config.js';
import { TIPOS_MENSAJE, MODOS, TIPOS_NAVEGABLES, numerosDelId, numeroEnPantalla } from './constants.js';
import { validarCoordenadas } from './validacion.js';
import { ajustarTimeoutPorConexion, calcularDistancia, puntoMasCercanoEnLinea, puntosDelCamino, pedirPosicionPuntual, consultarPermisoGeolocalizacion } from './utils.js';
import { anadirDebajoDeLosNombres, dibujarCuandoSePueda, dibujosDeLosMonumentosEn, lineaDebajoDeLosNombres, margenesDelHuecoLibre, BORDE_DE_LINEA, LINEA_DEL_BOTON_DE_UBICACION } from './estilos-mapa.js';
import { medirEmoji, pintarEmojiMedido } from './iconos-medidos.js';
import logger from './logger.js';

/**
 * Radio con el que se decide "ha llegado", en metros. SIEMPRE 15, también en tramos.
 *
 * POR QUÉ ES UNA FUNCIÓN APARTE DE calcularToleranciaGPS()
 *
 * Ese número resolvía tres decisiones distintas a la vez —revelar el trazado, avisar de
 * "fuera de rango" y declarar la llegada—, y cada una quiere lo contrario que las otras.
 * Contra el ruido del GPS urbano interesa un radio GRANDE, para no dar falsas alarmas; para
 * declarar una llegada interesa PEQUEÑO, porque a 35 m en el centro histórico se está al
 * otro lado de la manzana. Con un único valor, la llegada pagaba el radio del ruido.
 *
 * 15 m no es un número elegido aquí: es el radio del círculo naranja que la app YA dibuja
 * alrededor del usuario en AVENTURA (`circuloActivacion`, más abajo), y que su propio
 * comentario llama "zona de activación de parada". Ese círculo es el contrato visible con
 * el usuario: si la diana está dentro, ha llegado; si está fuera, no. Declarar la llegada
 * con otro radio convierte ese dibujo en una mentira comprobable a simple vista.
 *
 * `calcularToleranciaGPS()` conserva su valor dinámico y sus otros dos trabajos: lo que se
 * envía a hijo2 para los botones y el aviso de fuera de rango. Un número, un trabajo.
 */
function radioLlegada() {
    return CONFIG.GPS.RADIO_LLEGADA_M;
}

/**
 * La tolerancia de un elemento para sus botones y su fuera de rango, en metros: en una parada o en el inicio, el radio de
 * llegada; en un tramo, la mayor distancia entre dos waypoints seguidos más CONFIG.GPS.TOLERANCIA_TRAMO_MARGEN_M, y nunca
 * menos de CONFIG.GPS.TOLERANCIA_TRAMO_MINIMA_M. Su única llamada (procesarPosicionGPSParaAventura) ya ha comprobado
 * que hay elemento.
 */
function calcularToleranciaGPS(elemento) {
    // Paradas e inicios: el radio de llegada (CONFIG.GPS.RADIO_LLEGADA_M), el mismo número con el que hijo2 decide la
    // llegada a una parada y mide su rango.
    if (elemento.tipo !== 'tramo') {
        logger.debug(`📏 Tolerancia GPS para parada "${elemento.id}": ${radioLlegada()}m`);
        return CONFIG.GPS.RADIO_LLEGADA_M;
    }

    // Para tramos: distancia máxima entre waypoints consecutivos + 20m buffer.
    // La lista puede faltar o venir vacía — 6 de los 239 tramos no tienen waypoints. Antes
    // esos caían en la rama de arriba por el guard `!elemento.waypoints` y se llevaban los
    // 50 m de las paradas; ahora recorren esta con distanciaMaxima = 0 y se quedan en el
    // suelo de 35 m, que es el valor que la revisión de los 239 tramos fijó para tramos.
    const waypoints = elemento.waypoints || [];
    let distanciaMaxima = 0;
    for (let i = 0; i < waypoints.length - 1; i++) {
        // Cada waypoint es { lat, lng }, con números: lo comprueba npm run verificar-datos.
        const wp1 = waypoints[i];
        const wp2 = waypoints[i + 1];
        const distancia = calcularDistancia(wp1.lat, wp1.lng, wp2.lat, wp2.lng);

        if (distancia > distanciaMaxima) {
            distanciaMaxima = distancia;
        }
    }

    // Suelo de 35 m: 25-30 m no bastan frente al ruido del GPS en calles estrechas, y sin él 50 de
    // los 239 tramos tendrían menos de 35 (49 de ellos, entre 20 y 25). No hace falta más: la
    // ventana deslizante de confirmación absorbe ese mismo ruido por otra vía. Este valor es el
    // rango de un tramo para hijo2: sus botones y su aviso de "fuera de rango".
    const tolerancia = Math.max(CONFIG.GPS.TOLERANCIA_TRAMO_MINIMA_M, Math.ceil(distanciaMaxima + CONFIG.GPS.TOLERANCIA_TRAMO_MARGEN_M));
    logger.debug(`📏 Tolerancia GPS para tramo "${elemento.id}": ${tolerancia}m (max waypoint: ${Math.ceil(distanciaMaxima)}m + 20m buffer, suelo 35m)`);

    return tolerancia;
}

/**
 * Longitud real del camino de un tramo — suma de inicio→wp1→...→fin, no la línea recta
 * inicio-fin. Es la referencia contra la que se mide si se ha recorrido "suficiente".
 * @param {Object} elemento - Tramo con .inicio, .waypoints[], .fin
 * @returns {number} Longitud en metros
 */
function _calcularLongitudRealTramo(elemento) {
    const puntos = puntosDelCamino(elemento);
    let total = 0;
    for (let i = 0; i < puntos.length - 1; i++) {
        total += calcularDistancia(puntos[i].lat, puntos[i].lng, puntos[i + 1].lat, puntos[i + 1].lng);
    }
    return total;
}

/**
 * Reinicia el acumulador de distancia recorrida cuando el tramo activo cambia de verdad.
 * Compara contra estadoMapa._tramoDeRecorrido, el suyo, que un cambio de modo no toca (_vaciarElMapa):
 * reiniciar ahí borraría progreso de caminata real de un usuario que sigue en el mismo tramo.
 * @param {string|null} tramoId - id del tramo activo, o null si no hay tramo activo
 */
function _resetDistanciaRecorridaSiNuevoTramo(tramoId) {
    if (estadoMapa._tramoDeRecorrido !== tramoId) {
        estadoMapa._tramoDeRecorrido = tramoId;
        estadoMapa._distanciaRecorridaTramo = 0;
        estadoMapa._ultimaPosParaRecorrido = null;
        estadoMapa._saltoPendienteRecorrido = null;
    }
}

/**
 * Lo andado del tramo activo, para guardarlo con el progreso (persistProgressState del padre, vv_progreso): el id del
 * tramo y sus metros, o null sin tramo.
 * @returns {{idPunto: string, metros: number}|null}
 */
export function recorridoDelTramo() {
    if (!estadoMapa._tramoDeRecorrido) return null;
    return { idPunto: estadoMapa._tramoDeRecorrido, metros: estadoMapa._distanciaRecorridaTramo || 0 };
}

/**
 * Repone lo andado de un tramo al reanudar la aventura (lo trae el padre de vv_progreso, solo si es el del tramo que se
 * reanuda). La referencia y el paso pendiente empiezan de cero: la primera lectura después es la referencia nueva, como
 * al empezar un tramo, y desde ella se sigue sumando. Un recorrido ilegible no se repone, y se dice.
 * @param {{idPunto: string, metros: number}} recorrido
 * @returns {boolean} si se ha repuesto
 */
export function restaurarRecorrido(recorrido) {
    const { idPunto, metros } = recorrido || {};
    if (typeof idPunto !== 'string' || !Number.isFinite(metros) || metros < 0) {
        logger.error(`[funciones-mapa] Recorrido guardado ilegible: ${JSON.stringify(recorrido)}; el tramo cuenta desde cero`);
        return false;
    }
    estadoMapa._tramoDeRecorrido = idPunto;
    estadoMapa._distanciaRecorridaTramo = metros;
    estadoMapa._ultimaPosParaRecorrido = null;
    estadoMapa._saltoPendienteRecorrido = null;
    logger.info(`[funciones-mapa] Lo andado de ${idPunto} repuesto: ${Math.round(metros)} m`);
    return true;
}

/**
 * Acumula distancia REAL recorrida durante el tramo activo, filtrando ruido de GPS.
 *
 * La llegada a un tramo la decide hijo2 con este cálculo: lo recibe en NAVEGACION.ACTUALIZAR_ESTADO (`recorridoSuficiente`),
 * y sin él no hay llegada. Un tramo exige haber andado el 40 % de su camino (CONFIG.GPS.RECORRIDO_MINIMO_TRAMO).
 *
 * LA REFERENCIA SOLO SE MUEVE CUANDO EL DESPLAZAMIENTO CUENTA
 *
 * Así se mide "cuánto me he alejado del último punto confirmado", que es lo que hace que el andar real sume, y no "cuánto me he
 * movido desde la lectura anterior". Moviéndola en cada lectura se mide el ruido entre lecturas seguidas, y falla en las dos
 * direcciones: andando, dos lecturas seguidas distan 1-2 m y el umbral pide 15-45 m, así que no suma nunca y ningún tramo se
 * completa por GPS (medido: el recorrido entero de Av1-TR-1-2 más 20 lecturas parado en el destino, 0 llegadas); y quieto con señal
 * mala (±20 m) suma el paseo aleatorio del GPS y da el tramo por recorrido sin moverse (lo vigila el spec 57, TA-2).
 *
 * POR QUÉ ADEMÁS SE EXIGE CONFIRMACIÓN
 *
 * Mover la referencia a la primera lectura que supera el umbral reabre el agujero que este
 * filtro existe para tapar: una lectura ruidosa lejos cuenta, la referencia salta allí, y
 * volver al sitio real cuenta otra vez. Medido sobre el camino real de Av1-TR-1-2, 300
 * simulaciones de estar QUIETO 2 minutos en el destino:
 *
 *     precisión   sin confirmación   con confirmación
 *       ±10 m      completa el  8%        0%
 *       ±20 m      completa el 14%        0%
 *       ±30 m      completa el 10%        0%
 *
 * Es decir: sin confirmar, una de cada siete veces el tramo se completaba SIN MOVERSE.
 * Exigiendo que el alejamiento se mantenga en la lectura siguiente, cae a cero, y andando
 * solo cuesta unos segundos más (43→45 s con ±5 m; 38→46 s con ±20 m).
 *
 * POR QUÉ LA VELOCIDAD
 *
 * Cada salto entre la referencia y la lectura se juzga por su velocidad, con la hora que
 * trae cada lectura (Position.timestamp): cuenta si cabe en lo que se recorre a
 * CONFIG.GPS.RECORRIDO_VELOCIDAD_MAXIMA_KMH (30 km/h: a pie, en bici o en patinete) en el
 * tiempo entre las dos, más el error de las dos (su accuracy), y lo confirma la lectura
 * siguiente; si no cabe, es un fallo del GPS o un vehículo: no cuenta, y la referencia se
 * mueve hasta él. Así cuenta el hueco de lecturas de un móvil en el bolsillo: la primera
 * al desbloquear llega ya lejos, pero con el tiempo que ha pasado. Medido con los datos, sin
 * ninguna lectura por el camino: con un tope fijo de 150 m por salto no se completan 132 de
 * los 239 tramos; juzgando la velocidad, 9, los de recta de inicio a fin más corta que el
 * 40 % de su camino.
 *
 * @param {number} lat
 * @param {number} lng
 * @param {number} [accuracy] Radio de precisión de la lectura, en metros
 * @param {number} distanciaExigida Lo que pide la llegada del tramo (el 40 % de su camino), en metros
 * @param {number} t La hora de la lectura, en ms (Position.timestamp)
 * @returns {boolean} si esta lectura ha sumado camino
 */
function _acumularDistanciaRecorrida(lat, lng, accuracy, distanciaExigida, t) {
    const precision = typeof accuracy === 'number' ? accuracy : 0;
    const ref = estadoMapa._ultimaPosParaRecorrido;
    if (!ref) {
        estadoMapa._ultimaPosParaRecorrido = { lat, lng, t, precision };
        estadoMapa._saltoPendienteRecorrido = null;
        return false;
    }

    // Una lectura con la hora de la referencia, o anterior —repetida, o que llega desordenada—, no dice nada del camino.
    const segundos = (t - ref.t) / 1000;
    if (!(segundos > 0)) return false;

    const salto = calcularDistancia(ref.lat, ref.lng, lat, lng);

    // El umbral de ruido nunca puede pedir un paso mayor que la distancia que el propio
    // tramo exige. Sin este techo, un tramo más corto que el umbral es IMPOSIBLE de
    // completar: en uno de 12 m, con ±15 m de precisión, el umbral pide 22,5 m y el tramo
    // entero mide menos, así que no se cuenta nunca nada. Medido sobre los 239 tramos
    // reales: con ±15 m quedaban 6 bloqueados y con ±30 m, 24 (el 10 %). Andando Av1-TR-22-23
    // (12 m) de punta a punta, la llegada se confirmaba el 20 % de las veces con ±15 m y el
    // 7 % con ±30; con el techo, el 100 % en los dos casos.
    //
    // Solo puede afectar a tramos CORTOS, y eso es demostrable: la distancia exigida es el
    // 40 % de la longitud, así que solo baja del umbral cuando el tramo es corto. Medido en
    // los de 142 m y 1917 m: idéntico comportamiento, antes y después, a ±5/±15/±30.
    //
    // El precio, dicho claro: en esos tramos cortos se pierde la protección de "estar
    // quieto no completa". Pero ahí esa protección no puede existir — con ±15 m de error,
    // andar 12 m y no moverse son indistinguibles para el GPS; es física, no código. Y
    // estar dentro del radio de llegada de un tramo de 12 m significa estar en el sitio.
    const umbralBase = Math.max(CONFIG.GPS.RECORRIDO_PASO_MINIMO_M, precision * CONFIG.GPS.RECORRIDO_FACTOR_PRECISION);
    const umbralRuido = (typeof distanciaExigida === 'number' && distanciaExigida > 0)
        ? Math.min(umbralBase, distanciaExigida)
        : umbralBase;

    // Más deprisa de lo que se anda o se pedalea: un fallo del GPS o un vehículo. No cuenta, y la referencia se mueve
    // hasta aquí: si solo se moviera al contar, tras un salto así quedaría atrás para siempre. Re-anclar no puede regalar
    // distancia: nunca suma. Un fallo que salta lejos y vuelve re-ancla dos veces y no acumula nada.
    // Lo que cabe es lo que se recorre a esa velocidad en el tiempo entre las dos lecturas, más el error de las dos: sin él,
    // el temblor del GPS a una lectura por segundo parecería ir deprisa. Medido (300 pasadas andando Av1-TR-1-2 con ±30 m):
    // contando el error, el 100 % llega al 40 %; sin él, el 69 %. Quieto en el destino, el 0 % en los dos casos.
    const velocidadMaxima = CONFIG.GPS.RECORRIDO_VELOCIDAD_MAXIMA_KMH / 3.6; // m/s
    const demasiadoRapido = salto > velocidadMaxima * segundos + ref.precision + precision;
    if (demasiadoRapido) {
        estadoMapa._ultimaPosParaRecorrido = { lat, lng, t, precision };
        estadoMapa._saltoPendienteRecorrido = null;
        return false;
    }

    if (salto < umbralRuido) {
        // Alejamiento por debajo del ruido esperado: ni suma, ni mueve la referencia. Estar
        // quieto —con el temblor del GPS oscilando alrededor del mismo punto— pasa siempre
        // por aquí, y es lo que impide completar un tramo sin andarlo.
        estadoMapa._saltoPendienteRecorrido = null;
        return false;
    }

    if (estadoMapa._saltoPendienteRecorrido === null) {
        // Primera lectura lejos: puede ser movimiento real o una lectura ruidosa suelta.
        // Se anota y se espera a la siguiente antes de contarla.
        estadoMapa._saltoPendienteRecorrido = salto;
        return false;
    }

    // Segunda lectura seguida lejos de la referencia: es desplazamiento real.
    estadoMapa._distanciaRecorridaTramo = (estadoMapa._distanciaRecorridaTramo || 0) + salto;
    estadoMapa._ultimaPosParaRecorrido = { lat, lng, t, precision };
    estadoMapa._saltoPendienteRecorrido = null;
    return true;
}

// Estado del módulo
// El trazado del elemento activo: su línea (la azul de un tramo; una parada no lleva) y sus marcadores (el 📌 y el 🎯 de un
// tramo, o el 🎯 de una parada). Los pone completarCambioParada y los quita, juntos, _quitarElTrazado.
let rutasActivas = [];
let marcadoresParadas = [];
let _flechaGpsAnguloAcumulado = null; // ángulo continuo sin acotar a 0-360, para que rotate() siempre gire por el camino corto
let _flechaGpsUltimaEscritura = 0;
let _avisadoFlechaSinBrujula = false; // el aviso de "flecha sin rumbo real" se da una vez por sesión, no en cada lectura de GPS
let compassActiva = false;
let _brujulaEventoActivo = null; // 'deviceorientationabsolute' o 'deviceorientation' — cuál se registró de verdad
let _mapaInstance = null; // Instancia del mapa MapLibre
let _camaraSiguiendoUsuario = true; // false tras un arrastre manual del usuario — ver _registrarSeguimientoCamara()
let _camaraSiguiendoRumbo = false; // true tras elegir "Seguir mi rumbo" en el menú de #brujula-modo — ver _registrarSeguimientoRumbo()
// Un gesto del usuario sobre el mapa en marcha (dedos o ratón apretados, o la rueda hace menos de ANIMACION_ACERCAR_MS):
// mientras dura, ni la brújula gira el mapa ni la cámara sigue al GPS, porque cualquier movimiento de cámara de MapLibre
// corta el gesto. Ver _registrarGestosSobreElMapa().
let _gestoSobreElMapa = false;

// Estado del mapa. Este módulo solo lo carga el padre.
// La posición de aquí es la copia del mapa, para dibujar, y la precisión y la última ubicación, para su diagnóstico
// (diagnosticarGPS): la última lectura es del padre (globalThis.estadoPadre.gps.posicionUsuario, que escribe él al recibirla).
// El estado del sensor (activo, watchId, permisos y error) tampoco está aquí: es del padre, que lo escriben activarGPS() y sus
// callbacks. De todo lo del GPS del padre, el mapa escribe una sola cosa, proximidadReal (_apuntarProximidadReal).
const estadoMapa = {
    modo: MODOS.CASA,
    posicionUsuario: null,
    gpsPrecision: null, // Precisión actual del GPS en metros
    ultimaUbicacion: null, // { lat, lng } - última ubicación GPS recibida
    _elementoVisitadoDeCerca: null, // id del elemento en cuyo círculo naranja (el de su punto o el de su camino) ya estuvo el usuario en AVENTURA: sin eso, «Ha vuelto» no tiene a qué volver
    paradaActual: null, // El elemento que hay dibujado, parada o tramo, por su número de punto; null, ninguno
    // Distancia real recorrida durante el tramo activo — segundo requisito para confirmar
    // llegada, además de la proximidad al destino (ver _acumularDistanciaRecorrida). Va con el id de su tramo
    // (_tramoDeRecorrido) y no con paradaActual, que un cambio de modo vacía (_vaciarElMapa) sin que eso deba
    // borrar progreso real de caminata ya acumulado.
    _distanciaRecorridaTramo: 0,
    _ultimaPosParaRecorrido: null, // {lat, lng, t, precision}: la referencia, la última lectura contabilizada (o re-anclada), con su hora y su precisión
    _tramoDeRecorrido: null,       // id del tramo al que pertenece _distanciaRecorridaTramo
    _saltoPendienteRecorrido: null, // desplazamiento a la espera de confirmarse en la lectura siguiente
    // El número de punto del cambio de parada que se está aplicando, con su animación; null si no hay ninguno. Lo pone y lo
    // quita completarCambioParada.
    cambioParadaEnCurso: null,
    // Único slot de "siguiente petición" — si llega un CAMBIO_PARADA mientras hay uno en
    // curso, se guarda aquí en vez de descartarse (solo interesa la más reciente; una
    // intermedia ya está obsoleta en cuanto llega otra más nueva). Se procesa en cuanto
    // el que está en curso acaba (cambioParadaEnCurso).
    _cambioParadaEncolado: null,
    // Las animaciones de cámara de la app (_animarCamara: el cambio de parada o tramo, el botón de ubicación y la vuelta a la
    // vista por defecto de un cambio de modo). zoomEnCurso, mientras dura una: la cámara que sigue al usuario y el giro de la
    // brújula esperan, porque cualquier movimiento de cámara de MapLibre corta la animación que esté en marcha.
    // animacionCamara, su promesa: el cambio de parada espera a la vuelta del cambio de modo antes de acercar.
    // generacionCamara sube con cada cambio de modo: un cambio de parada que la ve cambiar a medias se para.
    zoomEnCurso: false,
    animacionCamara: null,
    generacionCamara: 0
};

// =====================================================
// HELPERS MAPLIBRE (usados en todo el resto de este fichero para
// marcadores HTML, polylines y círculos geográficos)
// =====================================================

/**
 * Convierte una coordenada en formato [lat,lng] o {lat,lng} al [lng,lat]
 * que espera MapLibre GL en todas sus APIs (center, LngLat, coordenadas GeoJSON...).
 * @param {Array<number>|{lat:number,lng:number}} coord
 * @returns {[number,number]}
 */
function aLngLat(coord) {
    if (Array.isArray(coord)) return [coord[1], coord[0]];
    return [coord.lng, coord.lat];
}

/**
 * Mueve la cámara con una animación de la app y devuelve una promesa que se cumple al acabar: con el `moveend` del mapa o,
 * si no llega, pasada su duración y un margen. Si la cámara ya está donde se le pide, o el sistema pide reducir el movimiento
 * (MapLibre salta sin animar), se cumple en el acto. Mientras dura, estadoMapa.zoomEnCurso está encendido (ver estadoMapa).
 * @param {{center:[number,number], zoom:number, bearing?:number}} camara  centro en [lng, lat]; el rumbo, si se da
 * @param {number} duracionMs
 * @returns {Promise<void>}
 */
function _animarCamara(camara, duracionMs) {
    const mapa = _mapaInstance;
    if (!mapa) return Promise.resolve();
    const centro = mapa.getCenter();
    if (Math.abs(mapa.getZoom() - camara.zoom) < 0.01 && Math.abs(centro.lng - camara.center[0]) < 1e-7 && Math.abs(centro.lat - camara.center[1]) < 1e-7) {
        return Promise.resolve();
    }
    const promesa = new Promise((resolve) => {
        mapa.flyTo({ ...camara, duration: duracionMs });
        if (!mapa.isMoving()) { resolve(); return; }
        const plazo = setTimeout(resolve, duracionMs + 600);
        mapa.once('moveend', () => { clearTimeout(plazo); resolve(); });
    });
    estadoMapa.zoomEnCurso = true;
    estadoMapa.animacionCamara = promesa;
    promesa.then(() => {
        if (estadoMapa.animacionCamara !== promesa) return;
        estadoMapa.animacionCamara = null;
        estadoMapa.zoomEnCurso = false;
    });
    return promesa;
}

/**
 * Ejecuta `fn` cuando no haya ninguna animación de cámara de la app en marcha (estadoMapa.animacionCamara): en el acto si no
 * hay ninguna, y si no, al acabar la última de la secuencia (un cambio de parada encadena dos fases). Lo usan las opciones
 * del menú de cámara y el botón de ubicación (setMapView): su movimiento cortaría la animación a medias, y la fase siguiente
 * cortaría a su vez el suyo.
 * @param {() => void} fn
 */
function _trasLaAnimacionDeCamara(fn) {
    const enMarcha = estadoMapa.animacionCamara;
    if (!enMarcha) { fn(); return; }
    enMarcha.then(() => _trasLaAnimacionDeCamara(fn));
}

// El margen que se deja, además de lo que tapan los botones y el logo, al encuadrar dos puntos (_margenesDelHuecoLibre),
// en px del móvil de referencia: se deja por u (la regla de tres, js/escala.js).
const MARGEN_ENCUADRE_PX = 24;

/**
 * El hueco libre de la «U», medido como el del mapa del vídeo de introducción (margenesDelHuecoLibre, js/estilos-mapa.js):
 * lo que tapan alrededor del mapa el logo (#fondo-blanco, arriba), las dos columnas de botones (#hijo1-opciones a la
 * izquierda, #hijo2 a la derecha) y la fila de abajo (#hijo3), más MARGEN_ENCUADRE_PX u de cada lado: el padding con el que
 * el alejamiento de un cambio de parada deja los dos puntos en el hueco. El mapa ocupa la pantalla entera (#mapa), así que
 * la caja de la pantalla es la del mapa.
 * @returns {{top:number, bottom:number, left:number, right:number}}
 */
function _margenesDelHuecoLibre() {
    const pieza = (id) => [document.getElementById(id)];
    const margen = MARGEN_ENCUADRE_PX * globalThis.escala.factor();
    return margenesDelHuecoLibre(
        { top: 0, left: 0, right: globalThis.innerWidth, bottom: globalThis.innerHeight },
        { arriba: pieza('fondo-blanco'), izquierda: pieza('hijo1-opciones'), derecha: pieza('hijo2'), abajo: pieza('hijo3') },
        { top: margen, left: margen, right: margen, bottom: margen },
    );
}

/**
 * La cámara del alejamiento de un cambio de parada o tramo: encuadra a la vez el punto de donde se viene y el de destino en el
 * hueco libre del mapa, sin acercar nunca más que `zoomTope` ni más que el zoom que ya tiene la vista (alejar no acerca).
 * Si los dos puntos no caben con esos márgenes, MapLibre no da cámara: se queda en el punto medio con `zoomTope`, y lo dice.
 * @param {{lat:number,lng:number}} origen
 * @param {{lat:number,lng:number}} destino
 * @param {number} zoomTope
 * @returns {{center:[number,number], zoom:number}}
 */
function _encuadreAlejado(origen, destino, zoomTope) {
    const mapa = _mapaInstance;
    const limites = [
        [Math.min(origen.lng, destino.lng), Math.min(origen.lat, destino.lat)],
        [Math.max(origen.lng, destino.lng), Math.max(origen.lat, destino.lat)],
    ];
    const camara = mapa.cameraForBounds(limites, { padding: _margenesDelHuecoLibre(), bearing: mapa.getBearing() });
    if (!camara) {
        logger.warn('[MAPA] Los dos puntos del cambio de parada no caben en el hueco libre del mapa: se aleja al punto medio', { origen, destino });
        return { center: [(origen.lng + destino.lng) / 2, (origen.lat + destino.lat) / 2], zoom: Math.min(zoomTope, mapa.getZoom()) };
    }
    return { center: [camara.center.lng, camara.center.lat], zoom: Math.min(camara.zoom, zoomTope, mapa.getZoom()) };
}

/**
 * Crea un marcador MapLibre a partir de HTML: el de la posición del usuario (▲/🛸), anclado por su centro. Los
 * emojis de la ruta van anclados por su punto medido (_crearMarcadorDeRuta), como los del mapa del vídeo; el mapa
 * completo pone la píldora de cada monumento en su punto (mapa-completo.html).
 * Los Marker de MapLibre son overlays DOM puros (no dependen del estilo del
 * mapa), así que se crean siempre en el acto.
 * @param {{lat:number,lng:number}} coords
 * @param {string} html - Contenido HTML del icono
 * @param {Object} [opciones]
 * @param {string} [opciones.className]
 * @param {string} [opciones.title] - Tooltip nativo (title attribute)
 * @param {number} [opciones.zIndex] - Orden de apilado
 * @returns {maplibregl.Marker}
 */
function _crearMarcadorHTML(coords, html, opciones = {}) {
    const el = document.createElement('div');
    if (opciones.className) el.className = opciones.className;
    el.innerHTML = html;
    if (opciones.title) el.title = opciones.title;
    if (Number.isFinite(opciones.zIndex)) el.style.zIndex = String(opciones.zIndex);
    return new maplibregl.Marker({ element: el, anchor: 'center' })
        .setLngLat(aLngLat(coords))
        .addTo(_mapaInstance);
}

/** Quita una línea del mapa. Con el estilo a medio cargar, MapLibre lanza: se dice, y se sigue con las demás. */
function _quitarLinea(linea) {
    try { linea.remove(); } catch (e) { logger.warn('[MAPA] Una línea no se ha podido quitar del mapa:', e?.message); }
}

/** Cambia la opacidad de una línea del mapa (0, oculta). Como al quitarla, si MapLibre lanza se dice, y se sigue con las demás. */
function _opacidadDeLaLinea(linea, opacity) {
    try { linea.opacidad(opacity); } catch (e) { logger.warn('[MAPA] La opacidad de una línea no se ha podido cambiar:', e?.message); }
}

/** Quita del mapa el trazado del elemento activo, entero: su línea y sus marcadores. */
function _quitarElTrazado() {
    rutasActivas.forEach(_quitarLinea);
    rutasActivas = [];
    marcadoresParadas.forEach((marcador) => marcador.remove());
    marcadoresParadas = [];
}

/** Punto geográfico a distancia/rumbo dado — usado para construir el polígono de un círculo geográfico real. */
function _destinoDesde(lat, lng, distanciaM, bearingDeg) {
    const R = 6371000;
    const brng = bearingDeg * Math.PI / 180;
    const lat1 = lat * Math.PI / 180;
    const lng1 = lng * Math.PI / 180;
    const lat2 = Math.asin(Math.sin(lat1) * Math.cos(distanciaM / R) + Math.cos(lat1) * Math.sin(distanciaM / R) * Math.cos(brng));
    const lng2 = lng1 + Math.atan2(Math.sin(brng) * Math.sin(distanciaM / R) * Math.cos(lat1), Math.cos(distanciaM / R) - Math.sin(lat1) * Math.sin(lat2));
    return { lat: lat2 * 180 / Math.PI, lng: lng2 * 180 / Math.PI };
}

/** Los lados del polígono con que se dibuja un círculo geográfico. */
const LADOS_DEL_CIRCULO = 32;

function _poligonoCirculo(lat, lng, radioM) {
    const coords = [];
    for (let i = 0; i <= LADOS_DEL_CIRCULO; i++) {
        const pt = _destinoDesde(lat, lng, radioM, (360 / LADOS_DEL_CIRCULO) * i);
        coords.push([pt.lng, pt.lat]);
    }
    return coords;
}

let _circulos = 0;

/**
 * Crea un círculo geográfico (radio CONSTANTE en metros, no en píxeles) como
 * polígono MapLibre. MapLibre no tiene un tipo
 * de capa con radio en metros («circle-radius» es en píxeles de pantalla), por
 * eso el círculo se genera como polígono real que se recalcula al moverse. Va debajo de los nombres de calle del mapa
 * (anadirDebajoDeLosNombres) y se dibuja cuando se puede (dibujarCuandoSePueda, js/estilos-mapa.js): movido mientras
 * espera, sale ya en su sitio.
 * @param {{lat:number,lng:number}} coords
 * @param {number} radioM - Radio en metros
 * @param {{color: string, weight: number, fillColor: string, fillOpacity: number}} estilo - Su borde y su relleno
 * @returns {{setLatLng: (coords: {lat:number,lng:number}) => void, remove: () => void}}
 */
function _crearCirculoGeografico(coords, radioM, estilo) {
    const id = `vv-circulo-${_circulos++}`;
    const sourceId = `${id}-src`;
    const fillId = `${id}-fill`;
    const lineId = `${id}-line`;
    const mapa = _mapaInstance;
    let centro = coords;
    let quitado = false;

    const datos = () => ({
        type: 'Feature', properties: {},
        geometry: { type: 'Polygon', coordinates: [_poligonoCirculo(centro.lat, centro.lng, radioM)] }
    });

    dibujarCuandoSePueda(mapa, () => {
        if (quitado) return;
        mapa.addSource(sourceId, { type: 'geojson', data: datos() });
        anadirDebajoDeLosNombres(mapa, [
            { id: fillId, type: 'fill', source: sourceId, paint: { 'fill-color': estilo.fillColor, 'fill-opacity': estilo.fillOpacity } },
            { id: lineId, type: 'line', source: sourceId, paint: { 'line-color': estilo.color, 'line-width': estilo.weight } }
        ]);
    }, 'el círculo naranja');

    return {
        setLatLng(nuevasCoords) {
            centro = nuevasCoords;
            mapa.getSource(sourceId)?.setData(datos());
        },
        remove() {
            quitado = true;
            if (mapa.getLayer(fillId)) mapa.removeLayer(fillId);
            if (mapa.getLayer(lineId)) mapa.removeLayer(lineId);
            if (mapa.getSource(sourceId)) mapa.removeSource(sourceId);
        }
    };
}

// =====================================================
// SISTEMA DE ESCALADO DINÁMICO PARA MAPA
// =====================================================
// Los tamaños de polylines, marcadores e iconos escalan según:
// 1. Tamaño de pantalla (u, la regla de tres de js/escala.js) - proporcional al dispositivo
// 2. Nivel de zoom del mapa - con una curva por familia (TERRENO y PANTALLA, abajo)

/**
 * Valores base de referencia (los de una pantalla de 400 px de ancho, u = 400/411, y del zoom 15)
 */
// Todo lo que se dibuja sobre el mapa cae en una de dos familias, y la diferencia no es
// estética sino conceptual — determina si algo debe crecer o encoger al acercar el zoom:
//
//   TERRENO  — la polyline es una calle pintada: su trabajo es tumbarse encima del camino
//              real. Debe engordar al acercarse (para seguir encajando en la calle, que
//              también se ensancha) y adelgazar al alejarse (si no, la ruta sería un gusano
//              tapando media ciudad).
//   PANTALLA — el icono es un cartel indicador: su trabajo es que lo encuentres. Debe ser
//              grande cuando hay mucho mapa que barrer y hay que localizarlo de un vistazo,
//              y discreto cuando ya estás encima y lo que necesitas ver es el portal exacto.
//
// El círculo naranja de 15 m no pertenece a ninguna de las dos: es geografía pura (un
// polígono de radio constante en METROS, ver _crearCirculoGeografico), crece ×2 por nivel
// como el propio mapa y no pasa por ninguna de estas escalas. Es correcto que sea así — si
// se le aplicara una curva de icono dejaría de marcar 15 metros reales.
const ESCALA_BASE = {
    // Polylines (familia TERRENO). Los dos únicos trazados reales de la app comparten
    // grosor: lo que los distingue es el color y el patrón, no el grosor — la del tramo es
    // azul continua (#3388ff) y la del botón de ubicación, de puntos verdes
    // (LINEA_DEL_BOTON_DE_UBICACION, js/estilos-mapa.js). Un grosor distinto era una tercera señal redundante.
    POLYLINE_TRAMO: 5,          // Grosor tramo normal (línea azul del tramo activo)
    POLYLINE_NAVEGACION: 5,     // Grosor línea navegación (verde del botón ubicación)

    // Marcadores (familia PANTALLA). 📌 y 🎯 miden lo mismo: son dos señales del mismo
    // rango, y su símbolo ya dice cuál es cuál sin necesidad de una diferencia de tamaño.
    // Los de la ruta (📌, 🎯 y el 🎯 de destino) miden además, como mínimo, el doble que la
    // línea sobre la que van (getIconoEscalado).
    ICONO_PARADA: 20,           // Tamaño emoji parada 🎯
    ICONO_INICIO: 20,           // Tamaño emoji inicio de tramo 📌
    ICONO_DESTINO: 26,          // Tamaño emoji destino 🎯 (el del botón de ubicación)
    // De cerca, desde el zoom 18, los tres de la ruta (el 📌, el 🎯 y el 🎯 de destino) miden un 50 % más: lo eligió el
    // usuario sobre las muestras («📌 y 🎯 un 50 % más grandes desde el zoom 18»). Los dos del usuario se quedan.
    ZOOM_DE_CERCA: 18,
    FACTOR_DE_CERCA: 1.5,
    ICONO_USUARIO_CASA: 48,     // Tamaño emoji 🛸 modo casa
    ICONO_USUARIO_AVENTURA: 44, // Tamaño flecha modo aventura

    // Referencia de escala
    PANTALLA_REF: 400,          // Pantalla de referencia: su ancho, en px del móvil de referencia (en él, la escala es 411/400)
    ZOOM_REF: 15,               // Zoom de referencia
    // Una curva por familia, con sentidos OPUESTOS a propósito (ver el bloque de arriba).
    ZOOM_FACTOR_TERRENO: 1.35,  // >1: las polylines engordan al acercar
    ZOOM_FACTOR_ICONO: 0.9,     // <1: los iconos encogen al acercar
    // Cada curva necesita su propio suelo y techo, y con sentidos opuestos los papeles se
    // invierten: en TERRENO el techo es la red de seguridad (limita cuánto puede engordar
    // al acercar) y en PANTALLA lo es el suelo (limita cuánto puede encoger). Los dos
    // valores sobrantes de cada par siguen ahí porque la fórmula es común y acota por los
    // dos lados pase lo que pase.
    ZOOM_TOPE_TERRENO: 3.5,
    ZOOM_SUELO_TERRENO: 0.5,
    // El techo de PANTALLA no es decorativo: acota el crecimiento al alejarse, que es donde
    // dos iconos del MISMO elemento pueden llegar a taparse entre sí. A zoom 14, 50 m de
    // separación real son unos 14 px en pantalla — sin techo, la 📌 y la 🎯 de un tramo corto
    // se solaparían por completo.
    ZOOM_TOPE_ICONO: 2.2,
    ZOOM_SUELO_ICONO: 0.45
};

/**
 * Cache de escala de la familia TERRENO (polylines), para evitar recálculos frecuentes.
 */
let _escalaCacheTerreno = {
    valor: 1,
    timestamp: 0,
    zoom: 15
};

/**
 * Cache de escala de la familia PANTALLA (los cinco iconos). Cada curva necesita la suya:
 * ambas se calculan en el mismo instante y compartirla haría que la segunda leyera el valor
 * de la primera.
 */
let _escalaCacheIcono = {
    valor: 1,
    timestamp: 0,
    zoom: 15
};

/**
 * La escala de pantalla: la regla de tres de toda la app (u, js/escala.js) aplicada a la pantalla de referencia de estos
 * tamaños (ESCALA_BASE.PANTALLA_REF): el ancho del móvil de referencia por u, entre ella; en el móvil de referencia,
 * 411/400. La única que la calcula: la usan el tamaño del texto del mapa del padre (_tamanoDeTextoDelMapa,
 * codigo-padre.html, por globalThis.funcionesMapa) y, sin su u, las dos curvas de aquí (_calcularEscala).
 * @returns {number} Factor de pantalla (1.0 = la pantalla de referencia)
 */
function escalaDePantalla() {
    return globalThis.escala.factor() * globalThis.escala.ANCHO / ESCALA_BASE.PANTALLA_REF;
}

/**
 * La escala de una familia a la distancia `zoom`, la del móvil de referencia: su pantalla por la curva del zoom, entre el
 * suelo y el techo de la familia. La única cuenta: la usa _calcularEscala para la distancia que tiene el mapa, con su
 * caché, y getPolylineEscalado(zoom) para otra cualquiera.
 * @param {number} zoom
 * @param {number} factorZoom - ZOOM_FACTOR_TERRENO (>1, engorda al acercar) o ZOOM_FACTOR_ICONO (<1, encoge al acercar)
 * @param {number} tope - Límite superior de la escala
 * @param {number} suelo - Límite inferior de la escala
 * @returns {number} Factor de escala (1.0 = tamaño base)
 */
function _escalaEnZoom(zoom, factorZoom, tope, suelo) {
    // Factor 1: la pantalla del móvil de referencia, la escala de pantalla sin su u (411/400). La curva del zoom, su suelo y
    // su techo son los del dibujo del móvil de referencia; la u de esta pantalla entra después, en cada tamaño ya
    // redondeado (getIconoEscalado, y la línea al dibujarse): en cualquier pantalla, ese dibujo por u (§34.6).
    const escalaPantalla = escalaDePantalla() / globalThis.escala.factor();

    // Factor 2: Nivel de zoom del mapa
    const escalaZoom = Math.pow(factorZoom, zoom - ESCALA_BASE.ZOOM_REF);

    // Combinación con límites seguros. El suelo llega por parámetro, no fijo: con curvas de
    // sentidos opuestos (ver ESCALA_BASE) cada familia necesita el suyo — en la de iconos,
    // que encoge al acercar, es el suelo el que hace de red de seguridad, no el techo.
    return Math.max(suelo, Math.min(escalaPantalla * escalaZoom, tope));
}

/**
 * Calcula el factor de escala del móvil de referencia (su pantalla + el zoom), con caché y límites propios: la u de la
 * pantalla de verdad entra después, en cada tamaño ya redondeado (getIconoEscalado(), y la línea al dibujarse con el de
 * getPolylineEscalado(): lineaDebajoDeLosNombres, js/estilos-mapa.js).
 * Función interna compartida por getEscalaTerreno() y getEscalaIcono() — cada una le pasa
 * su propio factor de crecimiento, tope y objeto de caché, así que un zoom idéntico puede dar
 * dos escalas distintas según la familia de elemento que la pida.
 * @param {number} factorZoom - ZOOM_FACTOR_TERRENO (>1, engorda al acercar) o ZOOM_FACTOR_ICONO (<1, encoge al acercar)
 * @param {number} tope - Límite superior de la escala
 * @param {{valor:number,timestamp:number,zoom:number}} cache - Objeto de caché a leer/escribir
 * @param {number} suelo - Límite inferior de la escala
 * @returns {number} Factor de escala (1.0 = tamaño base)
 */
function _calcularEscala(factorZoom, tope, cache, suelo) {
    const ahora = Date.now();

    // Usar cache si es reciente (< 100ms) y el zoom no cambió
    const zoomActual = _mapaInstance ? _mapaInstance.getZoom() : ESCALA_BASE.ZOOM_REF;
    if (ahora - cache.timestamp < 100 && cache.zoom === zoomActual) {
        return cache.valor;
    }

    const escalaLimitada = _escalaEnZoom(zoomActual, factorZoom, tope, suelo);

    // Actualizar cache (mutación in-place: cache es _escalaCacheTerreno o _escalaCacheIcono)
    cache.valor = escalaLimitada;
    cache.timestamp = ahora;
    cache.zoom = zoomActual;

    return escalaLimitada;
}

/**
 * Escala de la familia TERRENO: las polylines, que se tumban sobre la calle real y por tanto
 * engordan al acercar el zoom, igual que se ensancha la calle bajo ellas.
 * @returns {number} Factor de escala (1.0 = tamaño base)
 */
function getEscalaTerreno() {
    return _calcularEscala(ESCALA_BASE.ZOOM_FACTOR_TERRENO, ESCALA_BASE.ZOOM_TOPE_TERRENO, _escalaCacheTerreno, ESCALA_BASE.ZOOM_SUELO_TERRENO);
}

/**
 * Escala de la familia PANTALLA: los CINCO iconos (🎯 de parada, 📌 de inicio de tramo, 🎯 de
 * destino del botón de ubicación, flecha de AVENTURA y 🛸 de CASA). Son carteles indicadores,
 * no terreno: encogen al acercar el zoom, porque a esa distancia lo que hace falta es ver el
 * detalle de la calle y el punto exacto, no un icono grande tapándolo. Al alejar crecen, que
 * es cuando hay mucho mapa que barrer y hay que encontrarlos de un vistazo.
 *
 * Los cinco comparten esta única curva a propósito: así la proporción entre ellos queda fija
 * a cualquier zoom en vez de deslizarse según cuánto zoom tengas puesto.
 * @returns {number} Factor de escala (1.0 = tamaño base)
 */
function getEscalaIcono() {
    return _calcularEscala(ESCALA_BASE.ZOOM_FACTOR_ICONO, ESCALA_BASE.ZOOM_TOPE_ICONO, _escalaCacheIcono, ESCALA_BASE.ZOOM_SUELO_ICONO);
}

/**
 * Obtiene los grosores escalados de las polylines (familia TERRENO — ver ESCALA_BASE): los del móvil de referencia,
 * redondeados al píxel. La u la pone la línea al dibujarse (lineaDebajoDeLosNombres, js/estilos-mapa.js). Con `zoom`, los
 * de esa distancia; sin él, los de la que tiene el mapa.
 * @param {number} [zoom]
 * @returns {Object} Valores escalados { tramo, navegacion } — los dos únicos trazados de la app
 */
function getPolylineEscalado(zoom) {
    const escala = zoom === undefined
        ? getEscalaTerreno()
        : _escalaEnZoom(zoom, ESCALA_BASE.ZOOM_FACTOR_TERRENO, ESCALA_BASE.ZOOM_TOPE_TERRENO, ESCALA_BASE.ZOOM_SUELO_TERRENO);
    return {
        tramo: Math.round(ESCALA_BASE.POLYLINE_TRAMO * escala),
        navegacion: Math.round(ESCALA_BASE.POLYLINE_NAVEGACION * escala)
    };
}

/**
 * Obtiene los tamaños escalados de los CINCO iconos. Todos comparten la misma curva
 * (familia PANTALLA — ver ESCALA_BASE): así la proporción entre ellos es la misma a
 * cualquier zoom, en vez de deslizarse según cuánto zoom tenga puesto el usuario. Los del móvil de referencia,
 * redondeados al píxel, por u.
 * @returns {Object} Valores escalados para cada tipo de icono
 */
function getIconoEscalado() {
    const escala = getEscalaIcono();
    // Un emoji de la ruta mide al menos el doble que la línea sobre la que va (decisión del usuario: «sería lo justo»).
    // Las dos curvas van en sentidos opuestos (ver ESCALA_BASE), y sin este suelo, al acercar, la línea acababa más
    // gruesa que el 📌 y el 🎯: en el zoom 19 de un móvil, 17 px de línea y 13 de emoji. Donde la curva ya da más, manda
    // la curva.
    const linea = getPolylineEscalado();
    const u = globalThis.escala.factor();
    const zoom = _mapaInstance ? _mapaInstance.getZoom() : ESCALA_BASE.ZOOM_REF;
    const deCerca = zoom >= ESCALA_BASE.ZOOM_DE_CERCA ? ESCALA_BASE.FACTOR_DE_CERCA : 1;
    const deRuta = (base, grosor) => Math.max(Math.round(base * escala), 2 * grosor) * deCerca * u;
    return {
        parada: deRuta(ESCALA_BASE.ICONO_PARADA, linea.tramo),
        inicio: deRuta(ESCALA_BASE.ICONO_INICIO, linea.tramo),
        destino: deRuta(ESCALA_BASE.ICONO_DESTINO, linea.navegacion),
        usuarioCasa: Math.round(ESCALA_BASE.ICONO_USUARIO_CASA * escala) * u,
        usuarioAventura: Math.round(ESCALA_BASE.ICONO_USUARIO_AVENTURA * escala) * u
    };
}

/**
 * Pinta un emoji de la ruta (el 📌 del inicio de un tramo, la 🎯 de su final o de una parada y la 🎯 de destino del botón
 * de ubicación) en el elemento de su marcador, al tamaño `size` (getIconoEscalado()), con el dibujo medido que usa
 * también el mapa del vídeo (pintarEmojiMedido, js/iconos-medidos.js): su punto —la punta del 📌, el centro de la 🎯—
 * cae en el sitio del marcador. Única función que los pinta: la usan la creación del marcador (_crearMarcadorDeRuta) y
 * reescalarMarcadoresEmoji(), en cada paso del zoom. Pone además el alto de su número (--vv-alto-del-numero, el de su
 * dibujo), si lo lleva (.numero-de-ruta, css/pildora-del-numero.css), y deja escrito su tamaño de letra en
 * `data-letra`, el que lee quien lo mide (los specs 262 y 47).
 * @param {HTMLElement} el - El elemento del marcador.
 * @param {string} emoji - '📌' o '🎯'
 * @param {number} size - Tamaño de su letra en px, ya escalado (getIconoEscalado())
 * @returns {number[]} El desplazamiento del marcador, anclado arriba a la izquierda.
 */
function _pintarEmojiDeRuta(el, emoji, size) {
    const opciones = {
        emoji, px: size, punta: emoji === '📌', fuente: getComputedStyle(_mapaInstance.getContainer()).fontFamily,
        quien: '[MAPA]', sombra: SOMBRA_DE_LOS_EMOJIS_DE_RUTA,
    };
    const desplazamiento = pintarEmojiMedido(el, opciones);
    el.dataset.letra = String(size);
    el.style.setProperty('--vv-alto-del-numero', `${medirEmoji(opciones).tamano[1]}px`);
    return desplazamiento;
}

/** La sombra de los emojis de la ruta, en u. */
const SOMBRA_DE_LOS_EMOJIS_DE_RUTA = '0 calc(2 * var(--vv-px)) calc(4 * var(--vv-px)) rgba(0,0,0,0.3)';

/**
 * El marcador de un emoji de la ruta (_pintarEmojiDeRuta) en `coords`, con su clase, su orden de apilado y, si lo tiene,
 * su número del mapa a su lado: lo pidió el usuario, «tal como aparece en mapa-completo», en su píldora
 * (css/pildora-del-numero.css), pegado al emoji, de su mismo alto y en negrita, con el borde naranja en los Jardines del
 * Real (decisión del usuario). Va dentro del marcador: se mueve y crece con él. Su lado, _ladoDeLosNumeros.
 * @param {{lat:number,lng:number}} coords
 * @param {string} emoji - '📌' o '🎯'
 * @param {number} size - Tamaño de su letra en px, ya escalado (getIconoEscalado())
 * @param {{className: string, title?: string, zIndex?: number, numero?: ?{texto: string, deViveros: boolean}}} opciones
 * @returns {maplibregl.Marker}
 */
function _crearMarcadorDeRuta(coords, emoji, size, opciones) {
    const el = document.createElement('div');
    el.className = opciones.className;
    el.dataset.emoji = emoji;
    if (opciones.title) el.title = opciones.title;
    if (Number.isFinite(opciones.zIndex)) el.style.zIndex = String(opciones.zIndex);
    if (opciones.numero) {
        const pildora = document.createElement('span');
        pildora.className = `pildora-del-numero numero-de-ruta${opciones.numero.deViveros ? ' viveros' : ''}`;
        pildora.textContent = opciones.numero.texto;
        el.appendChild(pildora);
    }
    const offset = _pintarEmojiDeRuta(el, emoji, size);
    return new maplibregl.Marker({ element: el, anchor: 'top-left', offset })
        .setLngLat(aLngLat(coords))
        .addTo(_mapaInstance);
}

/**
 * El número del mapa de un emoji de la ruta, de los números de su id (numerosDelId, js/constants.js): los de un mismo
 * sitio, con «/» (8/9), y los de los Jardines del Real sin su «v» (numeroEnPantalla), con el borde naranja. Sin números
 * (un punto sin número, `sn`), ninguno.
 * @param {string[]|undefined} numeros
 * @returns {?{texto: string, deViveros: boolean}}
 */
function _numeroDeRuta(numeros) {
    if (!numeros?.length) return null;
    return { texto: numeros.map(numeroEnPantalla).join('/'), deViveros: numeros.some((n) => /^v/i.test(n)) };
}

/**
 * El lado de los números del trazado activo (.numero-de-ruta): a la derecha de su emoji, donde quepa; si ahí pisa el
 * otro emoji del tramo o su número, a la izquierda (.a-la-izquierda). Lo pidió así el usuario: «si hay hueco, a la
 * derecha». Lo que se pisa depende de lo cerca que se ven los dos en la pantalla: se mira al nacer y en cada paso del
 * zoom y del giro.
 */
function _ladoDeLosNumeros() {
    const els = marcadoresParadas.map((m) => m.getElement());
    const pildoras = els.map((el) => el.querySelector('.numero-de-ruta'));
    pildoras.forEach((p) => p?.classList.remove('a-la-izquierda'));
    const pisa = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    pildoras.forEach((p, i) => {
        if (!p) return;
        const mia = p.getBoundingClientRect();
        const otros = els.flatMap((el, k) => (k === i ? [] : [el, pildoras[k]].filter(Boolean)));
        if (otros.some((n) => pisa(mia, n.getBoundingClientRect()))) p.classList.add('a-la-izquierda');
    });
}

/**
 * Re-escala todos los marcadores emoji visibles según zoom y pantalla.
 * La llaman los dos listeners de zoom: 'zoom', en cada frame del gesto, y 'zoomend', al acabar.
 */
function reescalarMarcadoresEmoji() {
    const iconos = getIconoEscalado();

    // Los del trazado del elemento activo: el 📌 y el 🎯 de un tramo, o el 🎯 de una parada. Cada uno lleva su emoji
    // (_crearMarcadorDeRuta) y se vuelve a pintar a su tamaño de ahora, con su punto en su sitio.
    marcadoresParadas.forEach((marker) => {
        const el = marker.getElement();
        const emoji = el.dataset.emoji;
        if (!emoji) return;
        marker.setOffset(_pintarEmojiDeRuta(el, emoji, emoji === '📌' ? iconos.inicio : iconos.parada));
    });

    // El 🎯 de destino del botón de ubicación
    if (marcadorDestinoNavegacion) {
        marcadorDestinoNavegacion.setOffset(_pintarEmojiDeRuta(marcadorDestinoNavegacion.getElement(), '🎯', iconos.destino));
    }

    _ladoDeLosNumeros();
}

/**
 * Registra el listener de zoom para re-escalar elementos
 * Se llama automáticamente cuando se inicializa el mapa
 */
function registrarListenerZoom() {
    if (!_mapaInstance) return;

    // 'zoom' dispara en cada frame del gesto (pellizco o rueda), a diferencia de
    // 'zoomend' que solo dispara una vez al soltar. _calcularEscala() ya lee
    // mapa.getZoom() en vivo y su cache se invalida sola en cuanto el zoom cambia, así
    // que reescalarMarcadoresEmoji() da el tamaño correcto en cualquier punto del gesto.
    // El RAF evita re-renderizar el innerHTML de cada marcador más de una vez por frame
    // mientras 'zoom' dispara a mayor frecuencia que la pantalla.
    let _zoomRAF = null;
    _mapaInstance.on('zoom', () => {
        if (_zoomRAF !== null) return;
        _zoomRAF = requestAnimationFrame(() => {
            _zoomRAF = null;
            reescalarMarcadoresEmoji();
            // El marcador de posición propia se reescala en el MISMO frame que los emojis
            // de ruta: son los cinco de la misma familia (PANTALLA) y comparten curva, así
            // que deben moverse a la vez o la relación entre ellos daría saltos a mitad del
            // gesto. Las polylines, de la otra familia, se reescalan en 'zoomend'.
            reescalarMarcadorUsuario();
        });
    });

    // Al girar el mapa (el seguimiento del rumbo de la brújula), el 📌 y el 🎯 de un tramo cambian de sitio uno respecto
    // del otro en la pantalla: el lado de sus números se vuelve a mirar.
    _mapaInstance.on('rotate', _ladoDeLosNumeros);

    _mapaInstance.on('zoomend', () => {
        // Invalidar cache de escala
        _escalaCacheTerreno.timestamp = 0;
        _escalaCacheIcono.timestamp = 0;
        logger.debug(`[MAPA] Zoom cambiado a ${_mapaInstance.getZoom()}, escala terreno: ${getEscalaTerreno().toFixed(2)}, escala icono: ${getEscalaIcono().toFixed(2)}`);

        // Las dos líneas, con el grosor de este zoom: la del botón de ubicación, si está, y la del tramo, la única que se
        // guarda en rutasActivas (dibujarTramo()).
        const peso = getPolylineEscalado();
        polylineNavegacion?.grosor(peso.navegacion);
        rutasActivas.forEach((linea) => linea.grosor(peso.tramo));

        // Re-escalar marcadores emoji (📌🎯) según nuevo zoom y pantalla
        reescalarMarcadoresEmoji();

        // Y el marcador de posición propia (🛸/flecha), en los dos listeners igual que
        // los emojis de ruta: 'zoom' lo mantiene al día durante el gesto y este 'zoomend'
        // es la pasada final con el zoom ya asentado.
        reescalarMarcadorUsuario();
    });

    logger.debug('[MAPA] Listener de zoom registrado para escalado dinámico');
}

/**
 * Registra el listener que pausa el seguimiento automático de cámara en cuanto el
 * usuario arrastra el mapa a mano. 'dragstart' incluye `originalEvent` solo cuando
 * el gesto viene de verdad del usuario (ratón/táctil) — un `easeTo()`/`flyTo()`
 * programático (el propio seguimiento, o el zoom de cambio de parada/tramo) no lo
 * dispara con ese campo presente, así que no se pausa a sí mismo por error.
 * Retomar el seguimiento es responsabilidad del botón de recentrar (codigo-padre.html),
 * que llama a reactivarSeguimientoCamara().
 */
function _registrarSeguimientoCamara() {
    if (!_mapaInstance) return;
    _mapaInstance.on('dragstart', (e) => {
        if (e && e.originalEvent) {
            _camaraSiguiendoUsuario = false;
            logger.debug('[MAPA] Seguimiento de cámara pausado — arrastre manual detectado');
        }
    });
}

/**
 * Registra el listener que pausa el seguimiento de rumbo (rotación del mapa) en
 * cuanto el usuario gira el mapa a mano con el gesto de dos dedos. 'rotatestart'
 * incluye `originalEvent` solo cuando el gesto viene de verdad del usuario — un
 * `easeTo()`/`setBearing()` programático (el propio seguimiento) no lo dispara con
 * ese campo presente, así que no se pausa a sí mismo por error. Retomar el
 * seguimiento es responsabilidad del menú de modo de `#brujula-modo`
 * (`codigo-padre.html`), vía `activarSeguimientoRumbo()`.
 */
function _registrarSeguimientoRumbo() {
    if (!_mapaInstance) return;
    _mapaInstance.on('rotatestart', (e) => {
        if (e && e.originalEvent) {
            _camaraSiguiendoRumbo = false;
            _ponerModoRumbo(false);
            logger.debug('[MAPA] Seguimiento de rumbo pausado — giro manual detectado');
        }
    });
}

/**
 * Lo que «Seguir mi rumbo» le hace al mapa (decisión del usuario): con el modo, el tope de zoom es el de un elemento
 * (ZOOM_ACERCADO, 18, el mismo al que acerca la cámara de un cambio de parada) y el giro a mano, con dedos o ratón, está
 * apagado, porque la brújula se descalibraría; sin él, el tope es el del mapa (ZOOM_MAX) y el giro vuelve.
 * @param {boolean} activo
 */
function _ponerModoRumbo(activo) {
    if (!_mapaInstance) return;
    _mapaInstance.setMaxZoom(activo ? CONFIG.MAPA.ZOOM_ACERCADO : CONFIG.MAPA.ZOOM_MAX);
    if (activo) {
        _mapaInstance.touchZoomRotate.disableRotation();
        _mapaInstance.dragRotate.disable();
    } else {
        _mapaInstance.touchZoomRotate.enableRotation();
        _mapaInstance.dragRotate.enable();
    }
}

/**
 * Vuelta de «Seguir mi rumbo» tras un gesto que ha movido la cámara: a la posición del usuario (o donde esté, sin
 * posición), al zoom de un elemento y a su rumbo, con la animación de acercar de un cambio de parada
 * (ANIMACION_ACERCAR_MS); y la cámara vuelve a seguirle.
 */
function _volverAlRumbo() {
    if (!_mapaInstance) return;
    _camaraSiguiendoUsuario = true;
    const pos = estadoMapa.posicionUsuario;
    const c = _mapaInstance.getCenter();
    const centro = (pos?.lat && pos?.lng) ? aLngLat(pos) : [c.lng, c.lat];
    const rumbo = (compassActiva && _flechaGpsAnguloAcumulado !== null) ? _flechaGpsAnguloAcumulado : _mapaInstance.getBearing();
    void _animarCamara({ center: centro, zoom: CONFIG.MAPA.ZOOM_ACERCADO, bearing: rumbo }, CONFIG.MAPA.ANIMACION_ACERCAR_MS);
}

/**
 * Sigue los gestos del usuario sobre el mapa: dedos o ratón apretados (pointerdown en el mapa, hasta que se suelta el
 * último, esté donde esté) y la rueda (hasta ANIMACION_ACERCAR_MS después de su último movimiento). Mientras dura uno,
 * _gestoSobreElMapa. Al acabar, en «Seguir mi rumbo», si la cámara no está donde estaba al empezar el gesto (su centro,
 * su zoom o su rumbo) y no hay una animación de cámara de la app en marcha (estadoMapa.zoomEnCurso), _volverAlRumbo():
 * con los dedos, al levantarlos; con la rueda, pasado ese plazo. Un toque que no mueve nada no vuelve, y una animación de
 * la app en marcha (un cambio de parada) acaba donde la lleva ella.
 * Se compara la cámara, y no se mira el originalEvent del movestart: un golpe suelto de la rueda (el de un ratón) lo
 * acerca MapLibre desde un temporizador suyo, de 40 ms, y el movestart de ese acercamiento llega sin él (spec 268, RU-5).
 */
function _registrarGestosSobreElMapa() {
    if (!_mapaInstance) return;
    const contenedor = _mapaInstance.getCanvasContainer();
    const punteros = new Set();
    let rueda = null;
    // El centro, el zoom y el rumbo: la inclinación es siempre 0 (maxPitch, codigo-padre.html).
    const camara = () => {
        const c = _mapaInstance.getCenter();
        return [c.lng, c.lat, _mapaInstance.getZoom(), _mapaInstance.getBearing()].join();
    };
    let camaraAlEmpezar = null;
    const empezar = () => {
        if (!_gestoSobreElMapa) camaraAlEmpezar = camara();
        _gestoSobreElMapa = true;
    };
    const acabar = () => {
        if (punteros.size || rueda) return;
        if (!_gestoSobreElMapa) return;
        _gestoSobreElMapa = false;
        if (_camaraSiguiendoRumbo && !estadoMapa.zoomEnCurso && camara() !== camaraAlEmpezar) _volverAlRumbo();
    };
    contenedor.addEventListener('pointerdown', (e) => { punteros.add(e.pointerId); empezar(); }, true);
    const soltar = (e) => { if (punteros.delete(e.pointerId)) acabar(); };
    globalThis.addEventListener('pointerup', soltar, true);
    globalThis.addEventListener('pointercancel', soltar, true);
    contenedor.addEventListener('wheel', () => {
        empezar();
        clearTimeout(rueda);
        rueda = setTimeout(() => { rueda = null; acabar(); }, CONFIG.MAPA.ANIMACION_ACERCAR_MS);
    }, { capture: true, passive: true });
}

/**
 * Reactiva el seguimiento automático de cámara y recentra sobre la última posición GPS conocida: en el acto o, si hay una
 * animación de cámara de la app en marcha, al acabar ella — llamado por la opción "Centrar mapa en mi ubicación" del menú
 * de `#brujula-modo`. No toca el seguimiento de rumbo (ni el bearing actual) para nada — solo posición, tal como dice su
 * nombre.
 */
export function reactivarSeguimientoCamara() {
    _camaraSiguiendoUsuario = true;
    if (_mapaInstance) {
        _trasLaAnimacionDeCamara(() => {
            const pos = estadoMapa.posicionUsuario;
            if (pos?.lat && pos?.lng) _mapaInstance.easeTo({ center: aLngLat(pos), duration: 500 });
        });
    }
    logger.debug('[MAPA] Seguimiento de cámara reactivado');
}

/**
 * Activa el seguimiento de rumbo (el mapa rota para mantener el rumbo del usuario siempre "hacia arriba" en pantalla, como
 * la navegación de coche) y pone el bearing en el último rumbo conocido de la brújula sin esperar a la siguiente lectura:
 * en el acto o, si hay una animación de cámara de la app en marcha, al acabar ella. También reactiva el seguimiento de
 * posición: elegir un modo del menú es, en sí mismo, un "vuelve a seguirme" explícito, igual que pulsar "centrar" —
 * llamado por la opción "Seguir mi rumbo" del menú de `#brujula-modo`.
 */
export function activarSeguimientoRumbo() {
    _camaraSiguiendoRumbo = true;
    _camaraSiguiendoUsuario = true;
    _ponerModoRumbo(true);
    if (_mapaInstance) {
        _trasLaAnimacionDeCamara(() => {
            const pos = estadoMapa.posicionUsuario;
            const rumbo = (compassActiva && _flechaGpsAnguloAcumulado !== null) ? _flechaGpsAnguloAcumulado : 0;
            const opciones = { bearing: rumbo, zoom: CONFIG.MAPA.ZOOM_ACERCADO, duration: 500 };
            if (pos?.lat && pos?.lng) opciones.center = aLngLat(pos);
            _mapaInstance.easeTo(opciones);
        });
    }
    logger.debug('[MAPA] Seguimiento de rumbo activado');
}

/**
 * Desactiva el seguimiento de rumbo y fija el mapa a norte arriba (bearing 0): en el acto o, si hay una animación de cámara
 * de la app en marcha, al acabar ella; con _camaraSiguiendoRumbo ya en false, ningún otro sitio (ni el bucle de la
 * brújula) corregiría después un giro cortado a medias. También reactiva el seguimiento de posición, mismo motivo que
 * `activarSeguimientoRumbo()` — llamado por la opción "Norte fijo" del menú de `#brujula-modo`.
 */
export function desactivarSeguimientoRumbo() {
    _camaraSiguiendoRumbo = false;
    _camaraSiguiendoUsuario = true;
    _ponerModoRumbo(false);
    if (_mapaInstance) {
        _trasLaAnimacionDeCamara(() => {
            const pos = estadoMapa.posicionUsuario;
            const opciones = { bearing: 0, duration: 500 };
            if (pos?.lat && pos?.lng) opciones.center = aLngLat(pos);
            _mapaInstance.easeTo(opciones);
        });
    }
    logger.debug('[MAPA] Seguimiento de rumbo desactivado — norte fijo');
}

/**
 * Apunta en el padre (estado.gps.proximidadReal, que leen sus recordatorios) si la última lectura fiable está dentro del
 * círculo naranja del elemento activo. Es lo único del GPS del padre que escribe el mapa; lo demás lo escribe él:
 *  - El estado del sensor: `activo` lo pone activarGPS() en el mismo tick que watchPosition() devuelve el watchId, y lo
 *    quita _watchPositionError ante un error real (§11); `permisos` y `error`, activarGPS() y sus callbacks. Una copia desde
 *    el mapa los pisaría con cada posición recibida, y el guard de activarGPS() (`estado.gps.activo && estado.gps.watchId
 *    !== null`) dejaría de reconocer la vigilancia viva: la siguiente entrada en AVENTURA haría una activación completa
 *    —~6 s de interfaz congelada, medidos en uso real— y abriría un SEGUNDO watchPosition imposible de cancelar.
 *  - La última lectura (posicionUsuario), al recibirla. La copia del mapa es para dibujar y no siempre la tiene (un cambio
 *    de modo la vacía): copiarla dejaría al padre sin la suya (spec 252).
 * @param {boolean} dentro
 */
function _apuntarProximidadReal(dentro) {
    if (globalThis.estadoPadre?.gps) globalThis.estadoPadre.gps.proximidadReal = dentro;
}

/**
 * Inicializa el servicio del mapa.
 * @param {Object} mapaInstance - Instancia del mapa de MapLibre GL.
 * @returns {boolean} True si la inicialización fue exitosa.
 */
export function inicializarServicioMapa(mapaInstance) {
    // La instancia la crea codigo-padre.html (con las capas base de los tres modos ya definidas): este módulo
    // no crea mapas. Sin ella devuelve false y quien llama reintenta.
    if (mapaInstance) {
        _mapaInstance = mapaInstance;
        registrarListenerZoom(); // Habilitar escalado dinámico según zoom
        _registrarSeguimientoCamara(); // Pausar seguimiento de cámara al arrastrar el mapa a mano
        _registrarSeguimientoRumbo(); // Pausar seguimiento de rumbo al girar el mapa a mano
        _registrarGestosSobreElMapa(); // Mientras dura un gesto, ni la brújula ni el GPS mueven la cámara; y la vuelta del rumbo
        logger.info('Servicio de mapa inicializado correctamente (instancia recibida)');
        return true;
    }

    logger.warn('No se proporcionó instancia del mapa; espere a volver a llamar con la instancia');
    return false;
}

/**
 * El mapa vuelve a medir su caja.
 * @returns {Promise<boolean>} true si la ha medido
 */
export async function invalidarTamañoMapa() {
    if (!_mapaInstance) {
        logger.warn('No se puede invalidar el tamaño: mapa no inicializado');
        return false;
    }
    try {
        _mapaInstance.resize();
        logger.debug('Tamaño del mapa invalidado correctamente');
        return true;
    } catch (error) {
        logger.error('Error al invalidar tamaño del mapa:', error);
        return false;
    }
}

/**
 * Centra el mapa en un punto, con un zoom: es lo que hace el botón de ubicación. Va con la animación de cámara de la app
 * (_animarCamara), y por eso el giro de «Seguir mi rumbo» no la corta a medias; si hay otra en marcha, al acabar ella.
 * @param {{lat: number, lng: number}} centro
 * @param {number} zoom
 * @returns {boolean} true si el mapa va a ese punto
 */
export function setMapView(centro, zoom) {
    if (!_mapaInstance) {
        logger.warn('[funciones-mapa] setMapView: el mapa no está inicializado');
        return false;
    }
    const { valido, error } = validarCoordenadas(centro);
    if (!valido) {
        logger.warn(`[funciones-mapa] setMapView: el centro no vale: ${error}`, centro);
        return false;
    }
    _trasLaAnimacionDeCamara(() => {
        void _animarCamara({ center: aLngLat(centro), zoom }, CONFIG.MAPA.ANIMACION_UBICACION_MS);
    });
    return true;
}

/**
 * Verifica si el servicio del mapa está inicializado
 * @returns {boolean} - True si el servicio está inicializado
 */
export function isMapInitialized() {
    return _mapaInstance !== null;
}

/** La opacidad de la línea azul de un tramo: con la que se dibuja y con la que vuelve a enseñarse (_revelarNavegacion). */
const OPACIDAD_DEL_TRAMO = 0.7;

/**
 * Dibuja un tramo específico en el mapa: la línea azul del tramo activo, el único trazado
 * de ruta que la app dibuja (la otra polyline, la verde de puntos, la crea
 * dibujarPolylineNavegacion() para el botón de ubicación).
 * @param {Object} tramo - Objeto tramo con inicio, fin y waypoints.
 * @returns {Object} La línea (lineaDebajoDeLosNombres, js/estilos-mapa.js).
 */
function dibujarTramo(tramo) {
    try {
        if (!tramo?.inicio || !tramo?.fin) {
            throw new Error('Datos del tramo incompletos.');
        }

        for (const extremo of [tramo.inicio, tramo.fin]) {
            const { valido, error } = validarCoordenadas(extremo);
            if (!valido) throw new Error(`Un extremo del tramo no vale: ${error}`);
        }

        const puntos = puntosDelCamino(tramo);

        if (!_mapaInstance) {
            throw new Error('Mapa no inicializado');
        }

        // Usar valores escalados según pantalla y zoom. Con el borde blanco de la muestra elegida por el usuario (la línea
        // de navegación, la verde de puntos, va sin él: «sólo los puntos verdes»).
        return lineaDebajoDeLosNombres(_mapaInstance, puntos.map(({ lat, lng }) => [lat, lng]), {
            'line-color': '#3388ff', 'line-width': getPolylineEscalado().tramo, 'line-opacity': OPACIDAD_DEL_TRAMO,
        }, { borde: BORDE_DE_LINEA });
    } catch (error) {
        logger.error('Error al dibujar tramo:', error);
        return null;
    }
}

/**
 * Actualiza la orientación de la flecha según la brújula del dispositivo.
 *
 * iOS devuelve webkitCompassHeading: 0=N, YA en sentido horario y ya compensado
 * respecto al norte real (compensación de inclinación incluida por el propio SO)
 * — se usa tal cual, esta rama no se toca.
 *
 * Android (y el resto de navegadores) solo devuelven alpha/beta/gamma en crudo,
 * sin compensar. `rumbo = 360 - alpha` (fórmula anterior) es la conversión
 * correcta ÚNICAMENTE cuando el móvil está plano, pantalla hacia arriba (beta≈0)
 * — exactamente la postura que NADIE usa para caminar mirando un mapa. Sujeto
 * en vertical (beta≈90°, la forma real de uso de esta app), alpha por sí solo ya
 * no representa hacia dónde mira el usuario: la fórmula plana ignoraba la
 * inclinación real del dispositivo, dando un rumbo esencialmente arbitrario según
 * el ángulo exacto con el que cada uno sostiene el móvil — reporte de campo:
 * "según el momento, dice que miro al este o al oeste estando quieto mirando al
 * norte", y no se corrige al dejar el móvil inmóvil (no es ruido puntual, es un
 * cálculo sistemáticamente equivocado para esa postura).
 *
 * Fórmula general (verificada dos veces): se calcula hacia dónde apunta el eje
 * -Z del dispositivo (la "parte trasera", la dirección en la que efectivamente
 * mira el usuario al sostenerlo frente a sí — no el borde superior, que con el
 * móvil vertical apunta al cielo y no informa de ningún rumbo horizontal) tras
 * aplicar la rotación intrínseca Z-X'-Y'' (alpha-beta-gamma) que especifica el
 * propio W3C. La matriz de rotación usada aquí se verificó término a término
 * contra Full-Tilt (github.com/adtile/Full-Tilt, de richtr, coautor de la
 * especificación W3C DeviceOrientation) antes de aplicarla. Con beta=90°
 * (vertical) y gamma=0, esta fórmula general se reduce exactamente a
 * `360 - alpha` — no contradice la fórmula anterior, la generaliza a cualquier
 * inclinación real en vez de asumir siempre "plano".
 *
 * Caso límite verificado aparte: el vector "parte trasera" se degenera (pierde
 * toda componente horizontal) precisamente cuando el móvil vuelve a estar plano
 * — el mismo caso donde el vector "borde superior" (fórmula anterior) SÍ es
 * fiable. Los dos vectores son complementarios por construcción (con la misma
 * matriz: magnitud horizontal de uno = cos(beta), del otro = √(1-(cos(beta)·
 * cos(gamma))²) — nunca ambos cerca de cero a la vez salvo gamma≈90° con
 * beta≈0, un "de canto" que ni se sostiene ni se camina así). Se calculan
 * ambos y se usa el que tenga mayor componente horizontal en cada lectura, sin
 * un umbral arbitrario que pudiera dar un salto brusco al cruzarlo.
 *
 * Si beta/gamma no vienen informados (algún navegador antiguo sin esos campos),
 * se cae de vuelta a la fórmula plana original — más fiable que asumir 0° de
 * inclinación, que degeneraría el cálculo general a un rumbo constante sin
 * sentido en vez de a un fallback intencional.
 */
function actualizarOrientacionFlecha(event) {
    let heading;
    if (event.webkitCompassHeading != null) {
        heading = event.webkitCompassHeading;
    } else if (event.alpha != null && event.beta != null && event.gamma != null) {
        const gr = Math.PI / 180;
        const a = event.alpha * gr, b = event.beta * gr, g = event.gamma * gr;
        const ca = Math.cos(a), sa = Math.sin(a);
        const cb = Math.cos(b), sb = Math.sin(b);
        const cg = Math.cos(g), sg = Math.sin(g);

        // Vector "parte trasera" (-Z local), fiable con el móvil vertical (beta≈90°).
        const vxTrasera = -(ca * sg + sa * sb * cg); // Este
        const vyTrasera = -(sa * sg - ca * sb * cg); // Norte
        const magTrasera = vxTrasera * vxTrasera + vyTrasera * vyTrasera;

        // Vector "borde superior" (+Y local, la fórmula anterior generalizada a
        // cualquier beta/gamma), fiable con el móvil plano (beta≈0°).
        const vxSuperior = -sa * cb; // Este
        const vySuperior = ca * cb;  // Norte
        const magSuperior = vxSuperior * vxSuperior + vySuperior * vySuperior;

        // El más fiable en esta lectura es el que tenga mayor componente horizontal.
        const [vx, vy] = magTrasera >= magSuperior ? [vxTrasera, vyTrasera] : [vxSuperior, vySuperior];
        heading = (Math.atan2(vx, vy) * (180 / Math.PI) + 360) % 360;
    } else if (event.alpha != null) {
        heading = (360 - event.alpha) % 360;
    }
    if (heading == null) return;
    // Rotar la flecha GPS en tiempo real sin recrear el marcador. El valor NO se guarda
    // en ninguna variable de modulo: el unico estado que sobrevive entre lecturas es
    // `_flechaGpsAnguloAcumulado`, que es el suavizado y el que lee todo lo demas. Tener
    // ademas una copia del valor crudo daba dos fuentes para el mismo dato, y la copia
    // no la leia nadie.
    actualizarRotacionFlechaGPS(heading);
}

/**
 * Delta angular más corto entre dos ángulos, en (-180, 180] — evita que rotate()
 * gire por el camino largo al cruzar el límite 0°/360°.
 */
function _anguloDeltaCorto(actual, objetivo) {
    let diff = (objetivo - actual) % 360;
    if (diff > 180) diff -= 360;
    if (diff <= -180) diff += 360;
    return diff;
}

/**
 * Convierte un rumbo real (0=norte, sentido horario, referenciado al norte
 * geográfico) en el ángulo de rotación CSS correcto para pantalla, restando
 * el bearing actual del mapa. `rotate()` en CSS es siempre relativo a la
 * pantalla, nunca al norte — con el mapa en su orientación por defecto
 * (bearing 0) da igual, pero en cuanto el usuario gira el mapa a mano (gesto
 * de dos dedos, posible desde siempre, nunca bloqueado), "arriba en pantalla"
 * deja de significar "norte" y la flecha, sin este ajuste, apunta con un
 * desfase exactamente igual al bearing del mapa — en el caso límite de un
 * giro de ~180° (p.ej. reorientar el mapa hacia un punto que queda al sur),
 * se ve apuntando literalmente al lado contrario de hacia donde mira el
 * usuario. Confirmado en campo.
 */
function _rumboEnPantalla(heading) {
    const bearing = _mapaInstance ? _mapaInstance.getBearing() : 0;
    return heading - bearing;
}

/**
 * Actualiza solo el CSS transform de la flecha GPS (no recrea el marcador).
 * DeviceOrientationEvent llama a esta función indirectamente hasta 30 veces/segundo;
 * el sensor de rumbo es ruidoso (sobre todo en Android bajo techo), así que aquí se
 * aplican tres correcciones para evitar una flecha "loca": (1) suavizado exponencial,
 * solo se aplica una fracción del salto detectado en vez del valor crudo; (2) ángulo
 * acumulado sin acotar a 0-360, para que la CSS transition siempre gire por el camino
 * corto en vez de dar la vuelta larga al cruzar 359°→0°; (3) throttle a ~10Hz, ya que
 * escribir al DOM a 30Hz no aporta nada visible con una transition de 0.3s.
 */
function actualizarRotacionFlechaGPS(heading) {
    if (!marcadorUsuarioGPS) return;
    const el = marcadorUsuarioGPS.getElement();
    if (!el) return;
    const div = el.querySelector('.gps-arrow-heading');
    if (!div) return;

    const ahora = Date.now();
    if (ahora - _flechaGpsUltimaEscritura < 100) return;
    _flechaGpsUltimaEscritura = ahora;

    if (_flechaGpsAnguloAcumulado === null) {
        _flechaGpsAnguloAcumulado = heading;
    } else {
        const delta = _anguloDeltaCorto(_flechaGpsAnguloAcumulado, heading);
        _flechaGpsAnguloAcumulado += delta * 0.25;
    }

    div.style.transform = `translate(-50%,-50%) rotate(${_rumboEnPantalla(_flechaGpsAnguloAcumulado)}deg)`;

    // Seguimiento de rumbo: el mapa gira para mantener este mismo ángulo (ya
    // suavizado) siempre hacia arriba en pantalla. setBearing() sin animación, no
    // easeTo() — el suavizado exponencial de arriba ya da fluidez a ~10Hz; añadir
    // una segunda capa de easing encima produciría retraso/rebote, no más suavidad.
    // Mientras dura una animación de cámara de la app (estadoMapa.zoomEnCurso) no gira: setBearing() de MapLibre corta
    // cualquier animación en marcha, y el cambio de parada se quedaría a medio camino. Al acabar, la lectura siguiente gira.
    if (_camaraSiguiendoRumbo && _mapaInstance && !estadoMapa.zoomEnCurso && !_gestoSobreElMapa) {
        _mapaInstance.setBearing(_flechaGpsAnguloAcumulado);
    }
}

/**
 * Activa la brújula del dispositivo para rotar la flecha GPS en tiempo real.
 * En iOS 13+ solicita permiso explícito (requiere gesto del usuario previo).
 *
 * 'deviceorientationabsolute' (Chrome/Android) se prefiere sobre 'deviceorientation'
 * cuando el navegador la soporta: por definición solo entrega valores de alpha ya
 * referenciados al norte real. 'deviceorientation' normal puede entregar alpha
 * relativo a la orientación que tuviera el móvil al cargar la página (sin relación
 * con el norte) — el propio evento trae un flag `absolute` para distinguirlo, pero
 * muchos navegadores lo dejan sin definir incluso cuando el valor SÍ es fiable, así
 * que exigirlo rechazaría lecturas válidas en vez de filtrar las malas. Preferir el
 * evento dedicado evita ese dilema en los navegadores que lo ofrecen.
 */
async function activarBrujula() {
    if (compassActiva) return;
    try {
        if (typeof DeviceOrientationEvent !== 'undefined' &&
            typeof DeviceOrientationEvent.requestPermission === 'function') {
            const permiso = await DeviceOrientationEvent.requestPermission();
            if (permiso !== 'granted') {
                logger.warn('[brujula] Permiso denegado — la flecha no rotará con el móvil');
                return;
            }
        }
        if (typeof DeviceOrientationEvent !== 'undefined') {
            _brujulaEventoActivo = ('ondeviceorientationabsolute' in globalThis) ? 'deviceorientationabsolute' : 'deviceorientation';
            globalThis.addEventListener(_brujulaEventoActivo, actualizarOrientacionFlecha);
            compassActiva = true;
            logger.info(`[brujula] Activada (${_brujulaEventoActivo}) — flecha GPS rota en tiempo real`);
        }
    } catch (e) {
        logger.warn('[brujula] No disponible:', e);
    }
}

function desactivarBrujula() {
    if (!compassActiva) return;
    globalThis.removeEventListener(_brujulaEventoActivo || 'deviceorientation', actualizarOrientacionFlecha);
    compassActiva = false;
    logger.info('[brujula] Desactivada');
}

/**
 * Getter de solo lectura de `compassActiva` — usado por `codigo-padre.html` para
 * detectar si "Seguir mi rumbo" se quedó "encendido" sin brújula real detrás (permiso
 * denegado en iOS, o `DeviceOrientationEvent` no soportado) y revertir sola la opción
 * a "Norte fijo" en vez de dejar el icono del menú mintiendo sobre un modo ya muerto.
 */
export function brujulaEstaActiva() {
    return compassActiva;
}

/**
 * Si quedó una petición de cambio de parada encolada mientras la anterior estaba en
 * curso (cambioParadaEnCurso, en manejarCambiarParada), la procesa ahora. La llama quien lo
 * libera: el finally de completarCambioParada.
 */
function _procesarSiguienteEnCola() {
    const siguiente = estadoMapa._cambioParadaEncolado;
    if (!siguiente) return;
    estadoMapa._cambioParadaEncolado = null;
    logger.info('[funciones-mapa] Procesando cambio de parada que quedó encolado');
    void manejarCambiarParada(siguiente);
}

/**
 * Maneja el cambio de parada en la navegación: busca la entrada del elemento en la tabla de la aventura y lo aplica
 * (completarCambioParada). Nunca rechaza: un fallo se dice aquí, y a quien lo pidió si es otro frame.
 * @param {Object} mensaje - Mensaje con datos de la nueva parada
 * @param {string} mensaje.origen - Origen del mensaje
 * @param {Object} mensaje.datos - Datos de la parada
 * @param {string} mensaje.datos.idPunto - El número de punto del elemento: el id de su entrada en AVENTURA_PARADAS
 */
async function manejarCambiarParada(mensaje) {
    const logPrefix = `[NAVEGACION.CAMBIAR_PARADA][${mensaje.origen}]`;

    try {
        const { idPunto } = mensaje.datos || {};

        logger.info(`${logPrefix} Procesando cambio de parada`, { datos: mensaje.datos });

        if (!idPunto) {
            throw new Error('Número de punto (idPunto) no especificado');
        }

        // Validar que el mapa esté inicializado
        if (!_mapaInstance) {
            throw new Error('Mapa no inicializado');
        }

        // Con un cambio en curso, el nuevo no se descarta: se guarda como "siguiente" y se procesa en
        // cuanto el de ahora acaba (_procesarSiguienteEnCola). Una llegada real puede coincidir con la
        // animación de la anterior, y sin esto se perdería sin dejar rastro visual (marcador/polyline
        // que nunca se actualizarían).
        if (estadoMapa.cambioParadaEnCurso) {
            logger.warn(`${logPrefix} Ya hay un cambio de parada en curso (${estadoMapa.cambioParadaEnCurso}): el de ${idPunto} espera su turno`);
            estadoMapa._cambioParadaEncolado = mensaje;
            return;
        }

        // Lazy-init: si AVENTURA_PARADAS está vacío pero los datos ya están cargados, poblarlo ahora
        if (!globalThis.AVENTURA_PARADAS?.length && globalThis.__vv_DATOS_AVENTURAS && globalThis.aventuraSeleccionada) {
            const _lazyCoords = globalThis.__vv_DATOS_AVENTURAS?.[globalThis.aventuraSeleccionada]?.coordenadas;
            if (_lazyCoords?.length) {
                globalThis.AVENTURA_PARADAS = _lazyCoords;
                logger.warn(`${logPrefix} AVENTURA_PARADAS lazy-init: ${_lazyCoords.length} elementos para ${globalThis.aventuraSeleccionada}`);
            }
        }

        logger.debug(`${logPrefix} 🔍 Buscando parada ${idPunto}`);
        logger.debug(`${logPrefix} 🔍 AVENTURA_PARADAS tiene ${globalThis.AVENTURA_PARADAS?.length || 0} elementos`);
        // La entrada del elemento en AVENTURA_PARADAS, por su única columna de id, `.id`, que es su número de punto.
        const paradaBase = globalThis.AVENTURA_PARADAS?.find((p) => p.id === idPunto);

        logger.debug(`${logPrefix} 🔍 Resultado búsqueda: ${paradaBase ? 'ENCONTRADA' : 'NO ENCONTRADA'}`);
        if (paradaBase) {
            logger.debug(`${logPrefix} 🔍 Parada encontrada:`, { id: paradaBase.id, tipo: paradaBase.tipo });
        }

        if (!paradaBase) {
            throw new Error(`Parada ${idPunto} no encontrada en datos base (AVENTURA_PARADAS tiene ${globalThis.AVENTURA_PARADAS?.length || 0} elementos)`);
        }

        // Las coordenadas son las de esa entrada, en la tabla de la aventura que el padre ya tiene (AVENTURA_PARADAS): en este
        // mismo window, sin pedírselas a ningún hijo.
        await completarCambioParada(paradaBase);

    } catch (error) {
        logger.error(`${logPrefix} Error al procesar cambio de parada: ${error.message}`, error);

        // Solo a otro frame: el cambio que decide el propio padre no espera respuesta, y enviársela por el bus no saldría.
        if (mensaje.origen && mensaje.origen !== 'padre') {
            bus.enviarMensaje({
                destino: mensaje.origen,
                tipo: TIPOS_MENSAJE.SISTEMA.ERROR,
                datos: {
                    codigo: 'ERROR_CAMBIO_PARADA',
                    mensaje: error.message
                }
            });
        }
    }
}

/**
 * Aplica el cambio al elemento de esa entrada: quita del mapa lo del anterior, dibuja lo suyo, lleva la cámara y lo apunta
 * como el actual. ÚNICO PUNTO de zoom en toda la app — ni padre ni hijo hacen zoom por su cuenta.
 * @param {Object} entrada - La del elemento en AVENTURA_PARADAS: una parada trae .coordenadas; un tramo, .inicio, .fin y
 *   .waypoints. Que cada una traiga las suyas lo comprueba npm run verificar-datos.
 */
async function completarCambioParada(entrada) {
    const logPrefix = '[COMPLETAR_CAMBIO_PARADA]';
    const idPunto = entrada.id;
    const esTramo = entrada.tipo === 'tramo';
    // A dónde va la cámara: al punto de una parada, o al inicio de un tramo.
    const destino = esTramo ? entrada.inicio : entrada.coordenadas;

    estadoMapa.cambioParadaEnCurso = idPunto;
    try {
        // Reconfirmación del mismo elemento ya activo — p.ej. el padre reenvía CAMBIO_PARADA
        // para restaurar el estado de hijo2 tras una recarga por heartbeat perdido
        // (_vv_afterHijoListo, codigo-padre.html). Ese reenvío solo necesita re-sincronizar
        // hijo2 (su propio DOM sí se perdió al recargar) — el mapa del padre nunca se
        // recargó, sigue teniendo todo correcto. Sin este guard se re-ejecutaría todo el
        // reset de abajo (zoom, marcadores, limpieza de la polyline manual) para un elemento
        // que no ha cambiado de verdad.
        if (estadoMapa.paradaActual === idPunto) {
            logger.info(`${logPrefix} Reconfirmación de ${idPunto} (ya es el elemento activo) — sin resetear visual`);
            return;
        }

        logger.info(`${logPrefix} ⚡ Completando cambio de parada ${idPunto} (${destino.lat}, ${destino.lng})`);

        // Fuera el trazado del elemento anterior, y la línea del botón de ubicación con su 🎯, que iba hacia él:
        // limpiarPolylineNavegacion() solo se dispara por cercanía real al camino o al punto
        // (procesarPosicionGPSParaAventura), así que si el usuario pidió ubicación para un
        // elemento y avanza al siguiente sin llegar nunca a estar cerca, esa línea y el 🎯
        // quedarían huérfanos en el mapa indefinidamente.
        _quitarElTrazado();
        limpiarPolylineNavegacion();

        // Los dibujos de los monumentos sacan antes de lejos los de la ruta: si la tabla de la aventura ha llegado o ha
        // cambiado desde que se pusieron, se les dice.
        _ponerAlDiaLaRutaDeLosDibujos();

        // El trazado nuevo nace a la vista, en los dos modos, sea parada o tramo, esté el usuario cerca o lejos de verdad
        // (§4.7d). La única forma de ocultarlo es pulsar btn-ubicacion, también mientras la cámara se acerca: desde aquí, este
        // cambio no lo vuelve a enseñar.
        const iconos = getIconoEscalado();
        const numeros = numerosDelId(idPunto);
        if (esTramo) {
            // La línea azul, con el 📌 en su inicio y el 🎯 en su fin, cada uno con su número.
            const linea = dibujarTramo(entrada);
            if (linea) rutasActivas.push(linea);
            marcadoresParadas.push(_crearMarcadorDeRuta(entrada.inicio, '📌', iconos.inicio,
                { className: 'tramo-inicio-icon', zIndex: 600, numero: _numeroDeRuta(numeros?.salida) }));
            marcadoresParadas.push(_crearMarcadorDeRuta(entrada.fin, '🎯', iconos.parada,
                { className: 'tramo-fin-icon', zIndex: 600, numero: _numeroDeRuta(numeros?.llegada) }));
        } else {
            // El 🎯 en su punto, con su número.
            marcadoresParadas.push(_crearMarcadorDeRuta(destino, '🎯', iconos.parada,
                { className: 'custom-marker-emoji', title: idPunto, zIndex: 600, numero: _numeroDeRuta(numeros?.numeros) }));
        }
        _ladoDeLosNumeros();

        // ============================================================
        // ZOOM: sin elemento anterior, acercar; con él, alejar y acercar (2,5 s, CONFIG.MAPA)
        // ============================================================

        const { ZOOM_INICIAL, ZOOM_ACERCADO, ANIMACION_ALEJAR_MS, ANIMACION_ACERCAR_MS } = CONFIG.MAPA;
        const tieneParadaAnterior = !!estadoMapa.paradaActual;
        const generacion = estadoMapa.generacionCamara;

        // Sin elemento anterior, un acercamiento (ANIMACION_ACERCAR_MS) al destino hasta ZOOM_ACERCADO. Con él, antes, el
        // alejamiento (ANIMACION_ALEJAR_MS) que encuadra a la vez el centro de la vista que había y el destino (_encuadreAlejado).
        // Primero espera a la vuelta a la vista por defecto de un cambio de modo; si llega otro cambio de modo a medias,
        // devuelve false y el cambio de parada se para ahí.
        const alejarYAcercar = async () => {
            await estadoMapa.animacionCamara;
            if (generacion !== estadoMapa.generacionCamara) return false;
            if (tieneParadaAnterior) {
                const centro = _mapaInstance.getCenter();
                await _animarCamara(_encuadreAlejado({ lat: centro.lat, lng: centro.lng }, destino, ZOOM_INICIAL), ANIMACION_ALEJAR_MS);
                if (generacion !== estadoMapa.generacionCamara) return false;
            }
            await _animarCamara({ center: aLngLat(destino), zoom: ZOOM_ACERCADO }, ANIMACION_ACERCAR_MS);
            return generacion === estadoMapa.generacionCamara;
        };

        logger.info(`${logPrefix} 🎬 Zoom hacia ${idPunto} (${tieneParadaAnterior ? 'alejar y acercar' : 'acercar'})`);
        if (!(await alejarYAcercar())) {
            logger.info(`${logPrefix} Un cambio de modo a medias: el cambio a ${idPunto} se para`);
            return;
        }

        // El cartel «Ha llegado» (el del inicio de la aventura y el de la parada a la que se llega
        // andando desde otra; a los demás puntos los nombra marcarParadaCompletada() al completarse
        // el anterior) no sale aquí, al activarse el elemento: sale con la llegada, cuando entra en
        // su ficha (_hdl_NAVEGACION_LLEGADA_DETECTADA, en el padre).

        estadoMapa.paradaActual = idPunto;

        logger.info(`${logPrefix} Cambio de parada completado exitosamente`);
    } finally {
        // También con un fallo, que dice quien la llama.
        estadoMapa.cambioParadaEnCurso = null;
        _procesarSiguienteEnCola();
    }
}

/**
 * Ocultan y vuelven a enseñar el trazado del elemento activo, entero: lo oculta la línea del botón de ubicación
 * (dibujarPolylineNavegacion) y lo vuelve a enseñar la lectura que la quita (procesarPosicionGPSParaAventura).
 *
 * Un marcador se quita del mapa y se vuelve a añadir, en vez de jugar con su opacidad CSS: el que no está en el mapa no
 * puede renderizarse por ningún camino — ni una animación, ni reescalarMarcadoresEmoji() reescribiendo su innerHTML en el
 * siguiente zoom, ni ningún otro código que toque el elemento pueden "revivir" algo que MapLibre ya no está dibujando. Con
 * opacity:0, en el móvil del usuario el marcador se seguía viendo aunque la opacity leída de vuelta era correcta; la causa
 * no llegó a confirmarse.
 */
function _ocultarNavegacion() {
    rutasActivas.forEach((linea) => _opacidadDeLaLinea(linea, 0));
    marcadoresParadas.forEach((marcador) => marcador.remove());
    logger.debug(`[funciones-mapa] Trazado del elemento oculto (líneas: ${rutasActivas.length}, marcadores: ${marcadoresParadas.length})`);
}

function _revelarNavegacion() {
    rutasActivas.forEach((linea) => _opacidadDeLaLinea(linea, OPACIDAD_DEL_TRAMO));
    marcadoresParadas.forEach((marcador) => marcador.addTo(_mapaInstance));
    logger.debug(`[funciones-mapa] Trazado del elemento a la vista (líneas: ${rutasActivas.length}, marcadores: ${marcadoresParadas.length})`);
}

/**
 * Función de diagnóstico GPS para debugging
 * @returns {Object} Información de diagnóstico GPS
 */
export async function diagnosticarGPS() {
    // Cada campo, de su dueño: el estado del sensor (activo, permisos y error) lo escriben activarGPS() y sus
    // callbacks en el padre; la posición, la precisión y la última ubicación, el mapa al procesar cada lectura.
    // «Activo» es la misma condición que usa el guard de activarGPS(): `activo` y un `watchId`.
    const gpsDelPadre = globalThis.estadoPadre?.gps;
    if (!gpsDelPadre) logger.error('[GPS.DIAGNOSTICO] Sin globalThis.estadoPadre.gps: el estado del sensor sale vacío');
    const diagnostico = {
        timestamp: new Date().toISOString(),
        navegador: {
            userAgent: navigator.userAgent,
            geolocationSoportada: !!navigator.geolocation,
            permisosSoportados: !!navigator.permissions,
            protocolo: location.protocol,
            hostname: location.hostname,
            esHttps: location.protocol === 'https:',
            esLocalhost: location.hostname === 'localhost' || location.hostname === '127.0.0.1'
        },
        gpsEstado: {
            activo: Boolean(gpsDelPadre?.activo && gpsDelPadre.watchId !== null && gpsDelPadre.watchId !== undefined),
            posicionUsuario: estadoMapa.posicionUsuario,
            gpsPermisos: gpsDelPadre?.permisos ?? null,
            gpsError: gpsDelPadre?.error ?? null,
            gpsPrecision: estadoMapa.gpsPrecision,
            ultimaUbicacion: estadoMapa.ultimaUbicacion
        }
    };

    // Verificar permisos actuales (sin la API de permisos, no hay nada que contar)
    try {
        const permiso = await consultarPermisoGeolocalizacion();
        if (permiso) {
            diagnostico.permisosActuales = {
                estado: permiso.state,
                concedido: permiso.state === 'granted',
                denegado: permiso.state === 'denied',
                prompt: permiso.state === 'prompt'
            };
        }
    } catch (error) {
        diagnostico.permisosActuales = { error: error.message };
    }

    // Intentar obtener ubicación actual para test
    if (navigator.geolocation) {
        try {
            const posicion = await pedirPosicionPuntual({ plazoMs: ajustarTimeoutPorConexion(15000) }); // 15 s de base, para la primera carga
            diagnostico.testUbicacion = {
                exito: true,
                lat: posicion.coords.latitude,
                lng: posicion.coords.longitude,
                accuracy: posicion.coords.accuracy,
                timestamp: posicion.timestamp
            };
        } catch (error) {
            diagnostico.testUbicacion = {
                exito: false,
                error: error.message,
                codigo: error.code
            };
        }
    }

    logger.info('[GPS.DIAGNOSTICO]', diagnostico);
    return diagnostico;
}

/**
 * Vacía el mapa: quita el trazado del elemento que había, y se queda sin elemento y sin posición. Lo demás que la app pinta no
 * se quita aquí: la flecha y el círculo naranja los cambia la lectura siguiente (actualizarMarcadorUsuario), y la línea verde
 * de la ubicación y su 🎯, limpiarPolylineNavegacion(), que llama el padre al entrar en CASA.
 *
 * El sensor no se toca: es del padre, y watchPosition() no se detiene al cambiar de modo (§2.6 de GUIA-COMPLETA; el modo
 * decide qué se hace con cada lectura, no si el sensor corre). Un `activo` en false con la vigilancia viva haría que el
 * guard de activarGPS() no la reconociera (_apuntarProximidadReal cuenta lo que pasa entonces).
 */
function _vaciarElMapa() {
    _quitarElTrazado();
    estadoMapa.paradaActual = null;
    estadoMapa.posicionUsuario = null;
    _apuntarProximidadReal(false);
    logger.info('[funciones-mapa] Mapa vaciado');
}

/**
 * Maneja el cambio de modo del sistema (casa/aventura).
 * @param {Object} mensaje - Mensaje con datos del cambio de modo
 */
async function manejarCambioModoMapa(mensaje) {
    const logPrefix = `[SISTEMA.CAMBIO_MODO][${mensaje.origen}]`;

    try {
        logger.info(`${logPrefix} Procesando cambio de modo`, { datos: mensaje.datos });

        // El modo llega comprobado: lo comprueba al entrar _hdl_SISTEMA_CAMBIO_MODO (codigo-padre.html), el único que
        // llama a esta función.
        const { modo } = mensaje.datos;

        logger.info(`${logPrefix} Cambiando modo: ${estadoMapa.modo} → ${modo}`);

        // El GPS no es del mapa: lo pide el cambio de modo del padre al pasar a AVENTURA, y en CASA sigue encendido, sin
        // comprobar distancias.

        sincronizarModoMapa(modo);
        _vaciarElMapa();

        // La vista vuelve al centro y al zoom por defecto: en CASA en ANIMACION_ALEJAR_MS + ANIMACION_ACERCAR_MS (2,5 s); en
        // AVENTURA en ANIMACION_ALEJAR_MS, porque detrás llega el acercamiento al primer elemento, que la espera
        // (completarCambioParada) y suma los 2,5 s. Sin esperar aquí: el cambio de modo sigue mientras la cámara se mueve.
        // Un cambio de parada que estuviera a medias se para (generacionCamara).
        estadoMapa.generacionCamara++;
        if (_mapaInstance) {
            const { CENTRO_DEFECTO, ZOOM_INICIAL, ANIMACION_ALEJAR_MS, ANIMACION_ACERCAR_MS } = CONFIG.MAPA;
            const duracion = modo === MODOS.AVENTURA ? ANIMACION_ALEJAR_MS : ANIMACION_ALEJAR_MS + ANIMACION_ACERCAR_MS;
            void _animarCamara({ center: aLngLat(CENTRO_DEFECTO), zoom: ZOOM_INICIAL }, duracion);
            logger.info(`${logPrefix} La vista vuelve al centro y al zoom por defecto (${ZOOM_INICIAL}) en ${duracion} ms`);
        }

        logger.success(`${logPrefix} Cambio de modo completado exitosamente: ${modo}`);

    } catch (error) {
        logger.error(`${logPrefix} Error procesando cambio de modo:`, error);

        // A hijo5, si el cambio lo pide él. Si lo despacha el propio padre ('padre'), queda en este registro: el bus no manda
        // un mensaje a su propio marco.
        if (mensaje?.origen && mensaje.origen !== 'padre') {
            bus.enviarMensaje({
                tipo: TIPOS_MENSAJE.SISTEMA.ERROR,
                destino: mensaje.origen,
                datos: {
                    codigo: 'ERROR_CAMBIO_MODO_MAPA',
                    mensaje: error.message
                }
            });
        }
    }
}

// Pone el modo del mapa (estadoMapa.modo): es el único sitio que lo escribe. La llaman manejarCambioModoMapa y
// _hdl_SISTEMA_CAMBIO_MODO cuando el cambio es la reanudación de una sesión (restaurado:true).
//
// En la reanudación va en lugar de manejarCambioModoMapa(), que además vacía el mapa y devuelve la vista al centro y al zoom
// por defecto: la página acaba de cargar y en el mapa no hay nada que vaciar, y el elemento restaurado se dibuja
// inmediatamente después, con su propio flyTo, así que resetear la cámara solo metería un salto visible entre medias. Sin
// ella, estadoMapa.modo se quedaría en su valor de arranque ('casa'), y la vigilancia del trazado y de la llegada de
// procesarPosicionGPSParaAventura(), que exige AVENTURA, no correría nunca.
// El modo llega comprobado: lo comprueba al entrar _hdl_SISTEMA_CAMBIO_MODO.
export function sincronizarModoMapa(modo) {
    estadoMapa.modo = modo;
}

// Ningún mensaje del bus llega a este módulo: los atiende el padre, que lo llama por globalThis.funcionesMapa (más abajo).
// Registrar aquí uno de sus tipos dejaría fuera el del padre: el bus se queda con el primero.

// Exportar para pruebas unitarias (no rompe runtime en navegador). radioLlegada va al
// lado a proposito: son los dos numeros que antes eran uno solo, y un test tiene que
// poder comprobar que siguen siendo distintos en un tramo.
export { calcularToleranciaGPS, radioLlegada };

/**
 * Función de diagnóstico del mapa para verificar estado y configuración
 * @returns {Promise<Object>} Resultado del diagnóstico con información del estado del mapa
 */
export async function diagnosticarMapa() {
    try {
        const diagnostico = {
            mapaInicializado: isMapInitialized(),
            marcadoresParadas: marcadoresParadas.length,
            rutasActivas: rutasActivas.length,
            posicionUsuario: estadoMapa.posicionUsuario,
            modoActual: estadoMapa.modo,
            timestamp: new Date().toISOString()
        };

        // Verificar si el mapa está realmente disponible
        if (_mapaInstance) {
            try {
                const { lat, lng } = _mapaInstance.getCenter();
                diagnostico.centroMapa = { lat, lng, zoom: _mapaInstance.getZoom() };
                diagnostico.mapaInteractivo = true;
            } catch (error) {
                diagnostico.mapaInteractivo = false;
                diagnostico.errorCentro = error.message;
            }
        }

        logger.info('Diagnóstico del mapa completado:', diagnostico);
        return diagnostico;
    } catch (error) {
        logger.error('Error en diagnóstico del mapa:', error);
        return {
            error: error.message,
            timestamp: new Date().toISOString()
        };
    }
}

/**
 * Determina el número de punto (formato "Av1-P-1a"/"Av1-TR-1-2") del siguiente
 * elemento navegable de la aventura tras `paradaActualId`.
 *
 * Camina las filas de la aventura y el idioma elegidos (`filasDeLaAventura`, del padre) — la secuencia oficial,
 * ya ordenada y sin las entradas `tipo:"referencia"` que sí mezcla el array de
 * coordenadas (`AVENTURA_PARADAS`). Ahí es donde vive el orden real; las coordenadas
 * de destino se resuelven aparte, en `AVENTURA_PARADAS`, buscando por `.id`.
 *
 * `paradaActualId` es el número de punto del elemento actual del padre (el mismo que usa
 * `estadoMapa.paradaActual`): su fila la busca el padre (`filaPorPunto`), y el número de cada
 * fila sale de `idPuntoDe`, los dos de codigo-padre.html (Script 1).
 */
// El nombre dice "siguiente", pero busca DESDE (incluyendo) paradaActualId, no
// después de él. estadoMapa.paradaActual y el elemento actual del padre representan
// "el elemento activo ahora mismo" — se les asigna ese valor en el mismo instante
// en que su audio se solicita a hijo3 (_solicitarAudioParaParada, dentro de
// _hdl_NAVEGACION_CAMBIO_PARADA), ANTES de que el usuario llegue físicamente. Por
// tanto ese es el destino GPS correcto mientras esté activo: buscar desde el
// siguiente índice saltaba ese elemento entero y apuntaba siempre al que venía
// después (nunca se detectaba la llegada real a lo que estaba activo, incluida la
// parada 0 al empezar la aventura).
function _siguienteIdElementoNavegable(paradaActualId) {
    const elementos = globalThis.filasDeLaAventura();
    // Sin sus filas no hay siguiente, y se dice: en silencio, la navegación dejaría de avanzar sin dejar rastro.
    if (elementos.length === 0) {
        logger.warn(`[funciones-mapa] Sin filas de ${globalThis.aventuraSeleccionada}/${globalThis.idiomaSeleccionado} — no hay siguiente elemento navegable`);
        return null;
    }

    const fila = paradaActualId ? globalThis.filaPorPunto(paradaActualId) : null;
    const indiceActual = fila ? elementos.indexOf(fila) : -1;

    for (let i = Math.max(indiceActual, 0); i < elementos.length; i++) {
        if (TIPOS_NAVEGABLES.includes(elementos[i].tipo)) {
            return globalThis.idPuntoDe(elementos[i]);
        }
    }
    return null;
}

/**
 * El id del elemento actual, el del padre (`_idDelElementoActual`, Script 2), que es su único dueño. Sin él (el padre no
 * ha publicado su Script 2), se mide contra la copia del mapa, y se dice: ese camino solo existe para no medir contra
 * el primer elemento de la ruta.
 * @param {string} logPrefix
 * @returns {string|null}
 */
function _idDelElementoActualDelPadre(logPrefix) {
    if (typeof globalThis._idDelElementoActual === 'function') return globalThis._idDelElementoActual();
    logger.error(`${logPrefix} Sin _idDelElementoActual del padre: la lectura se mide contra la copia del mapa (${estadoMapa.paradaActual})`);
    return estadoMapa.paradaActual;
}

/**
 * Procesa posición GPS para detección secuencial en modo aventura
 */
async function procesarPosicionGPSParaAventura(posicion) {
    const logPrefix = '[funciones-mapa][GPS-POSICION]';

    try {
        // Una lectura del GPS como la da el navegador (GeolocationPosition): la de watchPosition y la puntual de un reintento.
        const { latitude, longitude, accuracy } = posicion.coords;

        logger.debug(`${logPrefix} Posición GPS: lat=${latitude}, lng=${longitude}, accuracy=${accuracy ?? 'N/A'}m`);

        // Para el diagnóstico del mapa (diagnosticarGPS): la última lectura que vale es la del padre.
        estadoMapa.gpsPrecision = accuracy;
        estadoMapa.ultimaUbicacion = { lat: latitude, lng: longitude };
        // La hora de la lectura, la que trae el GPS (Position.timestamp); sin ella, la de ahora. Con ella juzga el recorrido
        // de un tramo la velocidad de cada salto.
        const horaDeLaLectura = Number.isFinite(posicion?.timestamp) ? posicion.timestamp : Date.now();

        // La distancia se calcula siempre, sea cual sea la precisión: la lectura entera no se
        // descarta (en calles estrechas del centro histórico la precisión se degrada
        // constantemente, y descartarla congelaría el aviso a hijo2 y la flecha). Lo que no
        // hace una lectura de precisión peor que CONFIG.GPS.PRECISION_MINIMA es sacar
        // conclusiones de distancia (`lecturaFiable`, más abajo).

        // Obtener paradas del array global (asumiendo que está disponible)
        if (globalThis.AVENTURA_PARADAS === undefined) {
            logger.warn(`${logPrefix} Array AVENTURA_PARADAS no disponible`);
            return;
        }

        const paradas = globalThis.AVENTURA_PARADAS;
        // Se mide contra el elemento actual del padre, su único dueño: el padre lo cambia al principio de su cambio de
        // parada, y la copia del mapa (estadoMapa.paradaActual) cambia después, cuando la cámara llega al nuevo.
        // Medir contra la copia mandaba a hijo2, en ese hueco, lecturas del elemento que se acababa de dejar.
        const siguienteId = _siguienteIdElementoNavegable(_idDelElementoActualDelPadre(logPrefix));
        if (!siguienteId) {
            logger.info(`${logPrefix} Ruta completada o secuencia de la aventura no disponible`);
            return;
        }

        const siguienteParada = paradas.find(p => p.id === siguienteId);
        // Obtener coordenadas del DESTINO: paradas/inicio usan .coordenadas; tramos usan
        // .fin (el punto de llegada real) — nunca .inicio, que es el punto de partida y
        // mediría "cuánto falta para llegar" contra el sitio del que ya te fuiste.
        const coordsSiguiente = siguienteParada
            ? (siguienteParada.coordenadas || siguienteParada.fin)
            : null;
        if (!siguienteParada || !coordsSiguiente?.lat || !coordsSiguiente?.lng) {
            logger.info(`${logPrefix} Siguiente parada no válida o sin coordenadas`);
            return;
        }

        // Calcular distancia a siguiente parada — SIEMPRE contra el destino real (.fin en
        // tramos), nunca contra el camino: con ella decide hijo2 la llegada, que exige estar
        // cerca del final de verdad, no solo en algún punto del trayecto.
        const distancia = calcularDistancia(latitude, longitude,
            coordsSiguiente.lat, coordsSiguiente.lng);

        // Calcular tolerancia GPS dinámica para el elemento actual
        const toleranciaGPS = calcularToleranciaGPS(siguienteParada);

        // Distancia al CAMINO (no al destino) — solo difiere de `distancia` en tramos. Con
        // ella decide hijo2 si el usuario se ha desviado de la ruta (su fuera de rango), y
        // aquí, si está cerca (más abajo). Medir esa desviación contra la distancia al punto de
        // FIN es lo que hacía saltar el aviso nada más empezar a caminar un tramo largo:
        // en Av1-TR-1-2, por ejemplo, el propio punto de inicio ya está a ~99m en línea recta
        // del punto de fin, muy por encima de los ~61m de tolerancia calculados para ese
        // tramo — el usuario nunca estaba realmente "fuera de rango", solo lejos del final
        // porque acababa de empezar. Proyectando sobre el camino real (inicio→waypoints→fin)
        // con puntoMasCercanoEnLinea(), la distancia en el punto de partida es ~0m: la
        // tolerancia (que ya tiene en cuenta lo separados que están los waypoints entre sí,
        // ver calcularToleranciaGPS) sigue aplicando, pero contra la baseline correcta.
        let distanciaAlCamino = distancia;
        if (siguienteParada.tipo === 'tramo') {
            const puntoCercano = puntoMasCercanoEnLinea({ lat: latitude, lng: longitude }, puntosDelCamino(siguienteParada));
            if (puntoCercano) distanciaAlCamino = calcularDistancia(latitude, longitude, puntoCercano.lat, puntoCercano.lng);
        }
        // «Cerca» es el círculo naranja (radioLlegada(), CONFIG.GPS.RADIO_LLEGADA_M), medido al camino: al punto de una
        // parada, y en un tramo a cualquier punto de su camino. Decide tres cosas: la proximidad de los recordatorios, que
        // se quite la línea de ubicación y la visita de «Ha vuelto» (más abajo; spec 230).
        const cerca = distanciaAlCamino <= radioLlegada();
        // Con el elemento terminado, adónde sigue la aventura y a qué distancia (el padre, _haciaDondeSigue): con ella decide
        // hijo2 si quien se aleja de lo terminado está en su sitio y qué se le enseña, y aquí, que se quite la línea de ubicación.
        let haciaDonde = null;
        if (typeof globalThis._haciaDondeSigue === 'function') haciaDonde = globalThis._haciaDondeSigue();
        else logger.error(`${logPrefix} _haciaDondeSigue no está: lo terminado no lleva a lo siguiente`);
        const distanciaALoSiguiente = haciaDonde ? calcularDistancia(latitude, longitude, haciaDonde.coordenadas.lat, haciaDonde.coordenadas.lng) : null;

        logger.debug(`${logPrefix} Distancia a ${siguienteParada.id}: ${Math.ceil(distancia)}m (camino: ${Math.ceil(distanciaAlCamino)}m, tolerancia: ${toleranciaGPS}m)`);

        // Id del elemento activo: lo usan el recorrido del tramo y el «Ha vuelto» de más abajo.
        const derivedParadaId = siguienteParada.id; // la tabla del mapa solo tiene `id`

        // ✅ CRÍTICO: Actualizar marcador visual del usuario en el mapa (flecha azul en
        // AVENTURA y 🛸 en CASA, los dos en la lectura real — ver actualizarMarcadorUsuario). El GPS nunca se
        // detiene entre modos, así que esta función se ejecuta también en CASA; antes
        // pasaba 'aventura' fijo sin mirar estadoMapa.modo, dejando la flecha real
        // encendida en CASA en vez del 🛸 que el diseño espera ahí.
        // DEBE llamarse ANTES de enviar mensajes para que el usuario vea su posición en tiempo real
        try {
            // NO se pasa `posicion.coords.heading`. Ese valor es el rumbo de
            // DESPLAZAMIENTO (course over ground): hacia donde te mueves, no hacia donde
            // miras — que es lo que la flecha representa. Ademas la especificacion lo deja
            // en null cuando el dispositivo esta quieto, asi que el `?? 0` que habia aqui
            // lo convertia en NORTE: parado leyendo el movil, la flecha afirmaba que
            // mirabas al norte, en silencio y en cada lectura de GPS.
            //
            // La rotacion tiene ahora una sola fuente, la brujula, y la resuelve
            // _htmlMarcadorUsuario() leyendo `_flechaGpsAnguloAcumulado`.
            const modoMarcador = estadoMapa.modo === MODOS.CASA ? MODOS.CASA : MODOS.AVENTURA;
            await actualizarMarcadorUsuario(latitude, longitude, accuracy, modoMarcador);
            logger.debug(`${logPrefix} 🗺️ Marcador de usuario actualizado en mapa (${modoMarcador}): [${latitude.toFixed(6)}, ${longitude.toFixed(6)}]`);
        } catch (error_) {
            logger.warn(`${logPrefix} Error actualizando marcador de usuario:`, error_);
        }

        // El trazado persistente (📌🎯 + línea sólida del tramo, o 🎯 de la parada) no se
        // oculta ni se revela por distancia real — completarCambioParada() lo dibuja a la vista
        // al activar el elemento (§4.7d), en los dos modos, y la única forma de
        // ocultarlo es pulsar btn-ubicacion (dibujarPolylineNavegacion() → _ocultarNavegacion()).
        // Este bloque solo mide distancias para lo que sigue: el aviso a hijo2, con el que decide la
        // llegada y su fuera de rango (sus franjas, sus botones y las pantallas de distancia del
        // padre), la proximidad de los recordatorios y la limpieza de la propia polyline manual
        // más abajo.

        // Distancia recorrida real del tramo activo — segundo requisito para confirmar
        // llegada, que decide hijo2 (además de la distancia al destino). Se calcula en cada
        // lectura GPS, sea cual sea el modo (igual que el resto de esta función) — se
        // reinicia solo cuando el tramo activo cambia de verdad, nunca por un cambio de modo,
        // que vacía el mapa sin que eso signifique abandono real del tramo.
        const esTramoActivo = siguienteParada.tipo === 'tramo';
        _resetDistanciaRecorridaSiNuevoTramo(esTramoActivo ? derivedParadaId : null);
        // La longitud se calcula ANTES de acumular: el acumulador necesita saber cuánta
        // distancia exige este tramo para no pedir nunca un paso mayor que ella.
        const longitudRealTramo = esTramoActivo ? _calcularLongitudRealTramo(siguienteParada) : 0;
        // Lo andado se guarda con el progreso en cuanto crece (persistProgressState del padre, vv_progreso): una recarga a
        // mitad del tramo lo repone (restaurarRecorrido) y no hay que volver a andarlo (spec 231).
        if (esTramoActivo && _acumularDistanciaRecorrida(latitude, longitude, accuracy, longitudRealTramo * CONFIG.GPS.RECORRIDO_MINIMO_TRAMO, horaDeLaLectura)) {
            if (typeof globalThis.persistProgressState === 'function') globalThis.persistProgressState();
            else logger.error(`${logPrefix} persistProgressState no está: lo andado del tramo no se guarda`);
        }
        // Umbral del 40% — no exige seguir el trazado exacto (un rodeo real por obras cuenta
        // igual, ver GUIA-COMPLETA), solo haber cubierto terreno real comparable, no un atajo
        // en línea recta que la sola proximidad al destino no distinguiría (§ investigación
        // distanciaAlCamino, que resultó matemáticamente incapaz de detectar esto: nunca puede
        // ser mayor que la distancia al destino, porque el propio destino es parte del camino).
        const recorridoSuficiente = !esTramoActivo || estadoMapa._distanciaRecorridaTramo >= longitudRealTramo * CONFIG.GPS.RECORRIDO_MINIMO_TRAMO;

        // Todo lo de aquí abajo (el aviso a hijo2 de la distancia real)
        // solo tiene sentido en AVENTURA — en CASA no hay "siguiente parada" real de la que
        // estar cerca o lejos, es selección libre. Antes se enviaba igual en los dos modos;
        // hijo2 lo ignoraba en la práctica (su propio guard de modo en
        // verificarDistanciaYActualizarBotones), pero viajaba de todos modos sin motivo.
        //
        // Una lectura con el círculo de error mayor que CONFIG.GPS.PRECISION_MINIMA (50 m) no
        // sirve para ninguna conclusión de distancia: la posición real puede estar en cualquier
        // punto de ese círculo. Si una lectura es fiable lo decide este sitio, y ningún otro: con una que no
        // lo es no se apunta una visita ni se quita la línea verde, y no cambia la
        // proximidad. Sí mueve la flecha (arriba); viaja a hijo2 con `fiable: false`, y hijo2 no saca de ella
        // ninguna conclusión de distancia; y el aviso de señal no fiable lo enseña el padre (precisionDeLaLectura,
        // guía §31.4).
        const lecturaFiable = !(typeof accuracy === 'number' && accuracy > CONFIG.GPS.PRECISION_MINIMA);
        if (estadoMapa.modo === MODOS.AVENTURA) {
            // Proximidad real al elemento activo: el círculo naranja de su punto o de su camino (`cerca`, más arriba), con
            // esta misma lectura. La leen los recordatorios «pulse play», «pulse saltar» y «pulse retos» del padre (guía
            // §25.5c): en un tramo salen mientras se anda su camino.
            if (lecturaFiable) _apuntarProximidadReal(cerca);
            // El aviso de señal no fiable lo decide y lo enseña el padre: aquí solo se le dice cómo es esta lectura.
            if (typeof globalThis.precisionDeLaLectura === 'function') globalThis.precisionDeLaLectura(lecturaFiable);
            else logger.error(`${logPrefix} precisionDeLaLectura no está: el aviso de señal no fiable no se puede enseñar`);

            // 📤 Enviar actualización de distancia a hijo2 (botones) periódicamente
            // CRÍTICO: Incluir toleranciaGPS para que hijo2 ajuste lógica de botones dinámicamente
            // Un solo mensaje por lectura (paso 8.3 de la lavadora).
            bus.enviarMensaje({
                destino: 'hijo2',
                tipo: TIPOS_MENSAJE.NAVEGACION.ACTUALIZAR_ESTADO,
                datos: {
                    distanciaAlDestino: Math.ceil(distancia),
                    distanciaAlCamino: Math.ceil(distanciaAlCamino),
                    distanciaALoSiguiente: distanciaALoSiguiente === null ? null : Math.ceil(distanciaALoSiguiente),
                    recorridoSuficiente,
                    idPunto: siguienteParada.id,
                    tipoParada: siguienteParada.tipo || 'parada',
                    // DOS números, no uno, porque resuelven decisiones distintas:
                    //   toleranciaGPS — dinámico (≥35 m en tramos). Botones y aviso de
                    //     fuera de rango. Grande a propósito, para absorber el ruido.
                    //   radioLlegada  — 15 m siempre. SOLO para declarar la llegada.
                    //     Es el círculo naranja que el usuario ve. Ver radioLlegada().
                    // Con los dos, hijo2 decide la llegada a un tramo con el radio del
                    // círculo, no con el del ruido.
                    toleranciaGPS: toleranciaGPS,
                    radioLlegada: radioLlegada(),
                    lat: latitude,
                    lng: longitude,
                    // Si la lectura es fiable (su círculo de error, dentro de CONFIG.GPS.PRECISION_MINIMA): lo
                    // decide este sitio, y hijo2 no saca conclusiones de distancia de una que no lo es.
                    fiable: lecturaFiable,
                    timestamp: Date.now()
                }
            });
            logger.debug(`${logPrefix} 📤 Actualización enviada a hijo2: distancia=${Math.ceil(distancia)}m, tolerancia=${toleranciaGPS}m`);
        }

        // 🗺️ Limpieza de la polyline manual de navegación (verde, botón de ubicación) al
        // llegar de verdad o al volver al camino — NO se dibuja nunca sola aquí: la única
        // forma de que aparezca es que el usuario pulse el botón de ubicación
        // (dibujarPolylineNavegacion). Antes de esta revisión también se redibujaba sola en
        // azul discontinuo cuando distancia>50m, sin que el usuario pidiera nada — se retiró
        // esa parte a propósito: dos señales automáticas competían por el mismo aviso
        // (esta y el propio botón de ubicación habilitándose solo al detectar "fuera de
        // rango"), y el criterio de umbral no coincidía entre las dos.
        //
        // No tocar rutasActivas aquí — ahí vive la polyline sólida y persistente del propio
        // tramo (dibujada por dibujarTramo() en completarCambioParada).
        //
        // La línea va al punto del camino más cercano a quien la pidió (en una parada, a su punto: lo decide el padre,
        // _resolverCoordenadasElemento), y se quita al volver a estar cerca (`cerca`, el círculo naranja): en un tramo, en
        // cualquier punto de su camino. La llegada al .fin del tramo, que lo completa, la quita por otra vía: cambia el
        // elemento activo, y completarCambioParada() quita la línea en cada cambio de elemento.
        // Con el elemento terminado, la línea lleva a lo siguiente: se quita al llegar allí, y sin «Ha vuelto», que es volver al actual.
        const _polylineManualCerca = lecturaFiable && (haciaDonde ? distanciaALoSiguiente <= radioLlegada() : cerca);
        // «Ha vuelto» solo tiene sentido si el usuario ya estuvo en este elemento: dentro de su círculo naranja, lo mismo
        // que quita la línea verde, y en AVENTURA. La primera vez que llega con la línea puesta no hay a qué volver, y no
        // sale nada. Se mira antes de apuntar esta lectura.
        const _yaEstuvoCerca = estadoMapa._elementoVisitadoDeCerca === derivedParadaId;
        if (_polylineManualCerca && estadoMapa.modo === MODOS.AVENTURA) estadoMapa._elementoVisitadoDeCerca = derivedParadaId;
        if (_polylineManualCerca && polylineNavegacion) {
            logger.info(`${logPrefix} 🗺️ A ${Math.ceil(distanciaAlCamino)} m de ${derivedParadaId}, dentro del círculo naranja: removiendo polyline manual de navegación`);
            try {
                // limpiarPolylineNavegacion() borra la polyline Y su marcador 🎯
                // (marcadorDestinoNavegacion) juntos — quitar solo la polyline aquí dejaba el
                // marcador huérfano en el mapa hasta el próximo dibujarPolylineNavegacion().
                limpiarPolylineNavegacion();
                // El trazado persistente vuelve a mostrarse de inmediato — es la única razón por
                // la que estaba oculto (§4.7d), y el usuario acaba de volver a la zona real.
                _revelarNavegacion();
                // Exclusivo de AVENTURA: esta función corre en los dos modos en cada lectura GPS
                // real (el GPS nunca se detiene, ver _gpsProcesarPosicion), y en CASA el usuario
                // puede estar "viendo" cualquier parada con hijo5 sin haber estado en ella.
                if (estadoMapa.modo === MODOS.AVENTURA && _yaEstuvoCerca && !haciaDonde) {
                    if (siguienteParada.tipo === 'tramo') {
                        if (typeof globalThis.mostrarCartelBienvenidaTramo === 'function') {
                            globalThis.mostrarCartelBienvenidaTramo();
                        } else {
                            logger.warn(`${logPrefix} mostrarCartelBienvenidaTramo no disponible — aviso de bienvenida perdido`);
                        }
                    } else {
                        if (typeof globalThis.mostrarCartelBienvenidaParada === 'function') {
                            globalThis.mostrarCartelBienvenidaParada();
                        } else {
                            logger.warn(`${logPrefix} mostrarCartelBienvenidaParada no disponible — aviso de bienvenida perdido`);
                        }
                    }
                }

                logger.debug(`${logPrefix} ✅ Polyline manual de navegación removida, trazado persistente revelado`);
            } catch (error_) {
                logger.warn(`${logPrefix} Error removiendo polylines:`, error_);
            }
        }

    } catch (error) {
        logger.error(`${logPrefix} Error procesando posición GPS:`, error);
    }
}

// ==================== LOS DIBUJOS DE LOS MONUMENTOS ====================
//
// Los dibujos de los monumentos (js/dibujos-del-mapa.js) van en el callejero y en el nocturno, cada uno con su nombre en una
// placa, y no sobre la foto del satélite, el mapa con el que arranca la app (decisión del usuario). Sus capas las lleva el
// estilo del mapa desde que nace y las enseña y las esconde el cambio de mapa, con las demás de cada modo
// (codigo-padre.html); el padre pide aquí que se pongan cada vez que se elige un mapa que los lleva, y la primera vez se
// piden (dibujosDeLosMonumentosEn, js/estilos-mapa.js: de fondo, y hasta que llegan). Las líneas del mapa no pisan ninguna
// placa: cuáles se ven lo sabe el propio mapa (lineasALaVista, js/estilos-mapa.js), y lo que miden a cada distancia,
// _grosorDeLasLineasEn.

/** Los dibujos: su petición (una, la primera vez que se ven) y, ya en el mapa, lo que da dibujosEnElMapa. */
let _dibujosPedidos = null;
let _dibujos = null;
/** La tabla de la aventura con la que los dibujos saben cuáles son de la ruta. */
let _rutaDeLosDibujos;

/**
 * El grosor en la pantalla, en px, de la línea más gruesa del mapa a la distancia `zoom`: la del tramo con su borde (la del
 * botón de ubicación mide lo mismo y va sin él). Con él, una placa se aparta de una línea lo justo para no tocarla a
 * ninguna de las distancias a las que se ve.
 */
function _grosorDeLasLineasEn(zoom) {
    const peso = getPolylineEscalado(zoom);
    return Math.max(peso.tramo + BORDE_DE_LINEA, peso.navegacion) * globalThis.escala.factor();
}

/**
 * La ruta de los dibujos, al día: de lejos salen antes los de la aventura que se juega, y cuáles son lo dice su tabla (la
 * que lee el GPS, AVENTURA_PARADAS). Puede llegar después que los dibujos, y cambiar: se les dice cuando no es la que
 * tienen. Los dibujos adornan el mapa: si fallan, se dice, y el cambio de parada que pasa por aquí sigue.
 */
function _ponerAlDiaLaRutaDeLosDibujos() {
    if (!_dibujos || _rutaDeLosDibujos === globalThis.AVENTURA_PARADAS) return;
    _rutaDeLosDibujos = globalThis.AVENTURA_PARADAS;
    try {
        _dibujos.ruta(_rutaDeLosDibujos);
    } catch (error) {
        logger.error('[MAPA] Los dibujos de los monumentos no se han podido poner al día con la ruta:', error);
    }
}

/**
 * Pone en el mapa los dibujos de los monumentos: lo pide el padre cada vez que se elige un mapa que los lleva. La primera
 * vez se piden, con la tabla de la aventura que haya; las demás, y cuando llegan, se pone al día su ruta y se piden los
 * planos de pájaro de la zona, que se ven con ellos.
 */
function ponerLosDibujosDeLosMonumentos() {
    if (!_mapaInstance) return;
    if (!_dibujosPedidos) {
        const ruta = globalThis.AVENTURA_PARADAS;
        _dibujosPedidos = dibujosDeLosMonumentosEn(_mapaInstance, { entradas: ruta, conPlaca: true, conPlanos: true, grosorDeLaLinea: _grosorDeLasLineasEn })
            .then((dibujos) => {
                _dibujos = dibujos;
                _rutaDeLosDibujos = ruta;
            });
    }
    void _dibujosPedidos.then(() => {
        _ponerAlDiaLaRutaDeLosDibujos();
        _dibujos.mirarLosPlanos();
    });
}

// Asignar funciones al objeto global para compatibilidad con código existente
globalThis.funcionesMapa = {
    inicializarServicioMapa,
    invalidarTamañoMapa,
    diagnosticarMapa,
    diagnosticarGPS,
    isMapInitialized,
    limpiarPolylineNavegacion,
    manejarCambiarParada,
    calcularToleranciaGPS,
    radioLlegada,
    procesarPosicionGPSParaAventura,
    recorridoDelTramo,
    restaurarRecorrido,
    manejarCambioModoMapa,
    sincronizarModoMapa,
    reactivarSeguimientoCamara,
    activarSeguimientoRumbo,
    desactivarSeguimientoRumbo,
    brujulaEstaActiva,
    escalaDePantalla,
    dibujarPolylineNavegacion,
    ponerLosDibujosDeLosMonumentos,
    // Exponer la API pública centralizada para cambiar la vista
    setMapView
};

logger.info('[FUNCIONES-MAPA] ✅ Funciones GPS expuestas globalmente');

// Limpieza agresiva de globales al descargar la página
if (globalThis.window !== undefined) {
    globalThis.addEventListener('pagehide', (evento) => {
        // `pagehide` cubre dos viajes distintos: la pagina se cierra de verdad, o el
        // navegador la congela en su cache de atras (bfcache) y puede devolverla viva
        // (`event.persisted`). Sin esta condicion, volver atras encontraba el mapa
        // destruido y globalThis.funcionesMapa borrado — mismo motivo que _limpiarPagehide
        // en codigo-padre.html (F4 — ver GUIA-COMPLETA.md §28).
        if (evento?.persisted === true) {
            logger.info('[funciones-mapa] pagehide con persisted: la pagina se guarda en la cache de atras, NO se limpia nada');
            return;
        }
        try {
            // Limpiar globales del mapa agresivamente
            if (globalThis.funcionesMapa) {
                delete globalThis.funcionesMapa;
            }

            // Limpiar instancia del mapa si existe
            if (_mapaInstance) {
                _mapaInstance.remove();
                _mapaInstance = null;
            }

            // Limpiar las listas
            marcadoresParadas.length = 0;
            rutasActivas.length = 0;

            // Limpiar estado del mapa
            Object.keys(estadoMapa).forEach(key => {
                estadoMapa[key] = null;
            });

            logger.info('Limpieza agresiva de globales del mapa completada');
        } catch (error) {
            // Logging mínimo durante pagehide para evitar errores
            logger.warn('Error en limpieza agresiva del mapa:', error.message);
        }
    });
}

// ==================== CONTROLADORES DE NAVEGACIÓN ====================

/**
 * Dibuja la línea del botón de ubicación: recta, de la posición del usuario a su destino, con un 🎯 en él. En AVENTURA
 * oculta el trazado del elemento mientras está a la vista (§4.7d de la guía). Su estilo, el de LINEA_DEL_BOTON_DE_UBICACION
 * (js/estilos-mapa.js), el único; su grosor, el de la escala del mapa (getPolylineEscalado).
 * @param {Object} datos
 * @param {{lat: number, lng: number}} datos.origen - La posición del usuario
 * @param {{lat: number, lng: number}} datos.destino - A dónde va: lo decide el padre (_resolverCoordenadasElemento)
 */
export function dibujarPolylineNavegacion({ origen, destino } = {}) {

    if (!_mapaInstance) {
        logger.warn('dibujarPolylineNavegacion: Mapa no inicializado');
        return null;
    }

    if (!origen?.lat || !origen.lng || !destino?.lat || !destino.lng) {
        logger.warn('dibujarPolylineNavegacion: Origen o destino inválidos');
        return null;
    }

    try {
        // Ocultar el trazado persistente (rutasActivas + emojis) al mostrar la línea manual: es la
        // única forma de ocultarlo (ninguna distancia lo oculta, §4.7d). Pulsar el botón de
        // ubicación es justo la señal de que el usuario está perdido/lejos, y la única señal que
        // debe recibir en ese momento es esta línea + su propia diana de destino, nunca las dos
        // capas de trazado a la vez. Solo en AVENTURA — en CASA la navegación permanece visible
        // siempre, sin relación con la posición real.
        if (estadoMapa.modo === MODOS.AVENTURA) {
            _ocultarNavegacion();
        }

        // La línea y la diana anteriores, si las hay, fuera: limpiarPolylineNavegacion es el único sitio que las borra.
        limpiarPolylineNavegacion();

        // Usar valores escalados según pantalla y zoom
        const peso = getPolylineEscalado();
        const iconos = getIconoEscalado();

        const { color, opacity, dashArray } = LINEA_DEL_BOTON_DE_UBICACION;
        polylineNavegacion = lineaDebajoDeLosNombres(_mapaInstance, [[origen.lat, origen.lng], [destino.lat, destino.lng]], {
            'line-color': color, 'line-width': peso.navegacion, 'line-opacity': opacity, 'line-dasharray': dashArray,
        });

        // El 🎯 de destino, sin número
        marcadorDestinoNavegacion = _crearMarcadorDeRuta(destino, '🎯', iconos.destino,
            { className: 'marcador-destino-navegacion', title: 'Tu destino', zIndex: 500 });

        logger.debug(`Polyline de navegación dibujada desde [${origen.lat}, ${origen.lng}] hasta [${destino.lat}, ${destino.lng}] con marcador 🎯`);
        return polylineNavegacion;
    } catch (error) {
        logger.error('Error dibujando polyline de navegación:', error);
        return null;
    }
}

// Variables para la polyline y marcador de navegación
let polylineNavegacion = null;
let marcadorDestinoNavegacion = null;
let marcadorUsuarioGPS = null; // Marcador del usuario con flecha azul
let circuloActivacion = null;  // Círculo naranja 15m — zona de activación de parada

/**
 * Modo con el que se construyó el marcador de posición propia que hay ahora en pantalla.
 * Lo necesita reescalarMarcadorUsuario(): al reescalar por zoom no llega ninguna posición
 * GPS nueva, así que no hay ningún parámetro `modo` del que partir, y el marcador tiene
 * dos formas incompatibles (🛸 en CASA, flecha en AVENTURA) que no se pueden deducir del
 * elemento ya dibujado sin inspeccionar su HTML.
 * @private
 */
let _modoMarcadorUsuario = MODOS.AVENTURA;

/**
 * HTML del marcador de posición propia (🛸 en CASA, flecha azul en AVENTURA) para el
 * tamaño que toque ahora mismo. Única función que construye esta plantilla — la usan
 * tanto la creación del marcador (actualizarMarcadorUsuario, en cada posición GPS) como
 * reescalarMarcadorUsuario() en cada evento de zoom, para que ambos momentos no puedan
 * divergir por mantener la plantilla duplicada en dos sitios. Mismo criterio que
 * _pintarEmojiDeRuta() para los 📌/🎯 de ruta, que son la otra familia de marcadores.
 * @param {string} modo - 'casa' (🛸) o 'aventura' (flecha)
 * @returns {string}
 */
function _htmlMarcadorUsuario(modo) {
    // Obtener valores escalados según pantalla y zoom
    const iconos = getIconoEscalado();
    const tamCasa = iconos.usuarioCasa;
    const tamAventura = iconos.usuarioAventura;

    // Crear icono según el modo
    let iconHtml;
    if (modo === MODOS.CASA) {
        // Modo CASA: Emoji 🛸 escalado
        const emojiSize = Math.round(tamCasa * 0.9);
        iconHtml = `<div style="width:${tamCasa}px;height:${tamCasa}px;position:relative;display:flex;align-items:center;justify-content:center;">
                <!-- Emoji ovni grande -->
                <div style="font-size:${emojiSize}px;line-height:1;filter:drop-shadow(0 calc(4 * var(--vv-px)) calc(8 * var(--vv-px)) rgba(0,0,0,0.3));">
                    🛸
                </div>
                <!-- Pulso sutil alrededor -->
                <div style="position:absolute;top:50%;left:50%;width:100%;height:100%;border-radius:50%;background:rgba(100,200,255,0.2);transform:translate(-50%,-50%);animation:gpsPulse 2s infinite;"></div>
            </div>`;
    } else {
        // Modo AVENTURA: Flecha azul estilo Google Maps escalada
        //
        // El marcador entero se destruye y se recrea en cada posición GPS
        // (actualizarMarcadorUsuario, marcadorUsuarioGPS.remove()) — hace falta para
        // reposicionarlo, pero de paso reinicia el transform de .gps-arrow-heading. Usar
        // aquí el `heading` de coords.heading (velocidad/rumbo de desplazamiento del GPS,
        // no la brújula) es la causa real de la "flecha loca": ese valor es 0 o poco fiable
        // en cuanto el usuario no camina a buena velocidad (parado leyendo el móvil, andando
        // despacio...), así que cada recreación (~7s, un tick de GPS) saltaba de golpe al
        // ángulo suavizado que llevaba la brújula (actualizarRotacionFlechaGPS) a este
        // heading GPS poco fiable — con la transition de 0.3s, se veía como la flecha dando
        // un giro brusco cada pocos segundos, encima del ruido normal de la brújula entre
        // medias. Si la brújula está activa y ya tiene un ángulo acumulado, se reutiliza ese
        // mismo valor como rotación inicial del marcador nuevo — la recreación ya no
        // interrumpe el suavizado, solo lo continúa desde donde estaba. Esto vale igual para
        // el reescalado por zoom, que reconstruye este mismo HTML sin posición GPS nueva.
        // UNA sola fuente para el rumbo de la flecha: la brújula. Antes el respaldo era
        // `coords.heading` del GPS, que es otra magnitud —hacia dónde te mueves, no hacia
        // dónde miras— y que la especificación deja en null estando quieto, así que la
        // flecha acababa afirmando "norte" sin que nada lo dijera.
        //
        // Sin brújula no hay rumbo que mostrar, y eso NO se disimula: la flecha se dibuja
        // apuntando hacia arriba en pantalla y se avisa UNA vez por sesión. Es la regla de
        // la casa: un plan B vale, pero tiene que ser ruidoso. Quien decide qué hacer con
        // esa situación es `brujulaEstaActiva()`, que ya revierte "Seguir mi rumbo" a
        // "Norte fijo" en vez de dejar el menú mintiendo.
        if (_flechaGpsAnguloAcumulado === null && !_avisadoFlechaSinBrujula) {
            _avisadoFlechaSinBrujula = true;
            logger.warn('[brujula] La flecha se dibuja sin rumbo real (brújula no disponible o sin lecturas todavía): apunta hacia arriba en pantalla, no hacia donde mira el usuario');
        }
        const rotation = _flechaGpsAnguloAcumulado ?? 0;
        const flechaBorde = Math.round(tamAventura * 0.325);  // ~13px a 40px
        const flechaInterior = Math.round(tamAventura * 0.275); // ~11px a 40px
        const flechaAltura = Math.round(tamAventura * 0.8);    // ~32px a 40px

        // Sin punto central: la flecha sola representa posición + rumbo. Cada triángulo
        // lleva su propio translate(-50%,0%) ANTES del pequeño offset de sombreado — con
        // la técnica de bordes CSS, un triángulo width:0;height:0 se renderiza con su
        // vértice (ápice) en el borde superior de su caja y la base colgando hacia abajo.
        // translate(-50%,0%) centra solo el eje horizontal y deja el vértice exactamente
        // en el origen local (el punto GPS real, ya que el contenedor .gps-arrow-heading
        // gira sobre ese mismo punto) — así el ápice, que es el que señala la dirección,
        // queda clavado sobre la posición real del usuario en cualquier ángulo, y es la
        // base la que barre un arco al girar (medido: con -50%/-50%, que centra la caja
        // entera en vez de solo el ápice, la punta oscilaba ±16px alrededor del punto real
        // en un icono de 40px; con -50%/0% la punta no se mueve ni un píxel al rotar).
        iconHtml = `<div style="width:${tamAventura}px;height:${tamAventura}px;position:relative;">
                <!-- Flecha principal estilo Google Maps — clase gps-arrow-heading para rotación en tiempo real -->
                <div class="gps-arrow-heading" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%) rotate(${_rumboEnPantalla(rotation)}deg);transition:transform 0.3s ease-out;">
                    <!-- Sombra de la flecha -->
                    <div style="position:absolute;width:0;height:0;border-left:${flechaInterior}px solid transparent;border-right:${flechaInterior}px solid transparent;border-bottom:${Math.round(flechaAltura * 0.94)}px solid rgba(0,0,0,0.2);filter:blur(calc(3 * var(--vv-px)));transform:translate(-50%,0%) translate(calc(2 * var(--vv-px)),calc(2 * var(--vv-px)));"></div>
                    <!-- Borde blanco de la flecha -->
                    <div style="position:absolute;width:0;height:0;border-left:${flechaBorde}px solid transparent;border-right:${flechaBorde}px solid transparent;border-bottom:${flechaAltura}px solid white;transform:translate(-50%,0%);"></div>
                    <!-- Flecha azul principal (Google Maps style) -->
                    <div style="position:absolute;width:0;height:0;border-left:${flechaInterior}px solid transparent;border-right:${flechaInterior}px solid transparent;border-bottom:${Math.round(flechaAltura * 0.875)}px solid #4285F4;transform:translate(-50%,0%) translate(calc(1 * var(--vv-px)),calc(2 * var(--vv-px)));"></div>
                </div>
            </div>`;
    }

    return iconHtml + `
                <style>
                    @keyframes gpsPulse {
                        0%, 100% { box-shadow: 0 0 calc(12 * var(--vv-px)) rgba(66,133,244,0.8), 0 0 0 0 rgba(66,133,244,0.4); }
                        50% { box-shadow: 0 0 calc(12 * var(--vv-px)) rgba(66,133,244,0.8), 0 0 0 calc(8 * var(--vv-px)) rgba(66,133,244,0); }
                    }
                </style>`;
}

/**
 * Re-escala el marcador de posición propia (🛸 / flecha) según el zoom actual.
 * Llamado desde los listeners de zoom, junto a reescalarMarcadoresEmoji().
 *
 * El tamaño de este marcador se calcula únicamente al construirlo, y hasta ahora solo se
 * construía al llegar una posición GPS nueva — así que entre dos lecturas de GPS el zoom
 * podía cambiar varias veces y el marcador se quedaba clavado a su tamaño anterior,
 * mientras el círculo naranja de 15 m (geográfico, pegado al terreno) sí crecía. De ahí
 * que al hacer zoom la flecha pareciera encoger dentro de su propio círculo.
 *
 * Solo reescribe el HTML interior; no recrea el marcador (eso sí requiere posición nueva).
 * La rotación no se pierde: _htmlMarcadorUsuario() la reconstruye a partir del mismo
 * ángulo suavizado de la brújula (_flechaGpsAnguloAcumulado) que usa la recreación normal.
 */
function reescalarMarcadorUsuario() {
    if (!marcadorUsuarioGPS) return;
    marcadorUsuarioGPS.getElement().innerHTML = _htmlMarcadorUsuario(_modoMarcadorUsuario);
}

/**
 * Actualiza o crea el marcador del usuario en el mapa
 * @param {number} lat - Latitud del usuario
 * @param {number} lng - Longitud del usuario
 * @param {number} accuracy - Precisión del GPS en metros
 * @param {string} modo - 'aventura' (flecha azul) o 'casa' (emoji 🛸)
 */
export function actualizarMarcadorUsuario(lat, lng, accuracy = 0, modo = MODOS.AVENTURA) {
    if (!_mapaInstance) {
        logger.warn('actualizarMarcadorUsuario: Mapa no inicializado');
        return null;
    }

    try {
        // ── La copia del mapa de la última lectura (estadoMapa.posicionUsuario) ──────────────
        // La escribe esta función con cada lectura (la llama procesarPosicionGPSParaAventura), y la
        // vacía el cambio de modo (_vaciarElMapa). La leen la
        // cámara (_volverAlRumbo, reactivarSeguimientoCamara y los dos del rumbo) y los diagnósticos;
        // la lectura que vale es la del padre (estadoPadre.gps.posicionUsuario).
        estadoMapa.posicionUsuario = {
            lat,
            lng,
            precision: accuracy,
            timestamp: Date.now()
        };

        // Limpiar marcador anterior si existe
        if (marcadorUsuarioGPS) {
            marcadorUsuarioGPS.remove();
            marcadorUsuarioGPS = null;
        }

        // Una sola plantilla, compartida con el reescalado por zoom — ver
        // _htmlMarcadorUsuario(). El modo se guarda porque el reescalado no recibe
        // ninguna posicion GPS de la que deducirlo.
        _modoMarcadorUsuario = modo;
        const htmlCompleto = _htmlMarcadorUsuario(modo);
        marcadorUsuarioGPS = _crearMarcadorHTML({ lat, lng }, htmlCompleto, {
            className: modo === MODOS.CASA ? 'marcador-usuario-gps-ovni' : 'marcador-usuario-gps-flecha',
            title: modo === MODOS.CASA
                ? `🛸 Tu ubicación ±${Math.round(accuracy)}m`
                : `Tu ubicación ±${Math.round(accuracy)}m (${Math.round(_flechaGpsAnguloAcumulado ?? 0)}°)`,
            zIndex: 400  // ✅ CORREGIDO: 400 en lugar de 1000 para NO tapar iframes (z-index final: 900 < 1500)
        });

        const iconoLog = modo === MODOS.CASA ? '🛸' : '➤';
        logger.debug(`Marcador ${iconoLog} actualizado en [${lat}, ${lng}] (modo: ${modo}, rumbo: ${_flechaGpsAnguloAcumulado === null ? 'sin brujula' : Math.round(_flechaGpsAnguloAcumulado) + '°'})`);

        // Círculo naranja: la zona de llegada, con el radio de radioLlegada() (un solo valor
        // para lo que se dibuja y para lo que se mide).
        // Brújula activada en el mismo branch para evitar condición duplicada.
        if (modo !== MODOS.CASA) {
            if (circuloActivacion) {
                circuloActivacion.setLatLng({ lat, lng });
            } else {
                circuloActivacion = _crearCirculoGeografico({ lat, lng }, radioLlegada(), {
                    color: '#ff8c00',
                    weight: 2,
                    fillColor: '#ff8c00',
                    fillOpacity: 0.12
                });
            }
            // Activar brújula para rotación en tiempo real (si no está ya activa)
            activarBrujula();
        } else {
            // Simétrico al activarBrujula() de la rama de arriba — sin esto, el listener de
            // deviceorientation seguía registrado en CASA indefinidamente (auditoría: desactivarBrujula
            // existía pero no tenía ningún caller). Idempotente si ya estaba desactivada.
            desactivarBrujula();
            if (circuloActivacion) {
                circuloActivacion.remove();
                circuloActivacion = null;
            }
        }

        // Cámara siguiendo al usuario — pausada si arrastró el mapa a mano (ver
        // _registrarSeguimientoCamara) y saltada mientras un flyTo de cambio de
        // parada/tramo está en curso, para no competir con esa animación.
        //
        // `modo !== 'casa'` va aquí por el mismo criterio que la brújula y el círculo de
        // activación unas líneas más arriba: en CASA el GPS no manda sobre el mapa. Es un
        // modo de exploración libre, donde el usuario recorre las paradas a su aire desde
        // hijo5 — que la cámara le devolviera a su ubicación en cada lectura hacía dos
        // cosas molestas: impedía mirar otra zona del mapa, y deshacía el vuelo a la parada
        // recién pulsada menos de un segundo después de completarse.
        //
        // El marcador 🛸 sí se sigue dibujando y moviendo en CASA: sirve para ver de un
        // vistazo que el sensor sigue vivo. Y "Centrar en mi ubicación" del menú de cámara
        // sigue funcionando, porque reactivarSeguimientoCamara() hace su propio easeTo
        // directo — centra una vez, a petición, sin quedarse pegado después.
        if (modo !== MODOS.CASA && _camaraSiguiendoUsuario && !estadoMapa.zoomEnCurso && !_gestoSobreElMapa && _mapaInstance) {
            _mapaInstance.easeTo({ center: aLngLat({ lat, lng }), duration: 800 });
        }

        return marcadorUsuarioGPS;
    } catch (error) {
        logger.error('Error actualizando marcador de usuario:', error);
        return null;
    }
}

/**
 * Elimina la polyline y marcador de destino del mapa
 */
export function limpiarPolylineNavegacion() {
    if (!_mapaInstance) return;
    try {
        if (polylineNavegacion) {
            polylineNavegacion.remove();
            polylineNavegacion = null;
        }
        if (marcadorDestinoNavegacion) {
            marcadorDestinoNavegacion.remove();
            marcadorDestinoNavegacion = null;
        }
        logger.debug('Polyline y marcador de destino eliminados');
    } catch (error) {
        logger.error('Error limpiando polyline de navegación:', error);
    }
}
