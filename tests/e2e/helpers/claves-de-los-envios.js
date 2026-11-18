/**
 * claves-de-los-envios.js — las claves del `datos` de cada envío de la aplicación, leídas con el parser (acorn), no con un
 * patrón: cada objeto `{ tipo, datos }` y cada llamada posicional `(TIPOS_MENSAJE.X, {…})` de las páginas de la raíz y de
 * `js/` (sin los módulos de datos). Si `datos` es una variable, se toman las claves de sus declaraciones con un objeto en el
 * mismo bloque; lo que no se puede resolver se devuelve aparte, para que quien lo use lo mire (un recuento dice lo que dejó
 * sin casar).
 *
 * `leer(rel)` da el texto de un fichero: por defecto, el del disco; se le puede pasar otro (el de un commit anterior, para
 * validar un spec contra el código que tiene que hacerle caer).
 */
'use strict';

const path = require('path');
const A = require(path.join(__dirname, '..', '..', '..', 'tools', 'lib', 'analisis-js.js'));

const clavesDe = (obj) => obj.properties.map((p) => (p.type === 'SpreadElement' ? `...${A.textoDe(p.argument)}` : (p.key && (p.key.name || p.key.value)) || '?'));
const tipoTexto = (n) => (n.type === 'Literal' ? JSON.stringify(n.value)
  : n.type === 'ConditionalExpression' ? `${A.textoDe(n.consequent)} | ${A.textoDe(n.alternate)}` : A.textoDe(n));

/** @returns {{ envios: { rel: string, linea: number, tipo: string, claves: string[] }[], sinCasar: string[] }} */
function clavesDeLosEnvios(leer = A.leer) {
  const envios = [];
  const sinCasar = [];
  for (const rel of [...A.paginas(), ...A.modulos({ conDatos: false })]) {
    let src;
    try { src = leer(rel); } catch { continue; }
    for (const b of A.bloques(rel, src)) {
      const p = A.parsear(b.code);
      if (!p) { sinCasar.push(`${rel}: un bloque que no se puede parsear`); continue; }
      const linea = (n) => b.lineaBase + b.code.slice(0, n.start).split('\n').length;
      const objetos = new Map();
      A.recorrer(p.ast, (n) => {
        if (n.type === 'VariableDeclarator' && n.id.type === 'Identifier' && n.init && n.init.type === 'ObjectExpression') {
          if (!objetos.has(n.id.name)) objetos.set(n.id.name, []);
          objetos.get(n.id.name).push(n.init);
        }
      });
      A.recorrer(p.ast, (n) => {
        if (n.type === 'ObjectExpression') {
          const tipo = n.properties.find((q) => q.type === 'Property' && (q.key.name || q.key.value) === 'tipo');
          const datos = n.properties.find((q) => q.type === 'Property' && (q.key.name || q.key.value) === 'datos');
          if (!tipo || !datos) return;
          const t = tipoTexto(tipo.value);
          if (!/TIPOS_MENSAJE|NAVEGACION|RETO|AUDIO|SISTEMA|CONTROL|UI|DATOS|SELECCION|GPS/.test(t)) return;
          const v = datos.value;
          if (v.type === 'ObjectExpression') envios.push({ rel, linea: linea(n), tipo: t, claves: clavesDe(v) });
          else if (v.type === 'Identifier' && objetos.has(v.name)) envios.push({ rel, linea: linea(n), tipo: t, claves: objetos.get(v.name).flatMap((o) => clavesDe(o)) });
          else sinCasar.push(`${rel}: ${t}, datos = ${v.type === 'Identifier' ? v.name : v.type}`);
        }
        if (n.type === 'CallExpression') {
          for (let i = 0; i < n.arguments.length - 1; i++) {
            const t = A.textoDe(n.arguments[i]);
            if (/^TIPOS_MENSAJE/.test(t) && n.arguments[i + 1].type === 'ObjectExpression') envios.push({ rel, linea: linea(n), tipo: t, claves: clavesDe(n.arguments[i + 1]) });
          }
        }
      });
    }
  }
  return { envios, sinCasar };
}

module.exports = { clavesDeLosEnvios };
