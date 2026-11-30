/**
 * La aventura en marcha por el recorrido real del usuario, para los specs que la necesitan arrancada de verdad: desde la
 * selección, el idioma, la aventura, la normativa (P15, que precarga los hijos) y el mundo verde de P17; y en el punto de
 * inicio, las dos lecturas del GPS que confirman la llegada, con su cartel cerrado por su ✗. Antes vivía copiada en cada
 * spec que la usaba (128, 131 y 164): una sola copia, con lo que cambia de uno a otro como opción.
 */
'use strict';

const { expect } = require('@playwright/test');

/** El punto de inicio de la Aventura1 (Torres de Serranos). */
const INICIO_AVENTURA1 = { latitude: 39.47876, longitude: -0.37626 };

/** La pantalla de selección del padre. */
const seleccion = (page) => page.frames().find((f) => f.name() === 'seleccion');

/** ¿Se ve? Caja con tamaño y ni él ni ningún antepasado oculto. */
const seVe = (frame, sel) => frame.evaluate((s) => {
  const el = document.querySelector(s);
  if (!el) return false;
  const r = el.getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return false;
  for (let e = el; e; e = e.parentElement) {
    const cs = getComputedStyle(e);
    if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false;
  }
  return true;
}, sel);

/**
 * Arranca la aventura desde la selección, como el usuario, y espera a tenerla en marcha y a la vista: modo aventura, la
 * selección oculta, hijo2 a la vista, la pantalla de carga del padre retirada (se desvanece medio segundo después de quitar
 * `body.loading`, y mientras tanto sigue encima de todo) y un elemento fijado.
 *
 * Con `cerrarLlegada` (por defecto), da las dos lecturas del GPS en `inicio` que daría el GPS real (el emulado da una sola,
 * al encenderse en P15) y cierra el cartel de llegada con su ✗, como lo cerraría el usuario: el caso empieza sin nada
 * delante.
 * @param {import('@playwright/test').Page} page
 * @param {{ aventura?: string, idioma?: string, inicio?: {latitude: number, longitude: number}, cerrarLlegada?: boolean }} [opciones]
 */
async function arrancarAventura(page, { aventura = 'Aventura1', idioma = 'es', inicio = INICIO_AVENTURA1, cerrarLlegada = true } = {}) {
  await page.waitForFunction(
    () => document.getElementById('seleccion')?.contentWindow?.mensajeria?.tieneControlador?.('SISTEMA.PADRE_CONFIRMA_HIJO_LISTO') === true,
    null, { timeout: 30_000 },
  );
  const f = seleccion(page);
  await f.evaluate((i) => globalThis.seleccionarIdioma(i), idioma);
  await f.evaluate(() => mostrar(7));
  await f.waitForFunction(() => document.querySelectorAll('#aventuras-dinamicas button:not([disabled])').length >= 2, null, { timeout: 20_000 });
  await f.evaluate((a) => globalThis.seleccionarAventura(a), aventura);
  await f.evaluate(() => { if (getComputedStyle(document.getElementById('mapa-vintage-overlay')).display !== 'none') cerrarMapaVintage(); });
  await f.evaluate(() => mostrar(15));
  await page.waitForFunction(() => globalThis._iframesPreCargadosP15 === true, null, { timeout: 90_000 });
  await f.evaluate(() => mostrar(17));
  await f.evaluate(() => document.querySelector('#pantalla17 .btn-mundo-verde').click());
  await page.waitForFunction(
    (a) => globalThis.estadoPadre?.modo?.actual === 'aventura' && globalThis.aventuraSeleccionada === a
      && getComputedStyle(document.getElementById('seleccion')).display === 'none'
      && getComputedStyle(document.getElementById('hijo2')).display !== 'none'
      && !document.body.classList.contains('loading') && !!globalThis.estadoPadre?.elementoActual
      && getComputedStyle(document.getElementById('loading-overlay')).display === 'none',
    aventura, { timeout: 60_000 },
  );
  if (!cerrarLlegada) return;
  for (let i = 0; i < 2; i++) {
    await page.evaluate((c) => globalThis.funcionesMapa.procesarPosicionGPSParaAventura({ coords: { ...c, accuracy: 8 } }), inicio);
  }
  const cartel = page.locator('#cartel-llegada-parada');
  await expect(cartel, 'el cartel de llegada al inicio').toHaveCount(1);
  await cartel.locator('.btn-cerrar-overlay').click();
  await expect(cartel).toHaveCount(0);
}

module.exports = { arrancarAventura, seleccion, seVe, INICIO_AVENTURA1 };
