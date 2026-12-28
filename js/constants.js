/**
 * Constantes utilizadas en toda la aplicación
 * @module Constants
 */

/**
 * Niveles de log disponibles
 */
export const LOG_LEVELS = {
    DEBUG: 0,
    INFO: 1,
    WARN: 2,
    ERROR: 3,
    NONE: 4
};

/**
 * Modos de la aplicación
 */
export const MODOS = {
    CASA: 'casa',
    AVENTURA: 'aventura'
};

/**
 * ¿Es uno de los dos modos de la aplicación? La única comprobación de un modo: viaja y se guarda siempre como uno de los
 * dos valores de MODOS, sin otras formas que tolerar (mayúsculas, espacios, objetos).
 */
export function esModoValido(modo) {
    return modo === MODOS.CASA || modo === MODOS.AVENTURA;
}

/**
 * El modo con el que empieza una sesión: CASA con el modo DEV, AVENTURA sin él. Lo leen la activación de una aventura,
 * que lo guarda y lo aplica, y la lectura de una sesión guardada cuyo modo no vale, que se reanuda en este
 * (codigo-padre.html).
 */
export function modoDeInicio(dev) {
    return dev === true ? MODOS.CASA : MODOS.AVENTURA;
}

/**
 * Los tipos de elemento que son puntos del recorrido de una aventura: los que tienen su entrada en la tabla del mapa
 * (js/valencia/coordenadas-aventuras.js). Las filas pre-intro1 e intro de js/valencia/aventuras-ID-padre.js no la tienen. Lo leen la lista
 * de hijo5 y el listado de paradas (codigo-padre.html), el destino del GPS (js/funciones-mapa.js) y la comprobación de
 * los datos (tools/verificar-datos-aventuras.js).
 */
export const TIPOS_NAVEGABLES = ['inicio', 'parada', 'tramo'];

/**
 * Los números del mapa que lleva el id de un punto del recorrido. El de la salida o una parada, AvX-P-<números><letra>:
 * Av1-P-5; Av1-P-6a, una de las paradas que comparten sitio, con su letra en el orden del paseo; Av1-P-8y9, la de dos
 * números; Av4-P-v2yv3, en los Jardines del Real. El de un tramo, AvX-TR-<salida>-<llegada><letra>: Av1-TR-6-7;
 * Av3-TR-18-sn, que llega a un sitio sin número; Av1-TR-23-23a, uno de los que comparten salida y llegada. Lo leen el
 * rótulo del audio (js/nombres-en-pantalla.js) y, con numeroInterno, la etiqueta de la lista de hijo5 (codigo-padre.html)
 * y el título de cada elemento en los guiones (tools/lib/guiones.js). null si no es el id de un punto del recorrido.
 * @returns {{tipo: 'parada', numeros: string[], letra: string}|{tipo: 'tramo', salida: string[], llegada: string[], letra: string}|null}
 */
export function numerosDelId(id) {
    const m = /^Av[0-9A-Za-z]+-(P|TR)-(.+)$/.exec(String(id ?? ''));
    if (!m) return null;
    const numeros = (trozo) => (trozo === 'sn' ? [] : trozo.split('y'));
    if (m[1] === 'P') {
        const p = /^(v?\d+(?:yv?\d+)*)([a-z]?)$/.exec(m[2]);
        return p ? { tipo: 'parada', numeros: numeros(p[1]), letra: p[2] } : null;
    }
    const t = /^(v?\d+(?:yv?\d+)*|sn)-(v?\d+(?:yv?\d+)*|sn)([a-z]?)$/.exec(m[2]);
    return t ? { tipo: 'tramo', salida: numeros(t[1]), llegada: numeros(t[2]), letra: t[3] } : null;
}

/**
 * Los números de un punto del recorrido como los escriben sus nombres internos —la etiqueta de la lista de hijo5, el título
 * de cada elemento en los guiones y en los comentarios de los datos—: «5», «6a», «8/9», «v2/v3»; en un tramo, su salida y
 * su llegada, «3→4», «-→21», «23→23a». null si no es el id de un punto del recorrido.
 */
export function numeroInterno(id) {
    const partes = numerosDelId(id);
    if (partes === null) return null;
    const texto = (numeros) => numeros.join('/') || '-';
    return partes.tipo === 'tramo' ? `${texto(partes.salida)}→${texto(partes.llegada)}${partes.letra}` : `${texto(partes.numeros)}${partes.letra}`;
}

/**
 * Un número del mapa como lo enseñan el mapa completo (sus píldoras y su ficha, mapa-completo.html) y el rótulo del audio
 * (js/nombres-en-pantalla.js): tal cual, salvo los de los Jardines del Real, que en los datos llevan una «v» delante
 * (v1…v13) y ahí no, como los nombran los textos (decisión del usuario).
 */
export function numeroEnPantalla(numero) {
    return String(numero ?? '').replace(/^v/i, '');
}

/** Los campos de un punto del mapa que son una foto suya: `imagen`, `imagen2`, `imagen3`… */
export const CAMPO_DE_FOTO = /^imagen(?:[2-9]|[1-9]\d+)?$/;

/**
 * Las fotos de un punto del mapa (una entrada de js/valencia/coordenadas-aventuras.js), en el orden de su número: todas las que
 * lleve, sin tope (decisión del usuario); un campo vacío no cuenta, y las de detrás salen igual. Con ella las leen la
 * ventana de la imagen y la precarga que la adelanta (codigo-padre.html) y los guiones (tools/lib/guiones.js).
 */
export function fotosDe(punto) {
    const numero = (campo) => Number(campo.slice('imagen'.length) || 1);
    return Object.keys(punto).filter((campo) => CAMPO_DE_FOTO.test(campo)).sort((a, b) => numero(a) - numero(b))
        .map((campo) => punto[campo]).filter((foto) => typeof foto === 'string' && foto.trim() !== '');
}

/**
 * Tipos de mensajes para la comunicación entre iframes
 * Organizados por categorías para mejor mantenimiento
 */
export const TIPOS_MENSAJE = {
    SISTEMA: {
        CAMBIO_MODO: 'SISTEMA.CAMBIO_MODO',
        CAMBIO_MODO_ENTENDIDO: 'SISTEMA.CAMBIO_MODO_ENTENDIDO',
        CAMBIO_MODO_EFECTUADO: 'SISTEMA.CAMBIO_MODO_EFECTUADO',
        HIJO_LISTO: 'SISTEMA.HIJO_LISTO',
        HIJO_PREPARADO: 'SISTEMA.HIJO_PREPARADO',
        PADRE_DATOS: 'SISTEMA.PADRE_DATOS',
        PADRE_CONFIRMA_HIJO_LISTO: 'SISTEMA.PADRE_CONFIRMA_HIJO_LISTO',
        HEARTBEAT: 'SISTEMA.HEARTBEAT',
        HEARTBEAT_RESPONSE: 'SISTEMA.HEARTBEAT_RESPONSE',
        NACK: 'SISTEMA.NACK',
        ERROR: 'SISTEMA.ERROR',
        CONFIRMACION: 'SISTEMA.CONFIRMACION',
        LO_QUE_FALTA: 'SISTEMA.LO_QUE_FALTA',
        IDIOMA: 'SISTEMA.IDIOMA',
        VOLVER_A_PEDIR: 'SISTEMA.VOLVER_A_PEDIR'
    },
    NAVEGACION: {
        CAMBIO_PARADA: 'NAVEGACION.CAMBIO_PARADA',
        ACTUALIZAR_ESTADO: 'NAVEGACION.ACTUALIZAR_ESTADO',
        LLEGADA_DETECTADA: 'NAVEGACION.LLEGADA_DETECTADA',
        MOSTRAR_UBICACION_POLYLINE: 'NAVEGACION.MOSTRAR_UBICACION_POLYLINE',
        USUARIO_FUERA_RANGO: 'NAVEGACION.USUARIO_FUERA_RANGO',
        MOSTRAR_MAPA_COMPLETO: 'NAVEGACION.MOSTRAR_MAPA_COMPLETO',
        GPS: {
            ACTIVAR: 'NAVEGACION.GPS.ACTIVAR',
            RESTRINGIDO: 'NAVEGACION.GPS.RESTRINGIDO',
            DENTRO_DE_RANGO: 'NAVEGACION.GPS.DENTRO_DE_RANGO'
        },
        LISTA_PARADAS: 'NAVEGACION.LISTA_PARADAS'
    },
    DATOS: {
        SOLICITAR_AUDIOS: 'DATOS.SOLICITAR_AUDIOS',
        SOLICITAR_RETOS: 'DATOS.SOLICITAR_RETOS'
    },
    AUDIO: {
        REPRODUCIR_REQUEST: 'AUDIO.REPRODUCIR_REQUEST',
        FIN_REPRODUCCION: 'AUDIO.FIN_REPRODUCCION',
        ERROR: 'AUDIO.ERROR',
        ESTADO_ACTUALIZADO: 'AUDIO.ESTADO_ACTUALIZADO'
    },
    CONTROL: {
        HABILITAR: 'CONTROL.HABILITAR',
        DESHABILITAR: 'CONTROL.DESHABILITAR',
        DEV_CINCO_TOQUES: 'CONTROL.DEV_CINCO_TOQUES'
    },
    RETO: {
        MOSTRAR: 'RETO.MOSTRAR',
        // OCULTAR es siempre hijo4→padre ("cierra la ventana del reto"). LIMPIAR_ESTADO es
        // el mensaje distinto que usa el padre para pedirle a hijo4, en la otra dirección,
        // que limpie su estado interno tras esconderla — antes ambas direcciones reusaban
        // OCULTAR con significados distintos, lo que confundía al leer el código sin avisar
        // de que el mismo tipo viaja en dos sentidos con dos efectos diferentes.
        OCULTAR: 'RETO.OCULTAR',
        LIMPIAR_ESTADO: 'RETO.LIMPIAR_ESTADO',
        COMPLETADO: 'RETO.COMPLETADO',
        SOLICITAR_RETO: 'RETO.SOLICITAR_RETO'
    },
    UI: {
        ACCION_USUARIO: 'UI.ACCION_USUARIO',
        CLOSE_MENUS: 'UI.CLOSE_MENUS',
        NAVEGACION_EXTERNA: 'UI.NAVEGACION_EXTERNA',
        // Una capa de dentro de un hijo que el botón atrás cierra (js/capa-con-atras.js): el hijo avisa al padre
        // al abrirla y al cerrarla (CAPA_ABIERTA, `{ abierta }`), y el padre le pide que la cierre (CERRAR_CAPA).
        CAPA_ABIERTA: 'UI.CAPA_ABIERTA',
        CERRAR_CAPA: 'UI.CERRAR_CAPA',
        // La lupa momentánea de los botones de un hijo (js/lupa.js): el hijo le cuenta al padre el gesto de dos dedos o de
        // Ctrl+rueda sobre sus botones (`{ activa, escala, x, y, dx, dy }`), y el padre agranda su pieza mientras dura.
        LUPA: 'UI.LUPA',
        // El brillo de los botones de un hijo (js/halos-de-la-u.js): el hijo le dice al padre cuáles brillan y dónde (BRILLO,
        // `{ botones: [{ x, y, brillo }] }`) y cuándo gira uno (GIRO, `{ x, y }`), y el padre pinta sus halos encima de su marco.
        BRILLO: 'UI.BRILLO',
        GIRO: 'UI.GIRO'
    },
    SELECCION: {
        IDIOMA_SELECCIONADO: 'SELECCION.IDIOMA_SELECCIONADO',
        AVENTURA_SELECCIONADA: 'SELECCION.AVENTURA_SELECCIONADA',
        AVENTURA_ACTIVADA: 'SELECCION.AVENTURA_ACTIVADA',
        TERMINOS_ACEPTADOS: 'SELECCION.TERMINOS_ACEPTADOS',
        VIDEO_INTRO_TERMINADO: 'SELECCION.VIDEO_INTRO_TERMINADO',
        CODIGO_VALIDADO: 'SELECCION.CODIGO_VALIDADO',
        CODIGO_DEV_VALIDADO: 'SELECCION.CODIGO_DEV_VALIDADO',
        P15_MOSTRADA: 'SELECCION.P15_MOSTRADA',
        REINICIAR: 'SELECCION.REINICIAR',
        IDIOMA_CONFIRMADO: 'SELECCION.IDIOMA_CONFIRMADO',
        AVISOS_DISPOSITIVO_CERRADOS: 'SELECCION.AVISOS_DISPOSITIVO_CERRADOS'
    },
    TEMPORIZADOR: {
        TOGGLE: 'TEMPORIZADOR.TOGGLE'
    },
    PARADAS: {
        LISTADO_TOGGLE: 'PARADAS.LISTADO_TOGGLE'
    },
    PUZZLE: {
        COMPLETADO: 'PUZZLE.COMPLETADO',
        TIMEOUT: 'PUZZLE.TIMEOUT'
    },
    CHAT: {
        CERRAR: 'CHAT.CERRAR',
        ESTADO_PADRE: 'CHAT.ESTADO_PADRE',
        /**
         * hijo6 → padre. El usuario pide un rescate desde el asistente de soporte.
         * Se envía con acuse (`enviarMensajeConConfirmacion`) porque su respuesta decide
         * lo que ve a continuación: un mensaje perdido dejaría el botón mudo.
         *
         * El padre responde SIEMPRE con un objeto —nunca `undefined`— diciendo si puede
         * concederse y por qué no, si no. Ver `docs/GUIA-COMPLETA.md` §25.19.
         */
        RESCATE_SOLICITADO: 'CHAT.RESCATE_SOLICITADO'
    },
    /**
     * El mapa completo (`mapa-completo.html`), que el padre abre en un overlay.
     *
     * No importa datos: los pide. Abrir su URL a pelo deja el mapa vacío porque no tiene a
     * quién pedírselos, sin necesidad de ningún guard. El día que los datos vengan del
     * backend, esa página no se entera: el padre los pedirá con token y le mandará lo mismo.
     */
    MAPA_COMPLETO: {
        SOLICITAR_DATOS: 'MAPA_COMPLETO.SOLICITAR_DATOS',
        DATOS: 'MAPA_COMPLETO.DATOS',
        /** El overlay ya está visible: es cuando el mapa puede medirse y encuadrar. */
        VISIBLE: 'MAPA_COMPLETO.VISIBLE'
    }
};
