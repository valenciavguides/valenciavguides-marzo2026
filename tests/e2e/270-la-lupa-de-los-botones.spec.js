/**
 * 270 — La lupa de los botones: con dos dedos o Ctrl+rueda sobre los botones de un hijo, se agrandan mientras dura el gesto
 *
 * POR QUE EXISTE
 *
 * Los iconos de los botones de los hijos son pequeños. El usuario: una lupa momentánea, para VERLOS; un pellizco o un
 * Ctrl+rueda sobre los botones de un hijo agranda esa pieza mientras dura el gesto, siguiendo a los dedos —crece al abrirlos,
 * hasta 3 veces, y se arrastra al moverlos, porque agrandada se sale de la pantalla— y al acabar vuelve a su sitio. La fila de
 * abajo es una sola pieza: hijo3 (el botón de retos, la barra y el nombre, que sigue corriendo) y el botón de audio, que vive
 * en el padre. El hijo cuenta su gesto al padre (`UI.LUPA`, js/lupa.js) y el padre mueve la pieza.
 *
 *   LU-1  Dos dedos sobre hijo2: al abrirlos al doble, la columna mide el doble; al moverlos, se mueve con ellos; y al
 *         levantar uno, vuelve a su sitio. Mientras dura, por encima de los botones del padre.
 *   LU-2  Por mucho que se abran, no pasa de 3 veces.
 *   LU-3  Ctrl+rueda sobre hijo3: hijo3 y el botón de audio del padre crecen juntos, con la misma escala; el nombre sigue
 *         corriendo; y 1,5 s después del último movimiento vuelven a su sitio.
 *   LU-4  Dos dedos sobre el botón de audio (en el padre): crece la fila de abajo entera, hijo3 con él.
 *
 * Los toques se mandan como eventos con sus `touches` (clientX/clientY y screenX/screenY), en cualquier navegador.
 *
 * ROJO ANTES QUE VERDE: sin la lupa caen los cuatro.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

test.use({ viewport: { width: 390, height: 844 } });

/** Un evento de toque con sus dedos, en el documento del frame `f` (o en un elemento suyo). */
const tocar = (f, tipo, dedos, selector = null) => f.evaluate(({ tipo, dedos, selector }) => {
  const ev = new Event(tipo, { bubbles: true, cancelable: true });
  Object.defineProperty(ev, 'touches', { value: dedos.map((d, i) => ({ identifier: i, ...d })) });
  (selector ? document.querySelector(selector) : document).dispatchEvent(ev);
}, { tipo, dedos, selector });

/** La caja de una pieza en el padre, y su transformación. */
const pieza = (page, id) => page.evaluate((i) => {
  const el = document.getElementById(i);
  const r = el.getBoundingClientRect();
  return { x: r.left, y: r.top, ancho: r.width, alto: r.height, transform: el.style.transform, z: el.style.zIndex };
}, id);

async function arrancar(page) {
  await page.addInitScript({ path: MAPLIBRE_STUB });
  await injectInitSpy(page);
  await stubCDNResources(page);
  await gotoAndWaitForFase1(page);
  await cargarHijosDelPadre(page);
  await page.evaluate(() => { document.getElementById('seleccion').style.display = 'none'; });
}

/** Dos dedos, uno encima del otro, separados `d` px, con su punto medio en (x, y) del frame y en (sx, sy) de la pantalla. */
const dosDedos = (x, y, sx, sy, d) => [
  { clientX: x, clientY: y - d / 2, screenX: sx, screenY: sy - d / 2 },
  { clientX: x, clientY: y + d / 2, screenX: sx, screenY: sy + d / 2 },
];

test.describe('LU — La lupa de los botones', () => {
  test('LU-1. Dos dedos sobre hijo2: crece con ellos, se mueve con ellos y vuelve al levantarlos', async ({ page }) => {
    await arrancar(page);
    const hijo2 = page.frames().find((f) => f.name() === 'hijo2');
    const base = await pieza(page, 'hijo2');
    expect(base.transform, 'control: sin lupa, sin transformar').toBe('');
    const x = base.ancho / 2;
    const y = base.alto - 60;
    await tocar(hijo2, 'touchstart', dosDedos(x, y, 300, 700, 40));
    await tocar(hijo2, 'touchmove', dosDedos(x, y, 300, 700, 80));
    await expect.poll(async () => (await pieza(page, 'hijo2')).ancho, { timeout: 5_000, message: 'al abrir los dedos al doble, el doble' })
      .toBeCloseTo(base.ancho * 2, 0);
    const agrandada = await pieza(page, 'hijo2');
    expect(agrandada.z, 'por encima de los botones del padre').toBe('1000031');
    await tocar(hijo2, 'touchmove', dosDedos(x, y, 300, 650, 80));
    await expect.poll(async () => (await pieza(page, 'hijo2')).y, { timeout: 5_000, message: 'al moverlos 50 px hacia arriba, con ellos' })
      .toBeCloseTo(agrandada.y - 50, 0);
    await tocar(hijo2, 'touchend', [dosDedos(x, y, 300, 650, 80)[0]]);
    await expect.poll(() => pieza(page, 'hijo2'), { timeout: 5_000, message: 'al levantar un dedo, a su sitio' })
      .toEqual(base);
  });

  test('LU-2. No pasa de 3 veces', async ({ page }) => {
    await arrancar(page);
    const hijo2 = page.frames().find((f) => f.name() === 'hijo2');
    const base = await pieza(page, 'hijo2');
    await tocar(hijo2, 'touchstart', dosDedos(base.ancho / 2, base.alto - 60, 300, 700, 30));
    await tocar(hijo2, 'touchmove', dosDedos(base.ancho / 2, base.alto - 60, 300, 700, 300));
    await expect.poll(async () => (await pieza(page, 'hijo2')).ancho, { timeout: 5_000, message: 'abiertos diez veces: tres' })
      .toBeCloseTo(base.ancho * 3, 0);
  });

  test('LU-3. Ctrl+rueda sobre hijo3: crece la fila entera, el nombre sigue corriendo, y vuelve sola', async ({ page }) => {
    await arrancar(page);
    const hijo3 = page.frames().find((f) => f.name() === 'hijo3');
    // Un nombre que no cabe: corre en marquesina (la común, js/utils.js).
    await hijo3.evaluate(async () => {
      const { ponerEnMarquesina } = await import('/js/utils.js');
      await ponerEnMarquesina(document.getElementById('titulo-parada'), 'Un nombre de parada muy largo que no cabe en su banner, ni de lejos, ni a la de tres');
    });
    const corre = () => hijo3.evaluate(() => {
      const a = document.querySelector('#titulo-parada').getAnimations({ subtree: true })[0];
      return a ? { estado: a.playState, t: Number(a.currentTime) } : null;
    });
    await expect.poll(corre, { timeout: 5_000, message: 'control: el nombre corre' }).not.toBeNull();
    const base3 = await pieza(page, 'hijo3');
    const baseAudio = await pieza(page, 'audio-control-overlay');
    await hijo3.evaluate(() => {
      const r = document.documentElement.getBoundingClientRect();
      document.dispatchEvent(new WheelEvent('wheel', { deltaY: -347, ctrlKey: true, clientX: r.width / 2, clientY: r.height / 2, bubbles: true, cancelable: true }));
    });
    await expect.poll(async () => (await pieza(page, 'hijo3')).ancho / base3.ancho, { timeout: 5_000, message: 'hijo3, al doble' }).toBeCloseTo(2, 1);
    expect((await pieza(page, 'audio-control-overlay')).ancho / baseAudio.ancho, 'el botón de audio, con la misma escala').toBeCloseTo(2, 1);
    const antes = await corre();
    await expect.poll(async () => {
      const ahora = await corre();
      return ahora?.estado === 'running' && ahora.t > antes.t;
    }, { timeout: 3_000, message: 'el nombre sigue corriendo' }).toBe(true);
    await expect.poll(async () => [await pieza(page, 'hijo3'), await pieza(page, 'audio-control-overlay')], { timeout: 6_000, message: 'pasados 1,5 s, a su sitio' })
      .toEqual([base3, baseAudio]);
  });

  test('LU-4. Dos dedos sobre el botón de audio: crece la fila de abajo entera', async ({ page }) => {
    await arrancar(page);
    const base3 = await pieza(page, 'hijo3');
    const audio = await pieza(page, 'audio-control-overlay');
    const x = audio.x + audio.ancho / 2;
    const y = audio.y + audio.alto / 2;
    await tocar(page, 'touchstart', dosDedos(x, y, x, y, 30), '#audio-control-overlay');
    await tocar(page, 'touchmove', dosDedos(x, y, x, y, 75), '#audio-control-overlay');
    await expect.poll(async () => (await pieza(page, 'hijo3')).ancho / base3.ancho, { timeout: 5_000, message: 'hijo3, con el botón de audio' }).toBeCloseTo(2.5, 1);
    await tocar(page, 'touchend', [], '#audio-control-overlay');
    await expect.poll(() => pieza(page, 'hijo3'), { timeout: 5_000, message: 'y a su sitio' }).toEqual(base3);
  });
});
