/**
 * 243 — El tamaño del texto del mapa sale de un solo constructor
 *
 * POR QUE EXISTE
 *
 * El texto del mapa —los nombres de calle de los tres modos y los de los monumentos del Nocturno— crece con el zoom y con la
 * pantalla: una expresión `interpolate` por zoom con las paradas de cada uno (las calles del Satélite y del Nocturno, 11, 14 y
 * 18 px en los zooms 13, 16 y 19; las del Callejero, 9, 11 y 13 px en los zooms 15, 17 y 19; los monumentos, 10 y 13 px en el
 * 15 y el 19), todas multiplicadas por la escala de la pantalla (el lado menor entre 400, acotada de 0,8 a 1,6). La monta un
 * solo constructor para todos, `_tamanoDeTextoDelMapa` (codigo-padre.html), con las paradas de cada uno como dato, al crear el
 * mapa y al cambiar el tamaño de la ventana: con una copia por capa, un cambio de la escala en una no llegaría a la otra. Las
 * capas del Satélite y del Callejero las arma js/estilos-mapa.js con el tamaño que le da el padre (`tamanoTexto`). Y la escala
 * de pantalla es la de los iconos y las polylines: la calcula una sola función de toda la app, `escalaDePantalla()`
 * (js/funciones-mapa.js), que el padre lee por `globalThis.funcionesMapa`.
 *
 *   TM-1  La escala de pantalla se calcula en un solo sitio de la app, en js/funciones-mapa.js; en codigo-padre.html la cota
 *         del texto está una vez, no quedan los constructores de cada capa, y toda línea que da un `'text-size'` lo toma del
 *         constructor; en js/estilos-mapa.js, toda línea que da un `'text-size'` toma el que le pasan. Control: los ficheros
 *         de la app son más de veinte, y las líneas con `'text-size'`, ocho en el padre (las cuatro capas de texto que
 *         escribe él y las cuatro del cambio de tamaño) y dos en js/estilos-mapa.js.
 *   TM-2  El mapa nace con ese tamaño en sus seis capas de texto —las tres de calles del Nocturno, la de monumentos, y las de
 *         nombres del Satélite y del Callejero—, con sus paradas y la escala de la pantalla de la prueba.
 *   TM-3  Al cambiar el tamaño de la ventana, las seis capas reciben el tamaño con la escala nueva, cada una con sus paradas.
 *         Control: la escala nueva no es la de antes.
 *
 * ROJO ANTES QUE VERDE: con un constructor por capa cae TM-1 (la escala de pantalla, también en el padre y dos veces). TM-2
 * y TM-3 pasan con los dos: vigilan que lo que se ve no cambie.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const RAIZ = path.join(__dirname, '..', '..');
const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const PANTALLA = 'Math.min(globalThis.innerWidth || 400, globalThis.innerHeight || 400)';
const COTA = 'Math.max(0.8, Math.min(';
const CALLES = ['calles-texto-mayor', 'calles-texto-menor', 'calles-texto-sendero'];
const PARADAS_CALLES = [[13, 11], [16, 14], [19, 18]];
const PARADAS_MONUMENTOS = [[15, 10], [19, 13]];
const PARADAS_CALLEJERO = [[15, 9], [17, 11], [19, 13]];
// Las capas de nombres del Satélite (con las paradas de las calles) y del Callejero (con las suyas), de js/estilos-mapa.js.
const NOMBRES_IGN = [['satelite-nombres', PARADAS_CALLES], ['callejero-nombres', PARADAS_CALLEJERO]];
const conEscala = (paradas, escala) => ['interpolate', ['linear'], ['zoom'], ...paradas.flatMap(([zoom, px]) => [zoom, px * escala])];

// El padre con el stub de MapLibre, apuntando el estilo con el que crea el mapa (el stub no lo guarda) y cada tamaño de texto
// que pone después. Como el MapLibre de verdad, el mapa encuentra las capas de su estilo (el stub solo conoce las que se
// añaden con addLayer): sin eso, el cambio de tamaño no encontraría ninguna.
async function abrirPadre(page) {
  await page.addInitScript({ path: MAPLIBRE_STUB });
  await page.addInitScript(() => {
    const Original = globalThis.maplibregl.Map;
    globalThis.__tamanosPuestos = [];
    globalThis.maplibregl.Map = function (opciones) {
      globalThis.__estiloDelMapa = opciones?.style ?? null;
      const mapa = new Original(opciones);
      const delEstilo = Object.fromEntries((opciones?.style?.layers || []).map((c) => [c.id, c]));
      const getLayer = mapa.getLayer;
      mapa.getLayer = (id) => getLayer.call(mapa, id) ?? delEstilo[id];
      const setLayoutProperty = mapa.setLayoutProperty;
      mapa.setLayoutProperty = function (id, propiedad, valor) {
        if (propiedad === 'text-size') globalThis.__tamanosPuestos.push({ id, valor });
        return setLayoutProperty.call(mapa, id, propiedad, valor);
      };
      return mapa;
    };
  });
  await injectInitSpy(page);
  await stubCDNResources(page);
  await gotoAndWaitForFase1(page);
  await expect.poll(() => page.evaluate(() => globalThis.__estiloDelMapa != null), { timeout: 30_000, message: 'el padre crea el mapa' }).toBe(true);
}

// La escala de la pantalla de ahora, con la regla del padre: el lado menor entre 400, de 0,8 a 1,6.
const escalaDeLaPantalla = (page) => page.evaluate(() => {
  const vmin = Math.min(globalThis.innerWidth || 400, globalThis.innerHeight || 400);
  return Math.max(0.8, Math.min(vmin / 400, 1.6));
});

test.describe('TM — El tamaño del texto del mapa sale de un solo constructor', () => {
  test('TM-1. La escala de pantalla se calcula en un solo sitio, y todo tamaño de texto sale del constructor', () => {
    // Los ficheros de la app: los html y los js de la raíz y los de js/ (sin js/vendor/, que es MapLibre).
    const app = execFileSync('git', ['ls-files', ':(glob)*.html', ':(glob)*.js', ':(glob)js/*.js'], { cwd: RAIZ, encoding: 'utf8' }).split('\n').filter(Boolean);
    expect(app.length, 'control: los ficheros de la app').toBeGreaterThan(20);
    const conLaEscala = app.filter((f) => fs.readFileSync(path.join(RAIZ, f), 'utf8').includes(PANTALLA));
    expect(conLaEscala, 'la escala de pantalla, solo en funciones-mapa.js').toEqual(['js/funciones-mapa.js']);
    expect(fs.readFileSync(path.join(RAIZ, 'js/funciones-mapa.js'), 'utf8').split(PANTALLA).length - 1, 'y una sola vez').toBe(1);
    const padre = fs.readFileSync(path.join(RAIZ, 'codigo-padre.html'), 'utf8');
    expect(padre.split(COTA).length - 1, 'la cota del texto, una vez').toBe(1);
    expect(padre.includes(`${COTA}globalThis.funcionesMapa.escalaDePantalla(), 1.6))`), 'la cota, sobre la escala de pantalla de funciones-mapa.js').toBe(true);
    expect(/function _calcularTextSize\w+\(/.test(padre), 'sin un constructor por capa').toBe(false);
    const conTamano = padre.split(/\r?\n/).filter((l) => l.includes("'text-size'"));
    expect(conTamano.length, 'control: las cuatro capas de texto del padre y las cuatro del cambio de tamaño').toBe(8);
    expect(conTamano.filter((l) => !l.includes('_tamanoDeTextoDelMapa(')).map((l) => l.trim()), 'tamaños de texto sin el constructor').toEqual([]);
    const enEstilos = fs.readFileSync(path.join(RAIZ, 'js/estilos-mapa.js'), 'utf8').split(/\r?\n/).filter((l) => l.includes("'text-size'"));
    expect(enEstilos.length, 'control: las dos capas de nombres de js/estilos-mapa.js').toBe(2);
    expect(enEstilos.filter((l) => !l.includes("'text-size': tamanoTexto")).map((l) => l.trim()), 'en js/estilos-mapa.js, el tamaño que le pasan').toEqual([]);
  });

  test('TM-2. El mapa nace con el tamaño de texto de cada capa, con su escala', async ({ page }) => {
    await abrirPadre(page);
    const escala = await escalaDeLaPantalla(page);
    const capas = await page.evaluate(() => Object.fromEntries((globalThis.__estiloDelMapa.layers || []).map((c) => [c.id, c.layout?.['text-size'] ?? null])));
    for (const id of CALLES) expect(capas[id], `${id}: las paradas de las calles, con la escala`).toEqual(conEscala(PARADAS_CALLES, escala));
    expect(capas['nocturno-monumentos'], 'nocturno-monumentos: las de los monumentos, con la escala').toEqual(conEscala(PARADAS_MONUMENTOS, escala));
    for (const [id, paradas] of NOMBRES_IGN) expect(capas[id], `${id}: sus paradas, con la escala`).toEqual(conEscala(paradas, escala));
  });

  test('TM-3. Al cambiar el tamaño de la ventana, cada capa recibe su tamaño con la escala nueva', async ({ page }) => {
    await abrirPadre(page);
    const antes = await escalaDeLaPantalla(page);
    await page.setViewportSize({ width: 360, height: 640 });
    const despues = await escalaDeLaPantalla(page);
    expect(despues, 'control: la escala nueva no es la de antes').not.toBe(antes);
    const esperado = Object.fromEntries([
      ...CALLES.map((id) => [id, conEscala(PARADAS_CALLES, despues)]),
      ['nocturno-monumentos', conEscala(PARADAS_MONUMENTOS, despues)],
      ...NOMBRES_IGN.map(([id, paradas]) => [id, conEscala(paradas, despues)]),
    ]);
    // El último tamaño que ha recibido cada capa (el cambio de tamaño se aplica con un retardo de 250 ms).
    await expect.poll(() => page.evaluate(() => Object.fromEntries(globalThis.__tamanosPuestos.map(({ id, valor }) => [id, valor]))), {
      timeout: 10_000, message: 'las cuatro capas reciben el tamaño con la escala nueva',
    }).toEqual(esperado);
  });
});
