/**
 * 119-hijo5-marca-la-parada-actual.spec.js
 *
 * hijo5 (herramienta de desarrollo: ver §24 de la guía) pinta como actual el botón de la parada en la que está la aventura.
 * La marca la pone UNA sola función, que llaman los dos caminos por los que llega «esta es la parada actual», los dos del
 * padre: la lista de paradas, que trae la actual (`NAVEGACION.LISTA_PARADAS`, al conectarse hijo5), y cada
 * `NAVEGACION.CAMBIO_PARADA`, también el de un cambio que pidió hijo5. Un toque no marca nada: pide el cambio, y la marca
 * espera a que el padre lo aplique. Un cambio de modo de verdad la quita, como el padre se queda sin elemento actual; el
 * reenvío del modo que ya había, no.
 *
 *   PA-1  la lista marca el botón de su parada actual, y solo él
 *   PA-2  NAVEGACION.CAMBIO_PARADA del padre marca el botón de esa parada, en lugar del anterior
 *   PA-3  un toque pide el cambio al padre con su número de punto y no marca nada; lo marca el CAMBIO_PARADA del padre
 *   PA-4  un cambio de modo de verdad quita la marca; el mismo modo otra vez, no
 *
 * hijo5 abierto solo, en el marco vacío (abrirHijoEnMarco), con los mensajes como los manda el padre.
 *
 * ROJO ANTES QUE VERDE: con el código anterior caen los cuatro en su control (hijo5 no conocía `NAVEGACION.LISTA_PARADAS`: su
 * lista le llegaba en `NAVEGACION.RESPUESTA_DATOS_PARADAS`, sin la parada actual). La marca que ponía el toque y la que se
 * quedaba al cambiar de modo los hacen caer, por los caminos reales, los casos HC-3 y HC-4 del spec 213.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const { abrirHijoEnMarco, enviarAlHijo, recibidosPorElMarco } = require('./helpers/boot');

const PARADAS = [
  { idPunto: 'Av1-P-1', tipo: 'parada', etiqueta: 'P1', nombre: 'Primera' },
  { idPunto: 'Av1-P-2', tipo: 'parada', etiqueta: 'P2', nombre: 'Segunda' },
  { idPunto: 'Av1-P-3', tipo: 'parada', etiqueta: 'P3', nombre: 'Tercera' },
];

/** Un mensaje a hijo5, como lo manda el padre. */
const delPadre = (page, tipo, datos) => enviarAlHijo(page, { tipo, origen: 'padre', destino: 'hijo5', datos });

/** hijo5 conectado (con la confirmación del padre, que le enseña la interfaz), con la lista ya pintada (tres botones) y la
 * parada actual que se le diga. */
async function abrirConParadas(page, idPuntoActual = null) {
  const hijo = await abrirHijoEnMarco(page, 'boton-casa-hijo5.html', { confirmar: true });
  await delPadre(page, 'NAVEGACION.LISTA_PARADAS', { paradas: PARADAS, idPuntoActual });
  await expect
    .poll(() => hijo.evaluate(() => document.querySelectorAll('.parada-tramo-btn').length), { timeout: 10_000, message: 'control: los tres botones' })
    .toBe(3);
  return hijo;
}

/** Los índices de los botones que llevan la clase `actual`. */
const marcados = (hijo) => hijo.evaluate(() =>
  [...document.querySelectorAll('.parada-tramo-btn')].flatMap((b, i) => (b.classList.contains('actual') ? [i] : [])));

/** El valor de un modo, de MODOS (js/constants.js), leído en el propio hijo. */
const modo = (hijo, cual) => hijo.evaluate(async (c) => (await import('./js/constants.js')).MODOS[c], cual);

test.describe('PA — hijo5 marca la parada actual del padre', () => {
  test('PA-1. La lista marca el botón de su parada actual, y solo él', async ({ page }) => {
    const hijo = await abrirConParadas(page, 'Av1-P-2');
    await expect.poll(() => marcados(hijo), { timeout: 5_000, message: 'marcado el botón de la parada actual de la lista' }).toEqual([1]);
  });

  test('PA-2. NAVEGACION.CAMBIO_PARADA del padre marca el botón de esa parada, en lugar del anterior', async ({ page }) => {
    const hijo = await abrirConParadas(page, 'Av1-P-1');
    await expect.poll(() => marcados(hijo), { timeout: 5_000, message: 'control: la marca de la lista' }).toEqual([0]);
    await delPadre(page, 'NAVEGACION.CAMBIO_PARADA', { idPunto: 'Av1-P-3' });
    await expect.poll(() => marcados(hijo), { timeout: 5_000, message: 'tiene que quedar marcado el botón de la tercera parada, solo él' }).toEqual([2]);
  });

  test('PA-3. Un toque pide el cambio al padre y no marca nada: lo marca el CAMBIO_PARADA del padre', async ({ page }) => {
    const hijo = await abrirConParadas(page);
    await hijo.locator('.parada-tramo-btn[data-id-punto="Av1-P-3"]').click();
    await expect
      .poll(() => recibidosPorElMarco(page).then((r) => r.filter((m) => m.tipo === 'NAVEGACION.CAMBIO_PARADA').map((m) => m.datos)), { timeout: 5_000, message: 'el toque pide el cambio con su número de punto' })
      .toEqual([{ idPunto: 'Av1-P-3' }]);
    expect(await marcados(hijo), 'sin el cambio del padre, ningún botón marcado').toEqual([]);
    await delPadre(page, 'NAVEGACION.CAMBIO_PARADA', { idPunto: 'Av1-P-3' });
    await expect.poll(() => marcados(hijo), { timeout: 5_000, message: 'el cambio del padre marca el botón del toque' }).toEqual([2]);
  });

  test('PA-4. Un cambio de modo de verdad quita la marca; el mismo modo otra vez, no', async ({ page }) => {
    const hijo = await abrirConParadas(page, 'Av1-P-2');
    await expect.poll(() => marcados(hijo), { timeout: 5_000, message: 'control: la marca de la lista' }).toEqual([1]);
    // hijo5 empieza en CASA: el mismo modo otra vez es la rama «ya estamos» del padre, que conserva su elemento.
    await delPadre(page, 'SISTEMA.CAMBIO_MODO', { modo: await modo(hijo, 'CASA') });
    await expect
      .poll(() => recibidosPorElMarco(page).then((r) => r.filter((m) => m.tipo === 'SISTEMA.CAMBIO_MODO_EFECTUADO').length), { timeout: 5_000, message: 'control: hijo5 aplica el modo' })
      .toBe(1);
    expect(await marcados(hijo), 'con el mismo modo, la marca se queda').toEqual([1]);
    // AVENTURA y vuelta a CASA: dos cambios de verdad, y el padre sin elemento actual.
    await delPadre(page, 'SISTEMA.CAMBIO_MODO', { modo: await modo(hijo, 'AVENTURA') });
    await delPadre(page, 'SISTEMA.CAMBIO_MODO', { modo: await modo(hijo, 'CASA') });
    await expect
      .poll(() => recibidosPorElMarco(page).then((r) => r.filter((m) => m.tipo === 'SISTEMA.CAMBIO_MODO_EFECTUADO').length), { timeout: 5_000, message: 'control: hijo5 aplica los dos modos' })
      .toBe(3);
    await expect.poll(() => marcados(hijo), { timeout: 5_000, message: 'tras un cambio de modo de verdad, sin marca' }).toEqual([]);
  });
});
