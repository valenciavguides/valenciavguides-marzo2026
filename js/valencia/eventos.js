/**
 * eventos.js — los eventos de València que enseña el banner «Eventos» de la portada (js/portada.js).
 *
 * CÓMO SE AÑADE UNO: se copia el bloque de ejemplo de abajo, sin las dos barras del principio de cada línea, y se
 * cambia lo que va entre comillas. `npm run verificar-datos` comprueba cada uno y dice cuál está mal y por qué.
 *   desde, hasta   el primer y el último día, así: '2027-03-15' (año-mes-día). Pasado el último día, deja de salir solo.
 *   titulo         su nombre; en español siempre (es), y en los idiomas que se quiera (en, fr, it…). Donde no está, en
 *                  español.
 *   texto          (si se quiere) una o dos frases, igual que el título.
 *   enlace         (si se quiere) su página, que empiece por https://.
 *
 *   {
 *       desde: '2027-03-15',
 *       hasta: '2027-03-19',
 *       titulo: { es: 'Nombre del evento', en: 'Event name' },
 *       texto: { es: 'Una o dos frases.' },
 *       enlace: 'https://www.ejemplo.es',
 *   },
 */
export const EVENTOS = [
];
