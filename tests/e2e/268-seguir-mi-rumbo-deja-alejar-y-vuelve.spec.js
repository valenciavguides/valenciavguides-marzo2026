/**
 * 268 — «Seguir mi rumbo»: al 18 y sin acercar más; se puede alejar con los dedos o la rueda, pero no girar; y al soltar
 * vuelve al 18 y al rumbo
 *
 * POR QUE EXISTE
 *
 * En «Seguir mi rumbo» la brújula gira el mapa unas diez veces por segundo con setBearing(), y cada giro corta el gesto en
 * marcha de MapLibre: no se podía pellizcar. Y la cámara que sigue al GPS lo cortaba igual con su easeTo(). El usuario: en
 * ese modo, el zoom 18 (el de un elemento) y sin acercar más; mientras dura el gesto se puede alejar para ver el tramo, pero
 * no girar a mano (la brújula se descalibraría); al soltar, vuelve al 18 y a girar con el rumbo, con la animación de acercar
 * de un cambio de parada (1,5 s); con la rueda, 1,5 s después de su último movimiento. «Norte fijo», sin vuelta.
 *
 *   RU-1  Al elegir «Seguir mi rumbo»: el zoom, 18; el tope, 18 (la rueda no acerca más); y el giro con ratón, apagado.
 *   RU-2  La rueda aleja; mientras dura el gesto, una lectura de la brújula no gira el mapa; y al acabar vuelve al 18 y al
 *         rumbo de la brújula.
 *   RU-3  Con el ratón (como con los dedos): un arrastre mueve el mapa, y al soltar vuelve a la posición del usuario y al 18.
 *   RU-4  «Norte fijo»: el tope vuelve al 19, el giro también, y la rueda aleja sin vuelta.
 *
 * Con el MapLibre de verdad (js/vendor), en un móvil (390×844). La brújula, con eventos de orientación como el spec 27.
 *
 * ROJO ANTES QUE VERDE: con la brújula y la cámara cortando el gesto, sin tope y sin vuelta, caen RU-1 a RU-4.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const { arrancarConMapLibreReal } = require('./helpers/maplibre-real');

const INICIO = { lat: 39.47876, lng: -0.37626 };

test.use({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } });

const camara = (page) => page.evaluate(() => {
  const m = globalThis.__e2eMapa;
  const c = m.getCenter();
  return { zoom: m.getZoom(), bearing: m.getBearing(), lat: c.lat, lng: c.lng, tope: m.getMaxZoom(), giro: m.dragRotate.isEnabled() };
});

/** Un golpe de rueda en el centro del mapa: negativo acerca, positivo aleja. */
const rueda = (page, deltaY) => page.evaluate((d) => {
  const c = globalThis.__e2eMapa.getCanvasContainer();
  const r = c.getBoundingClientRect();
  c.dispatchEvent(new WheelEvent('wheel', { deltaY: d, deltaMode: 0, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, bubbles: true, cancelable: true }));
}, deltaY);

/** Una lectura de la brújula con su rumbo (el evento de orientación, como en el spec 27: rumbo = 360 − alpha). */
const brujula = (page, rumbo) => page.evaluate((r) => {
  const nombre = ('ondeviceorientationabsolute' in globalThis) ? 'deviceorientationabsolute' : 'deviceorientation';
  const ev = document.createEvent('Event');
  ev.initEvent(nombre, true, true);
  ev.alpha = (360 - r) % 360;
  globalThis.dispatchEvent(ev);
}, rumbo);

async function arrancar(page, context) {
  await arrancarConMapLibreReal(page, context, INICIO);
  await page.evaluate(async (p) => {
    document.getElementById('seleccion').style.display = 'none';
    // El marcador del usuario, en AVENTURA: guarda su posición y enciende la brújula (como el spec 27).
    const mod = await import('/js/funciones-mapa.js');
    await mod.actualizarMarcadorUsuario(p.lat, p.lng, 5, 'aventura');
  }, INICIO);
}

async function seguirMiRumbo(page) {
  await page.evaluate(() => globalThis.funcionesMapa.activarSeguimientoRumbo());
  await expect.poll(async () => (await camara(page)).zoom, { timeout: 5_000, message: 'al 18' }).toBeCloseTo(18, 2);
}

test.describe('RU — «Seguir mi rumbo»: deja alejar, no girar, y vuelve', () => {
  test('RU-1. Al 18, con el tope en 18 y sin giro con ratón', async ({ page, context }) => {
    test.setTimeout(120_000);
    await arrancar(page, context);
    await seguirMiRumbo(page);
    const c = await camara(page);
    expect(c.tope, 'el tope, 18').toBe(18);
    expect(c.giro, 'sin giro con ratón').toBe(false);
    await rueda(page, -600);
    await rueda(page, -600);
    await page.waitForTimeout(800); // VENTANA-OBSERVACION: RU-1 comprueba que la rueda NO acerca más allá del 18
    expect((await camara(page)).zoom, 'la rueda no acerca más').toBeLessThanOrEqual(18.0001);
  });

  test('RU-2. La rueda aleja, la brújula espera, y vuelve al 18 y al rumbo', async ({ page, context }) => {
    test.setTimeout(120_000);
    await arrancar(page, context);
    await seguirMiRumbo(page);
    await brujula(page, 90);
    await expect.poll(async () => (await camara(page)).bearing, { timeout: 5_000, message: 'control: la brújula gira el mapa' }).toBeCloseTo(90, 0);
    await rueda(page, 600);
    await rueda(page, 600);
    await expect.poll(async () => (await camara(page)).zoom, { timeout: 3_000, message: 'la rueda aleja' }).toBeLessThan(17.5);
    // Lecturas de la brújula durante 400 ms (su filtro deja pasar una cada 100 ms), con el gesto en marcha.
    for (let i = 0; i < 4; i++) {
      await page.waitForTimeout(100); // VENTANA-OBSERVACION: RU-2 comprueba que durante el gesto la brújula NO gira el mapa
      await brujula(page, 180);
    }
    expect((await camara(page)).bearing, 'durante el gesto, la brújula no gira el mapa').toBeCloseTo(90, 0);
    await expect.poll(async () => {
      const c = await camara(page);
      return Math.abs(c.zoom - 18) < 0.01 && c.bearing > 100;
    }, { timeout: 8_000, message: 'al acabar, al 18 y al rumbo de la brújula' }).toBe(true);
  });

  test('RU-3. Con el ratón: arrastrar mueve el mapa, y al soltar vuelve a la posición y al 18', async ({ page, context }) => {
    test.setTimeout(120_000);
    await arrancar(page, context);
    await seguirMiRumbo(page);
    const antes = await camara(page);
    // El arrastre, con los eventos de puntero y de ratón en la propia página: en el WebKit de un móvil (iphone12) el ratón
    // de Playwright no arrastra el mapa. MapLibre escucha el mousedown en su contenedor y el mousemove y el mouseup en el
    // document.
    await page.evaluate(async () => {
      const lienzo = globalThis.__e2eMapa.getCanvas();
      const r = lienzo.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const evento = (Tipo, tipo, y, destino) => destino.dispatchEvent(new Tipo(tipo, {
        clientX: x, clientY: y, button: 0, buttons: tipo.endsWith('up') ? 0 : 1, pointerId: 1, pointerType: 'mouse', bubbles: true, cancelable: true,
      }));
      evento(PointerEvent, 'pointerdown', 400, lienzo);
      evento(MouseEvent, 'mousedown', 400, lienzo);
      for (let y = 420; y <= 560; y += 20) {
        evento(MouseEvent, 'mousemove', y, document);
        await new Promise((ok) => requestAnimationFrame(ok));
      }
    });
    await expect.poll(async () => {
      const durante = await camara(page);
      return Math.abs(durante.lat - antes.lat) + Math.abs(durante.lng - antes.lng);
    }, { timeout: 3_000, message: 'control: el arrastre mueve el mapa' }).toBeGreaterThan(1e-4);
    await page.evaluate(() => {
      const lienzo = globalThis.__e2eMapa.getCanvas();
      const r = lienzo.getBoundingClientRect();
      const fin = { clientX: r.left + r.width / 2, clientY: 560, button: 0, buttons: 0, pointerId: 1, pointerType: 'mouse', bubbles: true, cancelable: true };
      document.dispatchEvent(new MouseEvent('mouseup', fin));
      document.dispatchEvent(new PointerEvent('pointerup', fin));
    });
    await expect.poll(async () => {
      const c = await camara(page);
      return Math.abs(c.lat - INICIO.lat) < 1e-5 && Math.abs(c.lng - INICIO.lng) < 1e-5 && Math.abs(c.zoom - 18) < 0.01;
    }, { timeout: 6_000, message: 'al soltar, a la posición del usuario y al 18' }).toBe(true);
  });

  test('RU-4. «Norte fijo»: tope 19, giro de vuelta y la rueda aleja sin volver', async ({ page, context }) => {
    test.setTimeout(120_000);
    await arrancar(page, context);
    await seguirMiRumbo(page);
    await page.evaluate(() => globalThis.funcionesMapa.desactivarSeguimientoRumbo());
    await expect.poll(async () => Math.abs((await camara(page)).bearing), { timeout: 3_000, message: 'a norte' }).toBeLessThan(0.01);
    const c = await camara(page);
    expect(c.tope, 'el tope, 19').toBe(19);
    expect(c.giro, 'el giro, de vuelta').toBe(true);
    await rueda(page, 600);
    await rueda(page, 600);
    await expect.poll(async () => (await camara(page)).zoom, { timeout: 3_000, message: 'la rueda aleja' }).toBeLessThan(17.5);
    await page.waitForTimeout(3_500); // VENTANA-OBSERVACION: RU-4 comprueba que en «Norte fijo» NO vuelve
    expect((await camara(page)).zoom, 'sin vuelta').toBeLessThan(17.5);
  });
});
