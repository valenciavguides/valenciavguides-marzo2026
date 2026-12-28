// Los puzzles: la imagen de cada uno, por su id, el de su reto (de tipo `puzzle`, en js/retos-aventuras.js). La misma lista
// para todas las aventuras e idiomas. Al enseñarse el reto, el padre le añade su imagen (cargarRetoParaMostrar,
// js/data-loader.js), y hijo4 se la pasa a puzzle.html; la demo gratis copia solo el de la introducción, PZ-intro
// (tools/build-demo.js). Que cada reto de puzzle tenga aquí el suyo, con su imagen, lo comprueba npm run verificar-datos.
export const PUZZLES_AVENTURAS = [
    {
        id:"PZ-intro",
        imagen: "imagenes/imagenes-aplicación/logo-luna.jpg",
    },
    {
        id: "PZ-01",
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_de_la_virgen.jpg",
    },
    {
        id: "PZ-02",
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_de_la_almoina.jpg",
    },
    {
        id: "PZ-03",
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_de_toros_y_estacion_del_norte.jpg",
    },
    {
        id: "PZ-04",
        imagen: "imagenes/imagenes-aventuras/valencia/lonja.jpg",
    },
    {
        id: "PZ-05",
        imagen: "imagenes/imagenes-aventuras/valencia/00_torres_de_serranos_back.jpg",
    },
    {
        id: "PZ-06",
        imagen: "imagenes/imagenes-aventuras/valencia/iglesia_san_nicolas_front.jpg",
    },
    {
        id: "PZ-07",
        imagen: "imagenes/imagenes-aventuras/valencia/plaza_redonda.jpg",
    },
    {
        id: "PZ-08",
        imagen: "imagenes/imagenes-aventuras/valencia/viveros_entrada.jpg",
    },
    {
        id: "PZ-09",
        imagen: "imagenes/imagenes-aventuras/valencia/puente_assut_2.jpg",
    },
    {
        id: "PZ-10",
        imagen: "imagenes/imagenes-aventuras/valencia/estadio_atletismo.jpg",
    },
    {
        id: "PZ-11",
        imagen: "imagenes/imagenes-aventuras/valencia/parque_de_cabecera_el_morro_middle.jpg",
    },
    {
        id: "PZ-12",
        imagen: "imagenes/imagenes-aventuras/valencia/bioparc.jpg",
    },
    {
        id: "PZ-13",
        imagen: "imagenes/imagenes-aventuras/valencia/ruinas_turia.jpg",
    },
    {
        id: "PZ-14",
        imagen: "imagenes/imagenes-aventuras/valencia/biblioteca_hospital.jpg",
    },
    {
        id: "PZ-15",
        imagen: "imagenes/imagenes-aventuras/valencia/torres_de_quart.jpg",
    },
    {
        id: "PZ-16",
        imagen: "imagenes/imagenes-aventuras/valencia/mercado_central.jpg",
    },
    {
        id: "PZ-17",
        imagen: "imagenes/imagenes-aventuras/valencia/torre_santa_catalina.jpg",
    },
    {
        id: "PZ-18",
        imagen: "imagenes/imagenes-aventuras/valencia/casa_rocas.jpg",
    },
    {
        id: "PZ-19",
        imagen: "imagenes/imagenes-aventuras/valencia/torres_de_serranos_front.jpg",
    },
    {
        id: "PZ-20",
        imagen: "imagenes/imagenes-aventuras/valencia/mercado_de_colon_2.jpg",
    },
];
