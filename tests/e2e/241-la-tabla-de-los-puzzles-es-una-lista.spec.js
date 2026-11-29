/**
 * 241 — La tabla de los puzzles es una lista
 *
 * POR QUE EXISTE
 *
 * Un puzzle es un reto como los demás: está en js/retos-aventuras.js, en cada aventura e idioma, con su número y su id, y en
 * vez de pregunta y opciones lleva la página que lo enseña (`src: 'puzzle.html?id=<su id>'`). Su imagen va aparte, en
 * js/puzzles-aventuras.js, la misma para todas las aventuras e idiomas: la lista de los puzzles, `[{ id, imagen }]`, sin
 * grupos ni claves con el nombre de un fichero. Al enseñarse el reto, el padre le añade su imagen (`cargarRetoParaMostrar`,
 * js/data-loader.js) y hijo4 se la pasa a puzzle.html en la dirección; sin ella, el puzzle no se puede montar.
 *
 *   PZ-1  `PUZZLES_AVENTURAS` es la lista de los puzzles: cada uno, `{ id, imagen }`, sin ids repetidos.
 *   PZ-2  Cada reto de puzzle de la Aventura1, preparado para enseñarse, lleva su imagen y su página lo pide por su id.
 *         Control: son los seis de la Aventura1 en español.
 *
 * ROJO ANTES QUE VERDE: con la tabla dentro de un grupo y de la clave de un fichero cae PZ-1. PZ-2 pasa con las dos formas:
 * vigila que el puzzle siga llegando con su imagen.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

test.describe('PZ — La tabla de los puzzles es una lista', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
  });

  test('PZ-1. La tabla de los puzzles es la lista de { id, imagen }', async ({ page }) => {
    const r = await page.evaluate(async () => {
      const { PUZZLES_AVENTURAS } = await import('/js/puzzles-aventuras.js');
      const lista = Array.isArray(PUZZLES_AVENTURAS) ? PUZZLES_AVENTURAS : null;
      return {
        esLista: lista !== null,
        total: lista?.length ?? 0,
        formas: [...new Set((lista || []).map((p) => Object.keys(p).sort().join(',')))],
        repetidos: (lista || []).length - new Set((lista || []).map((p) => p.id)).size,
      };
    });
    expect(r.esLista, 'es una lista').toBe(true);
    expect(r.total, 'con los puzzles').toBeGreaterThan(0);
    expect(r.formas, 'cada uno, { id, imagen }').toEqual(['id,imagen']);
    expect(r.repetidos, 'sin ids repetidos').toBe(0);
  });

  test('PZ-2. Cada reto de puzzle, preparado para enseñarse, lleva la imagen de su puzzle', async ({ page }) => {
    const retos = await page.evaluate(async () => {
      const dl = await import('/js/data-loader.js');
      const delIdioma = await dl.cargarRetos('Aventura1', 'es');
      const ids = delIdioma.filter((r) => r.tipo === 'puzzle').map((r) => r.id);
      return Promise.all(ids.map(async (id) => {
        const r = await dl.cargarRetoParaMostrar('Aventura1', 'es', id);
        return { id, src: r?.src ?? null, imagen: r?.imagenPuzzle ?? null };
      }));
    });
    expect(retos.length, 'control: los seis retos de puzzle de la Aventura1 en español').toBe(6);
    expect(retos.filter((r) => r.src !== `puzzle.html?id=${r.id}`).map((r) => `${r.id}: ${r.src}`), 'su página lo pide por su id').toEqual([]);
    expect(retos.filter((r) => typeof r.imagen !== 'string' || !/^imagenes\/.+\.(jpe?g|png)$/i.test(r.imagen)).map((r) => `${r.id}: ${r.imagen}`), 'con la imagen de su puzzle').toEqual([]);
  });
});
