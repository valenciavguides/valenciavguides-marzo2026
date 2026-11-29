/**
 * 240 — Los datos de las aventuras pasan sus comprobaciones, con la suite
 *
 * POR QUE EXISTE
 *
 * `tools/verificar-datos-aventuras.js` comprueba la forma de los datos de las siete aventuras: sus módulos, sus campos, sus
 * ids y sus coordenadas, sus audios y sus retos, el índice, la carpeta pública de la demo gratis, los cruces del padre con el
 * mapa y con sus audios, retos, textos y párrafos, y los guiones. Lo lanzaba alguien a mano (`npm run verificar-datos`) o el
 * lanzador de la auditoría, y nada más: unos datos rotos podían esperar en rojo hasta que alguien se acordara. Como el 209
 * con `tools/verificar-rutas.js`, este spec la pasa con la suite, por su `revisar()`.
 *
 *   DA-1  Las comprobaciones de los datos pasan todas, y corren las diecinueve.
 *   DA-2  El instrumento ve lo que dice ver: en una copia de js/ con tres roturas —el id de un audio, un párrafo del inglés y
 *         un «null» en el audio de una fila que no es pre-intro— la comprobación de los cruces canta esas tres y nada más, y
 *         las otras dieciocho siguen en verde.
 *
 * ROJO ANTES QUE VERDE: DA-2 es el rojo, sobre la copia rota; DA-1, el verde, sobre los datos de verdad.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { revisar } = require('../../tools/verificar-datos-aventuras.js');

const RAIZ = path.join(__dirname, '..', '..');
const CRUCES = 'Cada elemento del padre encuentra su audio, su reto y su texto, y cada texto sus párrafos, en cada idioma';

test.describe('DA — Los datos de las aventuras pasan sus comprobaciones', () => {
  test('DA-1. Pasan todas, y corren las diecinueve', async () => {
    const r = await revisar();
    expect(r.fallos.map((f) => `${f.nombre}: ${f.errores.slice(0, 3).join(' | ')}`), 'las comprobaciones en rojo').toEqual([]);
    expect(r.oks.length, 'corren las diecinueve').toBe(19);
  });

  test('DA-2. En una copia rota, los cruces cantan sus tres roturas y nada más', async () => {
    const copia = fs.mkdtempSync(path.join(os.tmpdir(), 'vv-240-'));
    try {
      fs.cpSync(path.join(RAIZ, 'js'), path.join(copia, 'js'), { recursive: true });
      const romper = (rel, viejo, nuevo) => {
        const f = path.join(copia, rel);
        const t = fs.readFileSync(f, 'utf8');
        expect(t.split(viejo).length - 1 !== 1, `${rel} lleva una vez «${viejo}»`).toBe(false);
        fs.writeFileSync(f, t.replace(viejo, nuevo), 'utf8');
      };
      romper('js/audios-aventuras.js', 'id: "audio-Av1-P-1-es",', 'id: "audio-Av1-P-1-es-ROTO",');
      romper('js/aventuras-ID-padre.js', 'texto_id: "txt-intro-es", audio_id: "audio-intro-es", reto_id: "R2-Av1-es" }',
        'texto_id: "txt-intro-es", audio_id: "null", reto_id: "R2-Av1-es" }');
      const fIngles = path.join(copia, 'js', 'parrafos-textos', 'parrafos-texto-ingles.json');
      const ingles = JSON.parse(fs.readFileSync(fIngles, 'utf8'));
      expect(!('233' in ingles), 'al inglés le falta el párrafo 233').toBe(false);
      delete ingles['233'];
      fs.writeFileSync(fIngles, JSON.stringify(ingles), 'utf8');

      const r = await revisar({ raiz: copia });
      expect(r.fallos.map((f) => f.nombre), 'solo los cruces, en rojo').toEqual([CRUCES]);
      expect(r.oks.length, 'las otras dieciocho, en verde').toBe(18);
      const { errores } = r.fallos[0];
      expect(errores, 'el audio que no está').toContain('Aventura1/es/padre-P1: audio_id «audio-Av1-P-1-es» no está en su tabla');
      expect(errores, 'el «null» fuera del pre-intro').toContain('Aventura1/es/padre-intro: audio_id «null» no está en su tabla');
      const delParrafo = errores.filter((e) => /\/en\/.*: el párrafo 233 de txt-.*-en no está en el fichero de su idioma$/.test(e));
      expect(delParrafo.length, 'el párrafo que falta en inglés, en los textos que lo usan').toBeGreaterThan(0);
      expect(errores.length, 'y nada más').toBe(2 + delParrafo.length);
    } finally {
      fs.rmSync(copia, { recursive: true, force: true });
    }
  });
});
