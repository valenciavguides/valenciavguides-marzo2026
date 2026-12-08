/**
 * 272 — Ningún texto lleva una fuente ni un tamaño fuera de la hoja común (css/textos.css)
 *
 * POR QUE EXISTE
 *
 * Los textos de la PWA tenían 16 fuentes declaradas y 117 tamaños distintos, cada documento con los suyos, y siete
 * documentos ponían su letra raíz dos veces (en CSS y con un escalar() de JS que la pisaba). La hoja común,
 * css/textos.css, es la única definición: las fuentes (Lexend en los títulos, Atkinson Hyperlegible en el texto, las Noto
 * para las demás escrituras) y cinco tamaños (--vv-texto-pequeno, -cuerpo, -destacado, -titulo, -titular). Este spec lee
 * los documentos, por su cuenta: cada `font-size`, `font-family`, `.fontSize` y `.fontFamily` que encuentra tiene que ser
 * uno de los cinco tamaños, la letra raíz de su documento, o una excepción de la lista de abajo, con su motivo.
 *
 *   TX-1  Cada declaración de tamaño es uno de los cinco (en un pellizco, multiplicado por --escala-texto), la letra raíz,
 *         o una excepción; ninguna fuente fuera de las excepciones. Imprime lo que no cumple y las líneas con «font» que no
 *         sabe leer (residuo: tiene que ser cero). Cada excepción se usa al menos una vez (si no, sobra).
 *   TX-2  La enlazan todos los documentos menos los dos que no tienen texto de la PWA (debug-brujula, de desarrollo, y
 *         sin-conexion, una imagen y un botón), y antes que su propio estilo.
 *   TX-3  Ningún documento escribe su letra raíz desde JS, salvo el puzzle (la mide con la pantalla del padre, que su CSS no
 *         ve); y cada uno la pone una sola vez.
 *   TX-4  La precarga del service worker lleva la hoja y sus fuentes latinas, cirílica y de símbolos (las de chino y
 *         japonés se descargan si la página las usa), y cada fuente de la hoja existe.
 *   TX-5  Cada color de texto es una de las cuatro variables de la hoja (--vv-color-texto, -titulos, -secundario,
 *         -sobre-oscuro) o un color con significado de la lista de abajo (los rojos de error y de aviso, los verdes de
 *         acierto y de estado, el naranja de la marca, los enlaces de las páginas de hijo1, los números del mapa); y las
 *         excepciones de siempre (los números que cambian, lo de desarrollo, la ✗, la maqueta, la consola, los trazos del
 *         mapa). Imprime lo que no cumple, y cada excepción de color se usa.
 *
 * Las excepciones (guía §21.4): los números que cambian sin parar, lo de desarrollo, la ✗, lo que no es texto (iconos,
 * emojis, viñetas), los textos que miden lo que su caja (el rótulo de hijo3, los botones de P7, el número del círculo de la
 * galería, los números del mapa completo), el número de mapa de los textos (1,2 veces su texto), la maqueta animada de
 * video-intro y el aviso de navegador antiguo (lo ven navegadores que no entienden clamp()).
 *
 * ROJO ANTES QUE VERDE: con los documentos de antes de la hoja común caen los cinco (Verdana en casi todos, sin enlace a
 * la hoja, siete escalar(), sin la hoja en la precarga y 59 colores distintos); y con una excepción que ya no casa, TX-1 la nombra.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '..', '..');
const leer = (rel) => fs.readFileSync(path.join(RAIZ, rel), 'utf8');

/** Los documentos: los .html de la raíz, las hojas de css/ (menos la común) y los módulos de js/ (sin js/vendor/). */
function documentos() {
  const de = (dir, ext) => fs.readdirSync(path.join(RAIZ, dir)).filter((f) => f.endsWith(ext)).map((f) => (dir ? `${dir}/${f}` : f));
  return [...de('', '.html'), ...de('css', '.css').filter((f) => f !== 'css/textos.css'), ...de('js', '.js')];
}

const CINCO = '(?:pequeno|cuerpo|destacado|titulo|titular)';
const UNO_DE_LOS_CINCO = new RegExp(`^(?:var\\(--vv-texto-${CINCO}\\)|calc\\(var\\(--vv-texto-${CINCO}\\) \\* var\\(--escala-texto, 1\\)\\))$`);
const UNO_DE_LOS_CINCO_JS = new RegExp(`^["']var\\(--vv-texto-${CINCO}\\)["']$`);
/** La letra raíz de un documento: en una regla de `html`, una vez. */
const RAIZ_CSS = /^\s*html\s*\{\s*font-size:\s*clamp\(1[46]px, (?:2\.5|5)vmin, 18px\);\s*\}\s*$/;

/**
 * Las excepciones: en `fichero`, la línea que contiene `linea` (o todas las de un `bloque`, de la que contiene `desde` a la
 * siguiente que contiene `hasta`; o el fichero entero con `todo`), para las propiedades de `que`.
 */
const EXCEPCIONES = [
  // Los números que cambian sin parar (decisión del usuario: «déjalos como están»)
  { fichero: 'codigo-padre.html', linea: 'font-size: clamp(2rem, 8vmin, 3.5rem);', motivo: 'la cuenta atrás de los avisos (.vv-overlay-countdown)' },
  { fichero: 'codigo-padre.html', linea: 'font-size: 1.35rem;', motivo: 'la distancia del GPS (.gps-distancia-row)' },
  { fichero: 'codigo-padre.html', linea: '.gps-distancia-row .gps-distancia-unidad { font-size: 0.9rem;', motivo: 'la unidad de la distancia del GPS' },
  { fichero: 'codigo-padre.html', linea: 'font-size: clamp(1.1rem, 3.4vmin, 1.32rem);', motivo: 'el porcentaje de la carga' },
  { fichero: 'codigo-padre.html', linea: "font-family: 'Courier New', monospace;", motivo: 'el reloj de la aventura' },
  { fichero: 'codigo-padre.html', linea: 'font-size: clamp(1.5rem, 4vw, 3rem);', motivo: 'el reloj de la aventura' },
  { fichero: 'En-busca-del-tesoro.html', linea: 'font-size: clamp(1.1rem, 3.4vmin, 1.32rem);', motivo: 'el porcentaje de la carga' },
  { fichero: 'En-busca-del-tesoro.html', linea: '.audio-intro-tiempo { font-size:', motivo: 'el tiempo del audio de P11' },
  { fichero: 'index.html', linea: 'font-size: clamp(1.1rem, 3.4vmin, 1.32rem);', motivo: 'el porcentaje de la carga' },
  { fichero: 'audio-hijo3.html', linea: 'font-size: calc((50vh - 7px) / 4);', motivo: 'el tiempo del audio, sobre su barra' },
  { fichero: 'puzzle.html', linea: 'font-size: 1.2rem;', motivo: 'el reloj del puzzle' },
  // Lo de desarrollo (decisión del usuario: «me da igual, no lo ve el usuario»)
  { fichero: 'codigo-padre.html', bloque: { desde: 'function mostrarPanelLogs()', hasta: 'document.body.appendChild(panel)' }, motivo: 'el panel de registros' },
  { fichero: 'codigo-padre.html', linea: '#map-debug {', motivo: 'la caja de depuración del mapa' },
  { fichero: 'En-busca-del-tesoro.html', linea: 'id="_dev-badge"', motivo: 'el distintivo MODO DEV' },
  { fichero: 'js/utils.js', bloque: { desde: 'export function pedirCodigoDev(', hasta: '</form>' }, motivo: 'el diálogo del código de desarrollo' },
  { fichero: 'debug-brujula.html', todo: true, motivo: 'la página de diagnóstico de la brújula' },
  { fichero: 'boton-casa-hijo5.html', todo: true, que: ['font-size'], motivo: 'hijo5, que solo sale en desarrollo: sus botones miden 2,5 rem de alto' },
  // La ✗ (decisión del usuario: «no la toques»)
  { fichero: 'css/boton-cerrar.css', linea: 'font-size: calc(var(--vv-equis) * 0.4615);', motivo: 'la ✗, a la medida de su círculo' },
  // Lo que no es texto: iconos, emojis y viñetas, a la medida de su botón o de su sitio
  { fichero: 'codigo-padre.html', linea: "<link rel=\"icon\" href=\"data:image/svg+xml", motivo: 'el icono de la pestaña' },
  { fichero: 'codigo-padre.html', linea: '<span style="font-size:20px;line-height:1">', motivo: 'el emoji del botón de los avisos con imagen y de reintentar el GPS' },
  { fichero: 'codigo-padre.html', linea: 'font-size: 1.25rem !important;', motivo: 'los botones de emoji de reintentar (GPS y avisos con imagen)' },
  { fichero: 'codigo-padre.html', linea: 'font-size: calc(var(--vv-equis) * 0.5);', motivo: 'las flechas de la galería' },
  { fichero: 'codigo-padre.html', linea: '.galeria-numero-emoji { font-size:', motivo: 'el 📌/🎯 del círculo de la galería' },
  { fichero: 'codigo-padre.html', linea: '<div style="font-size:3rem;opacity:0.3;">', motivo: 'el 🖼️ y el 🎬 de las ventanas sin imagen ni vídeo' },
  { fichero: 'codigo-padre.html', linea: 'const _BTN_STYLE_BRUJULA_MODO_MAIN', motivo: 'el botón de la brújula (una imagen)' },
  { fichero: 'codigo-padre.html', linea: 'font-size:clamp(2rem,8vmin,4rem);margin:auto 0 0.5rem;">🎉', motivo: 'el 🎉 del fin de aventura' },
  { fichero: 'codigo-padre.html', linea: 'class="fin-estrella"', motivo: 'las estrellas del fin de aventura' },
  { fichero: 'codigo-padre.html', linea: '<span style="font-size:1.5rem;line-height:1;flex-shrink:0;" aria-hidden="true">⚠️', motivo: 'el ⚠️ del aviso de progreso' },
  { fichero: 'En-busca-del-tesoro.html', linea: 'font-size:3rem;', motivo: 'los emojis grandes de P12, P14 y el aviso de audio' },
  { fichero: 'En-busca-del-tesoro.html', linea: '.tick, .x {', motivo: 'la ✓ y la ✗ de los retos' },
  { fichero: 'En-busca-del-tesoro.html', linea: '.visual-feedback { font-size:', motivo: 'la ✗ del código' },
  { fichero: 'En-busca-del-tesoro.html', linea: 'id="feedback-codigo"', motivo: 'la ✓ y la ✗ del código' },
  { fichero: 'En-busca-del-tesoro.html', linea: 'title="Active el GPS en los ajustes', motivo: 'los emojis del GPS de P14' },
  { fichero: 'En-busca-del-tesoro.html', linea: 'font-size:2.5rem;margin-bottom:0.5rem;">🔒', motivo: 'el 🔒 del error de acceso' },
  { fichero: 'extrainfo-hijo1.html', linea: 'font-size: 2.5rem;', motivo: 'el botón de hijo1 (emoji)' },
  { fichero: 'extrainfo-hijo1.html', linea: 'font-size: 1.8rem;', motivo: 'los botones de hijo1 (emojis)' },
  { fichero: 'coordenadas-hijo2.html', linea: 'font-size: var(--icon-size);', motivo: 'los iconos de los botones de hijo2' },
  { fichero: 'audio-hijo3.html', linea: 'font-size: var(--icon-size);', motivo: 'el icono del botón de los retos' },
  { fichero: 'retos-hijo4.html', linea: '.btn-mundo-verde .flecha-v { font-size:', motivo: 'la flecha del botón verde' },
  { fichero: 'retos-hijo4.html', linea: 'font-size: clamp(22px, 6vmin, 30px);', motivo: 'la 🎯 y el ⏭ de los botones redondos' },
  { fichero: 'chat-hijo6.html', linea: 'font-size: 0.8em;', motivo: 'la flecha de los temas, a la medida de su texto' },
  { fichero: 'chat-hijo6.html', linea: 'font-size: 0.75em;', motivo: 'la flecha de las preguntas, a la medida de su texto' },
  { fichero: 'chat-hijo6.html', linea: 'font-size: 0.85em;', motivo: 'la flecha de los enlaces, a la medida de su texto' },
  { fichero: 'puzzle.html', linea: 'font-size: 0.9rem;', motivo: 'los botones de emoji del puzzle' },
  { fichero: 'mapa-completo.html', linea: 'font-size: 3rem;', motivo: 'el emoji de la ficha sin imagen' },
  { fichero: 'sin-conexion.html', linea: 'font-size: 20px; line-height: 1;', motivo: 'el botón de emoji de reintentar' },
  { fichero: 'consejos-valencia.html', linea: 'font-size: 1.2em;', motivo: 'la viñeta' },
  { fichero: 'gastronomia.html', linea: 'font-size: 1.2em;', motivo: 'la viñeta' },
  { fichero: 'css/botones-mundo.css', linea: 'font-size: clamp(18px, 5vmin, 26px);', motivo: 'las flechas de los botones del mundo' },
  { fichero: 'css/botones-mundo.css', linea: 'font-size: clamp(22px, 6.5vmin, 34px);', motivo: 'el ↺ del botón rojo' },
  { fichero: 'css/valoracion.css', linea: 'font-size: clamp(1.6rem, 6vmin, 2.2rem);', motivo: 'las estrellas de la valoración' },
  { fichero: 'js/funciones-mapa.js', linea: 'font-size:${size}px', motivo: 'los emojis de la ruta en el mapa' },
  { fichero: 'js/funciones-mapa.js', linea: 'font-size:${emojiSize}px', motivo: 'el emoji del destino en el mapa' },
  // Los textos que miden lo que su caja
  { fichero: 'audio-hijo3.html', linea: 'font-size: calc((50vh - 10px) * 0.55);', motivo: 'el rótulo de la parada llena su fila (y corre en marquesina)' },
  { fichero: 'En-busca-del-tesoro.html', linea: 'font-size: var(--btn-font-size, clamp(0.75rem, 3vmin, 1.8rem));', motivo: 'los botones de P7: todas las aventuras caben en la pantalla' },
  { fichero: 'En-busca-del-tesoro.html', linea: 'font-size: 0.86em;', motivo: 'la línea de datos de los botones de P7' },
  { fichero: 'En-busca-del-tesoro.html', linea: '.aventuras-lista .btn .aventura-stat-emoji { font-size:', motivo: 'los emojis de los botones de P7' },
  { fichero: 'En-busca-del-tesoro.html', linea: 'font-size: 0.78em;', motivo: 'la línea de datos de los botones de P7, en el móvil' },
  { fichero: 'En-busca-del-tesoro.html', linea: 'getComputedStyle(document.documentElement).fontSize', motivo: 'los botones de P7 (lee la letra raíz, no la pone)' },
  { fichero: 'En-busca-del-tesoro.html', linea: 'const fontSize = Math.max(11,', motivo: 'los botones de P7' },
  { fichero: 'En-busca-del-tesoro.html', linea: "contenedor.style.setProperty('--btn-font-size'", motivo: 'los botones de P7' },
  { fichero: 'codigo-padre.html', bloque: { desde: '.galeria-numero-texto {', hasta: '.galeria-numero-texto.largo' }, motivo: 'el número dentro del círculo de la galería' },
  { fichero: 'mapa-completo.html', linea: 'font-size: clamp(0.7rem, 2.5vmin, 1rem);', motivo: 'los números de los monumentos sobre el mapa' },
  { fichero: 'mapa-completo.html', linea: 'font-size: clamp(0.91rem, 3.25vmin, 1.3rem);', motivo: 'el número del monumento de salida, más grande que los demás' },
  // El número de mapa de los textos (decisión del usuario: 1,2 veces su texto)
  { fichero: 'css/numero-mapa.css', linea: 'font-size: 1.2em;', motivo: 'el número de mapa de los textos' },
    // La maqueta animada de la app en el vídeo de introducción (el texto de Jaime sí va con los cinco y con el color del texto)
  { fichero: 'video-intro.html', todo: true, motivo: 'la maqueta animada de la app' },
  // El aviso de navegador no compatible: lo ven los navegadores que no entienden clamp(), con el que se escriben los cinco
  { fichero: 'codigo-padre.html', bloque: { desde: 'id="vv-compat-warning"', hasta: 'iPhone: Ajustes' }, motivo: 'el aviso de navegador no compatible' },
  // Lecturas, no declaraciones
  { fichero: 'js/utils.js', linea: 'getComputedStyle(texto).fontSize', motivo: 'el zoom del texto lee su tamaño' },
  { fichero: 'puzzle.html', linea: 'document.documentElement.style.fontSize = f + "px";', motivo: 'la letra raíz del puzzle (TX-3)' },
  // Solo para el color (TX-5)
  { fichero: 'codigo-padre.html', bloque: { desde: '.vv-overlay-countdown {', hasta: '}' }, que: ['color'], motivo: 'la cuenta atrás de los avisos' },
  { fichero: 'codigo-padre.html', linea: '.gps-distancia-row .gps-distancia-', que: ['color'], motivo: 'la distancia del GPS' },
  { fichero: 'codigo-padre.html', bloque: { desde: '#loading-progress-percent {', hasta: '}' }, que: ['color'], motivo: 'el porcentaje de la carga' },
  { fichero: 'codigo-padre.html', bloque: { desde: '.ventana-temporizador-padre #tiempo-display-padre {', hasta: '}' }, que: ['color'], motivo: 'el reloj de la aventura' },
  { fichero: 'codigo-padre.html', linea: "'color: #ffff00; font-weight: bold'", que: ['color'], motivo: 'la consola (las fases del arranque)' },
  { fichero: 'codigo-padre.html', linea: "'color: #00ff00; font-weight: bold'", que: ['color'], motivo: 'la consola (las fases del arranque)' },
  { fichero: 'codigo-padre.html', linea: 'b.style.color = Number(b.dataset.n)', que: ['color'], motivo: 'las estrellas del fin de aventura' },
  { fichero: 'codigo-padre.html', linea: "opciones: { color: '#3eff3f'", que: ['color'], motivo: 'el trazo de la navegación en el mapa' },
  { fichero: 'En-busca-del-tesoro.html', bloque: { desde: '.carga-progreso-porcentaje {', hasta: '}' }, que: ['color'], motivo: 'el porcentaje de la carga' },
  { fichero: 'index.html', bloque: { desde: '.carga-progreso-porcentaje {', hasta: '}' }, que: ['color'], motivo: 'el porcentaje de la carga' },
  { fichero: 'audio-hijo3.html', bloque: { desde: '.time-overlay {', hasta: '}' }, que: ['color'], motivo: 'el tiempo del audio' },
  { fichero: 'css/valoracion.css', bloque: { desde: '.pulso-valoracion-estrella {', hasta: '}' }, que: ['color'], motivo: 'las estrellas de la valoración' },
  { fichero: 'css/boton-cerrar.css', linea: 'color: #0F0616', que: ['color'], motivo: 'la ✗' },
  { fichero: 'puzzle.html', linea: 'colors[Math.floor(Math.random() * colors.length)]', que: ['color'], motivo: 'los fuegos artificiales del puzzle' },
  { fichero: 'js/utils.js', linea: 'colores[Math.floor(Math.random() * colores.length)]', que: ['color'], motivo: 'los fuegos artificiales' },
  { fichero: 'js/funciones-mapa.js', todo: true, que: ['color'], motivo: 'los trazos y los círculos del mapa (no son texto)' },
  { fichero: 'js/logger.js', todo: true, que: ['color'], motivo: 'los estilos de la consola' },
];

/** Las líneas de cada documento que entran en alguna excepción, con sus excepciones. */
function lineasExceptuadas(fichero, lineas) {
  const usadas = new Map();
  for (const ex of EXCEPCIONES.filter((e) => e.fichero === fichero)) {
    lineas.forEach((l, i) => {
      if (ex.todo || (ex.linea && l.includes(ex.linea))) usadas.set(i, [...(usadas.get(i) || []), ex]);
    });
    if (ex.bloque) {
      const desde = lineas.findIndex((l) => l.includes(ex.bloque.desde));
      const hasta = desde < 0 ? -1 : lineas.findIndex((l, i) => i > desde && l.includes(ex.bloque.hasta));
      if (hasta > 0) for (let i = desde; i <= hasta; i++) usadas.set(i, [...(usadas.get(i) || []), ex]);
    }
  }
  return usadas;
}

const esComentario = (l) => /^\s*(\/\/|\/\*|\*(?!\s*\{)|<!--)/.test(l);
const TOCA = /font-size|font-family|fontSize|fontFamily/;

/** Los colores con significado, que no son una de las cuatro variables de la hoja (TX-5). */
const COLORES_CON_SIGNIFICADO = {
  '#e74c3c': 'aviso', '#c0392b': 'error', '#dc3545': 'error', '#d32f2f': 'error', '#9b1c1c': 'error', red: 'error', '#ff6666': 'la distancia que falta (GPS)',
  '#28a745': 'acierto', '#1e7e34': 'acierto', '#66ff66': 'la distancia que vale (GPS)',
  '#f5a623': 'el naranja de la marca', '#ff8c00': 'el naranja de la marca',
  '#66bb6a': 'enlace (páginas de hijo1)', '#4caf50': 'enlace (páginas de hijo1)', '#8bc34a': 'enlace (páginas de hijo1)', '#a5d6a7': 'enlace (páginas de hijo1)',
  '#8b6914': 'los números del mapa completo', '#b35200': 'el número de la galería',
};
const UNA_DE_LAS_CUATRO = /^var\(--vv-color-(?:texto|titulos|secundario|sobre-oscuro)\)$/;

test.describe('TX — Ningún texto fuera de la hoja común', () => {
  test('TX-1. Cada tamaño es uno de los cinco, la letra raíz o una excepción; ninguna fuente fuera de las excepciones', () => {
    const malas = [];
    const residuo = [];
    const usadas = new Set();
    let leidas = 0;
    for (const f of documentos()) {
      const lineas = leer(f).split(/\r?\n/);
      const exceptuadas = lineasExceptuadas(f, lineas);
      lineas.forEach((l, i) => {
        if (!TOCA.test(l) || esComentario(l)) return;
        const donde = `${f}:${i + 1}`;
        const exs = (exceptuadas.get(i) || []).filter((e) => !e.que || e.que.some((q) => q.startsWith('font')));
        const declaraciones = [
          ...[...l.matchAll(/(font-size|font-family)\s*:\s*([^;"'`}]+?)\s*(?:!important)?\s*(?=[;"'`}]|$)/g)].map((m) => ({ que: m[1], valor: m[2].trim(), css: true })),
          ...[...l.matchAll(/\.(fontSize|fontFamily)\s*=(?!=)\s*([^;]+)/g)].map((m) => ({ que: m[1] === 'fontSize' ? 'font-size' : 'font-family', valor: m[2].trim(), css: false })),
          ...[...l.matchAll(/(font-size|font-family)=['"]/g)].map((m) => ({ que: m[1], valor: '(atributo)', css: true })),
        ];
        if (!declaraciones.length) {
          if (exs.length) exs.forEach((e) => usadas.add(e)); else residuo.push(`${donde}: ${l.trim().slice(0, 140)}`);
          return;
        }
        for (const d of declaraciones) {
          leidas++;
          const ex = exs.find((e) => !e.que || e.que.includes(d.que)); if (ex) { usadas.add(ex); continue; }
          if (d.que === 'font-size' && (UNO_DE_LOS_CINCO.test(d.valor) || UNO_DE_LOS_CINCO_JS.test(d.valor) || RAIZ_CSS.test(l))) continue;
          if (d.que === 'font-size' && f === 'coordenadas-hijo2.html' && d.valor === 'clamp(16px, 2.5vmin, 18px)' && /^\s*html\s*\{\s*$/.test(lineas[i - 1])) continue;
          malas.push(`${donde}: ${d.que}: ${d.valor}`);
        }
      });
    }
    expect(leidas, 'control: el spec lee declaraciones').toBeGreaterThan(150);
    expect(residuo, 'líneas con «font» que el spec no sabe leer (residuo)').toEqual([]);
    expect(malas, 'fuentes o tamaños fuera de la hoja común y de las excepciones').toEqual([]);
        expect(EXCEPCIONES.filter((e) => (!e.que || e.que.some((q) => q.startsWith('font'))) && !usadas.has(e)).map((e) => `${e.fichero}: ${e.motivo}`), 'excepciones que ya no casan con nada').toEqual([]);
  });

  test('TX-2. La enlazan todos los documentos (menos debug-brujula y sin-conexion), antes que su propio estilo', () => {
    const sin = [];
    for (const f of documentos().filter((d) => d.endsWith('.html') && !['debug-brujula.html', 'sin-conexion.html'].includes(d))) {
      const html = leer(f);
      const enlace = html.search(/<link rel="stylesheet" href="css\/textos\.css"/);
      const estilo = html.search(/<style[\s>]|<link rel="stylesheet"/);
      if (enlace < 0 || enlace !== estilo) sin.push(`${f}: ${enlace < 0 ? 'no la enlaza' : 'la enlaza detrás de otro estilo'}`);
    }
    expect(sin, 'documentos sin la hoja común, o con ella detrás de otro estilo').toEqual([]);
  });

  test('TX-3. Ningún documento escribe su letra raíz desde JS (salvo el puzzle), y la pone una sola vez', () => {
    const conJs = [];
    const dosVeces = [];
    for (const f of documentos().filter((d) => d.endsWith('.html'))) {
      const html = leer(f);
      if (/documentElement\.style\.fontSize\s*=/.test(html) && f !== 'puzzle.html') conJs.push(f);
      // En una línea (`html { font-size: … }`) o en la primera de una regla de `html` de varias líneas (hijo2).
      const enCss = html.split(/\r?\n/).filter((l, i, ls) => RAIZ_CSS.test(l) || (/^\s*font-size:\s*clamp\(/.test(l) && /^\s*html\s*\{\s*$/.test(ls[i - 1] || ''))).length;
      const enJs = /documentElement\.style\.fontSize\s*=/.test(html) ? 1 : 0;
      if (enCss + enJs > 1) dosVeces.push(`${f}: ${enCss} en CSS y ${enJs} en JS`);
    }
    expect(conJs, 'documentos que escriben su letra raíz desde JS').toEqual([]);
    expect(dosVeces, 'documentos con la letra raíz puesta dos veces').toEqual([]);
  });

  test('TX-4. La precarga lleva la hoja y sus fuentes latinas, cirílica y de símbolos; cada fuente de la hoja existe', () => {
    const sw = leer('sw.js');
    const hoja = leer('css/textos.css');
    const fuentes = [...hoja.matchAll(/url\('(fuentes\/[^']+\.woff2)'\)/g)].map((m) => `css/${m[1]}`);
    expect(fuentes.length, 'control: la hoja declara sus fuentes').toBe(7);
    expect(fuentes.filter((f) => !fs.existsSync(path.join(RAIZ, f))), 'fuentes de la hoja que no existen').toEqual([]);
    const precargar = ['css/textos.css', ...fuentes.filter((f) => !/noto-sans-(jp|sc)\.woff2$/.test(f))];
    expect(precargar.filter((f) => !sw.includes(`'/${f}'`)), 'lo que falta en la precarga del service worker').toEqual([]);
    expect(fuentes.filter((f) => /noto-sans-(jp|sc)\.woff2$/.test(f) && sw.includes(`'/${f}'`)), 'las de chino y japonés no se precargan').toEqual([]);
  });

  test('TX-5. Cada color de texto es una de las cuatro variables o un color con significado', () => {
    const malos = [];
    const usadas = new Set();
    let leidos = 0;
    for (const f of documentos()) {
      const lineas = leer(f).split(/\r?\n/);
      const exceptuadas = lineasExceptuadas(f, lineas);
      lineas.forEach((l, i) => {
        if (esComentario(l)) return;
        const valores = [...l.matchAll(/(?<![-\w])color\s*:\s*([^;"'`}]*)/g), ...l.matchAll(/\.style\.color\s*=(?!=)\s*([^;]+)/g)]
          .map((m) => m[1].trim().replace(/\s*!important$/, ''));
        for (const v of valores) {
          leidos++;
          const ex = (exceptuadas.get(i) || []).find((e) => !e.que || e.que.includes('color'));
          if (ex) { usadas.add(ex); continue; }
          if (UNA_DE_LAS_CUATRO.test(v) || COLORES_CON_SIGNIFICADO[v.toLowerCase()]) continue;
          malos.push(`${f}:${i + 1}: ${v || l.trim().slice(0, 100)}`);
        }
      });
    }
    expect(leidos, 'control: el spec lee colores').toBeGreaterThan(150);
    expect(malos, 'colores de texto que no son de la hoja ni tienen significado').toEqual([]);
    expect(EXCEPCIONES.filter((e) => e.que?.includes('color') && !usadas.has(e)).map((e) => `${e.fichero}: ${e.motivo}`), 'excepciones de color que ya no casan con nada').toEqual([]);
  });
});
