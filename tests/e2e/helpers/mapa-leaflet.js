/**
 * Los mapas de Leaflet de la app (el mapa completo y el del vídeo de introducción) y lo que lleva dibujado su fondo, el
 * callejero que pinta MapLibre (capaDelCallejero, js/estilos-mapa.js). Sus líneas no van en Leaflet: van dentro de ese
 * fondo, debajo de sus nombres de calle (lineaDebajoDeLosNombres), y se leen ahí. Lo usan el 54, el 181, el 257 y el 277.
 *
 * Ninguna de las dos páginas publica su mapa: se lee en el prototipo de Leaflet al cambiar el tamaño de la ventana (Leaflet
 * llama entonces a su invalidateSize(), que empieza por L.Map.prototype.getSize) y queda en `globalThis.__leaflet`.
 */
'use strict';

/** Deja en `globalThis.__leaflet` el mapa de Leaflet del marco, en cuanto está montado. */
async function capturarMapaLeaflet(marco) {
  await marco.waitForFunction(() => globalThis.L?.Map && document.querySelector('#map.leaflet-container'), null, { timeout: 30_000 });
  await marco.evaluate(() => {
    if (globalThis.__leaflet) return;
    const getSize = globalThis.L.Map.prototype.getSize;
    globalThis.L.Map.prototype.getSize = function (...argumentos) { globalThis.__leaflet ??= this; return getSize.apply(this, argumentos); };
    globalThis.dispatchEvent(new Event('resize'));
  });
  await marco.waitForFunction(() => globalThis.__leaflet, null, { timeout: 10_000 });
}

/**
 * Las líneas que lleva el fondo de MapLibre del mapa del marco (capturarMapaLeaflet antes): las capas de
 * lineaDebajoDeLosNombres (`vv-linea-<n>` y su borde, `vv-linea-<n>-borde`), en el orden de las capas, cada una con su
 * posición, si va debajo de la primera capa de nombres, su pintura y cuántos puntos lleva su línea. Y las líneas que lleva
 * Leaflet (sus trazos SVG), que tienen que ser ninguna. Sin el fondo o sin su estilo todavía, null.
 */
function lineasDelFondo(marco) {
  return marco.evaluate(async () => {
    const mapa = globalThis.__leaflet;
    const fondo = Object.values(mapa?._layers || {}).map((capa) => capa.getMaplibreMap?.()).find(Boolean);
    if (!fondo) return null;
    let orden;
    try { orden = fondo.getLayersOrder(); } catch { return null; }
    const primeraDeNombres = orden.findIndex((id) => fondo.getLayer(id)?.type === 'symbol');
    const lineas = [];
    for (const [posicion, id] of orden.entries()) {
      if (!/^vv-linea-\d+(-borde)?$/.test(id)) continue;
      const datos = await fondo.getSource(fondo.getLayer(id).source).getData();
      lineas.push({
        id, posicion, debajoDeLosNombres: primeraDeNombres >= 0 && posicion < primeraDeNombres,
        color: fondo.getPaintProperty(id, 'line-color'), grosor: fondo.getPaintProperty(id, 'line-width'),
        opacidad: fondo.getPaintProperty(id, 'line-opacity') ?? null, rayas: fondo.getPaintProperty(id, 'line-dasharray') ?? null,
        puntos: datos.geometry.coordinates.length,
      });
    }
    return { primeraDeNombres, lineas, enLeaflet: document.querySelectorAll('#map .leaflet-overlay-pane path').length };
  });
}

module.exports = { capturarMapaLeaflet, lineasDelFondo };
