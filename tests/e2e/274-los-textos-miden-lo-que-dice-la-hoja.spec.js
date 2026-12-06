/**
 * 274 — Los textos miden lo que dice la hoja común, con su interlineado y en sus fuentes, cargadas
 *
 * POR QUE EXISTE
 *
 * El spec 272 lee las declaraciones; este mide lo que pinta el navegador, que es lo que ve el usuario (un estilo puesto
 * desde JS, o un botón con la letra del navegador, no salen en una lectura). css/textos.css define cinco tamaños,
 * `calc(clamp(mín, n·vmin, máx) × 1,12)` (el «más grande» de la muestra que eligió el usuario), el interlineado de 1,45 y las
 * fuentes (Atkinson Hyperlegible en el texto, Lexend en los títulos), que van dentro de la PWA.
 *
 *   MD-1  En un móvil (390 × 844), los cinco tamaños miden lo que dice su fórmula; el texto de la ventana de la imagen mide
 *         «cuerpo» con un interlineado de 1,45, y su título, «destacado»; y las dos fuentes se han cargado de verdad.
 *   MD-2  En un ordenador (1366 × 768), los cinco tamaños, en su máximo.
 *   MD-3  Cada texto de las ventanas del padre (los avisos del dispositivo, fin de aventura, tiempo agotado, la vuelta
 *         rápida y un cartel) mide uno de los cinco.
 *   MD-4  Los retos (hijo4): la pregunta mide «destacado», y cada opción, «cuerpo».
 *
 * Lo que no es texto (iconos, emojis, la ✗, las estrellas) no cuenta: solo los elementos con alguna letra propia.
 *
 * ROJO ANTES QUE VERDE: sin la hoja común no existen los cinco tamaños (MD-1 y MD-2 caen) y los textos miden lo que cada
 * ventana decía (MD-3 y MD-4 caen con su lista).
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { abrirHijoEnMarco, enviarAlHijo, injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const IMAGEN = 'imagenes/imagenes-aplicación/imagen-no-internet.png';
// [mínimo, vmin, máximo] de cada tamaño; todos × 1,12.
const FORMULAS = { pequeno: [15, 4, 17], cuerpo: [17, 4.8, 20], destacado: [19, 5.4, 23], titulo: [22, 6.4, 30], titular: [26, 7.6, 38] };
const esperado = (nombre, ancho, alto) => {
  const [min, n, max] = FORMULAS[nombre];
  return Math.min(Math.max(min, (n * Math.min(ancho, alto)) / 100), max) * 1.12;
};

async function arrancar(page) {
  await page.addInitScript({ path: MAPLIBRE_STUB });
  await injectInitSpy(page);
  await stubCDNResources(page);
  await gotoAndWaitForFase1(page);
  await page.evaluate(async () => {
    globalThis.aventuraSeleccionada = 'Aventura1';
    globalThis.idiomaSeleccionado = 'es';
    await globalThis.__cargarDatosAventuraDiferidos();
    document.getElementById('seleccion').style.display = 'none';
  });
}

/** Lo que mide cada uno de los cinco tamaños en el documento de `f`. */
const losCinco = (f) => f.evaluate((nombres) => {
  const r = {};
  for (const n of nombres) {
    const d = document.createElement('div');
    d.style.fontSize = `var(--vv-texto-${n})`;
    document.body.appendChild(d);
    r[n] = parseFloat(getComputedStyle(d).fontSize);
    d.remove();
  }
  return r;
}, Object.keys(FORMULAS));

function comoSuFormula(medidos, ancho, alto) {
  for (const n of Object.keys(FORMULAS)) {
    expect(Math.abs(medidos[n] - esperado(n, ancho, alto)), `${n}: ${medidos[n]} px (fórmula: ${esperado(n, ancho, alto).toFixed(2)})`).toBeLessThan(0.1);
  }
}

/** Los textos de dentro de `selector` (en el documento de `f`) que no miden ninguno de los cinco. */
const fueraDeLosCinco = (f, selector) => f.evaluate(({ s, nombres }) => {
  const caja = document.querySelector(s);
  if (!caja) return [`${s}: no está`];
  const cinco = nombres.map((n) => {
    const d = document.createElement('div');
    d.style.fontSize = `var(--vv-texto-${n})`;
    document.body.appendChild(d);
    const px = parseFloat(getComputedStyle(d).fontSize);
    d.remove();
    return px;
  });
  const malos = [];
  for (const el of [caja, ...caja.querySelectorAll('*')]) {
    const propio = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('');
    if (!/\p{L}/u.test(propio) || !el.getClientRects().length) continue;
    const px = parseFloat(getComputedStyle(el).fontSize);
    if (!cinco.some((c) => Math.abs(c - px) < 0.05)) malos.push(`${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''} «${propio.trim().slice(0, 30)}»: ${px} px`);
  }
  return malos;
}, { s: selector, nombres: Object.keys(FORMULAS) });

test.describe('MD — Los textos miden lo que dice la hoja común', () => {
  test.describe('un móvil', () => {
    test.use({ viewport: { width: 390, height: 844 } });

    test('MD-1. Los cinco tamaños; el texto de la ventana de la imagen, con su interlineado; las fuentes, cargadas', async ({ page }) => {
      test.setTimeout(90_000);
      await arrancar(page);
      comoSuFormula(await losCinco(page), 390, 844);
      await page.evaluate((img) => globalThis.mostrarImagenOverlay('', 'x', null, { title: 'Torres de Serranos', content: '<p>Texto de la parada</p>' }, { imagenes: [img], tipo: 'parada', mapa_numero: 1 }), IMAGEN);
      await page.waitForSelector('#imagen-overlay .texto-parada-overlay p', { timeout: 10_000 });
      const m = await page.evaluate(async () => {
        await document.fonts.ready;
        const p = document.querySelector('#imagen-overlay .texto-parada-overlay p');
        const t = document.querySelector('#imagen-overlay .texto-parada-titulo');
        const cargada = (familia) => [...document.fonts].some((f) => f.family.replace(/["']/g, '') === familia && f.status === 'loaded');
        return {
          texto: parseFloat(getComputedStyle(p).fontSize),
          interlineado: parseFloat(getComputedStyle(p).lineHeight) / parseFloat(getComputedStyle(p).fontSize),
          titulo: parseFloat(getComputedStyle(t).fontSize),
          atkinson: cargada('VV Atkinson'),
          lexend: cargada('VV Lexend'),
        };
      });
      expect(Math.abs(m.texto - esperado('cuerpo', 390, 844)), `el texto, «cuerpo» (${m.texto} px)`).toBeLessThan(0.1);
      expect(Math.abs(m.interlineado - 1.45), `su interlineado, 1,45 (${m.interlineado})`).toBeLessThan(0.01);
      expect(Math.abs(m.titulo - esperado('destacado', 390, 844)), `el título, «destacado» (${m.titulo} px)`).toBeLessThan(0.1);
      expect(m.atkinson, 'Atkinson Hyperlegible, cargada').toBe(true);
      expect(m.lexend, 'Lexend, cargada').toBe(true);
    });

    test('MD-3. Cada texto de las ventanas del padre mide uno de los cinco', async ({ page }) => {
      test.setTimeout(90_000);
      await arrancar(page);
      const casos = [
        ['los avisos del dispositivo', () => { void globalThis.mostrarAvisosDelDispositivo(); }, '#avisos-dispositivo', () => document.getElementById('avisos-dispositivo')?.remove()],
        ['fin de aventura', () => { globalThis.estadoPadre.modo.actual = 'aventura'; globalThis.mostrarModalFinalizacion(); }, '#modal-finalizacion-aventura',
          () => { document.getElementById('modal-finalizacion-aventura')?.remove(); globalThis.estadoPadre.modo.actual = null; }],
        ['tiempo agotado', () => { void globalThis.mostrarModalTiempoAgotado({ datos: {} }); }, '#modal-tiempo-agotado', () => document.getElementById('modal-tiempo-agotado')?.remove()],
        ['la vuelta rápida', () => { void globalThis._mostrarDialogoVueltaRapida('es'); }, '#dialogo-vuelta-rapida-overlay', () => document.getElementById('dialogo-vuelta-rapida-overlay')?.remove()],
        ['un cartel', () => globalThis.mostrarCartelLlegadaParada('Plaza de la Virgen'), '#cartel-llegada-parada', () => document.getElementById('cartel-llegada-parada')?.remove()],
      ];
      const malos = [];
      for (const [nombre, abrir, selector, cerrar] of casos) {
        await page.evaluate(abrir);
        await page.waitForSelector(selector, { timeout: 10_000 });
        malos.push(...(await fueraDeLosCinco(page, selector)).map((m) => `${nombre}: ${m}`));
        await page.evaluate(cerrar);
      }
      expect(malos, 'textos que no miden ninguno de los cinco').toEqual([]);
    });

    test('MD-4. Los retos: la pregunta, «destacado»; cada opción, «cuerpo»', async ({ page }) => {
      const hijo = await abrirHijoEnMarco(page, 'retos-hijo4.html', { confirmar: true });
      const reto = { id: 'id-opciones', tipo: 'opcion', pregunta: '¿Cuál es la torre?', opciones: ['Serranos', 'Quart', 'Miguelete'], correctas: ['Serranos'] };
      await enviarAlHijo(page, { tipo: 'RETO.MOSTRAR', origen: 'padre', destino: 'hijo4', datos: { retoId: reto.id, retosArray: [reto], idioma: 'es' } });
      await hijo.waitForSelector('.respuesta', { timeout: 10_000 });
      const vista = page.viewportSize();
      const m = await hijo.evaluate(() => ({
        pregunta: parseFloat(getComputedStyle(document.querySelector('#reto h3')).fontSize),
        opciones: [...document.querySelectorAll('.respuesta')].map((o) => parseFloat(getComputedStyle(o).fontSize)),
      }));
      expect(Math.abs(m.pregunta - esperado('destacado', vista.width, vista.height)), `la pregunta, «destacado» (${m.pregunta} px)`).toBeLessThan(0.1);
      expect(m.opciones.length, 'control: el reto tiene opciones').toBe(3);
      for (const px of m.opciones) expect(Math.abs(px - esperado('cuerpo', vista.width, vista.height)), `una opción, «cuerpo» (${px} px)`).toBeLessThan(0.1);
    });
  });

  test.describe('un ordenador', () => {
    test.use({ viewport: { width: 1366, height: 768 } });
    test('MD-2. Los cinco tamaños, en su máximo', async ({ page }) => {
      await arrancar(page);
      comoSuFormula(await losCinco(page), 1366, 768);
    });
  });
});
