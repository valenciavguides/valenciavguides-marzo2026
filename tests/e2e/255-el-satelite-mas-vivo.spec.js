/**
 * 255 — El satélite, más vivo, y su miniatura del selector igual que el mapa
 *
 * POR QUE EXISTE
 *
 * El satélite (las ortofotos del PNOA) se pinta más vivo, con una pintura que cambia con el zoom (`PINTURA_SATELITE` en
 * js/estilos-mapa.js), la propuesta que eligió el usuario: de lejos, hasta el zoom 15,5, la muestra D (`raster-saturation`
 * 0,65, `raster-contrast` 0,3 y `raster-brightness-min` 0,05); de cerca, desde el 17,5, la B (0,7, 0,2 y 0,08); entre los
 * dos, la mezcla lineal. Su miniatura del selector de mapa es una tesela del PNOA de zoom 13, y la imita con un filtro SVG
 * hecho con la pintura de ese zoom (`pinturaSateliteEnZoom`: la de lejos) y las mismas fórmulas que aplica MapLibre a una
 * capa raster (`_filtroComoLaPintura`, codigo-padre.html).
 *
 *   SV-1  Con el MapLibre de verdad: la capa del satélite lleva esa pintura, la que va de la D a la B con el zoom.
 *   SV-2  La miniatura, con una tesela de un solo color: la del satélite pinta lo que daría el shader de MapLibre con la
 *         pintura de lejos (la saturación contra la media de R, G y B, el contraste alrededor de 0,5 y el brillo entre su
 *         mínimo y su máximo). Control: la del callejero, sin filtro, pinta el color tal cual.
 *   SV-3  Con el MapLibre de verdad, en los zooms 15,5, 16,5 y 17,5: la pintura que aplica (la evaluada por MapLibre en ese
 *         zoom) es la D, la mezcla y la B, y `pinturaSateliteEnZoom` da lo mismo.
 *
 * ROJO ANTES QUE VERDE: con la pintura fija de antes caen SV-1 y SV-3; sin el filtro de la miniatura, SV-2 (pinta el color
 * tal cual).
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const zlib = require('zlib');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');
const { arrancarConMapLibreReal } = require('./helpers/maplibre-real');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const LEJOS = { 'raster-saturation': 0.65, 'raster-contrast': 0.3, 'raster-brightness-min': 0.05 };
const CERCA = { 'raster-saturation': 0.7, 'raster-contrast': 0.2, 'raster-brightness-min': 0.08 };
const ZOOM_LEJOS = 15.5;
const ZOOM_CERCA = 17.5;
/** La pintura a una fracción `t` del camino de la de lejos a la de cerca. */
const mezcla = (t) => Object.fromEntries(Object.keys(LEJOS).map((clave) => [clave, LEJOS[clave] + (CERCA[clave] - LEJOS[clave]) * t]));
const redondear = (pintura) => Object.fromEntries(Object.entries(pintura).map(([clave, v]) => [clave, Math.round(v * 1e6) / 1e6]));
const COLOR = [150, 110, 90];

// ── PNG: uno de un solo color para servir, y la lectura de un píxel de una captura ──
const TABLA_CRC = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const byte of buf) c = TABLA_CRC[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
function trozo(tipo, contenido) {
  const largo = Buffer.alloc(4);
  largo.writeUInt32BE(contenido.length);
  const conTipo = Buffer.concat([Buffer.from(tipo, 'ascii'), contenido]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(conTipo));
  return Buffer.concat([largo, conTipo, crc]);
}
/** Un PNG de `lado` × `lado` de un solo color RGB. */
function pngDeUnColor([r, g, b], lado = 64) {
  const fila = Buffer.concat([Buffer.from([0]), Buffer.from(Array.from({ length: lado }, () => [r, g, b]).flat())]);
  const cabecera = Buffer.alloc(13);
  cabecera.writeUInt32BE(lado, 0);
  cabecera.writeUInt32BE(lado, 4);
  cabecera[8] = 8; // 8 bits por canal
  cabecera[9] = 2; // RGB
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    trozo('IHDR', cabecera),
    trozo('IDAT', zlib.deflateSync(Buffer.concat(Array.from({ length: lado }, () => fila)))),
    trozo('IEND', Buffer.alloc(0)),
  ]);
}
/** El píxel del centro de una captura PNG de Playwright (8 bits por canal, RGB o RGBA, sin entrelazar). */
function pixelDelCentro(png) {
  let pos = 8;
  let ancho = 0;
  let alto = 0;
  let bpp = 0;
  const datos = [];
  while (pos < png.length) {
    const largo = png.readUInt32BE(pos);
    const tipo = png.toString('ascii', pos + 4, pos + 8);
    const contenido = png.subarray(pos + 8, pos + 8 + largo);
    if (tipo === 'IHDR') {
      ancho = contenido.readUInt32BE(0);
      alto = contenido.readUInt32BE(4);
      bpp = { 2: 3, 6: 4 }[contenido[9]] ?? 0;
      expect({ bits: contenido[8], rgb: bpp > 0, entrelazado: contenido[12] }, 'control: captura de 8 bits, RGB o RGBA, sin entrelazar')
        .toEqual({ bits: 8, rgb: true, entrelazado: 0 });
    }
    if (tipo === 'IDAT') datos.push(contenido);
    pos += 12 + largo;
  }
  const crudo = zlib.inflateSync(Buffer.concat(datos));
  const paso = ancho * bpp;
  const filas = [];
  for (let y = 0; y < alto; y++) {
    const filtro = crudo[y * (paso + 1)];
    const fila = Buffer.from(crudo.subarray(y * (paso + 1) + 1, (y + 1) * (paso + 1)));
    const arriba = filas[y - 1] || Buffer.alloc(paso);
    for (let i = 0; i < paso; i++) {
      const izq = i >= bpp ? fila[i - bpp] : 0;
      const sup = arriba[i];
      const supIzq = i >= bpp ? arriba[i - bpp] : 0;
      let suma = 0;
      if (filtro === 1) suma = izq;
      else if (filtro === 2) suma = sup;
      else if (filtro === 3) suma = Math.floor((izq + sup) / 2);
      else if (filtro === 4) {
        const p = izq + sup - supIzq;
        const [pa, pb, pc] = [Math.abs(p - izq), Math.abs(p - sup), Math.abs(p - supIzq)];
        suma = pa <= pb && pa <= pc ? izq : pb <= pc ? sup : supIzq;
      }
      fila[i] = (fila[i] + suma) & 0xff;
    }
    filas.push(fila);
  }
  const x = Math.floor(ancho / 2);
  const y = Math.floor(alto / 2);
  return [...filas[y].subarray(x * bpp, x * bpp + 3)];
}

/** Lo que el shader de MapLibre hace con un color, con una pintura raster (js/vendor/maplibre-gl-csp.js). */
function comoMapLibre([r, g, b], pintura) {
  const s = pintura['raster-saturation'] ?? 0;
  const c = pintura['raster-contrast'] ?? 0;
  const bajo = pintura['raster-brightness-min'] ?? 0;
  const alto = pintura['raster-brightness-max'] ?? 1;
  const f = s > 0 ? 1 - 1 / (1.001 - s) : -s;
  const k = c > 0 ? 1 / (1 - c) : 1 + c;
  const rgb = [r, g, b].map((v) => v / 255);
  const media = (rgb[0] + rgb[1] + rgb[2]) / 3;
  return rgb
    .map((v) => v + (media - v) * f)
    .map((v) => (v - 0.5) * k + 0.5)
    .map((v) => bajo + (alto - bajo) * v)
    .map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255));
}

const cerca = (a, b, margen) => a.every((v, i) => Math.abs(v - b[i]) <= margen);

test.describe('SV — El satélite, más vivo, y su miniatura igual que el mapa', () => {
  test('SV-1. Con el MapLibre de verdad, la capa del satélite lleva la pintura elegida, de la D a la B con el zoom', async ({ page, context }) => {
    test.setTimeout(120_000);
    await arrancarConMapLibreReal(page, context, { lat: 39.47876, lng: -0.37626 });
    const pintura = await page.evaluate((claves) => Object.fromEntries(
      claves.map((clave) => [clave, globalThis.__e2eMapa.getPaintProperty('satelite-layer', clave)]),
    ), Object.keys(LEJOS));
    expect(pintura).toEqual(Object.fromEntries(Object.keys(LEJOS).map((clave) => [clave, ['interpolate', ['linear'], ['zoom'], ZOOM_LEJOS, LEJOS[clave], ZOOM_CERCA, CERCA[clave]]])));
  });

  test('SV-3. Con el MapLibre de verdad, la pintura que aplica: la D de lejos, la B de cerca y la mezcla entre las dos', async ({ page, context }) => {
    test.setTimeout(120_000);
    await arrancarConMapLibreReal(page, context, { lat: 39.47876, lng: -0.37626 });
    for (const [zoom, esperada] of [[ZOOM_LEJOS, LEJOS], [(ZOOM_LEJOS + ZOOM_CERCA) / 2, mezcla(0.5)], [ZOOM_CERCA, CERCA]]) {
      const medido = await page.evaluate(async ({ z, claves }) => {
        const mapa = globalThis.__e2eMapa;
        const pintado = new Promise((r) => { mapa.once('render', r); });
        mapa.jumpTo({ zoom: z });
        await pintado;
        // Lo que MapLibre evalúa de la pintura en el zoom de ahora, al pintar: lo que llega al shader.
        const capa = mapa.style.getLayer('satelite-layer');
        const { pinturaSateliteEnZoom } = await import('/js/estilos-mapa.js');
        return {
          zoom: mapa.getZoom(),
          enElMapa: Object.fromEntries(claves.map((clave) => [clave, capa.paint.get(clave)])),
          enLaMiniatura: pinturaSateliteEnZoom(z),
        };
      }, { z: zoom, claves: Object.keys(LEJOS) });
      expect(medido.zoom, 'control: el mapa, en ese zoom').toBe(zoom);
      expect(redondear(medido.enElMapa), `zoom ${zoom}: la pintura que aplica MapLibre`).toEqual(redondear(esperada));
      expect(redondear(medido.enLaMiniatura), `zoom ${zoom}: y pinturaSateliteEnZoom, la misma`).toEqual(redondear(esperada));
    }
  });

  test.describe('sin service worker', () => {
  // El padre registra su service worker, y lo que pasa por él no lo ve page.route: la miniatura llegaría de la red de verdad.
  // El worker no toca lo que se pide a otro origen (sw.js), así que bloquearlo no cambia lo que se mide.
  test.use({ serviceWorkers: 'block' });
  test('SV-2. La miniatura del satélite pinta lo que daría el mapa; la del callejero, el color tal cual', async ({ page, context }) => {
    test.setTimeout(120_000);
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: 39.47876, longitude: -0.37626 });
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    // La miniatura del satélite (una tesela del PNOA) y la del callejero (una imagen de la app), de un solo color.
    const tesela = pngDeUnColor(COLOR);
    await page.route(/\/wmts\/pnoa-ma\?.*tilematrix=13&tilerow=3115&tilecol=4088/, (route) => route.fulfill({ contentType: 'image/png', body: tesela }));
    await page.route('**/mapa-thumb-callejero.png*', (route) => route.fulfill({ contentType: 'image/png', body: tesela }));
    await gotoAndWaitForFase1(page);
    await page.waitForFunction(() => getComputedStyle(document.getElementById('loading-overlay')).display === 'none', null, { timeout: 30_000 });
    // El selector, a la vista y abierto, como lo abre el usuario.
    await page.evaluate(() => { document.getElementById('selector-tipo-mapa').style.display = 'flex'; });
    await page.locator('#selector-tipo-mapa > div:first-child').click();
    const opcion = (n) => page.locator(`#selector-tipo-mapa > div:nth-child(2) > div:nth-child(${n})`);
    for (const n of [1, 2]) {
      await expect(opcion(n)).toBeVisible();
      await expect.poll(() => opcion(n).locator('img').evaluate((img) => img.complete && img.naturalWidth > 0), { timeout: 10_000 }).toBe(true);
    }
    // Que acabe de abrirse el desplegable antes de capturar.
    await expect.poll(async () => (await opcion(1).boundingBox())?.height, { timeout: 5_000 }).toBeGreaterThan(20);
    const callejero = pixelDelCentro(await opcion(2).screenshot());
    expect(cerca(callejero, COLOR, 4), `control: la del callejero, tal cual (${callejero} frente a ${COLOR})`).toBe(true);
    // La miniatura es una tesela del zoom 13, más lejos que el 15,5: la pintura de lejos.
    const esperado = comoMapLibre(COLOR, LEJOS);
    const satelite = pixelDelCentro(await opcion(1).screenshot());
    expect(cerca(satelite, esperado, 6), `la del satélite, como el mapa (${satelite} frente a ${esperado})`).toBe(true);
  });
  });
});
