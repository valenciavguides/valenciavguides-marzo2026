/**
 * @fileoverview Lo que frena la copia casual del contenido en la web publicada: sin el menú del clic derecho (tampoco el de
 * dejar el dedo pulsado sobre una imagen) y sin arrastrar imágenes, audios, vídeos ni enlaces. Una protección en el navegador
 * solo frena al curioso; la de verdad es la del servidor (los datos por parada y con permiso).
 *
 * No actúa en local, en las vistas previas (`*.github.io`, `*.vercel.app`, `*.netlify.app`) ni con `vv_debug` (en la dirección
 * o en el dispositivo): ahí hacen falta el menú y las herramientas del navegador.
 */

(function() {
    'use strict';

    const host = (location.hostname || '').toLowerCase();
    const esLocalhost = (host === 'localhost' || host === '127.0.0.1' || host === '');
    const esVistaPrevia = host.endsWith('.github.io') || host.endsWith('.vercel.app') || host.endsWith('.netlify.app');
    const debugPorQuery = /(?:^|[?&])vv_debug=1(?:&|$)/.test(location.search || '');
    const debugPorStorage = globalThis.almacen.local.leer(globalThis.almacen.CLAVES.DEBUG) === '1';
    if (esLocalhost || esVistaPrevia || debugPorQuery || debugPorStorage) return;

    // Sin el menú del clic derecho, en todo el documento.
    document.addEventListener('contextmenu', function(e) {
        e.preventDefault();
        return false;
    }, true);

    // Sin arrastrar imágenes, audios, vídeos ni enlaces.
    document.addEventListener('dragstart', function(e) {
        var tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
        if (tag === 'img' || tag === 'audio' || tag === 'video' || tag === 'source' || tag === 'a') {
            e.preventDefault();
            return false;
        }
    }, true);
})();
