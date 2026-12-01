/**
 * 264 — Las opciones de los retos, alineadas a la izquierda, con los círculos en columna
 *
 * POR QUE EXISTE
 *
 * En los retos con opciones, cada fila iba centrada por su cuenta, así que los círculos quedaban cada uno a una altura
 * horizontal distinta según lo largo de su texto. El usuario: las opciones alineadas a la izquierda, para que los
 * círculos queden en columna; en hijo4 y en los dos retos de la selección (el R-1 de la P8 y el R-2).
 *
 *   RO-1  hijo4, un reto de opciones con textos de largo distinto: cada fila empieza en el borde izquierdo de la caja
 *         del reto y los círculos quedan en columna.
 *   RO-2  La selección, el R-1: lo mismo, en su caja de opciones.
 *   RO-3  La selección, el R-2: lo mismo.
 *
 * Control en los tres: alguna fila ocupa (su círculo y su texto) menos que su caja; una que la llena, centrada, también
 * empieza en el borde, y con todas así el test no vería nada.
 *
 * ROJO ANTES QUE VERDE: con las filas centradas caen los tres.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, abrirHijoEnMarco, enviarAlHijo } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

test.use({ viewport: { width: 390, height: 844 } });

/**
 * Lo que se mide de las opciones dentro de su caja: el borde izquierdo y el ancho de su contenido, el borde izquierdo
 * de cada fila y de cada círculo, y lo que ocupa cada fila (de su borde izquierdo al final de su texto).
 */
const medir = (f, caja, nombre) => f.evaluate(({ caja, nombre }) => {
  const c = document.querySelector(caja);
  const r = c.getBoundingClientRect();
  const estilo = getComputedStyle(c);
  const izquierda = r.left + c.clientLeft + parseFloat(estilo.paddingLeft);
  const inputs = [...c.querySelectorAll(`input[name="${nombre}"]`)];
  const fila = (i) => i.closest('.respuesta');
  return {
    izquierda,
    ancho: c.clientWidth - parseFloat(estilo.paddingLeft) - parseFloat(estilo.paddingRight),
    filas: inputs.map((i) => fila(i).getBoundingClientRect().left),
    circulos: inputs.map((i) => i.getBoundingClientRect().left),
    ocupado: inputs.map((i) => fila(i).querySelector('label').getBoundingClientRect().right - fila(i).getBoundingClientRect().left),
  };
}, { caja, nombre });

function enColumnaALaIzquierda(m, donde) {
  expect(m.circulos.length, `${donde}: control, hay varias opciones`).toBeGreaterThan(1);
  // Centrada, una fila que ocupa d px menos que su caja empieza d/2 px dentro: con más de 2 px, el test lo ve.
  expect(m.ancho - Math.min(...m.ocupado), `${donde}: control, alguna fila ocupa menos que su caja (${m.ocupado.map(Math.round)} de ${Math.round(m.ancho)})`).toBeGreaterThan(2);
  for (const x of m.filas) expect(Math.abs(x - m.izquierda), `${donde}: cada fila empieza en el borde izquierdo de su caja`).toBeLessThanOrEqual(0.5);
  expect(Math.max(...m.circulos) - Math.min(...m.circulos), `${donde}: los círculos, en columna`).toBeLessThanOrEqual(0.5);
}

/** El padre arrancado, con la selección saludada, el español y la Aventura1 elegidos. */
async function seleccion(page) {
  await page.addInitScript({ path: MAPLIBRE_STUB });
  await injectInitSpy(page);
  await stubCDNResources(page);
  await gotoAndWaitForFase1(page);
  await page.waitForFunction(
    () => document.getElementById('seleccion')?.contentWindow?.mensajeria?.tieneControlador?.('SISTEMA.PADRE_CONFIRMA_HIJO_LISTO') === true,
    null, { timeout: 20_000 },
  );
  const f = page.frames().find((x) => x.name() === 'seleccion');
  await f.evaluate(() => globalThis.seleccionarIdioma('es'));
  await f.evaluate(() => { aventuraSeleccionada = 'Aventura1'; });
  return f;
}

test.describe('RO — Las opciones de los retos, en columna a la izquierda', () => {
  test('RO-1. hijo4: cada fila desde el borde izquierdo de la caja, y los círculos en columna', async ({ page }) => {
    const hijo = await abrirHijoEnMarco(page, 'retos-hijo4.html', { confirmar: true });
    const reto = { id: 'test-opciones', tipo: 'opcion', pregunta: '¿Cuál?', opciones: ['Sí', 'Una opción bastante más larga', 'Media opción'], correctas: ['Sí'] };
    // El handler se registra dentro de un callback asíncrono: el reto se manda hasta que sus opciones están pintadas.
    await expect.poll(async () => {
      await enviarAlHijo(page, { tipo: 'RETO.MOSTRAR', origen: 'padre', destino: 'hijo4', datos: { retoId: reto.id, retosArray: [reto] } });
      return hijo.evaluate(() => document.querySelectorAll('#reto input[name="op"]').length);
    }, { timeout: 15_000 }).toBe(3);
    enColumnaALaIzquierda(await medir(hijo, '#reto', 'op'), 'hijo4');
  });

  test('RO-2. La selección, el R-1: en columna a la izquierda', async ({ page }) => {
    const f = await seleccion(page);
    await f.evaluate(() => mostrar(8));
    await expect.poll(() => f.evaluate(() => document.querySelectorAll('input[name="reto-r1"]').length), { timeout: 10_000 }).toBeGreaterThan(1);
    enColumnaALaIzquierda(await medir(f, '#reto-r1-opciones', 'reto-r1'), 'R-1');
  });

  test('RO-3. La selección, el R-2: en columna a la izquierda', async ({ page }) => {
    const f = await seleccion(page);
    await f.evaluate(() => mostrar(16));
    await expect.poll(() => f.evaluate(() => document.querySelectorAll('input[name="reto-r2"]').length), { timeout: 10_000 }).toBeGreaterThan(1);
    enColumnaALaIzquierda(await medir(f, '#reto-r2-opciones', 'reto-r2'), 'R-2');
  });
});
