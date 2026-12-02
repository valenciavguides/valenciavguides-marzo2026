/**
 * 271 — Cada carácter de los textos de la PWA, en la fuente que le toca
 *
 * POR QUE EXISTE
 *
 * Las fuentes van dentro de la PWA (css/fuentes/, las recorta tools/build-fuentes.js de sus originales): los títulos en
 * Lexend y el texto en Atkinson Hyperlegible, que solo tienen letras latinas; el ruso y el ucraniano en Noto Sans; el
 * japonés y el chino en Noto Sans JP y Noto Sans SC, recortadas a los caracteres de los textos. Un carácter que no está en
 * su fuente sale en la del aparato, o como un hueco. Este spec lee los textos y las fuentes, por su cuenta: define cada
 * escritura con las propiedades de Unicode, no con los rangos de la herramienta.
 *
 *   FC-1  Cada letra latina de los textos está en Lexend, en Atkinson normal y en Atkinson negrita; y la flecha de los
 *         banners de los tramos (→), con ▶ ◀ ▲, en Noto Sans Math (no la tienen Lexend, Atkinson ni Noto Sans: sale de
 *         ella, la última de cada lista de fuentes).
 *   FC-2  Cada letra cirílica (ruso y ucraniano) está en Noto Sans (cirílico).
 *   FC-3  Cada carácter chino o japonés (ideogramas, hiragana y katakana) está en Noto Sans JP o en Noto Sans SC (cada
 *         idioma pone la suya primero y la otra detrás: Noto Sans JP no tiene los ideogramas propios del chino
 *         simplificado), y el hiragana y el katakana, en Noto Sans JP.
 *   FC-4  Junto a cada fuente, su licencia (SIL OFL 1.1).
 *
 * Imprime los caracteres que faltan. Control: los textos tienen letras de las tres escrituras.
 *
 * ROJO ANTES QUE VERDE: sin css/fuentes/ caen los cuatro; con las de chino y japonés recortadas a los textos de antes de
 * un carácter nuevo, cae FC-3 con ese carácter.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '..', '..');
const FUENTES = path.join(RAIZ, 'css', 'fuentes');

/** Los textos de la PWA: los .js, .json y .html de la raíz, de js/ (sin js/vendor/) y de publico/, en una cadena. */
function textos() {
  let todo = '';
  (function recorrer(dir) {
    for (const e of fs.readdirSync(path.join(RAIZ, dir), { withFileTypes: true })) {
      const rel = dir ? `${dir}/${e.name}` : e.name;
      if (e.isDirectory()) {
        if (dir ? rel !== 'js/vendor' : ['js', 'publico'].includes(e.name)) recorrer(rel);
      } else if (/\.(js|json|html)$/.test(e.name)) {
        todo += fs.readFileSync(path.join(RAIZ, rel), 'utf8');
      }
    }
  })('');
  return todo;
}

/** Los caracteres de `texto` que casan con `patron`, sin repetir. */
const distintos = (texto, patron) => [...new Set(texto.match(patron) || [])];

/** Los caracteres que tiene dibujados una fuente de css/fuentes/ (su tabla cmap, leída con HarfBuzz). */
async function caracteresDe(fichero) {
  const fontverter = require(require.resolve('fontverter', { paths: [require.resolve('subset-font')] }));
  const hb = await import('harfbuzzjs');
  const sfnt = await fontverter.convert(fs.readFileSync(path.join(FUENTES, fichero)), 'truetype');
  const cara = new hb.Face(new hb.Blob(sfnt));
  return new Set(cara.collectUnicodes());
}

async function faltanEn(fichero, caracteres) {
  const tiene = await caracteresDe(fichero);
  return caracteres.filter((c) => !tiene.has(c.codePointAt(0)));
}

test.describe('FC — Cada carácter de los textos, en su fuente', () => {
  const TEXTO = textos();

  test('FC-1. Las letras latinas (y la flecha de los tramos), en Lexend y en Atkinson normal y negrita', async () => {
    const latinas = distintos(TEXTO, /\p{Script=Latin}/gu);
    expect(latinas.length, 'control: los textos tienen letras latinas').toBeGreaterThan(50);
    for (const f of ['lexend.woff2', 'atkinson-normal.woff2', 'atkinson-negrita.woff2']) {
      expect(await faltanEn(f, latinas), `${f}: las letras latinas que le faltan`).toEqual([]);
    }
    expect(await faltanEn('noto-sans-simbolos.woff2', ['→', '←', '↔', '↺', '▶', '◀', '▲']), 'la flecha de los tramos y los símbolos, en Noto Sans Math').toEqual([]);
  });

  test('FC-2. Las letras cirílicas, en Noto Sans (cirílico)', async () => {
    const cirilicas = distintos(TEXTO, /\p{Script=Cyrillic}/gu);
    expect(cirilicas.length, 'control: los textos tienen ruso y ucraniano').toBeGreaterThan(30);
    expect(await faltanEn('noto-sans-cirilico.woff2', cirilicas), 'las letras cirílicas que le faltan').toEqual([]);
  });

  test('FC-3. Los caracteres chinos y japoneses, en Noto Sans JP y en Noto Sans SC', async () => {
    const cjk = distintos(TEXTO, /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/gu);
    expect(cjk.length, 'control: los textos tienen chino y japonés').toBeGreaterThan(1000);
    const jp = await caracteresDe('noto-sans-jp.woff2');
    const sc = await caracteresDe('noto-sans-sc.woff2');
    expect(cjk.filter((c) => !jp.has(c.codePointAt(0)) && !sc.has(c.codePointAt(0))), 'en ninguna de las dos').toEqual([]);
    const kana = distintos(TEXTO, /[\p{Script=Hiragana}\p{Script=Katakana}]/gu);
    expect(kana.length, 'control: los textos tienen hiragana y katakana').toBeGreaterThan(50);
    expect(kana.filter((c) => !jp.has(c.codePointAt(0))), 'el hiragana y el katakana que le faltan a Noto Sans JP').toEqual([]);
  });

  test('FC-4. Junto a cada fuente, su licencia SIL OFL 1.1', () => {
    for (const lic of ['OFL-Lexend.txt', 'OFL-Atkinson.txt', 'OFL-NotoSans.txt', 'OFL-NotoSansJP.txt', 'OFL-NotoSansSC.txt', 'OFL-NotoSansMath.txt']) {
      const p = path.join(FUENTES, lic);
      expect(fs.existsSync(p), `${lic}: está`).toBe(true);
      expect(fs.readFileSync(p, 'utf8'), `${lic}: es la OFL 1.1`).toContain('SIL OPEN FONT LICENSE Version 1.1');
    }
  });
});
