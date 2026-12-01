/**
 * 267 — Las ventanas flotantes, con una sola medida y un solo marco: los de la ventana de la imagen
 *
 * POR QUE EXISTE
 *
 * Cada ventana flotante iba por su cuenta: unas al 85 %, otras al 80 % o al 90 %, dos más anchas que la pantalla (tiempo
 * agotado y fin de aventura, 109 %), y con marcos verdes, naranjas, azules o sin marco. El usuario: todas como la ventana
 * de la imagen de hijo2, con sus medidas; los estilos, unificados; sin px fijos; y el naranja, que es el que predomina y el
 * que deja ver el verde y el rojo de los retos. Lo pone una sola hoja, `css/ventana-flotante.css`.
 *
 *   VF-1  Un móvil (390×844): la imagen, el vídeo, el listado de paradas, una pantalla de distancia del GPS, el aviso de lo
 *         que no llega, tiempo agotado, fin de aventura y los retos miden y están donde la ventana de la imagen; y todas,
 *         menos los retos (VF-3), con el mismo marco naranja.
 *   VF-2  Lo mismo en un ordenador (1366×768).
 *   VF-3  Los retos: un solo marco, el de la ventana (hijo4), naranja; verde al acertar y rojo al fallar.
 *   VF-4  La ventana del asistente (hijo6), con las medidas y el marco de la de la imagen.
 *   VF-5  La ficha de un monumento (mapa-completo), con las medidas de una ventana dentro de su página y el marco naranja.
 *   VF-6  Los carteles, los avisos del dispositivo y el diálogo de vuelta rápida, con el mismo naranja en su borde.
 *   VF-7  El reloj, con su semáforo en el borde: verde, amarillo y rojo según lo que llega en `estado`.
 *
 * ROJO ANTES QUE VERDE: con cada ventana por su cuenta caen VF-1 a VF-6; VF-7 pasa antes y después.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const NARANJA = 'rgb(242, 133, 0)';
const IMAGEN = 'imagenes/imagenes-aplicación/imagen-no-internet.png';

/** La caja y el marco de un elemento (en el documento de `f`). */
const caja = (f, selector) => f.evaluate((s) => {
  const el = document.querySelector(s);
  if (!el || !el.getClientRects().length) return null;
  const r = el.getBoundingClientRect();
  const c = getComputedStyle(el);
  return { x: r.left, y: r.top, ancho: r.width, alto: r.height, color: c.borderTopColor, grosor: parseFloat(c.borderTopWidth) };
}, selector);

function comoLaImagen(m, ref, nombre, { marco = true } = {}) {
  expect(m, `${nombre}: está a la vista`).not.toBeNull();
  for (const k of ['x', 'y', 'ancho', 'alto']) {
    expect(Math.abs(m[k] - ref[k]), `${nombre}: ${k} como la ventana de la imagen (${JSON.stringify({ m, ref })})`).toBeLessThanOrEqual(1);
  }
  if (marco) {
    expect(m.color, `${nombre}: marco naranja`).toBe(NARANJA);
    expect(m.grosor, `${nombre}: el grosor del marco de la imagen`).toBe(ref.grosor);
  }
}

async function arrancar(page) {
  await page.addInitScript({ path: MAPLIBRE_STUB });
  await injectInitSpy(page);
  await stubCDNResources(page);
  await gotoAndWaitForFase1(page);
  await page.evaluate(async () => {
    globalThis.aventuraSeleccionada = 'Aventura1';
    globalThis.idiomaSeleccionado = 'es';
    await globalThis.__cargarDatosAventuraDiferidos();
    document.getElementById('seleccion').style.display = 'none';
  });
}

/** La ventana de la imagen, la de referencia. */
async function laDeLaImagen(page) {
  await page.evaluate((img) => globalThis.mostrarImagenOverlay('', 'x', null, { title: 'T', content: '<p>Texto</p>' }, { imagenes: [img], tipo: 'parada', mapa_numero: 1 }), IMAGEN);
  await expect.poll(() => caja(page, '#imagen-overlay .media-contenedor'), { timeout: 10_000 }).not.toBeNull();
  const ref = await caja(page, '#imagen-overlay .media-contenedor');
  expect(ref.color, 'la ventana de la imagen: marco naranja').toBe(NARANJA);
  await page.evaluate(() => document.getElementById('imagen-overlay')?.remove());
  return ref;
}

/** Abre una ventana del padre y la compara con la de la imagen; después la quita. */
async function compararEnElPadre(page, ref) {
  const casos = [
    ['el vídeo', () => globalThis.mostrarVideoOverlay(null, 'Sin vídeo'), '#video-overlay .media-contenedor', () => document.getElementById('video-overlay')?.remove()],
    ['el listado de paradas', () => globalThis.mensajeria.despacharLocal({ tipo: globalThis.TIPOS_MENSAJE.PARADAS.LISTADO_TOGGLE, datos: { timestamp: Date.now() } }),
      '#ventana-listado-paradas-padre', () => { document.getElementById('ventana-listado-paradas-padre').style.display = 'none'; }],
    // En AVENTURA, que es donde salen (spec 246).
    ['una pantalla de distancia del GPS', () => { globalThis.estadoPadre.modo.actual = globalThis.MODOS.AVENTURA; globalThis.showFotoLejosOverlay(500); },
      '#foto-lejos-overlay .gps-inner', () => { document.getElementById('foto-lejos-overlay')?.classList.remove('show'); globalThis.estadoPadre.modo.actual = null; }],
    ['el aviso de lo que no llega', () => globalThis.avisoConImagen.mostrar('descarga', { imagen: 'sin-red' }), '#internet-overlay .aviso-imagen-marco',
      () => globalThis.avisoConImagen.ocultar('descarga')],
    ['tiempo agotado', () => { void globalThis.mostrarModalTiempoAgotado({ datos: {} }); }, '#modal-tiempo-agotado > div',
      () => document.getElementById('modal-tiempo-agotado')?.remove()],
    ['fin de aventura', () => { globalThis.estadoPadre.modo.actual = 'aventura'; globalThis.mostrarModalFinalizacion(); }, '#modal-finalizacion-aventura > div',
      () => { document.getElementById('modal-finalizacion-aventura')?.remove(); globalThis.estadoPadre.modo.actual = null; }],
  ];
  for (const [nombre, abrir, selector, cerrar] of casos) {
    await page.evaluate(abrir);
    await expect.poll(() => caja(page, selector), { timeout: 10_000, message: `${nombre}: sale` }).not.toBeNull();
    // Las capas entran con un fundido de opacidad, que no mueve nada: se mide al momento.
    comoLaImagen(await caja(page, selector), ref, nombre);
    await page.evaluate(cerrar);
  }
  // Los retos: el iframe, donde la ventana de la imagen (su marco lo pinta hijo4, VF-3).
  await page.evaluate(() => { const h = document.getElementById('hijo4'); h.classList.add('visible'); h.style.display = 'block'; });
  comoLaImagen(await caja(page, '#hijo4'), ref, 'los retos', { marco: false });
}

test.describe('VF — Las ventanas flotantes, una medida y un marco', () => {
  test.describe('un móvil', () => {
    test.use({ viewport: { width: 390, height: 844 } });
    test('VF-1. Todas como la ventana de la imagen, con su marco naranja', async ({ page }) => {
      test.setTimeout(90_000);
      await arrancar(page);
      await compararEnElPadre(page, await laDeLaImagen(page));
    });

    test('VF-3. Los retos: un solo marco, naranja; verde al acertar y rojo al fallar', async ({ page }) => {
      await arrancar(page);
      await cargarHijosDelPadre(page);
      await page.evaluate(() => { const h = document.getElementById('hijo4'); h.classList.add('visible'); h.style.display = 'block'; });
      const hijo4 = page.frames().find((f) => f.name() === 'hijo4');
      await expect.poll(() => hijo4.evaluate(() => !!document.getElementById('reto')), { timeout: 15_000 }).toBe(true);
      const marco = () => hijo4.evaluate(() => ({ cuerpo: getComputedStyle(document.body).borderTopColor, reto: getComputedStyle(document.getElementById('reto')).borderTopWidth }));
      const iframe = await caja(page, '#hijo4');
      const dentro = await hijo4.evaluate(() => { const r = document.body.getBoundingClientRect(); return { ancho: r.width, alto: r.height }; });
      expect(Math.abs(dentro.ancho - iframe.ancho) + Math.abs(dentro.alto - iframe.alto), 'el marco, pegado al borde del iframe').toBeLessThanOrEqual(2);
      expect(await marco(), 'naranja, y sin otro marco dentro').toEqual({ cuerpo: NARANJA, reto: '0px' });
      await hijo4.evaluate(() => document.getElementById('reto').classList.add('correct'));
      expect((await marco()).cuerpo, 'al acertar, verde').toBe('rgb(40, 167, 69)');
      await hijo4.evaluate(() => { const r = document.getElementById('reto'); r.classList.remove('correct'); r.classList.add('incorrect'); });
      expect((await marco()).cuerpo, 'al fallar, rojo').toBe('rgb(204, 0, 0)');
    });

    test('VF-4. La ventana del asistente, como la de la imagen', async ({ page }) => {
      await arrancar(page);
      const ref = await laDeLaImagen(page);
      await page.goto('/chat-hijo6.html');
      await page.evaluate(() => document.getElementById('chat-modal-overlay').classList.add('visible'));
      comoLaImagen(await caja(page, '.chat-modal-contenedor'), ref, 'la ventana del asistente');
    });

    test('VF-5. La ficha de un monumento: una ventana dentro de su página, con el marco naranja', async ({ page }) => {
      await page.goto('/mapa-completo.html');
      await page.evaluate(() => document.getElementById('monumento-overlay').classList.add('visible'));
      const m = await caja(page, '#monumento-card');
      const pagina = await page.evaluate(() => ({ ancho: innerWidth, alto: innerHeight }));
      expect(m, 'la ficha, a la vista').not.toBeNull();
      expect(Math.abs(m.ancho - Math.min(pagina.ancho, pagina.alto) * 0.99), `ancho, min(99vw, 99vmin) (${JSON.stringify(m)})`).toBeLessThanOrEqual(1);
      expect(Math.abs(m.alto - pagina.alto), `alto, el de su página: ya está dentro de la zona de las ventanas (${JSON.stringify(m)})`).toBeLessThanOrEqual(1);
      expect(m.color, 'marco naranja').toBe(NARANJA);
    });

    test('VF-6. Los carteles, los avisos del dispositivo y la vuelta rápida, con el mismo naranja', async ({ page }) => {
      await arrancar(page);
      await page.evaluate(() => globalThis.mostrarCartelLlegadaParada('Plaza de la Virgen'));
      await expect.poll(() => caja(page, '#cartel-llegada-parada'), { timeout: 10_000 }).not.toBeNull();
      expect((await caja(page, '#cartel-llegada-parada')).color, 'un cartel').toBe(NARANJA);
      await page.evaluate(() => { void globalThis.mostrarAvisosDelDispositivo(); });
      await expect.poll(() => caja(page, '#avisos-dispositivo'), { timeout: 10_000 }).not.toBeNull();
      expect((await caja(page, '#avisos-dispositivo')).color, 'los avisos del dispositivo').toBe(NARANJA);
      await page.evaluate(() => { document.getElementById('avisos-dispositivo')?.remove(); void globalThis._mostrarDialogoVueltaRapida('es'); });
      await expect.poll(() => caja(page, '#dialogo-vuelta-rapida-overlay > div'), { timeout: 10_000 }).not.toBeNull();
      expect((await caja(page, '#dialogo-vuelta-rapida-overlay > div')).color, 'la vuelta rápida').toBe(NARANJA);
    });

    test('VF-7. El reloj: verde, amarillo y rojo en el borde, según lo que queda', async ({ page }) => {
      await arrancar(page);
      await page.evaluate(() => { globalThis.estadoPadre.modo.actual = 'aventura'; });
      const pintar = (estado) => page.evaluate(async (e) => {
        const v = document.getElementById('ventana-temporizador-padre');
        if (!v || v.style.display === 'none') {
          await globalThis.mensajeria.despacharLocal({ tipo: globalThis.TIPOS_MENSAJE.TEMPORIZADOR.TOGGLE, datos: { tiempoRestante: 3600, estado: e, timestamp: Date.now() } });
        } else {
          await globalThis.mensajeria.despacharLocal({ tipo: globalThis.TIPOS_MENSAJE.AVENTURA.TIEMPO_ACTUALIZADO, datos: { tiempoRestante: 3600, estado: e, timestamp: Date.now() } });
        }
      }, estado);
      // El borde cambia con una transición de 0,3 s: se espera a que llegue.
      const borde = () => page.evaluate(() => {
        const w = document.getElementById('ventana-temporizador-padre');
        return { clase: [...w.classList].find((c) => c.startsWith('tiempo-')), color: getComputedStyle(w).borderTopColor };
      });
      await pintar('verde');
      await expect.poll(borde, { message: 'verde' }).toEqual({ clase: 'tiempo-verde', color: 'rgb(0, 255, 0)' });
      await pintar('amarillo');
      await expect.poll(borde, { message: 'amarillo' }).toEqual({ clase: 'tiempo-amarillo', color: 'rgb(255, 255, 0)' });
      await pintar('rojo');
      // Parpadea entre dos rojos (#ff0000 y #990000): rojo, sin verde ni azul.
      await expect.poll(async () => {
        const b = await borde();
        return b.clase === 'tiempo-rojo' && /^rgb\((?:1[5-9]\d|2\d\d), 0, 0\)$/.test(b.color);
      }, { message: 'rojo, parpadeando' }).toBe(true);
    });
  });

  test.describe('un ordenador', () => {
    test.use({ viewport: { width: 1366, height: 768 } });
    test('VF-2. Todas como la ventana de la imagen, con su marco naranja', async ({ page }) => {
      test.setTimeout(90_000);
      await arrancar(page);
      await compararEnElPadre(page, await laDeLaImagen(page));
    });
  });
});
