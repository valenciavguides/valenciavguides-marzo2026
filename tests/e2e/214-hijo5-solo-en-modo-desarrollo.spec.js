/**
 * 214 — hijo5 solo en modo desarrollo
 *
 * POR QUE EXISTE
 *
 * hijo5 es la herramienta del modo desarrollo (§24). En la aventura de un usuario no se carga: el bus no lo registra, no lo
 * supervisa y nadie le manda nada. Con el modo desarrollo encendido se carga y funciona, entre por la puerta que entre: el
 * logo de P1 (antes de P15, donde se cargan los hijos), el temporizador de hijo1 (Factor 2, en mitad de una aventura) o la
 * reanudación de una sesión de desarrollo. Una sola función decide si se carga (`cargarHijoCasa`) y una sola si se ve
 * (`_aplicarVisibilidadHijo5`, en el cambio de modo): con el modo desarrollo y en CASA.
 *
 *   SD-1  En la aventura de un usuario hijo5 no se carga: su iframe sin página, sin registrar en el bus, sin apretón de
 *         manos, y un cambio de parada no le manda nada (ningún «Destino desconocido» con hijo5).
 *   SD-2  Por el logo de P1: el padre enciende el modo desarrollo y la selección lo apunta cuando el padre se lo confirma (su
 *         marca y su aviso «MODO DEV/CASA»); al activar, hijo5 se carga y se ve en CASA, con sus botones.
 *   SD-3  Por el temporizador de hijo1, en mitad de una aventura de usuario: hijo5 se carga entonces y se ve en CASA, con
 *         todos sus botones y sin marca (el padre se queda sin elemento al cambiar de modo).
 *   SD-4  Al reanudar una sesión de desarrollo en CASA, hijo5 se carga y se ve, con sus botones.
 *   SD-5  Al reanudar la sesión de un usuario, hijo5 no se carga.
 *   SD-6  Al reanudar una sesión de desarrollo en AVENTURA, hijo5 no llega a verse ni un momento.
 *
 * ROJO ANTES QUE VERDE: con hijo5 cargado para todos y su visibilidad decidida en siete sitios, caen SD-1 y SD-5 (hijo5 se
 * carga y se registra en la aventura de un usuario), SD-2 (la selección apuntaba su marca, `_devCasaMode`, por su cuenta y
 * sin esperar al padre) y SD-6 (la reanudación enseñaba hijo5 con el modo dev y el cambio de modo lo volvía a esconder).
 * SD-3 y SD-4 pasan con los dos: vigilan que la puerta del temporizador y la reanudación lo carguen ahora que no viene cargado.
 *
 * CÓMO MIDE: por las puertas reales, con un código de prueba. El spec sirve `js/utils.js` con `esCodigoDev` aceptando además
 * `prueba-dev` (la marca `__PRUEBA_UTILS` dice que la sustitución ha llegado); el service worker, bloqueado, para que la ruta
 * vea las peticiones de todos los frames. El recorrido de la selección hasta la activación va por su bus, como en la app.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const RAIZ = path.join(__dirname, '..', '..');
const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const INICIO = { latitude: 39.47876, longitude: -0.37626 };
const CODIGO_DE_PRUEBA = 'prueba-dev';

const UTILS = fs.readFileSync(path.join(RAIZ, 'js', 'utils.js'), 'utf8');
const ANCLA = 'export async function esCodigoDev(codigo) {';
if (UTILS.split(ANCLA).length !== 2) throw new Error('el ancla de esCodigoDev no sale una vez en js/utils.js');
const UTILS_DE_PRUEBA = `${UTILS.replace(ANCLA, `${ANCLA}\n    if (codigo === '${CODIGO_DE_PRUEBA}') return true;`)}\nglobalThis.__PRUEBA_UTILS = true;\n`;

test.use({ serviceWorkers: 'block' });

const marco = (page, nombre) => page.frames().find((f) => f.name() === nombre);

/** Una sesión guardada, con la forma real de vv_aventura_iniciada. */
const sesion = ({ modo, dev }) => ({ aventura: 'Aventura1', idioma: 'es', modo, dev, timestamp: Date.now() });

/**
 * El padre arrancado, con `js/utils.js` de prueba. Con `guardada`, una sesión en el dispositivo antes de abrir la página. Apunta
 * los «Destino desconocido» que nombran a hijo5 y, desde el primer momento, cada valor que toma el estilo del iframe de hijo5.
 */
async function arrancar(page, context, { guardada = null } = {}) {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation(INICIO);
  await page.route('**/js/utils.js*', (route) => route.fulfill({ contentType: 'text/javascript', body: UTILS_DE_PRUEBA }));
  if (guardada) {
    await page.addInitScript((datos) => {
      if (globalThis.top !== globalThis) return;
      try {
        localStorage.setItem('vv_aventura_iniciada', JSON.stringify(datos));
      } catch { /* sin almacenamiento, la reanudación no sale y el test cae por su espera */ }
    }, guardada);
  }
  await page.addInitScript(() => {
    if (globalThis.top !== globalThis) return;
    globalThis.__estilosDeHijo5 = [];
    document.addEventListener('DOMContentLoaded', () => {
      const el = document.getElementById('hijo5');
      if (!el) return;
      globalThis.__estilosDeHijo5.push(el.getAttribute('style') || '');
      new MutationObserver((cambios) => {
        for (const c of cambios) globalThis.__estilosDeHijo5.push(c.oldValue || '', el.getAttribute('style') || '');
      }).observe(el, { attributes: true, attributeFilter: ['style'], attributeOldValue: true });
    });
  });
  const avisos = [];
  page.on('console', (m) => { if (/Destino desconocido/.test(m.text()) && /hijo5/.test(m.text())) avisos.push(m.text()); });
  await page.addInitScript({ path: MAPLIBRE_STUB });
  await injectInitSpy(page);
  await stubCDNResources(page);
  await gotoAndWaitForFase1(page);
  await page.waitForFunction(() => document.getElementById('seleccion')?.contentWindow?.mensajeria?.tieneControlador?.('SISTEMA.PADRE_CONFIRMA_HIJO_LISTO') === true, null, { timeout: 30_000 });
  expect(await marco(page, 'seleccion').evaluate(() => globalThis.__PRUEBA_UTILS === true), 'control: la selección tiene el utils.js de prueba').toBe(true);
  return avisos;
}

const desdeSeleccion = (page, tipo, datos) => page.evaluate(({ t, d }) =>
  document.getElementById('seleccion').contentWindow.mensajeria.enviarMensajeConConfirmacion({ tipo: t, destino: 'padre', datos: d, timeout: 15_000 }), { t: tipo, d: datos });

/** El recorrido de la selección hasta activar la aventura, por su bus: idioma, aventura, P15 (carga los hijos) y activación. */
async function activar(page) {
  await desdeSeleccion(page, 'SELECCION.IDIOMA_SELECCIONADO', { idioma: 'es', timestamp: Date.now() });
  await desdeSeleccion(page, 'SELECCION.AVENTURA_SELECCIONADA', { aventura: 'Aventura1', timestamp: Date.now() });
  await desdeSeleccion(page, 'SELECCION.P15_MOSTRADA', { timestamp: Date.now() });
  await page.waitForFunction(() => ['hijo2', 'hijo3', 'hijo4'].every((h) => globalThis.estadoPadre?.hijosInicializados?.has(h)), null, { timeout: 90_000 });
  await desdeSeleccion(page, 'SELECCION.AVENTURA_ACTIVADA', { aventura: 'Aventura1', idioma: 'es', terminosAceptados: true, timestamp: Date.now() });
  await page.waitForFunction(() => !!globalThis.estadoPadre?.modo?.actual, null, { timeout: 60_000 });
}

/** La puerta del logo de P1: Ctrl+Alt+clic en el logo y el código de prueba. */
async function puertaDelLogo(page) {
  const sel = marco(page, 'seleccion');
  await sel.locator('#pantalla1 .logo-circular-bg').click({ modifiers: ['Control', 'Alt'] });
  await sel.locator('#_devp1-input').fill(CODIGO_DE_PRUEBA);
  await sel.locator('#_devp1-ok').click();
}

/** La puerta del temporizador de hijo1 (Factor 2): Ctrl+Alt sobre el icono y el código de prueba. */
async function puertaDelTemporizador(page) {
  await marco(page, 'hijo1-opciones').locator('#icono-temporizador').dispatchEvent('mousedown', { ctrlKey: true, altKey: true, button: 0 });
  await page.locator('#_dev-code-input').fill(CODIGO_DE_PRUEBA);
  await page.locator('#_dev-code-ok').click();
}

/** hijo5 visto desde el padre: su página, si está registrado en el bus, si ha hecho el apretón de manos y si se ve. */
const hijo5DesdeElPadre = (page) => page.evaluate(() => {
  const el = document.getElementById('hijo5');
  const cs = getComputedStyle(el);
  return {
    pagina: el.getAttribute('src'),
    registrado: globalThis.mensajeria.getIframesRegistrados().has('hijo5'),
    listo: globalThis.estadoPadre?.hijosInicializados?.has('hijo5') === true,
    seVe: cs.display !== 'none' && cs.visibility !== 'hidden',
  };
});

/** Los botones de hijo5 y los que lleva marcados. */
const botonesDeHijo5 = (page) => marco(page, 'hijo5').evaluate(() => ({
  botones: document.querySelectorAll('.parada-tramo-btn').length,
  actual: [...document.querySelectorAll('.parada-tramo-btn.actual')].map((b) => b.dataset.idPunto),
}));

const puntosDelRecorrido = (page) => page.evaluate(() => globalThis.__vv_DATOS_AVENTURAS.Aventura1['coordenadas-hijo2.html'].coordenadas
  .filter((c) => c.tipo !== 'referencia').length);

/** Reanuda la sesión guardada: «Continuar» en el diálogo de reanudación, y espera al modo que tenía. */
async function reanudar(page, modo) {
  await page.locator('#btn-continuar-aventura').click({ timeout: 60_000 });
  await page.waitForFunction((m) => globalThis.estadoPadre?.modo?.actual === m, modo, { timeout: 90_000 });
}

test.describe('SD — hijo5 solo en modo desarrollo', () => {
  test('SD-1. En la aventura de un usuario hijo5 no se carga', async ({ page, context }) => {
    const avisos = await arrancar(page, context);
    await activar(page);
    expect(await page.evaluate(() => globalThis.estadoPadre.modo.actual), 'control: la aventura de un usuario, en AVENTURA').toBe('aventura');
    const r = await page.evaluate(() => globalThis.mensajeria.despacharLocal({ tipo: 'NAVEGACION.CAMBIO_PARADA', datos: { idPunto: 'Av1-P-1' } }));
    expect(r?.exito, 'control: el cambio de parada se aplica').toBe(true);
    expect(await hijo5DesdeElPadre(page), 'hijo5 sin página, sin registrar, sin apretón y oculto').toEqual({ pagina: null, registrado: false, listo: false, seVe: false });
    expect(avisos, 'nadie le manda nada a hijo5').toEqual([]);
  });

  test('SD-2. Por el logo de P1, la selección apunta el modo cuando el padre lo confirma, y hijo5 se carga y se ve en CASA', async ({ page, context }) => {
    await arrancar(page, context);
    await puertaDelLogo(page);
    await page.waitForFunction(() => globalThis._devModeActivo === true, null, { timeout: 15_000 });
    await expect.poll(() => marco(page, 'seleccion').evaluate(() => ({
      marca: globalThis._devModeActivo === true,
      aviso: getComputedStyle(document.getElementById('_dev-badge')).display !== 'none',
    })), { timeout: 15_000, message: 'la selección, con la marca del modo desarrollo y su aviso' }).toEqual({ marca: true, aviso: true });
    await activar(page);
    expect(await page.evaluate(() => globalThis.estadoPadre.modo.actual), 'en modo desarrollo, la activación entra en CASA').toBe('casa');
    await expect.poll(() => hijo5DesdeElPadre(page), { timeout: 60_000, message: 'hijo5 cargado, registrado, listo y a la vista' })
      .toEqual({ pagina: 'boton-casa-hijo5.html', registrado: true, listo: true, seVe: true });
    const total = await puntosDelRecorrido(page);
    await expect.poll(() => botonesDeHijo5(page).then((b) => b.botones), { timeout: 15_000, message: 'con todos sus botones' }).toBe(total);
  });

  test('SD-3. Por el temporizador de hijo1, en mitad de una aventura de usuario, hijo5 se carga y se ve en CASA', async ({ page, context }) => {
    await arrancar(page, context);
    await activar(page);
    await puertaDelTemporizador(page);
    await page.waitForFunction(() => globalThis._devModeActivo === true && globalThis.estadoPadre?.modo?.actual === 'casa', null, { timeout: 30_000 });
    await expect.poll(() => hijo5DesdeElPadre(page), { timeout: 60_000, message: 'hijo5 cargado, registrado, listo y a la vista' })
      .toEqual({ pagina: 'boton-casa-hijo5.html', registrado: true, listo: true, seVe: true });
    const total = await puntosDelRecorrido(page);
    await expect.poll(() => botonesDeHijo5(page), { timeout: 15_000, message: 'con todos sus botones, y sin marca: el padre, en CASA, sin elemento' })
      .toEqual({ botones: total, actual: [] });
  });

  test('SD-4. Al reanudar una sesión de desarrollo en CASA, hijo5 se carga y se ve', async ({ page, context }) => {
    await arrancar(page, context, { guardada: sesion({ modo: 'casa', dev: true }) });
    await reanudar(page, 'casa');
    expect(await page.evaluate(() => globalThis._devModeActivo), 'control: el modo dev de la sesión, repuesto').toBe(true);
    await expect.poll(() => hijo5DesdeElPadre(page), { timeout: 60_000, message: 'hijo5 cargado, registrado, listo y a la vista' })
      .toEqual({ pagina: 'boton-casa-hijo5.html', registrado: true, listo: true, seVe: true });
    const total = await puntosDelRecorrido(page);
    await expect.poll(() => botonesDeHijo5(page).then((b) => b.botones), { timeout: 15_000, message: 'con todos sus botones' }).toBe(total);
  });

  test('SD-5. Al reanudar la sesión de un usuario, hijo5 no se carga', async ({ page, context }) => {
    const avisos = await arrancar(page, context, { guardada: sesion({ modo: 'aventura', dev: false }) });
    await reanudar(page, 'aventura');
    await page.waitForFunction(() => !!globalThis.estadoPadre?.elementoActual, null, { timeout: 30_000 });
    expect(await hijo5DesdeElPadre(page), 'hijo5 sin página, sin registrar, sin apretón y oculto').toEqual({ pagina: null, registrado: false, listo: false, seVe: false });
    expect(avisos, 'nadie le manda nada a hijo5').toEqual([]);
  });

  test('SD-6. Al reanudar una sesión de desarrollo en AVENTURA, hijo5 no llega a verse ni un momento', async ({ page, context }) => {
    await arrancar(page, context, { guardada: sesion({ modo: 'aventura', dev: true }) });
    await reanudar(page, 'aventura');
    await page.waitForFunction(() => !!globalThis.estadoPadre?.elementoActual, null, { timeout: 30_000 });
    expect(await page.evaluate(() => globalThis._devModeActivo), 'control: el modo dev de la sesión, repuesto').toBe(true);
    const estilos = await page.evaluate(() => globalThis.__estilosDeHijo5);
    expect(estilos.length, 'control: el observador ha visto el estilo de hijo5').toBeGreaterThan(0);
    expect(estilos.filter((s) => /display:\s*block/.test(s)), 'hijo5 no se ha visto en ningún momento').toEqual([]);
  });
});
