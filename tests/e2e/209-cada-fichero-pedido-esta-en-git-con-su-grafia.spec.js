/**
 * 209 — Cada fichero que pide la aplicación está en git con su grafía exacta
 *
 * POR QUE EXISTE
 *
 * GitHub Pages sirve cada fichero con el nombre que tiene en git y distingue mayúsculas. El disco de Windows no las
 * distingue, ni el servidor local con el que corren los specs: una foto con otra grafía se ve en todas las pruebas y,
 * publicada, sale rota (la de la calle del Muro de Santa Ana, en la ventana de la imagen de hijo2). Ninguna prueba en el
 * navegador lo puede ver, así que este spec lee el repositorio: `tools/verificar-rutas.js` compara cada ruta que pide la
 * aplicación —las escritas tal cual, las montadas con una variable (con la tabla de cada sitio), lo que carga cada página
 * y la precarga del service worker— con los nombres del índice de git, y aquí se exige que no quede ninguna mal.
 *
 *   RU-1  Ninguna ruta que pide la aplicación tiene otra grafía en git, y ninguna falta.
 *   RU-2  Cada sitio que monta una ruta con una variable tiene su tabla, cada tabla casa con su sitio, y todo se ha leído:
 *         una ruta montada nueva no queda sin comprobar.
 *   RU-3  El instrumento ve lo que dice ver: contra el commit publicado `a4cf5a5`, con 29 fotos de otra grafía en git,
 *         las encuentra todas, entre ellas la del Muro de Santa Ana.
 *
 * ROJO ANTES QUE VERDE: RU-3 es el rojo, medido contra el commit que estaba publicado cuando el usuario vio la foto rota.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const { revisar } = require('../../tools/verificar-rutas.js');

test.describe('RU — Cada fichero que pide la aplicación está en git con su grafía exacta', () => {
  test('RU-1. Ninguna ruta pedida tiene otra grafía en git, y ninguna falta', () => {
    const r = revisar();
    expect(r.rutas, 'se han leído las rutas').toBeGreaterThan(500);
    expect(r.otraGrafia, 'con otra grafía en git (404 en Pages)').toEqual([]);
    expect(r.faltan, 'que no están en git').toEqual([]);
  });

  test('RU-2. Cada ruta montada tiene su tabla, y todo se ha leído', () => {
    const r = revisar();
    expect(r.montadas, 'se han encontrado los sitios que montan una ruta').toBeGreaterThan(5);
    expect(r.sinTabla, 'sitios que montan una ruta sin tabla en tools/verificar-rutas.js').toEqual([]);
    expect(r.tablasSinSitio, 'tablas que no casan con su sitio').toEqual([]);
    expect(r.sinParsear, 'ficheros o bloques sin leer').toEqual([]);
  });

  test('RU-3. Contra el commit publicado con fotos de otra grafía, las encuentra', () => {
    const r = revisar({ commit: 'a4cf5a5' });
    expect(r.otraGrafia.length, 'las 29 fotos con otra grafía en git').toBe(29);
    expect(r.otraGrafia.some((x) => x.startsWith('imagenes/imagenes-aventuras/calle_muro_santa_ana.jpg ')), 'la del Muro de Santa Ana').toBe(true);
  });
});
