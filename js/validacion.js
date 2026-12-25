/**
 * @fileoverview Sistema de validación para ValenciaVGuides
 * @version 3.0.0
 *
 * La validación de coordenadas geográficas, validarCoordenadas(): la usa js/funciones-mapa.js (guía §26.3).
 */

/**
 * Comprueba unas coordenadas: dos números, la latitud entre -90 y 90, la longitud entre -180 y 180, y no el origen (0, 0).
 * El resultado es siempre un objeto: quien la llama mira su `valido`.
 * @param {{lat: number, lng: number}} coordenadas
 * @returns {{valido: boolean, error: string|null}}
 */
export function validarCoordenadas(coordenadas) {
    const { lat, lng } = coordenadas ?? {};
    let error = null;
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) error = 'la latitud y la longitud tienen que ser dos números';
    else if (Math.abs(lat) > 90) error = 'la latitud no está entre -90 y 90';
    else if (Math.abs(lng) > 180) error = 'la longitud no está entre -180 y 180';
    else if (lat === 0 && lng === 0) error = 'son el origen (0, 0)';
    return { valido: error === null, error };
}
