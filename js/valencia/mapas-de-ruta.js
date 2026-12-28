// mapas-de-ruta.js — la imagen de la ruta de cada aventura, la que enseña la selección al elegirla (P7), antes de pagar:
// la línea de la ruta y un 🏛️ en cada monumento sobre la ortofoto del IGN, sin número ni nombre (no adelanta las
// paradas). La hace tools/build-mapas-de-ruta.js con los datos de js/coordenadas-aventuras.js.
// Los originales, en imagenes/mapas-vintage/valencia/. La selección y video-intro.html (el de la Aventura 1) piden su copia
// pública, con el mismo nombre en publico/valencia/imagenes/mapas-de-ruta/; la hace tools/build-demo.js (guía, §22.0 n.º 13 y
// n.º 29).

export const MAPAS_DE_RUTA = {
    Aventura1: 'imagenes/mapas-vintage/valencia/aventura1.jpg',
    Aventura2: 'imagenes/mapas-vintage/valencia/aventura2.jpg',
    Aventura3: 'imagenes/mapas-vintage/valencia/aventura3.jpg',
    Aventura4: 'imagenes/mapas-vintage/valencia/aventura4.jpg',
    Aventura5: 'imagenes/mapas-vintage/valencia/aventura5.jpg',
    AventuraFallas: 'imagenes/mapas-vintage/valencia/aventurafallas.jpg',
    Aventura34km: 'imagenes/mapas-vintage/valencia/aventura34km.jpg',
};
