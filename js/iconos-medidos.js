/**
 * Los emojis de la ruta en un mapa, dibujados como los dibuja este aparato y medidos: el 📌 del inicio de un tramo, la 🎯
 * de su final o de una parada, y el 📍 del usuario del vídeo de introducción. Los usan los dos mapas que los llevan, el del
 * padre (js/funciones-mapa.js) y el del vídeo (video-intro.html), y ninguno los dibuja de otra manera.
 *
 * Android, iPhone y Windows dibujan cada emoji a su manera, y la punta de una chincheta cae en otro sitio de su cuadro: un
 * emoji escrito como texto y centrado en su punto deja la punta de la 📌 arriba a la derecha del inicio de su tramo. Por
 * eso el emoji se dibuja en un lienzo, con la letra del mapa al tamaño que toca, y el icono es esa imagen, recortada a lo
 * dibujado. Su punto (su ancla): en una chincheta, la punta, lo más bajo del dibujo (la última fila con medio píxel cubierto
 * o más, en el centro de lo cubierto en ella); en la diana, el centro del cuadro de su letra. Lo que se ve es lo que se ha
 * medido, con el dibujo de cualquier aparato y a cualquier tamaño. Si el aparato no dibuja el emoji, el registro lo dice
 * y el icono queda vacío, del cuadro de su letra.
 */
import logger from './logger.js';

// Los iconos ya medidos, por emoji, tamaño de letra, punta, letra y densidad de la pantalla: un mapa los vuelve a pintar
// en cada paso del zoom, y cada tamaño se mide una vez.
const _medidos = new Map();

/**
 * Un emoji medido: su imagen (`src`, un PNG; vacío si el aparato no lo dibuja), el tamaño de su caja (`tamano`, [ancho,
 * alto] en px de CSS) y el punto de la caja que cae en el sitio del icono (`ancla`, [x, y] desde su esquina de arriba a la
 * izquierda).
 * @param {{emoji: string, px: number, punta: boolean, fuente: string, quien: string}} opciones - `px`, el tamaño de su
 *   letra en px de CSS (ya por u); `punta`, si su punto es la punta (una chincheta) o el centro (una diana); `fuente`, la
 *   letra del mapa en el que va; `quien`, el prefijo con el que lo dice el registro si el aparato no lo dibuja.
 * @returns {{src: string, tamano: number[], ancla: number[]}}
 */
export function medirEmoji({ emoji, px, punta, fuente, quien }) {
    const dpr = globalThis.devicePixelRatio || 1;
    const clave = `${emoji}:${px}:${punta}:${fuente}@${dpr}`;
    if (_medidos.has(clave)) return _medidos.get(clave);
    const lado = px * 2, n = Math.ceil(lado * dpr), lienzo = document.createElement('canvas');
    lienzo.width = lienzo.height = n;
    const g = lienzo.getContext('2d', { willReadFrequently: true });
    g.scale(dpr, dpr);
    g.font = `${px}px ${fuente}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(emoji, lado / 2, lado / 2);
    const { data } = g.getImageData(0, 0, n, n);
    let x0 = n, y0 = n, x1 = -1, y1 = -1, fila = -1;
    for (let y = 0; y < n; y++) {
        for (let x = 0; x < n; x++) {
            const a = data[(y * n + x) * 4 + 3];
            if (a > 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
            if (a >= 128) fila = y;
        }
    }
    let medido;
    if (fila < 0) {
        logger.error(`${quien} Este aparato no dibuja el ${emoji}: su icono queda vacío`);
        medido = { src: '', tamano: [px, px], ancla: [px / 2, punta ? px : px / 2] };
    } else {
        let suma = 0, peso = 0;
        for (let x = 0; x < n; x++) { const a = data[(fila * n + x) * 4 + 3]; if (a >= 128) { suma += (x + 0.5) * a; peso += a; } }
        const ancho = x1 - x0 + 1, alto = y1 - y0 + 1, centro = lado * dpr / 2, recorte = document.createElement('canvas');
        recorte.width = ancho;
        recorte.height = alto;
        recorte.getContext('2d').drawImage(lienzo, x0, y0, ancho, alto, 0, 0, ancho, alto);
        medido = {
            src: recorte.toDataURL('image/png'),
            tamano: [ancho / dpr, alto / dpr],
            ancla: punta ? [(suma / peso - x0) / dpr, (fila + 1 - y0) / dpr] : [(centro - x0) / dpr, (centro - y0) / dpr],
        };
    }
    _medidos.set(clave, medido);
    return medido;
}

/**
 * Pinta un emoji medido (medirEmoji) en el elemento de su marcador: su imagen (`img.emoji-medido`, la primera de sus
 * piezas), del tamaño de su caja y con su sombra (un `filter: drop-shadow(…)` con las medidas en u). Lo demás que lleve
 * el marcador (la píldora del número del mapa del padre) se queda: al volver a pintarlo en otro tamaño solo cambia la
 * imagen. Devuelve el desplazamiento del marcador, anclado arriba a la izquierda, que pone su ancla en el sitio del icono.
 * @param {HTMLElement} el - El elemento del marcador.
 * @param {{emoji: string, px: number, punta: boolean, fuente: string, quien: string, sombra: string}} opciones
 * @returns {number[]} [x, y], el desplazamiento del marcador.
 */
export function pintarEmojiMedido(el, opciones) {
    const i = medirEmoji(opciones);
    el.style.width = `${i.tamano[0]}px`;
    el.style.height = `${i.tamano[1]}px`;
    let img = el.querySelector(':scope > img.emoji-medido');
    if (!i.src) {
        img?.remove();
    } else {
        if (!img) {
            img = document.createElement('img');
            img.className = 'emoji-medido';
            img.alt = '';
            img.draggable = false;
            el.prepend(img);
        }
        if (img.src !== i.src) img.src = i.src;
        img.style.cssText = `display:block;width:${i.tamano[0]}px;height:${i.tamano[1]}px;filter:drop-shadow(${opciones.sombra})`;
    }
    return [-i.ancla[0], -i.ancla[1]];
}
