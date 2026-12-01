/**
 * lupa.js — la lupa momentánea de los botones de los hijos (decisión del usuario): con dos dedos, o con Ctrl+rueda, sobre
 * los botones de un hijo, el padre agranda esa pieza mientras dura el gesto, para VER los iconos, y la devuelve al acabar.
 *
 * Quién la usa:
 *   extrainfo-hijo1.html   la columna de la izquierda
 *   coordenadas-hijo2.html la columna de la derecha
 *   audio-hijo3.html       la fila de abajo: el botón de retos, la barra y el nombre (que sigue corriendo)
 *   codigo-padre.html      el botón de audio, que vive en el padre: con él, la fila de abajo se agranda como una sola pieza
 *
 * La lupa sigue al gesto:
 *  - Dos dedos: la escala es lo que se han abierto desde que se pusieron (de 1 a ESCALA_MAX) y el desplazamiento, lo que se
 *    ha movido su punto medio; las dos cosas, en coordenadas de pantalla (screenX/screenY), que no cambian al agrandarse el
 *    iframe que las recibe. Se agranda desde el punto medio de cuando se pusieron. Al levantar uno, se acaba.
 *  - Ctrl+rueda (y el pellizco de un panel táctil, que el navegador manda así): agranda o achica por pasos, hasta ESCALA_MAX,
 *    alrededor del puntero; se acaba PLAZO_RUEDA_MS después del último movimiento.
 * La lupa solo sigue el gesto: que el navegador no acerque la página con él lo hace js/sin-zoom-de-pagina.js, que cargan
 * todos los documentos que la usan.
 *
 * El gesto, `{ activa: true, escala, x, y, dx, dy }` mientras dura —(x, y), el punto desde el que se agranda, en las
 * coordenadas del documento sin agrandar; (dx, dy), el desplazamiento, en px de pantalla— y `{ activa: false }` al acabar.
 * Un hijo se lo cuenta al padre con `UI.LUPA` (uno por fotograma como mucho), porque no ve más allá de su iframe; el padre
 * mueve la pieza (`_aplicarLupa`, codigo-padre.html).
 */
import { enviarMensaje } from './mensajeria.js';
import { TIPOS_MENSAJE } from './constants.js';

export const ESCALA_MAX = 3;
const PLAZO_RUEDA_MS = 1500;
const acotar = (s) => Math.min(ESCALA_MAX, Math.max(1, s));

/**
 * Sigue el gesto de la lupa sobre `zona` y cuenta cada cambio a `alCambiar`.
 * @param {EventTarget} zona - el documento de un hijo, o el elemento del padre que lleva su botón de audio
 * @param {(gesto: {activa: boolean, escala?: number, x?: number, y?: number, dx?: number, dy?: number}) => void} alCambiar
 * @param {{enPantalla?: boolean}} [opciones] - `enPantalla`: los clientX/clientY de la zona son de la pantalla (el padre, que
 *   agranda un elemento suyo: su ventana no se agranda); sin ella, son del documento sin agrandar (un hijo: el navegador
 *   deshace el agrandado de su iframe)
 */
export function seguirGestoDeLupa(zona, alCambiar, { enPantalla = false } = {}) {
    let dedos = null; // { distancia, sx, sy, x, y } al ponerse los dos dedos
    let rueda = null; // { escala, x, y, dx, dy } mientras dura la rueda
    let finRueda = null;

    const distancia = (a, b) => Math.hypot(a.screenX - b.screenX, a.screenY - b.screenY);
    zona.addEventListener('touchstart', (e) => {
        if (e.touches.length !== 2 || dedos) return;
        const [a, b] = e.touches;
        dedos = { distancia: distancia(a, b) || 1, sx: (a.screenX + b.screenX) / 2, sy: (a.screenY + b.screenY) / 2, x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 };
        alCambiar({ activa: true, escala: 1, x: dedos.x, y: dedos.y, dx: 0, dy: 0 });
    }, { passive: true });
    zona.addEventListener('touchmove', (e) => {
        if (!dedos || e.touches.length < 2) return;
        const [a, b] = e.touches;
        alCambiar({
            activa: true,
            escala: acotar(distancia(a, b) / dedos.distancia),
            x: dedos.x,
            y: dedos.y,
            dx: (a.screenX + b.screenX) / 2 - dedos.sx,
            dy: (a.screenY + b.screenY) / 2 - dedos.sy,
        });
    }, { passive: true });
    const soltar = (e) => {
        if (!dedos || e.touches.length >= 2) return;
        dedos = null;
        alCambiar({ activa: false });
    };
    zona.addEventListener('touchend', soltar, { passive: true });
    zona.addEventListener('touchcancel', soltar, { passive: true });

    zona.addEventListener('wheel', (e) => {
        if (!e.ctrlKey) return;
        if (!rueda) rueda = { escala: 1, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
        // Alrededor del puntero: el punto que tiene debajo se queda donde está. Con la lupa de ahora, un punto p del documento
        // sin agrandar está en pantalla en (x + dx) + escala·(p − x); con la nueva escala, se agranda desde ese punto.
        let px = e.clientX;
        let py = e.clientY;
        let cx = rueda.x + rueda.dx + rueda.escala * (px - rueda.x);
        let cy = rueda.y + rueda.dy + rueda.escala * (py - rueda.y);
        if (enPantalla) {
            cx = e.clientX;
            cy = e.clientY;
            px = rueda.x + (cx - rueda.x - rueda.dx) / rueda.escala;
            py = rueda.y + (cy - rueda.y - rueda.dy) / rueda.escala;
        }
        rueda = { escala: acotar(rueda.escala * Math.exp(-e.deltaY * 0.002)), x: px, y: py, dx: cx - px, dy: cy - py };
        alCambiar({ activa: true, ...rueda });
        clearTimeout(finRueda);
        finRueda = setTimeout(() => {
            rueda = null;
            alCambiar({ activa: false });
        }, PLAZO_RUEDA_MS);
    }, { passive: true });
}

/**
 * La lupa de un hijo: sigue el gesto sobre su documento y se lo cuenta al padre (`UI.LUPA`), uno por fotograma como mucho;
 * el de acabar, siempre. Se llama una vez, con el bus del frame ya inicializado.
 */
export function instalarLupaDelHijo() {
    let pendiente = null;
    let enCola = false;
    const mandar = (g) => {
        if (!g.activa) {
            void enviarMensaje({ tipo: TIPOS_MENSAJE.UI.LUPA, destino: 'padre', datos: { activa: false } });
            return;
        }
        void enviarMensaje({ tipo: TIPOS_MENSAJE.UI.LUPA, destino: 'padre', datos: { activa: true, escala: g.escala, x: g.x, y: g.y, dx: g.dx, dy: g.dy } });
    };
    seguirGestoDeLupa(document, (gesto) => {
        if (!gesto.activa) {
            pendiente = null;
            mandar(gesto);
            return;
        }
        pendiente = gesto;
        if (enCola) return;
        enCola = true;
        requestAnimationFrame(() => {
            enCola = false;
            if (pendiente) mandar(pendiente);
            pendiente = null;
        });
    });
}
