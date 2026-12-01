/**
 * Un Leaflet de mentira, para los specs que hacen correr las escenas del vídeo de introducción (video-intro.html) sin
 * pedir teselas a la red. `L` es una función encadenable: cualquier propiedad y cualquier llamada devuelven otra igual
 * (L.map(…).fitBounds(…), L.tileLayer(…).addTo(…), L.marker(…)…), y no es una promesa (`then` no existe). No pinta nada.
 * Se pone con `page.addInitScript({ path })`: con `L` ya puesto, cargarScriptConReintentos (js/utils.js) lo devuelve
 * sin pedir js/vendor/leaflet.js.
 */
(function () {
  'use strict';
  const encadenable = () => new Proxy(function () {}, {
    get: (_objetivo, propiedad) => (propiedad === 'then' ? undefined : encadenable()),
    apply: () => encadenable(),
    construct: () => encadenable(),
  });
  globalThis.L = encadenable();
})();
