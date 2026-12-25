/*
 * El idioma de una página que se abre fuera del bus: las cuatro de hijo1, en otra pestaña, y el vídeo de introducción.
 * Lo dice quien la abre, en `?lang=`, y aquí se pone en el documento (`lang`): de él dependen la variante de cada carácter
 * chino o japonés (css/textos.css) y lo que leen los lectores de pantalla. Sin `?lang=`, la página se queda con el suyo.
 * Script clásico del <head>: el idioma está puesto antes de pintar nada. Los frames del bus lo reciben en el apretón de
 * manos (contestarHijoPreparado, js/mensajeria.js; guía §21.4).
 */
(function () {
    const idioma = new URLSearchParams(globalThis.location.search).get('lang');
    if (idioma) document.documentElement.lang = idioma;
})();
