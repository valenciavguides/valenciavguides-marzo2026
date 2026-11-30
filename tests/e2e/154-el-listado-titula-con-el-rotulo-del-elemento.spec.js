/**
 * 154 — El listado de paradas titula cada parada con el rótulo de su elemento
 *
 * POR QUE EXISTE
 *
 * El listado titulaba cada parada con el título de su texto (el de su `texto_id`, que era el título de su audio: «Parada 1:
 * …», la palabra traducida y el nombre en español). Decisión del usuario (puntos 10 y 11): el nombre de un elemento lo
 * compone un solo sitio, js/nombres-en-pantalla.js, en el idioma elegido: una parada, «📌N: nombre». El listado lo pide por
 * el número de punto del elemento; su texto ya no cuenta para el título. Cada puente (un número de mapa que la ruta pasa
 * sin parada propia) lleva el nombre de su referencia, del mismo compositor.
 *
 *   LT-1  En el listado de Aventura1 en español, el rótulo de Av1-P-1 y el de Av1-P-2 salen una vez cada uno.
 *   LT-2  Control: con el `texto_id` de la fila de Av1-P-1 apuntando al texto de Av1-P-2, el listado no cambia: el título
 *         sale del número de punto, no del texto.
 *   LT-3  Cada puente lleva el nombre de su referencia, el del compositor.
 *
 * ROJO ANTES QUE VERDE: con el listado que titulaba por el texto, LT-1 y LT-2 caen («Parada 1: …» en vez del rótulo; el
 * texto cambiado, el título cambiado). LT-3 pasa antes y después: los nombres de esos tres puentes no tienen corrección.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

/** Las filas del listado abierto: su texto (sin «N. ») y su número de mapa (sin «📍»). */
const filasDelListado = (page, { cambiarTextoDeP1 }) => page.evaluate(async (cambiar) => {
  if (cambiar) {
    const { DATOS_PADRE } = await import('./js/aventuras-ID-padre.js');
    const filas = DATOS_PADRE.Aventura1.es.elementosIDpadre;
    filas.find((f) => f.parada_id === 'Av1-P-1').texto_id = filas.find((f) => f.parada_id === 'Av1-P-2').texto_id;
  }
  const ventana = document.getElementById('ventana-listado-paradas-padre');
  if (!ventana || getComputedStyle(ventana).display === 'none') {
    await globalThis.mensajeria.despacharLocal({ tipo: globalThis.TIPOS_MENSAJE.PARADAS.LISTADO_TOGGLE, datos: {} });
  }
  // El texto de la fila, sin la copia que la marquesina le pone detrás si no cabe (spec 248).
  const sinCopia = (caja) => {
    const c = caja.cloneNode(true);
    c.querySelector('.marquesina-copia')?.remove();
    return c.textContent;
  };
  const leer = () => [...document.querySelectorAll('#ventana-listado-paradas-padre .listado-parada-fila')].map((f) => ({
    texto: sinCopia(f.querySelector('.listado-parada-texto')).replace(/^\d+\.\s*/, ''),
    numero: f.querySelector('.listado-parada-pin').textContent.replace(/^📍/, ''),
  }));
  for (let i = 0; i < 50 && leer().length === 0; i++) await new Promise((r) => setTimeout(r, 100));
  return leer();
}, cambiarTextoDeP1);

/** El rótulo de un elemento y el nombre de un punto, del compositor. */
const delCompositor = (page, fn, id) => page.evaluate(async ({ fn, id }) => (await import('/js/nombres-en-pantalla.js'))[fn]('Aventura1', 'es', id), { fn, id });

test.describe('LT — el listado de paradas titula con el rótulo de cada elemento', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
    const ok = await page.evaluate(() => {
      globalThis.aventuraSeleccionada = 'Aventura1';
      globalThis.idiomaSeleccionado = 'es';
      return globalThis.__cargarDatosAventuraDiferidos();
    });
    expect(ok, 'la fase 2 de Aventura1 en español').toBe(true);
  });

  test('LT-1. El rótulo de Av1-P-1 y el de Av1-P-2 salen una vez cada uno', async ({ page }) => {
    const [r1, r2] = [await delCompositor(page, 'rotuloDelElemento', 'Av1-P-1'), await delCompositor(page, 'rotuloDelElemento', 'Av1-P-2')];
    expect(r1, 'Av1-P-1 tiene rótulo').toMatch(/^📌1: /);
    expect(r2, 'Av1-P-2 tiene rótulo').toMatch(/^📌2: /);
    const filas = await filasDelListado(page, { cambiarTextoDeP1: false });
    expect(filas.length, 'el listado tiene filas').toBeGreaterThan(0);
    const veces = (t) => filas.filter((f) => f.texto === t).length;
    expect({ r1: veces(r1), r2: veces(r2) }).toEqual({ r1: 1, r2: 1 });
  });

  test('LT-2. Control: con el texto_id de Av1-P-1 apuntando al de Av1-P-2, el listado no cambia', async ({ page }) => {
    const [r1, r2] = [await delCompositor(page, 'rotuloDelElemento', 'Av1-P-1'), await delCompositor(page, 'rotuloDelElemento', 'Av1-P-2')];
    const filas = await filasDelListado(page, { cambiarTextoDeP1: true });
    const veces = (t) => filas.filter((f) => f.texto === t).length;
    expect({ r1: veces(r1), r2: veces(r2) }, 'el título sale del número de punto, no del texto').toEqual({ r1: 1, r2: 1 });
  });

  // Los puentes de la Aventura1 (medido con la regla de _filasDelRecorrido sobre js/coordenadas-aventuras.js): los números 2,
  // 4 y 22, que la ruta pasa sin parada propia, con sus referencias REF-2, REF-4 y REF-22. Ninguna parada lleva esos números.
  test('LT-3. Cada puente lleva el nombre de su referencia, el del compositor', async ({ page }) => {
    const filas = await filasDelListado(page, { cambiarTextoDeP1: false });
    for (const [numero, ref] of [['2', 'REF-2'], ['4', 'REF-4'], ['22', 'REF-22']]) {
      const delPuente = filas.filter((f) => f.numero === numero);
      expect(delPuente.length, `precondición: el puente del ${numero} sale una vez`).toBe(1);
      expect(delPuente[0].texto, `el puente del ${numero}`).toBe(await delCompositor(page, 'nombreDelPunto', ref));
    }
  });
});
