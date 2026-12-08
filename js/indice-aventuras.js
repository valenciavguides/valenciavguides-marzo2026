// js/indice-aventuras.js
// Metadatos estáticos de cada aventura (lo que no es computable desde los arrays).
// Los totales (totalParadas, totalTramos, totalRetos, totalMonumentos, totalAudios)
// van escritos aquí, en cada aventura: la selección (En-busca-del-tesoro.html) los lee de este
// fichero, y `npm run verificar-totales` los recalcula desde los datos y falla si difieren.
//
// `categoria` es la categoría de PRECIO de la aventura: 'corta' o 'larga'. Todas las de una categoría cuestan
// lo mismo. No se deduce de la distancia ni del tiempo: la decide el autor, y TODA aventura tiene que llevarla
// —una aventura sin categoría no se puede elegir en la selección, y `npm run verificar-datos` falla—. De ella
// depende a qué aventuras puede cambiar quien ya ha hecho la pantalla de pago (solo a las de la categoría que
// pagó) y para qué aventuras vale un código de compra (docs/GUIA-COMPLETA.md §16.2).

// Cada idioma, en el orden de sus banderas en pantalla: su nombre (lo enseñan los carteles, el modal de fin y la etiqueta
// de su bandera) y su bandera. Es la única tabla de banderas: de aquí salen las de P2 y P3 de la selección (montarBanderas,
// js/utils.js) y las de la ventana del botón de idioma del vídeo de introducción.
export const MAPEO_IDIOMAS = {
    es: { nombre: 'Español', bandera: 'imagenes/imagenes-aplicación/bandera_españa.png' },
    en: { nombre: 'English', bandera: 'imagenes/imagenes-aplicación/bandera_inglesa.png' },
    fr: { nombre: 'Français', bandera: 'imagenes/imagenes-aplicación/bandera_francia.png' },
    it: { nombre: 'Italiano', bandera: 'imagenes/imagenes-aplicación/bandera_italia.png' },
    nl: { nombre: 'Nederlands', bandera: 'imagenes/imagenes-aplicación/bandera_paises_bajos.png' },
    ja: { nombre: '日本語', bandera: 'imagenes/imagenes-aplicación/bandera_japon.png' },
    de: { nombre: 'Deutsch', bandera: 'imagenes/imagenes-aplicación/bandera_alemania.png' },
    zh: { nombre: '中文', bandera: 'imagenes/imagenes-aplicación/bandera_china.png' },
    pl: { nombre: 'Polski', bandera: 'imagenes/imagenes-aplicación/bandera_polonia.png' },
    pt: { nombre: 'Português', bandera: 'imagenes/imagenes-aplicación/bandera_portugal.png' },
    ru: { nombre: 'Русский', bandera: 'imagenes/imagenes-aplicación/bandera_rusia.png' },
    uk: { nombre: 'Українська', bandera: 'imagenes/imagenes-aplicación/bandera_ucrania.png' }
};

export const INDICE_AVENTURAS = {
    Aventura1: {
        id: 'Aventura1',
        nombre: 'València centro histórico 1',
        disponible: true,
        totalParadas: 41,
        totalTramos: 24,
        totalRetos: 36,
        totalMonumentos: 23,
        totalAudios: 66,
        tiempoEstimado: 216000, // segundos (60 horas)
        distanciaKm: 4,
        vehiculo: '👣',
        categoria: 'corta',
        idiomas: {
            es: { disponible: true },
            en: { disponible: true },
            fr: { disponible: true },
            it: { disponible: true },
            nl: { disponible: true },
            ja: { disponible: true },
            de: { disponible: true },
            zh: { disponible: true },
            pl: { disponible: true },
            pt: { disponible: true },
            ru: { disponible: true },
            uk: { disponible: true }
        }
    },
    Aventura2: {
        id: 'Aventura2',
        nombre: 'València centro histórico 2',
        disponible: true,
        totalParadas: 31,
        totalTramos: 19,
        totalRetos: 26,
        totalMonumentos: 17,
        totalAudios: 51,
        tiempoEstimado: 216000, // segundos (60 horas)
        distanciaKm: 4,
        vehiculo: '👣',
        categoria: 'corta',
        idiomas: {
            es: { disponible: true },
            en: { disponible: true },
            fr: { disponible: true },
            it: { disponible: true },
            nl: { disponible: true },
            ja: { disponible: true },
            de: { disponible: true },
            zh: { disponible: true },
            pl: { disponible: true },
            pt: { disponible: true },
            ru: { disponible: true },
            uk: { disponible: true }
        }
    },
    Aventura3: {
        id: 'Aventura3',
        nombre: 'Ciudad de las Artes y las Ciencias',
        disponible: true,
        totalParadas: 40,
        totalTramos: 29,
        totalRetos: 29,
        totalMonumentos: 35,
        totalAudios: 70,
        tiempoEstimado: 216000, // segundos (60 horas)
        distanciaKm: 10,
        vehiculo: '🚲🛴',
        categoria: 'corta',
        idiomas: {
            es: { disponible: true },
            en: { disponible: true },
            fr: { disponible: true },
            it: { disponible: true },
            nl: { disponible: true },
            ja: { disponible: true },
            de: { disponible: true },
            zh: { disponible: true },
            pl: { disponible: true },
            pt: { disponible: true },
            ru: { disponible: true },
            uk: { disponible: true }
        }
    },
    Aventura4: {
        id: 'Aventura4',
        nombre: 'Parque de Cabecera y Viveros',
        disponible: true,
        totalParadas: 36,
        totalTramos: 28,
        totalRetos: 22,
        totalMonumentos: 44,
        totalAudios: 65,
        tiempoEstimado: 216000, // segundos (60 horas)
        distanciaKm: 10,
        vehiculo: '🚲🛴',
        categoria: 'corta',
        idiomas: {
            es: { disponible: true },
            en: { disponible: true },
            fr: { disponible: true },
            it: { disponible: true },
            nl: { disponible: true },
            ja: { disponible: true },
            de: { disponible: true },
            zh: { disponible: true },
            pl: { disponible: true },
            pt: { disponible: true },
            ru: { disponible: true },
            uk: { disponible: true }
        }
    },
    Aventura5: {
        id: 'Aventura5',
        nombre: 'Murallas de València',
        disponible: true,
        totalParadas: 37,
        totalTramos: 24,
        totalRetos: 30,
        totalMonumentos: 21,
        totalAudios: 62,
        tiempoEstimado: 216000, // segundos (60 horas)
        distanciaKm: 6,
        vehiculo: '🚲🛴',
        categoria: 'corta',
        idiomas: {
            es: { disponible: true },
            en: { disponible: true },
            fr: { disponible: true },
            it: { disponible: true },
            nl: { disponible: true },
            ja: { disponible: true },
            de: { disponible: true },
            zh: { disponible: true },
            pl: { disponible: true },
            pt: { disponible: true },
            ru: { disponible: true },
            uk: { disponible: true }
        }
    },
    AventuraFallas: {
        id: 'AventuraFallas',
        nombre: 'València en Fallas',
        disponible: true,
        totalParadas: 28,
        totalTramos: 18,
        totalRetos: 21,
        totalMonumentos: 21,
        totalAudios: 47,
        tiempoEstimado: 216000, // segundos (60 horas)
        distanciaKm: 4,
        vehiculo: '👣',
        categoria: 'corta',
        idiomas: {
            es: { disponible: true },
            en: { disponible: true },
            fr: { disponible: true },
            it: { disponible: true },
            nl: { disponible: true },
            ja: { disponible: true },
            de: { disponible: true },
            zh: { disponible: true },
            pl: { disponible: true },
            pt: { disponible: true },
            ru: { disponible: true },
            uk: { disponible: true }
        }
    },
    Aventura34km: {
        id: 'Aventura34km',
        nombre: 'Aventura 34 kilómetros',
        disponible: true,
        totalParadas: 139,
        totalTramos: 97,
        totalRetos: 91,
        totalMonumentos: 91,
        totalAudios: 237,
        tiempoEstimado: 540000, // segundos (150 horas)
        distanciaKm: 34,
        vehiculo: '🚲🛴👣',
        categoria: 'larga',
        idiomas: {
            es: { disponible: true },
            en: { disponible: true },
            fr: { disponible: true },
            it: { disponible: true },
            nl: { disponible: true },
            ja: { disponible: true },
            de: { disponible: true },
            zh: { disponible: true },
            pl: { disponible: true },
            pt: { disponible: true },
            ru: { disponible: true },
            uk: { disponible: true }
        }
    }
};
