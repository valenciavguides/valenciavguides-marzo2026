/**
 * 278 — El vídeo de introducción numera sus páginas por su orden, y la página 13 enseña el botón de cambio de idioma
 *
 * POR QUE EXISTE
 *
 * Cada página del vídeo (video-intro.html) pedía su texto con un número escrito a mano (showBubble(7)), y los textos
 * (JAIME_SCENES, js/traducciones-ui.js) tenían un hueco null: una página nueva obligaba a renumerar a mano, y los rótulos
 * de los comentarios (P8, P10…) no coincidían con la página que se ve. El usuario: «aprovecharía para renumerarlos de modo
 * que número y página coincidan, y quitar el hueco». Ahora el orden de la lista de run() es lo único que numera las páginas:
 * cada escena recibe su índice y pide con él su texto. La página 13, nueva, enseña el botón de cambio de idioma (segundo de
 * la columna derecha de la maqueta) y, al pulsarlo, la ventana de las 12 banderas del catálogo de idiomas (spec 210); su texto lleva tres
 * párrafos, el segundo en negrita, y la banda lo pinta como HTML.
 *
 *   VP-1  En el código: tantas páginas en run() como textos en JAIME_SCENES, sin null; run() le pasa a cada escena su
 *         índice; cada escena lo recibe y pide con él su texto; ningún showBubble con un número; y el rótulo P<k> de cada
 *         escena es su página.
 *   VP-2  La página 13 en marcha: el botón, segundo de la columna derecha; la banda con el texto de jaime.json en tres
 *         párrafos, el segundo en negrita; la ventana con las 12 banderas del catálogo de idiomas, en su orden y cargadas,
 *         entera en el hueco que deja la banda; y con el botón de seguir, la ventana se cierra y la escena acaba.
 *   VP-3  Lo mismo en un móvil pequeño (360 × 640) y con el idioma del texto más largo de la página 13: la ventana sigue
 *         cabiendo entera sobre la banda.
 *
 * ROJO ANTES QUE VERDE: con el vídeo de antes caen los tres: diecinueve páginas para veinte textos con un null, los
 * showBubble con número y los rótulos que no son su página (VP-1), y sin la escena ni el botón (VP-2 y VP-3).
 */
'use strict';

const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { stubCDNResources } = require('./helpers/boot');
const { importarModulo } = require('../../tools/lib/importar-texto.js');

const RAIZ = path.join(__dirname, '..', '..');
const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const LEAFLET_STUB = path.join(__dirname, 'helpers/leaflet-stub.js');
const leerVideo = () => fs.readFileSync(path.join(RAIZ, 'video-intro.html'), 'utf8');

/** Las escenas de run(), en su orden (la lista `scenes`). */
function escenasDeRun(html) {
  const m = /const scenes=\[([^\]]*)\]/.exec(html);
  return m ? m[1].split(',').map((s) => s.trim()).filter(Boolean) : [];
}

/** El texto de una página en la copia pública de un idioma (la que lee el vídeo; la hace tools/build-demo.js). */
const textosPublicos = (carpeta) => JSON.parse(fs.readFileSync(path.join(RAIZ, `publico/textos/${carpeta}/jaime.json`), 'utf8')).escenas;

test.describe('278 — El vídeo numera sus páginas por su orden; la página 13, el botón de idioma', () => {
  test('VP-1. Una página por texto, cada escena con su índice y cada rótulo con su página', async () => {
    const html = leerVideo();
    const { JAIME_SCENES } = await importarModulo('js/traducciones-ui.js');
    const escenas = escenasDeRun(html);
    const fallos = [];
    if (escenas.length === 0) fallos.push('no se encuentra la lista de escenas de run()');
    if (escenas.length !== JAIME_SCENES.length) fallos.push(`${escenas.length} páginas en run() y ${JAIME_SCENES.length} textos en JAIME_SCENES`);
    JAIME_SCENES.forEach((e, n) => { if (e === null || typeof e !== 'object') fallos.push(`JAIME_SCENES[${n}]: sin texto`); });
    if (!/for\(const \[indice, fn\] of scenes\.entries\(\)\)\{/.test(html)) fallos.push('run() no recorre las escenas con su índice');
    if (!html.includes('await fn(indice);')) fallos.push('run() no le pasa a cada escena su índice');
    const conNumero = html.match(/showBubble\(\s*\d+\s*\)/g) || [];
    if (conNumero.length) fallos.push(`showBubble con un número: ${conNumero.join(', ')}`);
    escenas.forEach((nombre, k) => {
      const firma = `async function ${nombre}(indice){`;
      const veces = html.split(firma).length - 1;
      if (veces !== 1) { fallos.push(`${nombre}: la firma «${firma}» sale ${veces} veces`); return; }
      const inicio = html.indexOf(firma);
      const cuerpo = html.slice(inicio, html.indexOf('\n}', inicio));
      if (!cuerpo.includes('showBubble(indice)')) fallos.push(`${nombre}: no pide su texto con su índice`);
      const rotulo = html.slice(0, inicio).split(/\r?\n/).at(-2);
      const m = /^\/\* ── P(\d+): .* ── \*\/$/.exec(rotulo);
      if (!m) fallos.push(`${nombre}: sin rótulo P<k> encima (${rotulo})`);
      else if (Number(m[1]) !== k + 1) fallos.push(`${nombre}: rótulo P${m[1]}, y es la página ${k + 1}`);
    });
    const rotulos = html.match(/^\/\* ── P\d+/gm) || [];
    if (rotulos.length !== escenas.length) fallos.push(`${rotulos.length} rótulos P<k> para ${escenas.length} páginas`);
    expect(fallos, 'las páginas del vídeo, numeradas por su orden').toEqual([]);
  });

  /** La escena 13 en marcha, con la primera página esperando su botón de seguir (run() se queda ahí). */
  async function paginaDelIdioma(page, idioma, carpeta) {
    await page.addInitScript({ path: MAPLIBRE_STUB });
    // El vídeo corre sus escenas con un Leaflet de mentira, sin pedir teselas (helpers/leaflet-stub.js).
    await page.addInitScript({ path: LEAFLET_STUB });
    await stubCDNResources(page);
    await page.goto(`/video-intro.html?lang=${idioma}`);
    await page.waitForSelector('#jaime-band.on.next-ready', { state: 'attached', timeout: 30_000 });
    const indice = escenasDeRun(leerVideo()).indexOf('sceneIdioma');
    expect(indice, 'la escena del botón de idioma, en run()').toBe(12);
    // Como run() antes de cada escena: los dos caballeros de la primera, fuera, y la capa de encima, limpia.
    await page.evaluate((i) => {
      [$('knight'), $('knight2')].forEach((k) => { if (k) { k.classList.remove('show', 'bounce', 'walk', 'knight-fullbody'); k.style.cssText = 'display:none'; } });
      clearOv();
      globalThis.__esperaDeLaPrimera = _bandResolve;
      globalThis.__finDeLaEscena = sceneIdioma(i);
    }, indice);
    // La ventana, con las doce banderas cargadas, y la escena ya esperando su botón de seguir.
    await expect.poll(() => page.evaluate(() => {
      const imgs = [...document.querySelectorAll('#overlay-layer .banderas-idioma img')];
      return {
        banderas: imgs.length,
        cargadas: imgs.filter((img) => img.complete && img.naturalWidth > 0).length,
        esperando: _bandResolve !== null && _bandResolve !== globalThis.__esperaDeLaPrimera,
      };
    }), { timeout: 30_000, message: 'la ventana de las doce banderas, y la escena esperando su botón de seguir' })
      .toEqual({ banderas: 12, cargadas: 12, esperando: true });
    const leer = () => page.evaluate(() => {
      const caja = (el) => { const r = el.getBoundingClientRect(); return { top: r.top, bottom: r.bottom }; };
      const texto = document.getElementById('jaime-band-text');
      return {
        columna: [...document.querySelectorAll('#scene-layer .col-wrap > .boton')].map((b) => b.id),
        imagenDelBoton: document.querySelector('#scene-layer #b2 img')?.getAttribute('src') ?? '',
        banderas: [...document.querySelectorAll('#overlay-layer .banderas-idioma img')].map((img) => img.getAttribute('src')),
        html: texto.innerHTML,
        parrafos: [...texto.children].map((p) => p.tagName),
        negrita: [...texto.children].map((p) => Boolean(p.querySelector('strong'))),
        banda: caja(document.getElementById('jaime-band')),
        hueco: caja(document.getElementById('overlay-layer')),
        tarjeta: caja(document.querySelector('#overlay-layer .float-card')),
      };
    });
    // El hueco sobre la banda se ajusta con una transición: se espera a que acabe en el borde de la banda.
    await expect.poll(async () => { const v = await leer(); return Math.abs(v.hueco.bottom - v.banda.top) < 1; },
      { timeout: 10_000, message: 'el hueco de la ventana acaba donde empieza la banda' }).toBe(true);
    const vista = await leer();
    expect(vista.columna.slice(0, 2), 'el botón de idioma, segundo de la columna derecha').toEqual(['b1', 'b2']);
    expect(vista.imagenDelBoton.endsWith('H2-fotoidioma.png'), `la imagen del botón (${vista.imagenDelBoton})`).toBe(true);
    const { MAPEO_IDIOMAS } = await importarModulo('js/indice-aventuras.js');
    expect(vista.banderas, 'las banderas del catálogo de idiomas, en su orden').toEqual(Object.values(MAPEO_IDIOMAS).map((i) => i.bandera));
    expect(vista.html, 'el texto de la página 13, de la copia pública del idioma').toBe(textosPublicos(carpeta)[indice]);
    expect(vista.parrafos, 'tres párrafos').toEqual(['P', 'P', 'P']);
    expect(vista.negrita, 'el segundo, en negrita').toEqual([false, true, false]);
    expect(vista.banda.top, 'la banda, entera en la pantalla').toBeGreaterThanOrEqual(0);
    expect(vista.tarjeta.top, 'la ventana empieza dentro del hueco').toBeGreaterThanOrEqual(vista.hueco.top - 0.5);
    expect(vista.tarjeta.bottom, 'la ventana acaba antes de la banda').toBeLessThanOrEqual(vista.hueco.bottom + 0.5);
    // Con el botón de seguir, la escena cierra la ventana y acaba.
    await page.click('#band-next-btn');
    await page.evaluate(() => globalThis.__finDeLaEscena);
    expect(await page.evaluate(() => document.getElementById('overlay-layer').innerHTML), 'la ventana, cerrada').toBe('');
  }

  test('VP-2. La página 13: el botón, su texto en tres párrafos y la ventana de las 12 banderas', async ({ page }) => {
    await paginaDelIdioma(page, 'es', 'espanol');
  });

  test('VP-3. En un móvil pequeño y con el texto más largo, la ventana cabe sobre la banda', async ({ page }) => {
    const [{ JAIME_SCENES }, { LANG_ARCHIVO_PARRAFOS }] = await Promise.all([importarModulo('js/traducciones-ui.js'), importarModulo('js/data-loader.js')]);
    const indice = escenasDeRun(leerVideo()).indexOf('sceneIdioma');
    expect(indice, 'la escena del botón de idioma, en run()').toBe(12);
    const pagina = JAIME_SCENES[indice];
    const largo = (i) => pagina[i].replace(/<[^>]+>/g, '').length;
    const idioma = Object.keys(pagina).reduce((a, b) => (largo(b) > largo(a) ? b : a));
    await page.setViewportSize({ width: 360, height: 640 });
    await paginaDelIdioma(page, idioma, LANG_ARCHIVO_PARRAFOS[idioma]);
  });
});
