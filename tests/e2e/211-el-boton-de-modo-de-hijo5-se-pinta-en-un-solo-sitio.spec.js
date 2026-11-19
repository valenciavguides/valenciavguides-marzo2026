/**
 * 211 — El botón de modo de hijo5 se pinta en un solo sitio
 *
 * POR QUE EXISTE
 *
 * El aspecto del botón de modo de hijo5 (`#gps-casa-btn`: clase `on` y etiqueta «ON» en AVENTURA, `off` y «OFF» en lo
 * demás) lo pinta una sola función, `_pintarBotonModo()`. La llaman las tres vías por las que hijo5 sabe el modo: el
 * `modoInicial` de `SISTEMA.PADRE_CONFIRMA_HIJO_LISTO` al conectarse, `SISTEMA.CAMBIO_MODO` después, y la llegada de las
 * paradas en CASA. Ninguna prueba miraba el aspecto del botón, así que este spec lo fija por las dos vías del padre,
 * con hijo5 dentro del marco vacío (`abrirHijoEnMarco`) y los mensajes como los manda el padre.
 *
 *   BM-1  Con el `modoInicial` de PADRE_CONFIRMA_HIJO_LISTO: AVENTURA lo pone en ON y CASA en OFF.
 *   BM-2  Con SISTEMA.CAMBIO_MODO: lo mismo.
 *   BM-3  En `boton-casa-hijo5.html`, las clases `on`/`off` del botón y su etiqueta solo se tocan dentro de
 *         `_pintarBotonModo()`.
 *
 * ROJO ANTES QUE VERDE: BM-3 cae con las dos copias del bloque (en `_sincronizarBotonConModo` y en
 * `_actualizarUIParaModo`). BM-1 y BM-2 vigilan que el aspecto siga al modo por las dos vías.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { abrirHijoEnMarco, enviarAlHijo } = require('./helpers/boot');

const RAIZ = path.join(__dirname, '..', '..');

const aspecto = (hijo) => hijo.evaluate(() => {
  const b = document.getElementById('gps-casa-btn');
  return { on: b.classList.contains('on'), off: b.classList.contains('off'), etiqueta: b.querySelector('.gps-label')?.textContent ?? null };
});
const ON = { on: true, off: false, etiqueta: 'ON' };
const OFF = { on: false, off: true, etiqueta: 'OFF' };

/** El valor de un modo, de MODOS (js/constants.js), leído en el propio hijo. */
const modo = (hijo, cual) => hijo.evaluate(async (c) => (await import('./js/constants.js')).MODOS[c], cual);

/** Un mensaje a hijo5, como lo manda el padre. */
const delPadre = (page, tipo, datos) => enviarAlHijo(page, { tipo, origen: 'padre', destino: 'hijo5', datos: { ...datos, timestamp: Date.now() } });

test.describe('BM — el botón de modo de hijo5 se pinta en un solo sitio', () => {
  test('BM-1. Con el modoInicial de PADRE_CONFIRMA_HIJO_LISTO, AVENTURA es ON y CASA es OFF', async ({ page }) => {
    const hijo = await abrirHijoEnMarco(page, 'boton-casa-hijo5.html');
    await delPadre(page, 'SISTEMA.PADRE_CONFIRMA_HIJO_LISTO', { modoInicial: await modo(hijo, 'AVENTURA') });
    await expect.poll(() => aspecto(hijo)).toEqual(ON);
    await delPadre(page, 'SISTEMA.PADRE_CONFIRMA_HIJO_LISTO', { modoInicial: await modo(hijo, 'CASA') });
    await expect.poll(() => aspecto(hijo)).toEqual(OFF);
  });

  test('BM-2. Con SISTEMA.CAMBIO_MODO, AVENTURA es ON y CASA es OFF', async ({ page }) => {
    const hijo = await abrirHijoEnMarco(page, 'boton-casa-hijo5.html', { confirmar: true });
    await delPadre(page, 'SISTEMA.CAMBIO_MODO', { modo: await modo(hijo, 'AVENTURA') });
    await expect.poll(() => aspecto(hijo)).toEqual(ON);
    await delPadre(page, 'SISTEMA.CAMBIO_MODO', { modo: await modo(hijo, 'CASA') });
    await expect.poll(() => aspecto(hijo)).toEqual(OFF);
  });

  test('BM-3. Las clases y la etiqueta del botón solo se tocan en _pintarBotonModo', () => {
    const src = fs.readFileSync(path.join(RAIZ, 'boton-casa-hijo5.html'), 'utf8');
    const ini = src.indexOf('function _pintarBotonModo(');
    expect(ini, 'existe _pintarBotonModo').toBeGreaterThan(0);
    const fin = src.indexOf('\n    }', ini);
    const toques = [...src.matchAll(/classList\.toggle\('(?:on|off)'|\.gps-label'\)/g)].map((m) => m.index);
    expect(toques.length, 'las clases on y off y la etiqueta').toBe(3);
    expect(toques.filter((i) => i < ini || i > fin), 'fuera de _pintarBotonModo').toEqual([]);
  });
});
