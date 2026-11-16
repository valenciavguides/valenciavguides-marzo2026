'use strict';
/**
 * descargas.cjs — el censo de lo que la app pide a la red, sitio por sitio: el punto de partida del EJE 31 de la auditoría
 * (guía §36.31, lo que el usuario pide y no llega).
 *
 * Un SITIO es una llamada que pide algo a la red, escrita en una página o en un módulo de la app: `fetch`, `import()`,
 * `new Image()`, un `.src =` o `setAttribute('src', …)`; las utilidades que piden con plazo y reintentos (`pedirConReintentos`,
 * `pedirJson`, `importarConReintentos`); y la API de `js/data-loader.js` (`cargarCoordenadas`, `cargarTextos`, `cargarRetos`,
 * `cargarRetoParaMostrar`, `cargarAudios`, `cargarIndice`, y `cargarPuzzle` con sus dos argumentos: la de la selección, con
 * el mismo nombre, no lleva ninguno). Lo que está DENTRO de la infraestructura —el bus (`js/mensajeria.js`), las utilidades
 * de `js/utils.js`, `js/data-loader.js` y `js/api-client.js`— no es un sitio: sus llamadores lo son.
 *
 * Cada sitio sale con su cobertura:
 *
 *   conseguir     está dentro de lo que se pasa a `conseguir` (o `_conseguir`) como segundo argumento; o dentro de una función
 *                 del MISMO fichero a la que se llega desde ahí (se imprime la cadena); o dentro del argumento con que se llama
 *                 a una función que reenvía ese parámetro a `conseguir` (el `importar` de `abrirModalTexto` en hijo6);
 *   de fondo      lleva `deFondo: true` (o `deFondo` con una variable, y se dice);
 *   SIN CLASIFICAR  ninguna de las dos: se lee el sitio y se clasifica a mano —lo apunta su propio `onerror` con
 *                 `apuntarFalta`, es el arranque (el vigilante del padre), es un módulo que no hace falta para arrancar y
 *                 tiene un respaldo ruidoso, es diagnóstico, o es un hueco de la regla de §31.1—.
 *
 * La cadena no cruza ficheros: dos funciones con el mismo nombre en ficheros distintos son dos funciones (la sobreaproximación
 * por nombre daba por cubiertos sitios que no lo están, que es el error que esconde un hueco). Un sitio que no sale no está
 * demostrado que no exista: el censo ve las llamadas por su nombre, no una petición hecha por un alias ni por clave
 * computada. Lee con acorn (tools/lib/analisis-js.js) las páginas de la raíz y los `js/*.js` (sin los módulos de datos, sin
 * `vendor/` y sin el servidor) e imprime su residuo: los bloques que no parsea.
 *
 *   node tools/estudio-caminos/descargas.cjs              el censo entero
 *   node tools/estudio-caminos/descargas.cjs --sin        solo los sitios sin clasificar
 */
const L = require('../lib/analisis-js');

const SOLO_SIN = process.argv.includes('--sin');
const INFRAESTRUCTURA = new Set(['js/mensajeria.js', 'js/utils.js', 'js/data-loader.js', 'js/api-client.js']);
const UTILIDADES = new Set(['fetch', 'pedirConReintentos', 'pedirJson', 'importarConReintentos']);
const DATA_LOADER = new Set(['cargarCoordenadas', 'cargarTextos', 'cargarRetos', 'cargarRetoParaMostrar', 'cargarAudios', 'cargarIndice']);
const CONSEGUIR = /(^|\.)_?conseguir$/;

const esFuncion = (n) => n.type === 'FunctionDeclaration' || n.type === 'FunctionExpression' || n.type === 'ArrowFunctionExpression';
const nombreDeLlamada = (callee) => { const r = L.rutaDe(callee.type === 'ChainExpression' ? callee.expression : callee); return r ? r[r.length - 1] : null; };
function nombreDeFuncion(nodo, padre) {
  if (nodo.id && nodo.id.name) return nodo.id.name;
  if (!padre) return null;
  if (padre.type === 'VariableDeclarator' && padre.id.type === 'Identifier') return padre.id.name;
  if ((padre.type === 'Property' || padre.type === 'MethodDefinition') && padre.key && !padre.computed) return padre.key.name || padre.key.value;
  if (padre.type === 'AssignmentExpression' && padre.left.type === 'MemberExpression' && !padre.left.computed) return padre.left.property.name;
  if (padre.type === 'AssignmentExpression' && padre.left.type === 'Identifier') return padre.left.name;
  return null;
}
/** La función con nombre más cercana que contiene el nodo (sus `padres`), con sus parámetros. */
function contenedora(padres) {
  for (let k = padres.length - 1; k >= 0; k--) {
    if (!esFuncion(padres[k])) continue;
    const nombre = nombreDeFuncion(padres[k], padres[k - 1]);
    if (nombre) return { nombre, nodo: padres[k] };
  }
  return null;
}
const dentro = (n, a) => a && n.start >= a.start && n.end <= a.end;
const esConseguir = (c) => c.type === 'CallExpression' && CONSEGUIR.test(L.textoDe(c.callee.type === 'ChainExpression' ? c.callee.expression : c.callee));

const sitios = [];
const residuo = [];
const ficheros = [...L.paginas(), ...L.modulos({ conDatos: false })];
for (const rel of ficheros) {
  const asts = [];
  for (const { code, lineaBase } of L.bloques(rel)) {
    const p = L.parsear(code);
    if (!p) { residuo.push(`${rel}: el bloque de la línea ${lineaBase + 1} no parsea`); continue; }
    asts.push({ ast: p.ast, lineaBase });
  }
  // Primera pasada, por fichero: (a) los rangos que van a conseguir; (b) a quién llama cada función del fichero; (c) las
  // funciones que reenvían uno de sus parámetros a conseguir.
  const rangosConseguir = [];   // { inicio, fin, desde }
  const llamadasDe = new Map(); // función del fichero → nombres a los que llama
  const definidas = new Set();
  const reenvian = new Map();   // función → índice del parámetro que acaba en conseguir
  for (const { ast, lineaBase } of asts) {
    L.recorrer(ast, (n, padres) => {
      if (esFuncion(n)) { const nombre = nombreDeFuncion(n, padres[padres.length - 1]); if (nombre) definidas.add(nombre); }
      if (n.type !== 'CallExpression') return;
      const llamado = nombreDeLlamada(n.callee);
      const cont = contenedora(padres);
      if (llamado && cont) { if (!llamadasDe.has(cont.nombre)) llamadasDe.set(cont.nombre, new Set()); llamadasDe.get(cont.nombre).add(llamado); }
      if (esConseguir(n) && n.arguments[1]) {
        const a = n.arguments[1];
        rangosConseguir.push({ inicio: a.start, fin: a.end, desde: `${rel}:${n.loc.start.line + lineaBase}`, nodo: a });
        if (a.type === 'Identifier' && cont) {
          const k = cont.nodo.params.findIndex((p) => p.type === 'Identifier' && p.name === a.name);
          if (k >= 0) reenvian.set(cont.nombre, k);
        }
      }
    });
  }
  // Los argumentos con que se llama a una función que los reenvía a conseguir también van a conseguir.
  for (const { ast, lineaBase } of asts) {
    L.recorrer(ast, (n) => {
      if (n.type !== 'CallExpression') return;
      const llamado = nombreDeLlamada(n.callee);
      if (!reenvian.has(llamado)) return;
      const a = n.arguments[reenvian.get(llamado)];
      if (a) rangosConseguir.push({ inicio: a.start, fin: a.end, desde: `${rel}:${n.loc.start.line + lineaBase} (por ${llamado})`, nodo: a });
    });
  }
  // Las funciones del fichero a las que se llega desde un rango de conseguir, con su cadena.
  const cadenas = new Map();
  const cola = [];
  for (const { ast } of asts) {
    L.recorrer(ast, (n) => {
      if (n.type !== 'CallExpression') return;
      const llamado = nombreDeLlamada(n.callee);
      if (!llamado || !definidas.has(llamado) || cadenas.has(llamado)) return;
      const r = rangosConseguir.find((x) => n.start >= x.inicio && n.end <= x.fin);
      if (r) { cadenas.set(llamado, { cadena: [llamado], desde: r.desde }); cola.push(llamado); }
    });
  }
  while (cola.length) {
    const actual = cola.shift();
    for (const siguiente of llamadasDe.get(actual) || []) {
      if (!definidas.has(siguiente) || cadenas.has(siguiente)) continue;
      cadenas.set(siguiente, { cadena: [...cadenas.get(actual).cadena, siguiente], desde: cadenas.get(actual).desde });
      cola.push(siguiente);
    }
  }
  if (INFRAESTRUCTURA.has(rel)) continue;
  // Segunda pasada: los sitios.
  for (const { ast, lineaBase } of asts) {
    L.recorrer(ast, (n, padres) => {
      let que = null;
      if (n.type === 'CallExpression') {
        const nombre = nombreDeLlamada(n.callee);
        if (UTILIDADES.has(nombre) || DATA_LOADER.has(nombre) || (nombre === 'cargarPuzzle' && n.arguments.length === 2)) que = `${nombre}()`;
        else if (nombre === 'setAttribute' && n.arguments[0] && n.arguments[0].type === 'Literal' && n.arguments[0].value === 'src') que = "setAttribute('src')";
      } else if (n.type === 'ImportExpression') que = 'import()';
      else if (n.type === 'NewExpression' && n.callee.type === 'Identifier' && n.callee.name === 'Image') que = 'new Image()';
      else if (n.type === 'AssignmentExpression' && n.left.type === 'MemberExpression' && !n.left.computed && n.left.property.name === 'src') que = `${L.textoDe(n.left)} =`;
      if (!que) return;
      const linea = n.loc.start.line + lineaBase;
      const cont = contenedora(padres);
      const marcas = [];
      if (n.type === 'CallExpression') {
        for (const a of n.arguments) {
          if (a.type !== 'ObjectExpression') continue;
          for (const pr of a.properties) {
            if (pr.type === 'Property' && !pr.computed && (pr.key.name || pr.key.value) === 'deFondo') {
              marcas.push(pr.value.type === 'Literal' && pr.value.value === true ? 'de fondo' : 'de fondo (según una variable)');
            }
          }
        }
      }
      const r = rangosConseguir.find((x) => n.start >= x.inicio && n.end <= x.fin);
      if (r) marcas.push(`conseguir (${r.desde})`);
      else if (cont && cadenas.has(cont.nombre)) marcas.push(`conseguir, por ${cadenas.get(cont.nombre).cadena.join(' → ')} (${cadenas.get(cont.nombre).desde})`);
      sitios.push({ rel, linea, que, cont: cont ? cont.nombre : null, cobertura: marcas.length ? marcas.join('; ') : 'SIN CLASIFICAR' });
    });
  }
}

let sinClasificar = 0;
const porFichero = new Map();
for (const s of sitios) {
  if (s.cobertura === 'SIN CLASIFICAR') sinClasificar++;
  else if (SOLO_SIN) continue;
  if (!porFichero.has(s.rel)) porFichero.set(s.rel, []);
  porFichero.get(s.rel).push(s);
}
for (const [rel, lista] of porFichero) {
  console.log(`\n## ${rel}`);
  for (const s of lista) console.log(`  ${String(s.linea).padStart(5)}  ${s.que.padEnd(34)} ${s.cont ? `en ${s.cont}` : 'fuera de una función con nombre'} — ${s.cobertura}`);
}
console.log(`\nsitios: ${sitios.length}; sin clasificar: ${sinClasificar}`);
console.log(`residuo (bloques sin parsear): ${residuo.length ? residuo.join('; ') : 'ninguno'}`);
