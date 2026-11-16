/**
 * Un Leaflet de mentira para los specs que necesitan que el vídeo de introducción (video-intro.html) corra sus escenas:
 * video-intro carga Leaflet de unpkg, y stubCDNResources (helpers/boot.js) lo sirve vacío, así que sin `L` su run() se para
 * en el primer `L.map(…)`. Aquí `L` es una función encadenable: cualquier propiedad y cualquier llamada devuelven otra igual
 * (L.map(…).fitBounds(…), L.tileLayer(…).addTo(…), L.marker(…)…), y no es una promesa (`then` no existe). No pinta nada.
 * Se sirve en lugar del script de unpkg: `page.route('**\/unpkg.com/leaflet@*\/dist/leaflet.js', …)` después de
 * stubCDNResources.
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
