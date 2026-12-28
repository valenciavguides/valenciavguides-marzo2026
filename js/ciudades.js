/**
 * ciudades.js — las ciudades de la app, en el orden en que salen en la portada (portada.html, js/portada.js).
 *
 * Cada una: su id (el nombre de su carpeta en cada sección: js/valencia/, imagenes/imagenes-aventuras/valencia/…), su
 * nombre (el de la pestaña: «<nombre> be Guides»), su imagen de la portada (su logo alargado), si ya se puede elegir y, la
 * que se puede, su logo redondo (el de la pestaña) y sus
 * cuatro páginas (las del menú de hijo1), que abren los banners de información, museos, historia y gastronomía.
 */
export const CIUDADES = [
    {
        id: 'valencia',
        nombre: 'València',
        imagen: 'imagenes/imagenes-aplicación/logo_alargado_3.png',
        logoRedondo: 'imagenes/imagenes-aplicación/logo-redondo.png',
        activa: true,
        paginas: {
            informacion: 'consejos-valencia.html',
            museos: 'paginas-oficiales-valencia.html',
            historia: 'videos-valencia-historica.html',
            gastronomia: 'gastronomia.html',
        },
    },
    { id: 'sevilla', nombre: 'Sevilla', imagen: 'imagenes/imagenes-aplicación/ciudades/sevilla.png', activa: false },
    { id: 'madrid', nombre: 'Madrid', imagen: 'imagenes/imagenes-aplicación/ciudades/madrid.png', activa: false },
    { id: 'barcelona', nombre: 'Barcelona', imagen: 'imagenes/imagenes-aplicación/ciudades/barcelona.png', activa: false },
    { id: 'santiago', nombre: 'Santiago de Compostela', imagen: 'imagenes/imagenes-aplicación/ciudades/santiago.png', activa: false },
];
