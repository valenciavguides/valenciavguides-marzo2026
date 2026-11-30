/**
 * 242 — Las herramientas leen los datos de js/ de una sola forma
 *
 * POR QUE EXISTE
 *
 * Una herramienta de tools/ que necesita los valores de un módulo de js/ (los datos de las aventuras, las constantes, la
 * configuración) lo carga con `importarModulo` (tools/lib/importar-texto.js): desde su texto, como módulo `data:`, con sus
 * imports relativos resueltos. Vale igual con Node a secas que dentro de un worker de Playwright, y desde el índice de git que
 * desde el disco. Un JSON se lee con `JSON.parse` de su texto. Con cada herramienta a su manera —un `import()` del fichero, un
 * `import` estático, evaluar el texto con `new Function`—, una forma fallaba donde otra no, y en un sitio distinto cada vez.
 * `tools/verificar-lecturas.js` lo mira en cada fichero de tools/, y lo pasan la suite (aquí) y el lanzador de la auditoría.
 *
 *   HE-1  Ningún fichero de tools/, fuera de tools/lib/importar-texto.js, lee los datos de js/ de otra forma: ningún
 *         `import()`, ningún `import` de js/, ningún `require()` de un fichero de js/ que no sea un JSON, ni `new Function`
 *         ni `vm`. Control: lee todos los ficheros de tools/ (más de ochenta), sin dejar ninguno sin leer.
 *   HE-2  `importarModulo` carga un módulo con imports relativos: js/config.js, que importa js/constants.js. Control: su nivel
 *         de log es el `LOG_LEVELS.DEBUG` de las constantes.
 *   HE-3  El instrumento ve lo que dice ver: contra el commit `7f13f8d`, el de antes de unificar, encuentra las dieciséis
 *         lecturas de otra forma, en once ficheros: los `import()` de las seis de auditoría, de verificar-mensajeria, de
 *         imagenes-referencias y de nombres-en-pantalla, los `import` de los dos generadores, el `new Function` de
 *         verificar-totales y el `require()` de un JSON de verificar-datos.
 *
 * ROJO ANTES QUE VERDE: HE-3 es el rojo, medido contra el commit de antes de unificar; HE-1, el verde, sobre el de ahora. Con
 * el ayudante anterior, que no resolvía los imports relativos, cae HE-2.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const { revisar } = require('../../tools/verificar-lecturas.js');
const { importarModulo } = require('../../tools/lib/importar-texto.js');

test.describe('HE — Las herramientas leen los datos de js/ de una sola forma', () => {
  test('HE-1. Ninguna herramienta lee los datos de js/ de otra forma', () => {
    const r = revisar();
    expect(r.ficheros.length, 'control: el censo lee los ficheros de tools/').toBeGreaterThan(80);
    expect(r.sinLeer, 'ficheros que no se pueden leer').toEqual([]);
    expect(r.otras, 'lecturas de js/ de otra forma').toEqual([]);
  });

  test('HE-2. importarModulo carga un módulo con imports relativos', async () => {
    const { CONFIG } = await importarModulo('js/config.js');
    const { LOG_LEVELS } = await importarModulo('js/constants.js');
    expect(typeof LOG_LEVELS.DEBUG, 'las constantes se cargan').toBe('number');
    expect(CONFIG.DEBUG.NIVEL_LOG, 'con el nivel de log de las constantes').toBe(LOG_LEVELS.DEBUG);
  });

  test('HE-3. Contra el commit de antes de unificar, encuentra las dieciséis lecturas de otra forma', () => {
    const r = revisar({ commit: '7f13f8d' });
    expect(r.sinLeer, 'ficheros que no se pueden leer').toEqual([]);
    expect(r.otras).toEqual([
      'tools/auditoria/barrido-constants.cjs:19 import()',
      'tools/auditoria/config-lectores.cjs:5 import()',
      'tools/auditoria/config-lectores2.cjs:5 import()',
      'tools/auditoria/extract-discriminadores.cjs:31 import()',
      'tools/auditoria/extract-mensajes.cjs:65 import()',
      'tools/auditoria/extract-payload.cjs:34 import()',
      'tools/generar-guiones-aventuras.mjs:19 import de ../js/coordenadas-aventuras.js',
      'tools/generar-guiones-aventuras.mjs:20 import de ../js/textos-aventuras.js',
      'tools/generar-guiones-aventuras.mjs:21 import de ../js/indice-aventuras.js',
      'tools/generar-tramos-para-videos.mjs:16 import de ../js/coordenadas-aventuras.js',
      'tools/generar-tramos-para-videos.mjs:17 import de ../js/indice-aventuras.js',
      'tools/imagenes-referencias.js:57 import()',
      'tools/nombres-en-pantalla/generar.cjs:45 import()',
      'tools/verificar-datos-aventuras.js:381 require de js/parrafos-textos',
      'tools/verificar-mensajeria.js:129 import()',
      'tools/verificar-totales-indice.js:47 new Function',
    ]);
  });
});
