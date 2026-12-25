/**
 * @fileoverview Configuración centralizada para ValenciaVGuides
 * @version 2.0.0
 *
 * Solo lleva los parámetros que algún código lee: el nivel de log, el timeout de
 * confirmación del bus, los números con los que el GPS decide (distancias, gracias y
 * confirmaciones) y los de la cámara del mapa (zooms, centro y duración de sus
 * animaciones). Un valor que no esté aquí no se configura desde este fichero.
 */

import { LOG_LEVELS } from './constants.js';

/**
 * Configuración principal del sistema
 * @type {Object}
 */
export const CONFIG = {
    /**
     * Configuración de debugging
     */
    DEBUG: {
        /** Nivel de log mínimo: lo lee js/logger.js en cada llamada, a través de globalThis.__vv_config */
        NIVEL_LOG: LOG_LEVELS.DEBUG
    },

    /**
     * Configuración del sistema de mensajería
     */
    MENSAJERIA: {
        TIMEOUTS: {
            /** Timeout por defecto para mensajes con confirmación (ms): lo lee codigo-padre.html */
            CONFIRMACION: 5000
        }
    },

    /**
     * Configuración del GPS y localización
     */
    GPS: {
        // Todos los números con los que se decide algo por la distancia o por la lectura del GPS. Los leen el mapa
        // (js/funciones-mapa.js), hijo2 (coordenadas-hijo2.html) y el padre (codigo-padre.html), de aquí y solo de aquí
        // (guía, «Configuración del GPS»; spec 183).
        /** Precisión mínima aceptable (metros): con un círculo de error mayor, ninguna conclusión de distancia es fiable. */
        PRECISION_MINIMA: 50,
        /** Radio de llegada (metros) a una parada, al punto de salida y al final de un tramo: el del círculo naranja. Es
         *  también «cerca»: a esa distancia del punto de una parada, o de cualquier punto del camino de un tramo, salen los
         *  recordatorios, se quita la línea verde de ubicación y se apunta la visita de «Ha vuelto». */
        RADIO_LLEGADA_M: 15,
        /** Tolerancia de un tramo para sus botones y su fuera de rango: la mayor distancia entre dos waypoints seguidos más
         *  TOLERANCIA_TRAMO_MARGEN_M, y nunca menos de TOLERANCIA_TRAMO_MINIMA_M (metros). */
        TOLERANCIA_TRAMO_MINIMA_M: 35,
        TOLERANCIA_TRAMO_MARGEN_M: 20,
        /** Fuera del radio, el final de la franja «fuera» (metros). */
        CERCA_M: 50,
        /** Fuera del radio, las franjas (metros): hasta CERCA_M, «fuera»; hasta LEJOS_M, «desviado»; hasta PERDIDO_M, «lejos»;
         *  más allá, «perdido». */
        LEJOS_M: 150,
        PERDIDO_M: 2000,
        /** La gracia de cada franja (milisegundos): lo que el usuario puede estar fuera del radio, desde que sale, antes de
         *  que se le apaguen el vídeo, el audio y el reto y el elemento a medias vuelva a empezar (guía §25.7). «fuera» da
         *  margen a un recado junto a la parada; las demás, 15 minutos: un rodeo por obras, o la bici o el patinete, que a
         *  25 km/h se alejan casi 3 km en 7 minutos. Se cuenta una vez por salida, también tras recargarse la app o hijo2, y
         *  la corta volver dentro de rango. «Avanzar» no tiene gracia: se apaga en cuanto se confirma la salida. La ayuda
         *  (ubicación y mapas) tampoco la espera: se habilita al instante, en cualquier franja (guía §31.4). */
        GRACIA_MS: { fuera: 7 * 60 * 1000, desviado: 15 * 60 * 1000, lejos: 15 * 60 * 1000, perdido: 15 * 60 * 1000 },
        /** Una llegada, una salida de rango y una vuelta a él se confirman con CONFIRMACION_LLEGADA de las últimas
         *  VENTANA_LLEGADA lecturas. */
        VENTANA_LLEGADA: 4,
        CONFIRMACION_LLEGADA: 2,
        /** Quien ya llegó se da por salido cuando se aleja más que el radio por este factor. */
        MARGEN_SALIDA: 1.5,
        /** Parte de la longitud real de un tramo que hay que recorrer antes de poder llegar a su final. */
        RECORRIDO_MINIMO_TRAMO: 0.4,
        /** El recorrido de un tramo no cuenta un paso menor que el ruido de la lectura: el mayor de RECORRIDO_PASO_MINIMO_M y
         *  su precisión por RECORRIDO_FACTOR_PRECISION (metros; nunca más que lo que el tramo exige). Tampoco un salto que no
         *  cabe en lo que se recorre a RECORRIDO_VELOCIDAD_MAXIMA_KMH (km/h: a pie, en bici o en patinete) en el tiempo entre
         *  las dos lecturas, más el error de las dos: es un fallo del GPS o un vehículo, y la referencia se mueve hasta él. */
        RECORRIDO_PASO_MINIMO_M: 10,
        RECORRIDO_FACTOR_PRECISION: 1.5,
        RECORRIDO_VELOCIDAD_MAXIMA_KMH: 30,
        /** El bloqueo por lejanía: a más de ZONA_M de toda la ruta, con ZONA_LECTURAS_PARA_BLOQUEAR lecturas seguidas de
         *  precisión no peor que ZONA_PRECISION_MAXIMA_M, comprobadas cada ZONA_ESPERA_MS mientras no hay bloqueo. */
        ZONA_M: 5000,
        ZONA_PRECISION_MAXIMA_M: 100,
        ZONA_LECTURAS_PARA_BLOQUEAR: 3,
        ZONA_ESPERA_MS: 3 * 60 * 1000
    },

    /**
     * Configuración de mapa
     */
    MAPA: {
        /** El zoom con el que nace el mapa y al que vuelve la vista en un cambio de modo; también el más cercano al que se
         *  aleja la cámara en un cambio de parada o tramo (_encuadreAlejado, js/funciones-mapa.js). */
        ZOOM_INICIAL: 15,

        /** El zoom al que la cámara acerca cada parada o tramo. */
        ZOOM_ACERCADO: 18,

        /** El zoom con el que el botón de ubicación centra el mapa en el usuario, y lo que dura esa animación (setMapView,
         *  js/funciones-mapa.js). */
        ZOOM_UBICACION: 16,
        ANIMACION_UBICACION_MS: 300,

        /** El zoom más lejano del mapa (el `minZoom` del constructor): unos 100 km de alto en un móvil, con los nombres de los
         *  pueblos y las ciudades de alrededor de València (js/estilos-mapa.js). Las teselas del IGN traen las capitales de
         *  municipio desde el 9. El mapa completo y el del vídeo se alejan lo mismo (mapaDelCallejero, js/estilos-mapa.js). */
        ZOOM_MIN: 9,

        /** El tope del mapa. El satélite (las ortofotos del PNOA) tiene teselas hasta el 20, y el callejero y el nocturno son
         *  vectoriales: ninguno se queda en blanco en el 19. El mapa completo y el del vídeo se acercan lo mismo
         *  (mapaDelCallejero, js/estilos-mapa.js). */
        ZOOM_MAX: 19,

        /** El mapa completo nunca se abre más lejos de este zoom (decisión del usuario): si a él la ruta no cabe entera, se
         *  ve alejándolo con los dedos. Más lejos, las teselas del callejero solo traen el núcleo urbano, en gris
         *  (_camaraDeLaRuta, mapa-completo.html). */
        ZOOM_MINIMO_AL_ABRIR_EL_MAPA_COMPLETO: 12,

        /** La animación de la cámara en cada cambio de parada o tramo: alejar y acercar, 2,5 s en total; sin elemento
         *  anterior, solo acercar. En un cambio de modo, la vuelta a la vista por defecto dura los 2,5 s en CASA, y en
         *  AVENTURA lo que dura alejar, porque detrás llega el acercamiento al primer elemento. */
        ANIMACION_ALEJAR_MS: 1000,
        ANIMACION_ACERCAR_MS: 1500,

        /** Centro por defecto (Valencia) */
        CENTRO_DEFECTO: {
            lat: 39.4699,
            lng: -0.3763
        }
    }
};

// Hacer CONFIG disponible globalmente: lo lee js/logger.js (CONFIG.DEBUG.NIVEL_LOG) en cada llamada, desde cualquier frame, en la
// ventana de arriba de todas. Solo ella lo publica: un iframe que importe este módulo (hijo2, para CONFIG.GPS) no deja una copia suya,
// y el nivel de log sale de un solo sitio.
if (globalThis.window !== undefined && globalThis.parent === globalThis) {
    globalThis.__vv_config = CONFIG;
}
