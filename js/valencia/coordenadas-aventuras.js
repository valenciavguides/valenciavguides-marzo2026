/*
 * IMPORTANTE: las coordenadas se escriben con sus decimales tal cual, también los ceros del final (por ejemplo 39.479210),
 * para que su formato no cambie y cada cambio de verdad se vea en las revisiones. Por eso van como texto,
 * `Number('39.479210')`: escritas como número, un formateador (Prettier) les quitaría esos ceros; una cadena no la toca.
 */
/*
 * ESTRUCTURA DE ENTRADAS — tres tipos posibles dentro del array .coordenadas
 *
 * ── REFERENCIA ────────────────────────────────────────────────────────────────
 * Monumentos visibles en mapa-completo.html como marcadores numerados.
 * {
 *   tipo: 'referencia',
 *   id: 'REF-N',
 *   mapa_numero: N,
 *   dibujo: string | null,       ← el dibujo de su número (su id en js/monumentos.js); el número va en su sitio, el de su
 *                                   dibujo, que le pone el bucle del final. null: sin dibujo, a propósito
 *   coordenadas: { lat, lng },   ← solo sin dibujo: su sitio, escrito
 *   nombre: string,
 *   imagen: string
 * }
 *
 * ── INICIO / PARADA ───────────────────────────────────────────────────────────
 * Puntos donde el usuario se detiene. 'inicio' es la parada 0 de la aventura.
 * {
 *   tipo: 'inicio' | 'parada',
 *   id: 'AvX-P-N',
 *   parada: N + 3,
 *   mapa_numero: N,
 *   nombre: string,
 *   coordenadas: { lat, lng },   ← coordenadas bajo .coordenadas
 *   imagen: string,              ← su foto; las demás, en imagen2, imagen3…
 *   imagenes_idioma: [string],   ← las fotos que llevan texto, por su nombre, sin carpeta ni extensión (opcional)
 *   dibujos: [string]            ← los dibujos que salen sin número en su mapa completo, cada uno en su sitio (opcional)
 * }
 *
 * POR QUÉ .parada = N + 3 (y el id no):
 * Antes de la parada 0 de cada aventura existen 3 elementos que el usuario
 * recorre igualmente pero que no tienen coordenadas y por eso no viven en este
 * archivo: pre-intro1, pre-intro2 e intro (definidos en aventuras-ID-padre.js,
 * con reto_id "PZ-intro", "R1-AvX" y "R2-AvX"). El primer reto real de la
 * parada 0 es, en consecuencia, el reto 3 (ver retos-aventuras.js) — ese mismo
 * +3 se traslada aquí al campo .parada, que numera la posición global de la
 * parada dentro de la aventura completa (intro incluida).
 * El id ('AvX-P-N') y el comentario "// Parada N:" que precede a cada bloque
 * NO llevan ese +3: ambos numeran solo la posición dentro de este archivo
 * (0-indexada), por eso id y comentario coinciden entre sí pero no con .parada.
 *
 * ── TRAMO ─────────────────────────────────────────────────────────────────────
 * Recorrido entre dos paradas. Las coordenadas NO van bajo .coordenadas sino
 * directamente en .inicio, .fin y cada elemento de .waypoints.
 * {
 *   tipo: 'tramo',
 *   id: 'AvX-TR-N',
 *   tramo: N,
 *   mapa_numero: string,         ← p.ej. "1→2"
 *   nombre: string,
 *   inicio: { lat, lng },        ← punto de inicio del tramo
 *   waypoints: [{ lat, lng }],   ← puntos intermedios (puede ser vacío)
 *   fin: { lat, lng },           ← punto final del tramo
 *   imagen: string,              ← su foto; las demás, en imagen2, imagen3…
 *   video: string,
 *   dibujos: [string]            ← como en una parada (opcional)
 * }
 *
 * NOTA PARA NUEVAS AVENTURAS: los tramos no tienen campo .coordenadas.
 * Para obtener una coordenada representativa de un tramo usa .inicio o .fin.
 */
import { MONUMENTOS } from './monumentos.js';

export const DATOS_AVENTURAS = {
  Aventura1: {
      coordenadas: [
    // poner las coordenadas específicas de los puntos a visitar del mapa.
    {
        tipo: "referencia",
        id: "REF-1",
        mapa_numero: 1,
        dibujo: "torres-serranos",
        nombre: "Torres de Serranos",
        imagen: "imagenes/imagenes-aventuras/valencia/00_torres_de_serranos_back.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-2",
        mapa_numero: 2,
        coordenadas: { lat: Number('39.479770'), lng: Number('-0.375780') },
        dibujo: null,
        nombre: "Puente de Serranos (Plaza de la Crida)",
        imagen: "imagenes/imagenes-aventuras/valencia/torres_de_serranos_front.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-3",
        mapa_numero: 3,
        dibujo: "calle-muro-santa-ana-av1",
        nombre: "Calle Muro de Santa Ana",
        imagen: "imagenes/imagenes-aventuras/valencia/calle_muro_santa_ana.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-4",
        mapa_numero: 4,
        dibujo: "palacio-borgia-cortes-valencianas",
        nombre: "Palacio de los Borgia (Cortes Valencianas)",
        imagen: "imagenes/imagenes-aventuras/valencia/cortes_valencianas.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-5",
        mapa_numero: 5,
        dibujo: "iglesia-san-lorenzo",
        nombre: "Iglesia de San Lorenzo",
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_lorenzo.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-6",
        mapa_numero: 6,
        dibujo: "plaza-virgen",
        nombre: "Plaza de la Virgen",
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_de_la_virgen.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-7",
        mapa_numero: 7,
        dibujo: "plaza-decimo-junio-bruto",
        nombre: "Plaza Décimo Junio Bruto (Almoína)",
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_de_la_almoina.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-8",
        mapa_numero: 8,
        dibujo: "catedral",
        nombre: "Catedral de València",
        imagen: "imagenes/imagenes-aventuras/valencia/catedral_almoina.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-9",
        mapa_numero: 9,
        dibujo: "basilica",
        nombre: "Real Basílica de Nuestra Señora de los Desamparados",
        imagen: "imagenes/imagenes-aventuras/valencia/basilica_almoina.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-10",
        mapa_numero: 10,
        dibujo: "casa-gancho",
        nombre: "Casa del Punto de Gancho",
        imagen: "imagenes/imagenes-aventuras/valencia/casa_del_punt_de_gantxo.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-11",
        mapa_numero: 11,
        dibujo: "museo-arqueologia",
        nombre: "Museo Arqueológico de la Almoína",
        imagen: "imagenes/imagenes-aventuras/valencia/museo_la_almoina.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-12",
        mapa_numero: 12,
        dibujo: "palacio-episcopal",
        nombre: "Palacio Arzobispal",
        imagen: "imagenes/imagenes-aventuras/valencia/palacio_arzobispal.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-13",
        mapa_numero: 13,
        dibujo: "plaza-ayuntamiento",
        nombre: "Plaza del Ayuntamiento",
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_del_ayuntamiento.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-14",
        mapa_numero: 14,
        dibujo: "ayuntamiento",
        nombre: "Ayuntamiento de València",
        imagen: "imagenes/imagenes-aventuras/valencia/ayuntamiento.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-15",
        mapa_numero: 15,
        dibujo: "estacion-norte",
        nombre: "Estación del Norte",
        imagen: "imagenes/imagenes-aventuras/valencia/estacion_norte.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-16",
        mapa_numero: 16,
        dibujo: "plaza-toros",
        nombre: "Plaza de Toros",
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_toros.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-17",
        mapa_numero: 17,
        dibujo: "casa-estilo-arabe",
        nombre: "Casa estilo árabe",
        imagen: "imagenes/imagenes-aventuras/valencia/casa_arabe.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-18",
        mapa_numero: 18,
        dibujo: "correos",
        nombre: "Palacio de Comunicaciones (Correos)",
        imagen: "imagenes/imagenes-aventuras/valencia/correos.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-19",
        mapa_numero: 19,
        dibujo: "banco-central",
        nombre: "Banco de València",
        imagen: "imagenes/imagenes-aventuras/valencia/banco_de_valencia.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-20",
        mapa_numero: 20,
        dibujo: "museo-ceramica-marques-dos-aguas",
        nombre: "Palacio del Marqués de Dos Aguas (Museo Nacional de Cerámica)",
        imagen: "imagenes/imagenes-aventuras/valencia/marques_dos_aguas_2.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-21",
        mapa_numero: 21,
        dibujo: "mercado-central",
        nombre: "Mercado Central",
        imagen: "imagenes/imagenes-aventuras/valencia/mercado_central.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-22",
        mapa_numero: 22,
        dibujo: "iglesia-san-juan-del-mercado-plaza-del-mercado",
        nombre: "Real Parroquia de los Santos Juanes (San Juan del Mercado)",
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_juan_del_mercado.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-23",
        mapa_numero: 23,
        dibujo: "lonja",
        nombre: "Lonja de la Seda",
        imagen: "imagenes/imagenes-aventuras/valencia/lonja.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-24",
        mapa_numero: 24,
        dibujo: "plaza-doctor-lopez-collado",
        nombre: "Plaza del Doctor López Collado",
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_collado.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-25",
        mapa_numero: 25,
        dibujo: "plaza-negrito",
        nombre: "Plaza del Negrito",
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_negrito.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-26",
        mapa_numero: 26,
        dibujo: "calle-caballeros",
        nombre: "Calle Caballeros",
        imagen: "imagenes/imagenes-aventuras/valencia/calle_caballeros.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-27",
        mapa_numero: 27,
        dibujo: "palacio-generalitat",
        nombre: "Palacio de la Generalitat Valenciana",
        imagen: "imagenes/imagenes-aventuras/valencia/palau_de_la_generalitat.jpg"
    },

    // ────-------------------------------------------------
// coordenadas completas Aventura1 //

    // Parada 1a: Torres de Serranos (start) (Reto 3) (Párrafos: 223, 226, 228)
    {
        id: "Av1-P-1a",
        tipo: "inicio",
        parada: 3, // mapa número 1
        mapa_numero: 1,
        nombre: "Torres de Serranos (start)",
        coordenadas: { lat: Number('39.478760'), lng: Number('-0.376260') },
        imagen: "imagenes/imagenes-aventuras/valencia/00_torres_de_serranos_back.jpg",
        imagenes_idioma: ["murallas-valencia", "arquitectura-defensiva", "arquitectura-civil", "muralla-construccion-partes"],
    },

    // Tramo 1→2: Torres de Serranos → Plaza de la crida (Puente de Serranos)(Párrafos: 229, 5)
    {
        id: "Av1-TR-1-2",
        tipo: "tramo",
        tramo: 1, // De mapa número 1 a mapa número 2
        mapa_numero: "1→2",
        nombre: "Torres de Serranos → Plaza de la Crida (Puente de Serranos)",
        inicio: { lat: Number('39.478760'), lng: Number('-0.376260') },
        waypoints: [
            { lat: Number('39.479050'), lng: Number('-0.376130') },
            { lat: Number('39.479341'), lng: Number('-0.376408') },
            { lat: Number('39.479500'), lng: Number('-0.376210') },
            { lat: Number('39.479430'), lng: Number('-0.375970') }
        ],
        fin: { lat: Number('39.479590'), lng: Number('-0.375830') },
        imagen: "imagenes/imagenes-aventuras/valencia/00_torres_de_serranos_back.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/torres_de_serranos_front.jpg",
        video: "",
    },
    // Parada 2: Plaza de la crída (Puente de Serranos) (Reto 4) (Párrafos: 126, 233)
    {
        id: "Av1-P-2",
        tipo: "parada",
        parada: 4, // mapa número 2
        mapa_numero: 2,
        nombre: "Plaza de la Crida (Puente de Serranos)",
        coordenadas: { lat: Number('39.479590'), lng: Number('-0.375830') },
        imagen: "imagenes/imagenes-aventuras/valencia/torres_de_serranos_front.jpg",
    },
    // Tramo 2→3: Plaza de la crída → Calle Muro de Santa Ana (Párrafos: 81, 6-B)
    {
        id: "Av1-TR-2-3",
        tipo: "tramo",
        tramo: 2, // De mapa número 2 a mapa número 3
        mapa_numero: "2→3",
        nombre: "Plaza de la Crida → Calle Muro de Santa Ana",
        inicio: { lat: Number('39.479590'), lng: Number('-0.375830') },
        waypoints: [
            { lat: Number('39.479390'), lng: Number('-0.375200') },
            { lat: Number('39.479130'), lng: Number('-0.374760') },
            { lat: Number('39.478860'), lng: Number('-0.374900') },
            { lat: Number('39.478860'), lng: Number('-0.374700') },
        ],
        fin: { lat: Number('39.478660'), lng: Number('-0.374700') },
        imagen: "imagenes/imagenes-aventuras/valencia/torres_de_serranos_front.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/serranos_pont_fusta.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/calle_muro_santa_ana.jpg",
        video: "",
    },

    // Parada 3: calle Muro Santa Ana (Reto 5) (Párrafos: 68)
    {
        id: "Av1-P-3",
        tipo: "parada",
        parada: 5, // mapa número 3
        mapa_numero: 3,
        nombre: "Calle Muro de Santa Ana",
        coordenadas: { lat: Number('39.478660'), lng: Number('-0.374700') },
        imagen: "imagenes/imagenes-aventuras/valencia/calle_muro_santa_ana.jpg",
    },

    // Tramo 3→5: Calle Muro de Santa Ana → Iglesia de San Lorenzo (Párrafos: 52, 686)
    {
        id: "Av1-TR-3-5",
        tipo: "tramo",
        tramo: 3, // De mapa número 3 a mapa número 5, pasando por mapa número 4
        mapa_numero: "3→4→5",
        nombre: "Calle Muro de Santa Ana → Iglesia de San Lorenzo",
        inicio: { lat: Number('39.478660'), lng: Number('-0.374700') },
        waypoints: [
            { lat: Number('39.478210'), lng: Number('-0.374790')},
        ],
        fin: { lat: Number('39.477840'), lng: Number('-0.374850') },
        imagen: "imagenes/imagenes-aventuras/valencia/calle_muro_santa_ana.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/cortes_valencianas.jpg",
        video: "",
    },

    // Parada 5: Iglesia de San Lorenzo (Reto 6) (Párrafos: 682-B, 8-B, 462, 684, 683)
    {
        id: "Av1-P-5",
        tipo: "parada",
        parada: 6, // mapa número 5
        mapa_numero: 5,
        nombre: "Iglesia de San Lorenzo",
        coordenadas: { lat: Number('39.477820'), lng: Number('-0.374870') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_lorenzo.jpg",
    },

    // Tramo 5→6: Iglesia de San Lorenzo → Plaza de la Virgen (Párrafos: 465-B)
    {
        id: "Av1-TR-5-6",
        tipo: "tramo",
        tramo: 4, // De mapa número 5 a mapa número 6
        mapa_numero: "5→6",
        nombre: "Iglesia de San Lorenzo → Plaza de la Virgen",
        inicio: { lat: Number('39.477820'), lng: Number('-0.374870') },
        waypoints: [
            { lat: Number('39.477200'), lng: Number('-0.375030') },
        ],
        fin: { lat: Number('39.476610'), lng: Number('-0.375160') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_lorenzo.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/plaza_de_la_virgen.jpg",
        video: "",
    },

    // Parada 6a: Plaza de la Virgen (Reto 7) (Párrafos: 466, 467)
    {
        id: "Av1-P-6a",
        tipo: "parada",
        parada: 7, // mapa número 6
        mapa_numero: 6,
        nombre: "Plaza de la Virgen",
        coordenadas: { lat: Number('39.476620'), lng: Number('-0.375240') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_de_la_virgen.jpg",
        imagen2:"imagenes/imagenes-aventuras/valencia/puerta_gotica_catedral.jpg"
    },

    // Parada 6b: Plaza de la Virgen (Reto 8) (Párrafos: 477-B, 479, 141, 468)
    {
        id: "Av1-P-6b",
        dibujos: ["catedral-puerta-gotica"],
        tipo: "parada",
        parada: 8, // mapa número 6
        mapa_numero: 6,
        nombre: "Plaza de la Virgen",
        coordenadas: { lat: Number('39.476570'), lng: Number('-0.375240') },
        imagen: "imagenes/imagenes-aventuras/valencia/puerta_gotica_catedral.jpg",
        imagenes_idioma: ["arquitectura-gotica", "arquitectura-detalles", "arquitectura-detalles-2", "arquitectura-iglesia", "arquitectura-iglesias"],
    },

    // Parada 6c: Plaza de la Virgen (Reto9Puzzle PZ-01)
    {
        id: "Av1-P-6c",
        tipo: "parada",
        parada: 9, // mapa número 6
        mapa_numero: 6,
        nombre: "Plaza de la Virgen",
        coordenadas: { lat: Number('39.476560'), lng: Number('-0.375160') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_de_la_virgen.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puerta_gotica_catedral.jpg",
    },

    // Tramo 6→7: Plaza de la Virgen → Plaza Décimo Junio Bruto (Almoína) (Párrafos: 83)
    {
        id: "Av1-TR-6-7",
        tipo: "tramo",
        tramo: 5, // De mapa número 6 a mapa número 7
        mapa_numero: "6→7",
        nombre: "Plaza de la Virgen → Plaza Décimo Junio Bruto (Almoína)",
        inicio: { lat: Number('39.476560'), lng: Number('-0.375160') },
        waypoints: [
            { lat: Number('39.476580'), lng: Number('-0.374960') },
            { lat: Number('39.476600'), lng: Number('-0.374730') },
            { lat: Number('39.476560'), lng: Number('-0.374530') }
        ],
        fin: { lat: Number('39.476290'), lng: Number('-0.374600') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_de_la_virgen.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/paso_plaza_almoina.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/catedral_almoina.jpg",
        video: "",
    },

    // Parada 8a: Panel cerámico muro Catedral (Reto 10) (Párrafos: 8-C, 434, 440, 441, 442)
    {
        id: "Av1-P-8a",
        tipo: "parada",
        parada: 10, // mapa número 8
        mapa_numero: 8,
        nombre: "Panel cerámico muro Catedral",
        coordenadas: { lat: Number('39.476000'), lng: Number('-0.374620') },
        imagen: "imagenes/imagenes-aventuras/valencia/panel_ceramico_muro_norte_catedral.jpg",
    },

    // Parada 8b: Capilla exterior catedral (Reto 11) (Párrafos: 443, 444)
    {
        id: "Av1-P-8b",
        tipo: "parada",
        parada: 11, // mapa número 8
        mapa_numero: 8,
        nombre: "Capilla exterior Catedral",
        coordenadas: { lat: Number('39.476030'), lng: Number('-0.374760') },
        imagen: "imagenes/imagenes-aventuras/valencia/capilla_exterior_catedral.jpg",
    },

    // Parada 8c: Capilla exterior catedral (Reto 12) (Párrafos: 445)
    {
        id: "Av1-P-8c",
        tipo: "parada",
        parada: 12, // mapa número 8
        mapa_numero: 8,
        nombre: "Capilla exterior Catedral",
        coordenadas: { lat: Number('39.476040'), lng: Number('-0.374820') },
        imagen: "imagenes/imagenes-aventuras/valencia/capilla_exterior_catedral.jpg",
    },

    // Parada 8/9: Arco Novo Catedral y Puerta Negra Basílica (Párrafos: 446, 355, 447, 13, 451, 452)
    {
        id: "Av1-P-8y9",
        tipo: "parada",
        parada: 13, // mapa números 8/9
        mapa_numero: "8/9",
        nombre: "Arco Novo Catedral y Puerta Negra Basílica",
        coordenadas: { lat: Number('39.476070'), lng: Number('-0.374900') },
        imagen: "imagenes/imagenes-aventuras/valencia/capilla_pared_catedral.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/arco_novo_catedral.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/puerta_negra_relieve_basilica.jpg",
        imagenes_idioma: ["arcos"],
    },

    // Parada 10: Casa del Punt de Gantxo (Reto 13) (Párrafos: 51-C, 454, 14-B, 455, 455-B, 148, 456)
    {
        id: "Av1-P-10",
        tipo: "parada",
        parada: 14, // mapa número 10
        mapa_numero: 10,
        nombre: "Casa del Punt de Gantxo",
        coordenadas: { lat: Number('39.476050'), lng: Number('-0.374270') },
        imagen: "imagenes/imagenes-aventuras/valencia/basilica_almoina.jpg",
        imagen2:"imagenes/imagenes-aventuras/valencia/almoina_escultura.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/casa_del_punt_de_gantxo.jpg",
    },

    // Tramo 10→11: Casa del Punt de Gantxo → Museo Arqueológico (Párrafos: 457, 15-D)
    {
        id: "Av1-TR-10-11",
        tipo: "tramo",
        tramo: 6, // De mapa número 10 a mapa número 11
        mapa_numero: "10→11",
        nombre: "Casa del Punt de Gantxo → Plaza Décimo Junio Bruto (Museo Arqueológico de la Almoína)",
        inicio: { lat: Number('39.476050'), lng: Number('-0.374270') },
        waypoints: [
            { lat: Number('39.476110'), lng: Number('-0.374220') },
        ],
        fin: { lat: Number('39.476240'), lng: Number('-0.374250') },
       imagen: "imagenes/imagenes-aventuras/valencia/plaza_de_la_almoina.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/museo_la_almoina.jpg",
        video: "",
    },

    // Parada 11a: Museo arqueológico La Almoína (Reto 14) (Párrafos: 458)
    {
        id: "Av1-P-11a",
        tipo: "parada",
        parada: 15, // mapa número 11
        mapa_numero: 11,
        nombre: "Museo Arqueológico La Almoína",
        coordenadas: { lat: Number('39.476240'), lng: Number('-0.374250') },
        imagen: "imagenes/imagenes-aventuras/valencia/museo_la_almoina.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/museo_almoina_2.jpg"
    },

    // Parada 11b: Museo arqueológico La Almoína (segunda parte) (Reto15Puzzle: PZ-02) (Párrafos: 459, 460, 461)
    {
        id: "Av1-P-11b",
        tipo: "parada",
        parada: 16, // mapa número 11
        mapa_numero: 11,
        nombre: "Museo Arqueológico La Almoína",
        coordenadas: { lat: Number('39.476240'),  lng: Number('-0.374290') },
        imagen: "imagenes/imagenes-aventuras/valencia/museo_la_almoina.jpg",
    },

    // Parada 8d: Vista de la Catedral, Cimborrio (Reto: 16) (Párrafos: 8-C, 464)
    {
        id: "Av1-P-8d",
        tipo: "parada",
        parada: 17, // mapa número 8
        mapa_numero: 8,
        nombre: "Vista de la Catedral, Cimborrio",
        coordenadas: { lat: Number('39.476220'), lng: Number('-0.374280') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_de_la_almoina.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/catedral_almoina.jpg"
    },

    // Tramo 11→12: Museo arqueológico La Almoína → Palacio Arzobispal (Párrafos: 85)
    {
        id: "Av1-TR-11-12",
        tipo: "tramo",
        tramo: 7, // De mapa número 11 a mapa número 12
        mapa_numero: "11→12",
        nombre: "Museo Arqueológico La Almoína → Palacio Arzobispal",
        inicio: { lat: Number('39.476220'), lng: Number('-0.374280') },
        waypoints: [
            { lat: Number('39.475970'), lng: Number('-0.374330') },
            { lat: Number('39.475750'), lng: Number('-0.374400') },
            { lat: Number('39.475610'), lng: Number('-0.374450') }
        ],
        fin: { lat: Number('39.475490'), lng: Number('-0.374270') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_de_la_almoina.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/palacio_arzobispal.jpg",
        video: "",
    },

    // Parada 12: Palacio Arzobispal, Puerta Románica de la Catedral y Torre del Miguelete (Reto 17) (Párrafos: 673, 86, 426-B, 141, 437, 438)
    {
        id: "Av1-P-12",
        tipo: "parada",
        parada: 18, // mapa número 12
        mapa_numero: 12,
        nombre: "Palacio Arzobispal y Puerta Románica de la Catedral",
        coordenadas: { lat: Number('39.475490'), lng: Number('-0.374270') },
        imagen: "imagenes/imagenes-aventuras/valencia/palacio_arzobispal.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puerta_romanica_catedral.jpg"
    },

    // Parada 8e: Puerta Románica de la Catedral (Párrafos: 439)
    {
        id: "Av1-P-8e",
        dibujos: ["catedral-romanica"],
        tipo: "parada",
        parada: 19, // mapa número 8
        mapa_numero: 8,
        nombre: "Puerta Románica de la Catedral",
        coordenadas: { lat: Number('39.475610'), lng: Number('-0.374650') },
        imagen: "imagenes/imagenes-aventuras/valencia/puerta_romanica_catedral.jpg",
    },

    // Tramo 8→13: Puerta Románica de la Catedral → Plaza del Ayuntamiento (Párrafos: 125)
    {
        id: "Av1-TR-8-13",
        tipo: "tramo",
        tramo: 8, // De mapa número 8 a mapa número 13
        mapa_numero: "8→13",
        nombre: "Puerta Románica de la Catedral → Plaza del Ayuntamiento",
        inicio: { lat: Number('39.475610'), lng: Number('-0.374650') },
        waypoints: [
            { lat: Number('39.475510'), lng: Number('-0.374720') },
            { lat: Number('39.475350'), lng: Number('-0.374860') },
            { lat: Number('39.475190'), lng: Number('-0.374910') },
            { lat: Number('39.475030'), lng: Number('-0.375050') },
            { lat: Number('39.475120'), lng: Number('-0.375310') },
            { lat: Number('39.474820'), lng: Number('-0.375350') },
            { lat: Number('39.474160'), lng: Number('-0.375420') },
            { lat: Number('39.473780'), lng: Number('-0.375470') },
            { lat: Number('39.473740'), lng: Number('-0.375660') },
            { lat: Number('39.473420'), lng: Number('-0.375920') },
            { lat: Number('39.473020'), lng: Number('-0.376220') },
            { lat: Number('39.472470'), lng: Number('-0.376630') },
            { lat: Number('39.472120'), lng: Number('-0.376760') },
            { lat: Number('39.471440'), lng: Number('-0.376890') },
        ],
        fin: { lat: Number('39.470560'), lng: Number('-0.376770') },
        imagen: "imagenes/imagenes-aventuras/valencia/puerta_romanica_catedral.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/catedral_hacia_plaza_reina.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/plaza_reina_2.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/calle_san_vicente_2.jpg",
        imagen5: "imagenes/imagenes-aventuras/valencia/plaza_del_ayuntamiento.jpg",
        video: "",
    },

    // Parada 13: Plaza del Ayuntamiento (Párrafos: 13-B, 263)
    {
        id: "Av1-P-13",
        tipo: "parada",
        parada: 20, // mapa número 13
        mapa_numero: 13,
        nombre: "Plaza del Ayuntamiento",
        coordenadas: { lat: Number('39.470560'), lng: Number('-0.376770') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_del_ayuntamiento.jpg",
    },

    // Tramo 13→14: Plaza del Ayuntamiento → Edificio del Ayuntamiento de València (Párrafos: 332, 21, 334, 335)
    {
        id: "Av1-TR-13-14",
        tipo: "tramo",
        tramo: 9, // De mapa número 13 a mapa número 14
        mapa_numero: "13→14",
        nombre: "Plaza del Ayuntamiento → Edificio del Ayuntamiento de València",
        inicio: { lat: Number('39.470560'), lng: Number('-0.376770') },
        waypoints: [
            { lat: Number('39.470070'), lng: Number('-0.376810') },
        ],
        fin: { lat: Number('39.469710'), lng: Number('-0.376930') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_del_ayuntamiento.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/ayuntamiento.jpg",
        video: "",
    },

    // Parada 14a: Edificio del Ayuntamiento (Reto 18) (Párrafos: 336, 337, 338)
    {
        id: "Av1-P-14a",
        tipo: "parada",
        parada: 21, // mapa número 14
        mapa_numero: 14,
        nombre: "Edificio del Ayuntamiento",
        coordenadas: { lat: Number('39.469710'), lng: Number('-0.376930') },
        imagen: "imagenes/imagenes-aventuras/valencia/ayuntamiento.jpg",
    },

    // Parada 14b: Edificio del Ayuntamiento (segunda parte) (Párrafos: 339, 340, 341, 54)
    {
        id: "Av1-P-14b",
        tipo: "parada",
        parada: 22, // mapa número 14
        mapa_numero: 14,
        nombre: "Edificio del Ayuntamiento",
        coordenadas: { lat: Number('39.469610'), lng: Number('-0.376870') },
        imagen: "imagenes/imagenes-aventuras/valencia/ayuntamiento.jpg",
    },

    // Tramo 14→15: Edificio del Ayuntamiento → Estación del Norte - Tren (Párrafos: 87, 15-C)
    {
        id: "Av1-TR-14-15",
        tipo: "tramo",
        tramo: 10, // De mapa número 14 a mapa número 15
        mapa_numero: "14→15",
        nombre: "Edificio del Ayuntamiento → Estación del Norte",
        inicio: { lat: Number('39.469610'), lng: Number('-0.376870') },
        waypoints: [
            { lat: Number('39.468790'), lng: Number('-0.376890') },
            { lat: Number('39.467950'), lng: Number('-0.377010') },
            { lat: Number('39.467550'), lng: Number('-0.377150') },
        ],
        fin: { lat: Number('39.467220'), lng: Number('-0.377020') },
        imagen: "imagenes/imagenes-aventuras/valencia/ayuntamiento.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/plaza_de_toros_y_estacion_del_norte.jpg",
        video: "",
    },

    // Parada 15: Estación del Norte - Tren (Reto 19) (Párrafos: 326)
    {
        id: "Av1-P-15",
        tipo: "parada",
        parada: 23, // mapa número 15
        mapa_numero: 15,
        nombre: "Estación del Norte",
        coordenadas: { lat: Number('39.467220'), lng: Number('-0.377020') },
        imagen: "imagenes/imagenes-aventuras/valencia/estacion_norte.jpg",
        imagen2:"imagenes/imagenes-aventuras/valencia/estacion_interior_2.jpeg",
    },

    // Tramo 15→16: Estación del Norte - Tren → Plaza de Toros de València (Párrafos: 20-C)
    {
        id: "Av1-TR-15-16",
        tipo: "tramo",
        tramo: 11, // De mapa número 15 a mapa número 16
        mapa_numero: "15→16",
        nombre: "Estación del Norte → Plaza de Toros de València",
        inicio: { lat: Number('39.467220'), lng: Number('-0.377020') },
        waypoints: [
            { lat: Number('39.467220'), lng: Number('-0.376440') },
        ],
        fin: { lat: Number('39.467140'), lng: Number('-0.375930') },
        imagen: "imagenes/imagenes-aventuras/valencia/estacion_norte.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/plaza_de_toros_y_estacion_del_norte.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/plaza_toros.jpg",
        video: "",
    },

    // Parada 16: Plaza de Toros (Reto20Puzzle: PZ-03) (Párrafos: 323-B, 88)
    {
        id: "Av1-P-16",
        tipo: "parada",
        parada: 24, // mapa número 16
        mapa_numero: 16,
        nombre: "Plaza de Toros",
        coordenadas: { lat: Number('39.467140'), lng: Number('-0.375930') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_toros.jpg",
    },

    // Tramo 16→17: Plaza de Toros → Casa estilo Árabe (Párrafos: 89, 3-D)
    {
        id: "Av1-TR-16-17",
        tipo: "tramo",
        tramo: 12, // De mapa número 16 a mapa número 17
        mapa_numero: "16→17",
        nombre: "Plaza de Toros → Casa estilo árabe",
        inicio: { lat: Number('39.467140'), lng: Number('-0.375930') },
        waypoints: [
            { lat: Number('39.467140'), lng: Number('-0.374980') },
        ],
        fin: { lat: Number('39.467520'), lng: Number('-0.375110') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_toros.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/casa_arabe.jpg",
        video: "",
    },

    // Parada 17: Casa estilo Árabe (mitad Aventura) (Reto: 21) (Párrafos: 100, 99)
    {
        id: "Av1-P-17",
        tipo: "parada",
        parada: 25, // mapa número 17
        mapa_numero: 17,
        nombre: "Casa estilo árabe",
        coordenadas: { lat: Number('39.467520'), lng: Number('-0.375110') },
        imagen: "imagenes/imagenes-aventuras/valencia/casa_arabe.jpg",
    },

    // Tramo 17→18: Casa estilo Árabe → Palacio de Comunicaciones (Correos) (Párrafos: 21-B)
    {
        id: "Av1-TR-17-18",
        tipo: "tramo",
        tramo: 13, // De mapa número 17 a mapa número 18
        mapa_numero: "17→18",
        nombre: "Casa estilo árabe → Palacio de Comunicaciones (Correos)",
        inicio: { lat: Number('39.467520'), lng: Number('-0.375110') },
        waypoints: [
            { lat: Number('39.468390'), lng: Number('-0.375280') },
            { lat: Number('39.468910'), lng: Number('-0.375420') },
        ],
        fin: { lat: Number('39.469420'), lng: Number('-0.375590') },
        imagen: "imagenes/imagenes-aventuras/valencia/casa_arabe.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/correos.jpg",
        video: "",
    },

    // Parada 18a: Palacio de Comunicaciones (Correos) (Reto 22) (Párrafos: 700, 343, 344)
    {
        id: "Av1-P-18a",
        tipo: "parada",
        parada: 26, // mapa número 18
        mapa_numero: 18,
        nombre: "Palacio de Comunicaciones: Correos",
        coordenadas: { lat: Number('39.469420'), lng: Number('-0.375590') },
        imagen: "imagenes/imagenes-aventuras/valencia/correos.jpg",
    },

    // Parada 18b: Edificio Suay - La Equitativa (Reto 23) (Párrafos: 693, 693-B)
    {
        id: "Av1-P-18b",
        tipo: "parada",
        parada: 27, // mapa número 18
        mapa_numero: 18,
        nombre: "Edificio Suay - La Equitativa",
        coordenadas: { lat: Number('39.469420'), lng: Number('-0.375590') },
        imagen: "imagenes/imagenes-aventuras/valencia/edificio_suay.jpg",
    },

    // Tramo 18→19: Palacio de Comunicaciones (Correos) → Banco de Valencia (Párrafos: 345, 347, 348, 28)
    {
        id: "Av1-TR-18-19",
        tipo: "tramo",
        tramo: 14, // De mapa número 18 a mapa número 19
        mapa_numero: "18→19",
        nombre: "Palacio de Comunicaciones → Banco de València",
        inicio: { lat: Number('39.469610'), lng: Number('-0.375680') },
        waypoints: [
            { lat: Number('39.469980'), lng: Number('-0.375870') },
            { lat: Number('39.470300'), lng: Number('-0.375900') },
            { lat: Number('39.470390'), lng: Number('-0.375050') },
            { lat: Number('39.470430'), lng: Number('-0.374270') }
        ],
        fin: { lat: Number('39.470610'), lng: Number('-0.374080') },
        imagen: "imagenes/imagenes-aventuras/valencia/correos.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/calle_barcas.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/banco_de_valencia.jpg",
        video: "",
    },

    // Parada 19: Banco de Valencia (Reto: 24) (Párrafos: 349, 350)
    {
        id: "Av1-P-19",
        tipo: "parada",
        parada: 28, // mapa número 19
        mapa_numero: 19,
        nombre: "Banco de València",
        coordenadas: { lat: Number('39.470610'), lng: Number('-0.374080') },
        imagen: "imagenes/imagenes-aventuras/valencia/banco_de_valencia.jpg",
    },

    // Tramo 19→20: Banco de Valencia → Palacio del Marqués de Dos Aguas "Museo Nacional de Cerámica" (Párrafos: 351, 23-B, 352, 354)
    {
        id: "Av1-TR-19-20",
        tipo: "tramo",
        tramo: 15, // De mapa número 19 a mapa número 20
        mapa_numero: "19→20",
        nombre: "Banco de València → Palacio del Marqués de Dos Aguas (Museo Nacional de Cerámica)",
        inicio: { lat: Number('39.470610'), lng: Number('-0.374080') },
        waypoints: [
            { lat: Number('39.471190'), lng: Number('-0.374230') },
            { lat: Number('39.472140'), lng: Number('-0.374460') },
            { lat: Number('39.472750'), lng: Number('-0.374450') }
        ],
        fin: { lat: Number('39.472760'), lng: Number('-0.374670') },
        imagen: "imagenes/imagenes-aventuras/valencia/banco_de_valencia.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/iglesia_san_juan_cruz.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/marques_dos_aguas_2.jpg",
        video: "",
    },

    // Parada 20: Palacio del Marqués de Dos Aguas "Museo Nacional de Cerámica" (Párrafos: 356, 357)
    {
        id: "Av1-P-20",
        tipo: "parada",
        parada: 29, // mapa número 20
        mapa_numero: 20,
        nombre: "Palacio del Marqués de Dos Aguas (Museo Nacional de Cerámica)",
        coordenadas: { lat: Number('39.472760'), lng: Number('-0.374670') },
        imagen: "imagenes/imagenes-aventuras/valencia/marques_dos_aguas_1.jpg",
        imagen2:"imagenes/imagenes-aventuras/valencia/museo_ceramica_9.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/museo_ceramica_8.jpg",
    },

    // Tramo 20→21: Palacio del Marqués de Dos Aguas "Museo Nacional de Cerámica" → Mercado Central (Párrafos: 358, 359-B, 101)
    {
        id: "Av1-TR-20-21",
        tipo: "tramo",
        tramo: 16, // De mapa número 20 a mapa número 21
        mapa_numero: "20→21",
        nombre: "Palacio del Marqués → Mercado Central",
        inicio: { lat: Number('39.472760'), lng: Number('-0.374670') },
        waypoints: [
            { lat: Number('39.473030'), lng: Number('-0.375270') },
            { lat: Number('39.473080'), lng: Number('-0.375830') },
            { lat: Number('39.473150'), lng: Number('-0.376080') },
            { lat: Number('39.472610'), lng: Number('-0.376540') },
            { lat: Number('39.472160'), lng: Number('-0.376840') },
            { lat: Number('39.472400'), lng: Number('-0.377050') },
            { lat: Number('39.473190'), lng: Number('-0.377650') },
        ],
        fin: { lat: Number('39.473770'), lng: Number('-0.378320') },
        imagen: "imagenes/imagenes-aventuras/valencia/marques_dos_aguas_1.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/calle_san_vicente.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/mercado_central.jpg",
        video: "",
    },

    // Parada 21: Mercado Central (Reto 25) (Párrafos: 701, 32, 361, 362, 363, 364)
    {
        id: "Av1-P-21",
        tipo: "parada",
        parada: 30, // mapa número 21
        mapa_numero: 21,
        nombre: "Mercado Central",
        coordenadas: { lat: Number('39.473770'), lng: Number('-0.378320') },
        imagen: "imagenes/imagenes-aventuras/valencia/mercado_central.jpg",
    },

    // Tramo 21→22: Mercado Central → Iglesia de los Santos Juanes o San Juan del Mercado (Párrafos: 274, 27-C)
    {
        id: "Av1-TR-21-22",
        tipo: "tramo",
        tramo: 17, // De mapa número 21 a mapa número 22
        mapa_numero: "21→22",
        nombre: "Mercado Central → Iglesia de los Santos Juanes (San Juan del Mercado)",
        inicio: { lat: Number('39.473770'), lng: Number('-0.378320') },
        waypoints: [
            { lat: Number('39.474080'), lng: Number('-0.378620') },
        ],
        fin: { lat: Number('39.474250'), lng: Number('-0.378950') },
        imagen: "imagenes/imagenes-aventuras/valencia/mercado_central.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/iglesia_san_juan_del_mercado.jpg",
        video: "",
    },

    // Parada 22a: Iglesia de los Santos Juanes o San Juan del Mercado 1 (Reto 26) (Párrafos: 365, 366)
    {
        id: "Av1-P-22a",
        dibujos: ["san-juan-del-mercado-principal"],
        tipo: "parada",
        parada: 31, // mapa número 22
        mapa_numero: 22,
        nombre: "Iglesia de los Santos Juanes (San Juan del Mercado)",
        coordenadas: { lat: Number('39.474250'), lng: Number('-0.378950') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_juan_del_mercado.jpg",
        imagenes_idioma: ["arcos", "arcos-evolucion"],
    },

    // Parada 22b: Iglesia de los Santos Juanes 2 (San Juan del Mercado) (Reto 27) (Párrafos: 368, 367)
    {
        id: "Av1-P-22b",
        tipo: "parada",
        parada: 32, // mapa número 22
        mapa_numero: 22,
        nombre: "Iglesia de los Santos Juanes (San Juan del Mercado)",
        coordenadas: { lat: Number('39.474240'), lng: Number('-0.378890') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_juan_del_mercado.jpg",
    },

    // Tramo 22→23: Iglesia Santos Juanes (San Juan del Mercado) → Lonja de Valencia (Mercado de la Seda) (Párrafos: 369, 34-B)
    {
        id: "Av1-TR-22-23",
        tipo: "tramo",
        tramo: 18, // De mapa número 22 a mapa número 23
        mapa_numero: "22→23",
        nombre: "Iglesia Santos Juanes (San Juan del Mercado) → Lonja de València (Mercado de la Seda)",
        inicio: { lat: Number('39.474240'), lng: Number('-0.378890') },
        waypoints: [],
        fin: { lat: Number('39.474220'), lng: Number('-0.378750') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_juan_del_mercado.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/lonja.jpg",
        video: "",
    },

    // Parada 23a: Lonja (Mercado de la Seda) historia (Reto28Puzzle PZ-04) (Párrafos: 370, 371, 372, 373, 374)
    {
        id: "Av1-P-23a",
        tipo: "parada",
        parada: 33, // mapa número 23
        mapa_numero: 23,
        nombre: "Lonja (Mercado de la Seda)",
        coordenadas: { lat: Number('39.474220'), lng: Number('-0.378750') },
        imagen: "imagenes/imagenes-aventuras/valencia/lonja.jpg",
    },

    // Parada 23b: Lonja (Mercado de la Seda) Puerta de Los Pecados 1 (Reto 29) (Párrafos: 375, 376, 377, 378, 379)
    {
        id: "Av1-P-23b",
        tipo: "parada",
        parada: 34, // mapa número 23
        mapa_numero: 23,
        nombre: "Lonja (Mercado de la Seda)",
        coordenadas: { lat: Number('39.474170'), lng: Number('-0.378600') },
        imagen: "imagenes/imagenes-aventuras/valencia/lonja_puerta_pecados.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/lonja4.jpg",
    },

    // Parada 23c: Lonja (Mercado de la Seda) Puerta de Los Pecados 2 (Reto 30) (Párrafos: 380, 381)
    {
        id: "Av1-P-23c",
        tipo: "parada",
        parada: 35, // mapa número 23
        mapa_numero: 23,
        nombre: "Lonja (Mercado de la Seda)",
        coordenadas: { lat: Number('39.474160'), lng: Number('-0.378570') },
        imagen: "imagenes/imagenes-aventuras/valencia/lonja5.jpg",
    },

    // Parada 23d: Lonja (Mercado de la Seda) Gárgolas 1 (Reto 31) (Párrafos: 383, 384)
    {
        id: "Av1-P-23d",
        tipo: "parada",
        parada: 36, // mapa número 23
        mapa_numero: 23,
        nombre: "Lonja (Mercado de la Seda)",
        coordenadas: { lat: Number('39.474170'), lng: Number('-0.378680') },
        imagen: "imagenes/imagenes-aventuras/valencia/lonja3.jpg",
    },

    // Parada 23e: Lonja (Mercado de la Seda) Gárgolas 2 (Reto 32) (Párrafos: 385)
    {
        id: "Av1-P-23e",
        tipo: "parada",
        parada: 37, // mapa número 23
        mapa_numero: 23,
        nombre: "Lonja (Mercado de la Seda)",
        coordenadas: { lat: Number('39.474190'), lng: Number('-0.378710') },
        imagen: "imagenes/imagenes-aventuras/valencia/lonja.jpg",
    },

    // Parada 23f: Lonja (Mercado de la Seda) Fornicador (Reto 33) (Párrafos: 386, 387)
    {
        id: "Av1-P-23f",
        tipo: "parada",
        parada: 38, // mapa número 23
        mapa_numero: 23,
        nombre: "Lonja (Mercado de la Seda)",
        coordenadas: { lat: Number('39.474190'), lng: Number('-0.378710') },
        imagen: "imagenes/imagenes-aventuras/valencia/lonja6.jpg",
    },

    // Tramo 23→23a: Rodeando la Lonja (Mercado de la Seda)(Párrafos: 388)
    {
        id: "Av1-TR-23-23a",
        tipo: "tramo",
        tramo: 19, // De mapa número 23 a mapa número 23
        mapa_numero: "23→23",
        nombre: "Lonja (Mercado de la Seda)",
        inicio: { lat: Number('39.474340'), lng: Number('-0.378780') },
        waypoints: [
            { lat: Number('39.474450'), lng: Number('-0.378890') },
        ],
        fin: { lat: Number('39.474560'), lng: Number('-0.378700') },
        imagen: "imagenes/imagenes-aventuras/valencia/lonja_esquina_izquierda.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/lonja_patio_naranjos_far_view.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/lonja_patio_naranjos_close_view.jpg",
        video: "",
    },

    // Parada 23g: Lonja (Mercado de la Seda) - Gárgola Torre (Párrafos: 390, 391)
    {
        id: "Av1-P-23g",
        tipo: "parada",
        parada: 39, // mapa número 23
        mapa_numero: 23,
        nombre: "Lonja (Mercado de la Seda)",
        coordenadas: { lat: Number('39.474560'), lng: Number('-0.378700') },
        imagen: "imagenes/imagenes-aventuras/valencia/lonja7.jpg",
    },

    // Tramo 23→23b: Lonja (Mercado de la Seda) - Patio de los naranjos → Lonja entrada visitantes (Párrafos: 392)
    {
        id: "Av1-TR-23-23b",
        tipo: "tramo",
        tramo: 20, // De mapa número 23 a mapa número 23
        mapa_numero: "23→23",
        nombre: "Lonja Patio de los naranjos → Lonja entrada visitantes",
        inicio: { lat: Number('39.474560'), lng: Number('-0.378700') },
        waypoints: [
            { lat: Number('39.474750'), lng: Number('-0.378420') },
        ],
        fin: { lat: Number('39.474660'), lng: Number('-0.378340') },
        imagen: "imagenes/imagenes-aventuras/valencia/lonja_patio_naranjos_close_view.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/lonja_puerta_visitante.jpg",
        video: "",
    },

    // Tramo 23→24: Lonja (Mercado de la Seda) -entrada visitantes →  Plaza Doctor López Collado (Párrafos: 333, 397, 31-B)
    {
        id: "Av1-TR-23-24",
        tipo: "tramo",
        tramo: 21, // De mapa número 23 a mapa número 24
        mapa_numero: "23→24",
        nombre: "Lonja entrada visitantes → Plaza Doctor López Collado",
        inicio: { lat: Number('39.474660'), lng: Number('-0.378340') },
        waypoints: [
            { lat: Number('39.474530'), lng: Number('-0.378190') },
            { lat: Number('39.474360'), lng: Number('-0.378000') },
        ],
        fin: { lat: Number('39.474440'), lng: Number('-0.377900') },
        imagen: "imagenes/imagenes-aventuras/valencia/lonja_puerta_visitante.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/lonja2.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/plaza_collado.jpg",
        video: "",
    },

    // Parada 24: Plaza Doctor López Collado (Párrafos: 398)
    {
        id: "Av1-P-24",
        tipo: "parada",
        parada: 40, // mapa número 24
        mapa_numero: 24,
        nombre: "Plaza Doctor López Collado",
        coordenadas: { lat: Number('39.474440'), lng: Number('-0.377900') },
        imagen: "imagenes/imagenes-aventuras/valencia/lonja7.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/plaza_collado.jpg",
    },

    // Tramo 24→25: Plaza del Doctor López Collado → Fuente del Negrito (Párrafos: 198, 671, 522, 32-C)
    {
        id: "Av1-TR-24-25",
        tipo: "tramo",
        tramo: 22, // De mapa número 24 a mapa número 25
        mapa_numero: "24→25",
        nombre: "Plaza del Doctor Collado → Fuente del Negrito",
        inicio: { lat: Number('39.474440'), lng: Number('-0.377900') },
        waypoints: [
            { lat: Number('39.474670'), lng: Number('-0.377660') },
            { lat: Number('39.474760'), lng: Number('-0.377590')},
            { lat: Number('39.474930'), lng: Number('-0.377610') },
            { lat: Number('39.475290'), lng: Number('-0.377680') },
            { lat: Number('39.475590'), lng: Number('-0.377720') },
            { lat: Number('39.475850'), lng: Number('-0.377590') },
        ],
        fin: { lat: Number('39.476110'), lng: Number('-0.377410') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_collado.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/plaza_negrito.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/fuente_del_negrito.jpg",
        video: "",
    },

    // Parada 25: Fuente del Negrito (Reto 34) (Párrafos: 382, 501)
    {
        id: "Av1-P-25",
        tipo: "parada",
        parada: 41, // mapa número 25
        mapa_numero: 25,
        nombre: "Fuente del Negrito",
        coordenadas: { lat: Number('39.476110'), lng: Number('-0.377410') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_negrito.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/fuente_del_negrito.jpg",
    },

    // Tramo 25→27: Fuente del Negrito → Palau de la Generalitat (Párrafos: 33-B, 486, 480-B)
    {
        id: "Av1-TR-25-27",
        tipo: "tramo",
        tramo: 23, // De mapa número 25 a mapa número 27, pasando por mapa número 26
        mapa_numero: "25→26→27",
        nombre: "Fuente del Negrito → Palau de la Generalitat",
        inicio: { lat: Number('39.476110'), lng: Number('-0.377410') },
        waypoints: [
            { lat: Number('39.476390'), lng: Number('-0.377360') },
            { lat: Number('39.476630'), lng: Number('-0.377300') },
            { lat: Number('39.476610'), lng: Number('-0.376850') }
        ],
        fin: { lat: Number('39.476610'), lng: Number('-0.376730') },
        imagen: "imagenes/imagenes-aventuras/valencia/fuente_del_negrito.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/calle_caballeros.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/palau_de_la_generalitat.jpg",
        video: "",
    },

    // Parada 27: Palau de la Generalitat (Párrafos: 481-B, 482-B)
    {
        id: "Av1-P-27",
        tipo: "parada",
        parada: 42, // mapa número 27
        mapa_numero: 27,
        nombre: "Palau de la Generalitat",
        coordenadas: { lat: Number('39.476680'), lng: Number('-0.376710') },
        imagen: "imagenes/imagenes-aventuras/valencia/palau_de_la_generalitat.jpg",
    },

     // Tramo 27→1: Palau de la Generalitat → Calle de los Serranos (Párrafos: 2-D)
    {
        id: "Av1-TR-27-1",
        tipo: "tramo",
        tramo: 24, // De mapa número 27 a mapa número 1
        mapa_numero: "27→1",
        nombre: "Palau de la Generalitat → Calle de los Serranos (FINAL)",
        inicio: { lat: Number('39.476680'), lng: Number('-0.376710') },
        waypoints: [
            { lat: Number('39.476870'), lng: Number('-0.376860') },
            { lat: Number('39.477300'), lng: Number('-0.376890') },
            { lat: Number('39.477730'), lng: Number('-0.376710') },
        ],
        fin: { lat: Number('39.478590'), lng: Number('-0.376330') },
        imagen:"imagenes/imagenes-aventuras/valencia/palau_de_la_generalitat.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/calle_serranos.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/00_torres_de_serranos_back.jpg",
        video: ""
    },

    // Parada 1b: FINAL: Torres de Serranos Final (Reto35Puzzle PZ-05) (Párrafos: 475, 503, 507, 526)
    {
        id: "Av1-P-1b",
        tipo: "parada",
        parada: 43, // mapa número 1
        mapa_numero: 1,
        nombre: "Torres de Serranos Final",
        coordenadas: { lat: Number('39.478590'), lng: Number('-0.376330') },
        imagen: "imagenes/imagenes-aventuras/valencia/00_torres_de_serranos_back.jpg",
        imagenes_idioma: ["murallas-valencia", "arquitectura-defensiva", "arquitectura-civil", "muralla-construccion-partes"],
    },

      ]
  },
  Aventura2: {
            coordenadas: [

    // poner las coordenadas específicas de los puntos a visitar del mapa.
    {
        tipo: "referencia",
        id: "REF-1",
        mapa_numero: 1,
        dibujo: "torres-serranos",
        nombre: "Torres de Serranos",
        imagen: "imagenes/imagenes-aventuras/valencia/00_torres_de_serranos_back.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-2",
        mapa_numero: 2,
        dibujo: "refugio-guerra-civil",
        nombre: "Refugio de la Guerra Civil 1936-39",
        imagen: "imagenes/imagenes-aventuras/valencia/refugio_guerra_civil.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-3",
        mapa_numero: 3,
        dibujo: "palacio-generalitat",
        nombre: "Palacio de la Generalitat Valenciana",
        imagen: "imagenes/imagenes-aventuras/valencia/palau_de_la_generalitat.jpg"
    },
    {
       tipo: "referencia",
        id: "REF-4",
        mapa_numero: 4,
        dibujo: "calle-caballeros",
        nombre: "Calle Caballeros",
        imagen: "imagenes/imagenes-aventuras/valencia/calle_caballeros.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-5",
        mapa_numero: 5,
        dibujo: "iglesia-san-nicolas-back",
        nombre: "Iglesia Parroquial de San Nicolás",
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_nicolas_front.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-6",
        mapa_numero: 6,
        dibujo: "iglesia-san-nicolas-front",
        nombre: "Iglesia Parroquial de San Nicolás (Puerta Gótica)",
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_nicolas_esquina_back.jpg",
    },
    {
       tipo: "referencia",
        id: "REF-7",
        mapa_numero: 7,
        dibujo: "plaza-negrito",
        nombre: "Plaza del Negrito",
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_negrito.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-8",
        mapa_numero: 8,
        dibujo: "plaza-tossal",
        nombre: "Plaza del Tossal",
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_del_tossal.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-9",
        mapa_numero: 9,
        dibujo: "portal-valldigna",
        nombre: "Portal de la Valldigna",
        imagen: "imagenes/imagenes-aventuras/valencia/portal_de_la_valldigna.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-10",
        mapa_numero: 10,
        dibujo: "torre-angel",
        nombre: "Torre del Ángel (árabe)",
        imagen: "imagenes/imagenes-aventuras/valencia/torre_del_angel_arabe.jpg",
    },
    {
       tipo: "referencia",
        id: "REF-11",
        mapa_numero: 11,
        dibujo: "plaza-virgen",
        nombre: "Plaza de la Virgen",
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_de_la_virgen.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-12",
        mapa_numero: 12,
        dibujo: "catedral-puerta-gotica",
        nombre: "Puerta Gótica de la Catedral de València",
        imagen: "imagenes/imagenes-aventuras/valencia/puerta_gotica_catedral_2.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-13",
        mapa_numero: 13,
        dibujo: "miguelete",
        nombre: "Catedral de València (Torre del Miguelete)",
        imagen: "imagenes/imagenes-aventuras/valencia/puerta_barroca_catedral_miguelete.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-14",
        mapa_numero: 14,
        dibujo: "catedral-barroca",
        nombre: "Catedral de València (Puerta Barroca)",
        imagen: "imagenes/imagenes-aventuras/valencia/puerta_barroca_catedral_miguelete.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-15",
        mapa_numero: 15,
        dibujo: "iglesia-y-torre-santa-catalina",
        nombre: "Torre de Santa Catalina",
        imagen: "imagenes/imagenes-aventuras/valencia/torre_santa_catalina.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-16",
        mapa_numero: 16,
        dibujo: "iglesa-santa-catalina-lope-de-vega",
        nombre: "Iglesia de Santa Catalina",
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_santa_catalina.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-17",
        mapa_numero: 17,
        dibujo: "plaza-redonda",
        nombre: "Plaza Redonda",
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_redonda.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-18",
        mapa_numero: 18,
        dibujo: "plaza-milagro-del-mocadoret",
        nombre: "Plaza Milagro del Mocadoret (Mercado de Tapinería)",
        imagen: "imagenes/imagenes-aventuras/valencia/milagro_del_mocaoret.jpg",
    },

    // ────---------------------------------------------

                // coordenadas completas Aventura2 //
                // Parada 1a: Torres de Serranos (start) (Reto 3) (Párrafos: 223, 226, 228)
                {
                    id: "Av2-P-1a",
                    tipo: "inicio",
                    parada: 3, // mapa número 1
                    mapa_numero: 1,
                    nombre: "Torres de Serranos (start)",
                    coordenadas: { lat: Number('39.478760'), lng: Number('-0.376260') },
                    imagen: "imagenes/imagenes-aventuras/valencia/00_torres_de_serranos_back.jpg",
                    imagenes_idioma: ["murallas-valencia", "arquitectura-defensiva", "arquitectura-civil", "muralla-construccion-partes"],
                },

                // Parada 1b: Torres de Serranos (Reto 4) (Reto de la Bandera) (Párrafos: 229, 233)
                {
                    id: "Av2-P-1b",
                    tipo: "parada",
                    parada: 4, // mapa número 1
                    mapa_numero: 1,
                    nombre: "Torres de Serranos (Historia de la bandera)",
                    coordenadas: { lat: Number('39.478760'), lng: Number('-0.376260') },
                    imagen: "imagenes/imagenes-aventuras/valencia/00_torres_de_serranos_back.jpg",
                    imagenes_idioma: ["murallas-valencia", "arquitectura-defensiva", "arquitectura-civil", "muralla-construccion-partes"],
                },

                // Parada 1c: Torres de Serranos (Historia de la bandera) (Párrafos: 641, 642, 643)
                {
                    id: "Av2-P-1c",
                    tipo: "parada",
                    parada: 5, // mapa número 1
                    mapa_numero: 1,
                    nombre: "Torres de Serranos (Historia de la bandera)",
                    coordenadas: { lat: Number('39.478760'), lng: Number('-0.376260') },
                    imagen: "imagenes/imagenes-aventuras/valencia/00_torres_de_serranos_back.jpg",
                    imagenes_idioma: ["murallas-valencia", "arquitectura-defensiva", "arquitectura-civil", "muralla-construccion-partes"],
                },

                // Tramo 1→2: Torres de Serranos → Refugio Guerra Civil (Párrafos: 103)
                {
                    id: "Av2-TR-1-2",
                    tipo: "tramo",
                    tramo: 1, // De mapa número 1 a mapa número 2
                    mapa_numero: "1→2",
                    nombre: "Torres de Serranos → Refugio Guerra Civil",
                    inicio: { lat: Number('39.478760'), lng: Number('-0.376260') },
                    waypoints:
                    [
                        { lat: Number('39.478550'), lng: Number('-0.376350') },
                    ],
                    fin: { lat: Number('39.478310'), lng: Number('-0.376540') },
                    imagen: "imagenes/imagenes-aventuras/valencia/00_torres_de_serranos_back.jpg",
                    imagen2: "imagenes/imagenes-aventuras/valencia/refugio_guerra_civil.jpg",
                    video: ""
                },

                // Parada 2: Refugio Guerra Civil (Párrafos: 524, 395)
                {
                    id: "Av2-P-2",
                    tipo: "parada",
                    parada: 6, // mapa número 2
                    mapa_numero: 2,
                    nombre: "Refugio Guerra Civil",
                    coordenadas: { lat: Number('39.478310'), lng: Number('-0.376540') },
                    imagen: "imagenes/imagenes-aventuras/valencia/refugio_guerra_civil.jpg",
                },

                // Tramo 2→3: Refugio Guerra Civil → Palau de la Generalitat (Párrafos: 104, 6-B)
                {
                    id: "Av2-TR-2-3",
                    tipo: "tramo",
                    tramo: 2, // De mapa número 2 a mapa número 3
                    mapa_numero: "2→3",
                    nombre: "Refugio Guerra Civil → Palau de la Generalitat",
                    inicio: { lat: Number('39.478310'), lng: Number('-0.376540') },
                    waypoints:
                    [
                     { lat: Number('39.478080'), lng: Number('-0.376560') },
                     { lat: Number('39.477730'), lng: Number('-0.376710') },
                     { lat: Number('39.477510'), lng: Number('-0.376820') },
                     { lat: Number('39.477310'), lng: Number('-0.376880') },
                     { lat: Number('39.476880'), lng: Number('-0.376860') },
                     { lat: Number('39.476810'), lng: Number('-0.376690') },
                    ],
                    fin: { lat: Number('39.476680'), lng: Number('-0.376710') },
                    imagen: "imagenes/imagenes-aventuras/valencia/refugio_guerra_civil.jpg",
                    imagen2:"imagenes/imagenes-aventuras/valencia/calle_serranos.jpg",
                    imagen3: "imagenes/imagenes-aventuras/valencia/palau_de_la_generalitat.jpg",
                    video: ""
                },

                // Parada 3: Palau de la Generalitat (Reto 5) (Párrafos: 481, 482, 482-B, 483)
                {
                    id: "Av2-P-3",
                    tipo: "parada",
                    parada: 7, // mapa número 3
                    mapa_numero: 3,
                    nombre: "Palau de la Generalitat",
                    coordenadas: { lat: Number('39.476680'), lng: Number('-0.376710') },
                    imagen: "imagenes/imagenes-aventuras/valencia/palau_de_la_generalitat.jpg",
                },

                // Tramo 3→4: Palau de la Generalitat → Calle Caballeros (Párrafos: 104, 484, 485-B, 486)
                {
                    id: "Av2-TR-3-4",
                    tipo: "tramo",
                    tramo: 3, // De mapa número 3 a mapa número 4
                    mapa_numero: "3→4",
                    nombre: "Palau de la Generalitat → Calle Caballeros",
                    inicio: { lat: Number('39.476680'), lng: Number('-0.376710') },
                    waypoints: [],
                    fin: { lat: Number('39.476590'), lng: Number('-0.376940') },
                    imagen: "imagenes/imagenes-aventuras/valencia/palau_de_la_generalitat.jpg",
                    imagen2: "imagenes/imagenes-aventuras/valencia/calle_caballeros.jpg",
                    video: ""
                },

                // Tramo 4→5: Calle Caballeros → Iglesia de San Nicolás (Párrafos: 487-B)
                {
                    id: "Av2-TR-4-5",
                    tipo: "tramo",
                    tramo: 4, // De mapa número 4 a mapa número 5
                    mapa_numero: "4→5",
                    nombre: "Calle Caballeros → Iglesia de San Nicolás",
                    inicio: { lat: Number('39.476590'), lng: Number('-0.376940') },
                    waypoints:
                    [
                        { lat: Number('39.476600'), lng: Number('-0.376860') },
                        { lat: Number('39.476630'), lng: Number('-0.377830') },
                        { lat: Number('39.476670'), lng: Number('-0.378380') },
                        { lat: Number('39.476620'), lng: Number('-0.378650') },
                    ],
                    fin: { lat: Number('39.476570'), lng: Number('-0.378830') },
                    imagen: "imagenes/imagenes-aventuras/valencia/calle_caballeros.jpg",
                    imagen2: "imagenes/imagenes-aventuras/valencia/iglesia_san_nicolas_front.jpg",
                    video: ""
                },

                // Parada 5: Iglesia de San Nicolás (Reto6puzzle PZ-06) (Párrafos: 488, 489, 490)
                {
                    id: "Av2-P-5",
                    tipo: "parada",
                    parada: 8, // mapa número 5
                    mapa_numero: 5,
                    nombre: "Iglesia de San Nicolás",
                    coordenadas: { lat: Number('39.476570'), lng: Number('-0.378830') },
                    imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_nicolas_front.jpg",
                    imagenes_idioma: ["arcos", "arcos-evolucion", "arquitectura-gotica", "arquitectura-detalles", "arquitectura-detalles-2"],
                },

                // Tramo 5→6: Iglesia de San Nicolás → Iglesia Parroquial de San Nicolás (Puerta Gótica) (Párrafos: 491, 10)
                {
                    id: "Av2-TR-5-6",
                    tipo: "tramo",
                    tramo: 5, // De mapa número 5 a mapa número 6
                    mapa_numero: "5→6",
                    nombre: "Iglesia de San Nicolás → Iglesia Parroquial de San Nicolás (Puerta Gótica)",
                    inicio: { lat: Number('39.476570'), lng: Number('-0.378830') },
                    waypoints:
                    [
                        { lat: Number('39.476550'), lng: Number('-0.379180') },
                        { lat: Number('39.476320'), lng: Number('-0.379170') },
                    ],
                    fin: { lat: Number('39.476100'), lng: Number('-0.379180') },
                    imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_nicolas_front.jpg",
                    imagen2: "imagenes/imagenes-aventuras/valencia/iglesia_san_nicolas_back.jpg",
                    video: ""
                },

                // Parada 6a: Iglesia de San Nicolás (Reto 7) (Párrafos: 493, 494-B, 495, 496)
                {
                    id: "Av2-P-6a",
                    tipo: "parada",
                    parada: 9, // mapa número 6
                    mapa_numero: 6,
                    nombre: "Iglesia de San Nicolás",
                    coordenadas: { lat: Number('39.476100'), lng: Number('-0.379180') },
                    imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_nicolas_esquina_back.jpg",
                    imagenes_idioma: ["arquitectura-iglesia", "arquitectura-iglesias"],
                },

                // Parada 6b: Iglesia de San Nicolás (Reto 8) (Párrafos: 497, 498)
                {
                    id: "Av2-P-6b",
                    tipo: "parada",
                    parada: 10, // mapa número 6
                    mapa_numero: 6,
                    nombre: "Iglesia de San Nicolás",
                    coordenadas: { lat: Number('39.476070'), lng: Number('-0.379180') },
                    imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_nicolas_back.jpg",
                },

                // Parada 6c: Iglesia de San Nicolás (Reto 9) (Párrafos: 504, 505)
                {
                    id: "Av2-P-6c",
                    tipo: "parada",
                    parada: 11, // mapa número 6
                    mapa_numero: 6,
                    nombre: "Iglesia de San Nicolás",
                    coordenadas: { lat: Number('39.476050'), lng: Number('-0.379150') },
                    imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_nicolas_esquina_back.jpg",
                },

                // Tramo 6→7: Iglesia de San Nicolás → Plaza del Negrito (Párrafos: 499, 500-B)
                {
                    id: "Av2-TR-6-7",
                    tipo: "tramo",
                    tramo: 6, // De mapa número 6 a mapa número 7
                    mapa_numero: "6→7",
                    nombre: "Iglesia de San Nicolás → Plaza del Negrito",
                    inicio: { lat: Number('39.476050'), lng: Number('-0.379150') },
                    waypoints:
                    [
                        { lat: Number('39.476030'), lng: Number('-0.378910') },
                        { lat: Number('39.475980'), lng: Number('-0.378540') },
                        { lat: Number('39.475900'), lng: Number('-0.378110') },
                        { lat: Number('39.475810'), lng: Number('-0.377680') },
                        { lat: Number('39.475950'), lng: Number('-0.377520') },

                    ],
                    fin: { lat: Number('39.476110'), lng: Number('-0.377410') },
                    imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_nicolas_esquina_back.jpg",
                    imagen2: "imagenes/imagenes-aventuras/valencia/iglesia_san_nicolas_3.jpg",
                    imagen3: "imagenes/imagenes-aventuras/valencia/iglesia_san_nicolas_4.jpg",
                    imagen4: "imagenes/imagenes-aventuras/valencia/plaza_negrito.jpg",
                    imagen5: "imagenes/imagenes-aventuras/valencia/fuente_del_negrito.jpg",
                    video: ""
                },

                // Parada 7: Plaza del Negrito (Reto 10) (Párrafos: 382, 501)
                {
                    id: "Av2-P-7",
                    tipo: "parada",
                    parada: 12, // mapa número 7
                    mapa_numero: 7,
                    nombre: "Plaza del Negrito",
                    coordenadas: { lat: Number('39.476110'), lng: Number('-0.377410') },
                    imagen: "imagenes/imagenes-aventuras/valencia/plaza_negrito.jpg",
                    imagen2: "imagenes/imagenes-aventuras/valencia/fuente_del_negrito.jpg",
                },

                // Tramo 7→8: Plaza del Negrito → Plaza del Tossal (Párrafos: 502-B, 506, 12)
                {
                    id: "Av2-TR-7-8",
                    tipo: "tramo",
                    tramo: 7, // De mapa número 7 a mapa número 8, pasando por mapa número 4
                    mapa_numero: "7→4→8",
                    nombre: "Plaza del Negrito → Plaza del Tossal",
                    inicio: { lat: Number('39.476110'), lng: Number('-0.377410') },
                    waypoints:
                    [
                        { lat: Number('39.476310'), lng: Number('-0.377370') },
                        { lat: Number('39.476490'), lng: Number('-0.377340') },
                        { lat: Number('39.476620'), lng: Number('-0.377330') },
                        { lat: Number('39.476630'), lng: Number('-0.377830') },
                        { lat: Number('39.476670'), lng: Number('-0.378380') },
                        { lat: Number('39.476620'), lng: Number('-0.378650') },
                        { lat: Number('39.476560'), lng: Number('-0.379110') },
                        { lat: Number('39.476510'), lng: Number('-0.379440') },
                        { lat: Number('39.476460'), lng: Number('-0.379720') },
                    ],
                    fin: { lat: Number('39.476390'), lng: Number('-0.380010') },
                    imagen: "imagenes/imagenes-aventuras/valencia/fuente_del_negrito.jpg",
                    imagen2: "imagenes/imagenes-aventuras/valencia/calle_caballeros.jpg",
                    imagen3: "imagenes/imagenes-aventuras/valencia/iglesia_san_nicolas_front.jpg",
                    imagen4: "imagenes/imagenes-aventuras/valencia/plaza_del_tossal.jpg",
                    video: ""
                },

                // Parada 8a: Plaza del Tossal (Reto 11) (Párrafos: 12-C, 508, 509)
                {
                    id: "Av2-P-8a",
                    tipo: "parada",
                    parada: 13, // mapa número 8
                    mapa_numero: 8,
                    nombre: "Plaza del Tossal",
                    coordenadas: { lat: Number('39.476390'), lng: Number('-0.380010') },
                    imagen: "imagenes/imagenes-aventuras/valencia/plaza_del_tossal.jpg",
                },

                // Parada 8b: Plaza del Tossal 2 (Párrafos: 510, 511)
                {
                    id: "Av2-P-8b",
                    tipo: "parada",
                    parada: 14, // mapa número 8
                    mapa_numero: 8,
                    nombre: "Plaza del Tossal",
                    coordenadas: { lat: Number('39.476360'), lng: Number('-0.379990') },
                    imagen: "imagenes/imagenes-aventuras/valencia/plaza_del_tossal.jpg",
                },

                // Tramo 8→9: Plaza del Tossal → Portal de la Valldigna (Párrafos: 512, 13-C)
                {
                    id: "Av2-TR-8-9",
                    tipo: "tramo",
                    tramo: 8, // De mapa número 8 a mapa número 9
                    mapa_numero: "8→9",
                    nombre: "Plaza del Tossal → Portal de la Valldigna",
                    inicio: { lat: Number('39.476360'), lng: Number('-0.379990') },
                    waypoints:
                    [
                        { lat: Number('39.476520'), lng: Number('-0.379940') },
                        { lat: Number('39.476770'), lng: Number('-0.379830') },
                        { lat: Number('39.477010'), lng: Number('-0.379690') },
                        { lat: Number('39.477330'), lng: Number('-0.379570') },
                        { lat: Number('39.477560'), lng: Number('-0.379450') },
                        { lat: Number('39.477760'), lng: Number('-0.379150') },
                        { lat: Number('39.477660'), lng: Number('-0.378890') },
                    ],
                    fin: { lat: Number('39.477550'), lng: Number('-0.378600') },
                    imagen: "imagenes/imagenes-aventuras/valencia/plaza_del_tossal.jpg",
                    imagen2: "imagenes/imagenes-aventuras/valencia/portal_de_la_valldigna.jpg",
                    video: ""
                },

                // Parada 9: Portal de la Valldigna (Párrafos: 513, 589, 144)
                {
                    id: "Av2-P-9",
                    tipo: "parada",
                    parada: 15, // mapa número 9
                    mapa_numero: 9,
                    nombre: "Portal de la Valldigna",
                    coordenadas: { lat: Number('39.477550'), lng: Number('-0.378600') },
                    imagen: "imagenes/imagenes-aventuras/valencia/portal_de_la_valldigna.jpg",
                },

                // Tramo 9→10: Portal de la Valldigna → Torre del Ángel (Torre árabe) (Párrafos: 560, 514, 14-C)
                {
                    id: "Av2-TR-9-10",
                    tipo: "tramo",
                    tramo: 9, // De mapa número 9 a mapa número 10
                    mapa_numero: "9→10",
                    nombre: "Portal de la Valldigna → Torre del Ángel (Torre árabe)",
                    inicio: { lat: Number('39.477550'), lng: Number('-0.378600') },
                    waypoints:
                    [
                        { lat: Number('39.477470'), lng: Number('-0.378150') },
                        { lat: Number('39.477430'), lng: Number('-0.377980') },
                        { lat: Number('39.477680'), lng: Number('-0.377950') },
                        { lat: Number('39.477770'), lng: Number('-0.377940') },
                        { lat: Number('39.478010'), lng: Number('-0.377860') },
                    ],
                    fin: { lat: Number('39.478030'), lng: Number('-0.377910') },
                    imagen: "imagenes/imagenes-aventuras/valencia/portal_de_la_valldigna.jpg",
                    imagen2: "imagenes/imagenes-aventuras/valencia/torre_del_angel_arabe.jpg",
                    video: ""
                },

                // Parada 10: Torre del Ángel (Torre árabe) (Reto 12) (Párrafos: 515, 516, 517, 518, 519)
                {
                    id: "Av2-P-10",
                    tipo: "parada",
                    parada: 16, // mapa número 10
                    mapa_numero: 10,
                    nombre: "Torre del Ángel (Torre árabe)",
                    coordenadas: { lat: Number('39.478030'), lng: Number('-0.377910') },
                    imagen: "imagenes/imagenes-aventuras/valencia/torre_del_angel_arabe.jpg",
                },

                // Tramo 10→11: Torre del Ángel (Torre árabe) → Plaza de la Virgen (Párrafos: 521, 522, 671, 520, 105, 114, 15-B)
                {
                    id: "Av2-TR-10-11",
                    tipo: "tramo",
                    tramo: 10, // De mapa número 10 a mapa número 11
                    mapa_numero: "10→11",
                    nombre: "Torre del Ángel (Torre árabe) → Plaza de la Virgen",
                    inicio: { lat: Number('39.478030'), lng: Number('-0.377910') },
                    waypoints:
                    [
                        { lat: Number('39.477950'), lng: Number('-0.377730') },
                        { lat: Number('39.478100'), lng: Number('-0.377590') },
                        { lat: Number('39.478060'), lng: Number('-0.377300') },
                        { lat: Number('39.477970'), lng: Number('-0.376910') },
                        { lat: Number('39.477910'), lng: Number('-0.376620') },
                        { lat: Number('39.477750'), lng: Number('-0.376710') },
                        { lat: Number('39.477560'), lng: Number('-0.376790') },
                        { lat: Number('39.477400'), lng: Number('-0.376860') },
                        { lat: Number('39.477400'), lng: Number('-0.376720') },
                        { lat: Number('39.477300'), lng: Number('-0.376380') },
                        { lat: Number('39.477310'), lng: Number('-0.376320') },
                        { lat: Number('39.477610'), lng: Number('-0.376150') },
                        { lat: Number('39.477640'), lng: Number('-0.376100') },
                        { lat: Number('39.477580'), lng: Number('-0.375900') },
                        { lat: Number('39.477540'), lng: Number('-0.375750') },
                        { lat: Number('39.477500'), lng: Number('-0.375580') },
                        { lat: Number('39.477470'), lng: Number('-0.375450') },
                        { lat: Number('39.477410'), lng: Number('-0.375180') },
                        { lat: Number('39.477350'), lng: Number('-0.375000') },
                        { lat: Number('39.477280'), lng: Number('-0.375010')},
                        { lat: Number('39.477040'), lng: Number('-0.375070') },
                        { lat: Number('39.476860'), lng: Number('-0.375110') },
                        { lat: Number('39.476620'), lng: Number('-0.375150') },
                    ],
                    fin: { lat: Number('39.476600'), lng: Number('-0.375290') },
                    imagen: "imagenes/imagenes-aventuras/valencia/torre_del_angel_arabe.jpg",
                    imagen2: "imagenes/imagenes-aventuras/valencia/plaza_de_la_virgen.jpg",
                    video: ""
                },

                // Parada 11a: Plaza de la Virgen - Introducción (Reto13Puzzle PZ-01) (Párrafos: 702, 346, 143)
                {
                    id: "Av2-P-11a",
                    tipo: "parada",
                    parada: 17, // mapa número 11
                    mapa_numero: 11,
                    nombre: "Plaza de la Virgen - Introducción",
                    coordenadas: { lat: Number('39.476600'), lng: Number('-0.375290') },
                    imagen: "imagenes/imagenes-aventuras/valencia/plaza_de_la_virgen.jpg",
                },

                // Parada 11b: Plaza de la Virgen - Fuente Neptuno (Reto 14) (Párrafos: 466, 467)
                {
                    id: "Av2-P-11b",
                    tipo: "parada",
                    parada: 18, // mapa número 11
                    mapa_numero: 11,
                    nombre: "Plaza de la Virgen - Fuente Neptuno",
                    coordenadas: { lat: Number('39.476600'), lng: Number('-0.375280') },
                    imagen: "imagenes/imagenes-aventuras/valencia/plaza_de_la_virgen.jpg",
                },

                // Parada 11c: Plaza de la Virgen - Ofrenda (Reto 15) (Párrafos: 469, 470, 472, 473, 690, 468)
                {
                    id: "Av2-P-11c",
                    tipo: "parada",
                    parada: 19, // mapa número 11
                    mapa_numero: 11,
                    nombre: "Plaza de la Virgen - Ofrenda",
                    coordenadas: { lat: Number('39.476600'), lng: Number('-0.375270') },
                    imagen: "imagenes/imagenes-aventuras/valencia/ofrenda_virgen_back.jpg",
                    imagen2: "imagenes/imagenes-aventuras/valencia/ofrenda_virgen_front.jpg",
                },

                // Parada 11d: Plaza de la Virgen - Basílica (Párrafos: 146, 450, 451, 452)
                {
                    id: "Av2-P-11d",
                    tipo: "parada",
                    parada: 20, // mapa número 11
                    mapa_numero: 11,
                    nombre: "Plaza de la Virgen - Basílica",
                    coordenadas: { lat: Number('39.476600'), lng: Number('-0.375260') },
                    imagen: "imagenes/imagenes-aventuras/valencia/plaza_de_la_virgen.jpg",
                },

                // Parada 11e: Plaza de la Virgen - Cimborrio Catedral de Valencia (Reto 16) (Párrafos: 476, 355, 464)
                {
                    id: "Av2-P-11e",
                    tipo: "parada",
                    parada: 21, // mapa número 11
                    mapa_numero: 11,
                    nombre: "Plaza de la Virgen - Cimborrio Catedral de València",
                    coordenadas: { lat: Number('39.476600'), lng: Number('-0.375250') },
                    imagen: "imagenes/imagenes-aventuras/valencia/plaza_de_la_virgen.jpg",
                },

                // Parada 11f: Plaza de la Virgen - Historia de la Catedral de Valencia (Párrafos: 147, 149, 150)
                {
                    id: "Av2-P-11f",
                    tipo: "parada",
                    parada: 22, // mapa número 11
                    mapa_numero: 11,
                    nombre: "Plaza de la Virgen - Historia de la Catedral de València",
                    coordenadas: { lat: Number('39.476600'), lng: Number('-0.375240') },
                    imagen: "imagenes/imagenes-aventuras/valencia/plaza_de_la_virgen.jpg",
                    imagenes_idioma: ["arquitectura-gotica", "arquitectura-detalles", "arquitectura-detalles-2", "arquitectura-iglesia", "arquitectura-iglesias"],
                },

                // Tramo 11→12: Plaza de la Virgen → Puerta Gótica de la Catedral de Valencia (Párrafos: 477, 20, 478, 479)
                {
                    id: "Av2-TR-11-12",
                    tipo: "tramo",
                    tramo: 11, // De mapa número 11 a mapa número 12
                    mapa_numero: "11→12",
                    nombre: "Plaza de la Virgen → Puerta Gótica de la Catedral de València",
                    inicio: { lat: Number('39.476600'), lng: Number('-0.375240') },
                    waypoints:
                    [
                      { lat: Number('39.476490'), lng: Number('-0.375050') },
                      { lat: Number('39.476310'), lng: Number('-0.375060') },
                      { lat: Number('39.476080'), lng: Number('-0.375070') },
                    ],
                    fin: { lat: Number('39.476040'), lng: Number('-0.375150') },
                    imagen: "imagenes/imagenes-aventuras/valencia/plaza_de_la_virgen.jpg",
                    imagen2: "imagenes/imagenes-aventuras/valencia/puerta_gotica_catedral_2.jpg",
                    imagen3: "imagenes/imagenes-aventuras/valencia/puerta_gotica_catedral.jpg",
                    video: ""
                },

                // Tramo 12→14: Puerta Gótica de la Catedral de Valencia → Torre del Miguelete y Puerta de los Hierros (Barroca) de la Catedral de Valencia (Párrafos: 440, 426, 3-C, 695)
                {
                    id: "Av2-TR-12-14",
                    tipo: "tramo",
                    tramo: 12, // De mapa número 12 a mapa número 14, pasando por mapa número 13
                    mapa_numero: "12→13→14",
                    nombre: "Puerta Gótica de la Catedral de València → Torre del Miguelete y Puerta de los Hierros (Barroca) de la Catedral de València",
                    inicio: { lat: Number('39.476040'), lng: Number('-0.375150') },
                    waypoints:
                    [
                        { lat: Number('39.476000'), lng: Number('-0.375220') },
                        { lat: Number('39.475800'), lng: Number('-0.375390') },
                        { lat: Number('39.475580'), lng: Number('-0.375560') },
                        { lat: Number('39.475410'), lng: Number('-0.375690') },
                        { lat: Number('39.475260'), lng: Number('-0.375790') },
                    ],
                    fin: { lat: Number('39.475220'), lng: Number('-0.375650') },
                    imagen: "imagenes/imagenes-aventuras/valencia/puerta_gotica_catedral_2.jpg",
                    imagen2: "imagenes/imagenes-aventuras/valencia/puerta_barroca_catedral_miguelete.jpg",
                    video: ""
                },

                // Parada 13a: Torre del Miguelete (Reto 17) (Párrafos: 427)
                {
                    id: "Av2-P-13a",
                    tipo: "parada",
                    parada: 23, // mapa número 13
                    mapa_numero: 13,
                    nombre: "Torre del Miguelete",
                    coordenadas: { lat: Number('39.475220'), lng: Number('-0.375650') },
                    imagen: "imagenes/imagenes-aventuras/valencia/puerta_barroca_catedral_miguelete.jpg",
                },

                // Parada 13b: Torre del Miguelete 2 (Reto 18) (Párrafos: 428)
                {
                    id: "Av2-P-13b",
                    tipo: "parada",
                    parada: 24, // mapa número 13
                    mapa_numero: 13,
                    nombre: "Torre del Miguelete 2",
                    coordenadas: { lat: Number('39.475230'), lng: Number('-0.375670') },
                    imagen: "imagenes/imagenes-aventuras/valencia/puerta_barroca_catedral_miguelete.jpg",
                },

                // Parada 14: Puerta de los Hierros (Barroca) de la Catedral de Valencia (Reto 19) (Párrafos: 430, 432, 431)
                {
                    id: "Av2-P-14",
                    tipo: "parada",
                    parada: 25, // mapa número 14
                    mapa_numero: 14,
                    nombre: "Puerta de los Hierros (Barroca) de la Catedral de València",
                    coordenadas: { lat: Number('39.475210'), lng: Number('-0.375610') },
                    imagen: "imagenes/imagenes-aventuras/valencia/puerta_barroca_catedral_miguelete.jpg",
                },

                // Tramo 14→15: Puerta de los Hierros (Barroca) de la Catedral de Valencia → Torre Barroca de Santa Catalina (Párrafos: 21-C, 694, 419)
                {
                    id: "Av2-TR-14-15",
                    tipo: "tramo",
                    tramo: 13, // De mapa número 14 a mapa número 15
                    mapa_numero: "14→15",
                    nombre: "Puerta de los Hierros (Barroca) de la Catedral de València → Torre Barroca de Santa Catalina",
                    inicio: { lat: Number('39.475210'), lng: Number('-0.375610') },
                    waypoints:
                    [
                        { lat: Number('39.475170'), lng: Number('-0.375490') },
                        { lat: Number('39.474960'), lng: Number('-0.375590') },
                        { lat: Number('39.474870'), lng: Number('-0.375630') },
                        { lat: Number('39.474770'), lng: Number('-0.375650') },
                        { lat: Number('39.474600'), lng: Number('-0.375700') },
                        { lat: Number('39.474370'), lng: Number('-0.375740') },
                        { lat: Number('39.474210'), lng: Number('-0.375730') },
                        { lat: Number('39.474000'), lng: Number('-0.375720') },
                    ],
                    fin: { lat: Number('39.473830'), lng: Number('-0.375710') },
                    imagen: "imagenes/imagenes-aventuras/valencia/puerta_barroca_catedral_miguelete.jpg",
                    imagen2: "imagenes/imagenes-aventuras/valencia/plaza_reina_2.jpg",
                    imagen3: "imagenes/imagenes-aventuras/valencia/torre_santa_catalina.jpg",
                    video: ""
                },

                // Parada 15a: Torre Barroca de Santa Catalina (Reto 20) (Párrafos: 425, 420, 423)
                {
                    id: "Av2-P-15a",
                    tipo: "parada",
                    parada: 26, // mapa número 15
                    mapa_numero: 15,
                    nombre: "Torre Barroca de Santa Catalina",
                    coordenadas: { lat: Number('39.473830'), lng: Number('-0.375710') },
                    imagen: "imagenes/imagenes-aventuras/valencia/torre_santa_catalina.jpg",
                },

                // Parada 15b: Torre Barroca de Santa Catalina 2 (Reto 21) (Párrafos: 421, 422)
                {
                    id: "Av2-P-15b",
                    tipo: "parada",
                    parada: 27, // mapa número 15
                    mapa_numero: 15,
                    nombre: "Torre Barroca de Santa Catalina 2",
                    coordenadas: { lat: Number('39.473830'), lng: Number('-0.375720') },
                    imagen: "imagenes/imagenes-aventuras/valencia/torre_santa_catalina.jpg",
                },

                // Tramo 15→16: Torre Barroca de Santa Catalina → Plaza Lope de Vega (Párrafos: 119, 23-C, 411, 412)
                {
                    id: "Av2-TR-15-16",
                    tipo: "tramo",
                    tramo: 14, // De mapa número 15 a mapa número 16
                    mapa_numero: "15→16",
                    nombre: "Torre Barroca de Santa Catalina → Plaza Lope de Vega",
                    inicio: { lat: Number('39.473830'), lng: Number('-0.375720') },
                    waypoints:
                    [
                        { lat: Number('39.473860'), lng: Number('-0.376040') },
                        { lat: Number('39.473900'), lng: Number('-0.376390') },
                        { lat: Number('39.473920'), lng: Number('-0.376710') },
                    ],
                    fin: { lat: Number('39.474040'), lng: Number('-0.376750') },
                    imagen: "imagenes/imagenes-aventuras/valencia/torre_santa_catalina.jpg",
                    imagen2: "imagenes/imagenes-aventuras/valencia/iglesia_santa_catalina.jpg",
                    video: ""
                },

                // Parada 16a: Plaza Lope de Vega - Iglesia de Santa Catalina (Párrafos: 413, 414)
                {
                    id: "Av2-P-16a",
        dibujos: ["edificio-estrecho"],
                    tipo: "parada",
                    parada: 28, // mapa número 16
                    mapa_numero: 16,
                    nombre: "Plaza Lope de Vega - Iglesia de Santa Catalina",
                    coordenadas: { lat: Number('39.474040'), lng: Number('-0.376740') },
                    imagen: "imagenes/imagenes-aventuras/valencia/iglesia_santa_catalina.jpg",
                },

                // Parada 16b: Plaza Lope de Vega - Iglesia de Santa Catalina 2 (Reto 22) (Párrafos: 417, 416)
                {
                    id: "Av2-P-16b",
                    tipo: "parada",
                    parada: 29, // mapa número 16
                    mapa_numero: 16,
                    nombre: "Plaza Lope de Vega - Iglesia de Santa Catalina 2",
                    coordenadas: { lat: Number('39.474040'), lng: Number('-0.376750') },
                    imagen: "imagenes/imagenes-aventuras/valencia/iglesia_santa_catalina.jpg",
                },

                // Parada 16c: Plaza Lope de Vega - Edificio estrecho (Reto 23) (Párrafos: 408, 409, 410)
                {
                    id: "Av2-P-16c",
                    tipo: "parada",
                    parada: 30, // mapa número 16
                    mapa_numero: 16,
                    nombre: "Plaza Lope de Vega - Edificio estrecho",
                    coordenadas: { lat: Number('39.474040'), lng: Number('-0.376750') },
                    imagen: "imagenes/imagenes-aventuras/valencia/edificio_estrecho.jpg",
                },

                // Tramo 16→17: Plaza Lope de Vega → Plaza Redonda (Párrafos: 405-B, 151)
                {
                    id: "Av2-TR-16-17",
                    tipo: "tramo",
                    tramo: 15, // De mapa número 16 a mapa número 17
                    mapa_numero: "16→17",
                    nombre: "Plaza Lope de Vega → Plaza Redonda",
                    inicio: { lat: Number('39.474040'), lng: Number('-0.376750') },
                    waypoints:
                    [
                        { lat: Number('39.473940'), lng: Number('-0.376810') },
                        { lat: Number('39.473800'), lng: Number('-0.376770') },
                    ],
                    fin: { lat: Number('39.473690'), lng: Number('-0.376680') },
                    imagen: "imagenes/imagenes-aventuras/valencia/iglesia_santa_catalina.jpg",
                    imagen2: "imagenes/imagenes-aventuras/valencia/plaza_redonda.jpg",
                    video: ""
                },

                // Parada 17: Plaza Redonda (Reto24Puzzle PZ-07) (Párrafos: 406)
                {
                    id: "Av2-P-17",
                    tipo: "parada",
                    parada: 31, // mapa número 17
                    mapa_numero: 17,
                    nombre: "Plaza Redonda",
                    coordenadas: { lat: Number('39.473690'), lng: Number('-0.376680') },
                    imagen: "imagenes/imagenes-aventuras/valencia/plaza_redonda.jpg",
                },

                // Tramo 17→18: Plaza Redonda → Plaza Milagro del Mocaoret (Párrafos: 24-E)
                {
                    id: "Av2-TR-17-18",
                    tipo: "tramo",
                    tramo: 16, // De mapa número 17 a mapa número 18
                    mapa_numero: "17→18",
                    nombre: "Plaza Redonda → Plaza Milagro del Mocadoret",
                    inicio: { lat: Number('39.473690'), lng: Number('-0.376680') },
                    waypoints:
                    [
                        { lat: Number('39.473800'), lng: Number('-0.376770') },
                        { lat: Number('39.473940'), lng: Number('-0.376810') },
                        { lat: Number('39.474090'), lng: Number('-0.376730') },
                        { lat: Number('39.474220'), lng: Number('-0.376770') },
                        { lat: Number('39.474260'), lng: Number('-0.376530') },
                        { lat: Number('39.474430'), lng: Number('-0.376500') },

                    ],
                    fin: { lat: Number('39.474410'), lng: Number('-0.376330') },
                    imagen: "imagenes/imagenes-aventuras/valencia/iglesia_santa_catalina.jpg",
                    imagen2: "imagenes/imagenes-aventuras/valencia/milagro_del_mocaoret.jpg",
                    video: ""
                },

                // Parada 18: Plaza Milagro del Mocaoret (Párrafos: 394, 399, 152, 400, 401-B, 402)
                {
                    id: "Av2-P-18",
                    tipo: "parada",
                    parada: 32, // mapa número 18
                    mapa_numero: 18,
                    nombre: "Plaza Milagro del Mocadoret",
                    coordenadas: { lat: Number('39.474410'), lng: Number('-0.376330') },
                    imagen: "imagenes/imagenes-aventuras/valencia/milagro_del_mocaoret.jpg",
                },

                // Tramo 18→-: Plaza Milagro del Mocaoret → Tapinería (Párrafos: 333, 424, 492)
                {
                    id: "Av2-TR-18-sn",
                    tipo: "tramo",
                    tramo: 17, // De mapa número 18 a sin número en el mapa
                    mapa_numero: "18→-",
                    nombre: "Plaza Milagro del Mocadoret → Tapinería",
                    inicio: { lat: Number('39.474410'), lng: Number('-0.376330') },
                    waypoints:
                    [
                        { lat: Number('39.474560'), lng: Number('-0.376270') },
                        { lat: Number('39.474680'), lng: Number('-0.376230') },
                        { lat: Number('39.474730'), lng: Number('-0.376410') },
                        { lat: Number('39.474780'), lng: Number('-0.376400') },
                        { lat: Number('39.474820'), lng: Number('-0.376570') },

                    ],
                    fin: { lat: Number('39.474970'), lng: Number('-0.376680') },
                    imagen: "imagenes/imagenes-aventuras/valencia/milagro_del_mocaoret.jpg",
                    imagen2: "imagenes/imagenes-aventuras/valencia/mercado_de_tapineria.jpg",
                    video: ""
                },

                // Tramo -→3: Tapinería → Palau de la Generalitat (Párrafos: 6-C)
                {
                    id: "Av2-TR-sn-3",
                    tipo: "tramo",
                    tramo: 18, // De sin número en el mapa a mapa número 3
                    mapa_numero: "-→3",
                    nombre: "Tapinería → Palau de la Generalitat",
                    inicio: { lat: Number('39.474970'), lng: Number('-0.376680') },
                    waypoints:
                    [
                        { lat: Number('39.475170'), lng: Number('-0.376640') },
                        { lat: Number('39.475360'), lng: Number('-0.376600') },
                        { lat: Number('39.475470'), lng: Number('-0.376790') },
                        { lat: Number('39.475700'), lng: Number('-0.376940') },
                        { lat: Number('39.475870'), lng: Number('-0.376970') },
                        { lat: Number('39.475880'), lng: Number('-0.376870') },
                        { lat: Number('39.476100'), lng: Number('-0.376890') },
                        { lat: Number('39.476430'), lng: Number('-0.376920') },
                        { lat: Number('39.476590'), lng: Number('-0.376920') },
                    ],
                    fin: { lat: Number('39.476680'), lng: Number('-0.376780') },
                    imagen: "imagenes/imagenes-aventuras/valencia/mercado_de_tapineria.jpg",
                    imagen2: "imagenes/imagenes-aventuras/valencia/palau_de_la_generalitat.jpg",
                     video: ""
                },

                // Tramo 3→1: Palau de la Generalitat → Torres de Serranos - Final (Párrafos: 2-B)               // Parada 29 - FINAL: Torres de Serranos - Final (Reto24Puzzle PZ-05) (Párrafos: 475, 503, 507, 526)
                {
                    id: "Av2-TR-3-1",
                    tipo: "tramo",
                    tramo: 19, // De mapa número 3 a mapa número 1
                    mapa_numero: "3→1",
                    nombre: "Palau de la Generalitat → Torres de Serranos - Final",
                    inicio: { lat: Number('39.476680'), lng: Number('-0.376780') },
                    waypoints:
                    [
                            { lat: Number('39.476840'), lng: Number('-0.376870') },
                            { lat: Number('39.477270'), lng: Number('-0.376890') },
                            { lat: Number('39.477390'), lng: Number('-0.376870') },
                            { lat: Number('39.477540'), lng: Number('-0.376800') },
                    ],
                    fin: { lat: Number('39.478590'), lng: Number('-0.376330') },
                    imagen: "imagenes/imagenes-aventuras/valencia/palau_de_la_generalitat.jpg",
                    imagen2: "imagenes/imagenes-aventuras/valencia/calle_serranos.jpg",
                    imagen3: "imagenes/imagenes-aventuras/valencia/00_torres_de_serranos_back.jpg",
                    video: ""
                },

                // Parada 1d: FINAL: Torres de Serranos - Final (Reto25Puzzle PZ-05) (Párrafos: 475, 503, 507, 526)
                {
                    id: "Av2-P-1d",
                    tipo: "parada",
                    parada: 33, // mapa número 1
                    mapa_numero: 1,
                    nombre: "Torres de Serranos Final",
                    coordenadas: { lat: Number('39.478590'), lng: Number('-0.376330') },
                    imagen: "imagenes/imagenes-aventuras/valencia/00_torres_de_serranos_back.jpg",
                    imagenes_idioma: ["murallas-valencia", "arquitectura-defensiva", "arquitectura-civil", "muralla-construccion-partes"],
                },
            ]
  },
  Aventura3: {
      coordenadas:
      [

    // poner las coordenadas específicas de los puntos a visitar del mapa.
    {
        tipo: "referencia",
        id: "REF-1",
        mapa_numero: 1,
        dibujo: "torres-serranos",
        nombre: "Torres de Serranos",
        imagen: "imagenes/imagenes-aventuras/valencia/00_torres_de_serranos_back.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-2",
        mapa_numero: 2,
        coordenadas: { lat: Number('39.479770'), lng: Number('-0.375780') },
        dibujo: null,
        nombre: "Puente de Serranos (Plaza de la Crida)",
        imagen: "imagenes/imagenes-aventuras/valencia/torres_de_serranos_front.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-3",
        mapa_numero: 3,
        dibujo: "puente-serranos",
        nombre: "Puente de Serranos",
        imagen: "imagenes/imagenes-aventuras/valencia/puente_serranos.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-4",
        mapa_numero: 4,
        dibujo: "pont-fusta-madera",
        nombre: "Puente de Madera",
        imagen: "imagenes/imagenes-aventuras/valencia/pont_fusta.jpg",

    },
    {
        tipo: "referencia",
        id: "REF-5",
        mapa_numero: 5,
        dibujo: "puente-trinidad",
        nombre: "Puente de la Trinidad",
        imagen: "imagenes/imagenes-aventuras/valencia/museo_bellas_artes.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-6",
        mapa_numero: 6,
        dibujo: "museo-bellas-artes",
        nombre: "Museo de Bellas Artes",
        imagen: "imagenes/imagenes-aventuras/valencia/museo_bellas_artes.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-7",
        mapa_numero: 7,
        dibujo: "ruinas-turia",
        nombre: "Ruinas en el Jardín del Turia",
        imagen: "imagenes/imagenes-aventuras/valencia/ruinas_turia.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-8",
        mapa_numero: 8,
        dibujo: "jardines-viveros",
        nombre: "Jardines del Real (Viveros)",
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_entrada.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-9",
        mapa_numero: 9,
        dibujo: "puente-real-viveros",
        nombre: "Puente del Real",
        imagen: "imagenes/imagenes-aventuras/valencia/puente_real.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-10",
        mapa_numero: 10,
        dibujo: "puente-alameda-peineta",
        nombre: "Puente de la Exposición",
        imagen: "imagenes/imagenes-aventuras/valencia/pont_de_la_exposicio.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-11",
        mapa_numero: 11,
        dibujo: "puente-flores",
        nombre: "Puente de las Flores",
        imagen: "imagenes/imagenes-aventuras/valencia/puente_flores_down.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-12",
        mapa_numero: 12,
        dibujo: "puente-mar",
        nombre: "Puente del Mar",
        imagen: "imagenes/imagenes-aventuras/valencia/pont_de_la_mar_down.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-13",
        mapa_numero: 13,
        dibujo: "puente-aragon",
        nombre: "Puente de Aragón",
        imagen: "imagenes/imagenes-aventuras/valencia/puente_aragon_down.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-14",
        mapa_numero: 14,
        dibujo: "palacio-musica",
        nombre: "Palacio de la Música",
        imagen: "imagenes/imagenes-aventuras/valencia/palau_de_la_musica.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-15",
        mapa_numero: 15,
        dibujo: "puente-angel-custodio",
        nombre: "Puente del Ángel Custodio",
        imagen: "imagenes/imagenes-aventuras/valencia/puente_angel_custodio.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-16",
        mapa_numero: 16,
        dibujo: "gulliver",
        nombre: "Gulliver",
        imagen: "imagenes/imagenes-aventuras/valencia/gulliver_maqueta.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-17",
        mapa_numero: 17,
        dibujo: "puente-reino",
        nombre: "Puente del Reino",
        imagen: "imagenes/imagenes-aventuras/valencia/puente_reino.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-18",
        mapa_numero: 18,
        dibujo: "pistas-patinaje",
        nombre: "Pistas de Patinaje",
        imagen: "imagenes/imagenes-aventuras/valencia/cac_patinaje.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-19",
        mapa_numero: 19,
        dibujo: "opera-reina-sofia",
        nombre: "Ópera Reina Sofía",
        imagen: "imagenes/imagenes-aventuras/valencia/reina_sofia_side.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-20",
        mapa_numero: 20,
        dibujo: "puente-monteolivete",
        nombre: "Puente de Monteolivete",
        imagen: "imagenes/imagenes-aventuras/valencia/puente_monteolivete.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-21",
        mapa_numero: 21,
        dibujo: "museo-principe-felipe",
        nombre: "Museo de las Ciencias Príncipe Felipe",
        imagen: "imagenes/imagenes-aventuras/valencia/museo_principe_felipe.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-22",
        mapa_numero: 22,
        dibujo: "puente-assut-or",
        nombre: "Puente de l'Assut de l'Or",
        imagen: "imagenes/imagenes-aventuras/valencia/puente_assut.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-23",
        mapa_numero: 23,
        dibujo: "agora",
        nombre: "Ágora",
        imagen: "imagenes/imagenes-aventuras/valencia/agora.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-24",
        mapa_numero: 24,
        dibujo: "oceanografic",
        nombre: "Oceanogràfic (Acuario)",
        imagen: "imagenes/imagenes-aventuras/valencia/oceanografic.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-25",
        mapa_numero: 25,
        dibujo: "umbracle",
        nombre: "Umbracle",
        imagen: "imagenes/imagenes-aventuras/valencia/umbracle.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-26",
        mapa_numero: 26,
        dibujo: "hemisferic",
        nombre: "Hemisfèric",
        imagen: "imagenes/imagenes-aventuras/valencia/hemisferic.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-27",
        mapa_numero: 27,
        dibujo: "porta-mar",
        nombre: "Puerta del Mar",
        imagen: "imagenes/imagenes-aventuras/valencia/puerta_mar.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-28",
        mapa_numero: 28,
        dibujo: "palacio-justicia",
        nombre: "Palacio de Justicia",
        imagen: "imagenes/imagenes-aventuras/valencia/palacio_justicia.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-29a",
        mapa_numero: 29,
        dibujo: "fundacion-bancaja-1",
        nombre: "Fundación Bancaja",
        imagen: "imagenes/imagenes-aventuras/valencia/edificio_bancaja.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-29b",
        mapa_numero: 29,
        dibujo: "fundacion-bancaja-2",
        nombre: "Fundación Bancaja",
        imagen: "imagenes/imagenes-aventuras/valencia/edificio_bancaja_2.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-30",
        mapa_numero: 30,
        dibujo: "iglesia-santo-tomas-apostol-y-san-felipe-neri",
        nombre: "Parroquia de Santo Tomás Apóstol y San Felipe Neri",
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_felipe_neri.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-31",
        mapa_numero: 31,
        dibujo: "iglesia-san-juan-del-hospital",
        nombre: "Iglesia de San Juan del Hospital",
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_juan_del_hospital.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-32",
        mapa_numero: 32,
        dibujo: "palacio-episcopal",
        nombre: "Palacio Arzobispal",
        imagen: "imagenes/imagenes-aventuras/valencia/palacio_arzobispal.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-33",
        mapa_numero: 33,
        dibujo: "catedral",
        nombre: "Catedral de València",
        imagen: "imagenes/imagenes-aventuras/valencia/catedral_almoina.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-34",
        mapa_numero: 34,
        dibujo: "plaza-decimo-junio-bruto",
        nombre: "Plaza Décimo Junio Bruto (Almoína)",
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_de_la_almoina.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-35",
        mapa_numero: 35,
        dibujo: "basilica",
        nombre: "Real Basílica de Nuestra Señora de los Desamparados",
        imagen: "imagenes/imagenes-aventuras/valencia/basilica_almoina.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-36",
        mapa_numero: 36,
        dibujo: "casa-gancho",
        nombre: "Casa del Punto de Gancho",
        imagen: "imagenes/imagenes-aventuras/valencia/casa_del_punt_de_gantxo.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-37",
        mapa_numero: 37,
        dibujo: "plaza-virgen",
        nombre: "Plaza de la Virgen",
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_de_la_virgen.jpg",
    },
    // ────---------------------------------------------

    // Coordenadas completas Aventura 3
        // Parada 1a: Torres de Serranos (start) (Reto 3) (Párrafos: 223, 226, 228)
    {
        id: "Av3-P-1a",
        tipo: "inicio",
        parada: 3, // mapa número 1
        mapa_numero: 1,
        nombre: "Torres de Serranos (start)",
        coordenadas: { lat: Number('39.478760'), lng: Number('-0.376260') },
        imagen: "imagenes/imagenes-aventuras/valencia/00_torres_de_serranos_back.jpg",
        imagenes_idioma: ["murallas-valencia", "arquitectura-defensiva", "arquitectura-civil", "muralla-construccion-partes"],
    },

    // Tramo 1→2: Torres de Serranos → Plaza de la Crída (Torres de Serranos Front)(Párrafos: 229, 5)
    {
        id: "Av3-TR-1-2",
        tipo: "tramo",
        tramo: 1, // De mapa número 1 a mapa número 2
        mapa_numero: "1→2",
        nombre: "Torres de Serranos → Plaza de la Crida",
        inicio: { lat: Number('39.478760'), lng: Number('-0.376260') },
         waypoints: [
            { lat: Number('39.479050'), lng: Number('-0.376130') },
            { lat: Number('39.479341'), lng: Number('-0.376408') },
            { lat: Number('39.479500'), lng: Number('-0.376210') },
            { lat: Number('39.479430'), lng: Number('-0.375970') }
        ],
        fin: { lat: Number('39.479590'), lng: Number('-0.375830') },
        imagen: "imagenes/imagenes-aventuras/valencia/00_torres_de_serranos_back.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/torres_de_serranos_front.jpg",
        video: "",
    },
    // Parada 2: Plaza de la Crída (Torres de Serranos Front) (Reto 4) (Párrafos: 126, 233)
    {
        id: "Av3-P-2",
        tipo: "parada",
        parada: 4, // mapa número 2
        mapa_numero: 2,
        nombre: "Plaza de la Crida",
        coordenadas: { lat: Number('39.479590'), lng: Number('-0.375830') },
        imagen: "imagenes/imagenes-aventuras/valencia/torres_de_serranos_front.jpg",
        imagenes_idioma: ["murallas-valencia", "arquitectura-defensiva", "arquitectura-civil", "muralla-construccion-partes"],
    },
    // Tramo 2→3: Plaza de la Crída (Torres de Serranos Front) → Centro Puente de Serranos 1 (Párrafos: 230, 231, 6)
    {
        id: "Av3-TR-2-3",
        tipo: "tramo",
        tramo: 2, // De mapa número 2 a mapa número 3
        mapa_numero: "2→3",
        nombre: "Plaza de la Crida → Centro Puente de Serranos",
        inicio: { lat: Number('39.479590'), lng: Number('-0.375830') },
        waypoints:
        [
            { lat: Number('39.480260'), lng: Number('-0.375530') },
        ],
        fin: { lat: Number('39.480620'), lng: Number('-0.375350') },
        imagen: "imagenes/imagenes-aventuras/valencia/torres_de_serranos_front.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_serranos_2.jpg",
        imagen3:"imagenes/imagenes-aventuras/valencia/puente_serranos.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/puente_serranos_3.jpg",
        video: "",
    },
    // Parada 3a: Centro Puente Serranos 1 (Reto 5) (Párrafos: 608, 609, 610)
    {
        id: "Av3-P-3a",
        tipo: "parada",
        parada: 5, // mapa número 3
        mapa_numero: 3,
        nombre: "Centro Puente Serranos",
        coordenadas: { lat: Number('39.480620'), lng: Number('-0.375350') },
        imagen: "imagenes/imagenes-aventuras/valencia/puente_serranos_3.jpg",
    },
    // Parada 3b: Centro Puente Serranos 2 (Párrafos: 602, 232, 234, 10, 235, 224)
    {
        id: "Av3-P-3b",
        tipo: "parada",
        parada: 6, // mapa número 3
        mapa_numero: 3,
        nombre: "Centro Puente Serranos 2",
        coordenadas: { lat: Number('39.480640'), lng: Number('-0.375340') },
        imagen: "imagenes/imagenes-aventuras/valencia/museo_bellas_artes.jpg",
    },
    // Tramo 3→7: Centro Puente de Serranos 2 → Ruinas del Jardín del Turia (Párrafos: 236, 644, 7-B)
    {
        id: "Av3-TR-3-7",
        tipo: "tramo",
        tramo: 3, // De mapa número 3 a mapa número 7, pasando por mapa número 4, mapa número 5, mapa número 6
        mapa_numero: "3→4→5→6→7",
        nombre: "Centro Puente de Serranos 2 → Ruinas del Jardín del Turia",
        inicio: { lat: Number('39.480640'), lng: Number('-0.375340') },
        waypoints:
        [
            { lat: Number('39.480020'), lng: Number('-0.375640') },
            { lat: Number('39.479570'), lng: Number('-0.375880') },
            { lat: Number('39.479480'), lng: Number('-0.375800') },
            { lat: Number('39.479270'), lng: Number('-0.375330') },
            { lat: Number('39.479240'), lng: Number('-0.375220') },
            { lat: Number('39.479170'), lng: Number('-0.375060') },
            { lat: Number('39.479110'), lng: Number('-0.374920') },
            { lat: Number('39.479060'), lng: Number('-0.374840') },
            { lat: Number('39.479040'), lng: Number('-0.374780') },
            { lat: Number('39.478980'), lng: Number('-0.374680') },
            { lat: Number('39.478930'), lng: Number('-0.374560') },
            { lat: Number('39.478870'), lng: Number('-0.374430') },
            { lat: Number('39.478640'), lng: Number('-0.373910') },
            { lat: Number('39.478490'), lng: Number('-0.373540') },
            { lat: Number('39.478350'), lng: Number('-0.373220') },
            { lat: Number('39.478150'), lng: Number('-0.372920') },
            { lat: Number('39.478210'), lng: Number('-0.372790') },
            { lat: Number('39.477920'), lng: Number('-0.372320') },
            { lat: Number('39.477720'), lng: Number('-0.371990') },
            { lat: Number('39.477720'), lng: Number('-0.371970') },
            { lat: Number('39.477730'), lng: Number('-0.371950') },
            { lat: Number('39.477790'), lng: Number('-0.371910') },
            { lat: Number('39.477890'), lng: Number('-0.371830') },
            { lat: Number('39.477960'), lng: Number('-0.371780') },
            { lat: Number('39.477870'), lng: Number('-0.371610') },
            { lat: Number('39.477790'), lng: Number('-0.371490') },
        ],
        fin: { lat: Number('39.477730'), lng: Number('-0.371390') },
        imagen: "imagenes/imagenes-aventuras/valencia/puente_serranos_3.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/torres_de_serranos_front.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/serranos_pont_fusta.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/pont_fusta.jpg",
        imagen5: "imagenes/imagenes-aventuras/valencia/museo_bellas_artes.jpg",
        imagen6: "imagenes/imagenes-aventuras/valencia/bajada_rio_ruinas.jpg",
        imagen7: "imagenes/imagenes-aventuras/valencia/ruinas_turia.jpg",
        video: "",
    },
    // Parada 7: Ruinas del Jardín del Turia (Párrafos: 704, 703, 645, 646-A)
    {
        id: "Av3-P-7",
        tipo: "parada",
        parada: 7, // mapa número 7
        mapa_numero: 7,
        nombre: "Ruinas del Jardín del Turia",
        coordenadas: { lat: Number('39.477730'), lng: Number('-0.371390') },
        imagen: "imagenes/imagenes-aventuras/valencia/ruinas_turia.jpg",
    },
    // Tramo 7→8: Ruinas del Jardín del Turia → Jardines del Real (Viveros) (Párrafos: 647, 12)
    {
        id: "Av3-TR-7-8",
        tipo: "tramo",
        tramo: 4, // De mapa número 7 a mapa número 8
        mapa_numero: "7→8",
        nombre: "Ruinas del Jardín del Turia → Jardines del Real (Viveros)",
        inicio: { lat: Number('39.477730'), lng: Number('-0.371390') },
        waypoints:
        [
            { lat: Number('39.477960'), lng: Number('-0.371780') },
            { lat: Number('39.477840'), lng: Number('-0.371870') },
            { lat: Number('39.477740'), lng: Number('-0.371940') },
            { lat: Number('39.477700'), lng: Number('-0.371860') },
            { lat: Number('39.477570'), lng: Number('-0.371670') },
            { lat: Number('39.477460'), lng: Number('-0.371500') },
            { lat: Number('39.477300'), lng: Number('-0.371230') },
            { lat: Number('39.476920'), lng: Number('-0.370670') },
            { lat: Number('39.476330'), lng: Number('-0.369870') },
            { lat: Number('39.476030'), lng: Number('-0.369470') },
            { lat: Number('39.476310'), lng: Number('-0.369180') },
            { lat: Number('39.476570'), lng: Number('-0.368880') },
            { lat: Number('39.476800'), lng: Number('-0.368630') },
            { lat: Number('39.476980'), lng: Number('-0.368440') },
            { lat: Number('39.477050'), lng: Number('-0.368550') },
            { lat: Number('39.477120'), lng: Number('-0.368680') },
            { lat: Number('39.477140'), lng: Number('-0.368650') },
            { lat: Number('39.477090'), lng: Number('-0.368550') },
            { lat: Number('39.477050'), lng: Number('-0.368460') },
            { lat: Number('39.477080'), lng: Number('-0.368440') },
            { lat: Number('39.477110'), lng: Number('-0.368470') },
            { lat: Number('39.477180'), lng: Number('-0.368410') },
            { lat: Number('39.477270'), lng: Number('-0.368330') },
            { lat: Number('39.477300'), lng: Number('-0.368330') },
            { lat: Number('39.477450'), lng: Number('-0.368400') },
        ],
        fin: { lat: Number('39.477480'), lng: Number('-0.368360') },
        imagen: "imagenes/imagenes-aventuras/valencia/ruinas_turia.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_real.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/puente_real_down.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/viveros_tunel_turia.jpg",
        imagen5: "imagenes/imagenes-aventuras/valencia/viveros_tunel_2.jpg",
        imagen6: "imagenes/imagenes-aventuras/valencia/viveros_entrada.jpg",
        video: "",
    },
    // Parada 8: Jardines del Real (Viveros) (Reto6puzzle PZ-08) (Párrafos: 648-B, 649-B)
    {
        id: "Av3-P-8",
        tipo: "parada",
        parada: 8, // mapa número 8
        mapa_numero: 8,
        nombre: "Jardines del Real (Viveros)",
        coordenadas: { lat: Number('39.477480'), lng: Number('-0.368360') },
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_entrada.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/viveros_paseo_palmeras.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/viveros_libre_6.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/viveros_rosaleda.jpg",
    },
    // Tramo 8→10: Jardines del Real (Viveros) → Puente de la Exposición (Peineta) (Párrafos: 12-D)
    {
        id: "Av3-TR-8-10",
        tipo: "tramo",
        tramo: 5, // De mapa número 8 a mapa número 10, pasando por mapa número 9
        mapa_numero: "8→9→10",
        nombre: "Jardines del Real (Viveros) → Puente de la Exposición",
        inicio: { lat: Number('39.477480'), lng: Number('-0.368360') },
        waypoints:
        [
            { lat: Number('39.477450'), lng: Number('-0.368410') },
            { lat: Number('39.477280'), lng: Number('-0.368320') },
            { lat: Number('39.477110'), lng: Number('-0.368470') },
            { lat: Number('39.477070'), lng: Number('-0.368430') },
            { lat: Number('39.477060'), lng: Number('-0.368460') },
            { lat: Number('39.477140'), lng: Number('-0.368650') },
            { lat: Number('39.477120'), lng: Number('-0.368690') },
            { lat: Number('39.476980'), lng: Number('-0.368440') },
            { lat: Number('39.476820'), lng: Number('-0.368600') },
            { lat: Number('39.476510'), lng: Number('-0.368340') },
            { lat: Number('39.476450'), lng: Number('-0.367750') },
            { lat: Number('39.475730'), lng: Number('-0.367190') },
            { lat: Number('39.475080'), lng: Number('-0.366690') },
            { lat: Number('39.474330'), lng: Number('-0.366070') },
            { lat: Number('39.473720'), lng: Number('-0.365570') },
            { lat: Number('39.473590'), lng: Number('-0.365850') },

        ],
        fin: { lat: Number('39.473430'), lng: Number('-0.366170') },
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_entrada.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_real_down.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/pont_de_la_exposicio.jpg",
        video: "",
    },
    // Parada 10: Puente de la Exposición (Peineta) (Reto 7) (Párrafos: 237, 1, 145, 239)
    {
        id: "Av3-P-10",
        tipo: "parada",
        parada: 9, // mapa número 10
        mapa_numero: 10,
        nombre: "Puente de la Exposición",
        coordenadas: { lat: Number('39.473430'), lng: Number('-0.366170') },
        imagen: "imagenes/imagenes-aventuras/valencia/pont_de_la_exposicio.jpg",
    },
    // Tramo 10→11: Puente de la Exposición (Peineta) → Puente de las Flores (Párrafos: 225, 15)
    {
        id: "Av3-TR-10-11",
        tipo: "tramo",
        tramo: 6, // De mapa número 10 a mapa número 11
        mapa_numero: "10→11",
        nombre: "Puente de la Exposición → Puente de las Flores",
        inicio: { lat: Number('39.473430'), lng: Number('-0.366170') },
        waypoints:
        [
            { lat: Number('39.473200'), lng: Number('-0.366530') },
            { lat: Number('39.473010'), lng: Number('-0.366910') },
            { lat: Number('39.472320'), lng: Number('-0.366340') },
            { lat: Number('39.471950'), lng: Number('-0.366030') },
            { lat: Number('39.471280'), lng: Number('-0.365480') },
        ],
        fin: { lat: Number('39.470800'), lng: Number('-0.365070') },
        imagen: "imagenes/imagenes-aventuras/valencia/pont_de_la_exposicio.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_flores_down.jpg",
        video: "",
    },
    // Parada 11: Puente de las Flores (Párrafos: 241, 570)
    {
        id: "Av3-P-11",
        tipo: "parada",
        parada: 10, // mapa número 11
        mapa_numero: 11,
        nombre: "Puente de las Flores",
        coordenadas: { lat: Number('39.470800'), lng: Number('-0.365070') },
        imagen: "imagenes/imagenes-aventuras/valencia/puente_de_las_flores.jpg",
    },
    // Tramo 11→13: Puente de las Flores → Puente de Aragón (parte superior) (Párrafos: 242, 20, 243, 20-B)
    {
        id: "Av3-TR-11-13",
        tipo: "tramo",
        tramo: 7, // De mapa número 11 a mapa número 13
        mapa_numero: "11→12→13",
        nombre: "Puente de las Flores → Puente de Aragón (parte superior)",
        inicio: { lat: Number('39.470800'), lng: Number('-0.365070') },
        waypoints:
        [
            { lat: Number('39.470130'), lng: Number('-0.364480') },
            { lat: Number('39.470150'), lng: Number('-0.364140') },
            { lat: Number('39.469820'), lng: Number('-0.363800') },
            { lat: Number('39.470080'), lng: Number('-0.363090') },
            { lat: Number('39.470340'), lng: Number('-0.363210') },
            { lat: Number('39.470350'), lng: Number('-0.362860') },
            { lat: Number('39.470000'), lng: Number('-0.362560') },
            { lat: Number('39.469470'), lng: Number('-0.362250') },
            { lat: Number('39.469490'), lng: Number('-0.362200') },
            { lat: Number('39.469140'), lng: Number('-0.361990') },
            { lat: Number('39.468960'), lng: Number('-0.361920') },
            { lat: Number('39.468940'), lng: Number('-0.362310') },
        ],
        fin: { lat: Number('39.468910'), lng: Number('-0.362860') },
        imagen: "imagenes/imagenes-aventuras/valencia/puente_de_las_flores.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/pont_de_la_mar_down.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/puente_aragon_subida.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/puente_aragon_top.jpg",
        video: "",
    },
    // Parada 13a: Puente de Aragón 1 (Reto 8) (Párrafos: 244, 246)
    {
        id: "Av3-P-13a",
        tipo: "parada",
        parada: 11, // mapa número 13
        mapa_numero: 13,
        nombre: "Puente de Aragón",
        coordenadas: { lat: Number('39.468910'), lng: Number('-0.362860') },
        imagen: "imagenes/imagenes-aventuras/valencia/puente_aragon_top.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_de_aragon_vista.jpg",
    },
    // Parada 13b: Puente de Aragón 2 (Párrafos: 339)
    {
        id: "Av3-P-13b",
        dibujos: ["puente-aragon-up"],
        tipo: "parada",
        parada: 12, // mapa número 13
        mapa_numero: 13,
        nombre: "Puente de Aragón 2",
        coordenadas: { lat: Number('39.468920'), lng: Number('-0.362880') },
        imagen: "imagenes/imagenes-aventuras/valencia/puente_de_aragon_vista.jpg",
    },
    // Tramo 13→12: Puente de Aragón (parte superior) → Puente de la Mar (Parte Superior) (Párrafos: 247, 20)
    {
        id: "Av3-TR-13-12",
        tipo: "tramo",
        tramo: 8, // De mapa número 13 a mapa número 12
        mapa_numero: "13→12",
        nombre: "Puente de Aragón (parte superior) → Puente de la Mar (parte superior)",
        inicio: { lat: Number('39.468920'), lng: Number('-0.362880') },
        waypoints:
        [
            { lat: Number('39.468910'), lng: Number('-0.363290') },
            { lat: Number('39.468880'), lng: Number('-0.363980') },
            { lat: Number('39.469460'), lng: Number('-0.364420') },
        ],
        fin: { lat: Number('39.470010'), lng: Number('-0.364770') },
        imagen: "imagenes/imagenes-aventuras/valencia/puente_aragon_top.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/pont_de_la_mar_top.jpg",
        video: "",
    },
    // Parada 12a: Puente de la Mar (Parte Superior) (Reto 9) (Párrafos: 248, 249)
    {
        id: "Av3-P-12a",
        dibujos: ["puente-mar-up"],
        tipo: "parada",
        parada: 13, // mapa número 12
        mapa_numero: 12,
        nombre: "Puente de la Mar (parte superior)",
        coordenadas: { lat: Number('39.470010'), lng: Number('-0.364770') },
        imagen: "imagenes/imagenes-aventuras/valencia/pont_de_la_mar_top.jpg",
    },
    // Tramo 12→14: Puente de la Mar (Parte Superior) → Palacio de la Música (Párrafos: 250, 251, 3-B)
    {
        id: "Av3-TR-12-14",
        tipo: "tramo",
        tramo: 9, // De mapa número 12 a mapa número 14
        mapa_numero: "12→14",
        nombre: "Puente de la Mar → Palacio de la Música",
        inicio: { lat: Number('39.470010'), lng: Number('-0.364770') },
        waypoints:
        [
            { lat: Number('39.469870'), lng: Number('-0.364670') },
            { lat: Number('39.469880'), lng: Number('-0.364530') },
            { lat: Number('39.469310'), lng: Number('-0.364190') },
            { lat: Number('39.468650'), lng: Number('-0.363580') },
            { lat: Number('39.467950'), lng: Number('-0.363160') },
            { lat: Number('39.466230'), lng: Number('-0.362090') },
            { lat: Number('39.466330'), lng: Number('-0.361760') },
        ],
        fin: { lat: Number('39.465800'), lng: Number('-0.361490') },
        imagen: "imagenes/imagenes-aventuras/valencia/pont_de_la_mar_top.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_mar_bajada.jpg",
        imagen3:"imagenes/imagenes-aventuras/valencia/palau_de_la_musica.jpg",
        video: "",
    },
    // Parada 14: Palacio de la Música (Reto 10) (Párrafos: 252, 253)
    {
        id: "Av3-P-14",
        tipo: "parada",
        parada: 14, // mapa número 14
        mapa_numero: 14,
        nombre: "Palacio de la Música",
        coordenadas:  { lat: Number('39.465800'), lng: Number('-0.361490') },
        imagen: "imagenes/imagenes-aventuras/valencia/palau_de_la_musica.jpg",
    },
    // Tramo 14→16: Palacio de la Música → Gulliver (Párrafos: 254, 255, 21-E, 256, 257, 22-F)
    {
        id: "Av3-TR-14-16",
        tipo: "tramo",
        tramo: 10, // De mapa número 14 a mapa número 16, pasando por mapa número 15
        mapa_numero: "14→15→16",
        nombre: "Palacio de la Música → Gulliver",
        inicio: { lat: Number('39.465800'), lng: Number('-0.361490') },
        waypoints:
        [
            { lat: Number('39.465260'), lng: Number('-0.361140') },
            { lat: Number('39.465460'), lng: Number('-0.360590') },
            { lat: Number('39.465350'), lng: Number('-0.360410') },
            { lat: Number('39.464990'), lng: Number('-0.359970') },
            { lat: Number('39.464490'), lng: Number('-0.359670') },
            { lat: Number('39.463980'), lng: Number('-0.359480') },
            { lat: Number('39.463100'), lng: Number('-0.359170') },
        ],
        fin: { lat: Number('39.462980'), lng: Number('-0.359720') },
        imagen: "imagenes/imagenes-aventuras/valencia/palau_de_la_musica.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_angel_custodio.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/gulliver.jpg",
        video: "",
    },
    // Parada 16: Gulliver (Reto 11) (Párrafos: 258, 260, 259)
    {
        id: "Av3-P-16",
        tipo: "parada",
        parada: 15, // mapa número 16
        mapa_numero: 16,
        nombre: "Gulliver",
        coordenadas:  { lat: Number('39.462980'), lng: Number('-0.359720') },
        imagen: "imagenes/imagenes-aventuras/valencia/gulliver.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/gulliver_maqueta.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/gulliver_dentro.jpg",
    },
    // Tramo 16→18: Gulliver → Pistas de Patinaje: Introducción a la Ciudad de las Artes y las Ciencias (Párrafos: 261, 27, 113)
    {
        id: "Av3-TR-16-18",
        tipo: "tramo",
        tramo: 11, // De mapa número 16 a mapa número 18, pasando por mapa número 17
        mapa_numero: "16→17→18",
        nombre: "Gulliver → Pistas de Patinaje: Introducción a la Ciudad de las Artes y las Ciencias",
        inicio: { lat: Number('39.462980'), lng: Number('-0.359720') },
        waypoints:
        [
            { lat: Number('39.463100'), lng: Number('-0.359170') },
            { lat: Number('39.463300'), lng: Number('-0.358890') },
            { lat: Number('39.463260'), lng: Number('-0.358860') },
            { lat: Number('39.462900'), lng: Number('-0.358640') },
            { lat: Number('39.462790'), lng: Number('-0.358660') },
            { lat: Number('39.462460'), lng: Number('-0.358440') },
            { lat: Number('39.462320'), lng: Number('-0.358350') },
            { lat: Number('39.462160'), lng: Number('-0.358200') },
            { lat: Number('39.461970'), lng: Number('-0.358140') },
            { lat: Number('39.460970'), lng: Number('-0.357580') },
            { lat: Number('39.460430'), lng: Number('-0.357100') },
            { lat: Number('39.460330'), lng: Number('-0.357350') },
            { lat: Number('39.460030'), lng: Number('-0.357710') },
        ],
        fin: { lat: Number('39.459850'), lng: Number('-0.357590') },
        imagen: "imagenes/imagenes-aventuras/valencia/gulliver.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_reino.jpg",
        imagen3:"imagenes/imagenes-aventuras/valencia/puente_reino_gargola.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/puente_reino_gargola_down.jpg",
        imagen5:"imagenes/imagenes-aventuras/valencia/cac_patinaje.jpg",
        video: "",
    },
    // Parada 18: Pistas de Patinaje: Introducción a la Ciudad de las Artes y las Ciencias (Párrafos: 262, 17-B, 264, 265, 266, 18-B, 267, 28-B)
    {
        id: "Av3-P-18",
        tipo: "parada",
        parada: 16, // mapa número 18
        mapa_numero: 18,
        nombre: "Pistas de Patinaje: Introducción a la Ciudad de las Artes y las Ciencias",
        coordenadas:  { lat: Number('39.459850'), lng: Number('-0.357590') },
        imagen: "imagenes/imagenes-aventuras/valencia/cac_patinaje.jpg",
    },
    // Tramo 18→-: Pistas de Patinaje: Introducción a la Ciudad de las Artes y las Ciencias → Mirador de la Ciudad de las Artes y de las Ciencias: Opera Reina Sofía y Museo Principe Felipe (Párrafos: 268, 269)
    {
        id: "Av3-TR-18-sn",
        tipo: "tramo",
        tramo: 12, // De mapa número 18 a sin número en el mapa
        mapa_numero: "18→-",
        nombre: "Pistas de Patinaje: Introducción a la Ciudad de las Artes y las Ciencias → Mirador de la Ciudad de las Artes y de las Ciencias: Ópera Reina Sofía y Museo Príncipe Felipe",
        inicio: { lat: Number('39.459850'), lng: Number('-0.357590') },
        waypoints:
        [
            //comentadas porque la ruta ha cambiado pero aún pueden ser útiles en el futuro//
            //{ lat: Number('39.460030'), lng: Number('-0.357710') },
            //{ lat: Number('39.460330'), lng: Number('-0.357350') },
            //{ lat: Number('39.460430'), lng: Number('-0.357100') },
            //{ lat: Number('39.460210'), lng: Number('-0.356610') },
            //{ lat: Number('39.460110'), lng: Number('-0.356270') },
            //{ lat: Number('39.460250'), lng: Number('-0.356050') },
            //{ lat: Number('39.460250'), lng: Number('-0.356020') },
            //{ lat: Number('39.460210'), lng: Number('-0.355980') },
            //{ lat: Number('39.460230'), lng: Number('-0.355890') },
            //{ lat: Number('39.460210'), lng: Number('-0.355800') },
            //{ lat: Number('39.460240'), lng: Number('-0.355770') },
            //{ lat: Number('39.460230'), lng: Number('-0.355680') },
            //{ lat: Number('39.460280'), lng: Number('-0.355590') },
            //{ lat: Number('39.460150'), lng: Number('-0.355200') },
            //{ lat: Number('39.459890'), lng: Number('-0.354460') },
            //{ lat: Number('39.459830'), lng: Number('-0.354450') },
            //{ lat: Number('39.459800'), lng: Number('-0.354420') },
            //{ lat: Number('39.459790'), lng: Number('-0.354370') },
            //{ lat: Number('39.459750'), lng: Number('-0.354350') },
            //{ lat: Number('39.459690'), lng: Number('-0.354300') },
            //{ lat: Number('39.459480'), lng: Number('-0.354140') },
            //{ lat: Number('39.459350'), lng: Number('-0.354070') },
            //{ lat: Number('39.459220'), lng: Number('-0.353830') },
            //{ lat: Number('39.459080'), lng: Number('-0.353410') },
            //{ lat: Number('39.459100'), lng: Number('-0.353360') },
            //{ lat: Number('39.459090'), lng: Number('-0.353310') },
            //{ lat: Number('39.458990'), lng: Number('-0.353000') },
            //{ lat: Number('39.458910'), lng: Number('-0.352770') },
            //{ lat: Number('39.458920'), lng: Number('-0.352740') },
            //{ lat: Number('39.458900'), lng: Number('-0.352710') },
            //{ lat: Number('39.458890'), lng: Number('-0.352670') },
            //{ lat: Number('39.458850'), lng: Number('-0.352610') },
            //{ lat: Number('39.458790'), lng: Number('-0.352530') },
            //{ lat: Number('39.458730'), lng: Number('-0.352460') },
            //{ lat: Number('39.458720'), lng: Number('-0.352380') },
            //{ lat: Number('39.458690'), lng: Number('-0.352320') },
            //{ lat: Number('39.458490'), lng: Number('-0.352200') },
            //{ lat: Number('39.458410'), lng: Number('-0.352080') },
            //{ lat: Number('39.458310'), lng: Number('-0.352010') },
            //{ lat: Number('39.458300'), lng: Number('-0.352000') },
            //{ lat: Number('39.458270'), lng: Number('-0.351950') },
            //{ lat: Number('39.458220'), lng: Number('-0.351900') },
            //{ lat: Number('39.458140'), lng: Number('-0.351870') },
            //{ lat: Number('39.458110'), lng: Number('-0.351810') },
            //{ lat: Number('39.458130'), lng: Number('-0.351520') },
            //{ lat: Number('39.458070'), lng: Number('-0.351400') },
            //{ lat: Number('39.457790'), lng: Number('-0.351350') },
            //{ lat: Number('39.457580'), lng: Number('-0.350920') },
            //{ lat: Number('39.457500'), lng: Number('-0.350590') },
            //{ lat: Number('39.456790'), lng: Number('-0.349900') },
            //{ lat: Number('39.456780'), lng: Number('-0.349860') },
            //FIN comentadas porque la ruta ha cambiado pero aún pueden ser útiles en el futuro//
            { lat: Number('39.460116'), lng: Number('-0.357540') },
            { lat: Number('39.460265'), lng: Number('-0.357193') },
            { lat: Number('39.460428'), lng: Number('-0.357201') },
            { lat: Number('39.460470'), lng: Number('-0.357087') },
            { lat: Number('39.460452'), lng: Number('-0.356951') },
            { lat: Number('39.460553'), lng: Number('-0.357151') },
            { lat: Number('39.460563'), lng: Number('-0.356952') },
            { lat: Number('39.460629'), lng: Number('-0.357030') },
            { lat: Number('39.460671'), lng: Number('-0.357144') },
            { lat: Number('39.460722'), lng: Number('-0.357177') },
            { lat: Number('39.460833'), lng: Number('-0.356953') },
            { lat: Number('39.461012'), lng: Number('-0.356876') },
            { lat: Number('39.460865'), lng: Number('-0.356629') },
            { lat: Number('39.460686'), lng: Number('-0.356303') },
            { lat: Number('39.460497'), lng: Number('-0.355896') },
            { lat: Number('39.460275'), lng: Number('-0.355261') },
            { lat: Number('39.460086'), lng: Number('-0.354500') },
            { lat: Number('39.459989'), lng: Number('-0.354198') },
            { lat: Number('39.459673'), lng: Number('-0.353900') },
            { lat: Number('39.459559'), lng: Number('-0.353458') },
            { lat: Number('39.459588'), lng: Number('-0.353269') },
            { lat: Number('39.459549'), lng: Number('-0.353235') },
            { lat: Number('39.459366'), lng: Number('-0.352965') },
            { lat: Number('39.459168'), lng: Number('-0.352681') },
            { lat: Number('39.458844'), lng: Number('-0.352215') },
            { lat: Number('39.458546'), lng: Number('-0.351780') },
            { lat: Number('39.457785'), lng: Number('-0.350672') },
            { lat: Number('39.457337'), lng: Number('-0.350028') },
            { lat: Number('39.457059'), lng: Number('-0.349621') },
            { lat: Number('39.456843'), lng: Number('-0.349310') },
        ],
        fin: { lat: Number('39.456730'), lng: Number('-0.349399') },
        imagen: "imagenes/imagenes-aventuras/valencia/cac_patinaje.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/cac_mapa.jpg",
        imagen3:"imagenes/imagenes-aventuras/valencia/pano_cac.jpg",
        video: "",
    },
    // Parada 19: Mirador de la Ciudad de las Artes y de las Ciencias: Opera Reina Sofía (Párrafos: 270, 28-B, 271)
    {
        id: "Av3-P-19",
        tipo: "parada",
        parada: 17, // mapa número 19
        mapa_numero: 19,
        nombre: "Mirador de la Ciudad de las Artes y de las Ciencias: Ópera Reina Sofía",
        coordenadas:  { lat: Number('39.456730'), lng: Number('-0.349399') },
        imagen: "imagenes/imagenes-aventuras/valencia/pano_cac.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/reina_sofia_side.jpg"
    },
    // Parada 20/21: Mirador de la Ciudad de las Artes y de las Ciencias: Museo Principe Felipe (Párrafos: 272, 31, 273, 275)
    {
        id: "Av3-P-20y21",
        tipo: "parada",
        parada: 18, // mapa números 20/21
        mapa_numero: "20/21",
        nombre: "Mirador de la Ciudad de las Artes y de las Ciencias: Museo Príncipe Felipe",
        coordenadas:  { lat: Number('39.456689'), lng: Number('-0.349407') },
        imagen: "imagenes/imagenes-aventuras/valencia/pano_cac.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/museo_principe_felipe.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/cac_6.jpg",
    },
    // Tramo -→22: Mirador de la Ciudad de las Artes y de las Ciencias: Opera Reina Sofía y Museo Principe Felipe → Puente l'Assut de l'Or (Párrafos: 276, 32-B)
    {
        id: "Av3-TR-sn-22",
        tipo: "tramo",
        tramo: 13, // De sin número en el mapa a mapa número 22
        mapa_numero: "-→22",
        nombre: "Mirador de la Ciudad de las Artes y de las Ciencias: Ópera Reina Sofía y Museo Príncipe Felipe → Puente de l'Assut de l'Or",
        inicio: { lat: Number('39.456689'), lng: Number('-0.349407') },
        waypoints:
        [
            //comentadas porque la ruta ha cambiado pero aún pueden ser útiles en el futuro//
            //{ lat: Number('39.456661'), lng: Number('-0.349362') },
            //{ lat: Number('39.456532'), lng: Number('-0.349333') },
            //{ lat: Number('39.456457'), lng: Number('-0.349199') },
            //{ lat: Number('39.456205'), lng: Number('-0.348962') },
            //{ lat: Number('39.456353'), lng: Number('-0.348608') },
            //{ lat: Number('39.456239'), lng: Number('-0.348377') },
            //FIN comentadas porque la ruta ha cambiado pero aún pueden ser útiles en el futuro//
            { lat: Number('39.456800'), lng: Number('-0.349252') },
            { lat: Number('39.456484'), lng: Number('-0.348792') },
            { lat: Number('39.456243'), lng: Number('-0.348433') },
            { lat: Number('39.456257'), lng: Number('-0.348392') },
            { lat: Number('39.455986'), lng: Number('-0.348276') },
        ],
        fin: { lat: Number('39.455825'), lng: Number('-0.348149') },
        imagen: "imagenes/imagenes-aventuras/valencia/pano_cac.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_assut_2.jpg",
        video: "",
    },
    // Parada 22: Puente l'Assut de l'Or (Reto12puzzle PZ-09) (Párrafos: 277, 278)
    {
        id: "Av3-P-22",
        tipo: "parada",
        parada: 19, // mapa número 22
        mapa_numero: 22,
        nombre: "Puente de l'Assut de l'Or",
        coordenadas:  { lat: Number('39.455825'), lng: Number('-0.348149') },
        imagen: "imagenes/imagenes-aventuras/valencia/puente_assut_2.jpg",
    },
    // Tramo 22→23/24: Puente l'Assut de l'Or → Ágora y Oceanogràfic (Párrafos: 116)
    {
        id: "Av3-TR-22-23y24",
        tipo: "tramo",
        tramo: 14, // De mapa número 22 a mapa número 23/24
        mapa_numero: "22→23/24",
        nombre: "Puente de l'Assut de l'Or → Ágora y Oceanogràfic",
        inicio: { lat: Number('39.455825'), lng: Number('-0.348149') },
        waypoints:
        [
            { lat: Number('39.455900'), lng: Number('-0.348190') },
            { lat: Number('39.455230'), lng: Number('-0.349190') },
            { lat: Number('39.454320'), lng: Number('-0.350550') },
            { lat: Number('39.453790'), lng: Number('-0.351300') },
            { lat: Number('39.453620'), lng: Number('-0.351120') },
        ],
        fin: { lat: Number('39.453520'), lng: Number('-0.350810') },
        imagen: "imagenes/imagenes-aventuras/valencia/puente_assut_2.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/agora.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/oceanografic.jpg",
        imagen4:"imagenes/imagenes-aventuras/valencia/agora_oceanografic.jpg",
        video: "",
    },
    // Parada 23/24: Ágora y Oceanogràfic (Párrafos: 281, 33, 282, 283, 35, 284)
    {
        id: "Av3-P-23y24",
        tipo: "parada",
        parada: 20, // mapa números 23/24
        mapa_numero: "23/24",
        nombre: "Ágora y Oceanogràfic",
        coordenadas:  { lat: Number('39.453520'), lng: Number('-0.350810') },
        imagen: "imagenes/imagenes-aventuras/valencia/agora_oceanografic.jpg",
    },
    // Tramo 23/24→25: Ágora y Oceanogràfic → Umbracle (Párrafos: 285, 35-B)
    {
        id: "Av3-TR-23y24-25",
        tipo: "tramo",
        tramo: 15, // De mapa número 23/24 a mapa número 25
        mapa_numero: "23/24→25",
        nombre: "Ágora y Oceanogràfic → Umbracle",
        inicio: { lat: Number('39.453520'), lng: Number('-0.350810') },
        waypoints:
        [
            { lat: Number('39.453620'), lng: Number('-0.351120') },
            { lat: Number('39.453958'), lng: Number('-0.351566') },
            { lat: Number('39.454040'), lng: Number('-0.352035') },
            { lat: Number('39.454078'), lng: Number('-0.352015') },
            { lat: Number('39.454067'), lng: Number('-0.351911') },
            { lat: Number('39.454080'), lng: Number('-0.351803') },
            { lat: Number('39.454138'), lng: Number('-0.351741') },
            { lat: Number('39.454216'), lng: Number('-0.351765') },
            { lat: Number('39.454288'), lng: Number('-0.351873') },
            { lat: Number('39.454473'), lng: Number('-0.351941') },
            { lat: Number('39.454990'), lng: Number('-0.352570') },
            { lat: Number('39.455460'), lng: Number('-0.353270') },

        ],
        fin: { lat: Number('39.455635'), lng: Number('-0.353670') },
        imagen: "imagenes/imagenes-aventuras/valencia/agora_oceanografic.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/umbracle.jpg",
        video: "",
    },
    // Parada 25: Umbracle (Reto 13) (Párrafos: 286, 292)
    {
        id: "Av3-P-25",
        tipo: "parada",
        parada: 21, // mapa número 25
        mapa_numero: 25,
        nombre: "Umbracle",
        coordenadas:  { lat: Number('39.455635'), lng: Number('-0.353670') },
        imagen: "imagenes/imagenes-aventuras/valencia/umbracle.jpg",

    },
    // Tramo 25→26: Umbracle → Hemisféric (Párrafos: 287-B, 290)
    {
        id: "Av3-TR-25-26",
        tipo: "tramo",
        tramo: 16, // De mapa número 25 a mapa número 26
        mapa_numero: "25→19→26",
        nombre: "Umbracle → Hemisfèric",
        inicio: { lat: Number('39.455635'), lng: Number('-0.353670') },
        waypoints:
        [
            { lat: Number('39.456678'), lng: Number('-0.355255') },
            { lat: Number('39.457553'), lng: Number('-0.356357') },
            { lat: Number('39.458643'), lng: Number('-0.357172') },
            { lat: Number('39.459348'), lng: Number('-0.357818') },
            { lat: Number('39.459003'), lng: Number('-0.356469') },
            { lat: Number('39.458205'), lng: Number('-0.354901') },
        ],
        fin: { lat: Number('39.457675'), lng: Number('-0.353992') },
        imagen: "imagenes/imagenes-aventuras/valencia/umbracle.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/reina_sofia_front.jpg",
        imagen3:"imagenes/imagenes-aventuras/valencia/hemisferic.jpg",
        video: "",
    },
    // Parada 26: Hemisféric (Reto 14) (Párrafos: 291, 707)
    {
        id: "Av3-P-26",
        tipo: "parada",
        parada: 22, // mapa número 26
        mapa_numero: 26,
        nombre: "Hemisfèric",
        coordenadas:  { lat: Number('39.457675'), lng: Number('-0.353992') },
        imagen: "imagenes/imagenes-aventuras/valencia/hemisferic.jpg",
    },
    // Tramo 26→12: Hemisfèric → Puente de la Mar (Párrafos: 293, 30-B)
    {
        id: "Av3-TR-26-12",
        tipo: "tramo",
        tramo: 17, // De mapa número 26 a mapa número 12
        mapa_numero: "26→12",
        nombre: "Hemisfèric → Puente de la Mar",
        inicio: { lat: Number('39.457675'), lng: Number('-0.353992') },
        waypoints:
        [
            { lat: Number('39.457838'), lng: Number('-0.353730') },
            { lat: Number('39.458224'), lng: Number('-0.353780') },
            { lat: Number('39.458632'), lng: Number('-0.354407') },
            { lat: Number('39.459077'), lng: Number('-0.355962') },
            { lat: Number('39.459412'), lng: Number('-0.357080') },
            { lat: Number('39.459684'), lng: Number('-0.358352') },
            { lat: Number('39.460893'), lng: Number('-0.359343') },
            { lat: Number('39.462333'), lng: Number('-0.360201') },
            { lat: Number('39.463831'), lng: Number('-0.360717') },
            { lat: Number('39.466314'), lng: Number('-0.362187') },
            { lat: Number('39.467368'), lng: Number('-0.362825') },
            { lat: Number('39.468523'), lng: Number('-0.363562') },
            { lat: Number('39.469606'), lng: Number('-0.364172') },
            { lat: Number('39.470128'), lng: Number('-0.364533') },
            { lat: Number('39.470169'), lng: Number('-0.364142') },
            { lat: Number('39.470406'), lng: Number('-0.364173') },
        ],
        fin: { lat: Number('39.470617'), lng: Number('-0.363887') },
        imagen: "imagenes/imagenes-aventuras/valencia/pano_cac.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/hemisferic.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/puente_reino_gargola.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/puente_reino_gargola_down.jpg",
        imagen5: "imagenes/imagenes-aventuras/valencia/puente_angel_custodio.jpg",
        imagen6: "imagenes/imagenes-aventuras/valencia/palau_de_la_musica.jpg",
        imagen7: "imagenes/imagenes-aventuras/valencia/puente_aragon_down.jpg",
        imagen8: "imagenes/imagenes-aventuras/valencia/pont_de_la_mar_down.jpg",
        video: "",
    },
    // Parada 12b: Puente de la Mar (Reto 15) (Párrafos: 294, 295)
    {
        id: "Av3-P-12b",
        tipo: "parada",
        parada: 23, // mapa número 12
        mapa_numero: 12,
        nombre: "Puente de la Mar",
        coordenadas:  { lat: Number('39.470617'), lng: Number('-0.363887') },
        imagen: "imagenes/imagenes-aventuras/valencia/pont_de_la_mar_down.jpg",
    },
    // Tramo 12→27: Puente de la Mar → Puerta de la Mar (Párrafos: 296-C, 297, 15, 298, 299, 245-B, 37-B)
    {
        id: "Av3-TR-12-27",
        tipo: "tramo",
        tramo: 18, // De mapa número 12 a mapa número 27
        mapa_numero: "12→11→27",
        nombre: "Puente de la Mar → Puerta de la Mar",
        inicio: { lat: Number('39.470617'), lng: Number('-0.363887') },
        waypoints:
        [
            { lat: Number('39.470599'), lng: Number('-0.363375') },
            { lat: Number('39.470393'), lng: Number('-0.363195') },
            { lat: Number('39.470431'), lng: Number('-0.362907') },
            { lat: Number('39.471009'), lng: Number('-0.363373') },
            { lat: Number('39.471705'), lng: Number('-0.363960') },
            { lat: Number('39.471775'), lng: Number('-0.363853') },
            { lat: Number('39.471569'), lng: Number('-0.363694') },
            { lat: Number('39.471621'), lng: Number('-0.363449') },
            { lat: Number('39.471527'), lng: Number('-0.363495') },
            { lat: Number('39.471063'), lng: Number('-0.364554') },
            { lat: Number('39.470789'), lng: Number('-0.365355') },
            { lat: Number('39.470571'), lng: Number('-0.365544') },
            { lat: Number('39.471018'), lng: Number('-0.366466') },
            { lat: Number('39.471757'), lng: Number('-0.368081') },
            { lat: Number('39.472201'), lng: Number('-0.368001') },
            { lat: Number('39.472377'), lng: Number('-0.368183') },
            { lat: Number('39.472445'), lng: Number('-0.368513') },
            { lat: Number('39.472380'), lng: Number('-0.368756') },
        ],
        fin: { lat: Number('39.472081'), lng: Number('-0.368912') },
        imagen: "imagenes/imagenes-aventuras/valencia/pont_de_la_mar_down.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_flores_subida.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/puente_flores_subida_2.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/puente_de_las_flores.jpg",
        imagen5: "imagenes/imagenes-aventuras/valencia/puente_flores_top.jpg",
        imagen6: "imagenes/imagenes-aventuras/valencia/puente_flores_agua.jpg",
        imagen7: "imagenes/imagenes-aventuras/valencia/puerta_mar.jpg",
        video: "",
    },
    // Parada 27: Puerta de la Mar (Reto 16) (Párrafos: 300, 84, 301, 302)
    {
        id: "Av3-P-27",
        tipo: "parada",
        parada: 24, // mapa número 27
        mapa_numero: 27,
        nombre: "Puerta de la Mar",
        coordenadas:  { lat: Number('39.472081'), lng: Number('-0.368912') },
        imagen: "imagenes/imagenes-aventuras/valencia/puerta_mar.jpg",
    },

    // Tramo 27→28: Puerta de la Mar → Palacio de Justicia (Párrafos: 657, 658, 39, 577)
    {
        id: "Av3-TR-27-28",
        tipo: "tramo",
        tramo: 19, // De mapa número 27 a mapa número 28
        mapa_numero: "27→28",
        nombre: "Puerta de la Mar → Palacio de Justicia",
        inicio: { lat: Number('39.472081'), lng: Number('-0.368912') },
        waypoints:
        [
            { lat: Number('39.471862'), lng: Number('-0.368985') },
        ],
        fin: { lat: Number('39.472055'), lng: Number('-0.369551') },
        imagen: "imagenes/imagenes-aventuras/valencia/puerta_mar.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/calle_colon.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/palacio_justicia.jpg",

        video: "",
    },
    // Parada 28: Palacio de Justicia (Párrafos: 659)
    {
        id: "Av3-P-28",
        tipo: "parada",
        parada: 25, // mapa número 28
        mapa_numero: 28,
        nombre: "Palacio de Justicia",
        coordenadas:  { lat: Number('39.472055'), lng: Number('-0.369551') },
        imagen: "imagenes/imagenes-aventuras/valencia/palacio_justicia.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/palacio_justicia_3.jpg",
    },
    // Tramo 28→29: Palacio de Justicia → Fundación Bancaja 1 (Párrafos: 660, 40-B)
    {
        id: "Av3-TR-28-29",
        tipo: "tramo",
        tramo: 20, // De mapa número 28 a mapa número 29
        mapa_numero: "28→29",
        nombre: "Palacio de Justicia → Fundación Bancaja 1",
        inicio: { lat: Number('39.472055'), lng: Number('-0.369551') },
        waypoints:
        [
            { lat: Number('39.472202'), lng: Number('-0.370107') },
            { lat: Number('39.472659'), lng: Number('-0.370217') },
            { lat: Number('39.472840'), lng: Number('-0.370091') },
        ],
        fin: { lat: Number('39.473087'), lng: Number('-0.370027') },
        imagen: "imagenes/imagenes-aventuras/valencia/palacio_justicia.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/edificio_bancaja.jpg",
        video: "",
    },

    // Parada 29a: Fundación Bancaja 1 (Reto 17) (Párrafos: 661, 662)
    {
        id: "Av3-P-29a",
        tipo: "parada",
        parada: 26, // mapa número 29
        mapa_numero: 29,
        nombre: "Fundación Bancaja 1",
        coordenadas:  { lat: Number('39.473087'), lng: Number('-0.370027') },
        imagen: "imagenes/imagenes-aventuras/valencia/edificio_bancaja.jpg",
    },
    // Tramo 29→29: Fundación Bancaja 1 → Fundación Bancaja 2 (Párrafos: 663)
    {
        id: "Av3-TR-29-29",
        tipo: "tramo",
        tramo: 21, // De mapa número 29 a mapa número 29
        mapa_numero: "29→29",
        nombre: "Fundación Bancaja 1 → Fundación Bancaja 2",
        inicio: { lat: Number('39.473087'), lng: Number('-0.370027') },
        waypoints:
        [
            { lat: Number('39.473759'), lng: Number('-0.369889') },
        ],
        fin: { lat: Number('39.473830'), lng: Number('-0.370067') },
        imagen: "imagenes/imagenes-aventuras/valencia/edificio_bancaja.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/edificio_bancaja_2.jpg",
        video: "",
    },
    // Parada 29b: Fundación Bancaja 2 (Párrafos: 664)
    {
        id: "Av3-P-29b",
        tipo: "parada",
        parada: 27, // mapa número 29
        mapa_numero: 29,
        nombre: "Fundación Bancaja 2",
        coordenadas:  { lat: Number('39.473830'), lng: Number('-0.370067') },
        imagen: "imagenes/imagenes-aventuras/valencia/edificio_bancaja_2.jpg",
    },
    // Tramo 29→30: Fundación Bancaja 2 → Iglesia Santo Tomás Apostol y San Felipe Neri, Fuente (Párrafos: 665, 41)
    {
        id: "Av3-TR-29-30",
        tipo: "tramo",
        tramo: 22, // De mapa número 29 a mapa número 30
        mapa_numero: "29→30",
        nombre: "Fundación Bancaja 2 → Iglesia Santo Tomás Apóstol y San Felipe Neri, Fuente",
        inicio: { lat: Number('39.473830'), lng: Number('-0.370067') },
        waypoints:
        [
            { lat: Number('39.473865'), lng: Number('-0.370408') },
            { lat: Number('39.473961'), lng: Number('-0.370880') },
            { lat: Number('39.473946'), lng: Number('-0.371786') },
            { lat: Number('39.473948'), lng: Number('-0.372367') },
        ],
        fin: { lat: Number('39.473836'), lng: Number('-0.372444')},
        imagen: "imagenes/imagenes-aventuras/valencia/edificio_bancaja_2.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/iglesia_san_felipe_neri.jpg",
        video: "",
    },
    // Parada 30a: Iglesia Santo Tomás Apostol y San Felipe Neri, Fuente (Reto 18) (Párrafos: 667-B, 668)
    {
        id: "Av3-P-30a",
        tipo: "parada",
        parada: 28, // mapa número 30
        mapa_numero: 30,
        nombre: "Iglesia Santo Tomás Apóstol y San Felipe Neri, Fuente",
        coordenadas:  { lat: Number('39.473836'), lng: Number('-0.372444') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_felipe_neri.jpg",
        imagenes_idioma: ["arcos", "arcos-evolucion"],
    },
    // Parada 30b: Iglesia Santo Tomás Apostol y San Felipe Neri (Párrafos: 669)
    {
        id: "Av3-P-30b",
        tipo: "parada",
        parada: 29, // mapa número 30
        mapa_numero: 30,
        nombre: "Iglesia Santo Tomás Apóstol y San Felipe Neri",
        coordenadas:  { lat: Number('39.473833'), lng: Number('-0.372479') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_felipe_neri.jpg",
    },
    // Tramo 30→31: Iglesia Santo Tomás Apostol y San Felipe Neri → Iglesia San Juan del Hospital (Párrafos: 670-B)
    {
        id: "Av3-TR-30-31",
        tipo: "tramo",
        tramo: 23, // De mapa número 30 a mapa número 31
        mapa_numero: "30→31",
        nombre: "Iglesia Santo Tomás Apóstol y San Felipe Neri → Iglesia San Juan del Hospital",
        inicio: { lat: Number('39.473833'), lng: Number('-0.372479') },
        waypoints:
        [
            { lat: Number('39.473998'), lng: Number('-0.372704') }
        ],
        fin: { lat: Number('39.474454'), lng: Number('-0.372731') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_felipe_neri.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/iglesia_san_juan_del_hospital.jpg",
        video: "",
    },
    // Parada 31: Iglesia San Juan del Hospital (Párrafos: 671, 522, 672)
    {
        id: "Av3-P-31",
        tipo: "parada",
        parada: 30, // mapa número 31
        mapa_numero: 31,
        nombre: "Iglesia San Juan del Hospital",
        coordenadas:  { lat: Number('39.474454'), lng: Number('-0.372731') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_juan_del_hospital.jpg",
    },
    // Tramo 31→32: Iglesia San Juan del Hospital → Palacio Arzobispal (Párrafos: 453, 43-B)
    {
        id: "Av3-TR-31-32",
        tipo: "tramo",
        tramo: 24, // De mapa número 31 a mapa número 32
        mapa_numero: "31→32",
        nombre: "Iglesia San Juan del Hospital → Palacio Arzobispal",
        inicio: { lat: Number('39.474454'), lng: Number('-0.372731') },
        waypoints:
        [
            { lat: Number('39.474858'), lng: Number('-0.372811') },
            { lat: Number('39.475766'), lng: Number('-0.372641') },
            { lat: Number('39.475853'), lng: Number('-0.373087') },
            { lat: Number('39.475527'), lng: Number('-0.373459') },
            { lat: Number('39.475513'), lng: Number('-0.373593') },
            { lat: Number('39.475377'), lng: Number('-0.373665') },
        ],
        fin: { lat: Number('39.475577'), lng: Number('-0.374196')},
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_juan_del_hospital.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/plaza_napones_y_sicilia.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/plaza_napones_y_sicilia_2.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/palacio_arzobispal.jpg",
        video: "",
    },
    // Parada 32: Palacio Arzobispal (Párrafos: 673)
    {
        id: "Av3-P-32",
        tipo: "parada",
        parada: 31, // mapa número 32
        mapa_numero: 32,
        nombre: "Palacio Arzobispal",
        coordenadas:  { lat: Number('39.475577'), lng: Number('-0.374196') },
        imagen: "imagenes/imagenes-aventuras/valencia/palacio_arzobispal.jpg",
    },
    // Tramo 32→33: Palacio Arzobispal → Catedral de Valencia (Puerta Románica) (Párrafos: 44-B, 426-B, 141)
    {
        id: "Av3-TR-32-33",
        tipo: "tramo",
        tramo: 25, // De mapa número 32 a mapa número 33
        mapa_numero: "32→33",
        nombre: "Palacio Arzobispal → Catedral de València (Puerta Románica)",
        inicio: { lat: Number('39.475577'), lng: Number('-0.374196') },
        waypoints: [],
        fin: { lat: Number('39.475552'), lng: Number('-0.374557') },
        imagen: "imagenes/imagenes-aventuras/valencia/palacio_arzobispal.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puerta_romanica_catedral.jpg",
        video: "",
    },
    // Parada 33: Catedral de Valencia (Puerta Románica) (Reto 19) (Párrafos: 437, 439, 438)
    {
        id: "Av3-P-33",
        tipo: "parada",
        parada: 32, // mapa número 33
        mapa_numero: 33,
        nombre: "Catedral de València (Puerta Románica)",
        coordenadas:  { lat: Number('39.475552'), lng: Number('-0.374557') },
        imagen: "imagenes/imagenes-aventuras/valencia/puerta_romanica_catedral.jpg",
        imagenes_idioma: ["arquitectura-gotica", "arquitectura-detalles", "arquitectura-detalles-2", "arquitectura-iglesia", "arquitectura-iglesias"],
    },
    // Tramo 33→34: Catedral de Valencia (Puerta Románica) → Plaza Décimo Junio Bruto (Plaza de la Almoína) (Párrafos: 45-B)
    {
        id: "Av3-TR-33-34",
        tipo: "tramo",
        tramo: 26, // De mapa número 33 a mapa número 34
        mapa_numero: "33→34",
        nombre: "Catedral de València (Puerta Románica) → Plaza Décimo Junio Bruto (Plaza de la Almoína)",
        inicio: { lat: Number('39.475552'), lng: Number('-0.374557') },
        waypoints:
        [
            { lat: Number('39.475836'), lng: Number('-0.374397') }
        ],
        fin: { lat: Number('39.475986'), lng: Number('-0.374472') },
        imagen: "imagenes/imagenes-aventuras/valencia/puerta_romanica_catedral.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/plaza_de_la_almoina.jpg",
        video: "",
    },
    // Parada 34a: Plaza Décimo Junio Bruto (Plaza de la Almoína) Muro Norte de la Catedral de Valencia 1, Panel cerámico (reto 20) (Párrafos: 441, 442)
    {
        id: "Av3-P-34a",
        tipo: "parada",
        parada: 33, // mapa número 34
        mapa_numero: 34,
        nombre: "Plaza Décimo Junio Bruto (Plaza de la Almoína) Muro Norte de la Catedral de València",
        coordenadas:  { lat: Number('39.475986'), lng: Number('-0.374472') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_de_la_almoina.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/catedral_almoina.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/panel_ceramico_muro_norte_catedral.jpg",
    },
    // Parada 34b: Plaza Décimo Junio Bruto (Plaza de la Almoína) Muro Norte de la Catedral de Valencia 2, Capilla exterior (reto 21) (Párrafos: 443, 444)
    {
        id: "Av3-P-34b",
        tipo: "parada",
        parada: 34, // mapa número 34
        mapa_numero: 34,
        nombre: "Plaza Décimo Junio Bruto (Plaza de la Almoína) Muro Norte de la Catedral de València",
        coordenadas:  { lat: Number('39.476012'), lng: Number('-0.374604') },
        imagen: "imagenes/imagenes-aventuras/valencia/capilla_exterior_catedral.jpg",
    },
    // Parada 34c: Plaza Décimo Junio Bruto (Plaza de la Almoína) Muro Norte de la Catedral de Valencia 3, Capilla exterior (reto 22) (Párrafos: 445)
    {
        id: "Av3-P-34c",
        tipo: "parada",
        parada: 35, // mapa número 34
        mapa_numero: 34,
        nombre: "Plaza Décimo Junio Bruto (Plaza de la Almoína) Muro Norte de la Catedral de València",
        coordenadas:  { lat: Number('39.476025'), lng: Number('-0.374600') },
        imagen: "imagenes/imagenes-aventuras/valencia/capilla_exterior_catedral.jpg",
    },
     // Parada 34/35: Plaza Décimo Junio Bruto (Plaza de la Almoína) Basílica de Valencia (Párrafos: 446, 447, 46-B, 452, 45-C)
    {
        id: "Av3-P-34y35",
        tipo: "parada",
        parada: 36, // mapa números 34/35
        mapa_numero: "34/35",
        nombre: "Plaza Décimo Junio Bruto (Plaza de la Almoína) Basílica de València",
        coordenadas:  { lat: Number('39.476046'), lng: Number('-0.374656') },
        imagen: "imagenes/imagenes-aventuras/valencia/capilla_pared_catedral.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puerta_negra_relieve_basilica.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/basilica_almoina.jpg",
    },
    // Parada 36: Plaza Décimo Junio Bruto (Plaza de la Almoína) Modernismo, Casa del Punt de gantxo (Reto 23) (Párrafos: 45-D, 454, 46-C, 455, 455-B, 456)
    {
        id: "Av3-P-36",
        tipo: "parada",
        parada: 37, // mapa número 36
        mapa_numero: 36,
        nombre: "Plaza Décimo Junio Bruto (Plaza de la Almoína) Modernismo, Casa del Punt de Gantxo",
        coordenadas:  { lat: Number('39.476046'), lng: Number('-0.374656') },
        imagen: "imagenes/imagenes-aventuras/valencia/casa_del_punt_de_gantxo.jpg",
    },
    // Tramo 36→34: Plaza Décimo Junio Bruto (Plaza de la Almoína) → Plaza Décimo Junio Bruto (Plaza de la Almoína) Museo Arqueológico (Párrafos: 457, 45-E)
    {
        id: "Av3-TR-36-34",
        tipo: "tramo",
        tramo: 27, // De mapa número 36 a mapa número 34
        mapa_numero: "36→34",
        nombre: "Plaza Décimo Junio Bruto (Plaza de la Almoína) → Plaza Décimo Junio Bruto (Plaza de la Almoína) Museo Arqueológico",
        inicio: { lat: Number('39.475986'), lng: Number('-0.374472') },
        waypoints:
        [
            { lat: Number('39.476078'), lng: Number('-0.374327') },
            { lat: Number('39.476050'), lng: Number('-0.374290') },
        ],
        fin: { lat: Number('39.476240'), lng: Number('-0.374270') },
        imagen: "imagenes/imagenes-aventuras/valencia/casa_del_punt_de_gantxo.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/plaza_de_la_almoina.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/museo_la_almoina.jpg",
        video: "",
    },
    // Parada 34d: Plaza Décimo Junio Bruto (Plaza de la Almoína) Museo Arqueológico (Reto 24) (Párrafos: 458)
    {
        id: "Av3-P-34d",
        tipo: "parada",
        parada: 38, // mapa número 34
        mapa_numero: 34,
        nombre: "Plaza Décimo Junio Bruto (Plaza de la Almoína) Museo Arqueológico",
        coordenadas:  { lat: Number('39.476240'), lng: Number('-0.374270') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_de_la_almoina.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/museo_almoina_2.jpg",
    },
    // Parada 34e: Plaza Décimo Junio Bruto (Plaza de la Almoína) Museo Arqueológico 2 (Reto25puzzle PZ-02) (Párrafos: 459, 460, 461)
    {
        id: "Av3-P-34e",
        tipo: "parada",
        parada: 39, // mapa número 34
        mapa_numero: 34,
        nombre: "Plaza Décimo Junio Bruto (Plaza de la Almoína) Museo Arqueológico",
        coordenadas:  { lat: Number('39.476240'), lng: Number('-0.374290') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_de_la_almoina.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/museo_la_almoina.jpg",
    },
    // Tramo 34→37: Plaza Décimo Junio Bruto (Plaza de la Almoína) Museo Arqueológico → Plaza de la Virgen (Párrafos: 465, 47-B)
    {
        id: "Av3-TR-34-37",
        tipo: "tramo",
        tramo: 28, // De mapa número 34 a mapa número 37
        mapa_numero: "34→37",
        nombre: "Plaza Décimo Junio Bruto (Plaza de la Almoína) Museo Arqueológico → Plaza de la Virgen",
        inicio: { lat: Number('39.476240'), lng: Number('-0.374290') },
        waypoints:
        [
            { lat: Number('39.476300'), lng: Number('-0.374600') },
            { lat: Number('39.476560'), lng: Number('-0.374540') },
            { lat: Number('39.476610'), lng: Number('-0.374990') },
            { lat: Number('39.476660'), lng: Number('-0.375180') },
        ],
        fin: { lat: Number('39.476600'), lng: Number('-0.375270') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_de_la_almoina.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/paso_plaza_almoina.jpg",
        video: "",
    },
    // Parada 37a: Plaza de la Virgen (Fuente de Neptuno) (Reto 26) (Párrafos: 466, 467)
    {
        id: "Av3-P-37a",
        tipo: "parada",
        parada: 40, // mapa número 37
        mapa_numero: 37,
        nombre: "Plaza de la Virgen (Fuente de Neptuno)",
        coordenadas:  { lat: Number('39.476600'), lng: Number('-0.375270') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_de_la_virgen.jpg",
    },
    // Parada 37b: Plaza de la Virgen (Puerta Gótica de la Catedral de Valencia) (Reto 27) (Párrafos: 477-B, 479, 141, 468)
    {
        id: "Av3-P-37b",
        dibujos: ["catedral-puerta-gotica"],
        tipo: "parada",
        parada: 41, // mapa número 37
        mapa_numero: 37,
        nombre: "Plaza de la Virgen (Puerta Gótica de la Catedral de València)",
        coordenadas:  { lat: Number('39.476600'), lng: Number('-0.375290') },
        imagen: "imagenes/imagenes-aventuras/valencia/puerta_gotica_catedral_2.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/plaza_de_la_virgen.jpg",
    },
    // Tramo 37→1: Plaza de la Virgen → Torres de Serranos (Párrafos: 433, 2-F) (pausa muy larga con música de al menos 2min 30seg)
    {
        id: "Av3-TR-37-1",
        tipo: "tramo",
        tramo: 29, // De mapa número 37 a mapa número 1
        mapa_numero: "37→1",
        nombre: "Plaza de la Virgen → Torres de Serranos",
        inicio: { lat: Number('39.476600'), lng: Number('-0.375290') },
        waypoints:
        [
            { lat: Number('39.476710'), lng: Number('-0.375790') },
            { lat: Number('39.476807'), lng: Number('-0.376386') },
            { lat: Number('39.476881'), lng: Number('-0.376854') },
            { lat: Number('39.477385'), lng: Number('-0.376901') },
            { lat: Number('39.477833'), lng: Number('-0.376674') },
            { lat: Number('39.478270'), lng: Number('-0.376481') },
        ],
        fin: { lat: Number('39.478590'), lng: Number('-0.376330') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_de_la_virgen.jpg",
        imagen2:"imagenes/imagenes-aventuras/valencia/palau_de_la_generalitat.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/calle_serranos.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/00_torres_de_serranos_back.jpg",
        video: "",
    },
        // Parada 1b: FINAL: Torres de Serranos Final (Reto28Puzzle PZ-05) (Párrafos: 475, 503, 507, 526)
                {
                    id: "Av3-P-1b",
                    tipo: "parada",
                    parada: 42, // mapa número 1
                    mapa_numero: 1,
                    nombre: "Torres de Serranos Final",
                    coordenadas: { lat: Number('39.478590'), lng: Number('-0.376330') },
                    imagen: "imagenes/imagenes-aventuras/valencia/00_torres_de_serranos_back.jpg",
                    imagenes_idioma: ["murallas-valencia", "arquitectura-defensiva", "arquitectura-civil", "muralla-construccion-partes"],
                }
      ]
  },
  Aventura4: {
      coordenadas: [
    // poner las coordenadas específicas de los puntos a visitar del mapa.
    {
        tipo: "referencia",
        id: "REF-1",
        mapa_numero: 1,
        dibujo: "torres-serranos",
        nombre: "Torres de Serranos",
        imagen: "imagenes/imagenes-aventuras/valencia/00_torres_de_serranos_back.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-2",
        mapa_numero: 2,
        dibujo: "casa-rocas",
        nombre: "Museo Corpus Christi (Museo de las Rocas)",
        imagen: "imagenes/imagenes-aventuras/valencia/casa_rocas.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-3",
        mapa_numero: 3,
        dibujo: "iglesia-carmen",
        nombre: "Parroquia de la Santísima Cruz (Carmen)",
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_del_carmen.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-4",
        mapa_numero: 4,
        dibujo: "centro-cultural-el-carmen",
        nombre: "Centro Cultural Contemporáneo “El Carmen”",
        imagen: "imagenes/imagenes-aventuras/valencia/centro_cultural_el_carmen.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-5",
        mapa_numero: 5,
        dibujo: "casa-gatos",
        nombre: "Casa de los Gatos",
        imagen: "imagenes/imagenes-aventuras/valencia/casa_de_los_gatos.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-6",
        mapa_numero: 6,
        dibujo: "ivam",
        nombre: "Museo IVAM",
        imagen: "imagenes/imagenes-aventuras/valencia/ivam.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-7",
        mapa_numero: 7,
        dibujo: "puente-artes",
        nombre: "Puente de las Artes",
        imagen: "imagenes/imagenes-aventuras/valencia/puente_de_las_artes.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-8",
        mapa_numero: 8,
        dibujo: "puente-ademuz-glorias-valencianas",
        nombre: "Puente de las Glorias Valencianas",
        imagen: "imagenes/imagenes-aventuras/valencia/puente_glorias_valencianas.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-9",
        mapa_numero: 9,
        dibujo: "estadio-atletismo",
        nombre: "Estadio de Atletismo",
        imagen: "imagenes/imagenes-aventuras/valencia/estadio_atletismo.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-10",
        mapa_numero: 10,
        dibujo: "puente-campanar",
        nombre: "Puente de Campanar",
        imagen: "imagenes/imagenes-aventuras/valencia/puente_campanar.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-11",
        mapa_numero: 11,
        dibujo: "naturia",
        nombre: "Naturia",
        imagen: "imagenes/imagenes-aventuras/valencia/naturia_front.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-12",
        mapa_numero: 12,
        dibujo: "puente-amarillo",
        nombre: "Puente Amarillo (Casa del Agua)",
        imagen: "imagenes/imagenes-aventuras/valencia/puente_amarillo.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-13",
        mapa_numero: 13,
        dibujo: "puente-9-octubre",
        nombre: "Puente 9 de Octubre",
        imagen: "imagenes/imagenes-aventuras/valencia/puente_9_octubre.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-14",
        mapa_numero: 14,
        dibujo: "parque-cabecera",
        nombre: "Parque de Cabecera",
        imagen: "imagenes/imagenes-aventuras/valencia/parque_de_cabecera_el_morro_middle.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-15",
        mapa_numero: 15,
        dibujo: "bioparc-tickets",
        nombre: "Bioparc (tickets)",
        imagen: "imagenes/imagenes-aventuras/valencia/bioparc.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-16",
        mapa_numero: 16,
        dibujo: "moli-del-sol",
        nombre: "Azud Molino del Sol",
        imagen: "imagenes/imagenes-aventuras/valencia/parque_cabecera.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-17",
        mapa_numero: 17,
        dibujo: "museo-historia",
        nombre: "Museo de Historia de València",
        imagen: "imagenes/imagenes-aventuras/valencia/museo_de_historia.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-18",
        mapa_numero: 18,
        dibujo: "pechina",
        nombre: "Petxina en el Turia",
        imagen: "imagenes/imagenes-aventuras/valencia/petxina_en_el_rio.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-19",
        mapa_numero: 19,
        dibujo: "puente-san-jose",
        nombre: "Puente de San José",
        imagen: "imagenes/imagenes-aventuras/valencia/puente_san_jose.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-20",
        mapa_numero: 20,
        dibujo: "puente-serranos",
        nombre: "Puente de Serranos",
        imagen: "imagenes/imagenes-aventuras/valencia/puente_serranos.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-21",
        mapa_numero: 21,
        dibujo: "pont-fusta-madera",
        nombre: "Puente de Madera",
        imagen: "imagenes/imagenes-aventuras/valencia/pont_fusta.jpg",

    },
    {
        tipo: "referencia",
        id: "REF-22",
        mapa_numero: 22,
        dibujo: "puente-trinidad",
        nombre: "Puente de la Trinidad",
        imagen: "imagenes/imagenes-aventuras/valencia/museo_bellas_artes.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-23",
        mapa_numero: 23,
        dibujo: "museo-bellas-artes",
        nombre: "Museo de Bellas Artes",
        imagen: "imagenes/imagenes-aventuras/valencia/museo_bellas_artes.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-24",
        mapa_numero: 24,
        dibujo: "ruinas-turia",
        nombre: "Ruinas en el Jardín del Turia",
        imagen: "imagenes/imagenes-aventuras/valencia/ruinas_turia.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-25",
        mapa_numero: 25,
        coordenadas: { lat: Number('39.477473'), lng: Number('-0.368361') },
        // Sin dibujo, a propósito (decisión del usuario): en el mapa completo, de lejos se ven los Jardines del Real en su
        // plano de pájaro, y de cerca, sus partes, con su numeración propia (los v…); el dibujo del jardín entero no sale.
        dibujo: null,
        nombre: "Jardines del Real (Viveros)",
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_entrada.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-26",
        mapa_numero: 26,
        dibujo: "puente-real-viveros",
        nombre: "Puente del Real",
        imagen: "imagenes/imagenes-aventuras/valencia/puente_real_up.jpg",
    },

    // INICIO Numeración individual de los Jardines del Real (viveros)//
    {
        tipo: "referencia",
        id: "REF-v1",
        mapa_numero: "v1",
        dibujo: "viveros-paseo-palmeras",
        nombre: "Paseo de las Palmeras",
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_paseo_palmeras.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-v2",
        mapa_numero: "v2",
        dibujo: "viveros-riunas-y-elio",
        nombre: "Ruinas del Palacio del Real",
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_restos_palacio.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-v3",
        mapa_numero: "v3",
        coordenadas: { lat: Number('39.478210'), lng: Number('-0.367410') },
        dibujo: null,
        nombre: "Montículo de Elío",
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_monte_elio.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-v4",
        mapa_numero: "v4",
        dibujo: "viveros-casa-jardinero-mayor",
        nombre: "Casa del Jardinero Mayor",
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_casa_jardinero.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-v5",
        mapa_numero: "v5",
        dibujo: "viveros-circuito-vial",
        nombre: "Circuito Vial Urbano",
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_circuito_vial.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-v6",
        mapa_numero: "v6",
        dibujo: "viveros-paseo-jardineros",
        nombre: "Calle de los Jardineros Mayores",
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_paseo_poetas_2.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-v7",
        mapa_numero: "v7",
        dibujo: "viveros-alqueria-canet",
        nombre: "Antigua Alquería de Canet",
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_alqueria_canet.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-v8",
        mapa_numero: "v8",
        dibujo: "museo-ciencias-naturales",
        nombre: "Museo de Ciencias Naturales",
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_museo_ciencias_naturales.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-v9",
        mapa_numero: "v9",
        dibujo: "viveros-farola-monumental-jardines-versalles",
        nombre: "Pequeños Jardines de Versalles",
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_jardines_versalles.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-v10",
        mapa_numero: "v10",
        dibujo: "viveros-rosaleda",
        nombre: "Rosaleda",
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_rosaleda.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-v11",
        mapa_numero: "v11",
        dibujo: "viveros-patos",
        nombre: "Estanque de los Patos",
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_patos.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-v12",
        mapa_numero: "v12",
        dibujo: "porton-san-julian",
        nombre: "Portón del Convento de San Julián",
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_san_julian.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-v13a",
        mapa_numero: "v13",
        coordenadas: { lat: Number('39.482985'), lng: Number('-0.366368') },
        dibujo: null,
        nombre: "",
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_libre_4.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-v13b",
        mapa_numero: "v13",
        coordenadas: { lat: Number('39.481577'), lng: Number('-0.366261') },
        dibujo: null,
        nombre: "",
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_libre_6.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-v13c",
        mapa_numero: "v13",
        coordenadas: { lat: Number('39.478844'), lng: Number('-0.370196') },
        dibujo: null,
        nombre: "",
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_libre_7.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-v13d",
        mapa_numero: "v13",
        coordenadas: { lat: Number('39.478119'), lng: Number('-0.368530') },
        dibujo: null,
        nombre: "",
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_paseo_poetas.jpg"
    },
    // FIN Numeración individual de los Jardines del Real (viveros)//

    // Coordenadas completas Aventura 4
        // Parada 1a: Torres de Serranos (start) (Reto 3) (Párrafos: 223, 226, 228)
    {
        id: "Av4-P-1a",
        tipo: "inicio",
        parada: 3, // mapa número 1
        mapa_numero: 1,
        nombre: "Torres de Serranos (start)",
        coordenadas: { lat: Number('39.478760'), lng: Number('-0.376260') },
        imagen: "imagenes/imagenes-aventuras/valencia/00_torres_de_serranos_back.jpg",
        imagenes_idioma: ["murallas-valencia", "arquitectura-defensiva", "arquitectura-civil", "muralla-construccion-partes"],
    },
    // Tramo 1→2: Torres de Serranos → Museo de Corpus Christi (Casa de las Rocas) (Párrafos: 229, 525-B, 527, 528, 529)
    {
        id: "Av4-TR-1-2",
        tipo: "tramo",
        tramo: 1, // De mapa número 1 a mapa número 2
        mapa_numero: "1→2",
        nombre: "Torres de Serranos → Museo de Corpus Christi (Casa de las Rocas)",
        inicio: { lat: Number('39.478760'), lng: Number('-0.376260') },
         waypoints: [
            { lat: Number('39.478900'), lng: Number('-0.376190') },
            { lat: Number('39.478750'), lng: Number('-0.376260') },
            { lat: Number('39.478850'), lng: Number('-0.376570') },
            { lat: Number('39.478920'), lng: Number('-0.376770') },
         ],
        fin: { lat: Number('39.478960'), lng: Number('-0.376920') },
        imagen: "imagenes/imagenes-aventuras/valencia/00_torres_de_serranos_back.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/casa_rocas.jpg",
        video: "",
    },
    // Parada 2: Museo de Corpus Christi (Casa de las Rocas) (Reto4Puzzle PZ-18) (Párrafos: 5-B, 530, 531, 532, 396)
    {
        id: "Av4-P-2",
        tipo: "parada",
        parada: 4, // mapa número 2
        mapa_numero: 2,
        nombre: "Museo de Corpus Christi (Casa de las Rocas)",
        coordenadas: { lat: Number('39.478960'), lng: Number('-0.376920') },
        imagen: "imagenes/imagenes-aventuras/valencia/casa_rocas.jpg",
    },
    // Tramo 2→3: Museo de Corpus Christi (Casa de las Rocas) → Parroquia de la Santísima Cruz (Iglesia del Carmen) (Párrafos: 533, 6-B)
    {
        id: "Av4-TR-2-3",
        tipo: "tramo",
        tramo: 2, // De mapa número 2 a mapa número 3
        mapa_numero: "2→3",
        nombre: "Museo de Corpus Christi (Casa de las Rocas) → Parroquia de la Santísima Cruz (Iglesia del Carmen)",
        inicio: { lat: Number('39.478960'), lng: Number('-0.376920') },
         waypoints: [
            { lat: Number('39.479010'), lng: Number('-0.377120') },
            { lat: Number('39.479020'), lng: Number('-0.377420') },
            { lat: Number('39.478990'), lng: Number('-0.377800') },
            { lat: Number('39.479040'), lng: Number('-0.378190') },
            { lat: Number('39.479130'), lng: Number('-0.378380') },
         ],
        fin: {lat: Number('39.479210'), lng: Number('-0.378590') },
        imagen: "imagenes/imagenes-aventuras/valencia/casa_rocas.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/iglesia_del_carmen.jpg",
        video: "",
    },
    // Parada 3a: Parroquia de la Santísima Cruz (Iglesia del Carmen) (Reto 5) (Párrafos: 534, 535, 536, 537, 538)
    {
        id: "Av4-P-3a",
        tipo: "parada",
        parada: 5, // mapa número 3
        mapa_numero: 3,
        nombre: "Parroquia de la Santísima Cruz (Iglesia del Carmen)",
        coordenadas: { lat: Number('39.479210'), lng: Number('-0.378590') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_del_carmen.jpg",
        imagenes_idioma: ["arquitectura-iglesia", "arquitectura-iglesias"],
    },
    // Parada 3b: Parroquia de la Santísima Cruz (Iglesia del Carmen) 2 (Reto 6) (Párrafos: 539, 541, 540)
    {
        id: "Av4-P-3b",
        tipo: "parada",
        parada: 6, // mapa número 3
        mapa_numero: 3,
        nombre: "Parroquia de la Santísima Cruz (Iglesia del Carmen)",
        coordenadas: { lat: Number('39.479210'), lng: Number('-0.378600') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_del_carmen.jpg",
    },
    // Tramo 3→4: Parroquia de la Santísima Cruz (Iglesia del Carmen) → Centro Cultural Contemporáneo "El Carmen" (Párrafos: 542, 7)
    {
        id: "Av4-TR-3-4",
        tipo: "tramo",
        tramo: 3, // De mapa número 3 a mapa número 4
        mapa_numero: "3→4",
        nombre: "Parroquia de la Santísima Cruz (Iglesia del Carmen) → Centro Cultural Contemporáneo: El Carmen",
        inicio: { lat: Number('39.479210'), lng: Number('-0.378600') },
         waypoints: [
            { lat: Number('39.479270'), lng: Number('-0.378760') },
         ],
        fin: {lat: Number('39.479340'), lng: Number('-0.378850') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_del_carmen.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/centro_cultural_el_carmen.jpg",
        video: "",
    },
    // Parada 4a: Centro Cultural Contemporáneo "El Carmen" (Reto 7) (Párrafos: 543, 544-B, 545, 546)
    {
        id: "Av4-P-4a",
        tipo: "parada",
        parada: 7, // mapa número 4
        mapa_numero: 4,
        nombre: "Centro Cultural Contemporáneo: El Carmen",
        coordenadas: { lat: Number('39.479340'), lng: Number('-0.378850') },
        imagen: "imagenes/imagenes-aventuras/valencia/centro_cultural_el_carmen.jpg",
    },
    // Parada 4b: Centro Cultural Contemporáneo "El Carmen" 2 (Reto 8) (Párrafos: 547, 548, 549, 550)
    {
        id: "Av4-P-4b",
        tipo: "parada",
        parada: 8, // mapa número 4
        mapa_numero: 4,
        nombre: "Centro Cultural Contemporáneo: El Carmen",
        coordenadas: { lat: Number('39.479360'), lng: Number('-0.378880') },
        imagen: "imagenes/imagenes-aventuras/valencia/centro_cultural_el_carmen.jpg",
    },
    // Tramo 4→5: Centro Cultural Contemporáneo: El Carmen → Casa de los Gatos (Párrafos: 551, 8-B, 552)
    {
        id: "Av4-TR-4-5",
        tipo: "tramo",
        tramo: 4, // De mapa número 4 a mapa número 5
        mapa_numero: "4→5",
        nombre: "Centro Cultural Contemporáneo: El Carmen → Casa de los Gatos",
        inicio: { lat: Number('39.479360'), lng: Number('-0.378880') },
         waypoints: [
            { lat: Number('39.479360'), lng: Number('-0.378880') },
            { lat: Number('39.479630'), lng: Number('-0.379290') }
         ],
        fin: {lat: Number('39.479740'), lng: Number('-0.379500') },
        imagen: "imagenes/imagenes-aventuras/valencia/centro_cultural_el_carmen.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/casa_de_los_gatos.jpg",
        video: "",
    },
    // Parada 5a: Casa de los Gatos (Reto 9) (Párrafos: 553, 554)
    {
        id: "Av4-P-5a",
        tipo: "parada",
        parada: 9, // mapa número 5
        mapa_numero: 5,
        nombre: "Casa de los Gatos",
        coordenadas: { lat: Number('39.479740'), lng: Number('-0.379500') },
        imagen: "imagenes/imagenes-aventuras/valencia/casa_de_los_gatos.jpg",
    },
    // Parada 5b: Casa de los Gatos 2 (Párrafos: 555, 556)
    {
        id: "Av4-P-5b",
        tipo: "parada",
        parada: 10, // mapa número 5
        mapa_numero: 5,
        nombre: "Casa de los Gatos",
        coordenadas: { lat: Number('39.479750'), lng: Number('-0.379510') },
        imagen: "imagenes/imagenes-aventuras/valencia/casa_de_los_gatos.jpg",
    },
    // Parada 5c: Casa de los Gatos 3 (Reto 10) (Párrafos: 557, 558)
    {
        id: "Av4-P-5c",
        tipo: "parada",
        parada: 11, // mapa número 5
        mapa_numero: 5,
        nombre: "Casa de los Gatos",
        coordenadas: { lat: Number('39.479750'), lng: Number('-0.379500') },
        imagen: "imagenes/imagenes-aventuras/valencia/casa_de_los_gatos.jpg",
    },
    // Parada 5d: Casa de los Gatos 4 (Reto 11) (Párrafos: 559)
    {
        id: "Av4-P-5d",
        tipo: "parada",
        parada: 12, // mapa número 5
        mapa_numero: 5,
        nombre: "Casa de los Gatos",
        coordenadas: { lat: Number('39.479740'), lng: Number('-0.379510') },
        imagen: "imagenes/imagenes-aventuras/valencia/casa_de_los_gatos.jpg",
    },
    // Tramo 5→6: Casa de los Gatos → Instituto Valenciano de Arte Moderno (IVAM) (Párrafos: 561, 10-C)
    {
        id: "Av4-TR-5-6",
        tipo: "tramo",
        tramo: 5, // De mapa número 5 a mapa número 6
        mapa_numero: "5→6",
        nombre: "Casa de los Gatos → Instituto Valenciano de Arte Moderno (IVAM)",
        inicio: { lat: Number('39.479740'), lng: Number('-0.379510') },
         waypoints: [
            { lat: Number('39.479780'), lng: Number('-0.379860')},
            { lat: Number('39.479670'), lng: Number('-0.379840') },
            { lat: Number('39.479590'), lng: Number('-0.379860') },
            { lat: Number('39.479760'), lng: Number('-0.380620') },
            { lat: Number('39.480010'), lng: Number('-0.381750') },
            { lat: Number('39.480140'), lng: Number('-0.382410') },
            { lat: Number('39.480250'), lng: Number('-0.382920') },
            { lat: Number('39.479880'), lng: Number('-0.383070') },
         ],
        fin: { lat: Number('39.479580'), lng: Number('-0.383190') },
        imagen: "imagenes/imagenes-aventuras/valencia/casa_de_los_gatos.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/ivam.jpg",
        video: "",
    },
    // Parada 6a: Instituto Valenciano de Arte Moderno (IVAM): Trazado de las Murallas (Párrafos: 562, 562-B)
    {
        id: "Av4-P-6a",
        tipo: "parada",
        parada: 13, // mapa número 6
        mapa_numero: 6,
        nombre: "Instituto Valenciano de Arte Moderno (IVAM)",
        coordenadas: { lat: Number('39.479580'), lng: Number('-0.383190') },
        imagen: "imagenes/imagenes-aventuras/valencia/ivam.jpg",
        imagen2:"imagenes/imagenes-aventuras/valencia/torres_de_quart.jpg",
    },
    // Parada 6b: Instituto Valenciano de Arte Moderno (IVAM): Museo (Párrafos: 563-C)
    {
        id: "Av4-P-6b",
        tipo: "parada",
        parada: 14, // mapa número 6
        mapa_numero: 6,
        nombre: "Instituto Valenciano de Arte Moderno (IVAM)",
        coordenadas: { lat: Number('39.479600'), lng: Number('-0.383180') },
        imagen: "imagenes/imagenes-aventuras/valencia/ivam.jpg",
    },
    // Tramo 6→9: Instituto Valenciano de Arte Moderno (IVAM) → Estadio de Atletismo (Párrafos: 11-E, 232)
    {
        id: "Av4-TR-6-9",
        tipo: "tramo",
        tramo: 6, // De mapa número 6 a mapa número 9, pasando por mapa número 7, mapa número 8
        mapa_numero: "6→7→8→9",
        nombre: "Instituto Valenciano de Arte Moderno (IVAM) → Estadio de Atletismo",
        inicio: { lat: Number('39.479600'), lng: Number('-0.383180') },
         waypoints: [
            { lat: Number('39.479950'), lng: Number('-0.383040') },
            { lat: Number('39.480120'), lng: Number('-0.382990') },
            { lat: Number('39.480150'), lng: Number('-0.383120') },
            { lat: Number('39.480330'), lng: Number('-0.383070') },
            { lat: Number('39.480370'), lng: Number('-0.383180') },
            { lat: Number('39.480420'), lng: Number('-0.383230') },
            { lat: Number('39.480810'), lng: Number('-0.383510') },
            { lat: Number('39.481320'), lng: Number('-0.383880') },
            { lat: Number('39.481590'), lng: Number('-0.384090') },
            { lat: Number('39.481490'), lng: Number('-0.384250') },
            { lat: Number('39.481430'), lng: Number('-0.384410') },
            { lat: Number('39.481380'), lng: Number('-0.384410') },
            { lat: Number('39.481230'), lng: Number('-0.384730') },
            { lat: Number('39.481230'), lng: Number('-0.384730') },
            { lat: Number('39.481040'), lng: Number('-0.384970') },
            { lat: Number('39.480660'), lng: Number('-0.385790') },
            { lat: Number('39.480130'), lng: Number('-0.386850') },
            { lat: Number('39.479550'), lng: Number('-0.388160') },
            { lat: Number('39.479100'), lng: Number('-0.389500') },
            { lat: Number('39.478580'), lng: Number('-0.390640') },
            { lat: Number('39.478310'), lng: Number('-0.391650') },
            { lat: Number('39.478220'), lng: Number('-0.392330') },
            { lat: Number('39.477660'), lng: Number('-0.393550') },
            { lat: Number('39.477170'), lng: Number('-0.394650') },
            { lat: Number('39.476920'), lng: Number('-0.394470') },
        ],
        fin: {lat: Number('39.476680'), lng: Number('-0.394290')},
        imagen: "imagenes/imagenes-aventuras/valencia/ivam.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_de_las_artes.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/puente_artes_subida.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/puente_glorias_valencianas.jpg",
        imagen5: "imagenes/imagenes-aventuras/valencia/estadio_atletismo.jpg",
        video: "",
    },
    // Parada 9: Estadio de Atletismo (Reto12puzzle PZ-10) (Párrafos: 603)
    {
        id: "Av4-P-9",
        tipo: "parada",
        parada: 15, // mapa número 9
        mapa_numero: 9,
        nombre: "Estadio de Atletismo",
        coordenadas: { lat: Number('39.476680'), lng: Number('-0.394290') },
        imagen: "imagenes/imagenes-aventuras/valencia/estadio_atletismo.jpg",
    },
    // Tramo 9→11: Estadio de Atletismo → Naturia (Plataforma elevada) (Párrafos: 604-B)
    {
        id: "Av4-TR-9-11",
        tipo: "tramo",
        tramo: 7, // De mapa número 9 a mapa número 11, pasando por mapa número 10
        mapa_numero: "9→10→11",
        nombre: "Estadio de Atletismo → Naturia",
        inicio: { lat: Number('39.476680'), lng: Number('-0.394290') },
         waypoints: [
            { lat: Number('39.476920'), lng: Number('-0.394470') },
            { lat: Number('39.477170'), lng: Number('-0.394650') },
            { lat: Number('39.476870'), lng: Number('-0.395290') },
            { lat: Number('39.476520'), lng: Number('-0.396070') },
            { lat: Number('39.476170'), lng: Number('-0.396850') },
            { lat: Number('39.475960'), lng: Number('-0.397480') },
            { lat: Number('39.475850'), lng: Number('-0.397430') },
         ],
        fin: { lat: Number('39.475770'), lng: Number('-0.397480') },
        imagen: "imagenes/imagenes-aventuras/valencia/estadio_atletismo.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_campanar.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/naturia_plataforma.jpg",
        video: "",
    },
    // Parada 11a: Naturia (Plataforma elevada) (Reto 13) (Párrafos: 606, 231, 608, 609, 602, 610)
    {
        id: "Av4-P-11a",
        tipo: "parada",
        parada: 16, // mapa número 11
        mapa_numero: 11,
        nombre: "Naturia",
        coordenadas: { lat: Number('39.475770'), lng: Number('-0.397480') },
        imagen: "imagenes/imagenes-aventuras/valencia/naturia_plataforma.jpg",
        imagen2: "",
    },
    // Tramo 11→11: Naturia (Plataforma elevada) → Naturia (Museo) (Párrafos: 711, 15-D)
    {
        id: "Av4-TR-11-11",
        tipo: "tramo",
        tramo: 8, // De mapa número 11 a mapa número 11
        mapa_numero: "11→11",
        nombre: "Naturia (Plataforma elevada) → Naturia (Museo)",
        inicio: { lat: Number('39.475770'), lng: Number('-0.397480') },
         waypoints: [
            { lat: Number('39.475850'), lng: Number('-0.397430') },
            { lat: Number('39.475960'), lng: Number('-0.397460') },
            { lat: Number('39.475890'), lng: Number('-0.397830') },
            { lat: Number('39.475800'), lng: Number('-0.398270') },
            { lat: Number('39.475750'), lng: Number('-0.398540') },
            { lat: Number('39.475470'), lng: Number('-0.398450') },
            { lat: Number('39.475190'), lng: Number('-0.398360') },

         ],
        fin: {lat: Number('39.475230'), lng: Number('-0.398120') },
        imagen: "imagenes/imagenes-aventuras/valencia/naturia_plataforma.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/naturia_front.jpg",
        video: "",
    },

    // Parada 11b: Naturia (Museo) (Párrafos: 713, 54)
    {
        id: "Av4-P-11b",
        tipo: "parada",
        parada: 17, // mapa número 11
        mapa_numero: 11,
        nombre: "Naturia",
        coordenadas: { lat: Number('39.475230'), lng: Number('-0.398120') },
        imagen: "imagenes/imagenes-aventuras/valencia/naturia_front.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/naturia_2.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/naturia_3.jpg",
    },
    // Tramo 11→12: Naturia → Puente Amarillo (Párrafos: 611, 20)
    {
        id: "Av4-TR-11-12",
        tipo: "tramo",
        tramo: 9, // De mapa número 11 a mapa número 12
        mapa_numero: "11→12",
        nombre: "Naturia → Puente Amarillo",
        inicio: { lat: Number('39.475230'), lng: Number('-0.398120') },
         waypoints: [
            { lat: Number('39.475180'), lng: Number('-0.398370') },
            { lat: Number('39.475470'), lng: Number('-0.398450') },
            { lat: Number('39.475750'), lng: Number('-0.398540') },
            { lat: Number('39.475660'), lng: Number('-0.398980') },
            { lat: Number('39.475520'), lng: Number('-0.399720') },
            { lat: Number('39.475120'), lng: Number('-0.401840') },
         ],
        fin: {lat: Number('39.474940'), lng: Number('-0.402800') },
        imagen: "imagenes/imagenes-aventuras/valencia/naturia_front.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_amarillo.jpg",
        video: "",
    },
    // Parada 12: Puente Amarillo (Párrafos: 128, 612, 613, 614, 615)
    {
        id: "Av4-P-12",
        tipo: "parada",
        parada: 18, // mapa número 12
        mapa_numero: 12,
        nombre: "Puente Amarillo",
        coordenadas: { lat: Number('39.474940'), lng: Number('-0.402800') },
        imagen: "imagenes/imagenes-aventuras/valencia/puente_amarillo.jpg",
    },
    // Tramo 12→13: Puente Amarillo → Puente 9 de Octubre  (Párrafos: 3)
    {
        id: "Av4-TR-12-13",
        tipo: "tramo",
        tramo: 10, // De mapa número 12 a mapa número 13
        mapa_numero: "12→13",
        nombre: "Puente Amarillo → Puente 9 de Octubre",
        inicio: { lat: Number('39.474940'), lng: Number('-0.402800') },
         waypoints: [
            { lat: Number('39.474960'), lng: Number('-0.402900') },
            { lat: Number('39.474841'), lng: Number('-0.403309') },
            { lat: Number('39.474676'), lng: Number('-0.403726') },
            { lat: Number('39.474700'), lng: Number('-0.403942') },
            { lat: Number('39.474509'), lng: Number('-0.404457') },
            { lat: Number('39.474516'), lng: Number('-0.404712') },
            { lat: Number('39.474338'), lng: Number('-0.405193') },
         ],
        fin: {lat: Number('39.474386'), lng: Number('-0.405568') },
        imagen: "imagenes/imagenes-aventuras/valencia/puente_amarillo.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_9_octubre_close.jpg",
        video: "",
    },
    // Parada 13: Puente 9 de Octubre (Párrafos: 616, 616-B, 617)
    {
        id: "Av4-P-13",
        tipo: "parada",
        parada: 19, // mapa número 13
        mapa_numero: 13,
        nombre: "Puente 9 de Octubre",
        coordenadas: { lat: Number('39.474386'), lng: Number('-0.405568')  },
        imagen: "imagenes/imagenes-aventuras/valencia/puente_9_octubre_close.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_9_octubre_far.jpg",
    },
    // Tramo 13→14: Puente 9 de Octubre → Parque de Cabecera (El Morro) (Párrafos: 618, 21, 619)
    {
        id: "Av4-TR-13-14",
        tipo: "tramo",
        tramo: 11, // De mapa número 13 a mapa número 14
        mapa_numero: "13→14",
        nombre: "Puente 9 de Octubre → Parque de Cabecera (El Morro)",
        inicio: { lat: Number('39.474386'), lng: Number('-0.405568') },
         waypoints: [
            { lat: Number('39.474295'), lng: Number('-0.406398') },
            { lat: Number('39.474159'), lng: Number('-0.406864') },
            { lat: Number('39.474665'), lng: Number('-0.407867') },
            { lat: Number('39.475110'), lng: Number('-0.408124') },
            { lat: Number('39.475501'), lng: Number('-0.408085') },
            { lat: Number('39.475722'), lng: Number('-0.407743') },
            { lat: Number('39.475826'), lng: Number('-0.407644') },
            { lat: Number('39.475710'), lng: Number('-0.407134') },
            { lat: Number('39.475575'), lng: Number('-0.406996') },
            { lat: Number('39.475384'), lng: Number('-0.407068') },
            { lat: Number('39.475347'), lng: Number('-0.407255') },
            { lat: Number('39.475539'), lng: Number('-0.407697') },
            { lat: Number('39.475424'), lng: Number('-0.407915') },
            { lat: Number('39.475045'), lng: Number('-0.407811') },
            { lat: Number('39.474850'), lng: Number('-0.407565') },
            { lat: Number('39.474887'), lng: Number('-0.407365') },
            { lat: Number('39.475010'), lng: Number('-0.407285') },
            { lat: Number('39.475157'), lng: Number('-0.407328') },
            { lat: Number('39.475329'), lng: Number('-0.407478') },
            { lat: Number('39.475362'), lng: Number('-0.407649') },
            { lat: Number('39.475283'), lng: Number('-0.407675') },
                { lat: Number('39.475214'), lng: Number('-0.407603') },
         ],
        fin: {lat: Number('39.475316'), lng: Number('-0.407615')},
        imagen: "imagenes/imagenes-aventuras/valencia/puente_9_octubre_far.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/parque_de_cabecera_el_morro_middle.jpg",
        video: "",
    },
    // Parada 14a: Parque de Cabecera (El Morro) (Reto14puzzle PZ-11 ) (Párrafos: 620-B, 621, 622)
    {
        id: "Av4-P-14a",
        tipo: "parada",
        parada: 20, // mapa número 14
        mapa_numero: 14,
        nombre: "Parque de Cabecera (El Morro)",
        coordenadas: { lat: Number('39.475316'), lng: Number('-0.407615') },
        imagen: "imagenes/imagenes-aventuras/valencia/parque_de_cabecera_el_morro_down.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/parque_de_cabecera_el_morro_middle.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/parque_de_cabecera_el_morro_top.jpg",
    },
    // Parada 14b: Parque de Cabecera (El Morro) (Párrafos: 623, 624, 625)
    {
        id: "Av4-P-14b",
        tipo: "parada",
        parada: 21, // mapa número 14
        mapa_numero: 14,
        nombre: "Parque de Cabecera (El Morro)",
        coordenadas: { lat: Number('39.475329'), lng: Number('-0.407602') },
        imagen: "imagenes/imagenes-aventuras/valencia/parque_de_cabecera_el_morro_middle.jpg",
    },
    // Tramo 14→15: Parque de Cabecera (El Morro) → Bioparc (Párrafos: 22-E)
    {
        id: "Av4-TR-14-15",
        tipo: "tramo",
        tramo: 12, // De mapa número 14 a mapa número 15
        mapa_numero: "14→15",
        nombre: "Parque de Cabecera (El Morro) → Bioparc",
        inicio: { lat: Number('39.475329'), lng: Number('-0.407602')  },
         waypoints: [
            { lat: Number('39.475198'), lng: Number('-0.407590') },
            { lat: Number('39.475270'), lng: Number('-0.407674') },
            { lat: Number('39.475353'), lng: Number('-0.407667') },
            { lat: Number('39.475370'), lng: Number('-0.407579') },
            { lat: Number('39.475263'), lng: Number('-0.407406') },
            { lat: Number('39.475101'), lng: Number('-0.407295') },
            { lat: Number('39.474920'), lng: Number('-0.407307') },
            { lat: Number('39.474838'), lng: Number('-0.407422') },
            { lat: Number('39.474853'), lng: Number('-0.407608') },
            { lat: Number('39.474766'), lng: Number('-0.407352') },
            { lat: Number('39.474811'), lng: Number('-0.407048') },
            { lat: Number('39.474955'), lng: Number('-0.406749') },
            { lat: Number('39.475186'), lng: Number('-0.406555') },
            { lat: Number('39.475464'), lng: Number('-0.406479') },
            { lat: Number('39.475490'), lng: Number('-0.406421') },
            { lat: Number('39.475923'), lng: Number('-0.406513') },
            { lat: Number('39.476257'), lng: Number('-0.406581') },
            { lat: Number('39.476591'), lng: Number('-0.406646') },
            { lat: Number('39.477045'), lng: Number('-0.406731') },
            { lat: Number('39.477563'), lng: Number('-0.406862') },
         ],
        fin: {lat: Number('39.478020'), lng: Number('-0.406962') },
        imagen: "imagenes/imagenes-aventuras/valencia/parque_de_cabecera_el_morro_middle.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/bioparc.jpg",
        video: "",
    },
    // Parada 15: Bioparc (Reto15puzzle PZ-12) (Párrafos: 627, 628)
    {
        id: "Av4-P-15",
        tipo: "parada",
        parada: 22, // mapa número 15
        mapa_numero: 15,
        nombre: "Bioparc",
        coordenadas: { lat: Number('39.478020'), lng: Number('-0.406962') },
        imagen: "imagenes/imagenes-aventuras/valencia/bioparc.jpg",
    },
    // Tramo 15→16: Bioparc → Molino del Sol (Párrafos: 708, 23-C)
    {
        id: "Av4-TR-15-16",
        tipo: "tramo",
        tramo: 13, // De mapa número 15 a mapa número 16
        mapa_numero: "15→16",
        nombre: "Bioparc → Molino del Sol",
        inicio: { lat: Number('39.478020'), lng: Number('-0.406962') },
         waypoints: [
            { lat: Number('39.477242'), lng: Number('-0.406792') },
            { lat: Number('39.476581'), lng: Number('-0.406645') },
            { lat: Number('39.476385'), lng: Number('-0.406615') },
            { lat: Number('39.476112'), lng: Number('-0.406554') },
            { lat: Number('39.476067'), lng: Number('-0.407099') },
            { lat: Number('39.475973'), lng: Number('-0.407644') },
            { lat: Number('39.476714'), lng: Number('-0.408012') },
            { lat: Number('39.477405'), lng: Number('-0.408416') },
            { lat: Number('39.478151'), lng: Number('-0.408627') },
            { lat: Number('39.478589'), lng: Number('-0.408844') },
            { lat: Number('39.478963'), lng: Number('-0.409175') },
            { lat: Number('39.479150'), lng: Number('-0.409226') },
            { lat: Number('39.479874'), lng: Number('-0.409130') },
            { lat: Number('39.480465'), lng: Number('-0.409224') },
            { lat: Number('39.481059'), lng: Number('-0.409784') },
            { lat: Number('39.481439'), lng: Number('-0.410131') },
         ],
        fin: {lat: Number('39.481476'), lng: Number('-0.410299') },
        imagen: "imagenes/imagenes-aventuras/valencia/bioparc.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/parque_cabecera.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/parque_de_cabecera_end_side.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/parque_de_cabecera_end_park.jpg",
        video: "",
    },
    // Parada 16: Molino del Sol (Párrafos: 709)
    {
        id: "Av4-P-16",
        tipo: "parada",
        parada: 23, // mapa número 16
        mapa_numero: 16,
        nombre: "Molino del Sol",
        coordenadas: { lat: Number('39.481476'), lng: Number('-0.410299') },
        imagen: "imagenes/imagenes-aventuras/valencia/parque_de_cabecera_end_park.jpg",
    },
    // Tramo 16→17: Molino de Sol → Museo de Historia (Párrafos: 710, 24-D)
    {
        id: "Av4-TR-16-17",
        tipo: "tramo",
        tramo: 14, // De mapa número 16 a mapa número 17
        mapa_numero: "16→17",
        nombre: "Molino de Sol → Museo de Historia",
        inicio: { lat: Number('39.481476'), lng: Number('-0.410299') },
         waypoints: [
            { lat: Number('39.481189'), lng: Number('-0.410518') },
            { lat: Number('39.480787'), lng: Number('-0.410196') },
            { lat: Number('39.480254'), lng: Number('-0.409787') },
            { lat: Number('39.479866'), lng: Number('-0.409631') },
            { lat: Number('39.479382'), lng: Number('-0.409689') },
            { lat: Number('39.479148'), lng: Number('-0.409734') },
            { lat: Number('39.478857'), lng: Number('-0.409728') },
            { lat: Number('39.478233'), lng: Number('-0.409565') },
            { lat: Number('39.477862'), lng: Number('-0.409327') },
            { lat: Number('39.477527'), lng: Number('-0.409289') },
            { lat: Number('39.477181'), lng: Number('-0.409605') },
            { lat: Number('39.476759'), lng: Number('-0.409442') },
            { lat: Number('39.476289'), lng: Number('-0.409259') },
            { lat: Number('39.476073'), lng: Number('-0.409310') },
            { lat: Number('39.475800'), lng: Number('-0.409505') },
            { lat: Number('39.475573'), lng: Number('-0.409676') },
            { lat: Number('39.475409'), lng: Number('-0.409775') },
            { lat: Number('39.474960'), lng: Number('-0.409842') },
            { lat: Number('39.474716'), lng: Number('-0.409607') },
            { lat: Number('39.474463'), lng: Number('-0.409194') },
            { lat: Number('39.474161'), lng: Number('-0.408666') },
            { lat: Number('39.474014'), lng: Number('-0.407791') },
            { lat: Number('39.473807'), lng: Number('-0.407420') },
            { lat: Number('39.473492'), lng: Number('-0.406986') },
            { lat: Number('39.473357'), lng: Number('-0.407035') },
            { lat: Number('39.473227'), lng: Number('-0.407334') },
            { lat: Number('39.473090'), lng: Number('-0.407515') },
            { lat: Number('39.472887'), lng: Number('-0.407471') },
            { lat: Number('39.472836'), lng: Number('-0.407840') },
            { lat: Number('39.472845'), lng: Number('-0.407965') },
            { lat: Number('39.472932'), lng: Number('-0.408327') },
                    ],
        fin: {lat: Number('39.472788'), lng: Number('-0.408349') },
        imagen: "imagenes/imagenes-aventuras/valencia/parque_de_cabecera_end_park.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/cabecera_izquierda.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/parque_de_cabecera_lake_side.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/museo_de_historia.jpg",
        video: "",
    },
    // Parada 17: Museo de Historia (Párrafos: 630, 631, 632)
    {
        id: "Av4-P-17",
        tipo: "parada",
        parada: 24, // mapa número 17
        mapa_numero: 17,
        nombre: "Museo de Historia",
        coordenadas: { lat: Number('39.472788'), lng: Number('-0.408349') },
        imagen: "imagenes/imagenes-aventuras/valencia/museo_de_historia.jpg",
    },
    // Tramo 17→18: Museo de Historia → Pechina en el Turia (Párrafos: 633, 28-B, 415, 27-B)
    {
        id: "Av4-TR-17-18",
        tipo: "tramo",
        tramo: 15, // De mapa número 17 a mapa número 18
        mapa_numero: "17→18",
        nombre: "Museo de Historia → Pechina en el Turia",
        inicio: { lat: Number('39.472788'), lng: Number('-0.408349') },
         waypoints: [
            { lat: Number('39.472768'), lng: Number('-0.407962') },
            { lat: Number('39.472858'), lng: Number('-0.407629') },
            { lat: Number('39.472891'), lng: Number('-0.407468') },
            { lat: Number('39.473026'), lng: Number('-0.407492') },
            { lat: Number('39.473048'), lng: Number('-0.407202') },
            { lat: Number('39.473086'), lng: Number('-0.406919') },
            { lat: Number('39.473212'), lng: Number('-0.406418') },
            { lat: Number('39.473307'), lng: Number('-0.405727') },
            { lat: Number('39.473483'), lng: Number('-0.405065') },
            { lat: Number('39.473483'), lng: Number('-0.405065') },
            { lat: Number('39.473526'), lng: Number('-0.404125') },
            { lat: Number('39.473691'), lng: Number('-0.403656') },
            { lat: Number('39.473642'), lng: Number('-0.403215') },
            { lat: Number('39.473768'), lng: Number('-0.402547') },
            { lat: Number('39.473917'), lng: Number('-0.401835') },
            { lat: Number('39.474056'), lng: Number('-0.401120') },
            { lat: Number('39.474223'), lng: Number('-0.400289') },
            { lat: Number('39.474321'), lng: Number('-0.399684') },
            { lat: Number('39.474416'), lng: Number('-0.399264') },
            { lat: Number('39.474558'), lng: Number('-0.398619') },
            { lat: Number('39.474859'), lng: Number('-0.397199') },
            { lat: Number('39.475142'), lng: Number('-0.396440') },
            { lat: Number('39.475476'), lng: Number('-0.395321') },
            { lat: Number('39.476455'), lng: Number('-0.393164') },
            { lat: Number('39.477282'), lng: Number('-0.391149') },
            { lat: Number('39.477911'), lng: Number('-0.389085') },
            { lat: Number('39.478193'), lng: Number('-0.388239') },
         ],
        fin: { lat: Number('39.478455'), lng: Number('-0.387677')},
        imagen: "imagenes/imagenes-aventuras/valencia/museo_de_historia.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_9_octubre.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/puente_amarillo.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/puente_campanar.jpg",
        imagen5: "imagenes/imagenes-aventuras/valencia/estadio_atletismo.jpg",
        imagen6: "imagenes/imagenes-aventuras/valencia/puente_glorias_valencianas.jpg",
        imagen7: "imagenes/imagenes-aventuras/valencia/petxina_en_el_rio.jpg",
        video: "",
    },
    // Parada 18: Pechina en el Turia (Reto 16) (Párrafos: 634, 635)
    {
        id: "Av4-P-18",
        tipo: "parada",
        parada: 25, // mapa número 18
        mapa_numero: 18,
        nombre: "Pechina en el Turia",
        coordenadas: { lat: Number('39.478455'), lng: Number('-0.387677') },
        imagen: "imagenes/imagenes-aventuras/valencia/petxina_en_el_rio.jpg",
    },
    // Tramo 18→19: Pechina en el Turia → Puente de San José (Párrafos: 636, 28-B)
    {
        id: "Av4-TR-18-19",
        tipo: "tramo",
        tramo: 16, // De mapa número 18 a mapa número 19
        mapa_numero: "18→19",
        nombre: "Pechina en el Turia → Puente de San José",
        inicio: { lat: Number('39.478455'), lng: Number('-0.387677') },
         waypoints: [
            { lat: Number('39.478656'), lng: Number('-0.387023') },
            { lat: Number('39.478830'), lng: Number('-0.386554') },
            { lat: Number('39.479107'), lng: Number('-0.385908') },
            { lat: Number('39.479310'), lng: Number('-0.385449') },
            { lat: Number('39.479572'), lng: Number('-0.384894') },
            { lat: Number('39.479838'), lng: Number('-0.384380') },
            { lat: Number('39.480193'), lng: Number('-0.383746') },
            { lat: Number('39.480415'), lng: Number('-0.383351') },
            { lat: Number('39.480746'), lng: Number('-0.382726') },
            { lat: Number('39.481005'), lng: Number('-0.382011') },
            { lat: Number('39.481262'), lng: Number('-0.381323') },
            { lat: Number('39.481224'), lng: Number('-0.381227') },
            { lat: Number('39.481391'), lng: Number('-0.380749') },
            { lat: Number('39.481351'), lng: Number('-0.380740') },
            { lat: Number('39.481457'), lng: Number('-0.380332') },
            { lat: Number('39.481529'), lng: Number('-0.380252') },
            { lat: Number('39.481718'), lng: Number('-0.380281') },
         ],
        fin: {lat: Number('39.481833'), lng: Number('-0.380310')},
        imagen: "imagenes/imagenes-aventuras/valencia/petxina_en_el_rio.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_artes_down.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/puente_san_jose_subida.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/puente_san_jose_subida_2.jpg",
        imagen5: "imagenes/imagenes-aventuras/valencia/puente_san_jose.jpg",
        imagen6: "imagenes/imagenes-aventuras/valencia/puente_san_jose_close.jpg",
        video: "",
    },
    // Parada 19: Puente de San José (Párrafos: 637, 638, 472)
    {
        id: "Av4-P-19",
        tipo: "parada",
        parada: 26, // mapa número 19
        mapa_numero: 19,
        nombre: "Puente de San José",
        coordenadas: { lat: Number('39.481833'), lng: Number('-0.380310') },
        imagen: "imagenes/imagenes-aventuras/valencia/puente_san_jose_close.jpg",
        imagenes_idioma: ["arcos", "arcos-evolucion", "puentes"],
    },
    // Tramo 19→1: Puente de San José → Torres de Serranos (Párrafos: 639)
    {
        id: "Av4-TR-19-1",
        tipo: "tramo",
        tramo: 17, // De mapa número 19 a mapa número 1
        mapa_numero: "19→1",
        nombre: "Puente de San José → Torres de Serranos",
        inicio: { lat: Number('39.481833'), lng: Number('-0.380310') },
         waypoints: [
            { lat: Number('39.481700'), lng: Number('-0.380243') },
            { lat: Number('39.481522'), lng: Number('-0.380226') },
            { lat: Number('39.481451'), lng: Number('-0.379918') },
            { lat: Number('39.481368'), lng: Number('-0.379606') },
            { lat: Number('39.481290'), lng: Number('-0.379375') },
            { lat: Number('39.481268'), lng: Number('-0.379108') },
            { lat: Number('39.481158'), lng: Number('-0.378914') },
            { lat: Number('39.481056'), lng: Number('-0.378862') },
            { lat: Number('39.480855'), lng: Number('-0.378313') },
            { lat: Number('39.480595'), lng: Number('-0.377843') },
            { lat: Number('39.480194'), lng: Number('-0.377140') },
            { lat: Number('39.479709'), lng: Number('-0.376291') },
         ],
        fin: {lat: Number('39.479635'), lng: Number('-0.375845') },
        imagen: "imagenes/imagenes-aventuras/valencia/puente_san_jose.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/ivam_serranos_2.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/ivam_serranos_3.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/ivam_serranos_4.jpg",
        imagen5: "imagenes/imagenes-aventuras/valencia/ivam_serranos_5.jpg",
        imagen6: "imagenes/imagenes-aventuras/valencia/torres_de_serranos_front.jpg",
        video: "",
    },
    // Parada 1b: Torres de Serranos Front (Reto 17) (Párrafos: 471, 687, 145, 126, 233)
    {
        id: "Av4-P-1b",
        tipo: "parada",
        parada: 27, // mapa número 1
        mapa_numero: 1,
        nombre: "Torres de Serranos",
        coordenadas: { lat: Number('39.479635'), lng: Number('-0.375845') },
        imagen: "imagenes/imagenes-aventuras/valencia/torres_de_serranos_front.jpg",
        imagenes_idioma: ["murallas-valencia", "arquitectura-defensiva", "arquitectura-civil", "muralla-construccion-partes"],
    },
    // Tramo 1→20: Torres de Serranos Front → Centro Puente de Serranos 1 (Párrafos: 688, 20-E)
    {
        id: "Av4-TR-1-20",
        tipo: "tramo",
        tramo: 18, // De mapa número 1 a mapa número 20
        mapa_numero: "1→20",
        nombre: "Torres de Serranos → Centro Puente de Serranos",
        inicio: { lat: Number('39.479635'), lng: Number('-0.375845') },
        waypoints:
        [
            { lat: Number('39.480260'), lng: Number('-0.375530') },
        ],
        fin: { lat: Number('39.480640'), lng: Number('-0.375340') },
        imagen: "imagenes/imagenes-aventuras/valencia/torres_de_serranos_front.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_serranos_2.jpg",
        imagen3:"imagenes/imagenes-aventuras/valencia/puente_serranos.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/puente_serranos_3.jpg",
        video: "",
    },
    // Parada 20: Centro Puente Serranos (Párrafos: 234, 34-B, 235)
    {
        id: "Av4-P-20",
        tipo: "parada",
        parada: 28, // mapa número 20
        mapa_numero: 20,
        nombre: "Centro Puente Serranos",
        coordenadas: { lat: Number('39.480640'), lng: Number('-0.375340') },
        imagen: "imagenes/imagenes-aventuras/valencia/museo_bellas_artes.jpg",
    },
    // Tramo 20→24: Centro Puente de Serranos → Ruinas del Jardín del Turia (Párrafos: 644, 33-C)
    {
        id: "Av4-TR-20-24",
        tipo: "tramo",
        tramo: 19, // De mapa número 20 a mapa número 24, pasando por mapa número 21, mapa número 22, mapa número 23
        mapa_numero: "20→21→22→23→24",
        nombre: "Centro Puente de Serranos → Ruinas del Jardín del Turia",
        inicio: { lat: Number('39.480640'), lng: Number('-0.375340') },
        waypoints:
        [
            { lat: Number('39.480020'), lng: Number('-0.375640') },
            { lat: Number('39.479570'), lng: Number('-0.375880') },
            { lat: Number('39.479480'), lng: Number('-0.375800') },
            { lat: Number('39.479270'), lng: Number('-0.375330') },
            { lat: Number('39.479240'), lng: Number('-0.375220') },
            { lat: Number('39.479170'), lng: Number('-0.375060') },
            { lat: Number('39.479110'), lng: Number('-0.374920') },
            { lat: Number('39.479060'), lng: Number('-0.374840') },
            { lat: Number('39.479040'), lng: Number('-0.374780') },
            { lat: Number('39.478980'), lng: Number('-0.374680') },
            { lat: Number('39.478930'), lng: Number('-0.374560') },
            { lat: Number('39.478870'), lng: Number('-0.374430') },
            { lat: Number('39.478640'), lng: Number('-0.373910') },
            { lat: Number('39.478490'), lng: Number('-0.373540') },
            { lat: Number('39.478350'), lng: Number('-0.373220') },
            { lat: Number('39.478150'), lng: Number('-0.372920') },
            { lat: Number('39.478210'), lng: Number('-0.372790') },
            { lat: Number('39.477920'), lng: Number('-0.372320') },
            { lat: Number('39.477720'), lng: Number('-0.371990') },
            { lat: Number('39.477720'), lng: Number('-0.371970') },
            { lat: Number('39.477730'), lng: Number('-0.371950') },
            { lat: Number('39.477790'), lng: Number('-0.371910') },
            { lat: Number('39.477890'), lng: Number('-0.371830') },
            { lat: Number('39.477960'), lng: Number('-0.371780') },
            { lat: Number('39.477870'), lng: Number('-0.371610') },
            { lat: Number('39.477790'), lng: Number('-0.371490') },
        ],
        fin: { lat: Number('39.477730'), lng: Number('-0.371390') },
        imagen: "imagenes/imagenes-aventuras/valencia/puente_serranos_3.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_serranos.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/torres_de_serranos_front.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/serranos_pont_fusta.jpg",
        imagen5: "imagenes/imagenes-aventuras/valencia/pont_fusta.jpg",
        imagen6: "imagenes/imagenes-aventuras/valencia/museo_bellas_artes.jpg",
        imagen7: "imagenes/imagenes-aventuras/valencia/bajada_rio_ruinas.jpg",
        imagen8: "imagenes/imagenes-aventuras/valencia/ruinas_turia.jpg",
        video: "",
    },
    // Parada 24: Ruinas del Jardín del Turia (Reto18puzzle PZ-13) (Párrafos: 705, 703, 645, 646)
    {
        id: "Av4-P-24",
        tipo: "parada",
        parada: 29, // mapa número 24
        mapa_numero: 24,
        nombre: "Ruinas del Jardín del Turia",
        coordenadas: { lat: Number('39.477730'), lng: Number('-0.371390') },
        imagen: "imagenes/imagenes-aventuras/valencia/ruinas_turia.jpg",
    },
    // Tramo 24→25: Ruinas del Jardín del Turia → Jardines del Real (Viveros) (Párrafos: 647, 36)
    {
        id: "Av4-TR-24-25",
        tipo: "tramo",
        tramo: 20, // De mapa número 24 a mapa número 25
        mapa_numero: "24→25",
        nombre: "Ruinas del Jardín del Turia → Jardines del Real (Viveros)",
        inicio: { lat: Number('39.477730'), lng: Number('-0.371390') },
        waypoints:
        [
            { lat: Number('39.477960'), lng: Number('-0.371780') },
            { lat: Number('39.477840'), lng: Number('-0.371870') },
            { lat: Number('39.477740'), lng: Number('-0.371940') },
            { lat: Number('39.477700'), lng: Number('-0.371860') },
            { lat: Number('39.477570'), lng: Number('-0.371670') },
            { lat: Number('39.477460'), lng: Number('-0.371500') },
            { lat: Number('39.477300'), lng: Number('-0.371230') },
            { lat: Number('39.476920'), lng: Number('-0.370670') },
            { lat: Number('39.476330'), lng: Number('-0.369870') },
            { lat: Number('39.476030'), lng: Number('-0.369470') },
            { lat: Number('39.476310'), lng: Number('-0.369180') },
            { lat: Number('39.476570'), lng: Number('-0.368880') },
            { lat: Number('39.476800'), lng: Number('-0.368630') },
            { lat: Number('39.476980'), lng: Number('-0.368440') },
            { lat: Number('39.477050'), lng: Number('-0.368550') },
            { lat: Number('39.477120'), lng: Number('-0.368680') },
            { lat: Number('39.477140'), lng: Number('-0.368650') },
            { lat: Number('39.477090'), lng: Number('-0.368550') },
            { lat: Number('39.477050'), lng: Number('-0.368460') },
            { lat: Number('39.477080'), lng: Number('-0.368440') },
            { lat: Number('39.477110'), lng: Number('-0.368470') },
            { lat: Number('39.477180'), lng: Number('-0.368410') },
            { lat: Number('39.477270'), lng: Number('-0.368330') },
            { lat: Number('39.477300'), lng: Number('-0.368330') },
            { lat: Number('39.477450'), lng: Number('-0.368400') },
        ],
        fin: { lat: Number('39.477480'), lng: Number('-0.368360') },
        imagen: "imagenes/imagenes-aventuras/valencia/ruinas_turia.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_real.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/puente_real_down.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/viveros_tunel_turia.jpg",
        imagen5: "imagenes/imagenes-aventuras/valencia/viveros_tunel_2.jpg",
        imagen6: "imagenes/imagenes-aventuras/valencia/viveros_entrada.jpg",
        video: "",
    },
    // Parada 25: Jardines del Real (Viveros) (Párrafos: 648)
    {
        id: "Av4-P-25",
        tipo: "parada",
        parada: 30, // mapa número 25
        mapa_numero: 25,
        nombre: "Jardines del Real (Viveros)",
        coordenadas: { lat: Number('39.477480'), lng: Number('-0.368360') },
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_entrada.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/mapa_rosaleda_viveros.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/viveros_plano.jpg",
    },
    // Tramo 25→v2/v3: Jardines del Real (Viveros) → Ruinas del Palacio Real de València y Montículo del General Javier Elío (Párrafos:649 )
    {
        id: "Av4-TR-25-v2yv3",
        tipo: "tramo",
        tramo: 21, // De mapa número 25 a mapa número viv2/viv3, pasando por mapa número viv1
        mapa_numero: "25→v1→v2/v3",
        nombre: "Jardines del Real (Viveros) → Ruinas del Palacio Real de València y Montículo del General Javier Elío",
        inicio: { lat: Number('39.477480'), lng: Number('-0.368360') },
         waypoints: [
            { lat: Number('39.477930'), lng: Number('-0.368126') },
         ],
        fin: {lat: Number('39.478239'), lng: Number('-0.367925') },
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_entrada.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/viveros_plano.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/viveros_paseo_palmeras.jpg",
        video: "",
    },
    // Parada v2/v3: Ruinas del Palacio real de Valencia y Montículo del General Javier Elio (Párrafos: viv1, viv2)
    {
        id: "Av4-P-v2yv3",
        tipo: "parada",
        parada: 31, // mapa números viv2/viv3
        mapa_numero: "v2/v3",
        nombre: "Ruinas del Palacio Real de València y Montículo del General Javier Elío",
        coordenadas: { lat: Number('39.478239'), lng: Number('-0.367925') },
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_maqueta_palacio.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/viveros_restos_palacio.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/viveros_monte_elio.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/viveros_plano.jpg",
    },
    // Tramo v3→v5: Ruinas del Palacio real de Valencia y Montículo del General Javier Elio → Circuito urbano de educación vial (Párrafos: viv3)
    {
        id: "Av4-TR-v3-v5",
        tipo: "tramo",
        tramo: 22, // De mapa número viv3 a mapa número viv5
        mapa_numero: "v3→v4→v5",
        nombre: "Ruinas del Palacio Real de València y Montículo del General Javier Elío → Circuito urbano de educación vial",
        inicio: { lat: Number('39.478239'), lng: Number('-0.367925') },
         waypoints: [
            { lat: Number('39.478744'), lng: Number('-0.367728') },
            { lat: Number('39.479185'), lng: Number('-0.367502') },
            { lat: Number('39.479598'), lng: Number('-0.367292') },
         ],
        fin: {lat: Number('39.479742'), lng: Number('-0.367276') },
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_monte_elio.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/viveros_casa_jardinero.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/viveros_libre_4.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/viveros_libre_2.jpg",
        imagen5: "imagenes/imagenes-aventuras/valencia/viveros_circuito_vial.jpg",
        video: "",
    },
    // Tramo v5→v8: Circuito urbano de educación vial → Museo de Ciencias Naturales (Párrafos: viv4)
    {
        id: "Av4-TR-v5-v8",
        tipo: "tramo",
        tramo: 23, // De mapa número viv5 a mapa número viv8
        mapa_numero: "v5→v6→v7→v8",
        nombre: "Circuito urbano de educación vial → Museo de Ciencias Naturales",
        inicio: { lat: Number('39.479742'), lng: Number('-0.367276') },
         waypoints: [
            { lat: Number('39.479742'), lng: Number('-0.367276') },
            { lat: Number('39.479497'), lng: Number('-0.367881') },
         ],
        fin: { lat: Number('39.479455'), lng: Number('-0.368610') },
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_circuito_vial.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/viveros_paseo_poetas_2.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/viveros_pajarera.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/viveros_plano.jpg",
        imagen5: "imagenes/imagenes-aventuras/valencia/viveros_alqueria_canet.jpg",
        imagen6: "imagenes/imagenes-aventuras/valencia/viveros_museo_ciencias_naturales.jpg",
        video: "",
    },
    // Parada v8: Museo de Ciencias Naturales (Reto 19) (Párrafos: viv6, viv5)
    {
        id: "Av4-P-v8",
        tipo: "parada",
        parada: 32, // mapa número viv8
        mapa_numero: "v8",
        nombre: "Museo de Ciencias Naturales",
        coordenadas: { lat: Number('39.479455'), lng: Number('-0.368610') },
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_museo_ciencias_naturales.jpg",
    },
    // Tramo v8→v10: Museo de Ciencias Naturales → Jardín de la Rosaleda (Párrafos: viv7, viv8)
    {
        id: "Av4-TR-v8-v10",
        tipo: "tramo",
        tramo: 24, // De mapa número viv8 a mapa número viv10
        mapa_numero: "v8→v9→v10",
        nombre: "Museo de Ciencias Naturales → Jardín de la Rosaleda",
        inicio: { lat: Number('39.479455'), lng: Number('-0.368610') },
         waypoints: [
            { lat: Number('39.480270'), lng: Number('-0.368565') },
            { lat: Number('39.480353'), lng: Number('-0.368423') },
            { lat: Number('39.480822'), lng: Number('-0.368408') },
         ],
        fin: { lat: Number('39.480912'), lng: Number('-0.368572') },
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_museo_ciencias_naturales.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/viveros_plano.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/viveros_jardines_versalles.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/mapa_rosaleda_viveros.jpg",
        imagen5: "imagenes/imagenes-aventuras/valencia/viveros_rosaleda.jpg",
        video: "",
    },
    // Parada v10: Jardín de la Rosaleda (Párrafos: viv9, viv10)
    {
        id: "Av4-P-v10",
        tipo: "parada",
        parada: 33, // mapa número viv10
        mapa_numero: "v10",
        nombre: "Jardín de la Rosaleda",
        coordenadas: { lat: Number('39.480912'), lng: Number('-0.368572') },
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_rosaleda.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/mapa_rosaleda_viveros.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/viveros_libre_6.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/viveros_libre_7.jpg",
        imagen5: "imagenes/imagenes-aventuras/valencia/viveros_libre_8.jpg",
    },
    // Parada v7/v8: Jardines del Real (Viveros) 2 (Párrafos: viv11)
    {
        id: "Av4-P-v7yv8",
        tipo: "parada",
        parada: 34, // mapa número viv7/viv8
        mapa_numero: "v7/v8",
        nombre: "Jardines del Real (Viveros) 2",
        coordenadas: { lat: Number('39.479455'), lng: Number('-0.368610') },
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_museo_ciencias_naturales.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/viveros_plano.jpg",
    },
    // Tramo v7/v8→v11: Alquería de Canet y Museo de Ciencias Naturales → Estanque de los patos (Párrafos: viv11-B)
    {
        id: "Av4-TR-v7yv8-v11",
        tipo: "tramo",
        tramo: 25, // De mapa número viv7/viv8 a mapa número viv11
        mapa_numero: "v7/v8→v11",
        nombre: "Alquería de Canet y Museo de Ciencias Naturales → Estanque de los Patos",
        inicio: { lat: Number('39.479455'), lng: Number('-0.368610') },
         waypoints: [
            { lat: Number('39.478955'), lng: Number('-0.368506') },
            { lat: Number('39.478695'), lng: Number('-0.368994') },
            { lat: Number('39.478746'), lng: Number('-0.369329') },
         ],
        fin: { lat: Number('39.478899'), lng: Number('-0.369452') },
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_museo_ciencias_naturales.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/viveros_plano.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/viveros_patos.jpg",
        video: "",
    },
    // Parada v11: Estanque de los patos (Reto 20) (Párrafos: viv11-C, viv12)
    {
        id: "Av4-P-v11",
        tipo: "parada",
        parada: 35, // mapa número viv11
        mapa_numero: "v11",
        nombre: "Estanque de los Patos",
        coordenadas: { lat: Number('39.478899'), lng: Number('-0.369452') },
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_patos.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/viveros_plano.jpg",
    },
    // Tramo v11→v12: Estanque de los patos → Portón del Convento de San Julián (Párrafos: viv13)
    {
        id: "Av4-TR-v11-v12",
        tipo: "tramo",
        tramo: 26, // De mapa número viv11 a mapa número viv12
        mapa_numero: "v11→v12",
        nombre: "Estanque de los Patos → Portón del Convento de San Julián",
        inicio: { lat: Number('39.478899'), lng: Number('-0.369452') },
         waypoints: [
            { lat: Number('39.478727'), lng: Number('-0.369513') },
            { lat: Number('39.478692'), lng: Number('-0.369677') },
            { lat: Number('39.478647'), lng: Number('-0.369797') },
         ],
        fin: { lat: Number('39.478579'), lng: Number('-0.369801') },
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_patos.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/viveros_plano.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/viveros_san_julian.jpg",
        video: "",
    },
    // Parada v12: Portón del Convento de San Julián (Párrafos: viv14, viv15)
    {
        id: "Av4-P-v12",
        tipo: "parada",
        parada: 36, // mapa número viv12
        mapa_numero: "v12",
        nombre: "Portón del Convento de San Julián",
        coordenadas: { lat: Number('39.478579'), lng: Number('-0.369801') },
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_san_julian.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/viveros_plano.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/viveros_libre_10.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/viveros_paseo_poetas.jpg",
    },
    // Tramo 25→26: Entrada Jardínes del Real (Viveros) → Puente del Real (Párrafos: 650, 37)
    {
        id: "Av4-TR-25-26",
        tipo: "tramo",
        tramo: 27, // De mapa número 25 a mapa número 26
        mapa_numero: "25→26",
        nombre: "Entrada Jardines del Real (Viveros) → Puente del Real",
        inicio: { lat: Number('39.477480'), lng: Number('-0.368360') },
         waypoints: [
            { lat: Number('39.477386'), lng: Number('-0.368269') },
            { lat: Number('39.477270'), lng: Number('-0.368000') },
            { lat: Number('39.477371'), lng: Number('-0.367701') },
            { lat: Number('39.477254'), lng: Number('-0.367581') },
            { lat: Number('39.477201'), lng: Number('-0.367353') },
         ],
        fin: { lat: Number('39.476941'), lng: Number('-0.367427') },
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_entrada.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/viveros_plano.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/puente_real_up.jpg",
        video: "",
    },
    // Parada 26: Puente del Real (Párrafos: 651, 652, 653)
    {
        id: "Av4-P-26",
        tipo: "parada",
        parada: 37, // mapa número 26
        mapa_numero: 26,
        nombre: "Puente del Real",
        coordenadas: { lat: Number('39.476941'), lng: Number('-0.367427') },
        imagen: "imagenes/imagenes-aventuras/valencia/puente_real_up.jpg",
    },
    // Tramo 26→1: Puente del Real → Torres de Serranos (Final) (Párrafos: 2-E)
    {
        id: "Av4-TR-26-1",
        tipo: "tramo",
        tramo: 28, // De mapa número 26 a mapa número 1
        mapa_numero: "26→1",
        nombre: "Puente del Real → Torres de Serranos",
        inicio: { lat: Number('39.476941'), lng: Number('-0.367427')  },
         waypoints: [
            { lat: Number('39.476993'), lng: Number('-0.367660') },
            { lat: Number('39.477032'), lng: Number('-0.368000') },
            { lat: Number('39.476923'), lng: Number('-0.368213') },
            { lat: Number('39.476530'), lng: Number('-0.368623') },
            { lat: Number('39.475984'), lng: Number('-0.369195') },
            { lat: Number('39.475791'), lng: Number('-0.369413') },
            { lat: Number('39.475839'), lng: Number('-0.369686') },
            { lat: Number('39.475940'), lng: Number('-0.369873') },
            { lat: Number('39.476392'), lng: Number('-0.370329') },
            { lat: Number('39.476845'), lng: Number('-0.370805') },
            { lat: Number('39.477157'), lng: Number('-0.371197') },
            { lat: Number('39.477482'), lng: Number('-0.371722') },
            { lat: Number('39.477901'), lng: Number('-0.372413') },
            { lat: Number('39.478273'), lng: Number('-0.373032') },
            { lat: Number('39.478507'), lng: Number('-0.373466') },
            { lat: Number('39.478772'), lng: Number('-0.374087') },
            { lat: Number('39.478993'), lng: Number('-0.374631') },
            { lat: Number('39.479076'), lng: Number('-0.374825') },
            { lat: Number('39.478975'), lng: Number('-0.374995') },
            { lat: Number('39.478984'), lng: Number('-0.375453') },
            { lat: Number('39.478957'), lng: Number('-0.376069') },
            { lat: Number('39.478845'), lng: Number('-0.376213') },
         ],
        fin: { lat: Number('39.478590'), lng: Number('-0.376330')},
        imagen: "imagenes/imagenes-aventuras/valencia/puente_real_up.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/pont_real_serranos.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/iglesia_del_temple.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/00_torres_de_serranos_back.jpg",
        video: "",
    },
    // Parada 1c: FINAL: Torres de Serranos Final (Reto21Puzzle PZ-05) (Párrafos: 475, 503, 507, 526)
    {
        id: "Av4-P-1c",
        tipo: "parada",
        parada: 38, // mapa número 1
        mapa_numero: 1,
        nombre: "Torres de Serranos Final",
        coordenadas: { lat: Number('39.478590'), lng: Number('-0.376330') },
        imagen: "imagenes/imagenes-aventuras/valencia/00_torres_de_serranos_back.jpg",
        imagenes_idioma: ["murallas-valencia", "arquitectura-defensiva", "arquitectura-civil", "muralla-construccion-partes"],
    },
    ]
  },
  Aventura5: {
      coordenadas: [
        // poner las coordenadas específicas de los puntos a visitar del mapa.
    {
        tipo: "referencia",
        id: "REF-1",
        mapa_numero: 1,
        dibujo: "torres-serranos",
        nombre: "Torres de Serranos",
        imagen: "imagenes/imagenes-aventuras/valencia/00_torres_de_serranos_back.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-2",
        mapa_numero: 2,
        coordenadas: { lat: Number('39.479770'), lng: Number('-0.375780') },
        dibujo: null,
        nombre: "Puente de Serranos (Plaza de la Crida)",
        imagen: "imagenes/imagenes-aventuras/valencia/torres_de_serranos_front.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-3",
        mapa_numero: 3,
        dibujo: "puente-serranos",
        nombre: "Puente de Serranos",
        imagen: "imagenes/imagenes-aventuras/valencia/puente_serranos.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-4",
        mapa_numero: 4,
        dibujo: "ruinas-turia",
        nombre: "Ruinas en el Jardín del Turia",
        imagen: "imagenes/imagenes-aventuras/valencia/ruinas_turia.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-5",
        mapa_numero: 5,
        dibujo: "jardines-viveros",
        nombre: "Jardines del Real (Viveros)",
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_entrada.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-6",
        mapa_numero: 6,
        dibujo: "puente-real-viveros",
        nombre: "Puente del Real",
        imagen: "imagenes/imagenes-aventuras/valencia/puente_real.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-7",
        mapa_numero: 7,
        dibujo: "puente-alameda-peineta",
        nombre: "Puente de la Exposición",
        imagen: "imagenes/imagenes-aventuras/valencia/pont_de_la_exposicio.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-8",
        mapa_numero: 8,
        dibujo: "puente-flores",
        nombre: "Puente de las Flores",
        imagen: "imagenes/imagenes-aventuras/valencia/puente_flores_down.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-9",
        mapa_numero: 9,
        dibujo: "porta-mar",
        nombre: "Puerta del Mar",
        imagen: "imagenes/imagenes-aventuras/valencia/puerta_mar.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-10",
        mapa_numero: 10,
        dibujo: "casa-dragones",
        nombre: "Casa de los Dragones",
        imagen: "imagenes/imagenes-aventuras/valencia/casa_dragones.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-11",
        mapa_numero: 11,
        dibujo: "mercado-colon-1",
        nombre: "Mercado de Colón",
        imagen: "imagenes/imagenes-aventuras/valencia/mercado_colon.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-12",
        mapa_numero: 12,
        dibujo: "puerta-judios",
        nombre: "Antigua Puerta Judía",
        imagen: "imagenes/imagenes-aventuras/valencia/ruinas_calle_colon.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-13",
        mapa_numero: 13,
        dibujo: "plaza-toros",
        nombre: "Plaza de Toros",
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_toros.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-14",
        mapa_numero: 14,
        dibujo: "estacion-norte",
        nombre: "Estación del Norte",
        imagen: "imagenes/imagenes-aventuras/valencia/estacion_norte.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-15",
        mapa_numero: 15,
        dibujo: "biblioteca-hospital",
        nombre: "Biblioteca del Hospital",
        imagen: "imagenes/imagenes-aventuras/valencia/biblioteca_hospital.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-16",
        mapa_numero: 16,
        dibujo: "ermita-santa-lucia",
        nombre: "Calle del Hospital (Ermita de Santa Lucía)",
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_calle_hospital.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-17",
        mapa_numero: 17,
        dibujo: "museo-seda",
        nombre: "Museo y Colegio del Arte Mayor de la Seda",
        imagen: "imagenes/imagenes-aventuras/valencia/museo_de_la_seda.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-18",
        mapa_numero: 18,
        dibujo: "mercado-central",
        nombre: "Mercado Central",
        imagen: "imagenes/imagenes-aventuras/valencia/mercado_central.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-19",
        mapa_numero: 19,
        dibujo: "lonja",
        nombre: "Lonja de la Seda",
        imagen: "imagenes/imagenes-aventuras/valencia/lonja.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-20",
        mapa_numero: 20,
        dibujo: "torres-quart",
        nombre: "Torres de Quart",
        imagen: "imagenes/imagenes-aventuras/valencia/torres_de_quart.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-21",
        mapa_numero: 21,
        coordenadas: { lat: Number('39.478245'), lng: Number('-0.383135') },
        dibujo: null,
        nombre: "Museo de Prehistoria de València",
        imagen: "imagenes/imagenes-aventuras/valencia/museo_prehistoria_far.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-22",
        mapa_numero: 22,
        dibujo: "museo-etnologia-e-historia",
        nombre: "Museo de Etnología de València",
        imagen: "imagenes/imagenes-aventuras/valencia/museo_prehistoria_front.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-23",
        mapa_numero: 23,
        dibujo: "iglesia-milagrosa",
        nombre: "Iglesia de la Milagrosa",
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_de_la_milagrosa.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-24",
        mapa_numero: 24,
        dibujo: "ivam",
        nombre: "Instituto Valenciano de Arte Moderno (IVAM)",
        imagen: "imagenes/imagenes-aventuras/valencia/ivam.jpg",
    },

      // ────---------------------------------------------

    // Coordenadas completas Aventura 5
        // Parada 1a: Torres de Serranos (start) (Reto 3) (Párrafos: 223, 226, 228)
    {
        id: "Av5-P-1a",
        tipo: "inicio",
        parada: 3, // mapa número 1
        mapa_numero: 1,
        nombre: "Torres de Serranos (start)",
        coordenadas: { lat: Number('39.478760'), lng: Number('-0.376260') },
        imagen: "imagenes/imagenes-aventuras/valencia/00_torres_de_serranos_back.jpg",
        imagenes_idioma: ["murallas-valencia", "arquitectura-defensiva", "arquitectura-civil", "muralla-construccion-partes"],
    },

    // Tramo 1→2: Torres de Serranos → Plaza de la Crída (Torres de Serranos Front)(Párrafos: 229, 5)
    {
        id: "Av5-TR-1-2",
        tipo: "tramo",
        tramo: 1, // De mapa número 1 a mapa número 2
        mapa_numero: "1→2",
        nombre: "Torres de Serranos → Plaza de la Crida",
        inicio: { lat: Number('39.478760'), lng: Number('-0.376260') },
         waypoints: [
            { lat: Number('39.479050'), lng: Number('-0.376130') },
            { lat: Number('39.479341'), lng: Number('-0.376408') },
            { lat: Number('39.479500'), lng: Number('-0.376210') },
            { lat: Number('39.479430'), lng: Number('-0.375970') }
        ],
        fin: { lat: Number('39.479590'), lng: Number('-0.375830') },
        imagen: "imagenes/imagenes-aventuras/valencia/00_torres_de_serranos_back.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/torres_de_serranos_front.jpg",
        video: "",
    },
    // Parada 2: Plaza de la Crída (Torres de Serranos Front) (Reto 4) (Párrafos: 126, 233, 641, 642, 643, 562, 689)
    {
        id: "Av5-P-2",
        tipo: "parada",
        parada: 4, // mapa número 2
        mapa_numero: 2,
        nombre: "Plaza de la Crida",
        coordenadas: { lat: Number('39.479590'), lng: Number('-0.375830') },
        imagen: "imagenes/imagenes-aventuras/valencia/torres_de_serranos_front.jpg",
    },
    // Tramo 2→3: Plaza de la Crída (Torres de Serranos Front) → Centro Puente de Serranos 1 (Párrafos: 230, 231, 6)
    {
        id: "Av5-TR-2-3",
        tipo: "tramo",
        tramo: 2, // De mapa número 2 a mapa número 3
        mapa_numero: "2→3",
        nombre: "Plaza de la Crida → Centro Puente de Serranos",
        inicio: { lat: Number('39.479590'), lng: Number('-0.375830') },
        waypoints:
        [
            { lat: Number('39.480260'), lng: Number('-0.375530') },
        ],
        fin: { lat: Number('39.480620'), lng: Number('-0.375350') },
        imagen: "imagenes/imagenes-aventuras/valencia/torres_de_serranos_front.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_serranos_2.jpg",
        imagen3:"imagenes/imagenes-aventuras/valencia/puente_serranos.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/puente_serranos_3.jpg",
        video: "",
    },
    // Parada 3a: Centro Puente Serranos 1 (Reto 5) (Párrafos: 608, 609, 610)
    {
        id: "Av5-P-3a",
        tipo: "parada",
        parada: 5, // mapa número 3
        mapa_numero: 3,
        nombre: "Centro Puente Serranos",
        coordenadas: { lat: Number('39.480620'), lng: Number('-0.375350') },
        imagen: "imagenes/imagenes-aventuras/valencia/puente_serranos_3.jpg",
    },
    // Parada 3b: Centro Puente Serranos 2 (Párrafos: 602, 232-B, 234, 235, 224)
    {
        id: "Av5-P-3b",
        tipo: "parada",
        parada: 6, // mapa número 3
        mapa_numero: 3,
        nombre: "Centro Puente Serranos 2",
        coordenadas: { lat: Number('39.480640'), lng: Number('-0.375340') },
        imagen: "imagenes/imagenes-aventuras/valencia/museo_bellas_artes.jpg",
    },
    // Tramo 3→4: Centro Puente de Serranos 2 → Ruinas del Jardín del Turia (Párrafos: 236, 644, 7)
    {
        id: "Av5-TR-3-4",
        tipo: "tramo",
        tramo: 3, // De mapa número 3 a mapa número 4
        mapa_numero: "3→4",
        nombre: "Centro Puente de Serranos 2 → Ruinas del Jardín del Turia",
        inicio: { lat: Number('39.480640'), lng: Number('-0.375340') },
        waypoints:
        [
            { lat: Number('39.480020'), lng: Number('-0.375640') },
            { lat: Number('39.479570'), lng: Number('-0.375880') },
            { lat: Number('39.479480'), lng: Number('-0.375800') },
            { lat: Number('39.479270'), lng: Number('-0.375330') },
            { lat: Number('39.479240'), lng: Number('-0.375220') },
            { lat: Number('39.479170'), lng: Number('-0.375060') },
            { lat: Number('39.479110'), lng: Number('-0.374920') },
            { lat: Number('39.479060'), lng: Number('-0.374840') },
            { lat: Number('39.479040'), lng: Number('-0.374780') },
            { lat: Number('39.478980'), lng: Number('-0.374680') },
            { lat: Number('39.478930'), lng: Number('-0.374560') },
            { lat: Number('39.478870'), lng: Number('-0.374430') },
            { lat: Number('39.478640'), lng: Number('-0.373910') },
            { lat: Number('39.478490'), lng: Number('-0.373540') },
            { lat: Number('39.478350'), lng: Number('-0.373220') },
            { lat: Number('39.478150'), lng: Number('-0.372920') },
            { lat: Number('39.478210'), lng: Number('-0.372790') },
            { lat: Number('39.477920'), lng: Number('-0.372320') },
            { lat: Number('39.477720'), lng: Number('-0.371990') },
            { lat: Number('39.477720'), lng: Number('-0.371970') },
            { lat: Number('39.477730'), lng: Number('-0.371950') },
            { lat: Number('39.477790'), lng: Number('-0.371910') },
            { lat: Number('39.477890'), lng: Number('-0.371830') },
            { lat: Number('39.477960'), lng: Number('-0.371780') },
            { lat: Number('39.477870'), lng: Number('-0.371610') },
            { lat: Number('39.477790'), lng: Number('-0.371490') },
        ],
        fin: { lat: Number('39.477730'), lng: Number('-0.371390') },
        imagen: "imagenes/imagenes-aventuras/valencia/puente_serranos_3.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_serranos.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/torres_de_serranos_front.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/serranos_pont_fusta.jpg",
        imagen5: "imagenes/imagenes-aventuras/valencia/pont_fusta.jpg",
        imagen6: "imagenes/imagenes-aventuras/valencia/museo_bellas_artes.jpg",
        imagen7: "imagenes/imagenes-aventuras/valencia/bajada_rio_ruinas.jpg",
        imagen8: "imagenes/imagenes-aventuras/valencia/ruinas_turia.jpg",
        video: "",
    },
    // Parada 4: Ruinas del Jardín del Turia (Párrafos: 704-B, 703, 645, 646-A)
    {
        id: "Av5-P-4",
        tipo: "parada",
        parada: 7, // mapa número 4
        mapa_numero: 4,
        nombre: "Ruinas del Jardín del Turia",
        coordenadas: { lat: Number('39.477730'), lng: Number('-0.371390') },
        imagen: "imagenes/imagenes-aventuras/valencia/ruinas_turia.jpg",
    },
    // Tramo 4→5: Ruinas del Jardín del Turia → Jardines del Real (Viveros) (Párrafos: 647, 8)
    {
        id: "Av5-TR-4-5",
        tipo: "tramo",
        tramo: 4, // De mapa número 4 a mapa número 5
        mapa_numero: "4→5",
        nombre: "Ruinas del Jardín del Turia → Jardines del Real (Viveros)",
        inicio: { lat: Number('39.477730'), lng: Number('-0.371390') },
        waypoints:
        [
            { lat: Number('39.477960'), lng: Number('-0.371780') },
            { lat: Number('39.477840'), lng: Number('-0.371870') },
            { lat: Number('39.477740'), lng: Number('-0.371940') },
            { lat: Number('39.477700'), lng: Number('-0.371860') },
            { lat: Number('39.477570'), lng: Number('-0.371670') },
            { lat: Number('39.477460'), lng: Number('-0.371500') },
            { lat: Number('39.477300'), lng: Number('-0.371230') },
            { lat: Number('39.476920'), lng: Number('-0.370670') },
            { lat: Number('39.476330'), lng: Number('-0.369870') },
            { lat: Number('39.476030'), lng: Number('-0.369470') },
            { lat: Number('39.476310'), lng: Number('-0.369180') },
            { lat: Number('39.476570'), lng: Number('-0.368880') },
            { lat: Number('39.476800'), lng: Number('-0.368630') },
            { lat: Number('39.476980'), lng: Number('-0.368440') },
            { lat: Number('39.477050'), lng: Number('-0.368550') },
            { lat: Number('39.477120'), lng: Number('-0.368680') },
            { lat: Number('39.477140'), lng: Number('-0.368650') },
            { lat: Number('39.477090'), lng: Number('-0.368550') },
            { lat: Number('39.477050'), lng: Number('-0.368460') },
            { lat: Number('39.477080'), lng: Number('-0.368440') },
            { lat: Number('39.477110'), lng: Number('-0.368470') },
            { lat: Number('39.477180'), lng: Number('-0.368410') },
            { lat: Number('39.477270'), lng: Number('-0.368330') },
            { lat: Number('39.477300'), lng: Number('-0.368330') },
            { lat: Number('39.477450'), lng: Number('-0.368400') },
        ],
        fin: { lat: Number('39.477480'), lng: Number('-0.368360') },
        imagen: "imagenes/imagenes-aventuras/valencia/ruinas_turia.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_real.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/puente_real_down.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/viveros_tunel_turia.jpg",
        imagen5: "imagenes/imagenes-aventuras/valencia/viveros_tunel_2.jpg",
        imagen6: "imagenes/imagenes-aventuras/valencia/viveros_entrada.jpg",
        video: "",
    },
    // Parada 5: Jardines del Real (Viveros) (Reto6puzzle PZ-08) (Párrafos: 648-B, 649-B)
    {
        id: "Av5-P-5",
        tipo: "parada",
        parada: 8, // mapa número 5
        mapa_numero: 5,
        nombre: "Jardines del Real (Viveros)",
        coordenadas: { lat: Number('39.477480'), lng: Number('-0.368360') },
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_entrada.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/viveros_paseo_palmeras.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/viveros_libre_6.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/viveros_rosaleda.jpg",
    },
    // Tramo 5→7: Jardines del Real (Viveros) → Puente de la Exposición (Peineta) (Párrafos: 7-C)
    {
        id: "Av5-TR-5-7",
        tipo: "tramo",
        tramo: 5, // De mapa número 5 a mapa número 7, pasando por mapa número 6
        mapa_numero: "5→6→7",
        nombre: "Jardines del Real (Viveros) → Puente de la Exposición",
        inicio: { lat: Number('39.477480'), lng: Number('-0.368360') },
        waypoints:
        [
            { lat: Number('39.477450'), lng: Number('-0.368410') },
            { lat: Number('39.477280'), lng: Number('-0.368320') },
            { lat: Number('39.477110'), lng: Number('-0.368470') },
            { lat: Number('39.477070'), lng: Number('-0.368430') },
            { lat: Number('39.477060'), lng: Number('-0.368460') },
            { lat: Number('39.477140'), lng: Number('-0.368650') },
            { lat: Number('39.477120'), lng: Number('-0.368690') },
            { lat: Number('39.476980'), lng: Number('-0.368440') },
            { lat: Number('39.476820'), lng: Number('-0.368600') },
            { lat: Number('39.476510'), lng: Number('-0.368340') },
            { lat: Number('39.476450'), lng: Number('-0.367750') },
            { lat: Number('39.475730'), lng: Number('-0.367190') },
            { lat: Number('39.475080'), lng: Number('-0.366690') },
            { lat: Number('39.474330'), lng: Number('-0.366070') },
            { lat: Number('39.473720'), lng: Number('-0.365570') },
            { lat: Number('39.473590'), lng: Number('-0.365850') },

        ],
        fin: { lat: Number('39.473430'), lng: Number('-0.366170') },
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_entrada.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_real_down.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/pont_de_la_exposicio.jpg",
        video: "",
    },
    // Parada 7: Puente de la Exposición (Peineta) (Reto 7) (Párrafos: 237, 1, 145, 239)
    {
        id: "Av5-P-7",
        tipo: "parada",
        parada: 9, // mapa número 7
        mapa_numero: 7,
        nombre: "Puente de la Exposición",
        coordenadas: { lat: Number('39.473430'), lng: Number('-0.366170') },
        imagen: "imagenes/imagenes-aventuras/valencia/pont_de_la_exposicio.jpg",
    },
    // Tramo 7→8: Puente de la Exposición (Peineta) → Puente de las Flores (Párrafos: 605, 225, 12)
    {
        id: "Av5-TR-7-8",
        tipo: "tramo",
        tramo: 6, // De mapa número 7 a mapa número 8
        mapa_numero: "7→8",
        nombre: "Puente de la Exposición → Puente de las Flores",
        inicio: { lat: Number('39.473430'), lng: Number('-0.366170') },
        waypoints:
        [
            { lat: Number('39.473200'), lng: Number('-0.366530') },
            { lat: Number('39.473010'), lng: Number('-0.366910') },
            { lat: Number('39.472320'), lng: Number('-0.366340') },
            { lat: Number('39.471950'), lng: Number('-0.366030') },
            { lat: Number('39.471280'), lng: Number('-0.365480') },
        ],
        fin: { lat: Number('39.470997'), lng: Number('-0.365178') },
        imagen: "imagenes/imagenes-aventuras/valencia/pont_de_la_exposicio.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_flores_down.jpg",
        video: "",
    },
    // Parada 8: Puente de las Flores (Párrafos: 241, 298)
    {
        id: "Av5-P-8",
        tipo: "parada",
        parada: 10, // mapa número 8
        mapa_numero: 8,
        nombre: "Puente de las Flores",
        coordenadas: { lat: Number('39.470997'), lng: Number('-0.365178') },
        imagen: "imagenes/imagenes-aventuras/valencia/puente_de_las_flores.jpg",
    },
     // Tramo 8→9: Puente de las Flores → Puerta de la Mar (Párrafos: 296-B, 299, 245, 13-C)
    {
        id: "Av5-TR-8-9",
        tipo: "tramo",
        tramo: 7, // De mapa número 8 a mapa número 9
        mapa_numero: "8→9",
        nombre: "Puente de las Flores → Puerta de la Mar",
        inicio: { lat: Number('39.470997'), lng: Number('-0.365178') },
        waypoints:
        [
            { lat: Number('39.471206'), lng: Number('-0.364502') },
            { lat: Number('39.471506'), lng: Number('-0.363838') },
            { lat: Number('39.471740'), lng: Number('-0.363997') },
            { lat: Number('39.471775'), lng: Number('-0.363853') },
            { lat: Number('39.471569'), lng: Number('-0.363694') },
            { lat: Number('39.471621'), lng: Number('-0.363449') },
            { lat: Number('39.471527'), lng: Number('-0.363495') },
            { lat: Number('39.471063'), lng: Number('-0.364554') },
            { lat: Number('39.470789'), lng: Number('-0.365355') },
            { lat: Number('39.470571'), lng: Number('-0.365544') },
            { lat: Number('39.471018'), lng: Number('-0.366466') },
            { lat: Number('39.471757'), lng: Number('-0.368081') },
            { lat: Number('39.472201'), lng: Number('-0.368001') },
            { lat: Number('39.472377'), lng: Number('-0.368183') },
            { lat: Number('39.472445'), lng: Number('-0.368513') },
            { lat: Number('39.472380'), lng: Number('-0.368756') },
        ],
        fin: { lat: Number('39.472081'), lng: Number('-0.368912')},
        imagen: "imagenes/imagenes-aventuras/valencia/puente_flores_down.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_flores_subida.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/puente_flores_subida_2.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/puente_de_las_flores.jpg",
        imagen5: "imagenes/imagenes-aventuras/valencia/puente_flores_top.jpg",
        imagen6: "imagenes/imagenes-aventuras/valencia/puente_flores_agua.jpg",
        imagen7: "imagenes/imagenes-aventuras/valencia/puerta_mar.jpg",
        video: "",
    },
     // Parada 9: Puerta de la Mar (Reto 8) (Párrafos: 300, 84, 301, 148, 117)
    {
        id: "Av5-P-9",
        tipo: "parada",
        parada: 11, // mapa número 9
        mapa_numero: 9,
        nombre: "Puerta de la Mar",
        coordenadas:  { lat: Number('39.472081'), lng: Number('-0.368912') },
        imagen: "imagenes/imagenes-aventuras/valencia/puerta_mar.jpg",
    },
    // Tramo 9→10: Puerta de la Mar → Casa de los Dragones (Párrafos: 303, 14-C)
    {
        id: "Av5-TR-9-10",
        tipo: "tramo",
        tramo: 8, // De mapa número 9 a mapa número 10
        mapa_numero: "9→10",
        nombre: "Puerta de la Mar → Casa de los Dragones",
        inicio: { lat: Number('39.472081'), lng: Number('-0.368912') },
        waypoints:
        [
            { lat: Number('39.471813'), lng: Number('-0.368974') },
            { lat: Number('39.471722'), lng: Number('-0.368756') },
            { lat: Number('39.471539'), lng: Number('-0.368960') },
            { lat: Number('39.471278'), lng: Number('-0.369235') },
            { lat: Number('39.470835'), lng: Number('-0.369726') },
            { lat: Number('39.470654'), lng: Number('-0.369927') },
            { lat: Number('39.470436'), lng: Number('-0.370165') },
            { lat: Number('39.470349'), lng: Number('-0.370248') },
            { lat: Number('39.470273'), lng: Number('-0.370069') },
            { lat: Number('39.470139'), lng: Number('-0.369976') },
        ],
        fin: { lat: Number('39.470192'), lng: Number('-0.369919') },
        imagen: "imagenes/imagenes-aventuras/valencia/puerta_mar.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/calle_colon.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/casa_dragones.jpg",
        video: "",
    },
    // Parada 10: Casa de los Dragones (Reto: 9) (Párrafos: 304, 305)
    {
        id: "Av5-P-10",
        tipo: "parada",
        parada: 12, // mapa número 10
        mapa_numero: 10,
        nombre: "Casa de los Dragones",
        coordenadas: { lat: Number('39.470192'), lng: Number('-0.369919') },
        imagen: "imagenes/imagenes-aventuras/valencia/casa_dragones.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/casa_dragones_dragon.jpg",
        imagenes_idioma: ["arcos", "arcos-evolucion", "puentes"],
    },
    // Tramo 10→11: Casa de los Dragones → Mercado de Colón (Front) (Párrafos: 306, 15-D, 307)
    {
        id: "Av5-TR-10-11",
        tipo: "tramo",
        tramo: 9, // De mapa número 10 a mapa número 11
        mapa_numero: "10→11",
        nombre: "Casa de los Dragones → Mercado de Colón",
        inicio: { lat: Number('39.470192'), lng: Number('-0.369919') },
        waypoints:
        [
            { lat: Number('39.470099'), lng: Number('-0.369940') },
            { lat: Number('39.469897'), lng: Number('-0.369794') },
            { lat: Number('39.469042'), lng: Number('-0.369188') },
            { lat: Number('39.468706'), lng: Number('-0.368954') },
        ],
        fin: { lat: Number('39.468727'), lng: Number('-0.368908') },
        imagen: "imagenes/imagenes-aventuras/valencia/casa_dragones.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/mercado_colon.jpg",
        video: "",
    },
    // Parada 11a: Mercado de Colón 1 (Reto: 10) (Párrafos: 308, 309, 310)
    {
        id: "Av5-P-11a",
        tipo: "parada",
        parada: 13, // mapa número 11
        mapa_numero: 11,
        nombre: "Mercado de Colón",
        coordenadas: { lat: Number('39.468727'), lng: Number('-0.368908') },
        imagen: "imagenes/imagenes-aventuras/valencia/mercado_colon.jpg",
    },
    // Parada 11b: Mercado de Colón 2 (Reto: 11) (Párrafos: 311, 312)
    {
        id: "Av5-P-11b",
        tipo: "parada",
        parada: 14, // mapa número 11
        mapa_numero: 11,
        nombre: "Mercado de Colón",
        coordenadas: { lat: Number('39.468722'), lng: Number('-0.368902') },
        imagen: "imagenes/imagenes-aventuras/valencia/mercado_colon.jpg",
    },
    // Parada 11c: Mercado de Colón 3 (Reto: 12) (Párrafos: 313)
    {
        id: "Av5-P-11c",
        tipo: "parada",
        parada: 15, // mapa número 11
        mapa_numero: 11,
        nombre: "Mercado de Colón",
        coordenadas: { lat: Number('39.468712'), lng: Number('-0.368897') },
        imagen: "imagenes/imagenes-aventuras/valencia/mercado_colon.jpg",
    },
    // Tramo 11→11: Mercado de Colón Front → Mercado de Colón Back (Párrafos: 314, 307)
    {
        id: "Av5-TR-11-11",
        tipo: "tramo",
        tramo: 10, // De mapa número 11 a mapa número 11
        mapa_numero: "11→11",
        nombre: "Mercado de Colón → Mercado de Colón",
        inicio: { lat: Number('39.468712'), lng: Number('-0.368897') },
        waypoints:
        [
            { lat: Number('39.468479'), lng: Number('-0.368752') },
            { lat: Number('39.468593'), lng: Number('-0.368502') },
            { lat: Number('39.468803'), lng: Number('-0.368004') },
            { lat: Number('39.468984'), lng: Number('-0.367685') },
            { lat: Number('39.469144'), lng: Number('-0.367817') },
        ],
        fin: { lat: Number('39.469161'), lng: Number('-0.367874') },
        imagen: "imagenes/imagenes-aventuras/valencia/mercado_colon.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/mercado_de_colon_2.jpg",
        video: "",
    },
    // Parada 11d: Mercado de Colón Back (Reto: 13) (Párrafos: 315, 316)
    {
        id: "Av5-P-11d",
        tipo: "parada",
        parada: 16, // mapa número 11
        mapa_numero: 11,
        nombre: "Mercado de Colón",
        coordenadas: { lat: Number('39.469161'), lng: Number('-0.367874') },
        imagen: "imagenes/imagenes-aventuras/valencia/mercado_de_colon_2.jpg",
    },
    // Parada 11e: Mercado de Colón Back 2 (Fábula del Murciélago) (Párrafos: 339)
    {
        id: "Av5-P-11e",
        tipo: "parada",
        parada: 17, // mapa número 11
        mapa_numero: 11,
        nombre: "Mercado de Colón",
        coordenadas: { lat: Number('39.469169'), lng: Number('-0.367883') },
        imagen: "imagenes/imagenes-aventuras/valencia/mercado_de_colon_2.jpg",
    },
    // Tramo 11→12: Mercado de Colón Back → Antigua Puerta Judía de la Muralla en Calle Colón (Párrafos: 317, 20)
    {
        id: "Av5-TR-11-12",
        tipo: "tramo",
        tramo: 11, // De mapa número 11 a mapa número 12
        mapa_numero: "11→12",
        nombre: "Mercado de Colón → Antigua Puerta Judía de la Muralla en Calle Colón",
        inicio: { lat: Number('39.469169'), lng: Number('-0.367883') },
        waypoints:
        [
            { lat: Number('39.469406'), lng: Number('-0.367986') },
            { lat: Number('39.469760'), lng: Number('-0.368246') },
            { lat: Number('39.470116'), lng: Number('-0.368490') },
            { lat: Number('39.470531'), lng: Number('-0.368768') },
            { lat: Number('39.471024'), lng: Number('-0.369134') },
            { lat: Number('39.471219'), lng: Number('-0.369323') },
            { lat: Number('39.470843'), lng: Number('-0.369728') },
            { lat: Number('39.470505'), lng: Number('-0.370108') },
            { lat: Number('39.470200'), lng: Number('-0.370436') },
            { lat: Number('39.470270'), lng: Number('-0.370520') },
        ],
        fin: { lat: Number('39.470209'), lng: Number('-0.370656') },
        imagen: "imagenes/imagenes-aventuras/valencia/mercado_de_colon_2.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/calle_colon_2.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/ruinas_calle_colon.jpg",
        video: "",
    },
    // Parada 12: Antigua Puerta Judía de la Muralla en Calle Colón (Párrafos: 318)
    {
        id: "Av5-P-12",
        tipo: "parada",
        parada: 18, // mapa número 12
        mapa_numero: 12,
        nombre: "Antigua Puerta Judía de la Muralla en Calle Colón",
        coordenadas: { lat: Number('39.470209'), lng: Number('-0.370656') },
        imagen: "imagenes/imagenes-aventuras/valencia/ruinas_calle_colon.jpg",
    },
    // Tramo 12→13: Antigua Puerta Judía de la Muralla en Calle Colón → Plaza de Toros (Párrafos: 319, 20-D)
    {
        id: "Av5-TR-12-13",
        tipo: "tramo",
        tramo: 12, // De mapa número 12 a mapa número 13
        mapa_numero: "12→13",
        nombre: "Antigua Puerta Judía de la Muralla en Calle Colón → Plaza de Toros",
        inicio: { lat: Number('39.470209'), lng: Number('-0.370656') },
        waypoints:
        [
            { lat: Number('39.470270'), lng: Number('-0.370520') },
            { lat: Number('39.470200'), lng: Number('-0.370436') },
            { lat: Number('39.470040'), lng: Number('-0.370620') },
            { lat: Number('39.469791'), lng: Number('-0.370948') },
            { lat: Number('39.469683'), lng: Number('-0.371090') },
            { lat: Number('39.469514'), lng: Number('-0.371324') },
            { lat: Number('39.469374'), lng: Number('-0.371533') },
            { lat: Number('39.469137'), lng: Number('-0.371866') },
            { lat: Number('39.468995'), lng: Number('-0.372075') },
            { lat: Number('39.468787'), lng: Number('-0.372379') },
            { lat: Number('39.468601'), lng: Number('-0.372616') },
            { lat: Number('39.468410'), lng: Number('-0.372897') },
            { lat: Number('39.468151'), lng: Number('-0.373276') },
            { lat: Number('39.467896'), lng: Number('-0.373645') },
            { lat: Number('39.467740'), lng: Number('-0.373869') },
            { lat: Number('39.467509'), lng: Number('-0.374194') },
            { lat: Number('39.467161'), lng: Number('-0.374708') },
            { lat: Number('39.467072'), lng: Number('-0.374883') },
            { lat: Number('39.467048'), lng: Number('-0.374994') },
            { lat: Number('39.467040'), lng: Number('-0.375190') },
            { lat: Number('39.467106'), lng: Number('-0.375551') },
        ],
        fin: { lat: Number('39.467031'), lng: Number('-0.375683') },
        imagen: "imagenes/imagenes-aventuras/valencia/ruinas_calle_colon.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/calle_colon_2.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/plaza_toros.jpg",
        video: "",
    },
    // Parada 13: Plaza de Toros(Reto: 14) (Párrafos: 320, 321, 323, 322)
    {
        id: "Av5-P-13",
        tipo: "parada",
        parada: 19, // mapa número 13
        mapa_numero: 13,
        nombre: "Plaza de Toros",
        coordenadas: { lat: Number('39.467031'), lng: Number('-0.375683') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_toros.jpg",
    },
    // Tramo 13→14: Plaza de Toros → Estación del Norte (Párrafos: 324, 3-B)
    {
        id: "Av5-TR-13-14",
        tipo: "tramo",
        tramo: 13, // De mapa número 13 a mapa número 14
        mapa_numero: "13→14",
        nombre: "Plaza de Toros → Estación del Norte",
        inicio: { lat: Number('39.467031'), lng: Number('-0.375683') },
        waypoints:
        [
            { lat: Number('39.467215'), lng: Number('-0.375988') },
            { lat: Number('39.467318'), lng: Number('-0.376425') },
            { lat: Number('39.467411'), lng: Number('-0.376851') },
        ],
        fin: { lat: Number('39.467381'), lng: Number('-0.377117') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_toros.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/estacion_norte.jpg",
        video: "",
    },
    // Parada 14a: (Reto: 15) (Párrafos: 325, 326)
    {
        id: "Av5-P-14a",
        tipo: "parada",
        parada: 20, // mapa número 14
        mapa_numero: 14,
        nombre: "Estación del Norte (Tren)",
        coordenadas: { lat: Number('39.467381'), lng: Number('-0.377117') },
        imagen: "imagenes/imagenes-aventuras/valencia/estacion_norte.jpg",
    },
    // Tramo 14→14: Estación del Norte (exterior) → Estación del Norte (interior) (Párrafos: 327, 330)
    {
        id: "Av5-TR-14-14",
        tipo: "tramo",
        tramo: 14, // De mapa número 14 a mapa número 14
        mapa_numero: "14→14",
        nombre: "Estación del Norte → Estación del Norte",
        inicio: { lat: Number('39.467381'), lng: Number('-0.377117') },
        waypoints:
        [
            { lat: Number('39.467149'), lng: Number('-0.377185') },
        ],
        fin: { lat: Number('39.467000'), lng: Number('-0.377270') },
        imagen: "imagenes/imagenes-aventuras/valencia/estacion_norte.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/estacion_interior_2.jpeg",
        video: "",
    },
    // Parada 14b: (Reto: 16) (Párrafos: 328, 329)
    {
        id: "Av5-P-14b",
        tipo: "parada",
        parada: 21, // mapa número 14
        mapa_numero: 14,
        nombre: "Estación del Norte",
        coordenadas: { lat: Number('39.467000'), lng: Number('-0.377270') },
        imagen: "imagenes/imagenes-aventuras/valencia/estacion_interior_2.jpeg",
    },
     // Tramo 14→16: Estación del Norte → Calle del Hospital (Párrafos: 576, 3-E, 3-F)
    {
        id: "Av5-TR-14-16",
        tipo: "tramo",
        tramo: 15, // De mapa número 14 a mapa número 16, pasando por mapa número 15
        mapa_numero: "14→15→16",
        nombre: "Estación del Norte → Calle del Hospital",
        inicio: { lat: Number('39.467000'), lng: Number('-0.377270') },
        waypoints:
        [
            { lat: Number('39.467149'), lng: Number('-0.377185') },
            { lat: Number('39.467396'), lng: Number('-0.377110') },
            { lat: Number('39.467489'), lng: Number('-0.377103') },
            { lat: Number('39.467604'), lng: Number('-0.377451') },
            { lat: Number('39.467664'), lng: Number('-0.377685') },
            { lat: Number('39.467669'), lng: Number('-0.377856') },
            { lat: Number('39.467800'), lng: Number('-0.378377') },
            { lat: Number('39.467936'), lng: Number('-0.378912') },
            { lat: Number('39.468150'), lng: Number('-0.379745') },
            { lat: Number('39.468164'), lng: Number('-0.379927') },
            { lat: Number('39.468278'), lng: Number('-0.380282') },
            { lat: Number('39.468416'), lng: Number('-0.380605') },
            { lat: Number('39.468508'), lng: Number('-0.380914') },
            { lat: Number('39.468635'), lng: Number('-0.381218') },
            { lat: Number('39.469008'), lng: Number('-0.381743') },
            { lat: Number('39.469452'), lng: Number('-0.382289') },
            { lat: Number('39.469697'), lng: Number('-0.382655') },
            { lat: Number('39.470121'), lng: Number('-0.383188') },
            { lat: Number('39.470282'), lng: Number('-0.383427') },
            { lat: Number('39.470450'), lng: Number('-0.383392') },
            { lat: Number('39.470595'), lng: Number('-0.383458') },
        ],
        fin: { lat: Number('39.470638'), lng: Number('-0.383312') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_de_toros_y_estacion_del_norte.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/guillem_castro_1.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/biblioteca_hospital_fuente.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/iglesia_calle_hospital.jpg",
        video: "",
    },
    // Parada 16a: Calle del Hospital (Ermita de Santa Lucía) (Reto: 17) (Párrafos: 578, 22, 579)
    {
        id: "Av5-P-16a",
        tipo: "parada",
        parada: 22, // mapa número 16
        mapa_numero: 16,
        nombre: "Calle del Hospital (Ermita de Santa Lucía)",
        coordenadas: { lat: Number('39.470638'), lng: Number('-0.383312') },
        imagen: "imagenes/imagenes-aventuras/valencia/biblioteca_hospital_fuente.jpg",
    },
    // Parada 16b: Calle del Hospital 2 (Ermita de Santa Lucía) (Reto: 18) (Párrafos: 580)
    {
        id: "Av5-P-16b",
        tipo: "parada",
        parada: 23, // mapa número 16
        mapa_numero: 16,
        nombre: "Calle del Hospital (Ermita de Santa Lucía)",
        coordenadas: { lat: Number('39.470669'), lng: Number('-0.383250') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_calle_hospital.jpg",
    },
    // Parada 16c: Calle del Hospital 3 (Ermita de Santa Lucía) (Reto: 19) (Párrafos: 581, 582, 583)
    {
        id: "Av5-P-16c",
        tipo: "parada",
        parada: 24, // mapa número 16
        mapa_numero: 16,
        nombre: "Calle del Hospital (Ermita de Santa Lucía)",
        coordenadas: { lat: Number('39.470673'), lng: Number('-0.383215') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_calle_hospital.jpg",
    },
     // Tramo 16→17: Calle del Hospital (Ermita de Santa Lucía) → Museo y Colegio del Arte Mayor de la Seda (Párrafos: 584, 24-F)
    {
        id: "Av5-TR-16-17",
        tipo: "tramo",
        tramo: 16, // De mapa número 16 a mapa número 17
        mapa_numero: "16→17",
        nombre: "Calle del Hospital (Ermita de Santa Lucía) → Museo y Colegio del Arte Mayor de la Seda",
        inicio: { lat: Number('39.470673'), lng: Number('-0.383215') },
        waypoints:
        [
            { lat: Number('39.470767'), lng: Number('-0.383094') },
            { lat: Number('39.470883'), lng: Number('-0.382808') },
            { lat: Number('39.470927'), lng: Number('-0.382570') },
            { lat: Number('39.470926'), lng: Number('-0.382217') },
            { lat: Number('39.470923'), lng: Number('-0.381774') },
            { lat: Number('39.470876'), lng: Number('-0.381511') }, //entrada Biblioteca
            { lat: Number('39.470854'), lng: Number('-0.381225') },
        ],
        fin: { lat: Number('39.470928'), lng: Number('-0.380926') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_calle_hospital.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/calle_hospital_antigua_entrada.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/biblioteca_hospital.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/museo_de_la_seda.jpg",
        video: "",
    },
    // Parada 17a: Museo y Colegio del Arte Mayor de la Seda (Reto: 20) (Párrafos: 585, 145, 586)
    {
        id: "Av5-P-17a",
        tipo: "parada",
        parada: 25, // mapa número 17
        mapa_numero: 17,
        nombre: "Museo y Colegio del Arte Mayor de la Seda",
        coordenadas: { lat: Number('39.470928'), lng: Number('-0.380926') },
        imagen: "imagenes/imagenes-aventuras/valencia/museo_de_la_seda.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/museo_seda_date.jpg",
    },
    // Parada 17b: Museo y Colegio del Arte Mayor de la Seda 2 (Párrafos: 587, 396)
    {
        id: "Av5-P-17b",
        tipo: "parada",
        parada: 26, // mapa número 17
        mapa_numero: 17,
        nombre: "Museo y Colegio del Arte Mayor de la Seda",
        coordenadas: { lat: Number('39.470925'), lng: Number('-0.380941') },
        imagen: "imagenes/imagenes-aventuras/valencia/museo_de_la_seda.jpg",
    },
    // Tramo 17→15: Museo y Colegio del Arte Mayor de la Seda → Biblioteca del Hospital (Párrafos: 588, 21-E, 589, 590, 591, 592)
    {
        id: "Av5-TR-17-15",
        tipo: "tramo",
        tramo: 17, // De mapa número 17 a mapa número 15
        mapa_numero: "17→15",
        nombre: "Museo y Colegio del Arte Mayor de la Seda → Biblioteca del Hospital",
        inicio: { lat: Number('39.470925'), lng: Number('-0.380941') },
        waypoints:
        [
            { lat: Number('39.470856'), lng: Number('-0.381243') },
            { lat: Number('39.470876'), lng: Number('-0.381511') },
            { lat: Number('39.470699'), lng: Number('-0.381588') },
            { lat: Number('39.470760'), lng: Number('-0.381855') },
            { lat: Number('39.470649'), lng: Number('-0.381917') },
            { lat: Number('39.470583'), lng: Number('-0.382178') },
            { lat: Number('39.470159'), lng: Number('-0.382362') },
            { lat: Number('39.469970'), lng: Number('-0.382312') },
            { lat: Number('39.469949'), lng: Number('-0.382019') },
        ],
        fin: { lat: Number('39.469930'), lng: Number('-0.381871') },
        imagen: "imagenes/imagenes-aventuras/valencia/museo_de_la_seda.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/biblioteca_hospital.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/biblioteca_hospital_trasera.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/jardin_de_la_biblioteca.jpg",
        video: "",
    },
    // Parada 15: Biblioteca del Hospital 2 (Reto21Puzzle PZ-14 ) (Párrafos: 592-B)
    {
        id: "Av5-P-15",
        tipo: "parada",
        parada: 27, // mapa número 15
        mapa_numero: 15,
        nombre: "Biblioteca del Hospital",
        coordenadas: { lat: Number('39.469930'), lng: Number('-0.381871') },
        imagen: "imagenes/imagenes-aventuras/valencia/jardin_de_la_biblioteca.jpg",
    },
     // Tramo 15→18: Biblioteca del Hospital → Mercado Central (Párrafos: 691)
    {
        id: "Av5-TR-15-18",
        tipo: "tramo",
        tramo: 18, // De mapa número 15 a mapa número 18
        mapa_numero: "15→18",
        nombre: "Biblioteca del Hospital → Mercado Central",
        inicio: { lat: Number('39.469930'), lng: Number('-0.381871') },
        waypoints:
        [
            { lat: Number('39.469925'), lng: Number('-0.382171') },
            { lat: Number('39.470044'), lng: Number('-0.382386') },
            { lat: Number('39.470458'), lng: Number('-0.382259') },
            { lat: Number('39.470691'), lng: Number('-0.382119') },
            { lat: Number('39.470660'), lng: Number('-0.381908') },
            { lat: Number('39.470768'), lng: Number('-0.381868') },
            { lat: Number('39.470699'), lng: Number('-0.381562') },
            { lat: Number('39.470875'), lng: Number('-0.381512') },
            { lat: Number('39.470855'), lng: Number('-0.381243') },
            { lat: Number('39.470938'), lng: Number('-0.380871') },
            { lat: Number('39.471023'), lng: Number('-0.380509') },
            { lat: Number('39.471166'), lng: Number('-0.380041') },
            { lat: Number('39.471271'), lng: Number('-0.379647') },
            { lat: Number('39.471732'), lng: Number('-0.379672') },
            { lat: Number('39.472226'), lng: Number('-0.379708') },
            { lat: Number('39.472695'), lng: Number('-0.379733') },
            { lat: Number('39.473037'), lng: Number('-0.379732') },
            { lat: Number('39.472954'), lng: Number('-0.379058') },
            { lat: Number('39.472947'), lng: Number('-0.378715') },
            { lat: Number('39.473291'), lng: Number('-0.378650') },
            { lat: Number('39.473346'), lng: Number('-0.378083') },
            { lat: Number('39.473602'), lng: Number('-0.378003') },
        ],
        fin: { lat: Number('39.473846'), lng: Number('-0.378332') },
        imagen: "imagenes/imagenes-aventuras/valencia/jardin_de_la_biblioteca.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/biblioteca_hospital.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/museo_de_la_seda.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/calle_hospital_avenida_oeste.jpg",
        imagen5: "imagenes/imagenes-aventuras/valencia/avenida_oeste.jpg",
        imagen6: "imagenes/imagenes-aventuras/valencia/avenida_oeste_mercado_central.jpg",
        imagen7: "imagenes/imagenes-aventuras/valencia/mercado_central.jpg",
        video: "",
    },
    // Parada 18a: Mercado Central (Reto 22 ) (Párrafos: 701, 27, 361, 362, 363, 364)
    {
        id: "Av5-P-18a",
        tipo: "parada",
        parada: 28, // mapa número 18
        mapa_numero: 18,
        nombre: "Mercado Central",
        coordenadas: { lat: Number('39.473846'), lng: Number('-0.378332') },
        imagen: "imagenes/imagenes-aventuras/valencia/mercado_central.jpg",
    },
    // Parada 18b: Mercado Central 2 (Reto23Puzzle PZ-16) (Párrafos: 274-B)
    {
        id: "Av5-P-18b",
        tipo: "parada",
        parada: 29, // mapa número 18
        mapa_numero: 18,
        nombre: "Mercado Central",
        coordenadas: { lat: Number('39.473863'), lng: Number('-0.378355') },
        imagen: "imagenes/imagenes-aventuras/valencia/mercado_central.jpg",
    },
    // Tramo 18→19: Mercado Central → Lonja (Mercado de la Seda) (Párrafos: 155)
    {
        id: "Av5-TR-18-19",
        tipo: "tramo",
        tramo: 19, // De mapa número 18 a mapa número 19
        mapa_numero: "18→19",
        nombre: "Mercado Central → Lonja (Mercado de la Seda)",
        inicio: { lat: Number('39.473863'), lng: Number('-0.378355') },
        waypoints:
        [
            { lat: Number('39.474094'), lng: Number('-0.378519') },
        ],
        fin: { lat: Number('39.474220'), lng: Number('-0.378750') },
        imagen: "imagenes/imagenes-aventuras/valencia/mercado_central.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/lonja.jpg",
        video: "",
    },
    // Parada 19a: Lonja (Mercado de la Seda) 1 (Párrafos: 372, 373, 374)
    {
        id: "Av5-P-19a",
        tipo: "parada",
        parada: 30, // mapa número 19
        mapa_numero: 19,
        nombre: "Lonja (Mercado de la Seda)",
        coordenadas: { lat: Number('39.474220'), lng: Number('-0.378750') },
        imagen: "imagenes/imagenes-aventuras/valencia/lonja.jpg",
    },

    // Parada 19b: Lonja (Mercado de la Seda) Puerta de Los Pecados 1 (Reto 24) (Párrafos: 375, 376, 377, 378, 379)
    {
        id: "Av5-P-19b",
        tipo: "parada",
        parada: 31, // mapa número 19
        mapa_numero: 19,
        nombre: "Lonja (Mercado de la Seda)",
        coordenadas: { lat: Number('39.474170'), lng: Number('-0.378600') },
        imagen: "imagenes/imagenes-aventuras/valencia/lonja_puerta_pecados.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/lonja4.jpg",
    },

    // Parada 19c: Lonja (Mercado de la Seda) Puerta de Los Pecados 2 (Reto 25) (Párrafos: 380, 381)
    {
        id: "Av5-P-19c",
        tipo: "parada",
        parada: 32, // mapa número 19
        mapa_numero: 19,
        nombre: "Lonja (Mercado de la Seda)",
        coordenadas: { lat: Number('39.474160'), lng: Number('-0.378570') },
        imagen: "imagenes/imagenes-aventuras/valencia/lonja5.jpg",
    },
    // Parada 19d: Lonja (Mercado de la Seda) 2 (Párrafos: 140, 274-C, 24-B)
    {
        id: "Av5-P-19d",
        tipo: "parada",
        parada: 33, // mapa número 19
        mapa_numero: 19,
        nombre: "Lonja (Mercado de la Seda)",
        coordenadas: { lat: Number('39.474182'), lng: Number('-0.378555') },
        imagen: "imagenes/imagenes-aventuras/valencia/lonja.jpg",
    },
    // Tramo 19→20: Lonja (Mercado de la Seda) → Torres de Quart (Párrafos: 24-C)
    {
        id: "Av5-TR-19-20",
        tipo: "tramo",
        tramo: 20, // De mapa número 19 a mapa número 20
        mapa_numero: "19→20",
        nombre: "Lonja (Mercado de la Seda) → Torres de Quart",
        inicio: { lat: Number('39.474182'), lng: Number('-0.378555') },
        waypoints:
        [
            { lat: Number('39.474496'), lng: Number('-0.378897') },
            { lat: Number('39.474820'), lng: Number('-0.379382') },
            { lat: Number('39.474990'), lng: Number('-0.379805') },
            { lat: Number('39.475015'), lng: Number('-0.380250') },
            { lat: Number('39.475108'), lng: Number('-0.380966') },
            { lat: Number('39.475165'), lng: Number('-0.381361') },
            { lat: Number('39.475256'), lng: Number('-0.382065') },
            { lat: Number('39.475335'), lng: Number('-0.382667') },
            { lat: Number('39.475466'), lng: Number('-0.383468') },
            { lat: Number('39.475507'), lng: Number('-0.383747') },
            { lat: Number('39.475655'), lng: Number('-0.383760') },
            { lat: Number('39.475785'), lng: Number('-0.383746') },
            { lat: Number('39.475744'), lng: Number('-0.384067') },
            { lat: Number('39.475744'), lng: Number('-0.384067') },
        ],
        fin: { lat: Number('39.475797'), lng: Number('-0.384197') },
        imagen: "imagenes/imagenes-aventuras/valencia/lonja.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/torres_de_quart.jpg",
        video: "",
    },
    // Parada 20a: Torres de Quart 1 (Reto 26) (Párrafos: 571, 594, 572, 573)
    {
        id: "Av5-P-20a",
        tipo: "parada",
        parada: 34, // mapa número 20
        mapa_numero: 20,
        nombre: "Torres de Quart",
        coordenadas: { lat: Number('39.475797'), lng: Number('-0.384197') },
        imagen: "imagenes/imagenes-aventuras/valencia/torres_de_quart.jpg",
    },
    // Parada 20b: Torres de Quart 2 (Reto27Puzzle PZ-15) (Párrafos: 574, 575)
    {
        id: "Av5-P-20b",
        tipo: "parada",
        parada: 35, // mapa número 20
        mapa_numero: 20,
        nombre: "Torres de Quart",
        coordenadas: { lat: Number('39.475815'), lng: Number('-0.384196') },
        imagen: "imagenes/imagenes-aventuras/valencia/torres_de_quart.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/torres_quart_palleter.jpg",
    },
    // Tramo 20→21: Torres de Quart → Museo de Prehistoria y Etnología (Párrafos: 333, 27-D)
    {
        id: "Av5-TR-20-21",
        tipo: "tramo",
        tramo: 21, // De mapa número 20 a mapa número 21
        mapa_numero: "20→21",
        nombre: "Torres de Quart → Museo de Prehistoria y Etnología",
        inicio: { lat: Number('39.475815'), lng: Number('-0.384196') },
        waypoints:
        [
            { lat: Number('39.476076'), lng: Number('-0.384187') },
            { lat: Number('39.476395'), lng: Number('-0.384116') },
            { lat: Number('39.476741'), lng: Number('-0.384061') },
            { lat: Number('39.477122'), lng: Number('-0.384009') },
            { lat: Number('39.477476'), lng: Number('-0.383943') },
            { lat: Number('39.477821'), lng: Number('-0.383860') },
            { lat: Number('39.478149'), lng: Number('-0.383801') },
            { lat: Number('39.478190'), lng: Number('-0.383774') },
            { lat: Number('39.478242'), lng: Number('-0.383562') },
        ],
        fin: { lat: Number('39.478248'), lng: Number('-0.383117') },
        imagen: "imagenes/imagenes-aventuras/valencia/torres_de_quart.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/torres_quart_guillem_castro.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/museo_prehistoria_far.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/museo_prehistoria_close.jpg",
        imagen5: "imagenes/imagenes-aventuras/valencia/museo_prehistoria_front.jpg",
        video: "",
    },
    // Parada 21/22: Museo de prehistoria y Etnología (Párrafos: 565, 566)
    {
        id: "Av5-P-21y22",
        tipo: "parada",
        parada: 36, // mapa números 21/22
        mapa_numero: "21/22",
        nombre: "Museo de Prehistoria y Etnología",
        coordenadas: { lat: Number('39.478248'), lng: Number('-0.383117') },
        imagen: "imagenes/imagenes-aventuras/valencia/museo_prehistoria_front.jpg",
    },
    // Tramo 21/22→23: Museo de Prehistoria y Etnología → Iglesia de la Milagrosa (Párrafos: 567, 34-B)
    {
        id: "Av5-TR-21y22-23",
        tipo: "tramo",
        tramo: 22, // De mapa número 21/22 a mapa número 23
        mapa_numero: "21/22→23",
        nombre: "Museo de Prehistoria y Etnología → Iglesia de la Milagrosa",
        inicio: { lat: Number('39.478248'), lng: Number('-0.383117') },
        waypoints:
        [
            { lat: Number('39.478208'), lng: Number('-0.382867') },
        ],
        fin: { lat: Number('39.478176'), lng: Number('-0.382630') },
        imagen: "imagenes/imagenes-aventuras/valencia/museo_prehistoria_front.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/iglesia_de_la_milagrosa.jpg",
        video: "",
    },
    // Parada 23: Iglesia de la Milagrosa (Reto 28) (Párrafos: 568, 127, 569)
    {
        id: "Av5-P-23",
        tipo: "parada",
        parada: 37, // mapa número 23
        mapa_numero: 23,
        nombre: "Iglesia de la Milagrosa",
        coordenadas: { lat: Number('39.478176'), lng: Number('-0.382630') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_de_la_milagrosa.jpg",
        imagenes_idioma: ["arquitectura-gotica", "arquitectura-detalles", "arquitectura-detalles-2", "arquitectura-iglesia", "arquitectura-iglesias"],
    },
    // Tramo 23→24: Iglesia de la Milagrosa → Instituto Valenciano de Arte Moderno (IVAM) (Párrafos: 564, 563-B)
    {
        id: "Av5-TR-23-24",
        tipo: "tramo",
        tramo: 23, // De mapa número 23 a mapa número 24
        mapa_numero: "23→24",
        nombre: "Iglesia de la Milagrosa → Instituto Valenciano de Arte Moderno (IVAM)",
        inicio: { lat: Number('39.478176'), lng: Number('-0.382630') },
        waypoints:
        [
            { lat: Number('39.478208'), lng: Number('-0.382867') },
            { lat: Number('39.478248'), lng: Number('-0.383117') },
            { lat: Number('39.478242'), lng: Number('-0.383562') },
            { lat: Number('39.478190'), lng: Number('-0.383774') },
            { lat: Number('39.478149'), lng: Number('-0.383801') },
            { lat: Number('39.478360'), lng: Number('-0.383771') },
            { lat: Number('39.479042'), lng: Number('-0.383543') },
            { lat: Number('39.479177'), lng: Number('-0.383504') },
            { lat: Number('39.479572'), lng: Number('-0.383345') },
            { lat: Number('39.479915'), lng: Number('-0.383198') },
            { lat: Number('39.480048'), lng: Number('-0.383156') },
        ],
        fin: { lat: Number('39.480042'), lng: Number('-0.382967') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_de_la_milagrosa.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/museo_prehistoria_front.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/museo_prehistoria_close.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/museo_prehistoria_guillem_castro.jpg",
        imagen5: "imagenes/imagenes-aventuras/valencia/ivam.jpg",
        video: "",
    },
    // Parada 24: Instituto Valenciano de Arte Moderno (IVAM) (Párrafos: 4)
    {
        id: "Av5-P-24",
        tipo: "parada",
        parada: 38, // mapa número 24
        mapa_numero: 24,
        nombre: "Instituto Valenciano de Arte Moderno (IVAM)",
        coordenadas: { lat: Number('39.480042'), lng: Number('-0.382967') },
        imagen: "imagenes/imagenes-aventuras/valencia/ivam.jpg",
    },
    // Tramo 24→1: Instituto Valenciano de Arte Moderno (IVAM)  → Torres de Serranos Final (Párrafos: 2-C)
    {
        id: "Av5-TR-24-1",
        tipo: "tramo",
        tramo: 24, // De mapa número 24 a mapa número 1
        mapa_numero: "24→1",
        nombre: "Instituto Valenciano de Arte Moderno (IVAM) → Torres de Serranos",
        inicio: { lat: Number('39.480042'), lng: Number('-0.382967') },
        waypoints:
        [
            { lat: Number('39.480048'), lng: Number('-0.383156') },
            { lat: Number('39.480485'), lng: Number('-0.383053') },
            { lat: Number('39.480793'), lng: Number('-0.382270') },
            { lat: Number('39.481280'), lng: Number('-0.380776') },
            { lat: Number('39.481494'), lng: Number('-0.380138') },
            { lat: Number('39.481355'), lng: Number('-0.379496') },
            { lat: Number('39.481286'), lng: Number('-0.379359') },
            { lat: Number('39.481289'), lng: Number('-0.379131') },
            { lat: Number('39.481059'), lng: Number('-0.378902') },
            { lat: Number('39.480927'), lng: Number('-0.378486') },
            { lat: Number('39.480664'), lng: Number('-0.377978') },
            { lat: Number('39.480266'), lng: Number('-0.377288') },
            { lat: Number('39.479902'), lng: Number('-0.376643') },
            { lat: Number('39.479711'), lng: Number('-0.376320') },
            { lat: Number('39.479535'), lng: Number('-0.376478') },
            { lat: Number('39.479427'), lng: Number('-0.376588') },
            { lat: Number('39.479180'), lng: Number('-0.376294') },
            { lat: Number('39.479036'), lng: Number('-0.376007') },
            { lat: Number('39.478884'), lng: Number('-0.376185') },
        ],
        fin: {  lat: Number('39.478590'), lng: Number('-0.376330') },
        imagen: "imagenes/imagenes-aventuras/valencia/ivam.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_de_las_artes.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/ivam_serranos_1.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/puente_san_jose.jpg",
        imagen5: "imagenes/imagenes-aventuras/valencia/ivam_serranos_2.jpg",
        imagen6: "imagenes/imagenes-aventuras/valencia/ivam_serranos_3.jpg",
        imagen7: "imagenes/imagenes-aventuras/valencia/ivam_serranos_4.jpg",
        imagen8: "imagenes/imagenes-aventuras/valencia/ivam_serranos_5.jpg",
        imagen9: "imagenes/imagenes-aventuras/valencia/torres_de_serranos_front.jpg",
        imagen10: "imagenes/imagenes-aventuras/valencia/00_torres_de_serranos_back.jpg",
        video: "",
    },
    // Parada 1b: FINAL: Torres de Serranos Final (Reto35Puzzle PZ-05) (Párrafos: 475, 503, 507, 526)
    {
        id: "Av5-P-1b",
        tipo: "parada",
        parada: 39, // mapa número 1
        mapa_numero: 1,
        nombre: "Torres de Serranos",
        coordenadas: { lat: Number('39.478590'), lng: Number('-0.376330') },
        imagen: "imagenes/imagenes-aventuras/valencia/00_torres_de_serranos_back.jpg",
        imagenes_idioma: ["murallas-valencia", "arquitectura-defensiva", "arquitectura-civil", "muralla-construccion-partes"],
    },
    ]
  },
  AventuraFallas: {
      coordenadas: [
    // poner las coordenadas específicas de los puntos a visitar del mapa.
    {
        tipo: "referencia",
        id: "REF-1",
        mapa_numero: 1,
        dibujo: "torres-serranos",
        nombre: "Torres de Serranos",
        imagen: "imagenes/imagenes-aventuras/valencia/00_torres_de_serranos_back.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-2",
        mapa_numero: 2,
        coordenadas: { lat: Number('39.479770'), lng: Number('-0.375780') },
        dibujo: null,
        nombre: "Puente de Serranos (Plaza de la Crida)",
        imagen: "imagenes/imagenes-aventuras/valencia/torres_de_serranos_front.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-3",
        mapa_numero: 3,
        dibujo: "puente-serranos",
        nombre: "Puente de Serranos",
        imagen: "imagenes/imagenes-aventuras/valencia/puente_serranos_3.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-4",
        mapa_numero: 4,
        dibujo: "calle-muro-santa-ana-av1",
        nombre: "Calle Muro de Santa Ana",
        imagen: "imagenes/imagenes-aventuras/valencia/calle_muro_santa_ana.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-5",
        mapa_numero: 5,
        dibujo: "iglesia-san-lorenzo",
        nombre: "Iglesia de San Lorenzo",
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_lorenzo.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-6",
        mapa_numero: 6,
        dibujo: "plaza-virgen",
        nombre: "Plaza de la Virgen",
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_de_la_virgen.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-7",
        mapa_numero: 7,
        dibujo: "basilica",
        nombre: "Real Basílica de Nuestra Señora de los Desamparados",
        imagen: "imagenes/imagenes-aventuras/valencia/basilica_almoina.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-8",
        mapa_numero: 8,
        dibujo: "miguelete",
        nombre: "Catedral de València (Torre del Miguelete)",
        imagen: "imagenes/imagenes-aventuras/valencia/puerta_barroca_catedral_miguelete.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-9",
        mapa_numero: 9,
        dibujo: "catedral-barroca",
        nombre: "Catedral de València (Puerta Barroca)",
        imagen: "imagenes/imagenes-aventuras/valencia/puerta_barroca_catedral_miguelete.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-10",
        mapa_numero: 10,
        dibujo: "plaza-reina",
        nombre: "Plaza de la Reina",
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_reina_3.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-11",
        mapa_numero: 11,
        dibujo: "iglesia-y-torre-santa-catalina",
        nombre: "Torre de Santa Catalina",
        imagen: "imagenes/imagenes-aventuras/valencia/torre_santa_catalina.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-12",
        mapa_numero: 12,
        dibujo: "plaza-ayuntamiento",
        nombre: "Plaza del Ayuntamiento",
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_del_ayuntamiento.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-13",
        mapa_numero: 13,
        dibujo: "ayuntamiento",
        nombre: "Ayuntamiento de València",
        imagen: "imagenes/imagenes-aventuras/valencia/ayuntamiento.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-14",
        mapa_numero: 14,
        dibujo: "correos",
        nombre: "Palacio de Comunicaciones (Correos)",
        imagen: "imagenes/imagenes-aventuras/valencia/correos.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-15",
        mapa_numero: 15,
        dibujo: "edificio-suay-la-equitativa",
        nombre: "Edificio Suay",
        imagen: "imagenes/imagenes-aventuras/valencia/edificio_suay.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-16",
        mapa_numero: 16,
        dibujo: "mercado-central",
        nombre: "Mercado Central",
        imagen: "imagenes/imagenes-aventuras/valencia/mercado_central.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-17",
        mapa_numero: 17,
        dibujo: "iglesia-san-juan-del-mercado-plaza-del-mercado",
        nombre: "Real Parroquia de los Santos Juanes (San Juan del Mercado)",
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_juan_del_mercado.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-18",
        mapa_numero: 18,
        dibujo: "lonja",
        nombre: "Lonja de la Seda",
        imagen: "imagenes/imagenes-aventuras/valencia/lonja.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-19",
        mapa_numero: 19,
        dibujo: "plaza-doctor-lopez-collado",
        nombre: "Plaza del Doctor López Collado",
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_collado.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-20",
        mapa_numero: 20,
        dibujo: "plaza-negrito",
        nombre: "Plaza del Negrito",
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_negrito.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-21",
        mapa_numero: 21,
        dibujo: "calle-caballeros",
        nombre: "Calle Caballeros",
        imagen: "imagenes/imagenes-aventuras/valencia/calle_caballeros.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-22",
        mapa_numero: 22,
        dibujo: "palacio-generalitat",
        nombre: "Palacio de la Generalitat Valenciana",
        imagen: "imagenes/imagenes-aventuras/valencia/palau_de_la_generalitat.jpg"
    },
    // ────-------------------------------------------------
// coordenadas completas Aventura Fallas //
    // Parada 1a: Torres de Serranos (start) (Reto 3) (Párrafos: 223, 226, 228)
    {
        id: "AvFallas-P-1a",
        tipo: "inicio",
        parada: 3, // mapa número 1
        mapa_numero: 1,
        nombre: "Torres de Serranos (start)",
        coordenadas: { lat: Number('39.478760'), lng: Number('-0.376260') },
        imagen: "imagenes/imagenes-aventuras/valencia/00_torres_de_serranos_back.jpg",
        imagenes_idioma: ["murallas-valencia", "arquitectura-defensiva", "arquitectura-civil", "muralla-construccion-partes"],
    },

    // Tramo 1→2: Torres de Serranos → Plaza de la Crída (Torres de Serranos Front)(Párrafos: 229, 129, 593, 129-B, 471, 5, 607, 626, 629, 697, 698, 118, 130, 666, 696, 131, 132, 133, 134, 135)
    {
        id: "AvFallas-TR-1-2",
        tipo: "tramo",
        tramo: 1, // De mapa número 1 a mapa número 2
        mapa_numero: "1→2",
        nombre: "Torres de Serranos → Plaza de la Crida",
        inicio: { lat: Number('39.478760'), lng: Number('-0.376260') },
         waypoints: [
            { lat: Number('39.479050'), lng: Number('-0.376130') },
            { lat: Number('39.479341'), lng: Number('-0.376408') },
            { lat: Number('39.479500'), lng: Number('-0.376210') },
            { lat: Number('39.479430'), lng: Number('-0.375970') }
        ],
        fin: { lat: Number('39.479590'), lng: Number('-0.375830') },
        imagen: "imagenes/imagenes-aventuras/valencia/00_torres_de_serranos_back.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/torres_de_serranos_front.jpg",
        video: "",
    },
    // Parada 2: Plaza de la Crída (Torres de Serranos Front) (Reto 4) (Párrafos: 137, 126, 141, 470, 404, 138, 139, 153, 233)
    {
        id: "AvFallas-P-2",
        tipo: "parada",
        parada: 4, // mapa número 2
        mapa_numero: 2,
        nombre: "Plaza de la Crida",
        coordenadas: { lat: Number('39.479590'), lng: Number('-0.375830') },
        imagen: "imagenes/imagenes-aventuras/valencia/torres_de_serranos_front.jpg",
    },
    // Tramo 2→3: Plaza de la Crída (Torres de Serranos Front) → Centro Puente de Serranos 1 (Párrafos: 230, 5-C)
    {
        id: "AvFallas-TR-2-3",
        tipo: "tramo",
        tramo: 2, // De mapa número 2 a mapa número 3
        mapa_numero: "2→3",
        nombre: "Plaza de la Crida → Puente de Serranos",
        inicio: { lat: Number('39.479590'), lng: Number('-0.375830') },
        waypoints:
        [
            { lat: Number('39.480260'), lng: Number('-0.375530') },
        ],
        fin: { lat: Number('39.480620'), lng: Number('-0.375350') },
        imagen: "imagenes/imagenes-aventuras/valencia/torres_de_serranos_front.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_serranos_2.jpg",
        imagen3:"imagenes/imagenes-aventuras/valencia/puente_serranos.jpg",
        video: "",
    },
    // Parada 3: Centro Puente Serranos (Párrafos: 231, 234, 235, 148, 480, 240, 638)
    {
        id: "AvFallas-P-3",
        tipo: "parada",
        parada: 5, // mapa número 3
        mapa_numero: 3,
        nombre: "Puente Serranos",
        coordenadas: { lat: Number('39.480620'), lng: Number('-0.375350') },
        imagen: "imagenes/imagenes-aventuras/valencia/puente_serranos.jpg",
        imagenes_idioma: ["soldado-cristiano", "castillofuegos-partes"],
    },
    // Tramo 3→4: Puente de Serranos → Calle Muro de Santa Ana (Párrafos: 81, 7-D)
    {
        id: "AvFallas-TR-3-4",
        tipo: "tramo",
        tramo: 3, // De mapa número 3 a mapa número 4
        mapa_numero: "3→4",
        nombre: "Puente de Serranos → Calle Muro de Santa Ana",
        inicio: { lat: Number('39.480620'), lng: Number('-0.375350') },
        waypoints: [
            { lat: Number('39.479590'), lng: Number('-0.375830') },
            { lat: Number('39.479390'), lng: Number('-0.375200') },
            { lat: Number('39.479130'), lng: Number('-0.374760') },
            { lat: Number('39.478860'), lng: Number('-0.374900') },
            { lat: Number('39.478860'), lng: Number('-0.374700') },
        ],
        fin: { lat: Number('39.478660'), lng: Number('-0.374700') },
        imagen: "imagenes/imagenes-aventuras/valencia/torres_de_serranos_front.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/calle_muro_santa_ana.jpg",
        video: "",
    },
    // Parada 4: calle Muro Santa Ana (Reto 5) (Párrafos: 68)
    {
        id: "AvFallas-P-4",
        tipo: "parada",
        parada: 6, // mapa número 4
        mapa_numero: 4,
        nombre: "Calle Muro de Santa Ana",
        coordenadas: { lat: Number('39.478660'), lng: Number('-0.374700') },
        imagen: "imagenes/imagenes-aventuras/valencia/calle_muro_santa_ana.jpg",
    },
    // Tramo 4→5: Calle Muro de Santa Ana → Iglesia de San Lorenzo (Párrafos: 156, 682-B, 8-B)
    {
        id: "AvFallas-TR-4-5",
        tipo: "tramo",
        tramo: 4, // De mapa número 4 a mapa número 5
        mapa_numero: "4→5",
        nombre: "Calle Muro de Santa Ana → Iglesia de San Lorenzo",
        inicio: { lat: Number('39.478660'), lng: Number('-0.374700') },
        waypoints: [
            { lat: Number('39.478210'), lng: Number('-0.374790') },
        ],
        fin: { lat: Number('39.477820'), lng: Number('-0.374870') },
        imagen: "imagenes/imagenes-aventuras/valencia/calle_muro_santa_ana.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/cortes_valencianas.jpg",
        video: "",
    },
    // Parada 5: Iglesia de San Lorenzo (Reto 6) (Párrafos: 684, 157, 683)
    {
        id: "AvFallas-P-5",
        tipo: "parada",
        parada: 7, // mapa número 5
        mapa_numero: 5,
        nombre: "Iglesia de San Lorenzo",
        coordenadas: { lat: Number('39.477820'), lng: Number('-0.374870') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_lorenzo.jpg",
    },
    // Tramo 5→6: Iglesia de San Lorenzo → Plaza de la Virgen (Párrafos: 159, 10)
    {
        id: "AvFallas-TR-5-6",
        tipo: "tramo",
        tramo: 5, // De mapa número 5 a mapa número 6
        mapa_numero: "5→6",
        nombre: "Iglesia de San Lorenzo → Plaza de la Virgen",
        inicio: { lat: Number('39.477820'), lng: Number('-0.374870') },
        waypoints: [
            { lat: Number('39.477200'), lng: Number('-0.375030') },
        ],
        fin: { lat: Number('39.476610'), lng: Number('-0.375160') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_lorenzo.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/plaza_de_la_virgen.jpg",
        video: "",
    },
    // Parada 6a: Plaza de la Virgen (Reto 7) (Párrafos: 466, 467)
    {
        id: "AvFallas-P-6a",
        tipo: "parada",
        parada: 8, // mapa número 6
        mapa_numero: 6,
        nombre: "Plaza de la Virgen",
        coordenadas: { lat: Number('39.476620'), lng: Number('-0.375240') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_de_la_virgen.jpg",
        imagen2:"",
        imagenes_idioma: ["arquitectura-gotica", "arquitectura-detalles", "arquitectura-detalles-2", "arquitectura-iglesia", "arquitectura-iglesias"],
    },
    // Parada 6b: Plaza de la Virgen 2 (Ofrenda) (Párrafos: 469, 473, 474, 62, 146, 10-B)
    {
        id: "AvFallas-P-6b",
        tipo: "parada",
        parada: 9, // mapa número 6
        mapa_numero: 6,
        nombre: "Plaza de la Virgen",
        coordenadas: { lat: Number('39.476570'), lng: Number('-0.375240') },
        imagen: "imagenes/imagenes-aventuras/valencia/ofrenda_virgen_back.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/ofrenda_virgen_front.jpg",
        imagenes_idioma: ["fallero", "fallera"],
    },
    // Parada 7: Plaza de la Virgen 3 (Basílica) (Reto8Puzzle PZ-01) (Párrafos: 451, 452, 160)
    {
        id: "AvFallas-P-7",
        tipo: "parada",
        parada: 10, // mapa número 7
        mapa_numero: 7,
        nombre: "Plaza de la Virgen",
        coordenadas: { lat: Number('39.476560'), lng: Number('-0.375160') },
        imagen: "imagenes/imagenes-aventuras/valencia/ofrenda_virgen_front.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/ofrenda_virgen_back.jpg",
    },
    // Tramo 7→8: Plaza de la Virgen → Torre del Miguelete (Párrafos: 161, 477-B, 147, 141, 150, 426, 12-B)
                {
                    id: "AvFallas-TR-7-8",
                    dibujos: ["catedral-puerta-gotica"],
                    tipo: "tramo",
                    tramo: 6, // De mapa número 7 a mapa número 8
                    mapa_numero: "7→8",
                    nombre: "Plaza de la Virgen → Torre del Miguelete",
                    inicio: { lat: Number('39.476560'), lng: Number('-0.375160') },
                    waypoints:
                    [
                      { lat: Number('39.476490'), lng: Number('-0.375050') },
                      { lat: Number('39.476310'), lng: Number('-0.375060') },
                      { lat: Number('39.476080'), lng: Number('-0.375070') },
                      { lat: Number('39.476040'), lng: Number('-0.375150') },
                        { lat: Number('39.476000'), lng: Number('-0.375220') },
                        { lat: Number('39.475800'), lng: Number('-0.375390') },
                        { lat: Number('39.475580'), lng: Number('-0.375560') },
                        { lat: Number('39.475410'), lng: Number('-0.375690') },
                        { lat: Number('39.475260'), lng: Number('-0.375790') },
                    ],
                    fin: { lat: Number('39.475220'), lng: Number('-0.375650') },
                    imagen: "imagenes/imagenes-aventuras/valencia/puerta_gotica_catedral_2.jpg",
                    imagen2: "imagenes/imagenes-aventuras/valencia/puerta_barroca_catedral_miguelete.jpg",
                    video: ""
                },
                // Parada 8a: Torre del Miguelete (Reto 9) (Párrafos: 427)
                {
                    id: "AvFallas-P-8a",
                    tipo: "parada",
                    parada: 11, // mapa número 8
                    mapa_numero: 8,
                    nombre: "Torre del Miguelete",
                    coordenadas: { lat: Number('39.475220'), lng: Number('-0.375650') },
                    imagen: "imagenes/imagenes-aventuras/valencia/puerta_barroca_catedral_miguelete.jpg",
                },
               // Parada 8b: Torre del Miguelete 2 (Reto 10) (Párrafos: 428)
                {
                    id: "AvFallas-P-8b",
                    tipo: "parada",
                    parada: 12, // mapa número 8
                    mapa_numero: 8,
                    nombre: "Torre del Miguelete",
                    coordenadas: { lat: Number('39.475230'), lng: Number('-0.375670') },
                    imagen: "imagenes/imagenes-aventuras/valencia/puerta_barroca_catedral_miguelete.jpg",
                },

                // Parada 9a: Puerta de los Hierros (Barroca) de la Catedral de Valencia (Párrafos: 216, 13-C, 432, 141)
                {
                    id: "AvFallas-P-9a",
                    tipo: "parada",
                    parada: 13, // mapa número 9
                    mapa_numero: 9,
                    nombre: "Puerta de los Hierros (Barroca) de la Catedral de València",
                    coordenadas: { lat: Number('39.475204'), lng: Number('-0.375543') },
                    imagen: "imagenes/imagenes-aventuras/valencia/puerta_barroca_catedral_miguelete.jpg",
                },
                // Parada 9b: Puerta de los Hierros (Barroca) de la Catedral de Valencia (Párrafos: 163, 164, 165, 166, 167)
                {
                    id: "AvFallas-P-9b",
                    tipo: "parada",
                    parada: 14, // mapa número 9
                    mapa_numero: 9,
                    nombre: "Puerta de los Hierros (Barroca) de la Catedral de València",
                    coordenadas: { lat: Number('39.475180'), lng: Number('-0.375505') },
                    imagen: "imagenes/imagenes-aventuras/valencia/puerta_barroca_catedral_miguelete.jpg",
                    imagenes_idioma: ["fallero", "fallera"],
                },
                // Tramo 9→11: Puerta de los Hierros (Barroca) de la Catedral de Valencia → Torre Barroca de Santa Catalina (Párrafos: 21-D, 694, 14-B, 307, 699)
                {
                    id: "AvFallas-TR-9-11",
                    tipo: "tramo",
                    tramo: 7, // De mapa número 9 a mapa número 11, pasando por mapa número 10
                    mapa_numero: "9→10→11",
                    nombre: "Puerta de los Hierros (Barroca) de la Catedral de València → Torre Barroca de Santa Catalina",
                    inicio: { lat: Number('39.475180'), lng: Number('-0.375505') },
                    waypoints:
                    [
                        { lat: Number('39.475170'), lng: Number('-0.375490') },
                        { lat: Number('39.474960'), lng: Number('-0.375590') },
                        { lat: Number('39.474870'), lng: Number('-0.375630') },
                        { lat: Number('39.474770'), lng: Number('-0.375650') },
                        { lat: Number('39.474600'), lng: Number('-0.375700') },
                        { lat: Number('39.474370'), lng: Number('-0.375740') },
                        { lat: Number('39.474210'), lng: Number('-0.375730') },
                        { lat: Number('39.474000'), lng: Number('-0.375720') },
                    ],
                    fin: { lat: Number('39.473830'), lng: Number('-0.375710') },
                    imagen: "imagenes/imagenes-aventuras/valencia/puerta_barroca_catedral_miguelete.jpg",
                    imagen2: "imagenes/imagenes-aventuras/valencia/plaza_reina_2.jpg",
                    imagen3: "imagenes/imagenes-aventuras/valencia/torre_santa_catalina.jpg",
                    video: ""
                },
                // Parada 11: Torre Barroca de Santa Catalina (Reto11Puzzle PZ-17) (Párrafos: 169, 419, 15-D, 420, 425, 141)
                {
                    id: "AvFallas-P-11",
                    tipo: "parada",
                    parada: 15, // mapa número 11
                    mapa_numero: 11,
                    nombre: "Torre Barroca de Santa Catalina",
                    coordenadas: { lat: Number('39.473830'), lng: Number('-0.375710') },
                    imagen: "imagenes/imagenes-aventuras/valencia/torre_santa_catalina.jpg",
                },
                // Tramo 11→12: Torre Barroca de Santa Catalina → Plaza del Ayuntamiento (Párrafos: 170, 20)
    {
        id: "AvFallas-TR-11-12",
        tipo: "tramo",
        tramo: 8, // De mapa número 11 a mapa número 12
        mapa_numero: "11→12",
        nombre: "Torre Barroca de Santa Catalina → Plaza del Ayuntamiento",
        inicio: { lat: Number('39.473830'), lng: Number('-0.375710') },
        waypoints: [
            { lat: Number('39.473740'), lng: Number('-0.375660') },
            { lat: Number('39.473420'), lng: Number('-0.375920') },
            { lat: Number('39.473020'), lng: Number('-0.376220') },
            { lat: Number('39.472470'), lng: Number('-0.376630') },
            { lat: Number('39.472120'), lng: Number('-0.376760') },
            { lat: Number('39.471440'), lng: Number('-0.376890') },
        ],
        fin: { lat: Number('39.470560'), lng: Number('-0.376770') },
        imagen: "imagenes/imagenes-aventuras/valencia/torre_santa_catalina.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/calle_san_vicente_2.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/plaza_del_ayuntamiento.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/fallas_1.jpg",
        video: "",
    },
    // Parada 12a: Plaza del Ayuntamiento (Párrafos: 263, 346, 143)
    {
        id: "AvFallas-P-12a",
        tipo: "parada",
        parada: 16, // mapa número 12
        mapa_numero: 12,
        nombre: "Plaza del Ayuntamiento",
        coordenadas: { lat: Number('39.470560'), lng: Number('-0.376770') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_del_ayuntamiento.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/fallas_3.jpg",
    },
    // Parada 12b: Plaza del Ayuntamiento 2 (Mascletà) (Párrafos: 171, 172, 173, 174, 175, 176, 177, 178, 179, 180, 181)
    {
        id: "AvFallas-P-12b",
        tipo: "parada",
        parada: 17, // mapa número 12
        mapa_numero: 12,
        nombre: "Plaza del Ayuntamiento",
        coordenadas: { lat: Number('39.470567'), lng: Number('-0.376732') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_del_ayuntamiento.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/fallas_castillo.jpg",
        imagenes_idioma: ["mascletafuegos-partes"],
    },
    // Tramo 12→13: Plaza del Ayuntamiento → Edificio del Ayuntamiento de València (Párrafos: 187, 332, 334, 340, 3-C)
    {
        id: "AvFallas-TR-12-13",
        tipo: "tramo",
        tramo: 9, // De mapa número 12 a mapa número 13
        mapa_numero: "12→13",
        nombre: "Plaza del Ayuntamiento → Edificio del Ayuntamiento de València",
        inicio: { lat: Number('39.470560'), lng: Number('-0.376770') },
        waypoints: [
            { lat: Number('39.470070'), lng: Number('-0.376810') },
        ],
        fin: { lat: Number('39.469710'), lng: Number('-0.376930') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_del_ayuntamiento.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/ayuntamiento.jpg",
        video: "",
    },
    // Parada 13a: Edificio del Ayuntamiento (reto 12) (Párrafos: 336, 337, 144, 338)
    {
        id: "AvFallas-P-13a",
        tipo: "parada",
        parada: 18, // mapa número 13
        mapa_numero: 13,
        nombre: "Edificio del Ayuntamiento",
        coordenadas: { lat: Number('39.469710'), lng: Number('-0.376930') },
        imagen: "imagenes/imagenes-aventuras/valencia/ayuntamiento.jpg",
    },
    // Parada 13b: Edificio del Ayuntamiento 2 (Creación de una Falla) (Párrafos: 182, 183, 184, 185)
    {
        id: "AvFallas-P-13b",
        tipo: "parada",
        parada: 19, // mapa número 13
        mapa_numero: 13,
        nombre: "Edificio del Ayuntamiento",
        coordenadas: { lat: Number('39.469610'), lng: Number('-0.376870') },
        imagen: "imagenes/imagenes-aventuras/valencia/ayuntamiento.jpg",
        imagenes_idioma: ["falla-partes"],
    },
    // Tramo 13→14: Edificio del Ayuntamiento → Palacio de Comunicaciones (Correos) (Párrafos: 188)
    {
        id: "AvFallas-TR-13-14",
        tipo: "tramo",
        tramo: 10, // De mapa número 13 a mapa número 14
        mapa_numero: "13→14",
        nombre: "Edificio del Ayuntamiento → Palacio de Comunicaciones (Correos)",
        inicio: { lat: Number('39.469610'), lng: Number('-0.376870') },
        waypoints: [
            { lat: Number('39.469409'), lng: Number('-0.376853') },
            { lat: Number('39.469365'), lng: Number('-0.376608') },
            { lat: Number('39.469330'), lng: Number('-0.376148') },
            { lat: Number('39.469358'), lng: Number('-0.376060') },
            { lat: Number('39.469224'), lng: Number('-0.375661') },
        ],
        fin: { lat: Number('39.469420'), lng: Number('-0.375590') },
        imagen: "imagenes/imagenes-aventuras/valencia/ayuntamiento.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/correos.jpg",
        video: "",
    },
    // Parada 14: Palacio de Comunicaciones (Correos) (Reto 13) (Párrafos: 343, 344)
    {
        id: "AvFallas-P-14",
        tipo: "parada",
        parada: 20, // mapa número 14
        mapa_numero: 14,
        nombre: "Palacio de Comunicaciones - Correos",
        coordenadas: { lat: Number('39.469420'), lng: Number('-0.375590') },
        imagen: "imagenes/imagenes-aventuras/valencia/correos.jpg",
    },

    // Parada 15: Edificio Suay - La Equitativa (Reto 14) (Párrafos: 693-C, 455, 693-B)
    {
        id: "AvFallas-P-15",
        tipo: "parada",
        parada: 21, // mapa número 15
        mapa_numero: 15,
        nombre: "Edificio Suay - La Equitativa",
        coordenadas: { lat: Number('39.469420'), lng: Number('-0.375590') },
        imagen: "imagenes/imagenes-aventuras/valencia/edificio_suay.jpg",
    },
    // Tramo 15→16: Edificio Suay - La Equitativa → Mercado Central (Párrafos: 189)
    {
        id: "AvFallas-TR-15-16",
        tipo: "tramo",
        tramo: 11, // De mapa número 15 a mapa número 16
        mapa_numero: "15→16",
        nombre: "Edificio Suay - La Equitativa → Mercado Central",
        inicio: { lat: Number('39.469610'), lng: Number('-0.375680') },
        waypoints: [
            { lat: Number('39.470272'), lng: Number('-0.375873') },
            { lat: Number('39.470873'), lng: Number('-0.376283') },
            { lat: Number('39.471367'), lng: Number('-0.376599') },
            { lat: Number('39.471985'), lng: Number('-0.376745') },
            { lat: Number('39.472272'), lng: Number('-0.376792') },
            { lat: Number('39.472260'), lng: Number('-0.376911') },
            { lat: Number('39.472790'), lng: Number('-0.377313') },
            { lat: Number('39.473489'), lng: Number('-0.377999') },
        ],
        fin: { lat: Number('39.473770'), lng: Number('-0.378320') },
        imagen: "imagenes/imagenes-aventuras/valencia/edificio_suay.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/mercado_central.jpg",
        video: "",
    },
    // Parada 16: Mercado central (Reto 15) (Párrafos: 701, 23-C, 361, 362, 363, 190, 364)
    {
        id: "AvFallas-P-16",
        tipo: "parada",
        parada: 22, // mapa número 16
        mapa_numero: 16,
        nombre: "Mercado Central",
        coordenadas: { lat: Number('39.473770'), lng: Number('-0.378320') },
        imagen: "imagenes/imagenes-aventuras/valencia/mercado_central.jpg",
    },
    // Tramo 16→17: Mercado Central → Iglesia de los Santos Juanes (Párrafos: 463)
    {
        id: "AvFallas-TR-16-17",
        tipo: "tramo",
        tramo: 12, // De mapa número 16 a mapa número 17
        mapa_numero: "16→17",
        nombre: "Mercado Central → Iglesia de los Santos Juanes o San Juan del Mercado",
        inicio: { lat: Number('39.473770'), lng: Number('-0.378320') },
        waypoints: [
            { lat: Number('39.474080'), lng: Number('-0.378620') },
        ],
        fin: { lat: Number('39.474250'), lng: Number('-0.378950') },
        imagen: "imagenes/imagenes-aventuras/valencia/mercado_central.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/iglesia_san_juan_del_mercado.jpg",
        video: "",
    },

    // Parada 17a: Iglesia de los Santos Juanes o San Juan del Mercado 1 (Reto 16) (Párrafos: 365, 366)
    {
        id: "AvFallas-P-17a",
        dibujos: ["san-juan-del-mercado-principal"],
        tipo: "parada",
        parada: 23, // mapa número 17
        mapa_numero: 17,
        nombre: "Iglesia de los Santos Juanes (San Juan del Mercado)",
        coordenadas: { lat: Number('39.474250'), lng: Number('-0.378950') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_juan_del_mercado.jpg",
    },

    // Parada 17b: Iglesia de los Santos Juanes 2 (San Juan del Mercado) (Reto 17) (Párrafos: 368, 367)
    {
        id: "AvFallas-P-17b",
        tipo: "parada",
        parada: 24, // mapa número 17
        mapa_numero: 17,
        nombre: "Iglesia de los Santos Juanes (San Juan del Mercado)",
        coordenadas: { lat: Number('39.474240'), lng: Number('-0.378890') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_juan_del_mercado.jpg",
    },
    // Tramo 17→18: Iglesia Santos Juanes (San Juan del Mercado) → Lonja de Valencia (Mercado de la Seda) (Párrafos: 369, 27)
    {
        id: "AvFallas-TR-17-18",
        tipo: "tramo",
        tramo: 13, // De mapa número 17 a mapa número 18
        mapa_numero: "17→18",
        nombre: "Iglesia Santos Juanes → Lonja de València (Mercado de la Seda)",
        inicio: { lat: Number('39.474240'), lng: Number('-0.378890') },
        waypoints: [],
        fin: { lat: Number('39.474220'), lng: Number('-0.378750') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_juan_del_mercado.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/lonja.jpg",
        video: "",
    },
    // Parada 18a: Lonja (Mercado de la Seda) historia (Reto18Puzzle PZ-04) (Párrafos: 370, 371, 372, 373, 374, 140)
    {
        id: "AvFallas-P-18a",
        tipo: "parada",
        parada: 25, // mapa número 18
        mapa_numero: 18,
        nombre: "Lonja (Mercado de la Seda)",
        coordenadas: { lat: Number('39.474220'), lng: Number('-0.378750') },
        imagen: "imagenes/imagenes-aventuras/valencia/lonja.jpg",
    },
    // Parada 18b: Lonja (Mercado de la Seda) historia palabra Fallas (Párrafos: 191, 192, 193, 194, 195, 196)
    {
        id: "AvFallas-P-18b",
        tipo: "parada",
        parada: 26, // mapa número 18
        mapa_numero: 18,
        nombre: "Lonja (Mercado de la Seda)",
        coordenadas: { lat: Number('39.474270'), lng: Number('-0.378719') },
        imagen: "imagenes/imagenes-aventuras/valencia/lonja.jpg",
    },
    // Tramo 18→18: Rodeando la Lonja (Mercado de la Seda) (Párrafos: 388, 392, 333)
    {
        id: "AvFallas-TR-18-18",
        tipo: "tramo",
        tramo: 14, // De mapa número 18 a mapa número 18
        mapa_numero: "18→18",
        nombre: "Lonja (Mercado de la Seda)",
        inicio: { lat: Number('39.474270'), lng: Number('-0.378719') },
        waypoints: [
            { lat: Number('39.47439'), lng: Number('-0.37887') },
            { lat: Number('39.47445'), lng: Number('-0.37889') },
            { lat: Number('39.47456'), lng: Number('-0.3787') },
            { lat: Number('39.474750'), lng: Number('-0.378420') },
        ],
        fin: { lat: Number('39.474660'), lng: Number('-0.378340') },
        imagen: "imagenes/imagenes-aventuras/valencia/lonja_esquina_izquierda.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/lonja_patio_naranjos_far_view.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/lonja_patio_naranjos_close_view.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/lonja_puerta_visitante.jpg",
        video: "",
    },
     // Tramo 18→19: Lonja (Mercado de la Seda) -entrada visitantes →  Plaza Doctor López Collado (Párrafos: 197, 397, 28-B)
    {
        id: "AvFallas-TR-18-19",
        tipo: "tramo",
        tramo: 15, // De mapa número 18 a mapa número 19
        mapa_numero: "18→19",
        nombre: "Lonja (Mercado de la Seda) → Plaza Doctor López Collado",
        inicio: { lat: Number('39.474660'), lng: Number('-0.378340') },
        waypoints: [
            { lat: Number('39.474530'), lng: Number('-0.378190') },
            { lat: Number('39.474360'), lng: Number('-0.378000') },
        ],
        fin: { lat: Number('39.474440'), lng: Number('-0.377900') },
        imagen: "imagenes/imagenes-aventuras/valencia/lonja_puerta_visitante.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/lonja2.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/plaza_collado.jpg",
        video: "",
    },

    // Parada 19: Plaza Doctor López Collado (Párrafos: 398)
    {
        id: "AvFallas-P-19",
        tipo: "parada",
        parada: 27, // mapa número 19
        mapa_numero: 19,
        nombre: "Plaza Doctor López Collado",
        coordenadas: { lat: Number('39.474440'), lng: Number('-0.377900') },
        imagen: "imagenes/imagenes-aventuras/valencia/lonja7.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/plaza_collado.jpg",
    },

    // Tramo 19→20: Plaza del Doctor López Collado → Fuente del Negrito (Párrafos: 198, 671, 522, 32-D)
    {
        id: "AvFallas-TR-19-20",
        tipo: "tramo",
        tramo: 16, // De mapa número 19 a mapa número 20
        mapa_numero: "19→20",
        nombre: "Plaza del Doctor Collado → Fuente del Negrito",
        inicio: { lat: Number('39.474440'), lng: Number('-0.377900') },
        waypoints: [
            { lat: Number('39.474670'), lng: Number('-0.377660') },
            { lat: Number('39.474760'), lng: Number('-0.377590')},
            { lat: Number('39.474930'), lng: Number('-0.377610') },
            { lat: Number('39.475290'), lng: Number('-0.377680') },
            { lat: Number('39.475590'), lng: Number('-0.377720') },
            { lat: Number('39.475850'), lng: Number('-0.377590') },
        ],
        fin: { lat: Number('39.476110'), lng: Number('-0.377410') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_collado.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/plaza_negrito.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/fuente_del_negrito.jpg",
        video: "",
    },

    // Parada 20: Fuente del Negrito (Reto 19) (Párrafos: 382, 501)
    {
        id: "AvFallas-P-20",
        tipo: "parada",
        parada: 28, // mapa número 20
        mapa_numero: 20,
        nombre: "Fuente del Negrito",
        coordenadas: { lat: Number('39.476110'), lng: Number('-0.377410') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_negrito.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/fuente_del_negrito.jpg",
    },

    // Tramo 20→22: Fuente del Negrito → Palau de la Generalitat (Párrafos: 280, 486, 288)
    {
        id: "AvFallas-TR-20-22",
        tipo: "tramo",
        tramo: 17, // De mapa número 20 a mapa número 22, pasando por mapa número 21
        mapa_numero: "20→21→22",
        nombre: "Fuente del Negrito → Palau de la Generalitat",
        inicio: { lat: Number('39.476110'), lng: Number('-0.377410') },
        waypoints: [
            { lat: Number('39.476390'), lng: Number('-0.377360') },
            { lat: Number('39.476630'), lng: Number('-0.377300') },
            { lat: Number('39.476610'), lng: Number('-0.376850') }
        ],
        fin: { lat: Number('39.476610'), lng: Number('-0.376730') },
        imagen: "imagenes/imagenes-aventuras/valencia/fuente_del_negrito.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/calle_caballeros.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/palau_de_la_generalitat.jpg",
        video: "",
    },

    // Parada 22: Palau de la Generalitat (Párrafos: 481-B, 482-B)
    {
        id: "AvFallas-P-22",
        tipo: "parada",
        parada: 29, // mapa número 22
        mapa_numero: 22,
        nombre: "Palau de la Generalitat",
        coordenadas: { lat: Number('39.476680'), lng: Number('-0.376710') },
        imagen: "imagenes/imagenes-aventuras/valencia/palau_de_la_generalitat.jpg",
    },

     // Tramo 22→1: Palau de la Generalitat → Calle de los Serranos (Párrafos: 2-D, 289, 436, 448, 449)
    {
        id: "AvFallas-TR-22-1",
        tipo: "tramo",
        tramo: 18, // De mapa número 22 a mapa número 1
        mapa_numero: "22→1",
        nombre: "Palau de la Generalitat → Calle de los Serranos",
        inicio: { lat: Number('39.476680'), lng: Number('-0.376710') },
        waypoints: [
            { lat: Number('39.476870'), lng: Number('-0.376860') },
            { lat: Number('39.477300'), lng: Number('-0.376890') },
            { lat: Number('39.477730'), lng: Number('-0.376710') },
        ],
        fin: { lat: Number('39.478590'), lng: Number('-0.376330') },
        imagen:"imagenes/imagenes-aventuras/valencia/palau_de_la_generalitat.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/calle_serranos.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/00_torres_de_serranos_back.jpg",
        video: ""
    },

    // Parada 1b: FINAL: Torres de Serranos Final (Reto20Puzzle PZ-05) (Párrafos: 475, 503, 507, 526)
    {
        id: "AvFallas-P-1b",
        tipo: "parada",
        parada: 30, // mapa número 1
        mapa_numero: 1,
        nombre: "Torres de Serranos",
        coordenadas: { lat: Number('39.478590'), lng: Number('-0.376330') },
        imagen: "imagenes/imagenes-aventuras/valencia/00_torres_de_serranos_back.jpg",
        imagenes_idioma: ["murallas-valencia", "arquitectura-defensiva", "arquitectura-civil", "muralla-construccion-partes"],
    },
       ]
  },
  Aventura34km: {
      coordenadas: [
        // poner las coordenadas específicas de los puntos a visitar del mapa.
    {
        tipo: "referencia",
        id: "REF-1",
        mapa_numero: 1,
        dibujo: "torres-serranos",
        nombre: "Torres de Serranos",
        imagen: "imagenes/imagenes-aventuras/valencia/00_torres_de_serranos_back.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-2",
        mapa_numero: 2,
        coordenadas: { lat: Number('39.47977'), lng: Number('-0.37578') },
        dibujo: null,
        nombre: "Puente de Serranos (Plaza de la Crida)",
        imagen: "imagenes/imagenes-aventuras/valencia/torres_de_serranos_front.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-3",
        mapa_numero: 3,
        dibujo: "puente-serranos",
        nombre: "Puente de Serranos",
        imagen: "imagenes/imagenes-aventuras/valencia/puente_serranos.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-4",
        mapa_numero: 4,
        dibujo: "museo-bellas-artes",
        nombre: "Museo de Bellas Artes",
        imagen: "imagenes/imagenes-aventuras/valencia/museo_bellas_artes.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-5",
        mapa_numero: 5,
        dibujo: "puente-alameda-peineta",
        nombre: "Puente de la Exposición",
        imagen: "imagenes/imagenes-aventuras/valencia/pont_de_la_exposicio.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-6",
        mapa_numero: 6,
        dibujo: "puente-flores",
        nombre: "Puente de las Flores",
        imagen: "imagenes/imagenes-aventuras/valencia/puente_flores_down.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-7",
        mapa_numero: 7,
        dibujo: "puente-mar",
        nombre: "Puente del Mar",
        imagen: "imagenes/imagenes-aventuras/valencia/pont_de_la_mar_down.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-8",
        mapa_numero: 8,
        dibujo: "puente-aragon",
        nombre: "Puente de Aragón",
        imagen: "imagenes/imagenes-aventuras/valencia/puente_aragon_down.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-9",
        mapa_numero: 9,
        dibujo: "palacio-musica",
        nombre: "Palacio de la Música",
        imagen: "imagenes/imagenes-aventuras/valencia/palau_de_la_musica.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-10",
        mapa_numero: 10,
        dibujo: "puente-angel-custodio",
        nombre: "Puente del Ángel Custodio",
        imagen: "imagenes/imagenes-aventuras/valencia/puente_angel_custodio.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-11",
        mapa_numero: 11,
        dibujo: "gulliver",
        nombre: "Gulliver",
        imagen: "imagenes/imagenes-aventuras/valencia/gulliver_maqueta.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-12",
        mapa_numero: 12,
        dibujo: "pistas-patinaje",
        nombre: "Pistas de Patinaje",
        imagen: "imagenes/imagenes-aventuras/valencia/cac_patinaje.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-13",
        mapa_numero: 13,
        dibujo: "opera-reina-sofia",
        nombre: "Ópera Reina Sofía",
        imagen: "imagenes/imagenes-aventuras/valencia/reina_sofia_side.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-14",
        mapa_numero: 14,
        dibujo: "puente-monteolivete",
        nombre: "Puente de Monteolivete",
        imagen: "imagenes/imagenes-aventuras/valencia/puente_monteolivete.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-15",
        mapa_numero: 15,
        dibujo: "museo-principe-felipe",
        nombre: "Museo de las Ciencias Príncipe Felipe",
        imagen: "imagenes/imagenes-aventuras/valencia/museo_principe_felipe.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-16",
        mapa_numero: 16,
        dibujo: "puente-assut-or",
        nombre: "Puente de l'Assut de l'Or",
        imagen: "imagenes/imagenes-aventuras/valencia/puente_assut.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-17",
        mapa_numero: 17,
        dibujo: "agora",
        nombre: "Ágora",
        imagen: "imagenes/imagenes-aventuras/valencia/agora.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-18",
        mapa_numero: 18,
        dibujo: "oceanografic",
        nombre: "Oceanogràfic",
        imagen: "imagenes/imagenes-aventuras/valencia/oceanografic.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-19",
        mapa_numero: 19,
        dibujo: "umbracle",
        nombre: "Umbracle",
        imagen: "imagenes/imagenes-aventuras/valencia/umbracle.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-20",
        mapa_numero: 20,
        dibujo: "hemisferic",
        nombre: "Hemisfèric",
        imagen: "imagenes/imagenes-aventuras/valencia/hemisferic.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-21",
        mapa_numero: 21,
        dibujo: "puente-flores-deposito-agua",
        nombre: "Cisterna Puente de las Flores",
        imagen: "imagenes/imagenes-aventuras/valencia/puente_flores_agua.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-22",
        mapa_numero: 22,
        dibujo: "porta-mar",
        nombre: "Puerta del Mar",
        imagen: "imagenes/imagenes-aventuras/valencia/puerta_mar.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-23",
        mapa_numero: 23,
        dibujo: "casa-dragones",
        nombre: "Casa de los Dragones",
        imagen: "imagenes/imagenes-aventuras/valencia/casa_dragones.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-24",
        mapa_numero: 24,
        dibujo: "mercado-colon-1",
        nombre: "Mercado de Colón",
        imagen: "imagenes/imagenes-aventuras/valencia/mercado_colon.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-25",
        mapa_numero: 25,
        dibujo: "puerta-judios",
        nombre: "Antigua Puerta Judía",
        imagen: "imagenes/imagenes-aventuras/valencia/ruinas_calle_colon.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-26",
        mapa_numero: 26,
        dibujo: "plaza-toros",
        nombre: "Plaza de Toros",
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_toros.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-27",
        mapa_numero: 27,
        dibujo: "estacion-norte",
        nombre: "Estación del Norte",
        imagen: "imagenes/imagenes-aventuras/valencia/estacion_norte.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-28",
        mapa_numero: 28,
        dibujo: "plaza-ayuntamiento",
        nombre: "Plaza del Ayuntamiento",
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_del_ayuntamiento.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-29",
        mapa_numero: 29,
        dibujo: "ayuntamiento",
        nombre: "Ayuntamiento de València",
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_del_ayuntamiento.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-30",
        mapa_numero: 30,
        dibujo: "correos",
        nombre: "Palacio de Comunicaciones (Correos)",
        imagen: "imagenes/imagenes-aventuras/valencia/correos.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-31",
        mapa_numero: 31,
        dibujo: "banco-central",
        nombre: "Banco de València",
        imagen: "imagenes/imagenes-aventuras/valencia/banco_de_valencia.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-32",
        mapa_numero: 32,
        dibujo: "museo-ceramica-marques-dos-aguas",
        nombre: "Palacio del Marqués de Dos Aguas (Museo Nacional de Cerámica)",
        imagen: "imagenes/imagenes-aventuras/valencia/marques_dos_aguas_2.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-33",
        mapa_numero: 33,
        dibujo: "mercado-central",
        nombre: "Mercado Central",
        imagen: "imagenes/imagenes-aventuras/valencia/mercado_central.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-34",
        mapa_numero: 34,
        dibujo: "iglesia-san-juan-del-mercado-plaza-del-mercado",
        nombre: "Real Parroquia de los Santos Juanes (San Juan del Mercado)",
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_juan_del_mercado.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-35",
        mapa_numero: 35,
        dibujo: "lonja",
        nombre: "Lonja de la Seda",
        imagen: "imagenes/imagenes-aventuras/valencia/lonja.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-36",
        mapa_numero: 36,
        dibujo: "plaza-doctor-lopez-collado",
        nombre: "Plaza del Doctor López Collado",
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_collado.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-37",
        mapa_numero: 37,
        dibujo: "plaza-redonda",
        nombre: "Plaza Redonda",
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_redonda.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-38",
        mapa_numero: 38,
        dibujo: "edificio-estrecho",
        nombre: "Plaza Lope de Vega - Edificio estrecho",
        imagen: "imagenes/imagenes-aventuras/valencia/edificio_estrecho.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-39",
        mapa_numero: 39,
        dibujo: "iglesia-y-torre-santa-catalina",
        nombre: "Torre de Santa Catalina",
        imagen: "imagenes/imagenes-aventuras/valencia/torre_santa_catalina.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-40",
        mapa_numero: 40,
        dibujo: "miguelete",
        nombre: "Catedral de València (Torre del Miguelete)",
        imagen: "imagenes/imagenes-aventuras/valencia/puerta_barroca_catedral_miguelete.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-41",
        mapa_numero: 41,
        dibujo: "catedral",
        nombre: "Catedral de València",
        imagen: "imagenes/imagenes-aventuras/valencia/catedral_almoina.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-42",
        mapa_numero: 42,
        dibujo: "museo-arqueologia",
        nombre: "Museo Arqueológico de la Almoína",
        imagen: "imagenes/imagenes-aventuras/valencia/museo_almoina_2.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-43",
        mapa_numero: 43,
        dibujo: "basilica",
        nombre: "Real Basílica de Nuestra Señora de los Desamparados",
        imagen: "imagenes/imagenes-aventuras/valencia/basilica_almoina.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-44",
        mapa_numero: 44,
        dibujo: "casa-gancho",
        nombre: "Casa del Punto de Gancho",
        imagen: "imagenes/imagenes-aventuras/valencia/casa_del_punt_de_gantxo.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-45",
        mapa_numero: 45,
        dibujo: "plaza-virgen",
        nombre: "Plaza de la Virgen",
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_de_la_virgen.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-46",
        mapa_numero: 46,
        dibujo: "palacio-generalitat",
        nombre: "Palacio de la Generalitat Valenciana",
        imagen: "imagenes/imagenes-aventuras/valencia/palau_de_la_generalitat.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-47",
        mapa_numero: 47,
        dibujo: "calle-caballeros",
        nombre: "Calle Caballeros",
        imagen: "imagenes/imagenes-aventuras/valencia/calle_caballeros.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-48",
        mapa_numero: 48,
        dibujo: "iglesia-san-nicolas-back",
        nombre: "Iglesia Parroquial de San Nicolás",
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_nicolas_front.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-49",
        mapa_numero: 49,
        dibujo: "iglesia-san-nicolas-front",
        nombre: "Iglesia Parroquial de San Nicolás (Puerta Gótica)",
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_nicolas_esquina_back.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-50",
        mapa_numero: 50,
        dibujo: "plaza-negrito",
        nombre: "Plaza del Negrito",
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_negrito.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-51",
        mapa_numero: 51,
        dibujo: "plaza-tossal",
        nombre: "Plaza del Tossal",
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_del_tossal.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-52",
        mapa_numero: 52,
        dibujo: "portal-valldigna",
        nombre: "Portal de la Valldigna",
        imagen: "imagenes/imagenes-aventuras/valencia/portal_de_la_valldigna.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-53",
        mapa_numero: 53,
        dibujo: "torre-angel",
        nombre: "Torre del Ángel (árabe)",
        imagen: "imagenes/imagenes-aventuras/valencia/torre_del_angel_arabe.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-54",
        mapa_numero: 54,
        dibujo: "refugio-guerra-civil",
        nombre: "Refugio de la Guerra Civil 1936-39",
        imagen: "imagenes/imagenes-aventuras/valencia/refugio_guerra_civil.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-55",
        mapa_numero: 55,
        dibujo: "casa-rocas",
        nombre: "Museo Corpus Christi (Museo de las Rocas)",
        imagen: "imagenes/imagenes-aventuras/valencia/casa_rocas.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-56",
        mapa_numero: 56,
        dibujo: "iglesia-carmen",
        nombre: "Parroquia de la Santísima Cruz (Carmen)",
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_del_carmen.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-57",
        mapa_numero: 57,
        dibujo: "centro-cultural-el-carmen",
        nombre: "Centro Cultural Contemporáneo “El Carmen”",
        imagen: "imagenes/imagenes-aventuras/valencia/centro_cultural_el_carmen.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-58",
        mapa_numero: 58,
        dibujo: "casa-gatos",
        nombre: "Casa de los Gatos",
        imagen: "imagenes/imagenes-aventuras/valencia/casa_de_los_gatos.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-59",
        mapa_numero: 59,
        dibujo: "ivam",
        nombre: "Instituto Valenciano de Arte Moderno (IVAM)",
        imagen: "imagenes/imagenes-aventuras/valencia/ivam.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-60",
        mapa_numero: 60,
        coordenadas: { lat: Number('39.478245'), lng: Number('-0.383135') },
        dibujo: null,
        nombre: "Museo de Prehistoria de València",
        imagen: "imagenes/imagenes-aventuras/valencia/museo_prehistoria_front.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-61",
        mapa_numero: 61,
        dibujo: "museo-etnologia-e-historia",
        nombre: "Museo de Etnología de València",
        imagen: "imagenes/imagenes-aventuras/valencia/museo_prehistoria_front.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-62",
        mapa_numero: 62,
        dibujo: "iglesia-milagrosa",
        nombre: "Iglesia de la Milagrosa",
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_de_la_milagrosa.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-63",
        mapa_numero: 63,
        dibujo: "torres-quart",
        nombre: "Torres de Quart",
        imagen: "imagenes/imagenes-aventuras/valencia/torres_de_quart.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-64",
        mapa_numero: 64,
        dibujo: "biblioteca-hospital",
        nombre: "Biblioteca del Hospital",
        imagen: "imagenes/imagenes-aventuras/valencia/biblioteca_hospital.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-65",
        mapa_numero: 65,
        dibujo: "ermita-santa-lucia",
        nombre: "Calle del Hospital (Ermita de Santa Lucía)",
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_calle_hospital.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-66",
        mapa_numero: 66,
        dibujo: "museo-seda",
        nombre: "Museo y Colegio del Arte Mayor de la Seda",
        imagen: "imagenes/imagenes-aventuras/valencia/museo_de_la_seda.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-67",
        mapa_numero: 67,
        dibujo: "jardin-botanico",
        nombre: "Jardín Botánico",
        imagen: "imagenes/imagenes-aventuras/valencia/botanico.jpeg",
    },
    {
        tipo: "referencia",
        id: "REF-68",
        mapa_numero: 68,
        dibujo: "jardin-hesperides",
        nombre: "Jardín de las Hespérides",
        imagen: "imagenes/imagenes-aventuras/valencia/jardin_de_las_hesperides.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-69",
        mapa_numero: 69,
        dibujo: "estadio-atletismo",
        nombre: "Estadio de Atletismo",
        imagen: "imagenes/imagenes-aventuras/valencia/estadio_atletismo.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-70",
        mapa_numero: 70,
        dibujo: "puente-campanar",
        nombre: "Puente de Campanar",
        imagen: "imagenes/imagenes-aventuras/valencia/puente_campanar.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-71",
        mapa_numero: 71,
        dibujo: "naturia",
        nombre: "Naturia",
        imagen: "imagenes/imagenes-aventuras/valencia/naturia_front.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-72",
        mapa_numero: 72,
        dibujo: "puente-amarillo",
        nombre: "Puente Amarillo (Casa del Agua)",
        imagen: "imagenes/imagenes-aventuras/valencia/puente_amarillo.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-73",
        mapa_numero: 73,
        dibujo: "puente-9-octubre",
        nombre: "Puente 9 de Octubre",
        imagen: "imagenes/imagenes-aventuras/valencia/puente_9_octubre.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-74",
        mapa_numero: 74,
        dibujo: "parque-cabecera",
        nombre: "Parque de Cabecera",
        imagen: "imagenes/imagenes-aventuras/valencia/parque_de_cabecera_el_morro_middle.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-75",
        mapa_numero: 75,
        dibujo: "bioparc-tickets",
        nombre: "Bioparc (tickets)",
        imagen: "imagenes/imagenes-aventuras/valencia/bioparc.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-76",
        mapa_numero: 76,
        dibujo: "moli-del-sol",
        nombre: "Azud Molino del Sol",
        imagen: "imagenes/imagenes-aventuras/valencia/parque_cabecera.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-77",
        mapa_numero: 77,
        dibujo: "museo-historia",
        nombre: "Museo de Historia de València",
        imagen: "imagenes/imagenes-aventuras/valencia/museo_de_historia.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-78",
        mapa_numero: 78,
        dibujo: "pechina",
        nombre: "Pechina en el Turia",
        imagen: "imagenes/imagenes-aventuras/valencia/petxina_en_el_rio.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-79",
        mapa_numero: 79,
        dibujo: "puente-san-jose",
        nombre: "Puente de San José",
        imagen: "imagenes/imagenes-aventuras/valencia/puente_san_jose.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-80",
        mapa_numero: 80,
        dibujo: "ruinas-turia",
        nombre: "Ruinas en el Jardín del Turia",
        imagen: "imagenes/imagenes-aventuras/valencia/ruinas_turia.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-81",
        mapa_numero: 81,
        coordenadas: { lat: Number('39.477473'), lng: Number('-0.368361') },
        // Sin dibujo, a propósito (decisión del usuario): en el mapa completo, de lejos se ven los Jardines del Real en su
        // plano de pájaro, y de cerca, sus partes, con su numeración propia (los v…); el dibujo del jardín entero no sale.
        dibujo: null,
        nombre: "Jardines del Real (Viveros)",
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_entrada.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-82",
        mapa_numero: 82,
        dibujo: "puente-real-viveros",
        nombre: "Puente del Real",
        imagen: "imagenes/imagenes-aventuras/valencia/puente_real.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-83",
        mapa_numero: 83,
        dibujo: "jardin-glorieta",
        nombre: "Jardín de la Glorieta",
        imagen: "imagenes/imagenes-aventuras/valencia/jardin_glorieta.jpeg",
    },
    {
        tipo: "referencia",
        id: "REF-84",
        mapa_numero: 84,
        dibujo: "palacio-justicia",
        nombre: "Palacio de Justicia",
        imagen: "imagenes/imagenes-aventuras/valencia/palacio_justicia.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-85a",
        mapa_numero: 85,
        dibujo: "fundacion-bancaja-1",
        nombre: "Fundación Bancaja",
        imagen: "imagenes/imagenes-aventuras/valencia/edificio_bancaja.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-85b",
        mapa_numero: 85,
        dibujo: "fundacion-bancaja-2",
        nombre: "Fundación Bancaja",
        imagen: "imagenes/imagenes-aventuras/valencia/edificio_bancaja_2.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-86",
        mapa_numero: 86,
        dibujo: "iglesia-santo-tomas-apostol-y-san-felipe-neri",
        nombre: "Parroquia de Santo Tomás Apóstol y San Felipe Neri",
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_felipe_neri.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-87",
        mapa_numero: 87,
        dibujo: "iglesia-san-juan-del-hospital",
        nombre: "Iglesia de San Juan del Hospital",
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_juan_del_hospital.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-88",
        mapa_numero: 88,
        dibujo: "palacio-episcopal",
        nombre: "Palacio Arzobispal",
        imagen: "imagenes/imagenes-aventuras/valencia/palacio_arzobispal.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-89",
        mapa_numero: 89,
        dibujo: "museo-ciudad-marques-de-campo",
        nombre: "Museo de la Ciudad",
        imagen: "imagenes/imagenes-aventuras/valencia/museo_ciudad.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-90",
        mapa_numero: 90,
        dibujo: "cripta-san-vicente-martir",
        nombre: "Cripta de San Vicente Mártir",
        imagen: "imagenes/imagenes-aventuras/valencia/cripta_san_vicente_martir.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-91",
        mapa_numero: 91,
        dibujo: "almudin",
        nombre: "Almudín",
        imagen: "imagenes/imagenes-aventuras/valencia/museo_almudin_exterior_2.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-92",
        mapa_numero: 92,
        dibujo: "iglesia-san-lorenzo",
        nombre: "Iglesia de San Lorenzo",
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_lorenzo.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-93",
        mapa_numero: 93,
        dibujo: "palacio-borgia-cortes-valencianas",
        nombre: "Palacio de los Borgia (Cortes Valencianas)",
        imagen: "imagenes/imagenes-aventuras/valencia/cortes_valencianas.jpg",
    },
    // Los números de dentro de los Jardines del Real, los mismos que en la Aventura 4: sus paradas, sus tramos y sus textos
    // de dentro son los mismos, y nombran del 1 al 12; el v13, sus zonas libres.
    {
        tipo: "referencia",
        id: "REF-v1",
        mapa_numero: "v1",
        dibujo: "viveros-paseo-palmeras",
        nombre: "Paseo de las Palmeras",
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_paseo_palmeras.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-v2",
        mapa_numero: "v2",
        dibujo: "viveros-riunas-y-elio",
        nombre: "Ruinas del Palacio del Real",
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_restos_palacio.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-v3",
        mapa_numero: "v3",
        coordenadas: { lat: Number('39.478210'), lng: Number('-0.367410') },
        dibujo: null,
        nombre: "Montículo de Elío",
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_monte_elio.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-v4",
        mapa_numero: "v4",
        dibujo: "viveros-casa-jardinero-mayor",
        nombre: "Casa del Jardinero Mayor",
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_casa_jardinero.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-v5",
        mapa_numero: "v5",
        dibujo: "viveros-circuito-vial",
        nombre: "Circuito Vial Urbano",
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_circuito_vial.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-v6",
        mapa_numero: "v6",
        dibujo: "viveros-paseo-jardineros",
        nombre: "Calle de los Jardineros Mayores",
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_paseo_poetas_2.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-v7",
        mapa_numero: "v7",
        dibujo: "viveros-alqueria-canet",
        nombre: "Antigua Alquería de Canet",
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_alqueria_canet.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-v8",
        mapa_numero: "v8",
        dibujo: "museo-ciencias-naturales",
        nombre: "Museo de Ciencias Naturales",
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_museo_ciencias_naturales.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-v9",
        mapa_numero: "v9",
        dibujo: "viveros-farola-monumental-jardines-versalles",
        nombre: "Pequeños Jardines de Versalles",
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_jardines_versalles.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-v10",
        mapa_numero: "v10",
        dibujo: "viveros-rosaleda",
        nombre: "Rosaleda",
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_rosaleda.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-v11",
        mapa_numero: "v11",
        dibujo: "viveros-patos",
        nombre: "Estanque de los Patos",
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_patos.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-v12",
        mapa_numero: "v12",
        dibujo: "porton-san-julian",
        nombre: "Portón del Convento de San Julián",
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_san_julian.jpg",
    },
    {
        tipo: "referencia",
        id: "REF-v13a",
        mapa_numero: "v13",
        coordenadas: { lat: Number('39.482985'), lng: Number('-0.366368') },
        dibujo: null,
        nombre: "",
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_libre_4.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-v13b",
        mapa_numero: "v13",
        coordenadas: { lat: Number('39.481577'), lng: Number('-0.366261') },
        dibujo: null,
        nombre: "",
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_libre_6.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-v13c",
        mapa_numero: "v13",
        coordenadas: { lat: Number('39.478844'), lng: Number('-0.370196') },
        dibujo: null,
        nombre: "",
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_libre_7.jpg"
    },
    {
        tipo: "referencia",
        id: "REF-v13d",
        mapa_numero: "v13",
        coordenadas: { lat: Number('39.478119'), lng: Number('-0.368530') },
        dibujo: null,
        nombre: "",
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_paseo_poetas.jpg"
    },

      // ────---------------------------------------------

    // Coordenadas completas Aventura 34km
    // Parada 1a: Torres de Serranos (start) (Reto 3) (Párrafos: 223, 226, 228)
    {
        id: "Av34km-P-1a",
        tipo: "inicio",
        parada: 3, // mapa número 1
        mapa_numero: 1,
        nombre: "Torres de Serranos (start)",
        coordenadas: { lat: Number('39.478760'), lng: Number('-0.376260') },
        imagen: "imagenes/imagenes-aventuras/valencia/00_torres_de_serranos_back.jpg",
        imagenes_idioma: ["murallas-valencia", "arquitectura-defensiva", "arquitectura-civil", "muralla-construccion-partes"],
    },

    // Tramo 1→2: Torres de Serranos → Plaza de la Crída (Torres de Serranos Front) (Párrafos: 229, 5)
    {
        id: "Av34km-TR-1-2",
        tipo: "tramo",
        tramo: 1, // De mapa número 1 a mapa número 2
        mapa_numero: "1→2",
        nombre: "Torres de Serranos → Plaza de la Crida",
        inicio: { lat: Number('39.478760'), lng: Number('-0.376260') },
        waypoints: [
            { lat: Number('39.479050'), lng: Number('-0.376130') },
            { lat: Number('39.479341'), lng: Number('-0.376408') },
            { lat: Number('39.479500'), lng: Number('-0.376210') },
            { lat: Number('39.479430'), lng: Number('-0.375970') }
        ],
        fin: { lat: Number('39.479590'), lng: Number('-0.375830') },
        imagen: "imagenes/imagenes-aventuras/valencia/00_torres_de_serranos_back.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/torres_de_serranos_front.jpg",
        video: "",
    },
    // Parada 2: Plaza de la Crída (Torres de Serranos Front) (Reto4Puzzle PZ-19) (Párrafos: 126)
    {
        id: "Av34km-P-2",
        tipo: "parada",
        parada: 4, // mapa número 2
        mapa_numero: 2,
        nombre: "Plaza de la Crida",
        coordenadas: { lat: Number('39.479590'), lng: Number('-0.375830') },
        imagen: "imagenes/imagenes-aventuras/valencia/torres_de_serranos_front.jpg",
    },
    // Tramo 2→3: Plaza de la Crída (Torres de Serranos Front) → Centro Puente de Serranos 1 (Párrafos: 230, 6)
    {
        id: "Av34km-TR-2-3",
        tipo: "tramo",
        tramo: 2, // De mapa número 2 a mapa número 3
        mapa_numero: "2→3",
        nombre: "Plaza de la Crida → Centro Puente de Serranos",
        inicio: { lat: Number('39.479590'), lng: Number('-0.375830') },
        waypoints:
        [
            { lat: Number('39.480260'), lng: Number('-0.375530') },
        ],
        fin: { lat: Number('39.480640'), lng: Number('-0.375340') },
        imagen: "imagenes/imagenes-aventuras/valencia/torres_de_serranos_front.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_serranos_2.jpg",
        imagen3:"imagenes/imagenes-aventuras/valencia/puente_serranos.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/puente_serranos_3.jpg",
        video: "",
    },
    // Parada 3: Centro Puente Serranos (Párrafos: 231, 232, 234, 7, 235, 224)
    {
        id: "Av34km-P-3",
        tipo: "parada",
        parada: 5, // mapa número 3
        mapa_numero: 3,
        nombre: "Centro Puente Serranos",
        coordenadas: { lat: Number('39.480640'), lng: Number('-0.375340') },
        imagen: "imagenes/imagenes-aventuras/valencia/puente_serranos_3.jpg",
    },
    // Tramo 3→5: Centro Puente de Serranos → Puente de la Exposición (Párrafos: 236-A, 236-B)
    {
        id: "Av34km-TR-3-5",
        tipo: "tramo",
        tramo: 3, // De mapa número 3 a mapa número 5, pasando por mapa número 4
        mapa_numero: "3→4→5",
        nombre: "Centro Puente de Serranos → Puente de la Exposición",
        inicio: { lat: Number('39.480640'), lng: Number('-0.375340') },
        waypoints:
        [
            { lat: Number('39.480020'), lng: Number('-0.375640') },
            { lat: Number('39.479570'), lng: Number('-0.375880') },
            { lat: Number('39.479480'), lng: Number('-0.375800') },
            { lat: Number('39.479270'), lng: Number('-0.375330') },
            { lat: Number('39.479240'), lng: Number('-0.375220') },
            { lat: Number('39.479170'), lng: Number('-0.375060') },
            { lat: Number('39.479110'), lng: Number('-0.374920') },
            { lat: Number('39.479060'), lng: Number('-0.374840') },
            { lat: Number('39.479040'), lng: Number('-0.374780') },
            { lat: Number('39.478980'), lng: Number('-0.374680') },
            { lat: Number('39.478930'), lng: Number('-0.374560') },
            { lat: Number('39.478870'), lng: Number('-0.374430') },
            { lat: Number('39.478640'), lng: Number('-0.373910') },
            { lat: Number('39.478490'), lng: Number('-0.373540') },
            { lat: Number('39.478350'), lng: Number('-0.373220') },
            { lat: Number('39.478150'), lng: Number('-0.372920') },
            { lat: Number('39.478210'), lng: Number('-0.372790') },
            { lat: Number('39.477920'), lng: Number('-0.372320') },
            { lat: Number('39.477720'), lng: Number('-0.371990') },
            { lat: Number('39.477720'), lng: Number('-0.371970') },
            { lat: Number('39.477730'), lng: Number('-0.371950') },
            { lat: Number('39.477790'), lng: Number('-0.371910') },
            { lat: Number('39.477769'), lng: Number('-0.371943') },
            { lat: Number('39.477101'), lng: Number('-0.370926') },
            { lat: Number('39.476541'), lng: Number('-0.370091') },
            { lat: Number('39.476460'), lng: Number('-0.369916') },
            { lat: Number('39.476196'), lng: Number('-0.369499') },
            { lat: Number('39.475416'), lng: Number('-0.368847') },
            { lat: Number('39.474515'), lng: Number('-0.368177') },
            { lat: Number('39.474033'), lng: Number('-0.367775') },
            { lat: Number('39.474008'), lng: Number('-0.367508') },
            { lat: Number('39.474227'), lng: Number('-0.366904') },
            { lat: Number('39.473805'), lng: Number('-0.366658') },
            { lat: Number('39.473376'), lng: Number('-0.366300') },
        ],
        fin: { lat: Number('39.473375'), lng: Number('-0.366101') },
        imagen: "imagenes/imagenes-aventuras/valencia/puente_serranos_3.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/torres_de_serranos_front.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/serranos_pont_fusta.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/pont_fusta.jpg",
        imagen5: "imagenes/imagenes-aventuras/valencia/museo_bellas_artes.jpg",
        imagen6: "imagenes/imagenes-aventuras/valencia/puente_real_down.jpg",
        imagen7: "imagenes/imagenes-aventuras/valencia/pont_de_la_exposicio.jpg",
        video: "",
    },
    // Parada 5: Puente de la Exposición (Peineta) (Reto 5) (Párrafos: 237, 238, 70, 480, 240, 239)
    {
        id: "Av34km-P-5",
        tipo: "parada",
        parada: 6, // mapa número 5
        mapa_numero: 5,
        nombre: "Puente de la Exposición",
        coordenadas: { lat: Number('39.473375'), lng: Number('-0.366101') },
        imagen: "imagenes/imagenes-aventuras/valencia/pont_de_la_exposicio.jpg",
    },
    // Tramo 5→6: Puente de la Exposición (Peineta) → Puente de las Flores (Párrafos: 225, 10)
    {
        id: "Av34km-TR-5-6",
        tipo: "tramo",
        tramo: 4, // De mapa número 5 a mapa número 6
        mapa_numero: "5→6",
        nombre: "Puente de la Exposición → Puente de las Flores",
        inicio: { lat: Number('39.473430'), lng: Number('-0.366170') },
        waypoints:
        [
            { lat: Number('39.473200'), lng: Number('-0.366530') },
            { lat: Number('39.473010'), lng: Number('-0.366910') },
            { lat: Number('39.472320'), lng: Number('-0.366340') },
            { lat: Number('39.471950'), lng: Number('-0.366030') },
            { lat: Number('39.471280'), lng: Number('-0.365480') },
        ],
        fin: { lat: Number('39.470800'), lng: Number('-0.365070') },
        imagen: "imagenes/imagenes-aventuras/valencia/pont_de_la_exposicio.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_flores_down.jpg",
        video: "",
    },
    // Parada 6: Puente de las Flores (Párrafos: 241, 570)
    {
        id: "Av34km-P-6",
        tipo: "parada",
        parada: 7, // mapa número 6
        mapa_numero: 6,
        nombre: "Puente de las Flores",
        coordenadas: { lat: Number('39.470800'), lng: Number('-0.365070') },
        imagen: "imagenes/imagenes-aventuras/valencia/puente_de_las_flores.jpg",
    },
    // Tramo 6→8: Puente de las Flores → Puente de Aragón (parte superior) (Párrafos: 242, 11-D, 243, 11)
    {
        id: "Av34km-TR-6-8",
        tipo: "tramo",
        tramo: 5, // De mapa número 6 a mapa número 8
        mapa_numero: "6→7→8",
        nombre: "Puente de las Flores → Puente de Aragón",
        inicio: { lat: Number('39.470800'), lng: Number('-0.365070') },
        waypoints:
        [
            { lat: Number('39.470130'), lng: Number('-0.364480') },
            { lat: Number('39.470150'), lng: Number('-0.364140') },
            { lat: Number('39.469820'), lng: Number('-0.363800') },
            { lat: Number('39.470080'), lng: Number('-0.363090') },
            { lat: Number('39.470340'), lng: Number('-0.363210') },
            { lat: Number('39.470350'), lng: Number('-0.362860') },
            { lat: Number('39.470000'), lng: Number('-0.362560') },
            { lat: Number('39.469470'), lng: Number('-0.362250') },
            { lat: Number('39.469490'), lng: Number('-0.362200') },
            { lat: Number('39.469140'), lng: Number('-0.361990') },
            { lat: Number('39.468960'), lng: Number('-0.361920') },
            { lat: Number('39.468940'), lng: Number('-0.362310') },
        ],
        fin: { lat: Number('39.468910'), lng: Number('-0.362860') },
        imagen: "imagenes/imagenes-aventuras/valencia/puente_de_las_flores.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/pont_de_la_mar_down.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/puente_aragon_subida.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/puente_aragon_top.jpg",
        video: "",
    },
    // Parada 8: Puente de Aragón (Reto 6) (Párrafos: 244, 246)
    {
        id: "Av34km-P-8",
        tipo: "parada",
        parada: 8, // mapa número 8
        mapa_numero: 8,
        nombre: "Puente de Aragón",
        coordenadas: { lat: Number('39.468910'), lng: Number('-0.362860') },
        imagen: "imagenes/imagenes-aventuras/valencia/puente_aragon_top.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_de_aragon_vista.jpg",
    },
    // Tramo 8→7: Puente de Aragón (parte superior) → Puente de la Mar (Parte Superior) (Párrafos: 247, 11-D)
    {
        id: "Av34km-TR-8-7",
        tipo: "tramo",
        tramo: 6, // De mapa número 8 a mapa número 7
        mapa_numero: "8→7",
        nombre: "Puente de Aragón → Puente de la Mar",
        inicio: { lat: Number('39.468920'), lng: Number('-0.362880') },
        waypoints:
        [
            { lat: Number('39.468910'), lng: Number('-0.363290') },
            { lat: Number('39.468880'), lng: Number('-0.363980') },
            { lat: Number('39.469460'), lng: Number('-0.364420') },
        ],
        fin: { lat: Number('39.470010'), lng: Number('-0.364770') },
        imagen: "imagenes/imagenes-aventuras/valencia/puente_aragon_top.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/pont_de_la_mar_top.jpg",
        video: "",
    },
    // Parada 7a: Puente de la Mar (Parte Superior) (Reto 7) (Párrafos: 248, 249)
    {
        id: "Av34km-P-7a",
        dibujos: ["puente-mar-up"],
        tipo: "parada",
        parada: 9, // mapa número 7
        mapa_numero: 7,
        nombre: "Puente de la Mar",
        coordenadas: { lat: Number('39.470010'), lng: Number('-0.364770') },
        imagen: "imagenes/imagenes-aventuras/valencia/pont_de_la_mar_top.jpg",
    },
    // Tramo 7→9: Puente de la Mar (Parte Superior) → Palacio de la Música (Párrafos: 250, 251, 13-C)
    {
        id: "Av34km-TR-7-9",
        tipo: "tramo",
        tramo: 7, // De mapa número 7 a mapa número 9
        mapa_numero: "7→9",
        nombre: "Puente de la Mar → Palacio de la Música",
        inicio: { lat: Number('39.470010'), lng: Number('-0.364770') },
        waypoints:
        [
            { lat: Number('39.469870'), lng: Number('-0.364670') },
            { lat: Number('39.469880'), lng: Number('-0.364530') },
            { lat: Number('39.469310'), lng: Number('-0.364190') },
            { lat: Number('39.468650'), lng: Number('-0.363580') },
            { lat: Number('39.467950'), lng: Number('-0.363160') },
            { lat: Number('39.466230'), lng: Number('-0.362090') },
            { lat: Number('39.466330'), lng: Number('-0.361760') },
        ],
        fin: { lat: Number('39.465800'), lng: Number('-0.361490') },
        imagen: "imagenes/imagenes-aventuras/valencia/pont_de_la_mar_top.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_mar_bajada.jpg",
        imagen3:"imagenes/imagenes-aventuras/valencia/palau_de_la_musica.jpg",
        video: "",
    },
    // Parada 9: Palacio de la Música (Reto 8) (Párrafos: 252, 253)
    {
        id: "Av34km-P-9",
        tipo: "parada",
        parada: 10, // mapa número 9
        mapa_numero: 9,
        nombre: "Palacio de la Música",
        coordenadas:  { lat: Number('39.465800'), lng: Number('-0.361490') },
        imagen: "imagenes/imagenes-aventuras/valencia/palau_de_la_musica.jpg",
    },
    // Tramo 9→11: Palacio de la Música → Gulliver (Párrafos: 254, 255, 14-C, 256, 257, 14)
    {
        id: "Av34km-TR-9-11",
        tipo: "tramo",
        tramo: 8, // De mapa número 9 a mapa número 11, pasando por mapa número 10
        mapa_numero: "9→10→11",
        nombre: "Palacio de la Música → Gulliver",
        inicio: { lat: Number('39.465800'), lng: Number('-0.361490') },
        waypoints:
        [
            { lat: Number('39.465260'), lng: Number('-0.361140') },
            { lat: Number('39.465460'), lng: Number('-0.360590') },
            { lat: Number('39.465350'), lng: Number('-0.360410') },
            { lat: Number('39.464990'), lng: Number('-0.359970') },
            { lat: Number('39.464490'), lng: Number('-0.359670') },
            { lat: Number('39.463980'), lng: Number('-0.359480') },
            { lat: Number('39.463100'), lng: Number('-0.359170') },
        ],
        fin: { lat: Number('39.462980'), lng: Number('-0.359720') },
        imagen: "imagenes/imagenes-aventuras/valencia/palau_de_la_musica.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_angel_custodio.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/gulliver.jpg",
        video: "",
    },
    // Parada 11: Gulliver (Reto 9) (Párrafos: 258, 260, 259)
    {
        id: "Av34km-P-11",
        tipo: "parada",
        parada: 11, // mapa número 11
        mapa_numero: 11,
        nombre: "Gulliver",
        coordenadas:  { lat: Number('39.462980'), lng: Number('-0.359720') },
        imagen: "imagenes/imagenes-aventuras/valencia/gulliver.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/gulliver_maqueta.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/gulliver_dentro.jpg",
    },
    // Tramo 11→12: Gulliver → Pistas de Patinaje: Introducción a la Ciudad de las Artes y las Ciencias (Párrafos: 261, 20, 16)
    {
        id: "Av34km-TR-11-12",
        tipo: "tramo",
        tramo: 9, // De mapa número 11 a mapa número 12
        mapa_numero: "11→12",
        nombre: "Gulliver → Pistas de Patinaje",
        inicio: { lat: Number('39.462980'), lng: Number('-0.359720') },
        waypoints:
        [
            { lat: Number('39.463100'), lng: Number('-0.359170') },
            { lat: Number('39.463300'), lng: Number('-0.358890') },
            { lat: Number('39.463260'), lng: Number('-0.358860') },
            { lat: Number('39.462900'), lng: Number('-0.358640') },
            { lat: Number('39.462790'), lng: Number('-0.358660') },
            { lat: Number('39.462460'), lng: Number('-0.358440') },
            { lat: Number('39.462320'), lng: Number('-0.358350') },
            { lat: Number('39.462160'), lng: Number('-0.358200') },
            { lat: Number('39.461970'), lng: Number('-0.358140') },
            { lat: Number('39.460970'), lng: Number('-0.357580') },
            { lat: Number('39.460430'), lng: Number('-0.357100') },
            { lat: Number('39.460330'), lng: Number('-0.357350') },
            { lat: Number('39.460030'), lng: Number('-0.357710') },
        ],
        fin: { lat: Number('39.459850'), lng: Number('-0.357590') },
        imagen: "imagenes/imagenes-aventuras/valencia/gulliver.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_reino.jpg",
        imagen3:"imagenes/imagenes-aventuras/valencia/puente_reino_gargola.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/puente_reino_gargola_down.jpg",
        imagen5:"imagenes/imagenes-aventuras/valencia/cac_patinaje.jpg",
        video: "",
    },
    // Parada 12: Pistas de Patinaje: Introducción a la Ciudad de las Artes y las Ciencias (Párrafos: 262, 17, 264, 265, 266, 18, 267, 3-C)
    {
        id: "Av34km-P-12",
        tipo: "parada",
        parada: 12, // mapa número 12
        mapa_numero: 12,
        nombre: "Pistas de Patinaje",
        coordenadas:  { lat: Number('39.459850'), lng: Number('-0.357590') },
        imagen: "imagenes/imagenes-aventuras/valencia/cac_patinaje.jpg",
    },
    // Tramo 12→-: Pistas de Patinaje: Introducción a la Ciudad de las Artes y las Ciencias → Mirador de la Ciudad de las Artes y de las Ciencias: Opera Reina Sofía y Museo Principe Felipe (Párrafos: 268, 269)
    {
        id: "Av34km-TR-12-sn",
        tipo: "tramo",
        tramo: 10, // De mapa número 12 a sin número en el mapa
        mapa_numero: "12→-",
        nombre: "Pistas de Patinaje → Mirador de la Ciudad de las Artes y de las Ciencias: Ópera Reina Sofía y Museo Príncipe Felipe",
        inicio: { lat: Number('39.459850'), lng: Number('-0.357590') },
        waypoints:
        [
            //comentadas porque la ruta ha cambiado pero aún pueden ser útiles en el futuro//
            //{ lat: Number('39.460030'), lng: Number('-0.357710') },
            //{ lat: Number('39.460330'), lng: Number('-0.357350') },
            //{ lat: Number('39.460430'), lng: Number('-0.357100') },
            //{ lat: Number('39.460210'), lng: Number('-0.356610') },
            //{ lat: Number('39.460110'), lng: Number('-0.356270') },
            //{ lat: Number('39.460250'), lng: Number('-0.356050') },
            //{ lat: Number('39.460250'), lng: Number('-0.356020') },
            //{ lat: Number('39.460210'), lng: Number('-0.355980') },
            //{ lat: Number('39.460230'), lng: Number('-0.355890') },
            //{ lat: Number('39.460210'), lng: Number('-0.355800') },
            //{ lat: Number('39.460240'), lng: Number('-0.355770') },
            //{ lat: Number('39.460230'), lng: Number('-0.355680') },
            //{ lat: Number('39.460280'), lng: Number('-0.355590') },
            //{ lat: Number('39.460150'), lng: Number('-0.355200') },
            //{ lat: Number('39.459890'), lng: Number('-0.354460') },
            //{ lat: Number('39.459830'), lng: Number('-0.354450') },
            //{ lat: Number('39.459800'), lng: Number('-0.354420') },
            //{ lat: Number('39.459790'), lng: Number('-0.354370') },
            //{ lat: Number('39.459750'), lng: Number('-0.354350') },
            //{ lat: Number('39.459690'), lng: Number('-0.354300') },
            //{ lat: Number('39.459480'), lng: Number('-0.354140') },
            //{ lat: Number('39.459350'), lng: Number('-0.354070') },
            //{ lat: Number('39.459220'), lng: Number('-0.353830') },
            //{ lat: Number('39.459080'), lng: Number('-0.353410') },
            //{ lat: Number('39.459100'), lng: Number('-0.353360') },
            //{ lat: Number('39.459090'), lng: Number('-0.353310') },
            //{ lat: Number('39.458990'), lng: Number('-0.353000') },
            //{ lat: Number('39.458910'), lng: Number('-0.352770') },
            //{ lat: Number('39.458920'), lng: Number('-0.352740') },
            //{ lat: Number('39.458900'), lng: Number('-0.352710') },
            //{ lat: Number('39.458890'), lng: Number('-0.352670') },
            //{ lat: Number('39.458850'), lng: Number('-0.352610') },
            //{ lat: Number('39.458790'), lng: Number('-0.352530') },
            //{ lat: Number('39.458730'), lng: Number('-0.352460') },
            //{ lat: Number('39.458720'), lng: Number('-0.352380') },
            //{ lat: Number('39.458690'), lng: Number('-0.352320') },
            //{ lat: Number('39.458490'), lng: Number('-0.352200') },
            //{ lat: Number('39.458410'), lng: Number('-0.352080') },
            //{ lat: Number('39.458310'), lng: Number('-0.352010') },
            //{ lat: Number('39.458300'), lng: Number('-0.352000') },
            //{ lat: Number('39.458270'), lng: Number('-0.351950') },
            //{ lat: Number('39.458220'), lng: Number('-0.351900') },
            //{ lat: Number('39.458140'), lng: Number('-0.351870') },
            //{ lat: Number('39.458110'), lng: Number('-0.351810') },
            //{ lat: Number('39.458130'), lng: Number('-0.351520') },
            //{ lat: Number('39.458070'), lng: Number('-0.351400') },
            //{ lat: Number('39.457790'), lng: Number('-0.351350') },
            //{ lat: Number('39.457580'), lng: Number('-0.350920') },
            //{ lat: Number('39.457500'), lng: Number('-0.350590') },
            //{ lat: Number('39.456790'), lng: Number('-0.349900') },
            //{ lat: Number('39.456780'), lng: Number('-0.349860') },
            //FIN comentadas porque la ruta ha cambiado pero aún pueden ser útiles en el futuro//
            { lat: Number('39.460116'), lng: Number('-0.357540') },
            { lat: Number('39.460265'), lng: Number('-0.357193') },
            { lat: Number('39.460428'), lng: Number('-0.357201') },
            { lat: Number('39.460470'), lng: Number('-0.357087') },
            { lat: Number('39.460452'), lng: Number('-0.356951') },
            { lat: Number('39.460553'), lng: Number('-0.357151') },
            { lat: Number('39.460563'), lng: Number('-0.356952') },
            { lat: Number('39.460629'), lng: Number('-0.357030') },
            { lat: Number('39.460671'), lng: Number('-0.357144') },
            { lat: Number('39.460722'), lng: Number('-0.357177') },
            { lat: Number('39.460833'), lng: Number('-0.356953') },
            { lat: Number('39.461012'), lng: Number('-0.356876') },
            { lat: Number('39.460865'), lng: Number('-0.356629') },
            { lat: Number('39.460686'), lng: Number('-0.356303') },
            { lat: Number('39.460497'), lng: Number('-0.355896') },
            { lat: Number('39.460275'), lng: Number('-0.355261') },
            { lat: Number('39.460086'), lng: Number('-0.354500') },
            { lat: Number('39.459989'), lng: Number('-0.354198') },
            { lat: Number('39.459673'), lng: Number('-0.353900') },
            { lat: Number('39.459559'), lng: Number('-0.353458') },
            { lat: Number('39.459588'), lng: Number('-0.353269') },
            { lat: Number('39.459549'), lng: Number('-0.353235') },
            { lat: Number('39.459366'), lng: Number('-0.352965') },
            { lat: Number('39.459168'), lng: Number('-0.352681') },
            { lat: Number('39.458844'), lng: Number('-0.352215') },
            { lat: Number('39.458546'), lng: Number('-0.351780') },
            { lat: Number('39.457785'), lng: Number('-0.350672') },
            { lat: Number('39.457337'), lng: Number('-0.350028') },
            { lat: Number('39.457059'), lng: Number('-0.349621') },
            { lat: Number('39.456843'), lng: Number('-0.349310') },
        ],
        fin: { lat: Number('39.456730'), lng: Number('-0.349399') },
        imagen: "imagenes/imagenes-aventuras/valencia/cac_patinaje.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/cac_mapa.jpg",
        imagen3:"imagenes/imagenes-aventuras/valencia/pano_cac.jpg",
        video: "",
    },
    // Parada 13: Mirador de la Ciudad de las Artes y de las Ciencias: Opera Reina Sofía (Párrafos: 270, 3-C, 271)
    {
        id: "Av34km-P-13",
        tipo: "parada",
        parada: 13, // mapa número 13
        mapa_numero: 13,
        nombre: "Mirador de la Ciudad de las Artes y de las Ciencias: Ópera Reina Sofía",
        coordenadas:  { lat: Number('39.456730'), lng: Number('-0.349399') },
        imagen: "imagenes/imagenes-aventuras/valencia/pano_cac.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/reina_sofia_side.jpg"
    },
    // Parada 14/15: Mirador de la Ciudad de las Artes y de las Ciencias: Museo Principe Felipe (Párrafos: 272, 21-E, 273, 275)
    {
        id: "Av34km-P-14y15",
        tipo: "parada",
        parada: 14, // mapa números 14/15
        mapa_numero: "14/15",
        nombre: "Mirador de la Ciudad de las Artes y de las Ciencias: Museo Príncipe Felipe",
        coordenadas:  { lat: Number('39.456689'), lng: Number('-0.349407') },
        imagen: "imagenes/imagenes-aventuras/valencia/pano_cac.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/museo_principe_felipe.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/cac_6.jpg",
    },
    // Tramo -→16: Mirador de la Ciudad de las Artes y de las Ciencias: Opera Reina Sofía y Museo Principe Felipe → Puente l'Assut de l'Or (Párrafos: 276, 22)
    {
        id: "Av34km-TR-sn-16",
        tipo: "tramo",
        tramo: 11, // De sin número en el mapa a mapa número 16
        mapa_numero: "-→16",
        nombre: "Mirador de la Ciudad de las Artes y de las Ciencias → Puente de l'Assut de l'Or",
        inicio: { lat: Number('39.456689'), lng: Number('-0.349407') },
        waypoints:
        [
            //comentadas porque la ruta ha cambiado pero aún pueden ser útiles en el futuro//
            //{ lat: Number('39.456661'), lng: Number('-0.349362') },
            //{ lat: Number('39.456532'), lng: Number('-0.349333') },
            //{ lat: Number('39.456457'), lng: Number('-0.349199') },
            //{ lat: Number('39.456205'), lng: Number('-0.348962') },
            //{ lat: Number('39.456353'), lng: Number('-0.348608') },
            //{ lat: Number('39.456239'), lng: Number('-0.348377') },
            //FIN comentadas porque la ruta ha cambiado pero aún pueden ser útiles en el futuro//
            { lat: Number('39.456800'), lng: Number('-0.349252') },
            { lat: Number('39.456484'), lng: Number('-0.348792') },
            { lat: Number('39.456243'), lng: Number('-0.348433') },
            { lat: Number('39.456257'), lng: Number('-0.348392') },
            { lat: Number('39.455986'), lng: Number('-0.348276') },
        ],
        fin: { lat: Number('39.455825'), lng: Number('-0.348149') },
        imagen: "imagenes/imagenes-aventuras/valencia/pano_cac.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_assut_2.jpg",
        video: "",
    },
    // Parada 16: Puente l'Assut de l'Or (Reto10puzzle PZ-09) (Párrafos: 277, 278)
    {
        id: "Av34km-P-16",
        tipo: "parada",
        parada: 15, // mapa número 16
        mapa_numero: 16,
        nombre: "Puente de l'Assut de l'Or",
        coordenadas:  { lat: Number('39.455825'), lng: Number('-0.348149') },
        imagen: "imagenes/imagenes-aventuras/valencia/puente_assut_2.jpg",
    },
    // Tramo 16→17/18: Puente l'Assut de l'Or → Ágora y Oceanogràfic (Párrafos: 279)
    {
        id: "Av34km-TR-16-17y18",
        tipo: "tramo",
        tramo: 12, // De mapa número 16 a mapa número 17/18
        mapa_numero: "16→17/18",
        nombre: "Puente de l'Assut de l'Or → Ágora y Oceanogràfic",
        inicio: { lat: Number('39.455825'), lng: Number('-0.348149') },
        waypoints:
        [
            { lat: Number('39.455900'), lng: Number('-0.348190') },
            { lat: Number('39.455230'), lng: Number('-0.349190') },
            { lat: Number('39.454320'), lng: Number('-0.350550') },
            { lat: Number('39.453790'), lng: Number('-0.351300') },
            { lat: Number('39.453620'), lng: Number('-0.351120') },
        ],
        fin: { lat: Number('39.453520'), lng: Number('-0.350810') },
        imagen: "imagenes/imagenes-aventuras/valencia/puente_assut_2.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/agora.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/oceanografic.jpg",
        imagen4:"imagenes/imagenes-aventuras/valencia/agora_oceanografic.jpg",
        video: "",
    },
    // Parada 17/18: Ágora y Oceanogràfic (Párrafos: 281, 24-F, 282, 283, 27, 284)
    {
        id: "Av34km-P-17y18",
        tipo: "parada",
        parada: 16, // mapa números 17/18
        mapa_numero: "17/18",
        nombre: "Ágora y Oceanogràfic",
        coordenadas:  { lat: Number('39.453520'), lng: Number('-0.350810') },
        imagen: "imagenes/imagenes-aventuras/valencia/agora_oceanografic.jpg",
    },
    // Tramo 17/18→19: Ágora y Oceanogràfic → Umbracle (Párrafos: 285, 28)
    {
        id: "Av34km-TR-17y18-19",
        tipo: "tramo",
        tramo: 13, // De mapa número 17/18 a mapa número 19
        mapa_numero: "17/18→19",
        nombre: "Ágora y Oceanogràfic → Umbracle",
        inicio: { lat: Number('39.453520'), lng: Number('-0.350810') },
        waypoints:
        [
            { lat: Number('39.453620'), lng: Number('-0.351120') },
            { lat: Number('39.453958'), lng: Number('-0.351566') },
            { lat: Number('39.454040'), lng: Number('-0.352035') },
            { lat: Number('39.454078'), lng: Number('-0.352015') },
            { lat: Number('39.454067'), lng: Number('-0.351911') },
            { lat: Number('39.454080'), lng: Number('-0.351803') },
            { lat: Number('39.454138'), lng: Number('-0.351741') },
            { lat: Number('39.454216'), lng: Number('-0.351765') },
            { lat: Number('39.454288'), lng: Number('-0.351873') },
            { lat: Number('39.454473'), lng: Number('-0.351941') },
            { lat: Number('39.454990'), lng: Number('-0.352570') },
            { lat: Number('39.455460'), lng: Number('-0.353270') },

        ],
        fin: { lat: Number('39.455635'), lng: Number('-0.353670') },
        imagen: "imagenes/imagenes-aventuras/valencia/agora_oceanografic.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/umbracle.jpg",
        video: "",
    },
    // Parada 19: Umbracle (Reto 11) (Párrafos: 286, 292)
    {
        id: "Av34km-P-19",
        tipo: "parada",
        parada: 17, // mapa número 19
        mapa_numero: 19,
        nombre: "Umbracle",
        coordenadas:  { lat: Number('39.455635'), lng: Number('-0.353670') },
        imagen: "imagenes/imagenes-aventuras/valencia/umbracle.jpg",

    },
    // Tramo 19→20: Umbracle → Hemisféric (Párrafos: 287, 290)
    {
        id: "Av34km-TR-19-20",
        tipo: "tramo",
        tramo: 14, // De mapa número 19 a mapa número 20
        mapa_numero: "19→13→20",
        nombre: "Umbracle → Hemisfèric",
        inicio: { lat: Number('39.455635'), lng: Number('-0.353670') },
        waypoints:
        [
            { lat: Number('39.456678'), lng: Number('-0.355255') },
            { lat: Number('39.457553'), lng: Number('-0.356357') },
            { lat: Number('39.458643'), lng: Number('-0.357172') },
            { lat: Number('39.459348'), lng: Number('-0.357818') },
            { lat: Number('39.459003'), lng: Number('-0.356469') },
            { lat: Number('39.458205'), lng: Number('-0.354901') },
        ],
        fin: { lat: Number('39.457675'), lng: Number('-0.353992') },
        imagen: "imagenes/imagenes-aventuras/valencia/umbracle.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/reina_sofia_front.jpg",
        imagen3:"imagenes/imagenes-aventuras/valencia/hemisferic.jpg",
        video: "",
    },
    // Parada 20: Hemisféric (Reto 12) (Párrafos: 291, 707)
    {
        id: "Av34km-P-20",
        tipo: "parada",
        parada: 18, // mapa número 20
        mapa_numero: 20,
        nombre: "Hemisfèric",
        coordenadas:  { lat: Number('39.457675'), lng: Number('-0.353992') },
        imagen: "imagenes/imagenes-aventuras/valencia/hemisferic.jpg",
    },
    // Tramo 20→7: Hemisfèric → Puente de la Mar (Párrafos: 293, 30)
    {
        id: "Av34km-TR-20-7",
        tipo: "tramo",
        tramo: 15, // De mapa número 20 a mapa número 7
        mapa_numero: "20→7",
        nombre: "Hemisfèric → Puente de la Mar",
        inicio: { lat: Number('39.457675'), lng: Number('-0.353992') },
        waypoints:
        [
            { lat: Number('39.457838'), lng: Number('-0.353730') },
            { lat: Number('39.458224'), lng: Number('-0.353780') },
            { lat: Number('39.458632'), lng: Number('-0.354407') },
            { lat: Number('39.459077'), lng: Number('-0.355962') },
            { lat: Number('39.459412'), lng: Number('-0.357080') },
            { lat: Number('39.459684'), lng: Number('-0.358352') },
            { lat: Number('39.460893'), lng: Number('-0.359343') },
            { lat: Number('39.462333'), lng: Number('-0.360201') },
            { lat: Number('39.463831'), lng: Number('-0.360717') },
            { lat: Number('39.466314'), lng: Number('-0.362187') },
            { lat: Number('39.467368'), lng: Number('-0.362825') },
            { lat: Number('39.468523'), lng: Number('-0.363562') },
            { lat: Number('39.469606'), lng: Number('-0.364172') },
            { lat: Number('39.470128'), lng: Number('-0.364533') },
            { lat: Number('39.470169'), lng: Number('-0.364142') },
            { lat: Number('39.470406'), lng: Number('-0.364173') },
        ],
        fin: { lat: Number('39.470617'), lng: Number('-0.363887') },
        imagen: "imagenes/imagenes-aventuras/valencia/pano_cac.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/hemisferic.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/puente_reino_gargola.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/puente_reino_gargola_down.jpg",
        imagen5: "imagenes/imagenes-aventuras/valencia/puente_angel_custodio.jpg",
        imagen6: "imagenes/imagenes-aventuras/valencia/palau_de_la_musica.jpg",
        imagen7: "imagenes/imagenes-aventuras/valencia/puente_aragon_down.jpg",
        imagen8: "imagenes/imagenes-aventuras/valencia/pont_de_la_mar_down.jpg",
        video: "",
    },
    // Parada 7b: Puente de la Mar (Reto 13) (Párrafos: 294, 295)
    {
        id: "Av34km-P-7b",
        tipo: "parada",
        parada: 19, // mapa número 7
        mapa_numero: 7,
        nombre: "Puente de la Mar",
        coordenadas:  { lat: Number('39.470617'), lng: Number('-0.363887') },
        imagen: "imagenes/imagenes-aventuras/valencia/pont_de_la_mar_down.jpg",
    },
    // Tramo 7→22: Puente de la Mar → Puerta de la Mar (Párrafos: 296, 297, 10, 298, 31, 299, 245, 31-C)
    {
        id: "Av34km-TR-7-22",
        tipo: "tramo",
        tramo: 16, // De mapa número 7 a mapa número 22, pasando por mapa número 21
        mapa_numero: "7→6→21→22",
        nombre: "Puente de la Mar → Puerta de la Mar",
        inicio: { lat: Number('39.470617'), lng: Number('-0.363887') },
        waypoints:
        [
            { lat: Number('39.470599'), lng: Number('-0.363375') },
            { lat: Number('39.470393'), lng: Number('-0.363195') },
            { lat: Number('39.470431'), lng: Number('-0.362907') },
            { lat: Number('39.471009'), lng: Number('-0.363373') },
            { lat: Number('39.471705'), lng: Number('-0.363960') },
            { lat: Number('39.471775'), lng: Number('-0.363853') },
            { lat: Number('39.471569'), lng: Number('-0.363694') },
            { lat: Number('39.471621'), lng: Number('-0.363449') },
            { lat: Number('39.471527'), lng: Number('-0.363495') },
            { lat: Number('39.471063'), lng: Number('-0.364554') },
            { lat: Number('39.470789'), lng: Number('-0.365355') },
            { lat: Number('39.470571'), lng: Number('-0.365544') },
            { lat: Number('39.471018'), lng: Number('-0.366466') },
            { lat: Number('39.471757'), lng: Number('-0.368081') },
            { lat: Number('39.472201'), lng: Number('-0.368001') },
            { lat: Number('39.472377'), lng: Number('-0.368183') },
            { lat: Number('39.472445'), lng: Number('-0.368513') },
            { lat: Number('39.472380'), lng: Number('-0.368756') },
        ],
        fin: { lat: Number('39.472081'), lng: Number('-0.368912') },
        imagen: "imagenes/imagenes-aventuras/valencia/pont_de_la_mar_down.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_flores_subida.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/puente_flores_subida_2.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/puente_de_las_flores.jpg",
        imagen5: "imagenes/imagenes-aventuras/valencia/puente_flores_top.jpg",
        imagen6: "imagenes/imagenes-aventuras/valencia/puente_flores_agua.jpg",
        imagen7: "imagenes/imagenes-aventuras/valencia/puerta_mar.jpg",
        video: "",
    },
    // Parada 22: Puerta de la Mar (Reto 14) (Párrafos: 300, 227, 301, 302)
    {
        id: "Av34km-P-22",
        tipo: "parada",
        parada: 20, // mapa número 22
        mapa_numero: 22,
        nombre: "Puerta de la Mar",
        coordenadas:  { lat: Number('39.472081'), lng: Number('-0.368912') },
        imagen: "imagenes/imagenes-aventuras/valencia/puerta_mar.jpg",
    },
    // Tramo 22→23: Puerta de la Mar → Casa de los Dragones (Párrafos: 303, 33)
    {
        id: "Av34km-TR-22-23",
        tipo: "tramo",
        tramo: 17, // De mapa número 22 a mapa número 23
        mapa_numero: "22→23",
        nombre: "Puerta de la Mar → Casa de los Dragones",
        inicio: { lat: Number('39.472081'), lng: Number('-0.368912') },
        waypoints:
        [
            { lat: Number('39.471813'), lng: Number('-0.368974') },
            { lat: Number('39.471722'), lng: Number('-0.368756') },
            { lat: Number('39.471539'), lng: Number('-0.368960') },
            { lat: Number('39.471278'), lng: Number('-0.369235') },
            { lat: Number('39.470835'), lng: Number('-0.369726') },
            { lat: Number('39.470654'), lng: Number('-0.369927') },
            { lat: Number('39.470436'), lng: Number('-0.370165') },
            { lat: Number('39.470349'), lng: Number('-0.370248') },
            { lat: Number('39.470273'), lng: Number('-0.370069') },
            { lat: Number('39.470139'), lng: Number('-0.369976') },
        ],
        fin: { lat: Number('39.470192'), lng: Number('-0.369919') },
        imagen: "imagenes/imagenes-aventuras/valencia/puerta_mar.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/calle_colon.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/casa_dragones.jpg",
        video: "",
    },
    // Parada 23: Casa de los Dragones (Reto: 15) (Párrafos: 304, 305)
    {
        id: "Av34km-P-23",
        tipo: "parada",
        parada: 21, // mapa número 23
        mapa_numero: 23,
        nombre: "Casa de los Dragones",
        coordenadas: { lat: Number('39.470192'), lng: Number('-0.369919') },
        imagen: "imagenes/imagenes-aventuras/valencia/casa_dragones.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/casa_dragones_dragon.jpg",
    },
    // Tramo 23→24: Casa de los Dragones → Mercado de Colón (Front) (Párrafos: 306, 31-B)
    {
        id: "Av34km-TR-23-24",
        tipo: "tramo",
        tramo: 18, // De mapa número 23 a mapa número 24
        mapa_numero: "23→24",
        nombre: "Casa de los Dragones → Mercado de Colón",
        inicio: { lat: Number('39.470192'), lng: Number('-0.369919') },
        waypoints:
        [
            { lat: Number('39.470099'), lng: Number('-0.369940') },
            { lat: Number('39.469897'), lng: Number('-0.369794') },
            { lat: Number('39.469042'), lng: Number('-0.369188') },
            { lat: Number('39.468706'), lng: Number('-0.368954') },
        ],
        fin: { lat: Number('39.468727'), lng: Number('-0.368908') },
        imagen: "imagenes/imagenes-aventuras/valencia/casa_dragones.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/mercado_colon.jpg",
        video: "",
    },
    // Parada 24a: Mercado de Colón 1 (Reto: 16) (Párrafos: 308, 309, 310)
    {
        id: "Av34km-P-24a",
        tipo: "parada",
        parada: 22, // mapa número 24
        mapa_numero: 24,
        nombre: "Mercado de Colón",
        coordenadas: { lat: Number('39.468727'), lng: Number('-0.368908') },
        imagen: "imagenes/imagenes-aventuras/valencia/mercado_colon.jpg",
    },
    // Parada 24b: Mercado de Colón 2 (Reto: 17) (Párrafos: 311, 312)
    {
        id: "Av34km-P-24b",
        tipo: "parada",
        parada: 23, // mapa número 24
        mapa_numero: 24,
        nombre: "Mercado de Colón",
        coordenadas: { lat: Number('39.468722'), lng: Number('-0.368902') },
        imagen: "imagenes/imagenes-aventuras/valencia/mercado_colon.jpg",
    },
    // Parada 24c: Mercado de Colón 3 (Reto: 18) (Párrafos: 313)
    {
        id: "Av34km-P-24c",
        tipo: "parada",
        parada: 24, // mapa número 24
        mapa_numero: 24,
        nombre: "Mercado de Colón",
        coordenadas: { lat: Number('39.468712'), lng: Number('-0.368897') },
        imagen: "imagenes/imagenes-aventuras/valencia/mercado_colon.jpg",
    },
    // Tramo 24→24: Mercado de Colón Front → Mercado de Colón Back (Párrafos: 314, 307)
    {
        id: "Av34km-TR-24-24",
        tipo: "tramo",
        tramo: 19, // De mapa número 24 a mapa número 24
        mapa_numero: "24→24",
        nombre: "Mercado de Colón → Mercado de Colón",
        inicio: { lat: Number('39.468712'), lng: Number('-0.368897') },
        waypoints:
        [
            { lat: Number('39.468479'), lng: Number('-0.368752') },
            { lat: Number('39.468593'), lng: Number('-0.368502') },
            { lat: Number('39.468803'), lng: Number('-0.368004') },
            { lat: Number('39.468984'), lng: Number('-0.367685') },
            { lat: Number('39.469144'), lng: Number('-0.367817') },
        ],
        fin: { lat: Number('39.469161'), lng: Number('-0.367874') },
        imagen: "imagenes/imagenes-aventuras/valencia/mercado_colon.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/mercado_de_colon_2.jpg",
        video: "",
    },
    // Parada 24d: Mercado de Colón Back (Reto19Puzzle PZ-20) (Párrafos: 315, 316)
    {
        id: "Av34km-P-24d",
        tipo: "parada",
        parada: 25, // mapa número 24
        mapa_numero: 24,
        nombre: "Mercado de Colón",
        coordenadas: { lat: Number('39.469161'), lng: Number('-0.367874') },
        imagen: "imagenes/imagenes-aventuras/valencia/mercado_de_colon_2.jpg",
    },
    // Tramo 24→25: Mercado de Colón Back → Antigua Puerta Judía de la Muralla en Calle Colón (Párrafos: 317, 36)
    {
        id: "Av34km-TR-24-25",
        tipo: "tramo",
        tramo: 20, // De mapa número 24 a mapa número 25
        mapa_numero: "24→25",
        nombre: "Mercado de Colón → Antigua Puerta Judía de la Muralla en Calle Colón",
        inicio: { lat: Number('39.469169'), lng: Number('-0.367883') },
        waypoints:
        [
            { lat: Number('39.469406'), lng: Number('-0.367986') },
            { lat: Number('39.469760'), lng: Number('-0.368246') },
            { lat: Number('39.470116'), lng: Number('-0.368490') },
            { lat: Number('39.470531'), lng: Number('-0.368768') },
            { lat: Number('39.471024'), lng: Number('-0.369134') },
            { lat: Number('39.471219'), lng: Number('-0.369323') },
            { lat: Number('39.470843'), lng: Number('-0.369728') },
            { lat: Number('39.470505'), lng: Number('-0.370108') },
            { lat: Number('39.470200'), lng: Number('-0.370436') },
            { lat: Number('39.470270'), lng: Number('-0.370520') },
        ],
        fin: { lat: Number('39.470209'), lng: Number('-0.370656') },
        imagen: "imagenes/imagenes-aventuras/valencia/mercado_de_colon_2.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/calle_colon_2.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/ruinas_calle_colon.jpg",
        video: "",
    },
    // Parada 25: Antigua Puerta Judía de la Muralla en Calle Colón (Párrafos: 318)
    {
        id: "Av34km-P-25",
        tipo: "parada",
        parada: 26, // mapa número 25
        mapa_numero: 25,
        nombre: "Antigua Puerta Judía de la Muralla en Calle Colón",
        coordenadas: { lat: Number('39.470209'), lng: Number('-0.370656') },
        imagen: "imagenes/imagenes-aventuras/valencia/ruinas_calle_colon.jpg",
    },
    // Tramo 25→26: Antigua Puerta Judía de la Muralla en Calle Colón → Plaza de Toros (Párrafos: 319, 37)
    {
        id: "Av34km-TR-25-26",
        tipo: "tramo",
        tramo: 21, // De mapa número 25 a mapa número 26
        mapa_numero: "25→26",
        nombre: "Antigua Puerta Judía de la Muralla en Calle Colón → Plaza de Toros",
        inicio: { lat: Number('39.470209'), lng: Number('-0.370656') },
        waypoints:
        [
            { lat: Number('39.470270'), lng: Number('-0.370520') },
            { lat: Number('39.470200'), lng: Number('-0.370436') },
            { lat: Number('39.470040'), lng: Number('-0.370620') },
            { lat: Number('39.469791'), lng: Number('-0.370948') },
            { lat: Number('39.469683'), lng: Number('-0.371090') },
            { lat: Number('39.469514'), lng: Number('-0.371324') },
            { lat: Number('39.469374'), lng: Number('-0.371533') },
            { lat: Number('39.469137'), lng: Number('-0.371866') },
            { lat: Number('39.468995'), lng: Number('-0.372075') },
            { lat: Number('39.468787'), lng: Number('-0.372379') },
            { lat: Number('39.468601'), lng: Number('-0.372616') },
            { lat: Number('39.468410'), lng: Number('-0.372897') },
            { lat: Number('39.468151'), lng: Number('-0.373276') },
            { lat: Number('39.467896'), lng: Number('-0.373645') },
            { lat: Number('39.467740'), lng: Number('-0.373869') },
            { lat: Number('39.467509'), lng: Number('-0.374194') },
            { lat: Number('39.467161'), lng: Number('-0.374708') },
            { lat: Number('39.467072'), lng: Number('-0.374883') },
            { lat: Number('39.467048'), lng: Number('-0.374994') },
            { lat: Number('39.467040'), lng: Number('-0.375190') },
            { lat: Number('39.467106'), lng: Number('-0.375551') },
        ],
        fin: { lat: Number('39.467031'), lng: Number('-0.375683') },
        imagen: "imagenes/imagenes-aventuras/valencia/ruinas_calle_colon.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/calle_colon_2.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/plaza_toros.jpg",
        video: "",
    },
    // Parada 26: Plaza de Toros(Reto: 20) (Párrafos: 320, 321, 323, 322)
    {
        id: "Av34km-P-26",
        tipo: "parada",
        parada: 27, // mapa número 26
        mapa_numero: 26,
        nombre: "Plaza de Toros",
        coordenadas: { lat: Number('39.467031'), lng: Number('-0.375683') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_toros.jpg",
    },
    // Tramo 26→27: Plaza de Toros → Estación del Norte (Párrafos: 324, 37-B)
    {
        id: "Av34km-TR-26-27",
        tipo: "tramo",
        tramo: 22, // De mapa número 26 a mapa número 27
        mapa_numero: "26→27",
        nombre: "Plaza de Toros → Estación del Norte",
        inicio: { lat: Number('39.467031'), lng: Number('-0.375683') },
        waypoints:
        [
            { lat: Number('39.467215'), lng: Number('-0.375988') },
            { lat: Number('39.467318'), lng: Number('-0.376425') },
            { lat: Number('39.467411'), lng: Number('-0.376851') },
        ],
        fin: { lat: Number('39.467381'), lng: Number('-0.377117') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_toros.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/estacion_norte.jpg",
        video: "",
    },
    // Parada 27a: (Reto: 21) (Párrafos: 325, 326)
    {
        id: "Av34km-P-27a",
        tipo: "parada",
        parada: 28, // mapa número 27
        mapa_numero: 27,
        nombre: "Estación del Norte (Tren)",
        coordenadas: { lat: Number('39.467381'), lng: Number('-0.377117') },
        imagen: "imagenes/imagenes-aventuras/valencia/estacion_norte.jpg",
    },
    // Tramo 27→27: Estación del Norte (exterior) → Estación del Norte (interior) (Párrafos: 327, 330)
    {
        id: "Av34km-TR-27-27",
        tipo: "tramo",
        tramo: 23, // De mapa número 27 a mapa número 27
        mapa_numero: "27→27",
        nombre: "Estación del Norte → Estación del Norte",
        inicio: { lat: Number('39.467381'), lng: Number('-0.377117') },
        waypoints:
        [
            { lat: Number('39.467149'), lng: Number('-0.377185') },
        ],
        fin: { lat: Number('39.467000'), lng: Number('-0.377270') },
        imagen: "imagenes/imagenes-aventuras/valencia/estacion_norte.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/estacion_interior_2.jpeg",
        video: "",
    },
    // Parada 27b: Estación del Norte (interior) (Reto: 22) (Párrafos: 328, 329)
    {
        id: "Av34km-P-27b",
        tipo: "parada",
        parada: 29, // mapa número 27
        mapa_numero: 27,
        nombre: "Estación del Norte",
        coordenadas: { lat: Number('39.467000'), lng: Number('-0.377270') },
        imagen: "imagenes/imagenes-aventuras/valencia/estacion_interior_2.jpeg",
    },
    // Tramo 27→28: Estación del Norte (interior) → Plaza del Ayuntamiento (Párrafos: 331)
    {
        id: "Av34km-TR-27-28",
        tipo: "tramo",
        tramo: 24, // De mapa número 27 a mapa número 28
        mapa_numero: "27→28",
        nombre: "Estación del Norte → Plaza del Ayuntamiento",
        inicio: { lat: Number('39.467000'), lng: Number('-0.377270') },
        waypoints:
        [
            { lat: Number('39.467382'), lng: Number('-0.377115') },
            { lat: Number('39.467611'), lng: Number('-0.377288') },
            { lat: Number('39.467989'), lng: Number('-0.377120') },
            { lat: Number('39.468307'), lng: Number('-0.377075') },
            { lat: Number('39.468450'), lng: Number('-0.377011') },
            { lat: Number('39.468442'), lng: Number('-0.376905') },
            { lat: Number('39.468810'), lng: Number('-0.376859') },
            { lat: Number('39.469071'), lng: Number('-0.376831') },
            { lat: Number('39.469169'), lng: Number('-0.376658') },
            { lat: Number('39.469359'), lng: Number('-0.376649') },
            { lat: Number('39.469518'), lng: Number('-0.376830') },
        ],
        fin: { lat: Number('39.469710'), lng: Number('-0.376930') },
        imagen: "imagenes/imagenes-aventuras/valencia/estacion_norte.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/ayuntamiento.jpg",
        video: "",
    },
    // Parada 28/29: Plaza del Ayuntamiento y Edificio Ayuntamiento (Exterior) (reto 23) (Párrafos: 38, 263, 217, 40, 334, 336, 337, 338)
    {
        id: "Av34km-P-28y29",
        tipo: "parada",
        parada: 30, // mapa números 28/29
        mapa_numero: "28/29",
        nombre: "Plaza del Ayuntamiento",
        coordenadas: { lat: Number('39.469710'), lng: Number('-0.376930') },
        imagen: "imagenes/imagenes-aventuras/valencia/ayuntamiento.jpg",
    },
    // Parada 29: Edificio del Ayuntamiento (Fábula del Murciélago e interior del Ayuntamiento) (Párrafos: 339, 340, 341, 54)
    {
        id: "Av34km-P-29",
        tipo: "parada",
        parada: 31, // mapa número 29
        mapa_numero: 29,
        nombre: "Edificio del Ayuntamiento",
        coordenadas: { lat: Number('39.469610'), lng: Number('-0.376870') },
        imagen: "imagenes/imagenes-aventuras/valencia/ayuntamiento.jpg",
    },
    // Tramo 29→30: Edificio del Ayuntamiento → Palacio de Comunicaciones (Correos) (Párrafos: 692, 342)
    {
        id: "Av34km-TR-29-30",
        tipo: "tramo",
        tramo: 25, // De mapa número 29 a mapa número 30
        mapa_numero: "29→30",
        nombre: "Edificio del Ayuntamiento → Palacio de Comunicaciones (Correos)",
        inicio: { lat: Number('39.469610'), lng: Number('-0.376870') },
        waypoints: [
            { lat: Number('39.469409'), lng: Number('-0.376853') },
            { lat: Number('39.469365'), lng: Number('-0.376608') },
            { lat: Number('39.469330'), lng: Number('-0.376148') },
            { lat: Number('39.469358'), lng: Number('-0.376060') },
            { lat: Number('39.469224'), lng: Number('-0.375661') },
        ],
        fin: { lat: Number('39.469420'), lng: Number('-0.375590') },
        imagen: "imagenes/imagenes-aventuras/valencia/ayuntamiento.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/correos.jpg",
        video: "",
    },
    // Parada 30a: Palacio de Comunicaciones (Correos) (Reto 24) (Párrafos: 343, 344)
    {
        id: "Av34km-P-30a",
        tipo: "parada",
        parada: 32, // mapa número 30
        mapa_numero: 30,
        nombre: "Palacio de Comunicaciones (Correos)",
        coordenadas: { lat: Number('39.469420'), lng: Number('-0.375590') },
        imagen: "imagenes/imagenes-aventuras/valencia/correos.jpg",
    },

    // Parada 30b: Edificio Suay - La Equitativa (Reto 25) (Párrafos: 693, 693-B)
    {
        id: "Av34km-P-30b",
        tipo: "parada",
        parada: 33, // mapa número 30
        mapa_numero: 30,
        nombre: "Edificio Suay - La Equitativa",
        coordenadas: { lat: Number('39.469420'), lng: Number('-0.375590') },
        imagen: "imagenes/imagenes-aventuras/valencia/edificio_suay.jpg",
    },
    // Tramo 30→31: Palacio de Comunicaciones (Correos) → Banco de Valencia (Párrafos: 345, 347, 348, 42)
    {
        id: "Av34km-TR-30-31",
        tipo: "tramo",
        tramo: 26, // De mapa número 30 a mapa número 31
        mapa_numero: "30→31",
        nombre: "Palacio de Comunicaciones → Banco de València",
        inicio: { lat: Number('39.469610'), lng: Number('-0.375680') },
        waypoints: [
            { lat: Number('39.469980'), lng: Number('-0.375870') },
            { lat: Number('39.470300'), lng: Number('-0.375900') },
            { lat: Number('39.470390'), lng: Number('-0.375050') },
            { lat: Number('39.470430'), lng: Number('-0.374270') }
        ],
        fin: { lat: Number('39.470610'), lng: Number('-0.374080') },
        imagen: "imagenes/imagenes-aventuras/valencia/correos.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/calle_barcas.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/banco_de_valencia.jpg",
        video: "",
    },

    // Parada 31: Banco de Valencia (Reto: 26) (Párrafos: 349, 350)
    {
        id: "Av34km-P-31",
        tipo: "parada",
        parada: 34, // mapa número 31
        mapa_numero: 31,
        nombre: "Banco de València",
        coordenadas: { lat: Number('39.470610'), lng: Number('-0.374080') },
        imagen: "imagenes/imagenes-aventuras/valencia/banco_de_valencia.jpg",
    },

    // Tramo 31→32: Banco de Valencia → Palacio del Marqués de Dos Aguas "Museo Nacional de Cerámica" (Párrafos: 351, 43, 352, 353, 354)
    {
        id: "Av34km-TR-31-32",
        tipo: "tramo",
        tramo: 27, // De mapa número 31 a mapa número 32
        mapa_numero: "31→32",
        nombre: "Banco de València → Palacio del Marqués de Dos Aguas (Museo Nacional de Cerámica)",
        inicio: { lat: Number('39.470610'), lng: Number('-0.374080') },
        waypoints: [
            { lat: Number('39.471190'), lng: Number('-0.374230') },
            { lat: Number('39.472140'), lng: Number('-0.374460') },
            { lat: Number('39.472750'), lng: Number('-0.374450') }
        ],
        fin: { lat: Number('39.472760'), lng: Number('-0.374670') },
        imagen: "imagenes/imagenes-aventuras/valencia/banco_de_valencia.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/iglesia_san_juan_cruz.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/marques_dos_aguas_2.jpg",
        video: "",
    },

    // Parada 32: Palacio del Marqués de Dos Aguas "Museo Nacional de Cerámica" (Párrafos: 356, 357)
    {
        id: "Av34km-P-32",
        tipo: "parada",
        parada: 35, // mapa número 32
        mapa_numero: 32,
        nombre: "Palacio del Marqués de Dos Aguas (Museo Nacional de Cerámica)",
        coordenadas: { lat: Number('39.472760'), lng: Number('-0.374670') },
        imagen: "imagenes/imagenes-aventuras/valencia/marques_dos_aguas_1.jpg",
        imagen2:"imagenes/imagenes-aventuras/valencia/museo_ceramica_9.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/museo_ceramica_8.jpg",
    },

    // Tramo 32→33: Palacio del Marqués de Dos Aguas "Museo Nacional de Cerámica" → Mercado Central (Párrafos: 358, 359, 360, 44)
    {
        id: "Av34km-TR-32-33",
        tipo: "tramo",
        tramo: 28, // De mapa número 32 a mapa número 33
        mapa_numero: "32→28→33",
        nombre: "Palacio del Marqués → Mercado Central",
        inicio: { lat: Number('39.472760'), lng: Number('-0.374670') },
        waypoints: [
            { lat: Number('39.473030'), lng: Number('-0.375270') },
            { lat: Number('39.473080'), lng: Number('-0.375830') },
            { lat: Number('39.473150'), lng: Number('-0.376080') },
            { lat: Number('39.472610'), lng: Number('-0.376540') },
            { lat: Number('39.472160'), lng: Number('-0.376840') },
            { lat: Number('39.472400'), lng: Number('-0.377050') },
            { lat: Number('39.473190'), lng: Number('-0.377650') },
        ],
        fin: { lat: Number('39.473770'), lng: Number('-0.378320') },
        imagen: "imagenes/imagenes-aventuras/valencia/marques_dos_aguas_1.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/calle_san_vicente.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/mercado_central.jpg",
        video: "",
    },

    // Parada 33: Mercado central (Reto 27) (Párrafos: 701, 45-F, 361, 362, 363, 364)
    {
        id: "Av34km-P-33",
        tipo: "parada",
        parada: 36, // mapa número 33
        mapa_numero: 33,
        nombre: "Mercado Central",
        coordenadas: { lat: Number('39.473770'), lng: Number('-0.378320') },
        imagen: "imagenes/imagenes-aventuras/valencia/mercado_central.jpg",
    },

    // Tramo 33→34: Mercado Central → Iglesia de los Santos Juanes (Párrafos: 274, 45)
    {
        id: "Av34km-TR-33-34",
        tipo: "tramo",
        tramo: 29, // De mapa número 33 a mapa número 34
        mapa_numero: "33→34",
        nombre: "Mercado Central → Iglesia de los Santos Juanes (San Juan del Mercado)",
        inicio: { lat: Number('39.473770'), lng: Number('-0.378320') },
        waypoints: [
            { lat: Number('39.474080'), lng: Number('-0.378620') },
        ],
        fin: { lat: Number('39.474250'), lng: Number('-0.378950') },
        imagen: "imagenes/imagenes-aventuras/valencia/mercado_central.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/iglesia_san_juan_del_mercado.jpg",
        video: "",
    },

    // Parada 34a: Iglesia de los Santos Juanes o San Juan del Mercado 1 (Reto 28) (Párrafos: 365, 366)
    {
        id: "Av34km-P-34a",
        dibujos: ["san-juan-del-mercado-principal"],
        tipo: "parada",
        parada: 37, // mapa número 34
        mapa_numero: 34,
        nombre: "Iglesia de los Santos Juanes (San Juan del Mercado)",
        coordenadas: { lat: Number('39.474250'), lng: Number('-0.378950') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_juan_del_mercado.jpg",
    },

    // Parada 34b: Iglesia de los Santos Juanes 2 (San Juan del Mercado) (Reto 29) (Párrafos: 368, 367)
    {
        id: "Av34km-P-34b",
        tipo: "parada",
        parada: 38, // mapa número 34
        mapa_numero: 34,
        nombre: "Iglesia de los Santos Juanes (San Juan del Mercado)",
        coordenadas: { lat: Number('39.474240'), lng: Number('-0.378890') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_juan_del_mercado.jpg",
    },

    // Tramo 34→35: Iglesia Santos Juanes (San Juan del Mercado) → Lonja de Valencia (Mercado de la Seda) (Párrafos: 369, 46)
    {
        id: "Av34km-TR-34-35",
        tipo: "tramo",
        tramo: 30, // De mapa número 34 a mapa número 35
        mapa_numero: "34→35",
        nombre: "Iglesia Santos Juanes (San Juan del Mercado) → Lonja de València (Mercado de la Seda)",
        inicio: { lat: Number('39.474240'), lng: Number('-0.378890') },
        waypoints: [],
        fin: { lat: Number('39.474220'), lng: Number('-0.378750') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_juan_del_mercado.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/lonja.jpg",
        video: "",
    },

    // Parada 35a: Lonja (Mercado de la Seda) historia (Reto30Puzzle PZ-04) (Párrafos: 370, 371, 372, 373, 374)
    {
        id: "Av34km-P-35a",
        tipo: "parada",
        parada: 39, // mapa número 35
        mapa_numero: 35,
        nombre: "Lonja (Mercado de la Seda)",
        coordenadas: { lat: Number('39.474220'), lng: Number('-0.378750') },
        imagen: "imagenes/imagenes-aventuras/valencia/lonja.jpg",
    },

    // Parada 35b: Lonja (Mercado de la Seda) Puerta de Los Pecados 1 (Reto 31) (Párrafos: 375, 376, 377, 378, 379)
    {
        id: "Av34km-P-35b",
        tipo: "parada",
        parada: 40, // mapa número 35
        mapa_numero: 35,
        nombre: "Lonja (Mercado de la Seda)",
        coordenadas: { lat: Number('39.474170'), lng: Number('-0.378600') },
        imagen: "imagenes/imagenes-aventuras/valencia/lonja_puerta_pecados.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/lonja4.jpg",
    },

    // Parada 35c: Lonja (Mercado de la Seda) Puerta de Los Pecados 2 (Reto 32) (Párrafos: 380, 381)
    {
        id: "Av34km-P-35c",
        tipo: "parada",
        parada: 41, // mapa número 35
        mapa_numero: 35,
        nombre: "Lonja (Mercado de la Seda)",
        coordenadas: { lat: Number('39.474160'), lng: Number('-0.378570') },
        imagen: "imagenes/imagenes-aventuras/valencia/lonja5.jpg",
    },

    // Parada 35d: Lonja (Mercado de la Seda) Gárgolas 1 (Reto 33) (Párrafos: 383, 384)
    {
        id: "Av34km-P-35d",
        tipo: "parada",
        parada: 42, // mapa número 35
        mapa_numero: 35,
        nombre: "Lonja (Mercado de la Seda)",
        coordenadas: { lat: Number('39.474170'), lng: Number('-0.378680') },
        imagen: "imagenes/imagenes-aventuras/valencia/lonja3.jpg",
    },

    // Parada 35e: Lonja (Mercado de la Seda) Gárgolas 2 (Reto 34) (Párrafos: 385)
    {
        id: "Av34km-P-35e",
        tipo: "parada",
        parada: 43, // mapa número 35
        mapa_numero: 35,
        nombre: "Lonja (Mercado de la Seda)",
        coordenadas: { lat: Number('39.474190'), lng: Number('-0.378710') },
        imagen: "imagenes/imagenes-aventuras/valencia/lonja.jpg",
    },

    // Parada 35f: Lonja (Mercado de la Seda) Fornicador (Reto 35) (Párrafos: 386, 387)
    {
        id: "Av34km-P-35f",
        tipo: "parada",
        parada: 44, // mapa número 35
        mapa_numero: 35,
        nombre: "Lonja (Mercado de la Seda)",
        coordenadas: { lat: Number('39.474190'), lng: Number('-0.378710') },
        imagen: "imagenes/imagenes-aventuras/valencia/lonja6.jpg",
    },

    // Tramo 35→35a: Rodeando la Lonja (Mercado de la Seda)(Párrafos: 388)
    {
        id: "Av34km-TR-35-35a",
        tipo: "tramo",
        tramo: 31, // De mapa número 35 a mapa número 35
        mapa_numero: "35→35",
        nombre: "Lonja (Mercado de la Seda)",
        inicio: { lat: Number('39.474340'), lng: Number('-0.378780') },
        waypoints: [
            { lat: Number('39.474450'), lng: Number('-0.378890') },
        ],
        fin: { lat: Number('39.474560'), lng: Number('-0.378700') },
        imagen: "imagenes/imagenes-aventuras/valencia/lonja_esquina_izquierda.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/lonja_patio_naranjos_far_view.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/lonja_patio_naranjos_close_view.jpg",
        video: "",
    },

    // Parada 35g: Lonja (Mercado de la Seda) - Gárgola Torre (Párrafos: 390, 391)
    {
        id: "Av34km-P-35g",
        tipo: "parada",
        parada: 45, // mapa número 35
        mapa_numero: 35,
        nombre: "Lonja (Mercado de la Seda)",
        coordenadas: { lat: Number('39.474560'), lng: Number('-0.378700') },
        imagen: "imagenes/imagenes-aventuras/valencia/lonja7.jpg",
    },

    // Tramo 35→35b: Lonja (Mercado de la Seda) - Patio de los naranjos → Lonja entrada visitantes (Párrafos: 392)
    {
        id: "Av34km-TR-35-35b",
        tipo: "tramo",
        tramo: 32, // De mapa número 35 a mapa número 35
        mapa_numero: "35→35",
        nombre: "Lonja Patio de los naranjos → Lonja entrada visitantes",
        inicio: { lat: Number('39.474560'), lng: Number('-0.378700') },
        waypoints: [
            { lat: Number('39.474750'), lng: Number('-0.378420') },
        ],
        fin: { lat: Number('39.474660'), lng: Number('-0.378340') },
        imagen: "imagenes/imagenes-aventuras/valencia/lonja_patio_naranjos_close_view.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/lonja_puerta_visitante.jpg",
        video: "",
    },

    // Tramo 35→35c: Lonja (Mercado de la Seda) -entrada visitantes →  Puerta Gótica Lonja (Mercado de la Seda) (Párrafos: 393)
    {
        id: "Av34km-TR-35-35c",
        tipo: "tramo",
        tramo: 33, // De mapa número 35 a mapa número 35
        mapa_numero: "35→35",
        nombre: "Lonja entrada visitantes → Lonja (Mercado de la Seda)",
        inicio: { lat: Number('39.474660'), lng: Number('-0.378340') },
        waypoints: [
            { lat: Number('39.474564'), lng: Number('-0.378228') },
        ],
        fin: { lat: Number('39.474391'), lng: Number('-0.378047') },
        imagen: "imagenes/imagenes-aventuras/valencia/lonja_puerta_visitante.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/lonja2.jpg",
        video: "",
    },
    // Parada 35h: Puerta Gótica Lonja (Mercado de la Seda) (Párrafos: 394)
    {
        id: "Av34km-P-35h",
        tipo: "parada",
        parada: 46, // mapa número 35
        mapa_numero: 35,
        nombre: "Lonja (Mercado de la Seda)",
        coordenadas: { lat: Number('39.474391'), lng: Number('-0.378047') },
        imagen: "imagenes/imagenes-aventuras/valencia/lonja7.jpg",
    },
    // Tramo 35→36: Puerta Gótica Lonja (Mercado de la Seda) → Plaza Doctor López Collado (Párrafos: 397, 47)
    {
        id: "Av34km-TR-35-36",
        tipo: "tramo",
        tramo: 34, // De mapa número 35 a mapa número 36
        mapa_numero: "35→36",
        nombre: "Puerta Gótica Lonja (Mercado de la Seda) → Plaza Doctor López Collado",
        inicio: { lat: Number('39.474391'), lng: Number('-0.378047') },
        waypoints: [
            { lat: Number('39.474350'), lng: Number('-0.377971') },
        ],
        fin: { lat: Number('39.474440'), lng: Number('-0.377900') },
        imagen: "imagenes/imagenes-aventuras/valencia/lonja2.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/plaza_collado.jpg",
        video: "",
    },
    // Parada 36: Plaza Doctor López Collado (Párrafos: 398, 399, 400, 401, 402)
    {
        id: "Av34km-P-36",
        tipo: "parada",
        parada: 47, // mapa número 36
        mapa_numero: 36,
        nombre: "Plaza Doctor López Collado",
        coordenadas: { lat: Number('39.474440'), lng: Number('-0.377900') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_collado.jpg",
    },
    // Tramo 36→37: Plaza Doctor López Collado → Plaza Redonda (Párrafos: 403, 405)
    {
        id: "Av34km-TR-36-37",
        tipo: "tramo",
        tramo: 35, // De mapa número 36 a mapa número 37
        mapa_numero: "36→37",
        nombre: "Plaza Doctor López Collado → Plaza Redonda",
        inicio: { lat: Number('39.474440'), lng: Number('-0.377900') },
        waypoints: [
            { lat: Number('39.474351'), lng: Number('-0.377968') },
            { lat: Number('39.474213'), lng: Number('-0.377785') },
            { lat: Number('39.474236'), lng: Number('-0.377706') },
            { lat: Number('39.473996'), lng: Number('-0.377416') },
            { lat: Number('39.473841'), lng: Number('-0.377219') },
            { lat: Number('39.473616'), lng: Number('-0.377010') },
            { lat: Number('39.473414'), lng: Number('-0.376820') },
            { lat: Number('39.473569'), lng: Number('-0.376650') },
        ],
        fin: { lat: Number('39.473690'), lng: Number('-0.376680') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_collado.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/plaza_redonda.jpg",
        video: "",
    },
    // Parada 37: Plaza Redonda (Reto36Puzzle PZ-07) (Párrafos: 406)
    {
        id: "Av34km-P-37",
        tipo: "parada",
        parada: 48, // mapa número 37
        mapa_numero: 37,
        nombre: "Plaza Redonda",
        coordenadas: { lat: Number('39.473690'), lng: Number('-0.376680') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_redonda.jpg",
    },
    // Tramo 37→38: Plaza Redonda → Plaza Lope de Vega (Párrafos: 407)
    {
        id: "Av34km-TR-37-38",
        tipo: "tramo",
        tramo: 36, // De mapa número 37 a mapa número 38
        mapa_numero: "37→38",
        nombre: "Plaza Redonda → Plaza Lope de Vega",
        inicio: { lat: Number('39.473690'), lng: Number('-0.376680') },
        waypoints: [
            { lat: Number('39.473917'), lng: Number('-0.376830') },
            { lat: Number('39.473992'), lng: Number('-0.376824') },
        ],
        fin: { lat: Number('39.474040'), lng: Number('-0.376750') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_redonda.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/iglesia_santa_catalina.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/edificio_estrecho.jpg",
        video: "",
    },
    // Parada 38a: Plaza Lope de Vega - Edificio estrecho (Reto 37) (Párrafos: 408, 409, 410)
    {
        id: "Av34km-P-38a",
        tipo: "parada",
        parada: 49, // mapa número 38
        mapa_numero: 38,
        nombre: "Plaza Lope de Vega - Edificio estrecho",
        coordenadas: { lat: Number('39.474040'), lng: Number('-0.376750') },
        imagen: "imagenes/imagenes-aventuras/valencia/edificio_estrecho.jpg",
    },
    // Parada 38b: Plaza Lope de Vega - Iglesia de Santa Catalina (Párrafos: 411, 412)
    {
        id: "Av34km-P-38b",
        tipo: "parada",
        parada: 50, // mapa número 38
        mapa_numero: 38,
        nombre: "Plaza Lope de Vega - Iglesia de Santa Catalina",
        coordenadas: { lat: Number('39.474040'), lng: Number('-0.376740') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_santa_catalina.jpg",
    },
    // Parada 38c: Plaza Lope de Vega - Iglesia de Santa Catalina 2 (Párrafos: 413, 414)
    {
        id: "Av34km-P-38c",
        tipo: "parada",
        parada: 51, // mapa número 38
        mapa_numero: 38,
        nombre: "Plaza Lope de Vega - Iglesia de Santa Catalina",
        coordenadas: { lat: Number('39.474040'), lng: Number('-0.376750') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_santa_catalina.jpg",
    },
    // Parada 38d: Plaza Lope de Vega - Iglesia de Santa Catalina 3 (Reto 38) (Párrafos: 417, 416)
    {
        id: "Av34km-P-38d",
        tipo: "parada",
        parada: 52, // mapa número 38
        mapa_numero: 38,
        nombre: "Plaza Lope de Vega - Iglesia de Santa Catalina",
        coordenadas: { lat: Number('39.474040'), lng: Number('-0.376750') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_santa_catalina.jpg",
    },
    // Tramo 38→39: Plaza Lope de Vega → Torre Barroca de Santa Catalina (Párrafos: 418, 419)
    {
        id: "Av34km-TR-38-39",
        tipo: "tramo",
        tramo: 37, // De mapa número 38 a mapa número 39
        mapa_numero: "38→39",
        nombre: "Plaza Lope de Vega → Torre Barroca de Santa Catalina",
        inicio: { lat: Number('39.474040'), lng: Number('-0.376750') },
        waypoints: [
            { lat: Number('39.473921'), lng: Number('-0.376690') },
            { lat: Number('39.473898'), lng: Number('-0.376218') },
            { lat: Number('39.473876'), lng: Number('-0.375965') },
        ],
        fin: { lat: Number('39.473830'), lng: Number('-0.375720') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_santa_catalina.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/torre_santa_catalina.jpg",
        video: "",
    },
    // Parada 39a: Torre Barroca de Santa Catalina (Reto 39) (Párrafos: 420, 423)
    {
        id: "Av34km-P-39a",
        tipo: "parada",
        parada: 53, // mapa número 39
        mapa_numero: 39,
        nombre: "Torre Barroca de Santa Catalina",
        coordenadas: { lat: Number('39.473830'), lng: Number('-0.375720') },
        imagen: "imagenes/imagenes-aventuras/valencia/torre_santa_catalina.jpg",
    },
    // Parada 39b: Torre Barroca de Santa Catalina (Reto 40) (Párrafos: 421, 422)
    {
        id: "Av34km-P-39b",
        tipo: "parada",
        parada: 54, // mapa número 39
        mapa_numero: 39,
        nombre: "Torre Barroca de Santa Catalina",
        coordenadas: { lat: Number('39.473830'), lng: Number('-0.375710') },
        imagen: "imagenes/imagenes-aventuras/valencia/torre_santa_catalina.jpg",
    },
    // Tramo 39→40: Torre Barroca de Santa Catalina → Torre del Miguelete (Párrafos: 48-B, 425, 426, 48, 694)
    {
        id: "Av34km-TR-39-40",
        tipo: "tramo",
        tramo: 38, // De mapa número 39 a mapa número 40
        mapa_numero: "39→40",
        nombre: "Torre Barroca de Santa Catalina → Torre del Miguelete",
        inicio: { lat: Number('39.473830'), lng: Number('-0.375710') },
        waypoints:
        [
            { lat: Number('39.474226'), lng: Number('-0.375648') },
            { lat: Number('39.474577'), lng: Number('-0.375593') },
            { lat: Number('39.475036'), lng: Number('-0.375500') },
            { lat: Number('39.475180'), lng: Number('-0.375530') },
        ],
        fin: { lat: Number('39.475220'), lng: Number('-0.375650') },
        imagen: "imagenes/imagenes-aventuras/valencia/torre_santa_catalina.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/plaza_reina_2.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/puerta_barroca_catedral_miguelete.jpg",
        video: ""
    },
    // Parada 40a: Torre del Miguelete (reto 41) (Párrafos: 11-C, 427)
    {
        id: "Av34km-P-40a",
        tipo: "parada",
        parada: 55, // mapa número 40
        mapa_numero: 40,
        nombre: "Torre del Miguelete",
        coordenadas: { lat: Number('39.475230'), lng: Number('-0.375670') },
        imagen: "imagenes/imagenes-aventuras/valencia/puerta_barroca_catedral_miguelete.jpg",
    },
    // Parada 40b: Torre del Miguelete 2 (reto 42) (Párrafos: 428)
    {
        id: "Av34km-P-40b",
        tipo: "parada",
        parada: 56, // mapa número 40
        mapa_numero: 40,
        nombre: "Torre del Miguelete",
        coordenadas: { lat: Number('39.475224'), lng: Number('-0.375609') },
        imagen: "imagenes/imagenes-aventuras/valencia/puerta_barroca_catedral_miguelete.jpg",
    },

    // Parada 40c: Puerta de los Hierros (Barroca) de la Catedral de Valencia (Reto 43) (Párrafos: 429, 430, 432, 431)
    {
        id: "Av34km-P-40c",
        dibujos: ["catedral-barroca"],
        tipo: "parada",
        parada: 57, // mapa número 40
        mapa_numero: 40,
        nombre: "Puerta de los Hierros (Barroca) de la Catedral de València",
        coordenadas: { lat: Number('39.475210'), lng: Number('-0.375610') },
        imagen: "imagenes/imagenes-aventuras/valencia/puerta_barroca_catedral_miguelete.jpg",
        imagenes_idioma: ["arquitectura-gotica", "arquitectura-detalles", "arquitectura-detalles-2", "arquitectura-iglesia", "arquitectura-iglesias"],
    },
    // Tramo 40→41: Puerta de los Hierros (Barroca) de la Catedral de Valencia → Puerta Románica de la Catedral de Valencia (Párrafos: 434, 435, 49)
    {
        id: "Av34km-TR-40-41",
        tipo: "tramo",
        tramo: 39, // De mapa número 40 a mapa número 41
        mapa_numero: "40→41",
        nombre: "Puerta de los Hierros (Barroca) de la Catedral de València → Puerta Románica de la Catedral de València",
        inicio: { lat: Number('39.475210'), lng: Number('-0.375610') },
        waypoints:
        [
            { lat: Number('39.475031'), lng: Number('-0.375011') },
            { lat: Number('39.475237'), lng: Number('-0.374880') },
            { lat: Number('39.475539'), lng: Number('-0.374720') },
        ],
        fin: { lat: Number('39.475552'), lng: Number('-0.374557') },
        imagen: "imagenes/imagenes-aventuras/valencia/puerta_barroca_catedral_miguelete.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/catedral_hacia_plaza_reina.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/puerta_romanica_catedral.jpg",
        video: ""
    },
    // Parada 41: Catedral de Valencia (Puerta Románica) (Reto 44) (Párrafos: 437, 439, 438)
    {
        id: "Av34km-P-41",
        dibujos: ["catedral-romanica"],
        tipo: "parada",
        parada: 58, // mapa número 41
        mapa_numero: 41,
        nombre: "Catedral de València (Puerta Románica)",
        coordenadas:  { lat: Number('39.475552'), lng: Number('-0.374557') },
        imagen: "imagenes/imagenes-aventuras/valencia/puerta_romanica_catedral.jpg",
    },
    // Tramo 41→42: Catedral de Valencia (Puerta Románica) → Plaza Décimo Junio Bruto (Plaza de la Almoína) (Párrafos: 714)
    {
        id: "Av34km-TR-41-42",
        tipo: "tramo",
        tramo: 40, // De mapa número 41 a mapa número 42
        mapa_numero: "41→42",
        nombre: "Catedral de València (Puerta Románica) → Plaza Décimo Junio Bruto (Plaza de la Almoína)",
        inicio: { lat: Number('39.475552'), lng: Number('-0.374557') },
        waypoints:
        [
            { lat: Number('39.475836'), lng: Number('-0.374397') }
        ],
        fin: { lat: Number('39.475986'), lng: Number('-0.374472') },
        imagen: "imagenes/imagenes-aventuras/valencia/puerta_romanica_catedral.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/plaza_de_la_almoina.jpg",
        video: "",
    },
    // Parada 42a: Plaza Décimo Junio Bruto (Plaza de la Almoína) Muro Norte de la Catedral de Valencia 1, Panel cerámico (reto 45) (Párrafos: 441, 442)
    {
        id: "Av34km-P-42a",
        tipo: "parada",
        parada: 59, // mapa número 42
        mapa_numero: 42,
        nombre: "Plaza Décimo Junio Bruto",
        coordenadas:  { lat: Number('39.475986'), lng: Number('-0.374472') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_de_la_almoina.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/catedral_almoina.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/panel_ceramico_muro_norte_catedral.jpg",
    },
    // Parada 42b: Plaza Décimo Junio Bruto (Plaza de la Almoína) Muro Norte de la Catedral de Valencia 2, Capilla exterior (reto 46) (Párrafos: 443, 444)
    {
        id: "Av34km-P-42b",
        tipo: "parada",
        parada: 60, // mapa número 42
        mapa_numero: 42,
        nombre: "Plaza Décimo Junio Bruto",
        coordenadas:  { lat: Number('39.476012'), lng: Number('-0.374604') },
        imagen: "imagenes/imagenes-aventuras/valencia/capilla_exterior_catedral.jpg",
    },
    // Parada 42c: Plaza Décimo Junio Bruto (Plaza de la Almoína) Muro Norte de la Catedral de Valencia 3, Capilla exterior (reto 47) (Párrafos: 445)
    {
        id: "Av34km-P-42c",
        tipo: "parada",
        parada: 61, // mapa número 42
        mapa_numero: 42,
        nombre: "Plaza Décimo Junio Bruto",
        coordenadas:  { lat: Number('39.476025'), lng: Number('-0.374600') },
        imagen: "imagenes/imagenes-aventuras/valencia/capilla_exterior_catedral.jpg",
    },
     // Parada 42/43: Plaza Décimo Junio Bruto (Plaza de la Almoína) Basílica de Valencia (Párrafos: 446, 447, 50, 452, 51-B)
    {
        id: "Av34km-P-42y43",
        tipo: "parada",
        parada: 62, // mapa números 42/43
        mapa_numero: "42/43",
        nombre: "Plaza Décimo Junio Bruto (Basílica de València)",
        coordenadas:  { lat: Number('39.476046'), lng: Number('-0.374656') },
        imagen: "imagenes/imagenes-aventuras/valencia/capilla_pared_catedral.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puerta_negra_relieve_basilica.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/basilica_almoina.jpg",
    },
    // Parada 42d: Plaza Décimo Junio Bruto (Plaza de la Almoína) Historia Basílica (Párrafos: 450, 451)
    {
        id: "Av34km-P-42d",
        tipo: "parada",
        parada: 63, // mapa número 42
        mapa_numero: 42,
        nombre: "Plaza Décimo Junio Bruto",
        coordenadas:  { lat: Number('39.476000'), lng: Number('-0.374533') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_de_la_almoina.jpg",
    },
    // Parada 44a: Plaza Décimo Junio Bruto (Plaza de la Almoína) Modernismo, Casa del Punt de Gantxo (Reto 48) (Párrafos: 51, 454, 46-D, 455, 455-B, 456)
    {
        id: "Av34km-P-44a",
        tipo: "parada",
        parada: 64, // mapa número 44
        mapa_numero: 44,
        nombre: "Plaza Décimo Junio Bruto (Casa del Punt de Gantxo)",
        coordenadas:  { lat: Number('39.475986'), lng: Number('-0.374472') },
        imagen: "imagenes/imagenes-aventuras/valencia/casa_del_punt_de_gantxo.jpg",
    },
    // Parada 44b: Plaza Décimo Junio Bruto (Plaza de la Almoína) Modernismo, Casa del Punt de Gantxo (Reto 49) (Párrafos: 455-C, 455-D)
    {
        id: "Av34km-P-44b",
        tipo: "parada",
        parada: 65, // mapa número 44
        mapa_numero: 44,
        nombre: "Plaza Décimo Junio Bruto (Casa del Punt de Gantxo)",
        coordenadas:  { lat: Number('39.475986'), lng: Number('-0.374472') },
        imagen: "imagenes/imagenes-aventuras/valencia/casa_del_punt_de_gantxo.jpg",
    },
    // Tramo 44→42: Plaza Décimo Junio Bruto (Plaza de la Almoína) → Plaza Décimo Junio Bruto (Plaza de la Almoína) Museo Arqueológico (Párrafos: 457, 51-D)
    {
        id: "Av34km-TR-44-42",
        tipo: "tramo",
        tramo: 41, // De mapa número 44 a mapa número 42
        mapa_numero: "44→42",
        nombre: "Plaza Décimo Junio Bruto → Plaza Décimo Junio Bruto (Museo Arqueológico)",
        inicio: { lat: Number('39.475986'), lng: Number('-0.374472') },
        waypoints:
        [
            { lat: Number('39.476078'), lng: Number('-0.374327') },
            { lat: Number('39.476050'), lng: Number('-0.374290') },
        ],
        fin: { lat: Number('39.476240'), lng: Number('-0.374270') },
        imagen: "imagenes/imagenes-aventuras/valencia/casa_del_punt_de_gantxo.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/plaza_de_la_almoina.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/museo_la_almoina.jpg",
        video: "",
    },
    // Parada 42e: Plaza Décimo Junio Bruto (Plaza de la Almoína) Museo Arqueológico (Reto 50) (Párrafos: 458)
    {
        id: "Av34km-P-42e",
        tipo: "parada",
        parada: 66, // mapa número 42
        mapa_numero: 42,
        nombre: "Plaza Décimo Junio Bruto (Museo Arqueológico)",
        coordenadas:  { lat: Number('39.476240'), lng: Number('-0.374270') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_de_la_almoina.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/museo_almoina_2.jpg",
    },
    // Parada 42f: Plaza Décimo Junio Bruto (Plaza de la Almoína) Museo Arqueológico 2 (Reto51puzzle PZ-02) (Párrafos: 459, 460, 461)
    {
        id: "Av34km-P-42f",
        tipo: "parada",
        parada: 67, // mapa número 42
        mapa_numero: 42,
        nombre: "Plaza Décimo Junio Bruto (Plaza de la Almoína) Museo Arqueológico",
        coordenadas:  { lat: Number('39.476240'), lng: Number('-0.374290') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_de_la_almoina.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/museo_la_almoina.jpg",
    },
    // Parada 42g: Plaza Décimo Junio Bruto (Plaza de la Almoína) Cimborrio de la Catedral de Valencia (Reto 52) (Párrafos: 49-B, 464)
    {
        id: "Av34km-P-42g",
        tipo: "parada",
        parada: 68, // mapa número 42
        mapa_numero: 42,
        nombre: "Plaza Décimo Junio Bruto (Cimborrio de la Catedral de València)",
        coordenadas:  { lat: Number('39.476297'), lng: Number('-0.374291') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_de_la_almoina.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/museo_la_almoina.jpg",
    },
    // Tramo 42→45: Plaza Décimo Junio Bruto (Plaza de la Almoína) Museo Arqueológico → Plaza de la Virgen (Párrafos: 465, 59)
    {
        id: "Av34km-TR-42-45",
        tipo: "tramo",
        tramo: 42, // De mapa número 42 a mapa número 45
        mapa_numero: "42→45",
        nombre: "Plaza Décimo Junio Bruto (Museo Arqueológico) → Plaza de la Virgen",
        inicio: { lat: Number('39.476240'), lng: Number('-0.374290') },
        waypoints:
        [
            { lat: Number('39.476300'), lng: Number('-0.374600') },
            { lat: Number('39.476560'), lng: Number('-0.374540') },
            { lat: Number('39.476610'), lng: Number('-0.374990') },
            { lat: Number('39.476660'), lng: Number('-0.375180') },
        ],
        fin: { lat: Number('39.476600'), lng: Number('-0.375270') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_de_la_almoina.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/paso_plaza_almoina.jpg",
        video: "",
    },
    // Parada 45a: Plaza de la Virgen (intro) (Párrafos: 346, 143)
    {
        id: "Av34km-P-45a",
        tipo: "parada",
        parada: 69, // mapa número 45
        mapa_numero: 45,
        nombre: "Plaza de la Virgen",
        coordenadas:  { lat: Number('39.476600'), lng: Number('-0.375270') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_de_la_virgen.jpg",
    },
    // Parada 45b: Plaza de la Virgen (Fuente de Neptuno) (Reto 53) (Párrafos: 466, 467)
    {
        id: "Av34km-P-45b",
        tipo: "parada",
        parada: 70, // mapa número 45
        mapa_numero: 45,
        nombre: "Plaza de la Virgen",
        coordenadas:  { lat: Number('39.476600'), lng: Number('-0.375290') },
        imagen: "imagenes/imagenes-aventuras/valencia/puerta_gotica_catedral_2.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/plaza_de_la_virgen.jpg",
    },
    // Parada 45c: Plaza de la Virgen (Fallas y Basílica, Arco Novo Catedral, Puerta Gótica Catedral, reto fuente neptuno) (Reto 54) (Párrafos: 469, 470, 471, 472, 473, 474, 476, 355, 477, 478, 479, 468)
    {
        id: "Av34km-P-45c",
        dibujos: ["catedral-puerta-gotica"],
        tipo: "parada",
        parada: 71, // mapa número 45
        mapa_numero: 45,
        nombre: "Plaza de la Virgen",
        coordenadas:  { lat: Number('39.476600'), lng: Number('-0.375290') },
        imagen: "imagenes/imagenes-aventuras/valencia/puerta_gotica_catedral_2.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/plaza_de_la_virgen.jpg",
    },
    // Tramo 45→46: Plaza de la Virgen → Palacio de la Generalitat Valenciana (Párrafos: 60)
    {
        id: "Av34km-TR-45-46",
        tipo: "tramo",
        tramo: 43, // De mapa número 45 a mapa número 46
        mapa_numero: "45→46",
        nombre: "Plaza de la Virgen → Palacio de la Generalitat Valenciana",
        inicio: { lat: Number('39.476600'), lng: Number('-0.375290') },
        waypoints:
        [
            { lat: Number('39.476708'), lng: Number('-0.375872') },
            { lat: Number('39.476795'), lng: Number('-0.376293') },
            { lat: Number('39.476885'), lng: Number('-0.376760') },
        ],
        fin: { lat: Number('39.476680'), lng: Number('-0.376710') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_de_la_virgen.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/palau_de_la_generalitat.jpg",
        video: "",
    },
    // Parada 46: Palacio de la Generalitat Valenciana (Reto 55) (Párrafos: 481, 482, 482-B, 483)
    {
        id: "Av34km-P-46",
        tipo: "parada",
        parada: 72, // mapa número 46
        mapa_numero: 46,
        nombre: "Palacio de la Generalitat Valenciana",
        coordenadas: { lat: Number('39.476680'), lng: Number('-0.376710') },
        imagen: "imagenes/imagenes-aventuras/valencia/palau_de_la_generalitat.jpg",
    },
    // Tramo 46→47: Palacio de la Generalitat Valenciana → Calle Caballeros (Párrafos: 484, 485, 486)
    {
        id: "Av34km-TR-46-47",
        tipo: "tramo",
        tramo: 44, // De mapa número 46 a mapa número 47
        mapa_numero: "46→47",
        nombre: "Palacio de la Generalitat Valenciana → Calle Caballeros",
        inicio: { lat: Number('39.476680'), lng: Number('-0.376710') },
        waypoints: [],
        fin: { lat: Number('39.476590'), lng: Number('-0.376940') },
        imagen: "imagenes/imagenes-aventuras/valencia/palau_de_la_generalitat.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/calle_caballeros.jpg",
        video: ""
    },

    // Tramo 47→48: Calle Caballeros → Iglesia de San Nicolás (Párrafos: 487)
    {
        id: "Av34km-TR-47-48",
        tipo: "tramo",
        tramo: 45, // De mapa número 47 a mapa número 48
        mapa_numero: "47→48",
        nombre: "Calle Caballeros → Iglesia de San Nicolás",
        inicio: { lat: Number('39.476590'), lng: Number('-0.376940') },
        waypoints:
        [
            { lat: Number('39.476600'), lng: Number('-0.376860') },
            { lat: Number('39.476630'), lng: Number('-0.377830') },
            { lat: Number('39.476670'), lng: Number('-0.378380') },
            { lat: Number('39.476620'), lng: Number('-0.378650') },
        ],
        fin: { lat: Number('39.476570'), lng: Number('-0.378830') },
        imagen: "imagenes/imagenes-aventuras/valencia/calle_caballeros.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/iglesia_san_nicolas_front.jpg",
        video: ""
    },

    // Parada 48: Iglesia de San Nicolás (Reto56puzzle PZ-06) (Párrafos: 488, 489, 490)
    {
        id: "Av34km-P-48",
        tipo: "parada",
        parada: 73, // mapa número 48
        mapa_numero: 48,
        nombre: "Iglesia de San Nicolás",
        coordenadas: { lat: Number('39.476570'), lng: Number('-0.378830') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_nicolas_front.jpg",
    },

    // Tramo 48→49: Iglesia de San Nicolás → Iglesia Parroquial de San Nicolás (Puerta Gótica) (Párrafos: 491, 63)
    {
        id: "Av34km-TR-48-49",
        tipo: "tramo",
        tramo: 46, // De mapa número 48 a mapa número 49
        mapa_numero: "48→49",
        nombre: "Iglesia de San Nicolás → Iglesia Parroquial de San Nicolás (Puerta Gótica)",
        inicio: { lat: Number('39.476570'), lng: Number('-0.378830') },
        waypoints:
        [
            { lat: Number('39.476550'), lng: Number('-0.379180') },
            { lat: Number('39.476320'), lng: Number('-0.379170') },
        ],
        fin: { lat: Number('39.476100'), lng: Number('-0.379180') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_nicolas_front.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/iglesia_san_nicolas_back.jpg",
        video: ""
    },

    // Parada 49a: Iglesia de San Nicolás (Reto 57) (Párrafos: 493, 494, 495, 496)
    {
        id: "Av34km-P-49a",
        tipo: "parada",
        parada: 74, // mapa número 49
        mapa_numero: 49,
        nombre: "Iglesia de San Nicolás",
        coordenadas: { lat: Number('39.476100'), lng: Number('-0.379180') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_nicolas_esquina_back.jpg",
    },

    // Parada 49b: Iglesia de San Nicolás (Reto 58) (Párrafos: 497, 498)
    {
        id: "Av34km-P-49b",
        tipo: "parada",
        parada: 75, // mapa número 49
        mapa_numero: 49,
        nombre: "Iglesia de San Nicolás",
        coordenadas: { lat: Number('39.476070'), lng: Number('-0.379180') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_nicolas_back.jpg",
    },
    // Tramo 49→50: Iglesia de San Nicolás → Plaza del Negrito (Párrafos: 499, 500)
    {
        id: "Av34km-TR-49-50",
        tipo: "tramo",
        tramo: 47, // De mapa número 49 a mapa número 50
        mapa_numero: "49→50",
        nombre: "Iglesia de San Nicolás → Plaza del Negrito",
        inicio: { lat: Number('39.476050'), lng: Number('-0.379150') },
        waypoints:
        [
            { lat: Number('39.476030'), lng: Number('-0.378910') },
            { lat: Number('39.475980'), lng: Number('-0.378540') },
            { lat: Number('39.475900'), lng: Number('-0.378110') },
            { lat: Number('39.475810'), lng: Number('-0.377680') },
            { lat: Number('39.475950'), lng: Number('-0.377520') },

        ],
        fin: { lat: Number('39.476110'), lng: Number('-0.377410') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_nicolas_esquina_back.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/iglesia_san_nicolas_3.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/iglesia_san_nicolas_4.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/plaza_negrito.jpg",
        imagen5: "imagenes/imagenes-aventuras/valencia/fuente_del_negrito.jpg",
        video: ""
    },

    // Parada 50: Plaza del Negrito (Reto 59) (Párrafos: 382, 501)
    {
        id: "Av34km-P-50",
        tipo: "parada",
        parada: 76, // mapa número 50
        mapa_numero: 50,
        nombre: "Plaza del Negrito",
        coordenadas: { lat: Number('39.476110'), lng: Number('-0.377410') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_negrito.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/fuente_del_negrito.jpg",
    },

    // Tramo 50→51: Plaza del Negrito → Plaza del Tossal (Párrafos: 502, 506, 65)
    {
        id: "Av34km-TR-50-51",
        tipo: "tramo",
        tramo: 48, // De mapa número 50 a mapa número 51, pasando por mapa número 47
        mapa_numero: "50→47→51",
        nombre: "Plaza del Negrito → Plaza del Tossal",
        inicio: { lat: Number('39.476110'), lng: Number('-0.377410') },
        waypoints:
        [
            { lat: Number('39.476310'), lng: Number('-0.377370') },
            { lat: Number('39.476490'), lng: Number('-0.377340') },
            { lat: Number('39.476620'), lng: Number('-0.377330') },
            { lat: Number('39.476630'), lng: Number('-0.377830') },
            { lat: Number('39.476670'), lng: Number('-0.378380') },
            { lat: Number('39.476620'), lng: Number('-0.378650') },
            { lat: Number('39.476560'), lng: Number('-0.379110') },
            { lat: Number('39.476510'), lng: Number('-0.379440') },
            { lat: Number('39.476460'), lng: Number('-0.379720') },
        ],
        fin: { lat: Number('39.476390'), lng: Number('-0.380010') },
        imagen: "imagenes/imagenes-aventuras/valencia/fuente_del_negrito.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/calle_caballeros.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/iglesia_san_nicolas_front.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/plaza_del_tossal.jpg",
        video: ""
    },

    // Parada 51a: Plaza del Tossal (Reto 60) (Párrafos: 53, 508, 509)
    {
        id: "Av34km-P-51a",
        tipo: "parada",
        parada: 77, // mapa número 51
        mapa_numero: 51,
        nombre: "Plaza del Tossal",
        coordenadas: { lat: Number('39.476390'), lng: Number('-0.380010') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_del_tossal.jpg",
    },

    // Parada 51b: Plaza del Tossal 2 (Párrafos: 510, 511)
    {
        id: "Av34km-P-51b",
        tipo: "parada",
        parada: 78, // mapa número 51
        mapa_numero: 51,
        nombre: "Plaza del Tossal",
        coordenadas: { lat: Number('39.476360'), lng: Number('-0.379990') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_del_tossal.jpg",
    },

    // Tramo 51→52: Plaza del Tossal → Portal de la Valldigna (Párrafos: 512, 66)
    {
        id: "Av34km-TR-51-52",
        tipo: "tramo",
        tramo: 49, // De mapa número 51 a mapa número 52
        mapa_numero: "51→52",
        nombre: "Plaza del Tossal → Portal de la Valldigna",
        inicio: { lat: Number('39.476360'), lng: Number('-0.379990') },
        waypoints:
        [
            { lat: Number('39.476520'), lng: Number('-0.379940') },
            { lat: Number('39.476770'), lng: Number('-0.379830') },
            { lat: Number('39.477010'), lng: Number('-0.379690') },
            { lat: Number('39.477330'), lng: Number('-0.379570') },
            { lat: Number('39.477560'), lng: Number('-0.379450') },
            { lat: Number('39.477760'), lng: Number('-0.379150') },
            { lat: Number('39.477660'), lng: Number('-0.378890') },
        ],
        fin: { lat: Number('39.477550'), lng: Number('-0.378600') },
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_del_tossal.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/portal_de_la_valldigna.jpg",
        video: ""
    },

    // Parada 52: Portal de la Valldigna (Párrafos: 513)
    {
        id: "Av34km-P-52",
        tipo: "parada",
        parada: 79, // mapa número 52
        mapa_numero: 52,
        nombre: "Portal de la Valldigna",
        coordenadas: { lat: Number('39.477550'), lng: Number('-0.378600') },
        imagen: "imagenes/imagenes-aventuras/valencia/portal_de_la_valldigna.jpg",
    },

    // Tramo 52→53: Portal de la Valldigna → Torre del Ángel (Torre árabe) (Párrafos: 514, 67)
    {
        id: "Av34km-TR-52-53",
        tipo: "tramo",
        tramo: 50, // De mapa número 52 a mapa número 53
        mapa_numero: "52→53",
        nombre: "Portal de la Valldigna → Torre del Ángel (Torre árabe)",
        inicio: { lat: Number('39.477550'), lng: Number('-0.378600') },
        waypoints:
        [
            { lat: Number('39.477470'), lng: Number('-0.378150') },
            { lat: Number('39.477430'), lng: Number('-0.377980') },
            { lat: Number('39.477680'), lng: Number('-0.377950') },
            { lat: Number('39.477770'), lng: Number('-0.377940') },
            { lat: Number('39.478010'), lng: Number('-0.377860') },
        ],
        fin: { lat: Number('39.478030'), lng: Number('-0.377910') },
        imagen: "imagenes/imagenes-aventuras/valencia/portal_de_la_valldigna.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/torre_del_angel_arabe.jpg",
        video: ""
    },

    // Parada 53: Torre del Ángel (Torre árabe) (Reto 61) (Párrafos: 515, 516, 517, 518, 520, 519)
    {
        id: "Av34km-P-53",
        tipo: "parada",
        parada: 80, // mapa número 53
        mapa_numero: 53,
        nombre: "Torre del Ángel (Torre árabe)",
        coordenadas: { lat: Number('39.478030'), lng: Number('-0.377910') },
        imagen: "imagenes/imagenes-aventuras/valencia/torre_del_angel_arabe.jpg",
    },
    // Tramo 53→54: Torre del Ángel (Torre árabe) → refugio de la Guerra Civil Española (Párrafos: 521, 522, 523)
    {
        id: "Av34km-TR-53-54",
        tipo: "tramo",
        tramo: 51, // De mapa número 53 a mapa número 54
        mapa_numero: "53→54",
        nombre: "Torre del Ángel (Torre árabe) → Refugio de la Guerra Civil Española",
        inicio: { lat: Number('39.478030'), lng: Number('-0.377910') },
        waypoints:
        [
            { lat: Number('39.477950'), lng: Number('-0.377730') },
            { lat: Number('39.478100'), lng: Number('-0.377590') },
            { lat: Number('39.478060'), lng: Number('-0.377300') },
            { lat: Number('39.477970'), lng: Number('-0.376910') },
            { lat: Number('39.477910'), lng: Number('-0.376620') },
            { lat: Number('39.478183'), lng: Number('-0.376511') },
             ],
        fin: { lat: Number('39.478310'), lng: Number('-0.376540') },
        imagen: "imagenes/imagenes-aventuras/valencia/torre_del_angel_arabe.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/refugio_guerra_civil.jpg",
        video: ""
    },
        // Parada 54: Refugio Guerra Civil (Párrafos: 524, 395)
    {
        id: "Av34km-P-54",
        tipo: "parada",
        parada: 81, // mapa número 54
        mapa_numero: 54,
        nombre: "Refugio Guerra Civil",
        coordenadas: { lat: Number('39.478290'), lng: Number('-0.376475') },
        imagen: "imagenes/imagenes-aventuras/valencia/refugio_guerra_civil.jpg",
    },
    // Tramo 54→55: Refugio Guerra Civil → Museo de Corpus Christi (Casa de las Rocas) (Párrafos: 525, 527, 528, 529)
    {
        id: "Av34km-TR-54-55",
        tipo: "tramo",
        tramo: 52, // De mapa número 54 a mapa número 55
        mapa_numero: "54→55",
        nombre: "Refugio Guerra Civil → Museo de Corpus Christi (Casa de las Rocas)",
        inicio: { lat: Number('39.478290'), lng: Number('-0.376475') },
        waypoints:
        [
            { lat: Number('39.478507'), lng: Number('-0.376375') },
            { lat: Number('39.478792'), lng: Number('-0.376264') },
            { lat: Number('39.478860'), lng: Number('-0.376565') },
        ],
        fin: { lat: Number('39.478960'), lng: Number('-0.376920') },
        imagen: "imagenes/imagenes-aventuras/valencia/refugio_guerra_civil.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/casa_rocas.jpg",
        video: "",
    },
    // Parada 55: Museo de Corpus Christi (Casa de las Rocas) (Reto62Puzzle PZ-18) (Párrafos: 69, 530, 531, 532, 396)
    {
        id: "Av34km-P-55",
        tipo: "parada",
        parada: 82, // mapa número 55
        mapa_numero: 55,
        nombre: "Museo de Corpus Christi (Casa de las Rocas)",
        coordenadas: { lat: Number('39.478960'), lng: Number('-0.376920') },
        imagen: "imagenes/imagenes-aventuras/valencia/casa_rocas.jpg",
    },
    // Tramo 55→56: Museo de Corpus Christi (Casa de las Rocas) → Parroquia de la Santísima Cruz (Iglesia del Carmen) (Párrafos: 533, 71)
    {
        id: "Av34km-TR-55-56",
        tipo: "tramo",
        tramo: 53, // De mapa número 55 a mapa número 56
        mapa_numero: "55→56",
        nombre: "Museo de Corpus Christi (Casa de las Rocas) → Parroquia de la Santísima Cruz (Iglesia del Carmen)",
        inicio: { lat: Number('39.478960'), lng: Number('-0.376920') },
         waypoints: [
            { lat: Number('39.479010'), lng: Number('-0.377120') },
            { lat: Number('39.479020'), lng: Number('-0.377420') },
            { lat: Number('39.478990'), lng: Number('-0.377800') },
            { lat: Number('39.479040'), lng: Number('-0.378190') },
            { lat: Number('39.479130'), lng: Number('-0.378380') },
         ],
        fin: {lat: Number('39.479210'), lng: Number('-0.378590') },
        imagen: "imagenes/imagenes-aventuras/valencia/casa_rocas.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/iglesia_del_carmen.jpg",
        video: "",
    },
    // Parada 56a: Parroquia de la Santísima Cruz (Iglesia del Carmen) (Reto 63) (Párrafos: 534, 535, 536, 537, 538)
    {
        id: "Av34km-P-56a",
        tipo: "parada",
        parada: 83, // mapa número 56
        mapa_numero: 56,
        nombre: "Parroquia de la Santísima Cruz (Iglesia del Carmen)",
        coordenadas: { lat: Number('39.479210'), lng: Number('-0.378590') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_del_carmen.jpg",
    },
    // Parada 56b: Parroquia de la Santísima Cruz (Iglesia del Carmen) 2 (Reto 64) (Párrafos: 539, 541, 540)
    {
        id: "Av34km-P-56b",
        tipo: "parada",
        parada: 84, // mapa número 56
        mapa_numero: 56,
        nombre: "Parroquia de la Santísima Cruz (Iglesia del Carmen)",
        coordenadas: { lat: Number('39.479210'), lng: Number('-0.378600') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_del_carmen.jpg",
    },
    // Tramo 56→57: Parroquia de la Santísima Cruz (Iglesia del Carmen) → Centro Cultural Contemporáneo "El Carmen" (Párrafos: 542, 72)
    {
        id: "Av34km-TR-56-57",
        tipo: "tramo",
        tramo: 54, // De mapa número 56 a mapa número 57
        mapa_numero: "56→57",
        nombre: "Parroquia de la Santísima Cruz (Iglesia del Carmen) → Centro Cultural Contemporáneo: El Carmen",
        inicio: { lat: Number('39.479210'), lng: Number('-0.378600') },
         waypoints: [
            { lat: Number('39.479270'), lng: Number('-0.378760') },
         ],
        fin: {lat: Number('39.479340'), lng: Number('-0.378850') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_del_carmen.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/centro_cultural_el_carmen.jpg",
        video: "",
    },
    // Parada 57a: Centro Cultural Contemporáneo "El Carmen" (Reto 65) (Párrafos: 543, 544, 545, 546)
    {
        id: "Av34km-P-57a",
        tipo: "parada",
        parada: 85, // mapa número 57
        mapa_numero: 57,
        nombre: "Centro Cultural Contemporáneo: El Carmen",
        coordenadas: { lat: Number('39.479340'), lng: Number('-0.378850') },
        imagen: "imagenes/imagenes-aventuras/valencia/centro_cultural_el_carmen.jpg",
    },
    // Parada 57b: Centro Cultural Contemporáneo "El Carmen" 2 (Reto 66) (Párrafos: 547, 548, 549, 550)
    {
        id: "Av34km-P-57b",
        tipo: "parada",
        parada: 86, // mapa número 57
        mapa_numero: 57,
        nombre: "Centro Cultural Contemporáneo: El Carmen",
        coordenadas: { lat: Number('39.479360'), lng: Number('-0.378880') },
        imagen: "imagenes/imagenes-aventuras/valencia/centro_cultural_el_carmen.jpg",
    },
    // Tramo 57→58: Centro Cultural Contemporáneo: El Carmen → Casa de los Gatos (Párrafos: 551, 73, 552)
    {
        id: "Av34km-TR-57-58",
        tipo: "tramo",
        tramo: 55, // De mapa número 57 a mapa número 58
        mapa_numero: "57→58",
        nombre: "Centro Cultural Contemporáneo: El Carmen → Casa de los Gatos",
        inicio: { lat: Number('39.479360'), lng: Number('-0.378880') },
         waypoints: [
            { lat: Number('39.479360'), lng: Number('-0.378880') },
            { lat: Number('39.479630'), lng: Number('-0.379290') }
         ],
        fin: {lat: Number('39.479740'), lng: Number('-0.379500') },
        imagen: "imagenes/imagenes-aventuras/valencia/centro_cultural_el_carmen.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/casa_de_los_gatos.jpg",
        video: "",
    },
    // Parada 58a: Casa de los Gatos (Reto 67) (Párrafos: 553, 554)
    {
        id: "Av34km-P-58a",
        tipo: "parada",
        parada: 87, // mapa número 58
        mapa_numero: 58,
        nombre: "Casa de los Gatos",
        coordenadas: { lat: Number('39.479740'), lng: Number('-0.379500') },
        imagen: "imagenes/imagenes-aventuras/valencia/casa_de_los_gatos.jpg",
    },
    // Parada 58b: Casa de los Gatos 2 (Párrafos: 555, 556)
    {
        id: "Av34km-P-58b",
        tipo: "parada",
        parada: 88, // mapa número 58
        mapa_numero: 58,
        nombre: "Casa de los Gatos",
        coordenadas: { lat: Number('39.479750'), lng: Number('-0.379510') },
        imagen: "imagenes/imagenes-aventuras/valencia/casa_de_los_gatos.jpg",
    },
    // Parada 58c: Casa de los Gatos 3 (Reto 68) (Párrafos: 557, 558)
    {
        id: "Av34km-P-58c",
        tipo: "parada",
        parada: 89, // mapa número 58
        mapa_numero: 58,
        nombre: "Casa de los Gatos",
        coordenadas: { lat: Number('39.479750'), lng: Number('-0.379500') },
        imagen: "imagenes/imagenes-aventuras/valencia/casa_de_los_gatos.jpg",
    },
    // Parada 58d: Casa de los Gatos 4 (Reto 69) (Párrafos: 559)
    {
        id: "Av34km-P-58d",
        tipo: "parada",
        parada: 90, // mapa número 58
        mapa_numero: 58,
        nombre: "Casa de los Gatos",
        coordenadas: { lat: Number('39.479740'), lng: Number('-0.379510') },
        imagen: "imagenes/imagenes-aventuras/valencia/casa_de_los_gatos.jpg",
    },
    // Tramo 58→59: Casa de los Gatos → Instituto Valenciano de Arte Moderno (IVAM) (Párrafos: 561, 74)
    {
        id: "Av34km-TR-58-59",
        tipo: "tramo",
        tramo: 56, // De mapa número 58 a mapa número 59
        mapa_numero: "58→59",
        nombre: "Casa de los Gatos → Instituto Valenciano de Arte Moderno (IVAM)",
        inicio: { lat: Number('39.479740'), lng: Number('-0.379510') },
         waypoints: [
            { lat: Number('39.479780'), lng: Number('-0.379860')},
            { lat: Number('39.479670'), lng: Number('-0.379840') },
            { lat: Number('39.479590'), lng: Number('-0.379860') },
            { lat: Number('39.479760'), lng: Number('-0.380620') },
            { lat: Number('39.480010'), lng: Number('-0.381750') },
            { lat: Number('39.480140'), lng: Number('-0.382410') },
            { lat: Number('39.480250'), lng: Number('-0.382920') },
         ],
        fin: { lat: Number('39.480022'), lng: Number('-0.382899') },
        imagen: "imagenes/imagenes-aventuras/valencia/casa_de_los_gatos.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/ivam.jpg",
        video: "",
    },
    // Parada 59a: Instituto Valenciano de Arte Moderno (IVAM): Trazado de las Murallas (Párrafos: 562)
    {
        id: "Av34km-P-59a",
        tipo: "parada",
        parada: 91, // mapa número 59
        mapa_numero: 59,
        nombre: "Instituto Valenciano de Arte Moderno (IVAM)",
        coordenadas: { lat: Number('39.480022'), lng: Number('-0.382899') },
        imagen: "imagenes/imagenes-aventuras/valencia/ivam.jpg",
    },
    // Parada 59b: Instituto Valenciano de Arte Moderno (IVAM): Museo (Párrafos: 563, 4)
    {
        id: "Av34km-P-59b",
        tipo: "parada",
        parada: 92, // mapa número 59
        mapa_numero: 59,
        nombre: "Instituto Valenciano de Arte Moderno (IVAM)",
        coordenadas: { lat: Number('39.480022'), lng: Number('-0.382899') },
        imagen: "imagenes/imagenes-aventuras/valencia/ivam.jpg",
    },
    // Tramo 59→60/61: Instituto Valenciano de Arte Moderno (IVAM) → Museo de prehistoria y Etnología (Párrafos: 75)
    {
        id: "Av34km-TR-59-60y61",
        tipo: "tramo",
        tramo: 57, // De mapa número 59 a mapa número 60/61
        mapa_numero: "59→60/61",
        nombre: "Instituto Valenciano de Arte Moderno (IVAM) → Museo de Prehistoria y Etnología",
        inicio: { lat: Number('39.480022'), lng: Number('-0.382899') },
         waypoints: [
            { lat: Number('39.480023'), lng: Number('-0.383164') },
            { lat: Number('39.479822'), lng: Number('-0.383262') },
            { lat: Number('39.479651'), lng: Number('-0.383301') },
            { lat: Number('39.479293'), lng: Number('-0.383427') },
            { lat: Number('39.479044'), lng: Number('-0.383525') },
            { lat: Number('39.478782'), lng: Number('-0.383634') },
            { lat: Number('39.478334'), lng: Number('-0.383766') },
            { lat: Number('39.478158'), lng: Number('-0.383787') },
            { lat: Number('39.478182'), lng: Number('-0.383672') },
            { lat: Number('39.478290'), lng: Number('-0.383551') },
            { lat: Number('39.478279'), lng: Number('-0.383392') },
         ],
        fin: { lat: Number('39.478248'), lng: Number('-0.383117') },
        imagen: "imagenes/imagenes-aventuras/valencia/ivam.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/museo_prehistoria_far.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/museo_prehistoria_close.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/museo_prehistoria_front.jpg",
        video: "",
    },
    // Parada 60/61: Museo de prehistoria y Etnología (Párrafos: 565, 566)
    {
        id: "Av34km-P-60y61",
        tipo: "parada",
        parada: 93, // mapa números 60/61
        mapa_numero: "60/61",
        nombre: "Museo de Prehistoria y Etnología",
        coordenadas: { lat: Number('39.478248'), lng: Number('-0.383117') },
        imagen: "imagenes/imagenes-aventuras/valencia/museo_prehistoria_front.jpg",
    },
    // Tramo 60/61→62: Museo de Prehistoria y Etnología → Iglesia de la Milagrosa (Párrafos: 567, 218)
    {
        id: "Av34km-TR-60y61-62",
        tipo: "tramo",
        tramo: 58, // De mapa número 60/61 a mapa número 62
        mapa_numero: "60/61→62",
        nombre: "Museo de Prehistoria y Etnología → Iglesia de la Milagrosa",
        inicio: { lat: Number('39.478248'), lng: Number('-0.383117') },
        waypoints:
        [
            { lat: Number('39.478208'), lng: Number('-0.382867') },
        ],
        fin: { lat: Number('39.478176'), lng: Number('-0.382630') },
        imagen: "imagenes/imagenes-aventuras/valencia/museo_prehistoria_front.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/iglesia_de_la_milagrosa.jpg",
        video: "",
    },
    // Parada 62: Iglesia de la Milagrosa (Reto 70) (Párrafos: 568, 127, 569)
    {
        id: "Av34km-P-62",
        tipo: "parada",
        parada: 94, // mapa número 62
        mapa_numero: 62,
        nombre: "Iglesia de la Milagrosa",
        coordenadas: { lat: Number('39.478176'), lng: Number('-0.382630') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_de_la_milagrosa.jpg",
    },
    // Tramo 62→63: Iglesia de la Milagrosa → Torres de Quart (Párrafos: 76)
    {
        id: "Av34km-TR-62-63",
        tipo: "tramo",
        tramo: 59, // De mapa número 62 a mapa número 63
        mapa_numero: "62→63",
        nombre: "Iglesia de la Milagrosa → Torres de Quart",
        inicio: { lat: Number('39.478176'), lng: Number('-0.382630') },
        waypoints:
        [
            { lat: Number('39.478248'), lng: Number('-0.383117') },
            { lat: Number('39.478279'), lng: Number('-0.383392') },
            { lat: Number('39.478285'), lng: Number('-0.383578') },
            { lat: Number('39.478216'), lng: Number('-0.383616') },
            { lat: Number('39.478155'), lng: Number('-0.383797') },
            { lat: Number('39.477940'), lng: Number('-0.383839') },
            { lat: Number('39.477595'), lng: Number('-0.383909') },
            { lat: Number('39.477378'), lng: Number('-0.383947') },
            { lat: Number('39.477033'), lng: Number('-0.384030') },
            { lat: Number('39.476724'), lng: Number('-0.384087') },
            { lat: Number('39.476406'), lng: Number('-0.384140') },
            { lat: Number('39.476014'), lng: Number('-0.384200') },
            { lat: Number('39.475863'), lng: Number('-0.384217') },
        ],
        fin: { lat: Number('39.475797'), lng: Number('-0.384197') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_de_la_milagrosa.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/museo_prehistoria_close.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/torres_de_quart.jpg",
        video: "",
    },
    // Parada 63a: Torres de Quart 1 (Reto 71) (Párrafos: 571, 572, 573)
    {
        id: "Av34km-P-63a",
        tipo: "parada",
        parada: 95, // mapa número 63
        mapa_numero: 63,
        nombre: "Torres de Quart",
        coordenadas: { lat: Number('39.475797'), lng: Number('-0.384197') },
        imagen: "imagenes/imagenes-aventuras/valencia/torres_de_quart.jpg",
    },
    // Parada 63b: Torres de Quart 2 (Reto72Puzzle PZ-15) (Párrafos: 574, 575)
    {
        id: "Av34km-P-63b",
        tipo: "parada",
        parada: 96, // mapa número 63
        mapa_numero: 63,
        nombre: "Torres de Quart",
        coordenadas: { lat: Number('39.475780'), lng: Number('-0.384202') },
        imagen: "imagenes/imagenes-aventuras/valencia/torres_de_quart.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/torres_quart_palleter.jpg",
    },
    // Tramo 63→65: Torres de Quart → Calle del Hospital (Párrafos: 576, 77)
    {
        id: "Av34km-TR-63-65",
        tipo: "tramo",
        tramo: 60, // De mapa número 63 a mapa número 65, pasando por mapa número 64
        mapa_numero: "63→64→65",
        nombre: "Torres de Quart → Calle del Hospital",
        inicio: { lat: Number('39.475780'), lng: Number('-0.384202') },
        waypoints:
        [
            { lat: Number('39.475035'), lng: Number('-0.384130') },
            { lat: Number('39.473862'), lng: Number('-0.383989') },
            { lat: Number('39.472483'), lng: Number('-0.384038') },
            { lat: Number('39.470578'), lng: Number('-0.383620') },
            { lat: Number('39.470570'), lng: Number('-0.383448') },
        ],
        fin: { lat: Number('39.470638'), lng: Number('-0.383312') },
        imagen: "imagenes/imagenes-aventuras/valencia/torres_de_quart.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/biblioteca_hospital_fuente.jpg",
        video: "",
    },
    // Parada 65a: calle del Hospital (Ermita de Santa lucía) (Reto: 73) (Párrafos: 578, 46-E, 579)
    {
        id: "Av34km-P-65a",
        tipo: "parada",
        parada: 97, // mapa número 65
        mapa_numero: 65,
        nombre: "Calle del Hospital (Ermita de Santa Lucía)",
        coordenadas: { lat: Number('39.470638'), lng: Number('-0.383312') },
        imagen: "imagenes/imagenes-aventuras/valencia/biblioteca_hospital_fuente.jpg",
    },
    // Parada 65b: calle del Hospital 2 (Ermita de Santa lucía) (Reto: 74) (Párrafos: 580)
    {
        id: "Av34km-P-65b",
        tipo: "parada",
        parada: 98, // mapa número 65
        mapa_numero: 65,
        nombre: "Calle del Hospital (Ermita de Santa Lucía)",
        coordenadas: { lat: Number('39.470669'), lng: Number('-0.383250') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_calle_hospital.jpg",
    },
    // Parada 65c: calle del Hospital 3 (Ermita de Santa lucía) (Reto: 75) (Párrafos: 581, 582, 583)
    {
        id: "Av34km-P-65c",
        tipo: "parada",
        parada: 99, // mapa número 65
        mapa_numero: 65,
        nombre: "Calle del Hospital (Ermita de Santa Lucía)",
        coordenadas: { lat: Number('39.470673'), lng: Number('-0.383215') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_calle_hospital.jpg",
    },
     // Tramo 65→66: calle del Hospital (Ermita de Santa Lucía) → Museo y Colegio del Arte Mayor de la Seda (Párrafos: 584, 78-B)
    {
        id: "Av34km-TR-65-66",
        tipo: "tramo",
        tramo: 61, // De mapa número 65 a mapa número 66
        mapa_numero: "65→66",
        nombre: "Calle del Hospital (Ermita de Santa Lucía) → Museo y Colegio del Arte Mayor de la Seda",
        inicio: { lat: Number('39.470673'), lng: Number('-0.383215') },
        waypoints:
        [
            { lat: Number('39.470767'), lng: Number('-0.383094') },
            { lat: Number('39.470883'), lng: Number('-0.382808') },
            { lat: Number('39.470927'), lng: Number('-0.382570') },
            { lat: Number('39.470926'), lng: Number('-0.382217') },
            { lat: Number('39.470923'), lng: Number('-0.381774') },
            { lat: Number('39.470876'), lng: Number('-0.381511') }, //entrada Biblioteca
            { lat: Number('39.470854'), lng: Number('-0.381225') },
        ],
        fin: { lat: Number('39.470928'), lng: Number('-0.380926') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_calle_hospital.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/calle_hospital_antigua_entrada.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/biblioteca_hospital.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/museo_de_la_seda.jpg",
        video: "",
    },
    // Parada 66a: Museo y Colegio del Arte Mayor de la Seda (Reto: 76) (Párrafos: 585, 586)
    {
        id: "Av34km-P-66a",
        tipo: "parada",
        parada: 100, // mapa número 66
        mapa_numero: 66,
        nombre: "Museo y Colegio del Arte Mayor de la Seda",
        coordenadas: { lat: Number('39.470928'), lng: Number('-0.380926') },
        imagen: "imagenes/imagenes-aventuras/valencia/museo_de_la_seda.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/museo_seda_date.jpg",
    },
    // Parada 66b: Museo y Colegio del Arte Mayor de la Seda 2 (Párrafos: 587, 396)
    {
        id: "Av34km-P-66b",
        tipo: "parada",
        parada: 101, // mapa número 66
        mapa_numero: 66,
        nombre: "Museo y Colegio del Arte Mayor de la Seda",
        coordenadas: { lat: Number('39.470925'), lng: Number('-0.380941') },
        imagen: "imagenes/imagenes-aventuras/valencia/museo_de_la_seda.jpg",
    },
    // Tramo 66→64: Museo y Colegio del Arte Mayor de la Seda → Biblioteca del Hospital (Párrafos: 588, 78, 589, 590, 591, 592)
    {
        id: "Av34km-TR-66-64",
        tipo: "tramo",
        tramo: 62, // De mapa número 66 a mapa número 64
        mapa_numero: "66→64",
        nombre: "Museo y Colegio del Arte Mayor de la Seda → Biblioteca del Hospital",
        inicio: { lat: Number('39.470925'), lng: Number('-0.380941') },
        waypoints:
        [
            { lat: Number('39.470856'), lng: Number('-0.381243') },
            { lat: Number('39.470876'), lng: Number('-0.381511') },
            { lat: Number('39.470699'), lng: Number('-0.381588') },
            { lat: Number('39.470760'), lng: Number('-0.381855') },
            { lat: Number('39.470649'), lng: Number('-0.381917') },
            { lat: Number('39.470583'), lng: Number('-0.382178') },
            { lat: Number('39.470159'), lng: Number('-0.382362') },
            { lat: Number('39.469970'), lng: Number('-0.382312') },
            { lat: Number('39.469949'), lng: Number('-0.382019') },
        ],
        fin: { lat: Number('39.469930'), lng: Number('-0.381871') },
        imagen: "imagenes/imagenes-aventuras/valencia/museo_de_la_seda.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/biblioteca_hospital.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/biblioteca_hospital_trasera.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/jardin_de_la_biblioteca.jpg",
        video: "",
    },
    // Parada 64: Biblioteca del Hospital 2 (Reto77Puzzle PZ-14 ) (Párrafos: 592-B)
    {
        id: "Av34km-P-64",
        tipo: "parada",
        parada: 102, // mapa número 64
        mapa_numero: 64,
        nombre: "Biblioteca del Hospital",
        coordenadas: { lat: Number('39.469930'), lng: Number('-0.381871') },
        imagen: "imagenes/imagenes-aventuras/valencia/jardin_de_la_biblioteca.jpg",
    },
    // Tramo 64→63: Biblioteca del Hospital → Torres de Quart (Párrafos: 76-B)
    {
        id: "Av34km-TR-64-63",
        tipo: "tramo",
        tramo: 63, // De mapa número 64 a mapa número 63
        mapa_numero: "64→63",
        nombre: "Biblioteca del Hospital → Torres de Quart",
        inicio: { lat: Number('39.469930'), lng: Number('-0.381871') },
        waypoints:
        [
            { lat: Number('39.469964'), lng: Number('-0.382118') },
            { lat: Number('39.469924'), lng: Number('-0.382191') },
            { lat: Number('39.470028'), lng: Number('-0.382349') },
            { lat: Number('39.470131'), lng: Number('-0.382367') },
            { lat: Number('39.470401'), lng: Number('-0.382269') },
            { lat: Number('39.470696'), lng: Number('-0.382118') },
            { lat: Number('39.470653'), lng: Number('-0.381911') },
            { lat: Number('39.470767'), lng: Number('-0.381856') },
            { lat: Number('39.470715'), lng: Number('-0.381639') },
            { lat: Number('39.470878'), lng: Number('-0.381583') },
            { lat: Number('39.470901'), lng: Number('-0.382291') },
            { lat: Number('39.470901'), lng: Number('-0.382774') },
            { lat: Number('39.470792'), lng: Number('-0.383181') },
            { lat: Number('39.470676'), lng: Number('-0.383478') },
            { lat: Number('39.470604'), lng: Number('-0.383460') },
            { lat: Number('39.470566'), lng: Number('-0.383618') },
            { lat: Number('39.471014'), lng: Number('-0.383799') },
            { lat: Number('39.471505'), lng: Number('-0.383980') },
            { lat: Number('39.471732'), lng: Number('-0.384044') },
            { lat: Number('39.471909'), lng: Number('-0.384078') },
            { lat: Number('39.472447'), lng: Number('-0.384090') },
            { lat: Number('39.472864'), lng: Number('-0.384030') },
            { lat: Number('39.473329'), lng: Number('-0.384026') },
            { lat: Number('39.473886'), lng: Number('-0.384016') },
            { lat: Number('39.474631'), lng: Number('-0.384107') },
            { lat: Number('39.475517'), lng: Number('-0.384221') },
        ],
        fin: { lat: Number('39.475780'), lng: Number('-0.384202') },
        imagen: "imagenes/imagenes-aventuras/valencia/museo_de_la_seda.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/biblioteca_hospital.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/biblioteca_hospital_trasera.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/jardin_de_la_biblioteca.jpg",
        video: "",
    },
    // Parada 63c: Torres de Quart (Párrafos: 594)
    {
        id: "Av34km-P-63c",
        tipo: "parada",
        parada: 103, // mapa número 63
        mapa_numero: 63,
        nombre: "Torres de Quart",
        coordenadas: { lat: Number('39.475780'), lng: Number('-0.384202') },
        imagen: "imagenes/imagenes-aventuras/valencia/torres_de_quart.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/torres_quart_palleter.jpg",
    },
    // Tramo 63→67: Torres de Quart 2 → jardín Botánico (Párrafos: 595)
    {
        id: "Av34km-TR-63-67",
        tipo: "tramo",
        tramo: 64, // De mapa número 63 a mapa número 67
        mapa_numero: "63→67",
        nombre: "Torres de Quart → Jardín Botánico",
        inicio: { lat: Number('39.475780'), lng: Number('-0.384202') },
        waypoints:
        [
            { lat: Number('39.475740'), lng: Number('-0.384253') },
            { lat: Number('39.475658'), lng: Number('-0.384690') },
            { lat: Number('39.475572'), lng: Number('-0.385169') },
            { lat: Number('39.475442'), lng: Number('-0.386010') },
        ],
        fin: { lat: Number('39.475395'), lng: Number('-0.386364') },
        imagen: "imagenes/imagenes-aventuras/valencia/torres_de_quart.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/botanico.jpeg",
        video: "",
    },
    // Parada 67: Jardín Botánico (Párrafos: 596)
    {
        id: "Av34km-P-67",
        tipo: "parada",
        parada: 104, // mapa número 67
        mapa_numero: 67,
        nombre: "Jardín Botánico",
        coordenadas: { lat: Number('39.475395'), lng: Number('-0.386364') },
        imagen: "imagenes/imagenes-aventuras/valencia/botanico.jpeg",
    },
    // Tramo 67→68: Jardín Botánico → Jardín de las Hespérides (Párrafos: 598)
    {
        id: "Av34km-TR-67-68",
        tipo: "tramo",
        tramo: 65, // De mapa número 67 a mapa número 68
        mapa_numero: "67→68",
        nombre: "Jardín Botánico → Jardín de las Hespérides",
        inicio: { lat: Number('39.475395'), lng: Number('-0.386364') },
        waypoints:
        [
            { lat: Number('39.475316'), lng: Number('-0.386815') },
            { lat: Number('39.475301'), lng: Number('-0.387159') },
            { lat: Number('39.475683'), lng: Number('-0.387230') },
            { lat: Number('39.476110'), lng: Number('-0.387341') },
            { lat: Number('39.476409'), lng: Number('-0.387446') },
            { lat: Number('39.476919'), lng: Number('-0.387645') },
            { lat: Number('39.477372'), lng: Number('-0.387831') },
            { lat: Number('39.477303'), lng: Number('-0.388155') },
            { lat: Number('39.477468'), lng: Number('-0.388224') },
        ],
        fin: { lat: Number('39.477646'), lng: Number('-0.388293') },
        imagen: "imagenes/imagenes-aventuras/valencia/botanico.jpeg",
        imagen2: "imagenes/imagenes-aventuras/valencia/jardin_de_las_hesperides.jpg",
        video: "",
    },
    // Parada 68: Jardín de las Hespérides (Párrafos: 599, 600)
    {
        id: "Av34km-P-68",
        tipo: "parada",
        parada: 105, // mapa número 68
        mapa_numero: 68,
        nombre: "Jardín de las Hespérides",
        coordenadas: { lat: Number('39.477646'), lng: Number('-0.388293') },
        imagen: "imagenes/imagenes-aventuras/valencia/jardin_de_las_hesperides.jpg",
    },
    // Tramo 68→69: Jardín de las Hespérides → estadio de Atletismo (Párrafos: 601)
    {
        id: "Av34km-TR-68-69",
        tipo: "tramo",
        tramo: 66, // De mapa número 68 a mapa número 69
        mapa_numero: "68→69",
        nombre: "Jardín de las Hespérides → Estadio de Atletismo",
        inicio: { lat: Number('39.477646'), lng: Number('-0.388293') },
        waypoints:
        [
            { lat: Number('39.477738'), lng: Number('-0.388288') },
            { lat: Number('39.477825'), lng: Number('-0.387975') },
            { lat: Number('39.477913'), lng: Number('-0.388033') },
            { lat: Number('39.477813'), lng: Number('-0.388579') },
            { lat: Number('39.477642'), lng: Number('-0.389183') },
            { lat: Number('39.477496'), lng: Number('-0.389663') },
            { lat: Number('39.477648'), lng: Number('-0.389747') },
            { lat: Number('39.477756'), lng: Number('-0.389378') },
            { lat: Number('39.477789'), lng: Number('-0.389267') },
            { lat: Number('39.477830'), lng: Number('-0.389282') },
            { lat: Number('39.477950'), lng: Number('-0.388912') },
            { lat: Number('39.478019'), lng: Number('-0.388852') },
            { lat: Number('39.477906'), lng: Number('-0.389274') },
            { lat: Number('39.477724'), lng: Number('-0.390009') },
            { lat: Number('39.477452'), lng: Number('-0.390948') },
            { lat: Number('39.477035'), lng: Number('-0.391982') },
            { lat: Number('39.476703'), lng: Number('-0.392713') },
            { lat: Number('39.476375'), lng: Number('-0.393427') },
            { lat: Number('39.476172'), lng: Number('-0.393896') },
            { lat: Number('39.476403'), lng: Number('-0.394072') },
        ],
        fin: {lat: Number('39.476680'), lng: Number('-0.394290')},
        imagen: "imagenes/imagenes-aventuras/valencia/jardin_de_las_hesperides.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/bajada_hesperides_atletismo.jpeg",
        imagen3: "imagenes/imagenes-aventuras/valencia/estadio_atletismo.jpg",
        video: "",
    },
    // Parada 69: Estadio de Atletismo (Reto78puzzle PZ-10) (Párrafos: 602, 603)
    {
        id: "Av34km-P-69",
        tipo: "parada",
        parada: 106, // mapa número 69
        mapa_numero: 69,
        nombre: "Estadio de Atletismo",
        coordenadas: { lat: Number('39.476680'), lng: Number('-0.394290') },
        imagen: "imagenes/imagenes-aventuras/valencia/estadio_atletismo.jpg",
    },
    // Tramo 69→71: Estadio de Atletismo → Naturia (Plataforma elevada) (Párrafos: 604)
    {
        id: "Av34km-TR-69-71",
        tipo: "tramo",
        tramo: 67, // De mapa número 69 a mapa número 71, pasando por mapa número 70
        mapa_numero: "69→70→71",
        nombre: "Estadio de Atletismo → Naturia",
        inicio: { lat: Number('39.476680'), lng: Number('-0.394290') },
         waypoints: [
            { lat: Number('39.476920'), lng: Number('-0.394470') },
            { lat: Number('39.477170'), lng: Number('-0.394650') },
            { lat: Number('39.476870'), lng: Number('-0.395290') },
            { lat: Number('39.476520'), lng: Number('-0.396070') },
            { lat: Number('39.476170'), lng: Number('-0.396850') },
            { lat: Number('39.475960'), lng: Number('-0.397480') },
            { lat: Number('39.475850'), lng: Number('-0.397430') },
         ],
        fin: { lat: Number('39.475770'), lng: Number('-0.397480') },
        imagen: "imagenes/imagenes-aventuras/valencia/estadio_atletismo.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_campanar.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/naturia_plataforma.jpg",
        video: "",
    },
    // Parada 71a: Naturia (Plataforma elevada) (Reto 79) (Párrafos: 606, 231, 608, 609, 610)
    {
        id: "Av34km-P-71a",
        tipo: "parada",
        parada: 107, // mapa número 71
        mapa_numero: 71,
        nombre: "Naturia",
        coordenadas: { lat: Number('39.475770'), lng: Number('-0.397480') },
        imagen: "imagenes/imagenes-aventuras/valencia/naturia_plataforma.jpg",
        imagen2: "",
    },
    // Tramo 71→71: Naturia (Plataforma elevada) → Naturia (Museo) (Párrafos: 711, 712)
    {
        id: "Av34km-TR-71-71",
        tipo: "tramo",
        tramo: 68, // De mapa número 71 a mapa número 71
        mapa_numero: "71→71",
        nombre: "Naturia (Plataforma elevada) → Naturia (Museo)",
        inicio: { lat: Number('39.475770'), lng: Number('-0.397480') },
         waypoints: [
            { lat: Number('39.475850'), lng: Number('-0.397430') },
            { lat: Number('39.475960'), lng: Number('-0.397460') },
            { lat: Number('39.475890'), lng: Number('-0.397830') },
            { lat: Number('39.475800'), lng: Number('-0.398270') },
            { lat: Number('39.475750'), lng: Number('-0.398540') },
            { lat: Number('39.475470'), lng: Number('-0.398450') },
            { lat: Number('39.475190'), lng: Number('-0.398360') },

         ],
        fin: {lat: Number('39.475230'), lng: Number('-0.398120') },
        imagen: "imagenes/imagenes-aventuras/valencia/naturia_plataforma.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/naturia_front.jpg",
        video: "",
    },

    // Parada 71b: Naturia (Museo) (Párrafos: 713, 54)
    {
        id: "Av34km-P-71b",
        tipo: "parada",
        parada: 108, // mapa número 71
        mapa_numero: 71,
        nombre: "Naturia",
        coordenadas: { lat: Number('39.475230'), lng: Number('-0.398120') },
        imagen: "imagenes/imagenes-aventuras/valencia/naturia_front.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/naturia_2.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/naturia_3.jpg",
    },
    // Tramo 71→72: Naturia → Puente Amarillo (Párrafos: 611, 79)
    {
        id: "Av34km-TR-71-72",
        tipo: "tramo",
        tramo: 69, // De mapa número 71 a mapa número 72
        mapa_numero: "71→72",
        nombre: "Naturia → Puente Amarillo",
        inicio: { lat: Number('39.475230'), lng: Number('-0.398120') },
         waypoints: [
            { lat: Number('39.475180'), lng: Number('-0.398370') },
            { lat: Number('39.475470'), lng: Number('-0.398450') },
            { lat: Number('39.475750'), lng: Number('-0.398540') },
            { lat: Number('39.475660'), lng: Number('-0.398980') },
            { lat: Number('39.475520'), lng: Number('-0.399720') },
            { lat: Number('39.475120'), lng: Number('-0.401840') },
         ],
        fin: {lat: Number('39.474940'), lng: Number('-0.402800') },
        imagen: "imagenes/imagenes-aventuras/valencia/naturia_front.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_amarillo.jpg",
        video: "",
    },
    // Parada 72: Puente Amarillo (Párrafos: 128, 612, 613, 614, 615)
    {
        id: "Av34km-P-72",
        tipo: "parada",
        parada: 109, // mapa número 72
        mapa_numero: 72,
        nombre: "Puente Amarillo",
        coordenadas: { lat: Number('39.474940'), lng: Number('-0.402800') },
        imagen: "imagenes/imagenes-aventuras/valencia/puente_amarillo.jpg",
    },
    // Tramo 72→73: Puente Amarillo → Puente 9 de Octubre  (Párrafos: 80)
    {
        id: "Av34km-TR-72-73",
        tipo: "tramo",
        tramo: 70, // De mapa número 72 a mapa número 73
        mapa_numero: "72→73",
        nombre: "Puente Amarillo → Puente 9 de Octubre",
        inicio: { lat: Number('39.474940'), lng: Number('-0.402800') },
         waypoints: [
            { lat: Number('39.474960'), lng: Number('-0.402900') },
            { lat: Number('39.474841'), lng: Number('-0.403309') },
            { lat: Number('39.474676'), lng: Number('-0.403726') },
            { lat: Number('39.474700'), lng: Number('-0.403942') },
            { lat: Number('39.474509'), lng: Number('-0.404457') },
            { lat: Number('39.474516'), lng: Number('-0.404712') },
            { lat: Number('39.474338'), lng: Number('-0.405193') },
         ],
        fin: {lat: Number('39.474386'), lng: Number('-0.405568') },
        imagen: "imagenes/imagenes-aventuras/valencia/puente_amarillo.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_9_octubre_close.jpg",
        video: "",
    },
    // Parada 73: Puente 9 de Octubre (Párrafos: 616, 617)
    {
        id: "Av34km-P-73",
        tipo: "parada",
        parada: 110, // mapa número 73
        mapa_numero: 73,
        nombre: "Puente 9 de Octubre",
        coordenadas: { lat: Number('39.474386'), lng: Number('-0.405568')  },
        imagen: "imagenes/imagenes-aventuras/valencia/puente_9_octubre_close.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_9_octubre_far.jpg",
    },
    // Tramo 73→74: Puente 9 de Octubre → Parque de Cabecera (El Morro) (Párrafos: 618, 81-B, 619)
    {
        id: "Av34km-TR-73-74",
        tipo: "tramo",
        tramo: 71, // De mapa número 73 a mapa número 74
        mapa_numero: "73→74",
        nombre: "Puente 9 de Octubre → Parque de Cabecera (El Morro)",
        inicio: { lat: Number('39.474386'), lng: Number('-0.405568') },
         waypoints: [
            { lat: Number('39.474295'), lng: Number('-0.406398') },
            { lat: Number('39.474159'), lng: Number('-0.406864') },
            { lat: Number('39.474665'), lng: Number('-0.407867') },
            { lat: Number('39.475110'), lng: Number('-0.408124') },
            { lat: Number('39.475501'), lng: Number('-0.408085') },
            { lat: Number('39.475722'), lng: Number('-0.407743') },
            { lat: Number('39.475826'), lng: Number('-0.407644') },
            { lat: Number('39.475710'), lng: Number('-0.407134') },
            { lat: Number('39.475575'), lng: Number('-0.406996') },
            { lat: Number('39.475384'), lng: Number('-0.407068') },
            { lat: Number('39.475347'), lng: Number('-0.407255') },
            { lat: Number('39.475539'), lng: Number('-0.407697') },
            { lat: Number('39.475424'), lng: Number('-0.407915') },
            { lat: Number('39.475045'), lng: Number('-0.407811') },
            { lat: Number('39.474850'), lng: Number('-0.407565') },
            { lat: Number('39.474887'), lng: Number('-0.407365') },
            { lat: Number('39.475010'), lng: Number('-0.407285') },
            { lat: Number('39.475157'), lng: Number('-0.407328') },
            { lat: Number('39.475329'), lng: Number('-0.407478') },
            { lat: Number('39.475362'), lng: Number('-0.407649') },
            { lat: Number('39.475283'), lng: Number('-0.407675') },
                { lat: Number('39.475214'), lng: Number('-0.407603') },
         ],
        fin: {lat: Number('39.475316'), lng: Number('-0.407615')},
        imagen: "imagenes/imagenes-aventuras/valencia/puente_9_octubre_far.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/parque_de_cabecera_el_morro_middle.jpg",
        video: "",
    },
    // Parada 74a: Parque de Cabecera (El Morro) (Reto80puzzle PZ-11 ) (Párrafos: 620, 621, 622)
    {
        id: "Av34km-P-74a",
        tipo: "parada",
        parada: 111, // mapa número 74
        mapa_numero: 74,
        nombre: "Parque de Cabecera (El Morro)",
        coordenadas: { lat: Number('39.475316'), lng: Number('-0.407615') },
        imagen: "imagenes/imagenes-aventuras/valencia/parque_de_cabecera_el_morro_down.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/parque_de_cabecera_el_morro_middle.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/parque_de_cabecera_el_morro_top.jpg",
    },
    // Parada 74b: Parque de Cabecera (El Morro) (Párrafos: 623, 81-C, 624, 625)
    {
        id: "Av34km-P-74b",
        tipo: "parada",
        parada: 112, // mapa número 74
        mapa_numero: 74,
        nombre: "Parque de Cabecera (El Morro)",
        coordenadas: { lat: Number('39.475329'), lng: Number('-0.407602') },
        imagen: "imagenes/imagenes-aventuras/valencia/parque_de_cabecera_el_morro_middle.jpg",
    },
    // Tramo 74→75: Parque de Cabecera (El Morro) → Bioparc (Párrafos: 82)
    {
        id: "Av34km-TR-74-75",
        tipo: "tramo",
        tramo: 72, // De mapa número 74 a mapa número 75
        mapa_numero: "74→75",
        nombre: "Parque de Cabecera (El Morro) → Bioparc",
        inicio: { lat: Number('39.475329'), lng: Number('-0.407602')  },
         waypoints: [
            { lat: Number('39.475198'), lng: Number('-0.407590') },
            { lat: Number('39.475270'), lng: Number('-0.407674') },
            { lat: Number('39.475353'), lng: Number('-0.407667') },
            { lat: Number('39.475370'), lng: Number('-0.407579') },
            { lat: Number('39.475263'), lng: Number('-0.407406') },
            { lat: Number('39.475101'), lng: Number('-0.407295') },
            { lat: Number('39.474920'), lng: Number('-0.407307') },
            { lat: Number('39.474838'), lng: Number('-0.407422') },
            { lat: Number('39.474853'), lng: Number('-0.407608') },
            { lat: Number('39.474766'), lng: Number('-0.407352') },
            { lat: Number('39.474811'), lng: Number('-0.407048') },
            { lat: Number('39.474955'), lng: Number('-0.406749') },
            { lat: Number('39.475186'), lng: Number('-0.406555') },
            { lat: Number('39.475464'), lng: Number('-0.406479') },
            { lat: Number('39.475490'), lng: Number('-0.406421') },
            { lat: Number('39.475923'), lng: Number('-0.406513') },
            { lat: Number('39.476257'), lng: Number('-0.406581') },
            { lat: Number('39.476591'), lng: Number('-0.406646') },
            { lat: Number('39.477045'), lng: Number('-0.406731') },
            { lat: Number('39.477563'), lng: Number('-0.406862') },
         ],
        fin: {lat: Number('39.478020'), lng: Number('-0.406962') },
        imagen: "imagenes/imagenes-aventuras/valencia/parque_de_cabecera_el_morro_middle.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/bioparc.jpg",
        video: "",
    },
    // Parada 75: Bioparc (Reto81puzzle PZ-12) (Párrafos: 627, 628)
    {
        id: "Av34km-P-75",
        tipo: "parada",
        parada: 113, // mapa número 75
        mapa_numero: 75,
        nombre: "Bioparc",
        coordenadas: { lat: Number('39.478020'), lng: Number('-0.406962') },
        imagen: "imagenes/imagenes-aventuras/valencia/bioparc.jpg",
    },
    // Tramo 75→76: Bioparc → Molino del Sol (Párrafos: 708, 715)
    {
        id: "Av34km-TR-75-76",
        tipo: "tramo",
        tramo: 73, // De mapa número 75 a mapa número 76
        mapa_numero: "75→76",
        nombre: "Bioparc → Molino del Sol",
        inicio: { lat: Number('39.478020'), lng: Number('-0.406962') },
         waypoints: [
            { lat: Number('39.477242'), lng: Number('-0.406792') },
            { lat: Number('39.476581'), lng: Number('-0.406645') },
            { lat: Number('39.476385'), lng: Number('-0.406615') },
            { lat: Number('39.476112'), lng: Number('-0.406554') },
            { lat: Number('39.476067'), lng: Number('-0.407099') },
            { lat: Number('39.475973'), lng: Number('-0.407644') },
            { lat: Number('39.476714'), lng: Number('-0.408012') },
            { lat: Number('39.477405'), lng: Number('-0.408416') },
            { lat: Number('39.478151'), lng: Number('-0.408627') },
            { lat: Number('39.478589'), lng: Number('-0.408844') },
            { lat: Number('39.478963'), lng: Number('-0.409175') },
            { lat: Number('39.479150'), lng: Number('-0.409226') },
            { lat: Number('39.479874'), lng: Number('-0.409130') },
            { lat: Number('39.480465'), lng: Number('-0.409224') },
            { lat: Number('39.481059'), lng: Number('-0.409784') },
            { lat: Number('39.481439'), lng: Number('-0.410131') },
         ],
        fin: {lat: Number('39.481476'), lng: Number('-0.410299') },
        imagen: "imagenes/imagenes-aventuras/valencia/bioparc.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/parque_cabecera.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/parque_de_cabecera_end_side.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/parque_de_cabecera_end_park.jpg",
        video: "",
    },
    // Parada 76: Molino del Sol (Párrafos: 709)
    {
        id: "Av34km-P-76",
        tipo: "parada",
        parada: 114, // mapa número 76
        mapa_numero: 76,
        nombre: "Molino del Sol",
        coordenadas: { lat: Number('39.481476'), lng: Number('-0.410299') },
        imagen: "imagenes/imagenes-aventuras/valencia/parque_de_cabecera_end_park.jpg",
    },
    // Tramo 76→77: Molino de Sol → Museo de Historia (Párrafos: 710, 90)
    {
        id: "Av34km-TR-76-77",
        tipo: "tramo",
        tramo: 74, // De mapa número 76 a mapa número 77
        mapa_numero: "76→77",
        nombre: "Molino de Sol → Museo de Historia",
        inicio: { lat: Number('39.481476'), lng: Number('-0.410299') },
         waypoints: [
            { lat: Number('39.481189'), lng: Number('-0.410518') },
            { lat: Number('39.480787'), lng: Number('-0.410196') },
            { lat: Number('39.480254'), lng: Number('-0.409787') },
            { lat: Number('39.479866'), lng: Number('-0.409631') },
            { lat: Number('39.479382'), lng: Number('-0.409689') },
            { lat: Number('39.479148'), lng: Number('-0.409734') },
            { lat: Number('39.478857'), lng: Number('-0.409728') },
            { lat: Number('39.478233'), lng: Number('-0.409565') },
            { lat: Number('39.477862'), lng: Number('-0.409327') },
            { lat: Number('39.477527'), lng: Number('-0.409289') },
            { lat: Number('39.477181'), lng: Number('-0.409605') },
            { lat: Number('39.476759'), lng: Number('-0.409442') },
            { lat: Number('39.476289'), lng: Number('-0.409259') },
            { lat: Number('39.476073'), lng: Number('-0.409310') },
            { lat: Number('39.475800'), lng: Number('-0.409505') },
            { lat: Number('39.475573'), lng: Number('-0.409676') },
            { lat: Number('39.475409'), lng: Number('-0.409775') },
            { lat: Number('39.474960'), lng: Number('-0.409842') },
            { lat: Number('39.474716'), lng: Number('-0.409607') },
            { lat: Number('39.474463'), lng: Number('-0.409194') },
            { lat: Number('39.474161'), lng: Number('-0.408666') },
            { lat: Number('39.474014'), lng: Number('-0.407791') },
            { lat: Number('39.473807'), lng: Number('-0.407420') },
            { lat: Number('39.473492'), lng: Number('-0.406986') },
            { lat: Number('39.473357'), lng: Number('-0.407035') },
            { lat: Number('39.473227'), lng: Number('-0.407334') },
            { lat: Number('39.473090'), lng: Number('-0.407515') },
            { lat: Number('39.472887'), lng: Number('-0.407471') },
            { lat: Number('39.472836'), lng: Number('-0.407840') },
            { lat: Number('39.472845'), lng: Number('-0.407965') },
            { lat: Number('39.472932'), lng: Number('-0.408327') },
                    ],
        fin: {lat: Number('39.472788'), lng: Number('-0.408349') },
        imagen: "imagenes/imagenes-aventuras/valencia/parque_de_cabecera_end_park.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/cabecera_izquierda.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/parque_de_cabecera_lake_side.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/museo_de_historia.jpg",
        video: "",
    },
    // Parada 77: Museo de Historia (Párrafos: 630, 631, 632)
    {
        id: "Av34km-P-77",
        tipo: "parada",
        parada: 115, // mapa número 77
        mapa_numero: 77,
        nombre: "Museo de Historia",
        coordenadas: { lat: Number('39.472788'), lng: Number('-0.408349') },
        imagen: "imagenes/imagenes-aventuras/valencia/museo_de_historia.jpg",
    },
    // Tramo 77→78: Museo de Historia → Pechina en el Turia (Párrafos: 633, 91, 415, 27-E)
    {
        id: "Av34km-TR-77-78",
        tipo: "tramo",
        tramo: 75, // De mapa número 77 a mapa número 78
        mapa_numero: "77→78",
        nombre: "Museo de Historia → Pechina en el Turia",
        inicio: { lat: Number('39.472788'), lng: Number('-0.408349') },
         waypoints: [
            { lat: Number('39.472768'), lng: Number('-0.407962') },
            { lat: Number('39.472858'), lng: Number('-0.407629') },
            { lat: Number('39.472891'), lng: Number('-0.407468') },
            { lat: Number('39.473026'), lng: Number('-0.407492') },
            { lat: Number('39.473048'), lng: Number('-0.407202') },
            { lat: Number('39.473086'), lng: Number('-0.406919') },
            { lat: Number('39.473212'), lng: Number('-0.406418') },
            { lat: Number('39.473307'), lng: Number('-0.405727') },
            { lat: Number('39.473483'), lng: Number('-0.405065') },
            { lat: Number('39.473483'), lng: Number('-0.405065') },
            { lat: Number('39.473526'), lng: Number('-0.404125') },
            { lat: Number('39.473691'), lng: Number('-0.403656') },
            { lat: Number('39.473642'), lng: Number('-0.403215') },
            { lat: Number('39.473768'), lng: Number('-0.402547') },
            { lat: Number('39.473917'), lng: Number('-0.401835') },
            { lat: Number('39.474056'), lng: Number('-0.401120') },
            { lat: Number('39.474223'), lng: Number('-0.400289') },
            { lat: Number('39.474321'), lng: Number('-0.399684') },
            { lat: Number('39.474416'), lng: Number('-0.399264') },
            { lat: Number('39.474558'), lng: Number('-0.398619') },
            { lat: Number('39.474859'), lng: Number('-0.397199') },
            { lat: Number('39.475142'), lng: Number('-0.396440') },
            { lat: Number('39.475476'), lng: Number('-0.395321') },
            { lat: Number('39.476455'), lng: Number('-0.393164') },
            { lat: Number('39.477282'), lng: Number('-0.391149') },
            { lat: Number('39.477911'), lng: Number('-0.389085') },
            { lat: Number('39.478193'), lng: Number('-0.388239') },
         ],
        fin: { lat: Number('39.478455'), lng: Number('-0.387677')},
        imagen: "imagenes/imagenes-aventuras/valencia/museo_de_historia.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_9_octubre.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/puente_amarillo.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/puente_campanar.jpg",
        imagen5: "imagenes/imagenes-aventuras/valencia/estadio_atletismo.jpg",
        imagen6: "imagenes/imagenes-aventuras/valencia/puente_glorias_valencianas.jpg",
        imagen7: "imagenes/imagenes-aventuras/valencia/petxina_en_el_rio.jpg",
        video: "",
    },
    // Parada 78: Pechina en el Turia (Reto 82) (Párrafos: 634, 635)
    {
        id: "Av34km-P-78",
        tipo: "parada",
        parada: 116, // mapa número 78
        mapa_numero: 78,
        nombre: "Pechina en el Turia",
        coordenadas: { lat: Number('39.478455'), lng: Number('-0.387677') },
        imagen: "imagenes/imagenes-aventuras/valencia/petxina_en_el_rio.jpg",
    },
    // Tramo 78→79: Pechina en el Turia → Puente de San José (Párrafos: 636, 91)
    {
        id: "Av34km-TR-78-79",
        tipo: "tramo",
        tramo: 76, // De mapa número 78 a mapa número 79
        mapa_numero: "78→79",
        nombre: "Pechina en el Turia → Puente de San José",
        inicio: { lat: Number('39.478455'), lng: Number('-0.387677') },
         waypoints: [
            { lat: Number('39.478656'), lng: Number('-0.387023') },
            { lat: Number('39.478830'), lng: Number('-0.386554') },
            { lat: Number('39.479107'), lng: Number('-0.385908') },
            { lat: Number('39.479310'), lng: Number('-0.385449') },
            { lat: Number('39.479572'), lng: Number('-0.384894') },
            { lat: Number('39.479838'), lng: Number('-0.384380') },
            { lat: Number('39.480193'), lng: Number('-0.383746') },
            { lat: Number('39.480415'), lng: Number('-0.383351') },
            { lat: Number('39.480746'), lng: Number('-0.382726') },
            { lat: Number('39.481005'), lng: Number('-0.382011') },
            { lat: Number('39.481262'), lng: Number('-0.381323') },
            { lat: Number('39.481224'), lng: Number('-0.381227') },
            { lat: Number('39.481391'), lng: Number('-0.380749') },
            { lat: Number('39.481351'), lng: Number('-0.380740') },
            { lat: Number('39.481457'), lng: Number('-0.380332') },
            { lat: Number('39.481529'), lng: Number('-0.380252') },
            { lat: Number('39.481718'), lng: Number('-0.380281') },
         ],
        fin: {lat: Number('39.481833'), lng: Number('-0.380310')},
        imagen: "imagenes/imagenes-aventuras/valencia/petxina_en_el_rio.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_artes_down.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/puente_san_jose_subida.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/puente_san_jose_subida_2.jpg",
        imagen5: "imagenes/imagenes-aventuras/valencia/puente_san_jose.jpg",
        imagen6: "imagenes/imagenes-aventuras/valencia/puente_san_jose_close.jpg",
        video: "",
    },
    // Parada 79: Puente de San José (Párrafos: 637, 638, 139, 153)
    {
        id: "Av34km-P-79",
        tipo: "parada",
        parada: 117, // mapa número 79
        mapa_numero: 79,
        nombre: "Puente de San José",
        coordenadas: { lat: Number('39.481833'), lng: Number('-0.380310') },
        imagen: "imagenes/imagenes-aventuras/valencia/puente_san_jose_close.jpg",
    },
    // Tramo 79→1: Puente de San José → Torres de Serranos (Párrafos: 639)
    {
        id: "Av34km-TR-79-1",
        tipo: "tramo",
        tramo: 77, // De mapa número 79 a mapa número 1
        mapa_numero: "79→1",
        nombre: "Puente de San José → Torres de Serranos",
        inicio: { lat: Number('39.481833'), lng: Number('-0.380310') },
         waypoints: [
            { lat: Number('39.481700'), lng: Number('-0.380243') },
            { lat: Number('39.481522'), lng: Number('-0.380226') },
            { lat: Number('39.481451'), lng: Number('-0.379918') },
            { lat: Number('39.481368'), lng: Number('-0.379606') },
            { lat: Number('39.481290'), lng: Number('-0.379375') },
            { lat: Number('39.481268'), lng: Number('-0.379108') },
            { lat: Number('39.481158'), lng: Number('-0.378914') },
            { lat: Number('39.481056'), lng: Number('-0.378862') },
            { lat: Number('39.480855'), lng: Number('-0.378313') },
            { lat: Number('39.480595'), lng: Number('-0.377843') },
            { lat: Number('39.480194'), lng: Number('-0.377140') },
            { lat: Number('39.479709'), lng: Number('-0.376291') },
         ],
        fin: {lat: Number('39.479635'), lng: Number('-0.375845') },
        imagen: "imagenes/imagenes-aventuras/valencia/puente_san_jose.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/ivam_serranos_2.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/ivam_serranos_3.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/ivam_serranos_4.jpg",
        imagen5: "imagenes/imagenes-aventuras/valencia/ivam_serranos_5.jpg",
        imagen6: "imagenes/imagenes-aventuras/valencia/torres_de_serranos_front.jpg",
        video: "",
    },
    // Parada 1b: Torres de Serranos Front (Reto 83) (Párrafos: 640, 641, 642, 643, 233)
    {
        id: "Av34km-P-1b",
        tipo: "parada",
        parada: 118, // mapa número 1
        mapa_numero: 1,
        nombre: "Torres de Serranos",
        coordenadas: { lat: Number('39.479635'), lng: Number('-0.375845') },
        imagen: "imagenes/imagenes-aventuras/valencia/torres_de_serranos_front.jpg",
        imagenes_idioma: ["murallas-valencia", "arquitectura-defensiva", "arquitectura-civil", "muralla-construccion-partes"],
    },
    // Tramo 1→80: Torres de Serranos → Ruinas del Jardín del Turia (Párrafos: 644, 92)
    {
        id: "Av34km-TR-1-80",
        tipo: "tramo",
        tramo: 78, // De mapa número 1 a mapa número 80
        mapa_numero: "1→80",
        nombre: "Torres de Serranos → Ruinas del Jardín del Turia",
        inicio: { lat: Number('39.479635'), lng: Number('-0.375845') },
        waypoints:
        [
            { lat: Number('39.479480'), lng: Number('-0.375800') },
            { lat: Number('39.479270'), lng: Number('-0.375330') },
            { lat: Number('39.479240'), lng: Number('-0.375220') },
            { lat: Number('39.479170'), lng: Number('-0.375060') },
            { lat: Number('39.479110'), lng: Number('-0.374920') },
            { lat: Number('39.479060'), lng: Number('-0.374840') },
            { lat: Number('39.479040'), lng: Number('-0.374780') },
            { lat: Number('39.478980'), lng: Number('-0.374680') },
            { lat: Number('39.478930'), lng: Number('-0.374560') },
            { lat: Number('39.478870'), lng: Number('-0.374430') },
            { lat: Number('39.478640'), lng: Number('-0.373910') },
            { lat: Number('39.478490'), lng: Number('-0.373540') },
            { lat: Number('39.478350'), lng: Number('-0.373220') },
            { lat: Number('39.478150'), lng: Number('-0.372920') },
            { lat: Number('39.478210'), lng: Number('-0.372790') },
            { lat: Number('39.477920'), lng: Number('-0.372320') },
            { lat: Number('39.477720'), lng: Number('-0.371990') },
            { lat: Number('39.477720'), lng: Number('-0.371970') },
            { lat: Number('39.477730'), lng: Number('-0.371950') },
            { lat: Number('39.477790'), lng: Number('-0.371910') },
            { lat: Number('39.477890'), lng: Number('-0.371830') },
            { lat: Number('39.477960'), lng: Number('-0.371780') },
            { lat: Number('39.477870'), lng: Number('-0.371610') },
            { lat: Number('39.477790'), lng: Number('-0.371490') },
        ],
        fin: { lat: Number('39.477730'), lng: Number('-0.371390') },
        imagen: "imagenes/imagenes-aventuras/valencia/puente_serranos_3.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_serranos.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/torres_de_serranos_front.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/serranos_pont_fusta.jpg",
        imagen5: "imagenes/imagenes-aventuras/valencia/pont_fusta.jpg",
        imagen6: "imagenes/imagenes-aventuras/valencia/museo_bellas_artes.jpg",
        imagen7: "imagenes/imagenes-aventuras/valencia/bajada_rio_ruinas.jpg",
        imagen8: "imagenes/imagenes-aventuras/valencia/ruinas_turia.jpg",
        video: "",
    },
    // Parada 80: Ruinas del Jardín del Turia (Reto84puzzle PZ-13) (Párrafos: 706, 703, 645, 646)
    {
        id: "Av34km-P-80",
        tipo: "parada",
        parada: 119, // mapa número 80
        mapa_numero: 80,
        nombre: "Ruinas del Jardín del Turia",
        coordenadas: { lat: Number('39.477730'), lng: Number('-0.371390') },
        imagen: "imagenes/imagenes-aventuras/valencia/ruinas_turia.jpg",
    },
    // Tramo 80→81: Ruinas del Jardín del Turia → Jardines del Real (Viveros) (Párrafos: 647, 93)
    {
        id: "Av34km-TR-80-81",
        tipo: "tramo",
        tramo: 79, // De mapa número 80 a mapa número 81
        mapa_numero: "80→81",
        nombre: "Ruinas del Jardín del Turia → Jardines del Real (Viveros)",
        inicio: { lat: Number('39.477730'), lng: Number('-0.371390') },
        waypoints:
        [
            { lat: Number('39.477960'), lng: Number('-0.371780') },
            { lat: Number('39.477840'), lng: Number('-0.371870') },
            { lat: Number('39.477740'), lng: Number('-0.371940') },
            { lat: Number('39.477700'), lng: Number('-0.371860') },
            { lat: Number('39.477570'), lng: Number('-0.371670') },
            { lat: Number('39.477460'), lng: Number('-0.371500') },
            { lat: Number('39.477300'), lng: Number('-0.371230') },
            { lat: Number('39.476920'), lng: Number('-0.370670') },
            { lat: Number('39.476330'), lng: Number('-0.369870') },
            { lat: Number('39.476030'), lng: Number('-0.369470') },
            { lat: Number('39.476310'), lng: Number('-0.369180') },
            { lat: Number('39.476570'), lng: Number('-0.368880') },
            { lat: Number('39.476800'), lng: Number('-0.368630') },
            { lat: Number('39.476980'), lng: Number('-0.368440') },
            { lat: Number('39.477050'), lng: Number('-0.368550') },
            { lat: Number('39.477120'), lng: Number('-0.368680') },
            { lat: Number('39.477140'), lng: Number('-0.368650') },
            { lat: Number('39.477090'), lng: Number('-0.368550') },
            { lat: Number('39.477050'), lng: Number('-0.368460') },
            { lat: Number('39.477080'), lng: Number('-0.368440') },
            { lat: Number('39.477110'), lng: Number('-0.368470') },
            { lat: Number('39.477180'), lng: Number('-0.368410') },
            { lat: Number('39.477270'), lng: Number('-0.368330') },
            { lat: Number('39.477300'), lng: Number('-0.368330') },
            { lat: Number('39.477450'), lng: Number('-0.368400') },
        ],
        fin: { lat: Number('39.477480'), lng: Number('-0.368360') },
        imagen: "imagenes/imagenes-aventuras/valencia/ruinas_turia.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_real.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/puente_real_down.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/viveros_tunel_turia.jpg",
        imagen5: "imagenes/imagenes-aventuras/valencia/viveros_tunel_2.jpg",
        imagen6: "imagenes/imagenes-aventuras/valencia/viveros_entrada.jpg",
        video: "",
    },
    // Parada 81: Jardines del Real (Viveros) (Párrafos: 648)
    {
        id: "Av34km-P-81",
        tipo: "parada",
        parada: 120, // mapa número 81
        mapa_numero: 81,
        nombre: "Jardines del Real (Viveros)",
        coordenadas: { lat: Number('39.477480'), lng: Number('-0.368360') },
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_entrada.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/mapa_rosaleda_viveros.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/viveros_plano.jpg",
    },
    // Tramo 81→v2/v3: Jardines del Real (Viveros) → Ruinas del Palacio Real de València y Montículo del General Javier Elío (Párrafos:649)
    {
        id: "Av34km-TR-81-v2yv3",
        tipo: "tramo",
        tramo: 80, // De mapa número 81 a mapa número viv2/viv3, pasando por mapa número viv1
        mapa_numero: "81→v1→v2/v3",
        nombre: "Jardines del Real (Viveros) → Ruinas del Palacio Real de València y Montículo del General Javier Elío",
        inicio: { lat: Number('39.477480'), lng: Number('-0.368360') },
         waypoints: [
            { lat: Number('39.477930'), lng: Number('-0.368126') },
         ],
        fin: {lat: Number('39.478239'), lng: Number('-0.367925') },
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_entrada.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/viveros_plano.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/viveros_paseo_palmeras.jpg",
        video: "",
    },
    // Parada v2/v3: Ruinas del Palacio real de Valencia y Montículo del General Javier Elio (Párrafos: viv1, viv2)
    {
        id: "Av34km-P-v2yv3",
        dibujos: ["viveros-riunas-y-elio"],
        tipo: "parada",
        parada: 121, // mapa números viv2/viv3
        mapa_numero: "v2/v3",
        nombre: "Ruinas del Palacio Real de València y Montículo del General Javier Elío",
        coordenadas: { lat: Number('39.478239'), lng: Number('-0.367925') },
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_maqueta_palacio.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/viveros_restos_palacio.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/viveros_monte_elio.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/viveros_plano.jpg",
    },
    // Tramo v3→v5: Ruinas del Palacio real de Valencia y Montículo del General Javier Elio → Circuito urbano de educación vial (Párrafos: viv3)
    {
        id: "Av34km-TR-v3-v5",
        tipo: "tramo",
        tramo: 81, // De mapa número viv3 a mapa número viv5
        mapa_numero: "v3→v4→v5",
        nombre: "Ruinas del Palacio Real de València y Montículo del General Javier Elío → Circuito urbano de educación vial",
        inicio: { lat: Number('39.478239'), lng: Number('-0.367925') },
         waypoints: [
            { lat: Number('39.478744'), lng: Number('-0.367728') },
            { lat: Number('39.479185'), lng: Number('-0.367502') },
            { lat: Number('39.479598'), lng: Number('-0.367292') },
         ],
        fin: {lat: Number('39.479742'), lng: Number('-0.367276') },
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_monte_elio.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/viveros_casa_jardinero.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/viveros_libre_4.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/viveros_libre_2.jpg",
        imagen5: "imagenes/imagenes-aventuras/valencia/viveros_circuito_vial.jpg",
        video: "",
    },
    // Tramo v5→v8: Circuito urbano de educación vial → Museo de Ciencias Naturales (Párrafos: viv4)
    {
        id: "Av34km-TR-v5-v8",
        tipo: "tramo",
        tramo: 82, // De mapa número viv5 a mapa número viv8
        mapa_numero: "v5→v6→v7→v8",
        nombre: "Circuito urbano de educación vial → Museo de Ciencias Naturales",
        inicio: { lat: Number('39.479742'), lng: Number('-0.367276') },
         waypoints: [
            { lat: Number('39.479742'), lng: Number('-0.367276') },
            { lat: Number('39.479497'), lng: Number('-0.367881') },
         ],
        fin: { lat: Number('39.479455'), lng: Number('-0.368610') },
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_circuito_vial.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/viveros_paseo_poetas_2.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/viveros_pajarera.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/viveros_plano.jpg",
        imagen5: "imagenes/imagenes-aventuras/valencia/viveros_alqueria_canet.jpg",
        imagen6: "imagenes/imagenes-aventuras/valencia/viveros_museo_ciencias_naturales.jpg",
        video: "",
    },
    // Parada v8: Museo de Ciencias Naturales (Reto 85) (Párrafos: viv6, viv5)
    {
        id: "Av34km-P-v8",
        tipo: "parada",
        parada: 122, // mapa número viv8
        mapa_numero: "v8",
        nombre: "Museo de Ciencias Naturales",
        coordenadas: { lat: Number('39.479455'), lng: Number('-0.368610') },
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_museo_ciencias_naturales.jpg",
    },
    // Tramo v8→v10: Museo de Ciencias Naturales → Jardín de la Rosaleda (Párrafos: viv7, viv8)
    {
        id: "Av34km-TR-v8-v10",
        tipo: "tramo",
        tramo: 83, // De mapa número viv8 a mapa número viv10
        mapa_numero: "v8→v9→v10",
        nombre: "Museo de Ciencias Naturales → Jardín de la Rosaleda",
        inicio: { lat: Number('39.479455'), lng: Number('-0.368610') },
         waypoints: [
            { lat: Number('39.480270'), lng: Number('-0.368565') },
            { lat: Number('39.480353'), lng: Number('-0.368423') },
            { lat: Number('39.480822'), lng: Number('-0.368408') },
         ],
        fin: { lat: Number('39.480912'), lng: Number('-0.368572') },
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_museo_ciencias_naturales.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/viveros_plano.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/viveros_jardines_versalles.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/mapa_rosaleda_viveros.jpg",
        imagen5: "imagenes/imagenes-aventuras/valencia/viveros_rosaleda.jpg",
        video: "",
    },
    // Parada v10: Jardín de la Rosaleda (Párrafos: viv9, viv10)
    {
        id: "Av34km-P-v10",
        tipo: "parada",
        parada: 123, // mapa número viv10
        mapa_numero: "v10",
        nombre: "Jardín de la Rosaleda",
        coordenadas: { lat: Number('39.480912'), lng: Number('-0.368572') },
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_rosaleda.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/mapa_rosaleda_viveros.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/viveros_libre_6.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/viveros_libre_7.jpg",
        imagen5: "imagenes/imagenes-aventuras/valencia/viveros_libre_8.jpg",
    },
    // Parada v7/v8: Jardines del Real (Viveros) 2 (Párrafos: viv11)
    {
        id: "Av34km-P-v7yv8",
        tipo: "parada",
        parada: 124, // mapa número viv7/viv8
        mapa_numero: "v7/v8",
        nombre: "Jardines del Real (Viveros) 2",
        coordenadas: { lat: Number('39.479455'), lng: Number('-0.368610') },
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_museo_ciencias_naturales.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/viveros_plano.jpg",
    },
    // Tramo v7/v8→v11: Alquería de Canet y Museo de Ciencias Naturales → Estanque de los patos (Párrafos: viv11-B)
    {
        id: "Av34km-TR-v7yv8-v11",
        tipo: "tramo",
        tramo: 84, // De mapa número viv7/viv8 a mapa número viv11
        mapa_numero: "v7/v8→v11",
        nombre: "Alquería de Canet y Museo de Ciencias Naturales → Estanque de los Patos",
        inicio: { lat: Number('39.479455'), lng: Number('-0.368610') },
         waypoints: [
            { lat: Number('39.478955'), lng: Number('-0.368506') },
            { lat: Number('39.478695'), lng: Number('-0.368994') },
            { lat: Number('39.478746'), lng: Number('-0.369329') },
         ],
        fin: { lat: Number('39.478899'), lng: Number('-0.369452') },
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_museo_ciencias_naturales.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/viveros_plano.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/viveros_patos.jpg",
        video: "",
    },
    // Parada v11: Estanque de los patos (Reto 86) (Párrafos: viv11-C, viv12)
    {
        id: "Av34km-P-v11",
        tipo: "parada",
        parada: 125, // mapa número viv11
        mapa_numero: "v11",
        nombre: "Estanque de los Patos",
        coordenadas: { lat: Number('39.478899'), lng: Number('-0.369452') },
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_patos.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/viveros_plano.jpg",
    },
    // Tramo v11→v12: Estanque de los patos → Portón del Convento de San Julián (Párrafos: viv13)
    {
        id: "Av34km-TR-v11-v12",
        tipo: "tramo",
        tramo: 85, // De mapa número viv11 a mapa número viv12
        mapa_numero: "v11→v12",
        nombre: "Estanque de los Patos → Portón del Convento de San Julián",
        inicio: { lat: Number('39.478899'), lng: Number('-0.369452') },
         waypoints: [
            { lat: Number('39.478727'), lng: Number('-0.369513') },
            { lat: Number('39.478692'), lng: Number('-0.369677') },
            { lat: Number('39.478647'), lng: Number('-0.369797') },
         ],
        fin: { lat: Number('39.478579'), lng: Number('-0.369801') },
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_patos.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/viveros_plano.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/viveros_san_julian.jpg",
        video: "",
    },
    // Parada v12: Portón del Convento de San Julián (Párrafos: viv14, viv15)
    {
        id: "Av34km-P-v12",
        tipo: "parada",
        parada: 126, // mapa número viv12
        mapa_numero: "v12",
        nombre: "Portón del Convento de San Julián",
        coordenadas: { lat: Number('39.478579'), lng: Number('-0.369801') },
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_san_julian.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/viveros_plano.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/viveros_libre_10.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/viveros_paseo_poetas.jpg",
    },
    // Tramo 81→82: Entrada Jardínes del Real (Viveros) → Puente del Real (Párrafos: 650, 94)
    {
        id: "Av34km-TR-81-82",
        tipo: "tramo",
        tramo: 86, // De mapa número 81 a mapa número 82
        mapa_numero: "81→82",
        nombre: "Entrada Jardines del Real (Viveros) → Puente del Real",
        inicio: { lat: Number('39.477480'), lng: Number('-0.368360') },
         waypoints: [
            { lat: Number('39.477386'), lng: Number('-0.368269') },
            { lat: Number('39.477270'), lng: Number('-0.368000') },
            { lat: Number('39.477371'), lng: Number('-0.367701') },
            { lat: Number('39.477254'), lng: Number('-0.367581') },
            { lat: Number('39.477201'), lng: Number('-0.367353') },
         ],
        fin: { lat: Number('39.476941'), lng: Number('-0.367427') },
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_entrada.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/viveros_plano.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/puente_real_up.jpg",
        video: "",
    },
    // Parada 82: Puente del Real (Párrafos: 651, 652, 653)
    {
        id: "Av34km-P-82",
        tipo: "parada",
        parada: 127, // mapa número 82
        mapa_numero: 82,
        nombre: "Puente del Real",
        coordenadas: { lat: Number('39.476941'), lng: Number('-0.367427') },
        imagen: "imagenes/imagenes-aventuras/valencia/puente_real_up.jpg",
    },
    // Tramo 82→83: Puente del Real → Jardín de la Glorieta (Párrafos: 654, 655, 656)
    {
        id: "Av34km-TR-82-83",
        tipo: "tramo",
        tramo: 87, // De mapa número 82 a mapa número 83
        mapa_numero: "82→83",
        nombre: "Puente del Real → Jardín de la Glorieta",
        inicio: { lat: Number('39.476941'), lng: Number('-0.367427') },
         waypoints: [
            { lat: Number('39.477036'), lng: Number('-0.367872') },
            { lat: Number('39.477034'), lng: Number('-0.368007') },
            { lat: Number('39.477009'), lng: Number('-0.368105') },
            { lat: Number('39.476963'), lng: Number('-0.368182') },
            { lat: Number('39.476538'), lng: Number('-0.368628') },
            { lat: Number('39.475929'), lng: Number('-0.369258') },
            { lat: Number('39.475799'), lng: Number('-0.369418') },
            { lat: Number('39.475862'), lng: Number('-0.369719') },
            { lat: Number('39.475644'), lng: Number('-0.369834') },
            { lat: Number('39.475566'), lng: Number('-0.369923') },
            { lat: Number('39.475231'), lng: Number('-0.369855') },
            { lat: Number('39.474811'), lng: Number('-0.369898') },
            { lat: Number('39.474456'), lng: Number('-0.369892') },
            { lat: Number('39.473749'), lng: Number('-0.369894') },
            { lat: Number('39.473698'), lng: Number('-0.369690') },
            { lat: Number('39.473509'), lng: Number('-0.369616') },
         ],
        fin: { lat: Number('39.473359'), lng: Number('-0.369589') },
        imagen: "imagenes/imagenes-aventuras/valencia/puente_real_up.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/puente_del_real_top.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/plaza_tetuan.jpeg",
        imagen4: "imagenes/imagenes-aventuras/valencia/jardin_glorieta_3.jpeg",
        video: "",
    },
    // Parada 83: Jardín de la Glorieta (Párrafos: 657)
    {
        id: "Av34km-P-83",
        dibujos: ["jardin-glorieta-av34km"],
        tipo: "parada",
        parada: 128, // mapa número 83
        mapa_numero: 83,
        nombre: "Jardín de la Glorieta",
        coordenadas: { lat: Number('39.473359'), lng: Number('-0.369589') },
        imagen: "imagenes/imagenes-aventuras/valencia/jardin_glorieta_3.jpeg",
    },
    // Tramo 83→84: Jardin de la Glorieta 1 (Plaza de Tetuán) → Jardín de la Glorieta 2 (Palacio de Justicia) (Párrafos: 658, 95)
    {
        id: "Av34km-TR-83-84",
        tipo: "tramo",
        tramo: 88, // De mapa número 83 a mapa número 84
        mapa_numero: "83→84",
        nombre: "Jardín de la Glorieta → Palacio de Justicia",
        inicio: { lat: Number('39.473359'), lng: Number('-0.369589') },
         waypoints: [
            { lat: Number('39.473158'), lng: Number('-0.369459') },
            { lat: Number('39.472476'), lng: Number('-0.368899') },
            { lat: Number('39.472366'), lng: Number('-0.368775') },
            { lat: Number('39.472226'), lng: Number('-0.368892') },
         ],
        fin: { lat: Number('39.472081'), lng: Number('-0.368912') },
        imagen: "imagenes/imagenes-aventuras/valencia/jardin_glorieta_3.jpeg",
        imagen2: "imagenes/imagenes-aventuras/valencia/palacio_justicia.jpg",
        video: "",
    },
    // Parada 84: Palacio de Justicia (Párrafos: 659)
    {
        id: "Av34km-P-84",
        tipo: "parada",
        parada: 129, // mapa número 84
        mapa_numero: 84,
        nombre: "Palacio de Justicia",
        coordenadas:  { lat: Number('39.472081'), lng: Number('-0.368912') },
        imagen: "imagenes/imagenes-aventuras/valencia/palacio_justicia.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/palacio_justicia_3.jpg",
    },
    // Tramo 84→85: Palacio de Justicia → Fundación Bancaja 1 (Párrafos: 660, 96)
    {
        id: "Av34km-TR-84-85",
        tipo: "tramo",
        tramo: 89, // De mapa número 84 a mapa número 85
        mapa_numero: "84→85",
        nombre: "Palacio de Justicia → Fundación Bancaja 1",
        inicio: { lat: Number('39.472081'), lng: Number('-0.368912') },
        waypoints:
        [
            { lat: Number('39.471863'), lng: Number('-0.368957') },
            { lat: Number('39.471972'), lng: Number('-0.369314') },
            { lat: Number('39.472055'), lng: Number('-0.369551') },
            { lat: Number('39.472202'), lng: Number('-0.370107') },
            { lat: Number('39.472659'), lng: Number('-0.370217') },
            { lat: Number('39.472840'), lng: Number('-0.370091') },
        ],
        fin: { lat: Number('39.473087'), lng: Number('-0.370027') },
        imagen: "imagenes/imagenes-aventuras/valencia/palacio_justicia.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/edificio_bancaja.jpg",
        video: "",
    },
    // Parada 85a: Fundación Bancaja 1 (Reto 87) (Párrafos: 661, 662)
    {
        id: "Av34km-P-85a",
        tipo: "parada",
        parada: 130, // mapa número 85
        mapa_numero: 85,
        nombre: "Fundación Bancaja 1",
        coordenadas:  { lat: Number('39.473087'), lng: Number('-0.370027') },
        imagen: "imagenes/imagenes-aventuras/valencia/edificio_bancaja.jpg",
    },
    // Tramo 85→85: Fundación Bancaja 1 → Fundación Bancaja 2 (Párrafos: 663)
    {
        id: "Av34km-TR-85-85",
        tipo: "tramo",
        tramo: 90, // De mapa número 85 a mapa número 85
        mapa_numero: "85→85",
        nombre: "Fundación Bancaja 1 → Fundación Bancaja 2",
        inicio: { lat: Number('39.473087'), lng: Number('-0.370027') },
        waypoints:
        [
            { lat: Number('39.473759'), lng: Number('-0.369889') },
        ],
        fin: { lat: Number('39.473830'), lng: Number('-0.370067') },
        imagen: "imagenes/imagenes-aventuras/valencia/edificio_bancaja.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/edificio_bancaja_2.jpg",
        video: "",
    },
    // Parada 85b: Fundación Bancaja 2 (Párrafos: 664)
    {
        id: "Av34km-P-85b",
        tipo: "parada",
        parada: 131, // mapa número 85
        mapa_numero: 85,
        nombre: "Fundación Bancaja 2",
        coordenadas:  { lat: Number('39.473830'), lng: Number('-0.370067') },
        imagen: "imagenes/imagenes-aventuras/valencia/edificio_bancaja_2.jpg",
    },
    // Tramo 85→86: Fundación Bancaja 2 → Iglesia Santo Tomás Apostol y San Felipe Neri, Fuente (Párrafos: 665, 97)
    {
        id: "Av34km-TR-85-86",
        tipo: "tramo",
        tramo: 91, // De mapa número 85 a mapa número 86
        mapa_numero: "85→86",
        nombre: "Fundación Bancaja 2 → Iglesia Santo Tomás Apóstol y San Felipe Neri, Fuente",
        inicio: { lat: Number('39.473830'), lng: Number('-0.370067') },
        waypoints:
        [
            { lat: Number('39.473865'), lng: Number('-0.370408') },
            { lat: Number('39.473961'), lng: Number('-0.370880') },
            { lat: Number('39.473946'), lng: Number('-0.371786') },
            { lat: Number('39.473948'), lng: Number('-0.372367') },
        ],
        fin: { lat: Number('39.473836'), lng: Number('-0.372444')},
        imagen: "imagenes/imagenes-aventuras/valencia/edificio_bancaja_2.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/iglesia_san_felipe_neri.jpg",
        video: "",
    },
    // Parada 86a: Iglesia Santo Tomás Apostol y San Felipe Neri, Fuente (Reto 88) (Párrafos: 667, 668)
    {
        id: "Av34km-P-86a",
        tipo: "parada",
        parada: 132, // mapa número 86
        mapa_numero: 86,
        nombre: "Iglesia Santo Tomás Apóstol y San Felipe Neri, Fuente",
        coordenadas:  { lat: Number('39.473836'), lng: Number('-0.372444') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_felipe_neri.jpg",
    },
    // Parada 86b: Iglesia Santo Tomás Apostol y San Felipe Neri (Párrafos: 669)
    {
        id: "Av34km-P-86b",
        tipo: "parada",
        parada: 133, // mapa número 86
        mapa_numero: 86,
        nombre: "Iglesia Santo Tomás Apóstol y San Felipe Neri",
        coordenadas:  { lat: Number('39.473833'), lng: Number('-0.372479') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_felipe_neri.jpg",
    },
    // Tramo 86→87: Iglesia Santo Tomás Apostol y San Felipe Neri → Iglesia San Juan del Hospital (Párrafos: 670)
    {
        id: "Av34km-TR-86-87",
        tipo: "tramo",
        tramo: 92, // De mapa número 86 a mapa número 87
        mapa_numero: "86→87",
        nombre: "Iglesia Santo Tomás Apóstol y San Felipe Neri → Iglesia San Juan del Hospital",
        inicio: { lat: Number('39.473833'), lng: Number('-0.372479') },
        waypoints:
        [
            { lat: Number('39.473998'), lng: Number('-0.372704') }
        ],
        fin: { lat: Number('39.474454'), lng: Number('-0.372731') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_felipe_neri.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/iglesia_san_juan_del_hospital.jpg",
        video: "",
    },
    // Parada 87: Iglesia San Juan del Hospital (Párrafos: 671, 672)
    {
        id: "Av34km-P-87",
        tipo: "parada",
        parada: 134, // mapa número 87
        mapa_numero: 87,
        nombre: "Iglesia San Juan del Hospital",
        coordenadas:  { lat: Number('39.474454'), lng: Number('-0.372731') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_juan_del_hospital.jpg",
    },
    // Tramo 87→88: Iglesia San Juan del Hospital → Palacio Arzobispal (Párrafos: 453, 98)
    {
        id: "Av34km-TR-87-88",
        tipo: "tramo",
        tramo: 93, // De mapa número 87 a mapa número 88
        mapa_numero: "87→88",
        nombre: "Iglesia San Juan del Hospital → Palacio Arzobispal",
        inicio: { lat: Number('39.474454'), lng: Number('-0.372731') },
        waypoints:
        [
            { lat: Number('39.474858'), lng: Number('-0.372811') },
            { lat: Number('39.475766'), lng: Number('-0.372641') },
            { lat: Number('39.475853'), lng: Number('-0.373087') },
            { lat: Number('39.475527'), lng: Number('-0.373459') },
            { lat: Number('39.475513'), lng: Number('-0.373593') },
            { lat: Number('39.475377'), lng: Number('-0.373665') },
        ],
        fin: { lat: Number('39.475577'), lng: Number('-0.374196')},
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_juan_del_hospital.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/plaza_napones_y_sicilia.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/plaza_napones_y_sicilia_2.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/palacio_arzobispal.jpg",
        video: "",
    },
    // Parada 88: Palacio Arzobispal (Párrafos: 673)
    {
        id: "Av34km-P-88",
        tipo: "parada",
        parada: 135, // mapa número 88
        mapa_numero: 88,
        nombre: "Palacio Arzobispal",
        coordenadas:  { lat: Number('39.475577'), lng: Number('-0.374196') },
        imagen: "imagenes/imagenes-aventuras/valencia/palacio_arzobispal.jpg",
    },
    // Tramo 88→89: Palacio Arzobispal → Museo de la Ciudad (Párrafos: 674)
    {
        id: "Av34km-TR-88-89",
        tipo: "tramo",
        tramo: 94, // De mapa número 88 a mapa número 89
        mapa_numero: "88→89",
        nombre: "Palacio Arzobispal → Museo de la Ciudad",
        inicio: { lat: Number('39.475577'), lng: Number('-0.374196') },
        waypoints:
        [
            { lat: Number('39.475674'), lng: Number('-0.374124') },
            { lat: Number('39.475853'), lng: Number('-0.374087') },
        ],
        fin: { lat: Number('39.475889'), lng: Number('-0.374065') },
        imagen: "imagenes/imagenes-aventuras/valencia/palacio_arzobispal.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/museo_ciudad.jpg",
        video: "",
    },
    // Parada 89: Museo de la Ciudad (Párrafos: 674-B)
    {
        id: "Av34km-P-89",
        tipo: "parada",
        parada: 136, // mapa número 89
        mapa_numero: 89,
        nombre: "Museo de la Ciudad",
        coordenadas:  { lat: Number('39.475889'), lng: Number('-0.374065') },
        imagen: "imagenes/imagenes-aventuras/valencia/museo_ciudad.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/museo_ciudad_3.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/museo_ciudad_2.jpg",
    },
    // Parada 90: Cripta de San Vicente Mártir (Párrafos: 675)
    {
        id: "Av34km-P-90",
        tipo: "parada",
        parada: 137, // mapa número 90
        mapa_numero: 90,
        nombre: "Cripta de San Vicente Mártir",
        coordenadas:  { lat: Number('39.475939'), lng: Number('-0.374076') },
        imagen: "imagenes/imagenes-aventuras/valencia/cripta_san_vicente_martir.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/cripta_san_vicente_martir_2.jpg",
    },
    // Tramo 90→91: Cripta de San Vicente Mártir → Amudín (Párrafos: 676)
    {
        id: "Av34km-TR-90-91",
        tipo: "tramo",
        tramo: 95, // De mapa número 90 a mapa número 91
        mapa_numero: "90→91",
        nombre: "Cripta de San Vicente Mártir → Almudín",
        inicio: { lat: Number('39.475939'), lng: Number('-0.374076') },
        waypoints:
        [
            { lat: Number('39.476179'), lng: Number('-0.373995') },
        ],
        fin: { lat: Number('39.476429'), lng: Number('-0.373911') },
        imagen: "imagenes/imagenes-aventuras/valencia/cripta_san_vicente_martir.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/museo_almudin_exterior_2.jpg",
        video: "",
    },
    // Parada 91: Almudín (Párrafos: 678, 677)
    {
        id: "Av34km-P-91",
        tipo: "parada",
        parada: 138, // mapa número 91
        mapa_numero: 91,
        nombre: "Almudín",
        coordenadas:  { lat: Number('39.475939'), lng: Number('-0.374076') },
        imagen: "imagenes/imagenes-aventuras/valencia/museo_almudin_exterior_2.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/museo_almudin_exterior.jpg",
        imagen3: "imagenes/imagenes-aventuras/valencia/museo_almudin_interior.jpg",
        imagen4: "imagenes/imagenes-aventuras/valencia/museo_almudin_interior_2.jpg",
    },
     // Tramo 91→92/93: Almudín → Iglesia de San Lorenzo y Cortes Valencianas (Párrafos: 679, 681)
    {
        id: "Av34km-TR-91-92y93",
        dibujos: ["calle-muro-santa-ana-av34km"],
        tipo: "tramo",
        tramo: 96, // De mapa número 91 a mapa número 92/93
        mapa_numero: "91→92/93",
        nombre: "Almudín → Iglesia de San Lorenzo y Cortes Valencianas",
        inicio: { lat: Number('39.475939'), lng: Number('-0.374076') },
        waypoints:
        [
            { lat: Number('39.476569'), lng: Number('-0.374511') },
            { lat: Number('39.476683'), lng: Number('-0.375139') },
            { lat: Number('39.476778'), lng: Number('-0.375171') },
            { lat: Number('39.477023'), lng: Number('-0.375104') },
            { lat: Number('39.477374'), lng: Number('-0.375003') },
            { lat: Number('39.477642'), lng: Number('-0.374895') },
        ],
        fin: { lat: Number('39.477820'), lng: Number('-0.374870') },
        imagen: "imagenes/imagenes-aventuras/valencia/museo_almudin_exterior_2.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/plaza_de_la_virgen.jpg",
        video: "",
    },
    // Parada 92: Iglesia de San Lorenzo (Reto 89) (Párrafos:682, 462, 684, 683)
    {
        id: "Av34km-P-92",
        tipo: "parada",
        parada: 139, // mapa número 92
        mapa_numero: 92,
        nombre: "Iglesia de San Lorenzo",
        coordenadas: { lat: Number('39.477820'), lng: Number('-0.374870') },
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_lorenzo.jpg",
    },
    // Parada 93: Palacio de los Borgia  (Párrafos: 685, 686)
    {
        id: "Av34km-P-93",
        tipo: "parada",
        parada: 140, // mapa número 93
        mapa_numero: 93,
        nombre: "Palacio de los Borgia",
        coordenadas: { lat: Number('39.477840'), lng: Number('-0.374850') },
        imagen: "imagenes/imagenes-aventuras/valencia/cortes_valencianas.jpg",
    },
    // Tramo 93→1: Palacio de los Borgia → Torres de Serranos (Párrafos: 680)
    {
        id: "Av34km-TR-93-1",
        tipo: "tramo",
        tramo: 97, // De mapa número 93 a mapa número 1
        mapa_numero: "93→1",
        nombre: "Palacio de los Borgia → Torres de Serranos",
        inicio: { lat: Number('39.477840'), lng: Number('-0.374850') },
        waypoints:
        [
            { lat: Number('39.478375'), lng: Number('-0.374782') },
            { lat: Number('39.478890'), lng: Number('-0.374723') },
            { lat: Number('39.478951'), lng: Number('-0.375353') },
            { lat: Number('39.478952'), lng: Number('-0.376015') },
            { lat: Number('39.478877'), lng: Number('-0.376177') },
        ],
        fin: { lat: Number('39.478590'), lng: Number('-0.376330') },
        imagen: "imagenes/imagenes-aventuras/valencia/cortes_valencianas.jpg",
        imagen2: "imagenes/imagenes-aventuras/valencia/00_torres_de_serranos_back.jpg",
        video: "",
    },
    // Parada 1c: FINAL: Torres de Serranos Final (Reto90Puzzle PZ-05) (Párrafos: 475, 503, 507, 526)
    {
        id: "Av34km-P-1c",
        tipo: "parada",
        parada: 141, // mapa número 1
        mapa_numero: 1,
        nombre: "Torres de Serranos Final",
        coordenadas: { lat: Number('39.478590'), lng: Number('-0.376330') },
        imagen: "imagenes/imagenes-aventuras/valencia/00_torres_de_serranos_back.jpg",
        imagenes_idioma: ["murallas-valencia", "arquitectura-defensiva", "arquitectura-civil", "muralla-construccion-partes"],
    },
    ]
  },
};

// Cada referencia con dibujo toma su sitio, el de su dibujo (js/monumentos.js): su número va donde va el dibujo, y si un día
// se mueve el dibujo, el número se mueve con él. Una referencia sin dibujo (`dibujo: null`) lleva su sitio escrito. Un dibujo
// que no está en la tabla deja la suya sin sitio, y npm run verificar-datos lo dice.
const SITIO_DE_CADA_DIBUJO = new Map(MONUMENTOS.map((dibujo) => [dibujo.id, dibujo.coordenadas]));
for (const { coordenadas } of Object.values(DATOS_AVENTURAS)) {
    for (const punto of coordenadas) {
        if (punto.tipo === 'referencia' && punto.dibujo) punto.coordenadas = SITIO_DE_CADA_DIBUJO.get(punto.dibujo);
    }
}
