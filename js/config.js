/**
 * @fileoverview Configuración centralizada para ValenciaVGuides
 * @version 2.0.0
 *
 * Solo lleva los parámetros que algún código lee: el nivel de log, el timeout de
 * confirmación del bus, la precisión mínima del GPS y la vista por defecto del mapa.
 * Un valor que no esté aquí no se configura desde este fichero.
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
        /** Radio de llegada (metros) a una parada, al punto de salida y al final de un tramo: el del círculo naranja. */
        RADIO_LLEGADA_M: 15,
        /** Tolerancia de un tramo para sus botones y su fuera de rango: la mayor distancia entre dos waypoints seguidos más
         *  TOLERANCIA_TRAMO_MARGEN_M, y nunca menos de TOLERANCIA_TRAMO_MINIMA_M (metros). */
        TOLERANCIA_TRAMO_MINIMA_M: 35,
        TOLERANCIA_TRAMO_MARGEN_M: 20,
        /** «Cerca» (metros): la proximidad real de los recordatorios, la distancia que quita la línea verde de ubicación y
         *  marca la visita de «Ha vuelto»; y, fuera del radio, el final de la franja «fuera». */
        CERCA_M: 50,
        /** Fuera del radio, las franjas (metros): hasta CERCA_M, «fuera»; hasta LEJOS_M, «desviado»; hasta PERDIDO_M, «lejos»;
         *  más allá, «perdido». */
        LEJOS_M: 150,
        PERDIDO_M: 2000,
        /** La gracia de cada franja antes de restringir el vídeo, «avanzar», el audio y el reto (milisegundos). «fuera» y
         *  «desviado» dan margen a un desvío de verdad (un recado, un rodeo por obras); «lejos» y «perdido» no tienen: a esa
         *  distancia ya no es un desvío sino un abandono o un error. La ayuda (ubicación y mapas) no espera la gracia: se
         *  habilita al instante, en cualquier franja (guía §31.4). */
        GRACIA_MS: { fuera: 7 * 60 * 1000, desviado: 15 * 60 * 1000, lejos: 0, perdido: 0 },
        /** Una llegada, o una vuelta a rango, se confirma con CONFIRMACION_LLEGADA lecturas dentro entre las últimas
         *  VENTANA_LLEGADA. */
        VENTANA_LLEGADA: 4,
        CONFIRMACION_LLEGADA: 2,
        /** Quien ya llegó se da por salido cuando se aleja más que el radio por este factor. */
        MARGEN_SALIDA: 1.5,
        /** Parte de la longitud real de un tramo que hay que recorrer antes de poder llegar a su final. */
        RECORRIDO_MINIMO_TRAMO: 0.4,
        /** El recorrido de un tramo no cuenta un paso menor que el ruido de la lectura: el mayor de RECORRIDO_PASO_MINIMO_M y
         *  su precisión por RECORRIDO_FACTOR_PRECISION (nunca más que lo que el tramo exige). Un salto de más de
         *  RECORRIDO_SALTO_MAXIMO_M no se cuenta: es imposible andando, y la referencia se mueve hasta él (metros). */
        RECORRIDO_PASO_MINIMO_M: 10,
        RECORRIDO_FACTOR_PRECISION: 1.5,
        RECORRIDO_SALTO_MAXIMO_M: 150,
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

        /** El tope del mapa: el modo Callejero (OSM estándar) no tiene teselas más allá del 19, y pasado ese nivel su capa
         *  deja de dibujarse y el mapa se queda en blanco. El Satélite llega más lejos y el Nocturno es vectorial, pero el
         *  tope lo marca el más corto de los tres. */
        ZOOM_MAX: 19,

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

// Hacer CONFIG disponible globalmente: lo lee js/logger.js (CONFIG.DEBUG.NIVEL_LOG) en cada llamada. Solo la ventana de arriba la
// publica: un iframe que importe este módulo (hijo2, para CONFIG.GPS) tendría una copia propia, el logger la preferiría a la del padre y
// el nivel de log dejaría de tener una única fuente; los iframes miran hacia arriba (js/logger.js).
if (globalThis.window !== undefined && globalThis.parent === globalThis) {
    globalThis.__vv_config = CONFIG;
}
