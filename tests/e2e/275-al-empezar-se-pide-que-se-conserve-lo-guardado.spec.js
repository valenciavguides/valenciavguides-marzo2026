/**
 * 275 — Al empezar la aventura se pide al navegador que conserve lo guardado
 *
 * POR QUE EXISTE
 *
 * Lo que la app guarda en el dispositivo (la aventura empezada, por dónde va) lo puede borrar el propio navegador, sin
 * que nadie lo pida, si le falta espacio o si la web lleva tiempo sin abrirse. El almacenamiento persistente
 * (`navigator.storage.persist()`) se lo impide; lo que no impide es que lo borre el dueño del dispositivo. Lo pide
 * `almacen.pedirQueSeConserve()` (`js/almacenamiento.js`) una sola vez, al pulsar el mundo verde de P17, desde esa
 * pulsación (Firefox le pregunta al usuario) y sin esperar la respuesta: una pregunta sin contestar no puede parar la
 * aventura. Y el padre, al arrancar, escribe en su registro si el navegador lo conserva
 * (`almacen.decirSiSeConserva()`, que solo mira `navigator.storage.persisted()`): es lo que enseña el panel de
 * registros en un teléfono (guía §10.18).
 *
 *   PC-1  Al pulsar el mundo verde de P17 se pide una vez, desde la selección y con P17 a la vista; el padre no lo pide.
 *   PC-2  Sin la función en el navegador, con la petición rechazada o sin respuesta nunca, la aventura empieza igual.
 *   PC-3  Solo `js/almacenamiento.js` llama a `persist()` y a `persisted()`.
 *   PC-4  Al arrancar, el padre escribe en su registro si el navegador conserva lo guardado.
 *
 * La función del navegador se sustituye en todos los marcos antes de cargar la página (`addInitScript`): la de verdad
 * puede sacar una pregunta (Firefox) y no se puede contestar desde el test. El WebKit de Playwright en Windows no trae
 * `navigator.storage` (Safari en el iPhone sí, desde la 15.2): ahí se le pone uno, y sin él la app hace lo de PC-2
 * «sin la función».
 *
 * ROJO ANTES QUE VERDE: sin la llamada de `iniciarAventura()` (`En-busca-del-tesoro.html`), PC-1 cae («no se pide»); con la
 * selección esperando la respuesta (`await navigator.storage.persist()`), PC-2 cae en la petición sin respuesta (la
 * aventura no empieza); sin la llamada del padre en `_finalizarInicializacion`, PC-4 cae.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');
const { arrancarAventura, seleccion, INICIO_AVENTURA1 } = require('./helpers/aventura');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const RAIZ = path.join(__dirname, '..', '..');

/**
 * Sustituye en cada marco `navigator.storage.persist` y `persisted` por unas que apuntan cada llamada (con la pantalla de
 * la selección que está a la vista) y contestan según `modo`: 'concede', 'rechaza', 'sin-respuesta' o 'sin-funcion'.
 */
async function espiarAlmacenamiento(page, modo) {
  await page.addInitScript((modo) => {
    const apunte = { persist: [], persisted: 0 };
    globalThis.__vvAlmacenamiento = apunte;
    let storage = globalThis.navigator?.storage;
    if (!storage) {
      // El WebKit de Playwright en Windows (iphone12) no trae navigator.storage; Safari en el iPhone sí, desde la 15.2.
      // Se le pone uno, para medir en los cuatro proyectos cuándo lo pide la app.
      storage = {};
      Object.defineProperty(globalThis.navigator, 'storage', { configurable: true, value: storage });
    }
    if (modo === 'sin-funcion') {
      Object.defineProperty(storage, 'persist', { configurable: true, value: undefined });
      return;
    }
    Object.defineProperty(storage, 'persist', {
      configurable: true,
      value: () => {
        apunte.persist.push(document.querySelector('.pantalla.visible')?.id ?? null);
        if (modo === 'rechaza') return Promise.reject(new Error('rechazada por el test'));
        if (modo === 'sin-respuesta') return new Promise(() => {});
        return Promise.resolve(true);
      },
    });
    Object.defineProperty(storage, 'persisted', {
      configurable: true,
      value: () => { apunte.persisted += 1; return Promise.resolve(true); },
    });
  }, modo);
}

/** El padre cargado, con el GPS en el punto de inicio concedido antes de navegar (Firefox) y el espía puesto. */
async function preparar(page, context, modo) {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation(INICIO_AVENTURA1);
  await espiarAlmacenamiento(page, modo);
  await page.addInitScript({ path: MAPLIBRE_STUB });
  await injectInitSpy(page);
  await stubCDNResources(page);
  await gotoAndWaitForFase1(page);
  // El arranque entero: el padre ha retirado su pantalla de carga, y con ella ha mirado si había una aventura guardada; y
  // el bus de la selección, montado.
  await page.waitForFunction(() => globalThis.sistemaInicializado === true && !document.body.classList.contains('loading'), null, { timeout: 45_000 });
  await page.waitForFunction(
    () => document.getElementById('seleccion')?.contentWindow?.mensajeria?.tieneControlador?.('SISTEMA.PADRE_CONFIRMA_HIJO_LISTO') === true,
    null, { timeout: 30_000 },
  );
}

/** Los ficheros de la app que se ejecutan: los de la raíz y los de js/, sin las librerías de terceros (js/vendor). */
function ficherosDeLaApp() {
  const lista = fs.readdirSync(RAIZ).filter((f) => /\.(html|js)$/.test(f)).map((f) => path.join(RAIZ, f));
  const recorrer = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const ruta = path.join(dir, e.name);
      if (e.isDirectory()) { if (e.name !== 'vendor') recorrer(ruta); } else if (/\.(js|mjs|cjs)$/.test(e.name)) lista.push(ruta);
    }
  };
  recorrer(path.join(RAIZ, 'js'));
  return lista;
}

test.describe('275 — al empezar se pide que se conserve lo guardado', () => {
  test('PC-1 al pulsar el mundo verde de P17 se pide una vez, desde la selección', async ({ page, context }) => {
    await preparar(page, context, 'concede');
    expect(await seleccion(page).evaluate(() => globalThis.__vvAlmacenamiento.persist), 'se pide antes de pulsar el mundo verde de P17').toEqual([]);
    await arrancarAventura(page, { cerrarLlegada: false });
    expect(await seleccion(page).evaluate(() => globalThis.__vvAlmacenamiento.persist), 'al pulsar el mundo verde de P17 no se pide que se conserve lo guardado, o se pide más de una vez o con otra pantalla').toEqual(['pantalla17']);
    expect(await page.evaluate(() => globalThis.__vvAlmacenamiento.persist), 'el padre también lo pide').toEqual([]);
  });

  for (const modo of ['sin-funcion', 'rechaza', 'sin-respuesta']) {
    test(`PC-2 la aventura empieza igual: ${modo}`, async ({ page, context }) => {
      await preparar(page, context, modo);
      // arrancarAventura espera a la aventura en marcha y a la vista (modo aventura, hijo2 visible, elemento fijado).
      await arrancarAventura(page, { cerrarLlegada: false });
      expect(await page.evaluate(() => globalThis.estadoPadre?.modo?.actual), 'la aventura no está en marcha').toBe('aventura');
    });
  }

  test('PC-3 solo js/almacenamiento.js llama a persist() y a persisted()', () => {
    const conLlamada = ficherosDeLaApp()
      .filter((f) => /\.persist(ed)?\s*\(/.test(fs.readFileSync(f, 'utf8')))
      .map((f) => path.relative(RAIZ, f).replace(/\\/g, '/'));
    expect(conLlamada, 'otro fichero llama al almacenamiento persistente del navegador').toEqual(['js/almacenamiento.js']);
  });

  test('PC-4 al arrancar, el padre escribe en su registro si el navegador conserva lo guardado', async ({ page, context }) => {
    await preparar(page, context, 'concede');
    await expect.poll(
      () => page.evaluate(() => globalThis.__vv_logger.getBuffer().filter((e) => String(e.mensaje).includes('[ALMACEN] Lo guardado se conserva')).map((e) => e.mensaje)),
      { message: 'el registro del padre no dice si se conserva lo guardado', timeout: 10_000 },
    ).toEqual(['[ALMACEN] Lo guardado se conserva: sí']);
    expect(await page.evaluate(() => globalThis.__vvAlmacenamiento.persisted), 'el padre no lo mira una vez').toBe(1);
  });
});
