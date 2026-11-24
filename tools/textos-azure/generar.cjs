#!/usr/bin/env node
/**
 * generar.cjs — los Word para producir los audios narrados con Azure (texto a voz): uno por idioma, en docs/textos-azure/
 * (fuera de git: es el texto de pago en cada idioma y el repositorio es público).
 *
 *   node tools/textos-azure/generar.cjs <idioma>               escribe <idioma>_parrafos_ordenados_fonetica.docx
 *   node tools/textos-azure/generar.cjs <idioma> --prueba      escribe <idioma>_prueba_pronunciacion.docx
 *   node tools/textos-azure/generar.cjs <idioma> --terminos    lista los términos que marca, sin escribir
 *   node tools/textos-azure/generar.cjs <idioma> --comprobar   monta y comprueba todo sin escribir; sale con 1 si algo falla
 *   Un flag que no conoce lo para con error, sin hacer nada (tools/lib/argumentos.js). <idioma>: los de CONF.
 *
 * QUÉ ESCRIBE (GUIA-COMPLETA §12, «Cómo se producen los audios narrados»)
 *
 * Cada párrafo de js/parrafos-textos/parrafos-texto-<idioma>.json, en el orden de docs/aventuras_ordenado/
 * parrafos_ordenados.md, en dos líneas: la referencia («2-B (Av2) Hombre»: clave, aventuras en que sale o NULL, voz) y el
 * SSML entero para pegar en el editor SSML de Azure. Un audio por párrafo.
 *
 * POR QUÉ CADA REGLA (lo que el usuario oyó en las pruebas)
 *
 * - En los idiomas que no son el español, los nombres en español van con <lang xml:lang="es-ES"> SIN fonemas, en una sola
 *   voz multilingüe: con fonemas AFI la voz solo tiene sus propios sonidos (la inglesa no tiene la «r», la «j» ni la «ñ»
 *   españolas) y sonaba forzado; con otra voz para el nombre la entonación se cortaba. <lang> solo lo admiten las voces
 *   multilingües (Microsoft, «Adjust speaking languages»).
 * - El valenciano también en es-ES: en catalán (ca-ES) sonaba «con acento catalán».
 * - La primera vez que sale un nombre en cada párrafo, su traducción en aposición («…the Palacio Arzobispal, the
 *   Archbishop's Palace»), solo donde ayuda (calle, plaza, puente…) y sin palabras que no estén en el texto: el texto de la
 *   app se queda con el nombre en español para que el visitante encuentre la placa. Tabla por idioma: datos/glosas-<idioma>.tsv.
 * - El español: la voz lee el castellano sin ayuda; fonemas solo en lo valenciano (docs/fonetica.md, adaptado a los
 *   sonidos de es-ES, datos/fonemas-es-ES.txt: un sonido ajeno y Azure rechaza el SSML entero).
 * - Todos los idiomas: velocidad al 90 % («la velocidad ideal en todos los idiomas»), 300 ms más entre frases y 250 ms en
 *   las comas, y una pausa corta entre «number/número» y el número de mapa.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { argumentosConocidos } = require('../lib/argumentos.js');
const { leerGlosario, apos } = require('./glosario.cjs');

const REPO = path.resolve(__dirname, '..', '..');
const DATOS = path.join(__dirname, 'datos');
const SALIDA = path.join(REPO, 'docs', 'textos-azure');

// Un idioma, su voz de hombre y de mujer (las del usuario se cambian luego con Buscar y reemplazar), cómo se dice el logo y
// cómo marca la pronunciación. Las voces de los idiomas con <lang> tienen que ser multilingües.
const CONF = {
    espanol: { locale: 'es-ES', variante: 'fonema', nombre: 'Español', logo: 'Guías de Valencia',
        voz: { Hombre: 'es-ES-AlvaroNeural', Mujer: 'es-ES-ElviraNeural' } },
    ingles: { locale: 'en-US', variante: 'lang', nombre: 'English', logo: 'Valencia Guides',
        voz: { Hombre: 'en-US-AndrewMultilingualNeural', Mujer: 'en-US-AvaMultilingualNeural' } },
    frances: { locale: 'fr-FR', variante: 'lang', nombre: 'Français', logo: 'Guides de Valence',
        voz: { Hombre: 'fr-FR-RemyMultilingualNeural', Mujer: 'fr-FR-VivienneMultilingualNeural' } },
};
const IDIOMAS = Object.keys(CONF);
const flags = argumentosConocidos('textos-azure/generar', [...IDIOMAS, '--prueba', '--terminos', '--comprobar']);
const pedidos = IDIOMAS.filter((i) => flags.has(i));
if (pedidos.length !== 1) { console.error(`[textos-azure/generar] Dime un idioma (uno): ${IDIOMAS.join(', ')}`); process.exit(2); }
const IDIOMA = pedidos[0];
const C = CONF[IDIOMA];
const VARIANTE = C.variante;

const RITMO = '-10%';
const PAUSAS = '<mstts:silence type="Sentenceboundary" value="300ms"/><mstts:silence type="Comma-exact" value="250ms"/>';
const PAUSA_NUMERO = '250ms';

// ---------------------------------------------------------------- datos
const leerJson = (id) => JSON.parse(fs.readFileSync(path.join(REPO, 'js', 'parrafos-textos', `parrafos-texto-${id}.json`), 'utf8'));
const texto = leerJson(IDIOMA);
const es = leerJson('espanol');
const fallos = [];
const avisos = [];

// Las aventuras de cada párrafo, de la cabecera que le pone tools/build-guiones.js: «**2-B** (Av2)» o «**2-G** (sin usar)».
const usos = new Map();
for (const m of fs.readFileSync(path.join(REPO, 'docs', 'aventuras_ordenado', 'parrafos_ordenados.md'), 'utf8').matchAll(/^\*\*([^*]+)\*\* \(([^)]*)\)/gm)) {
    const dentro = m[2].trim();
    usos.set(m[1].trim(), dentro === 'sin usar' ? [] : dentro.split(/,\s*/).map((a) => a.replace(/ x\d+$/, '')));
}
for (const k of Object.keys(es)) if (!usos.has(k)) fallos.push(`${k}: sin cabecera en parrafos_ordenados.md`);

// Voz de hombre: la lista del usuario (escribe «VIV3» donde la clave es «viv3»: se casa sin distinguir mayúsculas); el
// resto, de mujer.
const porMinuscula = new Map([...usos.keys()].map((k) => [k.toLowerCase(), k]));
const hombres = new Set();
for (const e of fs.readFileSync(path.join(DATOS, 'voz-hombre.txt'), 'utf8').split(/,\s*/).map((s) => s.trim()).filter(Boolean)) {
    const k = porMinuscula.get(e.toLowerCase());
    if (k) hombres.add(k); else fallos.push(`voz-hombre.txt: «${e}» no es ninguna clave`);
}

// ---------------------------------------------------------------- términos que se marcan
const { entradas } = leerGlosario(REPO);
// Nombres castellanos que el glosario no trae y alguna traducción deja en español: solo cuentan como nombres que se marcan
// (con <lang> el AFI no se usa, y el español no marca lo castellano), así que van sin AFI.
const SIN_GLOSARIO = fs.readFileSync(path.join(DATOS, 'nombres-sin-glosario.txt'), 'utf8').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
// Lo que en este idioma no se lee en español. En el español, el latín (Corpus Christi se deja a la voz); el inglés y el
// francés del glosario (Gulliver, parkour) sí llevan fonemas. En los demás, además, el inglés y el francés.
const SIN_MARCAR = new Set(IDIOMA === 'espanol' ? ['LAT'] : ['EN', 'FR', 'LAT', 'ES/EN']);
const AFI_FORMA = new Map(); // forma → { palabras: [AFI por palabra], idioma }
const formasDe = (e) => e.formas.map((f, i) => [f, (e.afis.length === e.formas.length ? e.afis[i] : e.afis[0]).split(/\s+/)])
    .filter(([f, a]) => a.length === f.split(/\s+/).length);
for (const e of entradas) {
    if (SIN_MARCAR.has(e.idioma)) continue;
    for (const [f, a] of formasDe(e)) if (!AFI_FORMA.has(f)) AFI_FORMA.set(f, { palabras: a, idioma: e.idioma });
}
for (const f of SIN_GLOSARIO) if (!AFI_FORMA.has(f)) AFI_FORMA.set(f, { palabras: f.split(/\s+/).map(() => ''), idioma: 'ES' });
// Plurales que el glosario no trae y el texto usa («falleras»): el singular acabado en vocal, más -s.
for (const [f, v] of [...AFI_FORMA]) {
    if (/\s/.test(f) || !/[aeiouàèéíòóú]$/i.test(f) || AFI_FORMA.has(`${f}s`)) continue;
    AFI_FORMA.set(`${f}s`, { ...v, palabras: [`${v.palabras[0]}s`] });
}
// Las palabras sueltas que el glosario conoce, también las de lo que no se marca («Rocas del Corpus Christi»): una palabra
// sola con mayúscula que no esté aquí se toma por inglés (abajo). «Prehistoria», a mano: el glosario no la trae suelta.
const PALABRAS_GLOSARIO = new Set(['prehistoria', ...[...AFI_FORMA.keys(), ...entradas.filter((e) => SIN_MARCAR.has(e.idioma))
    .flatMap((e) => formasDe(e).map(([f]) => f))].flatMap((f) => f.toLowerCase().split(/\s+/))]);

const terminos = new Set();
if (VARIANTE === 'fonema') {
    // El español: solo lo que no es castellano.
    for (const [f, v] of AFI_FORMA) if (v.idioma !== 'ES') terminos.add(f);
} else {
    // Del glosario, todo menos lo que se escribe igual en el idioma y se lee en él (la mitología, el latín).
    const NO_ES_GLOSARIO = new Set(['Hades', 'Zeus', 'Hera', 'Gea', 'Gaia', 'Corpus Christi']);
    for (const f of AFI_FORMA.keys()) if (!NO_ES_GLOSARIO.has(f)) terminos.add(f);
    // De lo detectado, lo que no es castellano aunque se escriba igual (marcas, latín, italiano, mitología, inglés), las
    // palabras sueltas que no son un nombre, y lo que ya está en el glosario.
    const NO_ES = new Set(['UNESCO', 'Wall Street', 'Gulliver', 'Lilliput', 'Jonathan Swift', 'Brobdingnag', 'Corpus Christi', 'Corpus',
        'Hades', 'Hera', 'Zeus', 'Gaia', 'Gea', 'Hércules', 'Liliputienses', 'Parkour', 'Parcours', 'IVAM', 'Muvim', 'Bioparc', 'Valencia', 'Europa',
        'España', 'Roma', 'Wall', 'San', 'Santa', 'Don', 'La', 'El', 'Los', 'Las', 'Del', 'De', 'Y', 'A', 'En', 'Gran', 'Real', 'Plaza', 'Calle',
        'Puente', 'Iglesia', 'Museo', 'Palacio', 'Torre', 'Torres', 'Puerta', 'Barrio', 'Jardín', 'Jardines', 'Parque', 'Mercado', 'Catedral', 'Basílica',
        'Fallas', 'Falla', 'Mascletà', 'Cremà', 'Plantà', 'Ninot', 'Senyera', 'Ofrenda', 'Miguelete', 'Ágora', 'Turia', 'Albufera', 'Carmen', 'Seu',
        'Cristo', 'Dios', 'Virgen', 'Jesús', 'María', 'Valencia Guides', 'Oceanogràfic', 'Navidad', 'Semana Santa',
        'IMAX', 'Decumanus Maximus', 'Luciano Pavarotti', 'Al']);
    // Los nombres castellanos que la traducción escribe igual que el español en la misma clave: el trozo más largo de la
    // secuencia con mayúsculas que esté en el español («The Iglesia de…» → «Iglesia de…»), sin distinguir mayúsculas
    // («la calle Colón» / «Calle Colón»).
    const CON = "(?:de|del|la|las|los|el|y|i|d'|l'|dels)";
    const PAL = "[A-ZÁÉÍÓÚÑÀÈÒÇ][\\p{L}'’-]*";
    const RE = new RegExp(`(?<![\\p{L}])${PAL}(?:\\s(?:${CON}\\s)*${PAL})*`, 'gu');
    const limpio = (v) => apos(String(v).replace(/<img[^>]*>/g, ' · ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
    for (const k of Object.keys(es)) {
        const aMin = limpio(es[k]).toLowerCase();
        for (const m of limpio(texto[k] || '').matchAll(RE)) {
            const ws = m[0].split(' ');
            let n = null;
            for (let largo = ws.length; largo >= 1 && !n; largo--) {
                for (let i = 0; i + largo <= ws.length && !n; i++) {
                    const trozo = ws.slice(i, i + largo).join(' ');
                    if (/^[A-ZÁÉÍÓÚÑÀÈÒÇ]/.test(trozo) && !/^(de|del|la|las|los|el|y)$/i.test(ws[i + largo - 1]) && aMin.includes(trozo.toLowerCase())) n = trozo;
                }
            }
            if (!n || NO_ES.has(n) || n.length < 2) continue;
            // Una palabra sola con mayúscula, sin tilde y que el glosario no trae es casi siempre inglés a principio de frase.
            if (!/\s/.test(n) && !PALABRAS_GLOSARIO.has(n.toLowerCase()) && /^[A-Z][a-z]+$/.test(n)) continue;
            terminos.add(n);
        }
    }
    terminos.add('Valencia'); // el nombre de la ciudad, también en español
}

// ---------------------------------------------------------------- español: fonemas del valenciano, con los sonidos de es-ES
const SONIDOS_ES = [...new Set(fs.readFileSync(path.join(DATOS, 'fonemas-es-ES.txt'), 'utf8').split(/\r?\n/)
    .map((l) => l.split('\t')[1]).filter((s) => s && s.trim()).map((s) => s.trim()))].sort((a, b) => b.length - a.length);
const SUPRA = ['ˈ', 'ˌ', '.', 'ː'];
function admitidoEs(ph) {
    let i = 0;
    while (i < ph.length) {
        const s = SUPRA.find((x) => ph.startsWith(x, i)) || SONIDOS_ES.find((x) => ph.startsWith(x, i));
        if (!s) return ph.slice(i);
        i += s.length;
    }
    return null;
}
// El AFI del glosario es valenciano: lo que es-ES no tiene, al sonido suyo más cercano (ɛ → e, ɔ → o, ʃ → t͡ʃ, la «j» y la
// «g» valencianas → j͡j, la «y» castellana → j, z → s…).
function aEsES(a) {
    return a.replace(/t͡ʃ/g, 'tʃ').replace(/d͡ʒ/g, 'dʒ').replace(/t͡s/g, 'ts').replace(/ɡ/g, 'g').replace(/j͡j/g, 'ʝ')
        .replace(/tʃ/g, 'T').replace(/dʒ/g, 'J').replace(/ʒ/g, 'J').replace(/ʃ/g, 'T').replace(/ʝ/g, 'j')
        .replace(/ɛ/g, 'e').replace(/ɔ/g, 'o').replace(/[əœø]/g, 'e').replace(/z/g, 's').replace(/v/g, 'b').replace(/ŋ/g, 'n')
        .replace(/i̯/g, 'j').replace(/u̯/g, 'w').replace(/T/g, 't͡ʃ').replace(/J/g, 'j͡j');
}
function afiDe(termino) {
    const f = AFI_FORMA.get(termino) || AFI_FORMA.get([...AFI_FORMA.keys()].find((k) => k.toLowerCase() === termino.toLowerCase()) || '');
    if (!f) { fallos.push(`«${termino}»: sin AFI en docs/fonetica.md`); return []; }
    return f.palabras;
}

// ---------------------------------------------------------------- traducciones de los nombres (solo en el audio)
const GLOSAS = new Map();
const fGlosas = path.join(DATOS, `glosas-${IDIOMA}.tsv`);
if (VARIANTE === 'lang') {
    if (!fs.existsSync(fGlosas)) fallos.push(`falta datos/glosas-${IDIOMA}.tsv: los nombres de --terminos con su traducción, revisada por el usuario`);
    else for (const l of fs.readFileSync(fGlosas, 'utf8').split(/\r?\n/)) { const [n, g] = l.split('\t'); if (n && g && g.trim()) GLOSAS.set(n.trim(), g.trim()); }
}
// Dentro de la traducción, la parte que es el nombre en español («Caballeros» en «Caballeros Street») también va con
// <lang>: no suena en inglés justo después de oírla en español. Los conectores solo por dentro; un posesivo cierra el tramo.
function glosaConEspanol(nombre, g) {
    const delNombre = new Set(nombre.split(/\s+/));
    const CONEC = new Set(['de', 'del', 'la', 'las', 'los', 'y']);
    const base = (w) => w.replace(/['’]s$/, '');
    const ws = g.split(' ');
    const out = [];
    let i = 0;
    while (i < ws.length) {
        if (delNombre.has(base(ws[i])) && !CONEC.has(ws[i])) {
            let j = i;
            while (j + 1 < ws.length && delNombre.has(base(ws[j + 1])) && !/['’]s$/.test(ws[j])) j++;
            while (j > i && CONEC.has(ws[j])) j--;
            const tramo = ws.slice(i, j + 1);
            const ultimo = tramo[tramo.length - 1];
            const posesivo = ultimo.slice(base(ultimo).length);
            tramo[tramo.length - 1] = base(ultimo);
            out.push(`<lang xml:lang="es-ES">${tramo.join(' ')}</lang>${posesivo}`);
            i = j + 1;
        } else { out.push(ws[i]); i++; }
    }
    return out.join(' ');
}
// Una frase que el usuario quiere decir de otra forma SOLO en el audio (el texto de la app no cambia); sinGlosa: nombres que
// el propio cambio ya traduce.
const ARREGLOS_AUDIO = {
    ingles: {
        370: { cambios: [['In its day, the Lonja de Valencia was something like the Wall Street of the 15th century',
            'In its day, the Lonja, or Silk Exchange, was something like the Wall Street of 15th-century Valencia']], sinGlosa: ['Lonja'] },
    },
};

// ---------------------------------------------------------------- marcado
const escaparXml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const LISTA = [...terminos].sort((a, b) => b.length - a.length);
const RE_TERMINOS = new RegExp(`(?<![\\p{L}\\p{N}'’-])(?:${LISTA.map((t) => escRe(t).replace(/'/g, "['’]")).join('|')})(?![\\p{L}\\p{N}'’-])`, 'giu');
const usados = new Map();
let glosados = new Set();
let glosasPuestas = 0;
let enPrueba = false; // la prueba marca dónde empieza cada término (\u0005clave\u0006) para elegir sus frases
function marcar(t) {
    return t.replace(RE_TERMINOS, (m, offset, cadena) => {
        const clave = LISTA.find((x) => x.toLowerCase() === apos(m).toLowerCase()) || m;
        usados.set(clave, (usados.get(clave) || 0) + 1);
        const aviso = enPrueba ? `\u0005${clave}\u0006` : '';
        if (VARIANTE === 'lang') {
            const g = GLOSAS.get(clave);
            const sigue = cadena.slice(offset + m.length, offset + m.length + 2);
            const glosa = g && !glosados.has(clave) && !/^['’]s/.test(sigue) ? (glosados.add(clave), `\u0001${glosaConEspanol(clave, g)}\u0002`) : '';
            return `${aviso}<lang xml:lang="es-ES">${m}</lang>${glosa}`;
        }
        const palabras = afiDe(clave);
        let i = 0;
        return aviso + m.split(/(\s+)/).map((w) => {
            if (/^\s+$/.test(w)) return w;
            const ph = aEsES(palabras[i++] || '');
            const malo = admitidoEs(ph);
            if (malo !== null) fallos.push(`${clave} · «${w}» → ${ph} (es-ES no admite: ${malo})`);
            return `<phoneme alphabet="ipa" ph="${ph}">${w}</phoneme>`;
        }).join('');
    });
}
// La velocidad: <prosody> no puede contener <lang> (Microsoft: lang admite prosody dentro; prosody no admite lang), así que
// con <lang> va trozo a trozo; sin <lang> (el español), un solo <prosody> para el párrafo.
function conRitmo(cuerpo) {
    if (VARIANTE !== 'lang') return `<prosody rate="${RITMO}">${cuerpo}</prosody>`;
    return cuerpo.split(/(<lang xml:lang="es-ES">[^<]*<\/lang>)/).map((s, i) => {
        if (i % 2) return s.replace(/^(<lang xml:lang="es-ES">)([^<]*)(<\/lang>)$/, `$1<prosody rate="${RITMO}">$2</prosody>$3`);
        return /\S/.test(s) ? `<prosody rate="${RITMO}">${s}</prosody>` : s;
    }).join('');
}

// ---------------------------------------------------------------- el texto de un párrafo para el audio
const ROMANOS = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8, IX: 9, X: 10, XI: 11, XII: 12, XIII: 13, XIV: 14, XV: 15,
    XVI: 16, XVII: 17, XVIII: 18, XIX: 19, XX: 20, XXI: 21 };
const SIGLO_ES = [null, 'primero', 'segundo', 'tercero', 'cuarto', 'quinto', 'sexto', 'séptimo', 'octavo', 'noveno', 'décimo', 'once',
    'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno'];
const ORDINAL_EN = [null, 'the First', 'the Second', 'the Third', 'the Fourth', 'the Fifth', 'the Sixth', 'the Seventh', 'the Eighth',
    'the Ninth', 'the Tenth'];
// El francés dice el rey con el cardinal salvo el primero («Jacques Ier» → «Jacques premier», «Philippe V» → «Philippe
// cinq») y el siglo con el ordinal («XV<sup>e</sup> siècle» → «quinzième siècle»).
const CARDINAL_FR = [null, 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix'];
const ORDINAL_FR = [null, 'premier', 'deuxième', 'troisième', 'quatrième', 'cinquième', 'sixième', 'septième', 'huitième', 'neuvième',
    'dixième', 'onzième', 'douzième', 'treizième', 'quatorzième', 'quinzième', 'seizième', 'dix-septième', 'dix-huitième',
    'dix-neuvième', 'vingtième', 'vingt et unième'];
// «Guides de Valence» es plural: el verbo que va detrás también («vous recommande» → «vous recommandent»).
const VERBO_PLURAL_FR = { recommande: 'recommandent', conseille: 'conseillent', invite: 'invitent', propose: 'proposent',
    encourage: 'encouragent', suggère: 'suggèrent', fournira: 'fourniront', souhaite: 'souhaitent', incite: 'incitent' };
// «Guías de Valencia» es plural: el verbo que va detrás también.
const VERBO_PLURAL = { recomienda: 'recomiendan', aconseja: 'aconsejan', proporcionará: 'proporcionarán', incita: 'incitan',
    sugiere: 'sugieren', ofrecerá: 'ofrecerán', anima: 'animan', propone: 'proponen', invita: 'invitan', desea: 'desean', damos: 'damos' };
// Tras estas palabras un número de mapa va en una lista («18, 19 and 20»): sin pausa propia.
const CONECTORES = new Set(['y', 'e', 'o', 'u', 'and', 'or', 'et', 'ou', 'und', 'oder', 'en', 'of', 'i', 'и', 'або', 'і', 'й', 'lub', 'oraz']);
let pausasNumero = 0;
let logosPuestos = 0;
function paraAudio(clave, html, { sinRitmo = false } = {}) {
    // El número de mapa (<mark>N</mark> sin estilo: el de «60 horas» lleva style y no lo es), marcado con §N§ para su pausa.
    let t = String(html).replace(/<mark>(\s*\d+\s*)<\/mark>/g, '§N§$1')
        .replace(/<img[^>]*>/g, () => { logosPuestos++; return '§LOGO§'; })
        .replace(/<\/p>\s*<p>/g, ' ').replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '');
    t = t.replace(/\s+/g, ' ').trim();
    if (IDIOMA === 'espanol') {
        t = t.replace(/§LOGO§( le| también le)? (\p{L}+)/gu, (m, le, v) => {
            if (!le) return `${C.logo} ${v}`;
            if (VERBO_PLURAL[v]) return `${C.logo}${le} ${VERBO_PLURAL[v]}`;
            avisos.push(`${clave}: verbo tras el logo sin su plural en VERBO_PLURAL: «${v}»`);
            return `${C.logo}${le} ${v}`;
        });
        // «s. XV» → «siglo quince»; «los s. VI y VII» → «los siglos sexto y séptimo».
        t = t.replace(/\bs\. ([IVX]+)(?: y ([IVX]+))?\b/g, (m, a, b) => {
            const n = (r) => SIGLO_ES[ROMANOS[r]] || (fallos.push(`${clave}: siglo ${r} sin palabra`), r);
            return b ? `siglos ${n(a)} y ${n(b)}` : `siglo ${n(a)}`;
        });
    } else if (IDIOMA === 'ingles') {
        // Los reyes con su ordinal en palabras (en la app se quedan «James I»); «Shall I» no casa: no es un nombre de rey.
        t = t.replace(/\b(James|Philip|Alfonso|Charles|Ferdinand|Peter|Henry|John|Pius|Benedict|Callixtus|Alexander|Martin) (I|II|III|IV|V|VI|VII|VIII|IX|X)\b/g,
            (m, n, r) => `${n} ${ORDINAL_EN[ROMANOS[r]]}`);
    } else if (IDIOMA === 'frances') {
        t = t.replace(/§LOGO§ vous (\p{L}+)/gu, (m, v) => {
            if (VERBO_PLURAL_FR[v]) return `§LOGO§ vous ${VERBO_PLURAL_FR[v]}`;
            avisos.push(`${clave}: verbo tras el logo sin su plural en VERBO_PLURAL_FR: «${v}»`);
            return m;
        });
        t = t.replace(/\b(Jacques|Philippe|Charles|Alphonse|Ferdinand|Pierre|Henri|Jean|Pie|Benoît|Calixte|Alexandre|Martin|Louis) (Ier|II|III|IV|V|VI|VII|VIII|IX|X)\b/g,
            (m, n, r) => `${n} ${r === 'Ier' ? 'premier' : CARDINAL_FR[ROMANOS[r]]}`);
        // El <sup> ya se ha quitado: «XV<sup>e</sup>» llega como «XVe»; «Ier» es el primero.
        t = t.replace(/\b([IVX]+)(er|e)\b/g, (m, r, suf) => {
            if (r === 'I' && suf === 'er') return 'premier';
            if (suf !== 'e' || !ORDINAL_FR[ROMANOS[r]]) { fallos.push(`${clave}: número romano sin palabra: «${m}»`); return m; }
            return ORDINAL_FR[ROMANOS[r]];
        });
        t = t.replace(/\b1er\b/g, 'premier').replace(/J\.-C\./g, 'Jésus-Christ');
    }
    t = t.replace(/§LOGO§/g, C.logo);
    glosados = new Set();
    const arreglo = ARREGLOS_AUDIO[IDIOMA]?.[clave];
    if (arreglo) {
        for (const [antes, despues] of arreglo.cambios) {
            if (t.includes(antes)) t = t.replace(antes, despues);
            else fallos.push(`${clave}: el cambio de audio no encuentra «${antes.slice(0, 60)}»`);
        }
        for (const n of arreglo.sinGlosa || []) glosados.add(n);
    }
    if (/[<>]/.test(t)) fallos.push(`${clave}: queda un < o > en el texto`);
    // La traducción, en aposición (detrás de la comilla si el nombre va entre comillas), y la pausa antes del número de mapa.
    const cuerpo = marcar(escaparXml(t))
        .replace(/\u0001([^\u0002]*)\u0002([”"'’])/g, '$2\u0001$1\u0002')
        .replace(/\u0001([^\u0002]*)\u0002(?=[.,;:!?)]|$)/g, (_m, g) => { glosasPuestas++; return `, ${g}`; })
        .replace(/\u0001([^\u0002]*)\u0002/g, (_m, g) => { glosasPuestas++; return `, ${g},`; })
        .replace(/(\S*)(\s*)§N§/gu, (_m, antes, esp) => {
            const pausa = /\p{L}$/u.test(antes) && !CONECTORES.has(antes.toLowerCase());
            if (pausa) pausasNumero++;
            return `${antes}${esp}${pausa ? `<break time="${PAUSA_NUMERO}"/>` : ''}`;
        });
    if (/§N§|§LOGO§/.test(cuerpo)) fallos.push(`${clave}: queda una marca interna`);
    return sinRitmo ? cuerpo : conRitmo(cuerpo);
}
const ssml = (voz, cuerpo) => `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xmlns:mstts="https://www.w3.org/2001/mstts" xml:lang="${C.locale}"><voice name="${voz}">${PAUSAS}${cuerpo}</voice></speak>`;
// Bien formado: etiquetas abiertas y cerradas en orden, atributos entre comillas rectas, ningún & suelto.
function bienFormado(s) {
    const pila = [];
    for (const m of s.matchAll(/<(\/?)([a-zA-Z:]+)([^>]*?)(\/?)>/g)) {
        const [, cierre, nombre, attrs, auto] = m;
        if (attrs && !/^(\s+[\w:-]+="[^"]*")*\s*$/.test(attrs)) return `atributos mal: <${nombre}${attrs}>`;
        if (auto) continue;
        if (!cierre) pila.push(nombre);
        else if (pila.pop() !== nombre) return `cierre ${nombre} sin abrir`;
    }
    if (pila.length) return `sin cerrar: ${pila.join(',')}`;
    if (/&(?!amp;|lt;|gt;|quot;|apos;)/.test(s)) return '& sin escapar';
    return null;
}

// ---------------------------------------------------------------- escribir un Word
async function escribir(nombre, bloques) {
    let docx, JSZip;
    try { docx = require('docx'); JSZip = require('jszip'); } catch (e) {
        console.error('[textos-azure/generar] Faltan las librerías docx y jszip (dependencias de desarrollo): npm install');
        process.exit(1);
    }
    const parrafo = ([txt, bold, after]) => new docx.Paragraph({ spacing: { after }, children: [new docx.TextRun({ text: txt, bold, size: 20, font: 'Calibri' })] });
    const doc = new docx.Document({ creator: 'Valencia VGuides', title: nombre, sections: [{ children: bloques.map(parrafo) }] });
    // Sin las entradas de carpeta del zip («word/»…): Word ha rechazado ficheros que las llevan al abrirlos en la nube.
    const original = await JSZip.loadAsync(await docx.Packer.toBuffer(doc));
    const limpio = new JSZip();
    for (const [ruta, entrada] of Object.entries(original.files)) {
        if (!entrada.dir) limpio.file(ruta, await entrada.async('nodebuffer'), { createFolders: false });
    }
    fs.mkdirSync(SALIDA, { recursive: true });
    const f = path.join(SALIDA, nombre);
    fs.writeFileSync(f, await limpio.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }));
    return f;
}
const termina = () => {
    if (avisos.length) console.log(`AVISOS (${avisos.length}):\n  ${avisos.join('\n  ')}`);
    if (fallos.length) { console.error(`FALLOS (${fallos.length}):\n  ${fallos.slice(0, 60).join('\n  ')}`); process.exit(1); }
};

// ---------------------------------------------------------------- modos
(async () => {
    if (flags.has('--terminos')) {
        for (const t of LISTA.slice().sort((a, b) => a.localeCompare(b, 'es'))) {
            const ph = VARIANTE === 'fonema' ? `  ${afiDe(t).map(aEsES).join(' ')}` : '';
            console.log(`${t}${ph}${GLOSAS.get(t) ? `  → ${GLOSAS.get(t)}` : ''}`);
        }
        console.log(`\n${LISTA.length} términos`);
        termina();
        return;
    }
    if (flags.has('--prueba')) {
        // Cada término dentro de la frase del texto donde sale por primera vez (una palabra suelta no suena como dentro de
        // una frase), en el orden de los párrafos y en bloques de 20, cada frase con su número.
        enPrueba = true;
        const frases = [];
        const vistos = new Set();
        for (const k of usos.keys()) {
            for (const fr of paraAudio(k, texto[k] || '', { sinRitmo: true }).split(/(?<=[.!?])\s+/)) {
                const nuevos = [...fr.matchAll(/\u0005([^\u0006]*)\u0006/g)].map((m) => m[1]).filter((t) => !vistos.has(t));
                if (!nuevos.length) continue;
                for (const t of nuevos) vistos.add(t);
                frases.push({ fr: fr.replace(/\u0005[^\u0006]*\u0006/g, ''), nuevos });
            }
        }
        const numero = { espanol: 'Número', frances: 'Numéro' }[IDIOMA] || 'Number';
        const bloques = [[`Prueba de pronunciación — ${C.nombre} (${C.locale})`, true, 160],
            [`Cada término va dentro de la frase del texto donde sale por primera vez, con la voz ${C.voz.Mujer}, la velocidad y las pausas de los párrafos. Cada frase va precedida de su número. Apunte el número de la frase en la que algún término no suene bien.`, false, 200]];
        for (let j = 0; j * 20 < frases.length; j++) {
            const b = frases.slice(j * 20, (j + 1) * 20);
            const s = ssml(C.voz.Mujer, conRitmo(b.map((x, i) => `${numero} ${j * 20 + i + 1}. ${x.fr}`).join(' ')));
            const e = bienFormado(s);
            if (e) fallos.push(`prueba, bloque ${j + 1}: ${e}`);
            bloques.push([`Bloque ${j + 1}: frases ${j * 20 + 1} a ${j * 20 + b.length} — ${b.map((x, i) => `${j * 20 + i + 1}. ${x.nuevos.join(', ')}`).join(' · ')}`, true, 60]);
            bloques.push([s, false, 200]);
        }
        termina();
        const f = await escribir(`${IDIOMA}_prueba_pronunciacion.docx`, bloques);
        console.log(`${f}: ${vistos.size} términos en ${frases.length} frases`);
        return;
    }
    const bloques = [[`Párrafos para Azure — ${C.nombre} (${C.locale})`, true, 160],
        ['Cada párrafo ocupa dos líneas. Línea 1: la clave, las aventuras en que sale (NULL si en ninguna) y la voz; es solo para usted y no va al audio. Línea 2: el SSML completo; se pega en el editor SSML de Azure tal cual.', false, 60],
        [`Voces por defecto: Hombre = ${C.voz.Hombre}; Mujer = ${C.voz.Mujer}. Para cambiarlas, Buscar y reemplazar el nombre de la voz. No cambie las comillas rectas de la línea 2: con comillas tipográficas Azure no la lee.`, false, 200]];
    const cuenta = { Hombre: 0, Mujer: 0, NULL: 0 };
    let logosEnTexto = 0;
    for (const [k, aventuras] of usos) {
        if (!(k in texto)) { fallos.push(`${k}: no está en el JSON de ${IDIOMA}`); continue; }
        const voz = hombres.has(k) ? 'Hombre' : 'Mujer';
        cuenta[voz]++;
        if (!aventuras.length) cuenta.NULL++;
        logosEnTexto += (String(texto[k]).match(/<img[^>]*>/g) || []).length;
        const s = ssml(C.voz[voz], paraAudio(k, texto[k]));
        const e = bienFormado(s);
        if (e) fallos.push(`${k}: ${e}`);
        if (/<\/?(p|strong|mark|i|br|sup|img)[ >]/.test(s)) fallos.push(`${k}: queda una etiqueta de la app`);
        bloques.push([`${k} (${aventuras.length ? aventuras.join(', ') : 'NULL'}) ${voz}`, true, 40]);
        bloques.push([s, false, 200]);
    }
    if (logosPuestos !== logosEnTexto) fallos.push(`logos: ${logosEnTexto} en el texto, ${logosPuestos} puestos`);
    console.log(`${IDIOMA}: ${usos.size} párrafos (voz de hombre ${cuenta.Hombre}, de mujer ${cuenta.Mujer}; ${cuenta.NULL} de ellos sin aventura, NULL) · ` +
        `${usados.size} términos marcados ${[...usados.values()].reduce((a, b) => a + b, 0)} veces · traducciones ${glosasPuestas} · ` +
        `pausas antes del número de mapa ${pausasNumero} · logos ${logosPuestos}`);
    termina();
    if (flags.has('--comprobar')) { console.log('con --comprobar no se escribe nada'); return; }
    const f = await escribir(`${IDIOMA}_parrafos_ordenados_fonetica.docx`, bloques);
    console.log(f);
})();
