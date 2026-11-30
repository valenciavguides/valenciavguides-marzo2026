// Barrido: tokens `CATEGORIA.NOMBRE` entre backticks (o en bloques de código) de GUIA-COMPLETA.md que PARECEN un tipo de mensaje del bus
// (su primer segmento es una categoría de TIPOS_MENSAJE) y que NO son un tipo real de js/constants.js. Imprime el residuo.
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT } = require('./lib.cjs');
const { importarModulo } = require('../lib/importar-texto.js');

(async () => {
  // Los tipos y las categorías del bus, de js/constants.js, de la forma única de tools/ (tools/lib/importar-texto.js).
  const { TIPOS_MENSAJE } = await importarModulo('js/constants.js');
  const tipos = new Set();
  const categorias = new Set(Object.keys(TIPOS_MENSAJE));
  const recoger = (o) => {
    for (const v of Object.values(o)) {
      if (typeof v === 'string') { if (/^[A-Z][A-Z0-9_]*(\.[A-Z][A-Z0-9_]*)*$/.test(v) || /^VV:/.test(v)) tipos.add(v); }
      else if (v && typeof v === 'object') recoger(v);
    }
  };
  recoger(TIPOS_MENSAJE);
  console.log(`TIPOS_MENSAJE: ${tipos.size} valores, ${categorias.size} categorías (${[...categorias].join(', ')})`);

  const guia = fs.readFileSync(path.join(ROOT, 'docs/GUIA-COMPLETA.md'), 'utf8').split(/\r?\n/);
  const re = /(?<![\w.])([A-Z][A-Z0-9_]+(?:\.[A-Z][A-Z0-9_]+)+)(?![\w(])/g;
  const desconocidos = new Map(); // token -> [líneas]
  const prefijos = new Set();
  for (const t of tipos) { const seg = t.split('.'); for (let i = 1; i < seg.length; i++) prefijos.add(seg.slice(0, i).join('.')); }
  let dentroDeCodigoDeOtroLenguaje = false;
  guia.forEach((l, i) => {
    if (/^```/.test(l)) { dentroDeCodigoDeOtroLenguaje = !dentroDeCodigoDeOtroLenguaje; }
    let m;
    while ((m = re.exec(l)) !== null) {
      const tok = m[1];
      const cat = tok.split('.')[0];
      if (!categorias.has(cat)) continue;
      if (tipos.has(tok) || prefijos.has(tok)) continue;
      // `X.*`: comodín de categoría
      if (l.slice(m.index + tok.length).startsWith('.*') || l.slice(m.index + tok.length).startsWith('*')) continue;
      if (!desconocidos.has(tok)) desconocidos.set(tok, []);
      desconocidos.get(tok).push(i + 1);
    }
  });
  const filas = [...desconocidos.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  console.log(`\nTokens con forma de tipo del bus que NO son un tipo de constants.js: ${filas.length}\n`);
  for (const [tok, ls] of filas) console.log(`${tok.padEnd(46)} ${ls.length}× en L${ls.slice(0, 6).join(', L')}${ls.length > 6 ? '…' : ''}`);
})().catch((e) => { console.error('[tipos-citados] error inesperado:', e); process.exit(1); });
