/**
 * 201 — CACHE_VERSION cuenta todo lo que guarda la precarga, también sus imágenes y sus sonidos (guía §21.1)
 *
 * POR QUE EXISTE
 *
 * CACHE_VERSION (tools/build-sw.js) contaba solo el código —HTML, JS, CSS y JSON—, y la precarga (APP_SHELL de sw.js) guarda
 * también imágenes (los logos, las de los avisos, las de las pantallas del GPS) y los sonidos de los efectos. Cambiar uno de
 * esos ficheros no cambiaba la versión, y un teléfono con la app instalada se quedaba con la copia vieja hasta el siguiente
 * cambio de código.
 *
 *   CV-1  Cada fichero de APP_SHELL cuenta para la versión: o es del shell (ficherosDelShell) o es de lo que la precarga
 *         guarda y no es código (mediaDeLaPrecarga). La lista se lee entera: cada entrada casada.
 *   CV-2  Los bytes de una imagen de la precarga entran en la versión: con otros bytes para esa imagen, el valor sale otro; con
 *         los mismos, el mismo (control).
 *
 * ROJO ANTES QUE VERDE: con el build-sw anterior caen los dos: CV-1 nombra las imágenes y los MP3 de la precarga, y en CV-2
 * la versión no cambia.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '../..');
const buildSw = require('../../tools/build-sw.js');

/** Las entradas de APP_SHELL que son ficheros (sin la raíz), sin la barra inicial; cada una tiene que haber casado. */
function precarga() {
  const sw = fs.readFileSync(path.join(RAIZ, 'sw.js'), 'utf8').replace(/\r\n/g, '\n');
  const lista = /const APP_SHELL = \[([\s\S]*?)\];/.exec(sw)?.[1] ?? '';
  const entradas = [...lista.matchAll(/^\s*'([^']+)'/gm)].map((m) => m[1]);
  expect(entradas.length, 'cada entrada de APP_SHELL se ha leído').toBe((lista.match(/^\s*'/gm) || []).length);
  return { sw, ficheros: entradas.map((e) => e.replace(/^\//, '')).filter((e) => e && !e.endsWith('/')) };
}

test.describe('CV — la versión cuenta todo lo que guarda la precarga', () => {
  test('CV-1. Cada fichero de APP_SHELL cuenta para la versión: del shell o de lo que la precarga guarda y no es código', () => {
    const { sw, ficheros } = precarga();
    expect(ficheros.length, 'APP_SHELL tiene ficheros').toBeGreaterThan(0);
    const cuentan = new Set([
      ...buildSw.ficherosDelShell(),
      ...(typeof buildSw.mediaDeLaPrecarga === 'function' ? buildSw.mediaDeLaPrecarga(sw) : []),
    ]);
    expect(ficheros.filter((f) => !cuentan.has(f)), 'ficheros de APP_SHELL que no cuentan para CACHE_VERSION').toEqual([]);
  });

  test('CV-2. Los bytes de una imagen de la precarga entran en la versión: otros bytes, otro valor; los mismos, el mismo', () => {
    const { ficheros } = precarga();
    const imagen = ficheros.find((f) => /\.(png|jpe?g)$/i.test(f));
    expect(imagen, 'la precarga guarda alguna imagen').toBeTruthy();
    const deVerdad = (ruta) => (fs.existsSync(path.join(RAIZ, ruta)) ? fs.readFileSync(path.join(RAIZ, ruta)) : null);
    const conOtra = (ruta) => (ruta === imagen ? Buffer.from('otros bytes para la imagen') : deVerdad(ruta));
    const base = buildSw.computeCacheVersion({ staged: false, quiet: true, leerMedia: deVerdad });
    expect(buildSw.computeCacheVersion({ staged: false, quiet: true, leerMedia: deVerdad }), 'con los mismos bytes, el mismo valor (control)').toBe(base);
    expect(buildSw.computeCacheVersion({ staged: false, quiet: true, leerMedia: conOtra }), `con otros bytes para ${imagen}, otro valor`).not.toBe(base);
  });
});
