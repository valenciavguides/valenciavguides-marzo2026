#!/usr/bin/env node
/**
 * verificar-datos-aventuras.js — integridad de los datos de las 7 aventuras.
 *
 * POR QUÉ EXISTE
 *
 * Estas comprobaciones vivían repartidas en seis páginas HTML de `tests/` que había que
 * abrir a mano en un navegador: `test_data_integrity`, `test_indice_aventuras`,
 * `test_module_exports`, `test_video_aventuras`, `test_integracion_completa` y
 * `test_cargar_textos`. No las ejecutaba nada —ni npm, ni Playwright, ni un hook—, así que
 * podían llevar meses en rojo sin que nadie lo supiera. Y ningún spec E2E cubre esto: los
 * specs prueban comportamiento, no la forma de los datos.
 *
 * Al traerlas aquí se amplían: varias miraban solo `Aventura1/es` (los audios y los retos),
 * y aquí se miran las 7 aventuras y todos sus idiomas.
 *
 * Es de datos puros: no necesita navegador. Por eso es un script de `tools/`, como sus
 * hermanos `verificar-totales-indice` y `verificar-mensajeria`, y no un spec: el spec 240 lo pasa con la suite con
 * `revisar()`, como el 209 a `verificar-rutas`.
 *
 * QUÉ COMPRUEBA
 *
 *   1. Los cuatro módulos de datos exportan lo que dicen exportar
 *   2. Ningún campo `video` apunta a una imagen, y todos acaban en .mp4
 *   3. Cada vídeo está en la carpeta de SU aventura, y ninguno usa el prefijo antiguo
 *   4. `imagen`, `imagen2` e `imagen3` tienen extensión de imagen
 *   5. No hay ids repetidos dentro de una aventura
 *   6. Toda coordenada cae en un rango lat/lng válido
 *   7. Ninguna entrada de audio ni reto tiene id vacío, en ninguna aventura ni idioma (y cuántas entradas tienen fichero)
 *   8. Los retos tienen pregunta y opciones
 *   9. Lo que el índice marca como disponible existe de verdad en los datos
 *  10. Cada aventura del índice dice si es corta o larga (su categoría de precio)
 *  11. El índice trae el nombre y el tiempo de cada aventura, y el nombre y la bandera de cada idioma
 *  12. La carpeta pública de la demo gratis (publico/) está al día con los originales y no le falta ninguna pieza
 *  13. Cada imagen que depende del idioma (`imagenes_idioma`) se nombra sin carpeta ni extensión
 *  14. El punto de salida, cada parada y cada tramo del padre son el mismo punto del mapa: mismo id, tipo, número de mapa y orden
 *  15. Cada audio con fichero está en la carpeta de su idioma (la de su fichero de párrafos: espanol, ingles…), con un nombre
 *      en minúsculas, sin espacios ni tildes
 *  16. Los guiones de docs/aventuras_ordenado/ están al día con los datos (los rehace el hook: tools/build-guiones.js)
 *  17. Cada elemento del padre encuentra su audio, su reto y su texto, y cada texto sus párrafos, en cada idioma
 *  18. Cada reto de puzzle encuentra su puzzle, con su imagen, y su página lo pide por su id
 *
 * Lo que NO comprueba: que cada fichero que piden los datos exista (las fotos, los audios, los vídeos y las imágenes por
 * idioma): eso es de `npm run verificar-rutas`, que lo mira contra los nombres de git, los que se publican, para todo lo que
 * pide la aplicación. El tamaño y la codificación de los medios son `npm run verificar-media`. La copia de publico/ de lo que
 * enseña la demo sí (12): tiene que ser idéntica a su original.
 *
 * Uso:
 *   npm run verificar-datos            informe completo
 *   npm run verificar-datos -- --quiet  solo los fallos; sale con 1 si hay alguno
 *   revisar({ raiz })                   las mismas comprobaciones, sin imprimir ni salir: { fallos, oks }. `raiz`, la
 *                                       carpeta de la que lee js/ (por omisión, la del proyecto)
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { importarModulo } = require('./lib/importar-texto.js');

const RAIZ = path.resolve(__dirname, '..');
const quiet = process.argv.includes('--quiet');

const CARPETA_VIDEO = {
    Aventura1: 'videos-aventuras/av1/',
    Aventura2: 'videos-aventuras/av2/',
    Aventura3: 'videos-aventuras/av3/',
    Aventura4: 'videos-aventuras/av4/',
    Aventura5: 'videos-aventuras/av5/',
    AventuraFallas: 'videos-aventuras/avfallas/',
    Aventura34km: 'videos-aventuras/Av34km/',
};

const EXT_IMAGEN = /\.(jpe?g|png|webp|gif|avif)$/i;
const EXT_VIDEO = /\.mp4$/i;

const fallos = [];
const oks = [];
function check(nombre, errores, detalleOk) {
    if (errores.length) fallos.push({ nombre, errores });
    else oks.push({ nombre, detalle: detalleOk });
}

/** Recorre todos los puntos (paradas y tramos) de todas las aventuras. */
function* puntos(DATOS) {
    for (const [aventuraId, aventura] of Object.entries(DATOS)) {
        for (const punto of aventura?.coordenadas || []) yield { aventuraId, punto };
    }
}

async function revisar({ raiz = RAIZ } = {}) {
    fallos.length = 0;
    oks.length = 0;
    // Cada módulo, de la forma única de tools/ (tools/lib/importar-texto.js): así vale también dentro de la suite (spec 240).
    const imp = (rel) => importarModulo(rel, { raiz });

    // ── 1. Los módulos exportan lo que dicen
    const faltan = [];
    const mods = {};
    for (const [rel, nombre] of [
        ['js/coordenadas-aventuras.js', 'DATOS_AVENTURAS'],
        ['js/audios-aventuras.js', 'AUDIOS_AVENTURAS'],
        ['js/retos-aventuras.js', 'RETOS_AVENTURAS'],
        ['js/indice-aventuras.js', 'INDICE_AVENTURAS'],
    ]) {
        try {
            const m = await imp(rel);
            if (!m[nombre] || typeof m[nombre] !== 'object') faltan.push(`${rel} no exporta ${nombre}`);
            else mods[nombre] = m[nombre];
        } catch (e) { faltan.push(`${rel} no se puede importar: ${e.message}`); }
    }
    check('Los módulos de datos exportan lo que dicen', faltan, `${Object.keys(mods).length} módulos`);
    if (faltan.length) return { fallos: [...fallos], oks: [...oks] };

    const { DATOS_AVENTURAS, AUDIOS_AVENTURAS, RETOS_AVENTURAS, INDICE_AVENTURAS } = mods;

    // ── 2 y 3. Campos de vídeo
    const videoMal = []; const videoRuta = []; let videosOk = 0;
    for (const { aventuraId, punto } of puntos(DATOS_AVENTURAS)) {
        if (punto.video === undefined || punto.video === '') continue;
        if (EXT_IMAGEN.test(punto.video)) videoMal.push(`${aventuraId}/${punto.id}: video="${punto.video}" es una imagen`);
        else if (!EXT_VIDEO.test(punto.video)) videoMal.push(`${aventuraId}/${punto.id}: video="${punto.video}" no acaba en .mp4`);
        else videosOk++;
        const carpeta = CARPETA_VIDEO[aventuraId];
        if (carpeta && !punto.video.startsWith(carpeta)) videoRuta.push(`${aventuraId}/${punto.id}: "${punto.video}" no empieza por "${carpeta}"`);
        if (punto.video.startsWith('videos/')) videoRuta.push(`${aventuraId}/${punto.id}: usa el prefijo antiguo "videos/"`);
    }
    // Hoy NO hay ningún campo `video` con contenido (medido: 0 de 843 puntos). Estas dos
    // comprobaciones son un guard para cuando se coloquen, no cobertura de algo existente;
    // por eso el detalle dice cuántos ha mirado, para que un 0 no parezca un aprobado.
    check('Los campos `video` son vídeos .mp4', videoMal, videosOk === 0 ? 'ningún punto tiene campo `video` todavía' : `${videosOk} vídeos`);
    check('Cada vídeo está en la carpeta de su aventura', videoRuta, videosOk === 0 ? 'nada que comprobar aún' : 'todas las rutas correctas');

    // ── 4. Campos de imagen
    const imgMal = []; let imgsOk = 0;
    for (const { aventuraId, punto } of puntos(DATOS_AVENTURAS)) {
        for (const campo of ['imagen', 'imagen2', 'imagen3']) {
            const v = punto[campo];
            if (v === undefined || v === '') continue;
            if (!EXT_IMAGEN.test(v)) imgMal.push(`${aventuraId}/${punto.id}: ${campo}="${v}" sin extensión de imagen`);
            else imgsOk++;
        }
    }
    check('Los campos `imagen*` tienen extensión de imagen', imgMal, `${imgsOk} imágenes`);

    // ── 5. Ids repetidos
    const dups = [];
    for (const [aventuraId, aventura] of Object.entries(DATOS_AVENTURAS)) {
        const ids = (aventura?.coordenadas || []).map((c) => c.id).filter(Boolean);
        const repes = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
        if (repes.length) dups.push(`${aventuraId}: ${repes.join(', ')}`);
    }
    check('No hay ids repetidos dentro de una aventura', dups, 'todos únicos');

    // ── 6. Coordenadas en rango, y quién debe tenerlas
    //
    // MEDIDO: van anidadas en `punto.coordenadas`, no sueltas en el punto. Y los `tramo`
    // NO llevan —un tramo es el camino entre dos paradas, no un sitio—: los 239 tramos son
    // exactamente los 239 puntos sin coordenadas, y referencia/inicio/parada las tienen
    // todas. Por eso el tipo decide si la ausencia es normal o es un agujero.
    const coordMal = []; const coordFalta = []; let coordsOk = 0;
    for (const { aventuraId, punto } of puntos(DATOS_AVENTURAS)) {
        const c = punto.coordenadas;
        const debeTener = punto.tipo !== 'tramo';
        if (!c || typeof c.lat !== 'number' || typeof c.lng !== 'number') {
            if (debeTener) coordFalta.push(`${aventuraId}/${punto.id} (${punto.tipo}): sin coordenadas`);
            continue;
        }
        if (c.lat < -90 || c.lat > 90 || c.lng < -180 || c.lng > 180) {
            coordMal.push(`${aventuraId}/${punto.id}: lat=${c.lat} lng=${c.lng}`);
        } else coordsOk++;
    }
    check('Las coordenadas caen en un rango válido', coordMal, `${coordsOk} puntos`);
    check('Todo punto que no es un tramo tiene coordenadas', coordFalta, 'ninguno se las deja');

    // ── 7 y 8. Audios y retos, en TODAS las aventuras e idiomas
    const audioMal = []; let audiosOk = 0; let conFichero = 0; const ficheros = new Set();
    for (const [aventuraId, idiomas] of Object.entries(AUDIOS_AVENTURAS)) {
        for (const [idioma, lista] of Object.entries(idiomas)) {
            if (!Array.isArray(lista)) continue;
            for (const a of lista) {
                if (!a.id) audioMal.push(`${aventuraId}/${idioma}: una entrada de audio sin id`);
                else audiosOk++;
                // Una entrada sin `file` es un audio todavía sin grabar: cuenta como entrada, no como audio.
                if (typeof a.file === 'string' && a.file.trim()) { conFichero++; ficheros.add(a.file.trim()); }
            }
        }
    }
    check('Ninguna entrada de audio tiene id vacío', audioMal, `${audiosOk} entradas de audio (${conFichero} con fichero, ${ficheros.size} ficheros distintos)`);

    // Cada tipo de reto tiene su forma, y exigirles la misma es acusar en falso: un
    // `puzzle` no lleva pregunta —lleva `src`— y un `texto` no lleva opciones, porque la
    // respuesta se escribe. MEDIDO: puzzle 600, opcion 1392, texto 648, opcion-multiple 420.
    const FORMA = {
        puzzle: ['src'],
        opcion: ['pregunta', 'opciones', 'correctas'],
        'opcion-multiple': ['pregunta', 'opciones', 'correctas'],
        texto: ['pregunta', 'correctas'],
    };
    const retoMal = []; const retoTipo = []; let retosOk = 0;
    for (const [aventuraId, idiomas] of Object.entries(RETOS_AVENTURAS)) {
        for (const [idioma, lista] of Object.entries(idiomas)) {
            if (!Array.isArray(lista)) continue;
            for (const r of lista) {
                const donde = `${aventuraId}/${idioma}/${r.id || '(sin id)'}`;
                if (!r.id) { retoMal.push(`${donde}: sin id`); continue; }
                const exige = FORMA[r.tipo];
                if (!exige) { retoTipo.push(`${donde}: tipo desconocido "${r.tipo}"`); continue; }
                const faltan = exige.filter((campo) => {
                    const v = r[campo];
                    return v === undefined || v === '' || (Array.isArray(v) && v.length === 0);
                });
                if (faltan.length) retoMal.push(`${donde} (${r.tipo}): le falta ${faltan.join(', ')}`);
                else retosOk++;
            }
        }
    }
    check('Cada reto tiene los campos de SU tipo', retoMal, `${retosOk} retos`);
    check('No hay retos de un tipo desconocido', retoTipo, `tipos: ${Object.keys(FORMA).join(', ')}`);

    // ── 9. Lo que el índice dice disponible, existe
    const indiceMal = [];
    for (const [aventuraId, info] of Object.entries(INDICE_AVENTURAS)) {
        if (!info || typeof info !== 'object') continue;
        const hayAudios = Object.values(AUDIOS_AVENTURAS[aventuraId] || {}).some((l) => Array.isArray(l) && l.length);
        const hayRetos = Object.values(RETOS_AVENTURAS[aventuraId] || {}).some((l) => Array.isArray(l) && l.length);
        const hayCoords = (DATOS_AVENTURAS[aventuraId]?.coordenadas || []).length > 0;
        if (info.disponible === true) {
            if (!hayAudios) indiceMal.push(`${aventuraId}: marcada disponible y no tiene entradas de audio`);
            if (!hayRetos) indiceMal.push(`${aventuraId}: marcada disponible y no tiene retos`);
            if (!hayCoords) indiceMal.push(`${aventuraId}: marcada disponible y no tiene coordenadas`);
        }
        if (info.disponible !== undefined && typeof info.disponible !== 'boolean') {
            indiceMal.push(`${aventuraId}: \`disponible\` no es booleano (${typeof info.disponible})`);
        }
    }
    check('Lo que el índice marca disponible existe en los datos', indiceMal, `${Object.keys(INDICE_AVENTURAS).length} aventuras`);

    // ── 10. Toda aventura dice si es corta o larga
    // La categoría es la del PRECIO y la decide el autor: no se deduce de la distancia ni del tiempo. Sin ella la
    // selección no deja elegir la aventura, así que una aventura nueva sin categoría se para aquí.
    const sinCategoria = [];
    const reparto = { corta: 0, larga: 0 };
    for (const [aventuraId, info] of Object.entries(INDICE_AVENTURAS)) {
        if (!info || typeof info !== 'object') continue;
        if (info.categoria === 'corta' || info.categoria === 'larga') reparto[info.categoria]++;
        else sinCategoria.push(`${aventuraId}: \`categoria\` vale ${JSON.stringify(info.categoria)} y tiene que ser 'corta' o 'larga' — preguntar al autor cuál es`);
    }
    check('Cada aventura del índice dice si es corta o larga', sinCategoria, `${reparto.corta} cortas, ${reparto.larga} largas`);

    // ── 11. El índice trae lo que el padre enseña y cuenta
    // El padre saca de aquí el nombre de la aventura (carteles, modal de fin, diálogo de reanudación), el del idioma (el mismo
    // diálogo) y el tiempo de la aventura (el reloj y la ventana de compra). Si falta uno, enseña el id o el código, o usa 60 h,
    // y lo dice con un error en el log; aquí se para antes de llegar ahí. La selección y el vídeo de introducción sacan de aquí
    // la bandera de cada idioma (que su fichero exista lo comprueba tools/verificar-rutas.js).
    const sinDato = [];
    for (const [aventuraId, info] of Object.entries(INDICE_AVENTURAS)) {
        if (!info || typeof info !== 'object') { sinDato.push(`${aventuraId}: la entrada no es un objeto`); continue; }
        if (typeof info.nombre !== 'string' || !info.nombre.trim()) sinDato.push(`${aventuraId}: sin \`nombre\``);
        if (!Number.isFinite(info.tiempoEstimado) || info.tiempoEstimado <= 0) sinDato.push(`${aventuraId}: \`tiempoEstimado\` vale ${JSON.stringify(info.tiempoEstimado)} y tiene que ser un número de segundos mayor que 0`);
    }
    const { MAPEO_IDIOMAS } = await imp('js/indice-aventuras.js');
    if (!MAPEO_IDIOMAS || typeof MAPEO_IDIOMAS !== 'object') sinDato.push('js/indice-aventuras.js no exporta MAPEO_IDIOMAS');
    else for (const [idioma, info] of Object.entries(MAPEO_IDIOMAS)) {
        if (typeof info?.nombre !== 'string' || !info.nombre.trim()) sinDato.push(`idioma ${idioma}: sin \`nombre\``);
        if (typeof info?.bandera !== 'string' || !info.bandera.trim()) sinDato.push(`idioma ${idioma}: sin \`bandera\``);
    }
    check('El índice trae el nombre y el tiempo de cada aventura, y el nombre y la bandera de cada idioma', sinDato,
        `${Object.keys(INDICE_AVENTURAS).length} aventuras, ${Object.keys(MAPEO_IDIOMAS || {}).length} idiomas`);

    // ── 12. La carpeta pública de la demo gratis está al día con los originales, y completa
    // La demo (la selección hasta el código, el vídeo de introducción y el puzzle de P6) lee lo que enseña de las copias de
    // publico/, que hace tools/build-demo.js a partir de estos mismos ficheros de datos y de los medios que enseña; el hook
    // de pre-commit las rehace. Aquí se para si un original cambia sin rehacer su copia, si falta una pieza o si sobra un
    // fichero en publico/.
    const { revisarPublico } = require('./build-demo.js');
    const publico = await revisarPublico({ staged: false });
    const problemasDemo = [
        ...publico.faltas,
        ...[...publico.desfasados, ...publico.copiasMal].map((f) => `${f} no está al día con su original: npm run build:demo`),
        ...publico.sobran.map((f) => `${f} sobra en publico/: no es copia de ningún original`),
    ];
    check('La carpeta pública de la demo gratis está al día con los originales y no le falta ninguna pieza', problemasDemo,
        `${publico.textos.size} textos y ${publico.copias.size} copias`);

    // ── 13. Las imágenes que dependen del idioma se nombran sin carpeta ni extensión
    // La ventana de la imagen pide imagenes/imagenes-idiomas/<carpeta del idioma>/<nombre>.jpg, con la carpeta que
    // LANG_ARCHIVO_PARRAFOS da a cada idioma: la entrada nombra cada imagen sin carpeta ni extensión. Que cada una esté en las
    // doce carpetas con esa grafía lo comprueba tools/verificar-rutas.js, el único sitio que mira si un fichero pedido existe
    // (contra los nombres de git, que son los que se publican).
    const { LANG_ARCHIVO_PARRAFOS } = await imp('js/data-loader.js');
    const imgIdioma = []; let nombresIdioma = 0;
    for (const { aventuraId, punto } of puntos(DATOS_AVENTURAS)) {
        if (punto.imagenes_idioma === undefined) continue;
        if (!Array.isArray(punto.imagenes_idioma) || !punto.imagenes_idioma.length) { imgIdioma.push(`${aventuraId}/${punto.id}: \`imagenes_idioma\` tiene que ser una lista con algún nombre`); continue; }
        for (const nombre of punto.imagenes_idioma) {
            if (typeof nombre !== 'string' || !/^[a-z0-9-]+$/.test(nombre)) { imgIdioma.push(`${aventuraId}/${punto.id}: «${nombre}» no es un nombre sin carpeta ni extensión`); continue; }
            nombresIdioma++;
        }
    }
    check('Cada imagen que depende del idioma se nombra sin carpeta ni extensión', imgIdioma, `${nombresIdioma} nombres`);

    // ── 14. El punto de salida, las paradas y los tramos del padre son los puntos del mapa
    // El padre nombra cada elemento por su parada_id (el punto de salida y las paradas) o su tramo_id (aventuras-ID-padre.js)
    // y el mapa cada punto por su id (coordenadas-aventuras.js): es el mismo dato en dos ficheros, y el número de mapa también,
    // en todos los idiomas del padre. Se cruzan: el padre guarda lo completado con sus ids (estado.paradasCompletadas) y
    // lo busca con los ids de los puntos del mapa al decidir qué números de mapa están completados (el listado de paradas
    // y los números en verde del mapa moderno).
    // Y el orden: el padre avanza en el de sus elementos, y el mapa completo dibuja la ruta en el de sus puntos.
    const { DATOS_PADRE } = await imp('js/aventuras-ID-padre.js');
    const { TIPOS_NAVEGABLES } = await imp('js/constants.js');
    const CRUZADOS = new Set(TIPOS_NAVEGABLES);
    const cruceMal = []; let cruzados = 0;
    for (const aventuraId of new Set([...Object.keys(DATOS_PADRE || {}), ...Object.keys(DATOS_AVENTURAS)])) {
        const delMapa = (DATOS_AVENTURAS[aventuraId]?.coordenadas || []).filter((c) => CRUZADOS.has(c.tipo));
        const porId = new Map(delMapa.map((c) => [c.id, c]));
        const idiomas = Object.entries(DATOS_PADRE?.[aventuraId] || {});
        if (idiomas.length === 0) cruceMal.push(`${aventuraId}: está en el mapa y no en el padre`);
        for (const [idioma, d] of idiomas) {
            const elementos = (d?.elementosIDpadre || []).filter((e) => CRUZADOS.has(e.tipo));
            const ids = elementos.map((e) => (e.tipo === 'tramo' ? e.tramo_id : e.parada_id));
            elementos.forEach((e, i) => {
                const c = porId.get(ids[i]);
                if (!c) { cruceMal.push(`${aventuraId}/${idioma}: ${ids[i] || e.padreid} (${e.tipo}) no está en el mapa`); return; }
                if (c.tipo !== e.tipo) cruceMal.push(`${aventuraId}/${idioma}: ${ids[i]} es ${e.tipo} en el padre y ${c.tipo} en el mapa`);
                if (String(c.mapa_numero) !== String(e.numero_mapa)) cruceMal.push(`${aventuraId}/${idioma}: ${ids[i]} tiene el número ${JSON.stringify(e.numero_mapa)} en el padre y ${JSON.stringify(c.mapa_numero)} en el mapa`);
                cruzados++;
            });
            const faltanEnPadre = delMapa.filter((c) => !ids.includes(c.id));
            for (const c of faltanEnPadre) cruceMal.push(`${aventuraId}/${idioma}: ${c.id} (${c.tipo}) está en el mapa y no en el padre`);
            if (faltanEnPadre.length === 0 && ids.join('|') !== delMapa.map((c) => c.id).join('|')) cruceMal.push(`${aventuraId}/${idioma}: los puntos van en otro orden que en el mapa`);
        }
    }
    check('El punto de salida, las paradas y los tramos del padre son los puntos del mapa: id, tipo, número y orden', cruceMal, `${cruzados} elementos, todos los idiomas`);

    // ── 15. Cada audio está en la carpeta de SU idioma, con un nombre sin tildes, espacios ni mayúsculas
    // La carpeta de cada idioma es la de su fichero de párrafos (LANG_ARCHIVO_PARRAFOS: espanol, ingles…), la misma que usan
    // las copias de publico/ y las imágenes por idioma: una sola forma de nombrar un idioma en una ruta. El nombre del fichero,
    // en minúsculas y sin espacios ni tildes, como el de las fotos. Que exista con esa grafía lo comprueba tools/verificar-rutas.js.
    // Una entrada sin `file` es un audio todavía sin grabar: no se mira.
    const audioRuta = []; let audiosEnSuSitio = 0;
    for (const [aventuraId, idiomas] of Object.entries(AUDIOS_AVENTURAS)) {
        for (const [idioma, lista] of Object.entries(idiomas)) {
            if (!Array.isArray(lista)) continue;
            const carpeta = LANG_ARCHIVO_PARRAFOS[idioma];
            for (const a of lista) {
                const file = typeof a.file === 'string' ? a.file.trim() : '';
                if (!file) continue;
                const donde = `${aventuraId}/${idioma}/${a.id}`;
                if (!carpeta) { audioRuta.push(`${donde}: el idioma «${idioma}» no tiene carpeta en LANG_ARCHIVO_PARRAFOS`); continue; }
                if (!new RegExp(`^audios-aventuras/${carpeta}/[a-z0-9][a-z0-9._-]*\\.mp3$`).test(file)) {
                    audioRuta.push(`${donde}: «${file}» tiene que ser audios-aventuras/${carpeta}/<nombre>.mp3, con el nombre en minúsculas, sin espacios ni tildes`);
                } else audiosEnSuSitio++;
            }
        }
    }
    check('Cada audio está en la carpeta de su idioma, con un nombre sin tildes, espacios ni mayúsculas', audioRuta,
        `${audiosEnSuSitio} entradas con fichero`);

    // ── 16. Los guiones de docs/aventuras_ordenado/ están al día con los datos
    // Son documentos de trabajo del autor (la aplicación no los carga) con los que se graba: el hook de pre-commit los rehace
    // con los datos del commit (tools/build-guiones.js); aquí se para si alguno va por detrás de los datos del disco, si un
    // generador falla o si sobra un fichero en esa carpeta.
    const problemasGuiones = [];
    let guionesOk = 0;
    try {
        const guiones = require('./build-guiones.js').revisar({ staged: false });
        guionesOk = guiones.generados.size - guiones.desfasados.length;
        problemasGuiones.push(...guiones.desfasados.map((f) => `${f} no está al día con los datos: npm run build:guiones`),
            ...guiones.sobran.map((f) => `${f} sobra: no lo escribe ningún generador`));
    } catch (e) {
        problemasGuiones.push(`los generadores no se pudieron lanzar: ${e.message}`);
    }
    check('Los guiones de docs/aventuras_ordenado/ están al día con los datos', problemasGuiones, `${guionesOk} guiones`);

    // ── 17. Cada elemento encuentra lo suyo en las otras tablas: su audio, su reto y su texto, y cada texto sus párrafos
    // El padre resuelve cada elemento al activarse: su punto del mapa (14), su audio por `audio_id`, su reto por `reto_id`,
    // su texto por `texto_id` —el id de su entrada de js/textos-aventuras.js con el idioma detrás, como lo monta
    // ensamblarTexto (js/data-loader.js)— y los párrafos de ese texto, del fichero de su idioma. Lo que no casa no avisa a
    // nadie: el elemento sale sin audio, sin reto o sin texto, y un párrafo que falta deja el texto más corto. Las filas
    // pre-intro llevan «null» en su audio y en su texto a propósito, porque no tienen ni uno ni otro; en otra fila, es un agujero.
    const { TEXTOS_AVENTURAS } = await imp('js/textos-aventuras.js');
    const parrafosDe = Object.fromEntries(Object.entries(LANG_ARCHIVO_PARRAFOS)
        .map(([idioma, archivo]) => [idioma, JSON.parse(fs.readFileSync(path.join(raiz, 'js', 'parrafos-textos', `parrafos-texto-${archivo}.json`), 'utf8'))]));
    const cruceSuyo = []; let filasCruzadas = 0;
    for (const [aventuraId, porIdioma] of Object.entries(DATOS_PADRE || {})) {
        const entradasTexto = TEXTOS_AVENTURAS?.[aventuraId] || [];
        for (const [idioma, d] of Object.entries(porIdioma || {})) {
            const donde = `${aventuraId}/${idioma}`;
            const parrafos = parrafosDe[idioma];
            if (!parrafos) { cruceSuyo.push(`${donde}: el idioma no tiene fichero de párrafos (LANG_ARCHIVO_PARRAFOS)`); continue; }
            const tablas = {
                audio_id: new Set((AUDIOS_AVENTURAS?.[aventuraId]?.[idioma] || []).map((a) => a.id)),
                reto_id: new Set((RETOS_AVENTURAS?.[aventuraId]?.[idioma] || []).map((r) => r.id)),
                texto_id: new Map(entradasTexto.map((t) => [`${t.id}-${idioma}`, t])),
            };
            for (const fila of d?.elementosIDpadre || []) {
                filasCruzadas++;
                for (const [campo, tabla] of Object.entries(tablas)) {
                    const valor = fila[campo];
                    if (valor === undefined || valor === null || valor === '') continue;
                    if (valor === 'null' && campo !== 'reto_id' && fila.tipo === 'pre-intro1') continue;
                    if (!tabla.has(valor)) cruceSuyo.push(`${donde}/${fila.padreid}: ${campo} «${valor}» no está en su tabla`);
                }
                for (const n of tablas.texto_id.get(fila.texto_id)?.parrafos || []) {
                    if (!(String(n) in parrafos)) cruceSuyo.push(`${donde}/${fila.padreid}: el párrafo ${n} de ${fila.texto_id} no está en el fichero de su idioma`);
                }
            }
        }
    }
    check('Cada elemento del padre encuentra su audio, su reto y su texto, y cada texto sus párrafos, en cada idioma', cruceSuyo,
        `${filasCruzadas} elementos, todos los idiomas`);

    // ── 18. Cada reto de puzzle encuentra su puzzle, con su imagen
    // Un reto de tipo `puzzle` no lleva pregunta: lleva la página que lo enseña, `src: 'puzzle.html?id=<su id>'`, y su imagen
    // está en js/puzzles-aventuras.js, la lista de los puzzles (`{ id, imagen }`), la misma para todas las aventuras e
    // idiomas. Al enseñarse, el padre se la añade al reto (cargarRetoParaMostrar, js/data-loader.js) y hijo4 se la pasa a
    // puzzle.html en la dirección: un reto cuyo puzzle no está, o no tiene imagen, no se puede montar, y uno cuya página pide
    // otro id enseña otro puzzle. Que el fichero de cada imagen exista lo comprueba tools/verificar-rutas.js.
    const puzzleMal = []; let retosPuzzle = 0; let lista = [];
    try {
        const { PUZZLES_AVENTURAS } = await imp('js/puzzles-aventuras.js');
        if (Array.isArray(PUZZLES_AVENTURAS)) lista = PUZZLES_AVENTURAS;
        else puzzleMal.push('js/puzzles-aventuras.js no exporta la lista de los puzzles (PUZZLES_AVENTURAS)');
    } catch (e) { puzzleMal.push(`js/puzzles-aventuras.js no se puede importar: ${e.message}`); }
    const imagenDe = new Map(lista.map((p) => [p?.id, p?.imagen]));
    if (imagenDe.size !== lista.length) puzzleMal.push(`js/puzzles-aventuras.js repite ids: ${lista.length} puzzles y ${imagenDe.size} ids`);
    for (const [aventuraId, idiomas] of Object.entries(RETOS_AVENTURAS)) {
        for (const [idioma, retos] of Object.entries(idiomas || {})) {
            for (const r of Array.isArray(retos) ? retos : []) {
                if (r?.tipo !== 'puzzle') continue;
                retosPuzzle++;
                const donde = `${aventuraId}/${idioma}/${r.id}`;
                const imagen = imagenDe.get(r.id);
                if (!imagenDe.has(r.id)) puzzleMal.push(`${donde}: su puzzle no está en js/puzzles-aventuras.js`);
                else if (typeof imagen !== 'string' || !imagen.trim()) puzzleMal.push(`${donde}: su puzzle no tiene imagen`);
                if (r.src !== `puzzle.html?id=${r.id}`) puzzleMal.push(`${donde}: su página es «${r.src}» y tiene que ser puzzle.html?id=${r.id}`);
            }
        }
    }
    check('Cada reto de puzzle encuentra su puzzle, con su imagen, y su página lo pide por su id', puzzleMal,
        `${retosPuzzle} retos de puzzle, ${lista.length} puzzles`);

    return { fallos: [...fallos], oks: [...oks] };
}

function informe({ fallos, oks }) {
    if (!quiet) {
        for (const o of oks) console.log(`  ✅ ${o.nombre}${o.detalle ? ` — ${o.detalle}` : ''}`);
    }
    for (const f of fallos) {
        console.error(`  ❌ ${f.nombre} — ${f.errores.length} problema(s)`);
        f.errores.slice(0, 8).forEach((e) => console.error(`       ${e}`));
        if (f.errores.length > 8) console.error(`       … y ${f.errores.length - 8} más`);
    }
    if (fallos.length) {
        console.error(`\n[datos-aventuras] ${fallos.length} comprobación(es) en rojo.`);
        process.exit(1);
    }
    if (!quiet) console.log(`\n[datos-aventuras] ✅ Las ${oks.length} comprobaciones pasan.`);
}

if (require.main === module) revisar().then(informe).catch((e) => { console.error('[datos-aventuras] error inesperado:', e); process.exit(1); });

module.exports = { revisar };
