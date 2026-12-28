/*
 * Los créditos de los vídeos de las dos páginas del menú de hijo1 que enlazan vídeos de YouTube (gastronomia.html y
 * videos-valencia-historica.html): la línea de debajo del título (`.creditos-de-los-videos`, con su regla en
 * css/pagina-de-contenido.css), en el idioma de la app. Ese idioma es el `lang` del documento, que pone
 * js/idioma-por-direccion.js con el `?lang=` con que hijo1 abre la página, y el texto de cada idioma,
 * `CREDITOS_DE_LOS_VIDEOS` (js/traducciones-ui.js). El español va escrito en la página: se queda si el idioma no tiene
 * la suya, y el registro lo dice.
 */
import logger from './logger.js';
import { CREDITOS_DE_LOS_VIDEOS } from './traducciones-ui.js';

const idioma = document.documentElement.lang;
const texto = CREDITOS_DE_LOS_VIDEOS[idioma];
if (texto) {
    for (const linea of document.querySelectorAll('.creditos-de-los-videos')) linea.textContent = texto;
} else {
    logger.warn(`[créditos] Sin la traducción de los créditos para «${idioma}»: se quedan en español`);
}
