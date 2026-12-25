/**
 * sin-zoom-de-pagina.js — la página entera no se acerca nunca: solo el mapa y las imágenes con su propio zoom.
 *
 * Un pellizco o un Ctrl+rueda sobre los botones, el logo o las barras acercaban la página entera, con los botones de los
 * hijos (decisión del usuario: «solo el mapa se acerca; botones, logo y barras nunca»); y en la selección, el asistente,
 * el mapa completo, el puzzle y el vídeo, igual («es una PWA y debería funcionar igual en todos los dispositivos»). Este
 * módulo deja sin su acción por defecto, en el documento que lo carga, los gestos que acercan la página. El mapa se
 * sigue acercando con los suyos: MapLibre, en el padre y en el mapa completo, los lee en su mapa y hace su
 * propio zoom; y las imágenes que se acercan, igual: las fotos de la ventana de la imagen del padre y la ruta de la
 * selección (js/zoom-de-imagen.js).
 *
 * Lo cargan los once documentos: el padre, sus hijos 1 a 6, la selección, el mapa completo, el puzzle y el vídeo de
 * introducción. Todos se ven dentro del padre, el documento de arriba, que además lleva `maximum-scale=1` en su
 * viewport: el navegador que lo atiende no deja acercar la página con ningún gesto. Y las cuatro páginas del menú de
 * hijo1, que se abren aparte, en su pestaña: documentos de arriba también, con `maximum-scale=1` en el suyo. Y la
 * página «sin internet» (sin-conexion.html), que el service worker sirve en lugar de la página que no llega: cuando
 * es la de arriba, ocupa la pantalla entera, con `maximum-scale=1` en su viewport.
 *
 *   - Táctil: un movimiento con dos dedos o más no hace su acción por defecto, que es el zoom de la página.
 *   - Safari (iPhone): sus gestos propios (gesturestart, gesturechange), sin acción por defecto.
 *   - Ctrl+rueda (y el pellizco del panel táctil del ordenador, que llega como Ctrl+rueda): sin acción por defecto.
 *   - El pellizco y el doble toque: `touch-action: pan-x pan-y` en la raíz del documento, que solo deja desplazar. Lo
 *     necesita el pellizco con un dedo en cada documento (uno en la columna de hijo1 y otro en la de hijo2): ninguno de
 *     los dos ve dos dedos, y con `manipulation`, que deja pellizcar, la página se acercaba.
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
document.documentElement.style.touchAction = 'pan-x pan-y';
