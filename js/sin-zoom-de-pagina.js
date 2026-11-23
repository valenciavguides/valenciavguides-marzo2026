/**
 * sin-zoom-de-pagina.js — en la pantalla principal solo se acerca el mapa, nunca la página entera.
 *
 * Un pellizco o un Ctrl+rueda sobre los botones, el logo o las barras acercaban la página entera, con los botones de los
 * hijos (decisión del usuario: «solo el mapa se acerca; botones, logo y barras nunca»). Este módulo deja sin su acción
 * por defecto, en el documento que lo carga, los gestos que acercan la página. El mapa se sigue acercando con los suyos:
 * MapLibre los lee en su lienzo y hace su propio zoom, y el mapa antiguo de la ventana de la imagen, igual
 * (js/mapa-vintage-zoom.js).
 *
 * Lo carga cada documento de la pantalla principal: el padre y sus hijos 1 a 5. La selección, el asistente (hijo6), el
 * mapa completo, el puzzle y el vídeo de introducción no: son páginas aparte, y en ellas la página se puede acercar.
 *
 *   - Táctil: un movimiento con dos dedos o más no hace su acción por defecto, que es el zoom de la página.
 *   - Safari (iPhone): sus gestos propios (gesturestart, gesturechange), sin acción por defecto.
 *   - Ctrl+rueda (y el pellizco del panel táctil del ordenador, que llega como Ctrl+rueda): sin acción por defecto.
 *   - El doble toque, que también acerca: `touch-action: manipulation` en la raíz del documento.
 *
 * No exporta nada: importarlo basta.
 */
const sinAccionPorDefecto = (evento) => evento.preventDefault();

document.addEventListener('touchmove', (evento) => {
    if (evento.touches.length > 1) evento.preventDefault();
}, { passive: false });
document.addEventListener('gesturestart', sinAccionPorDefecto);
document.addEventListener('gesturechange', sinAccionPorDefecto);
document.addEventListener('wheel', (evento) => {
    if (evento.ctrlKey) evento.preventDefault();
}, { passive: false });
document.documentElement.style.touchAction = 'manipulation';
