/**
 * 246 — Las seis pantallas de distancia del GPS salen de un solo constructor
 *
 * POR QUE EXISTE
 *
 * Las seis pantallas de esta familia del padre —el cartel del bloqueo de los 5 km, las cuatro de la distancia al elemento
 * (perdido, lejos, desviado y fuera de rango) y la de precisión— tienen la misma forma: la imagen con su texto alternativo,
 * la fila de la distancia (solo las cuatro de la distancia: lo medido y su máximo), el botón de reintentar (todas menos la
 * de los 5 km, que una lectura nueva no levanta) y la ✗, que la cierra y le da su descanso. La monta un solo constructor,
 * `_montarPantallaDistancia` (codigo-padre.html), con lo propio de cada una como dato en una tabla,
 * `_PANTALLAS_DISTANCIA`; y se sacan y se quitan igual, con `_mostrarPantallaDistancia` y `_quitarPantallaDistancia`, que
 * el `show…` y el `hide…` de cada una llaman con su id. Con una copia por pantalla, un cambio en una no llegaría a las otras.
 *
 *   PD-1  En codigo-padre.html la forma de las pantallas está escrita una vez —su clase sale una sola vez y no queda ningún
 *         constructor de una pantalla—, la tabla tiene las seis (las mismas que la de sus descansos, `_SNOOZE_DURACION_MS`),
 *         el constructor se llama desde un solo sitio, y cada pantalla se saca y se quita con las comunes, una vez cada una.
 *         Control: son seis.
 *   PD-2  Las seis, abiertas por su camino en AVENTURA: cada una se ve, con su forma de siempre, elemento por elemento (la
 *         imagen, la fila con lo medido y su máximo, el botón de reintentar y la ✗, con sus ids, clases, textos y
 *         atributos); y su ✗ la cierra y le da su descanso.
 *
 * ROJO ANTES QUE VERDE: con un constructor y un show… y un hide… enteros por pantalla cae PD-1 (la clase, seis veces). PD-2
 * pasa con los dos: vigila que lo que se ve no cambie.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const RAIZ = path.join(__dirname, '..', '..');
const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const MADRID = { lat: 40.41678, lng: -3.70379 };
const IMG = 'imagenes/imagenes-aplicación/';

// La forma de siempre de cada pantalla, elemento por elemento, como la devuelve `forma()` (sin estilos en línea).
const imagen = (src, alt, id = null) => ({ etiqueta: 'img', atributos: { ...(id ? { id } : {}), class: 'gps-overlay-img', src: IMG + src, alt }, dentro: '' });
const fila = (base, medido, maximo) => ({
  etiqueta: 'div', atributos: { class: 'gps-distancia-row', id: `${base}-distancia-row` }, dentro: [
    { etiqueta: 'span', atributos: { class: 'gps-distancia-actual' }, dentro: String(medido) },
    { etiqueta: 'span', atributos: { class: 'gps-distancia-unidad' }, dentro: 'm' },
    { etiqueta: 'span', atributos: { class: 'gps-distancia-separador' }, dentro: '/' },
    { etiqueta: 'span', atributos: { class: 'gps-distancia-max' }, dentro: String(maximo) },
    { etiqueta: 'span', atributos: { class: 'gps-distancia-unidad' }, dentro: 'm' },
  ],
});
const reintento = (base) => ({
  etiqueta: 'div', atributos: { class: 'gps-banda-inferior' }, dentro: [{
    etiqueta: 'button',
    atributos: { id: `${base}-action`, class: 'gps-overlay-retry-btn', type: 'button', 'aria-label': 'Reintentar ubicación', title: 'Reintentar ubicación' },
    dentro: [{ etiqueta: 'span', atributos: {}, dentro: '🛰️🔄' }],
  }],
});
const equis = (etiqueta) => ({
  etiqueta: 'button', atributos: { class: 'btn-cerrar-overlay', type: 'button', 'aria-label': etiqueta, title: 'Cerrar' },
  dentro: [{ etiqueta: 'span', atributos: { class: 'icono-x-cerrar' }, dentro: '✗' }],
});
const pantalla = (id, hijos) => ({
  etiqueta: 'div', atributos: { id, class: 'gps-overlay-distancia', role: 'status', 'aria-live': 'polite' },
  dentro: [{ etiqueta: 'div', atributos: { class: 'gps-inner ventana-flotante' }, dentro: hijos }],
});

const SEIS = [
  { id: 'foto-perdido-overlay', abrir: () => globalThis.showFotoPerdidoOverlay(3000),
    forma: pantalla('foto-perdido-overlay', [imagen('foto-rango-perdido.jpg', 'Estás muy lejos de tu objetivo'), fila('foto-perdido', 3000, 2000), reintento('foto-perdido'), equis('Cerrar overlay')]) },
  { id: 'foto-lejos-overlay', abrir: () => globalThis.showFotoLejosOverlay(500),
    forma: pantalla('foto-lejos-overlay', [imagen('foto-rango-lejos.png', 'Estás lejos de tu objetivo'), fila('foto-lejos', 500, 150), reintento('foto-lejos'), equis('Cerrar overlay')]) },
  { id: 'foto-desviado-overlay', abrir: () => globalThis.showFotoDesviadoOverlay(100),
    forma: pantalla('foto-desviado-overlay', [imagen('foto-rango-desviado.png', 'Te has desviado de la ruta'), fila('foto-desviado', 100, 50), reintento('foto-desviado'), equis('Cerrar overlay')]) },
  { id: 'foto-fuera-rango-overlay', abrir: () => globalThis.showFotoFueraRangoOverlay(30, 15),
    forma: pantalla('foto-fuera-rango-overlay', [imagen('foto-rango-fuera.png', 'Estás fuera de rango'), fila('foto-fuera-rango', 30, 15), reintento('foto-fuera-rango'), equis('Cerrar overlay')]) },
  { id: 'gps-precision-overlay', abrir: () => globalThis.showGpsPrecisionOverlay(),
    forma: pantalla('gps-precision-overlay', [imagen('imagen-no-gps.png', 'Señal GPS poco fiable'), reintento('gps-precision'), equis('Cerrar overlay')]) },
  // El cartel de los 5 km, con el bloqueo puesto: lo saca la comprobación de cada lectura (spec 161), y manda sobre las
  // otras cinco mientras dura. Va el último por eso.
  { id: 'gps-out-of-range-overlay', abrir: (q) => { globalThis.__VV_5KM_BLOCKED = true; globalThis._vv_check5km(q.lat, q.lng, 20); },
    forma: pantalla('gps-out-of-range-overlay', [imagen('fotogpserror.jpg', 'Fuera de la zona de la aventura, a más de 5 km', 'gps-error-img'), equis('Cerrar overlay GPS')]) },
];

/** La forma de un elemento: etiqueta, atributos (sin `style`; de las clases, sin `show`) y lo de dentro (hijos o texto). */
const formaDe = (page, id) => page.evaluate((i) => {
  const forma = (el) => ({
    etiqueta: el.tagName.toLowerCase(),
    atributos: Object.fromEntries([...el.attributes].filter((a) => a.name !== 'style')
      .map((a) => [a.name, a.name === 'class' ? a.value.split(/\s+/).filter((c) => c && c !== 'show').join(' ') : a.value])),
    dentro: el.children.length ? [...el.children].map(forma) : el.textContent,
  });
  const el = document.getElementById(i);
  return el ? forma(el) : null;
}, id);

/** ¿Se ve? Con su clase `show` y sin nada que la oculte. */
const seVe = (page, id) => page.evaluate((i) => {
  const el = document.getElementById(i);
  return !!el && el.classList.contains('show') && getComputedStyle(el).display !== 'none';
}, id);

test.describe('PD — Las seis pantallas de distancia del GPS salen de un solo constructor', () => {
  test('PD-1. La forma de las pantallas está escrita una vez, y el constructor monta las seis', () => {
    const padre = fs.readFileSync(path.join(RAIZ, 'codigo-padre.html'), 'utf8');
    expect(padre.split("'gps-overlay-distancia'").length - 1, 'la clase de las pantallas, una vez').toBe(1);
    expect(/function _ensure(Foto\w+|Gps|GpsPrecision)Overlay\(/.test(padre), 'sin un constructor por pantalla').toBe(false);
    const descansos = /const _SNOOZE_DURACION_MS = \{([^}]*)\}/.exec(padre);
    expect(descansos, 'la tabla de los descansos').not.toBeNull();
    const ids = [...descansos[1].matchAll(/'([a-z-]+-overlay)'/g)].map((m) => m[1]).sort();
    expect(ids.length, 'control: las pantallas son seis').toBe(6);
    const tabla = /const _PANTALLAS_DISTANCIA = \{([\s\S]*?)\n {8}\};/.exec(padre);
    expect(tabla, 'la tabla de las pantallas').not.toBeNull();
    expect([...tabla[1].matchAll(/^\s*'([a-z-]+-overlay)': \{/gm)].map((m) => m[1]).sort(), 'la tabla, con las seis').toEqual(ids);
    expect(padre.split('_montarPantallaDistancia(').length - 1, 'el constructor: su definición y una sola llamada').toBe(2);
    const sacadas = [...padre.matchAll(/_mostrarPantallaDistancia\('([a-z-]+-overlay)'/g)].map((m) => m[1]).sort();
    expect(sacadas, 'cada pantalla se saca con la común, una vez').toEqual(ids);
    const quitadas = [...padre.matchAll(/_quitarPantallaDistancia\('([a-z-]+-overlay)'\)/g)].map((m) => m[1]).sort();
    expect(quitadas, 'y se quita con la común, una vez').toEqual(ids);
  });

  test('PD-2. Las seis, abiertas por su camino: su forma de siempre, y su ✗ la cierra con su descanso', async ({ page, context }) => {
    test.setTimeout(120_000);
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: 39.47876, longitude: -0.37626 });
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
    await page.waitForFunction(() => ['showFotoLejosOverlay', 'showGpsPrecisionOverlay', '_vv_check5km'].every((n) => typeof globalThis[n] === 'function'), null, { timeout: 15_000 });
    // En AVENTURA, que es donde salen (_puedeSalirPantallaDistanciaGPS), con la selección apartada (spec 164).
    await page.evaluate(() => {
      globalThis.estadoPadre.modo = globalThis.estadoPadre.modo || {};
      globalThis.estadoPadre.modo.actual = globalThis.MODOS.AVENTURA;
      document.getElementById('seleccion').style.display = 'none';
    });
    const descansoDe = (id) => page.evaluate((i) => (globalThis.__VV_GPS_OVERLAY_SNOOZE?.[i] || 0) > Date.now(), id);
    for (const p of SEIS) {
      await page.evaluate(p.abrir, MADRID);
      await expect.poll(() => seVe(page, p.id), { timeout: 5_000, message: `${p.id}: se ve` }).toBe(true);
      expect(await formaDe(page, p.id), `${p.id}: su forma de siempre`).toEqual(p.forma);
      await page.locator(`#${p.id} .btn-cerrar-overlay`).click();
      await expect.poll(() => seVe(page, p.id), { timeout: 5_000, message: `${p.id}: la ✗ la cierra` }).toBe(false);
      expect(await descansoDe(p.id), `${p.id}: la ✗ le da su descanso`).toBe(true);
    }
  });
});
