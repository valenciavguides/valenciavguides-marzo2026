/**
 * 277 — Los nombres de calle, por encima de las líneas que dibuja la app, en los tres mapas
 *
 * POR QUE EXISTE
 *
 * Una línea encima de una calle tapaba su nombre. El usuario: «necesito que los nombres de las calles aparezca por encima de
 * la polyline para que se vea el nombre de la calle completo». Lo que dibuja la app en un mapa va debajo de sus nombres
 * (js/estilos-mapa.js): en el padre, cada estilo lleva sus nombres arriba (conLosNombresArriba) y la app añade sus capas
 * debajo de la primera de nombres (anadirDebajoDeLosNombres); en el mapa completo y en el del vídeo, que son de Leaflet, la
 * línea va dentro de su fondo de MapLibre (lineaDebajoDeLosNombres), porque una L.polyline va en un panel de Leaflet por
 * encima de todo el fondo. Con lo que eligió el usuario en las muestras: la línea del tramo, con un borde blanco («me gusta
 * el del medio con línea blanca»); la de navegación, la verde de puntos, sin él («sólo los puntos verdes»); la ruta del mapa
 * completo, con su color, su grosor y su opacidad, sin borde; y su monumento 1, el de salida, en morado y más grande, «tal
 * como hemos hecho en p7».
 *
 *   NE-1  El padre, con el MapLibre de verdad: de la primera capa de nombres en adelante, todas son de nombres, y las de la
 *         app (el tramo, su borde, la línea de navegación, el círculo) van debajo. El tramo lleva debajo su borde blanco, 4 px
 *         más ancho, también al cambiar de zoom; se oculta y se revela con él (la línea de navegación lo oculta en AVENTURA).
 *         La línea de navegación no lleva borde.
 *   NE-2  El mapa completo: la ruta va en su fondo de MapLibre, debajo de los nombres, sin borde, con su color, su grosor,
 *         su opacidad y todos sus puntos, y ninguna línea en Leaflet. El monumento 1 lleva la pastilla de salida (morada, de
 *         letra más grande que las demás) y se ve entero, encima de lo que tenga cerca.
 *   NE-3  El mapa del vídeo: sus tres líneas (el tramo con su borde, la ruta B y el camino de vuelta, de rayas) van en su
 *         fondo de MapLibre, debajo de los nombres, y ninguna en Leaflet; al ocultarse el mapa, se van.
 *   NE-4  En el código de la app: ninguna L.polyline, y addLayer solo en js/estilos-mapa.js.
 *
 * ROJO ANTES QUE VERDE: con el código de antes caen los cuatro: NE-1 (los nombres del satélite y del callejero, debajo de las
 * capas de los otros modos; el tramo, sin borde), NE-2 y NE-3 (las líneas, en Leaflet) y NE-4 (las L.polyline de los dos
 * mapas de Leaflet y los addLayer de js/funciones-mapa.js).
 */
'use strict';

const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');
const { arrancarConMapLibreReal } = require('./helpers/maplibre-real');
const { capturarMapaLeaflet, lineasDelFondo } = require('./helpers/mapa-leaflet');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const INICIO = { lat: 39.47876, lng: -0.37626 };
const BLANCO = '#ffffff';

/** Las capas del mapa del padre, en su orden: su id, su tipo y, de las líneas de la app, su pintura. */
const capasDelPadre = (page) => page.evaluate(() => {
  const mapa = globalThis.__e2eMapa;
  return mapa.getLayersOrder().map((id) => {
    const tipo = mapa.getLayer(id).type;
    if (tipo !== 'line' || !id.startsWith('vv-')) return { id, tipo };
    const pintura = (propiedad) => mapa.getPaintProperty(id, propiedad) ?? null;
    return { id, tipo, color: pintura('line-color'), grosor: pintura('line-width'), opacidad: pintura('line-opacity'), rayas: pintura('line-dasharray') };
  });
});

/** De la primera capa de nombres en adelante, las que no son de nombres (tiene que ser ninguna), y cuántas capas tiene la app. */
function encimaDeLosNombres(capas) {
  const primera = capas.findIndex((c) => c.tipo === 'symbol');
  return {
    hayNombres: primera >= 0,
    noSonNombres: capas.slice(primera).filter((c) => c.tipo !== 'symbol').map((c) => c.id),
    deLaApp: capas.filter((c) => c.id.startsWith('vv-')).length > 0,
  };
}

/** Los tramos (las líneas azules de la app), cada uno con la capa que lleva justo debajo. */
const tramos = (capas) => capas.flatMap((c, i) => (/^vv-polyline-\d+-layer$/.test(c.id) && c.color === '#3388ff' ? [{ linea: c, debajo: capas[i - 1] }] : []));

/** Las teselas del callejero, servidas aquí, vacías; los glifos, sin servir. */
async function teselasEnLocal(page) {
  await page.route('https://vt-mapabase.idee.es/**', (route) => route.fulfill({ status: 200, contentType: 'application/x-protobuf', body: Buffer.alloc(0) }));
  await page.route('https://tiles.openfreemap.org/**', (route) => route.fulfill({ status: 404, body: '' }));
}

// Sin el service worker: con él activo, en WebKit `page.route` no atiende las teselas que pide la página (spec 253).
test.use({ serviceWorkers: 'block' });

test.describe('NE — Los nombres de calle, por encima de las líneas de la app', () => {
  test('NE-1. El padre: los nombres, las últimas capas; el tramo, con su borde blanco; la navegación, sin él', async ({ page, context }) => {
    test.setTimeout(180_000);
    await arrancarConMapLibreReal(page, context, INICIO);
    expect(await page.evaluate(async () => {
      globalThis.aventuraSeleccionada = 'Aventura1';
      globalThis.idiomaSeleccionado = 'es';
      return globalThis.__cargarDatosAventuraDiferidos();
    }), 'la fase 2 de la Aventura1 en español').toBe(true);
    await cargarHijosDelPadre(page);
    const tramo = () => globalThis.dispatchEvent(new CustomEvent('vv-parada-cambiada', { detail: { origen: 'padre', datos: { idPunto: 'Av1-TR-1' } } }));
    await page.evaluate(tramo);
    await expect.poll(async () => tramos(await capasDelPadre(page)).length, { timeout: 30_000, message: 'el tramo, en el mapa' }).toBe(1);
    const [{ linea: { id: idTramo } }] = tramos(await capasDelPadre(page));

    // El orden y el borde, en dos zooms: el borde crece con su línea.
    const grosores = [];
    for (const zoom of [15, 18]) {
      await page.evaluate((z) => globalThis.__e2eMapa.jumpTo({ zoom: z }), zoom);
      await expect.poll(async () => {
        const capas = await capasDelPadre(page);
        const [{ linea, debajo }] = tramos(capas);
        return { zoom: await page.evaluate(() => globalThis.__e2eMapa.getZoom()), orden: encimaDeLosNombres(capas), debajo: debajo?.id, borde: debajo && { color: debajo.color, grosor: debajo.grosor - linea.grosor, opacidad: debajo.opacidad } };
      }, { timeout: 10_000, message: `zoom ${zoom}: los nombres arriba y el tramo con su borde blanco, 4 px más ancho` }).toEqual({
        zoom,
        orden: { hayNombres: true, noSonNombres: [], deLaApp: true },
        debajo: `${idTramo}-borde`,
        borde: { color: BLANCO, grosor: 4, opacidad: 0.85 },
      });
      grosores.push(tramos(await capasDelPadre(page))[0].linea.grosor);
    }
    expect(grosores[0], 'control: el tramo cambia de grosor entre el zoom 15 y el 18').not.toBe(grosores[1]);

    // En AVENTURA, la línea de navegación (la de btn-ubicacion, con lo que le pasa el padre) oculta el tramo, y con él su
    // borde; ella no lleva borde. Al revelarse, vuelven los dos.
    await page.evaluate(() => globalThis.mensajeria.despacharLocal({ tipo: 'SISTEMA.CAMBIO_MODO', datos: { modo: 'aventura' } }));
    await page.evaluate(tramo);
    await expect.poll(async () => tramos(await capasDelPadre(page)).map(({ linea, debajo }) => [linea.opacidad, debajo?.opacidad]), {
      timeout: 30_000, message: 'en AVENTURA, el tramo a la vista con su borde',
    }).toContainEqual([0.7, 0.85]);
    const navegacion = await page.evaluate(async (c) => {
      const mod = await import('/js/funciones-mapa.js');
      const linea = mod.dibujarPolylineNavegacion({ origen: { lat: c.lat - 0.001, lng: c.lng }, destino: c, opciones: { color: '#3eff3f', opacity: 0.8, dashArray: '0, 2' } });
      return linea?.layerId ?? null;
    }, INICIO);
    expect(navegacion, 'la línea de navegación, creada en el acto').not.toBeNull();
    const conNavegacion = await capasDelPadre(page);
    expect(encimaDeLosNombres(conNavegacion), 'con la línea de navegación, los nombres siguen arriba').toEqual({ hayNombres: true, noSonNombres: [], deLaApp: true });
    expect(conNavegacion.map((c) => c.id).filter((id) => id.startsWith(navegacion)), 'la línea de navegación, sin borde').toEqual([navegacion]);
    expect(tramos(conNavegacion).map(({ linea, debajo }) => [linea.opacidad, debajo?.opacidad]), 'el tramo, oculto, y su borde con él')
      .toEqual(tramos(conNavegacion).map(() => [0, 0]));
    await page.evaluate(async () => (await import('/js/funciones-mapa.js')).revelarNavegacion());
    expect(tramos(await capasDelPadre(page)).map(({ linea, debajo }) => [linea.opacidad, debajo?.opacidad]), 'revelado, el tramo vuelve con su borde')
      .toEqual(tramos(conNavegacion).map(() => [0.7, 0.85]));

    // El círculo naranja de llegada, que en AVENTURA sale con cada lectura del GPS, también debajo de los nombres.
    await page.evaluate(async (c) => {
      const [{ actualizarMarcadorUsuario }, { MODOS }] = await Promise.all([import('/js/funciones-mapa.js'), import('/js/constants.js')]);
      actualizarMarcadorUsuario(c.lat, c.lng, 5, MODOS.AVENTURA);
    }, INICIO);
    await expect.poll(async () => {
      const capas = await capasDelPadre(page);
      return { circulo: capas.filter((c) => /^vv-circulo-\d+-(fill|line)$/.test(c.id)).map((c) => c.tipo).sort(), orden: encimaDeLosNombres(capas) };
    }, { timeout: 10_000, message: 'el círculo de llegada, en el mapa y debajo de los nombres' }).toEqual({
      circulo: ['fill', 'line'],
      orden: { hayNombres: true, noSonNombres: [], deLaApp: true },
    });
  });

  test('NE-2. El mapa completo: la ruta en su fondo, debajo de los nombres y sin borde; el 1, en morado y más grande', async ({ page }) => {
    test.setTimeout(120_000);
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await teselasEnLocal(page);
    await gotoAndWaitForFase1(page);
    await expect.poll(() => page.evaluate(() => globalThis.mensajeria.tieneControlador('NAVEGACION.MOSTRAR_MAPA_COMPLETO')), { timeout: 20_000 }).toBe(true);
    // Los puntos de la ruta de la tabla: el de cada inicio y parada y el camino de cada tramo (puntosDelCamino, js/utils.js).
    const puntosDeLaRuta = await page.evaluate(async () => {
      globalThis.aventuraSeleccionada = 'Aventura1';
      globalThis.idiomaSeleccionado = 'es';
      await globalThis.__cargarDatosAventuraDiferidos();
      const { puntosDelCamino } = await import('/js/utils.js');
      const tabla = globalThis.__vv_DATOS_AVENTURAS.Aventura1.coordenadas;
      await globalThis.mensajeria.despacharLocal({ tipo: globalThis.TIPOS_MENSAJE.NAVEGACION.MOSTRAR_MAPA_COMPLETO, datos: {} });
      return tabla.reduce((n, e) => n + (e.tipo === 'parada' || e.tipo === 'inicio' ? 1 : e.tipo === 'tramo' ? puntosDelCamino(e).length : 0), 0);
    });
    await expect.poll(() => page.frames().some((f) => f.url().includes('mapa-completo.html')), { timeout: 10_000 }).toBe(true);
    const marco = page.frames().find((f) => f.url().includes('mapa-completo.html'));
    await capturarMapaLeaflet(marco);
    await expect.poll(async () => (await lineasDelFondo(marco))?.lineas.length ?? 0, { timeout: 20_000, message: 'la ruta, en el fondo del mapa' }).toBeGreaterThan(0);
    const fondo = await lineasDelFondo(marco);
    expect(fondo.lineas, 'una línea, la de la ruta: debajo de los nombres, sin borde, con su pintura y todos sus puntos').toEqual([
      expect.objectContaining({ debajoDeLosNombres: true, color: '#2255cc', grosor: 5, opacidad: 0.85, rayas: null, puntos: puntosDeLaRuta }),
    ]);
    expect(fondo.enLeaflet, 'y ninguna línea en Leaflet').toBe(0);

    await marco.waitForFunction(() => document.querySelectorAll('.monumento-marker').length > 1, null, { timeout: 20_000 });
    const pastillas = await marco.evaluate(() => {
      const medir = (el) => {
        const caja = el.getBoundingClientRect();
        const estilo = getComputedStyle(el);
        return { numero: el.textContent.replace('🏛️', '').trim(), fondo: estilo.backgroundColor, letra: parseFloat(estilo.fontSize), x: caja.left + caja.width / 2, y: caja.top + caja.height / 2 };
      };
      const todas = [...document.querySelectorAll('.monumento-marker')];
      const salida = todas.filter((el) => el.classList.contains('salida'));
      const medidas = salida.map(medir);
      return {
        salida: medidas.map(({ numero, fondo, letra }) => ({ numero, fondo, letra })),
        letraDeLasDemas: Math.max(...todas.filter((el) => !el.classList.contains('salida')).map((el) => parseFloat(getComputedStyle(el).fontSize))),
        seVe: medidas.length === 1 && salida[0].contains(document.elementFromPoint(medidas[0].x, medidas[0].y)),
      };
    });
    expect(pastillas.salida.map(({ numero, fondo }) => ({ numero, fondo })), 'una pastilla de salida, la del 1, en morado').toEqual([{ numero: '1', fondo: 'rgb(142, 36, 170)' }]);
    expect(pastillas.salida[0].letra, 'de letra más grande que la de las demás').toBeGreaterThan(pastillas.letraDeLasDemas);
    expect(pastillas.seVe, 'y se ve entera: encima de lo que tenga cerca').toBe(true);
  });

  test('NE-3. El mapa del vídeo: sus tres líneas en su fondo, debajo de los nombres; al ocultarse el mapa, se van', async ({ page }) => {
    test.setTimeout(120_000);
    await teselasEnLocal(page);
    // Sin los textos de Jaime el vídeo no empieza (run() los espera): el mapa no lo mueve ninguna escena, solo este spec.
    await page.route('**/publico/textos/**/jaime.json', (route) => route.abort());
    await page.goto('/video-intro.html?lang=es');
    // _leafletListo, MC y RA son del <script> clásico de la página, no propiedades de globalThis: se nombran en una expresión.
    await page.evaluate("_leafletListo.then((piezas) => { MC.init(piezas); MC.showInset(RA); MC.showFull(RA); MC.showAll(); MC.showSec([39.4748, -0.3815], RA.path[0]); })");
    await capturarMapaLeaflet(page);
    await expect.poll(async () => (await lineasDelFondo(page))?.lineas.length ?? 0, { timeout: 20_000, message: 'las tres líneas y el borde del tramo, en el fondo' }).toBe(4);
    const fondo = await lineasDelFondo(page);
    const sinSitio = ({ id, posicion, ...resto }) => resto;
    expect(fondo.lineas.map(sinSitio), 'debajo de los nombres: el tramo con su borde blanco, y las dos de rayas sin él').toEqual([
      { debajoDeLosNombres: true, color: BLANCO, grosor: 10, opacidad: 0.85, rayas: null, puntos: expect.any(Number) },
      { debajoDeLosNombres: true, color: '#3388ff', grosor: 6, opacidad: 0.92, rayas: null, puntos: expect.any(Number) },
      { debajoDeLosNombres: true, color: '#3388ff', grosor: 5, opacidad: 0.75, rayas: [1.2, 0.8], puntos: expect.any(Number) },
      { debajoDeLosNombres: true, color: '#9b59b6', grosor: 5, opacidad: 0.88, rayas: [1.8, 1.4], puntos: 2 },
    ]);
    expect(fondo.lineas[0].id, 'el borde, justo debajo de su tramo').toBe(`${fondo.lineas[1].id}-borde`);
    expect(fondo.enLeaflet, 'ninguna línea en Leaflet').toBe(0);
    await page.evaluate('MC.hide()');
    await expect.poll(async () => (await lineasDelFondo(page))?.lineas.length, { timeout: 10_000, message: 'al ocultarse el mapa, las líneas se van' }).toBe(0);
  });

  test('NE-4. En el código de la app: ninguna L.polyline, y addLayer solo en js/estilos-mapa.js', () => {
    const raiz = path.join(__dirname, '..', '..');
    const de = (carpeta, extension) => fs.readdirSync(path.join(raiz, carpeta)).filter((f) => f.endsWith(extension)).map((f) => (carpeta ? `${carpeta}/${f}` : f));
    const ficheros = [...de('', '.html'), ...de('js', '.js'), ...de('tools', '.js')];
    const hallados = [];
    for (const f of ficheros) {
      fs.readFileSync(path.join(raiz, f), 'utf8').split(/\r?\n/).forEach((l, i) => {
        if (/\bL\.polyline\(/.test(l)) hallados.push(`${f}:${i + 1}: L.polyline`);
        if (/\.addLayer\(/.test(l) && f !== 'js/estilos-mapa.js') hallados.push(`${f}:${i + 1}: addLayer`);
      });
    }
    expect(ficheros.filter((f) => ['mapa-completo.html', 'video-intro.html', 'codigo-padre.html', 'js/funciones-mapa.js', 'js/estilos-mapa.js'].includes(f)),
      'control: entre los leídos, los tres mapas y sus módulos').toHaveLength(5);
    expect(hallados, 'las líneas y las capas de los mapas, por js/estilos-mapa.js').toEqual([]);
  });
});
