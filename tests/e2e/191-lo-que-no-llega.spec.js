/**
 * 191 — Lo que no llega: la lista de lo que falta y su aviso (estudio K-176; guía §31.1)
 *
 * POR QUE EXISTE
 *
 * Lo que el usuario pide y no llega se apunta en la lista de lo que falta del bus de cada frame (conseguir, apuntarFalta;
 * js/mensajeria.js), que sube hasta el padre. El padre enseña el aviso con imagen con el fallo más reciente; su 🌐🔄 vuelve a
 * pedirlo todo, en todos los frames, y su ✗ lo quita hasta que falte algo nuevo. Antes de esta lista, el aviso de sin
 * internet lo enseñaban el evento `offline` (solo en AVENTURA), un audio fallido sin red y la recarga de un hijo sin red, y su
 * 🌐🔄 no volvía a pedir nada. Este spec mide el mecanismo en el padre de verdad, con peticiones de prueba por la forma única
 * de pedir (pedirConReintentos, js/utils.js).
 *
 *   LF-1  El aviso sale con el primer intento fallido, con la imagen del servidor y su número; los reintentos siguen detrás,
 *         y al llegar se quita.
 *   LF-2  Un 404 no se reintenta enseguida y queda en la lista. El 🌐🔄 lo vuelve a pedir y se apaga con su cuenta atrás;
 *         lo que llega al volver a pedirlo se entrega a quien lo pidió (alLlegarTarde), y el aviso se quita.
 *   LF-3  Una sola petición en marcha por cosa: pedir lo mismo otra vez, volver a pedirlo todo y la vuelta de la red no
 *         piden otra; quien espera la promesa recibe lo que llega, y entonces no hay «llega tarde».
 *   LF-4  Lo que falta en un hijo (la selección) sube al padre con el nombre del hijo delante, y el 🌐🔄 del padre baja hasta
 *         el hijo, que lo vuelve a pedir.
 *   LF-5  La ✗ lo quita: el mismo fallo otra vez no lo vuelve a enseñar, algo nuevo sí; lo cerrado se sigue pidiendo.
 *   LF-6  Lo que se pide de fondo (deFondo) no lo enseña; un intento fallido de lo que pide el usuario, sí.
 *   LF-7  Nadie contesta y nuestra web sí: el servidor, sin número. Nadie contesta y ella tampoco: sin red.
 *   LF-8  En CASA no sale: el cambio de modo lo quita, y lo que falta en CASA no lo enseña.
 *
 * ROJO ANTES QUE VERDE: con el padre y el bus anteriores, todos caen: el bus no tiene conseguir() ni apuntarFalta().
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

const seleccion = (page) => page.frames().find((f) => f.name() === 'seleccion');

/** Lo que se ve del aviso de lo que no llega: si está a la vista, el nombre de su imagen y su línea de arriba. */
const aviso = (page) => page.evaluate(() => ({
  visible: document.getElementById('internet-overlay')?.classList.contains('show') === true,
  imagen: decodeURIComponent(document.getElementById('internet-overlay-img')?.getAttribute('src') || '').split('/').pop(),
  detalle: document.getElementById('internet-overlay-detalle')?.textContent ?? null,
}));
const avisoVisible = (page) => aviso(page).then((a) => a.visible);

/**
 * Un banco de peticiones de prueba en el padre: `__lfPedir(id)` pide con conseguir() y pedirConReintentos, y cada intento sigue
 * el plan de su id (`__lf.planes[id]`, uno por intento): un número es la respuesta del servidor con ese estado; 'espera', un
 * intento que no termina hasta `__lf.sueltas[id]()`; sin plan, llega. Apunta los intentos, lo que llega a quien espera, el
 * error con que se rinde y lo que se entrega al llegar tarde.
 */
async function montarBanco() {
  const u = await import('/js/utils.js');
  const banco = { intentos: {}, planes: {}, sueltas: {}, resultados: {}, errores: {}, tarde: {} };
  globalThis.__lf = banco;
  globalThis.__lfPedir = (id, { esperaBaseMs = 200 } = {}) => {
    const promesa = globalThis.mensajeria.conseguir(id, () => u.pedirConReintentos(async () => {
      banco.intentos[id] = (banco.intentos[id] || 0) + 1;
      const paso = (banco.planes[id] || []).shift() ?? 'llega';
      if (paso === 'llega') return `llegó ${id}`;
      if (paso === 'espera') return new Promise((resuelve) => { banco.sueltas[id] = () => resuelve(`llegó ${id}`); });
      throw Object.assign(new Error(`HTTP ${paso}`), { status: paso });
    }, { esperaBaseMs, plazoMs: 60_000, descripcion: `LF ${id}` }), { alLlegarTarde: (resultado) => { banco.tarde[id] = resultado; } });
    promesa.then((resultado) => { banco.resultados[id] = resultado; }, (error) => { banco.errores[id] = error?.status ?? String(error); });
    return promesa;
  };
}

const delBanco = (page, campo, id) => page.evaluate(([c, i]) => globalThis.__lf[c][i] ?? null, [campo, id]);

test.describe('LF — lo que no llega', () => {
  test.use({ serviceWorkers: 'block' });

  test.beforeEach(async ({ page, context }) => {
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: 39.47876, longitude: -0.37626 });
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
    await page.evaluate(montarBanco);
  });

  test('LF-1. Con el primer intento fallido, el aviso del servidor con su número; los reintentos siguen y, al llegar, se quita', async ({ page }) => {
    await page.evaluate(() => { globalThis.__lf.planes['LF-1'] = [503, 503]; void globalThis.__lfPedir('LF-1', { esperaBaseMs: 1500 }); });
    await expect.poll(() => aviso(page), { timeout: 3_000, message: 'con el primer intento fallido' })
      .toEqual({ visible: true, imagen: 'foto-no-servidor.png', detalle: '503' });
    expect(await delBanco(page, 'intentos', 'LF-1'), 'sin esperar a que se agoten los reintentos').toBeLessThan(3);
    await expect.poll(() => delBanco(page, 'resultados', 'LF-1'), { timeout: 10_000, message: 'los reintentos siguen, y llega' }).toBe('llegó LF-1');
    expect(await delBanco(page, 'intentos', 'LF-1')).toBe(3);
    expect(await avisoVisible(page), 'al llegar, se quita').toBe(false);
    expect(await page.evaluate(() => globalThis.mensajeria.loQueFalta()), 'la lista, vacía').toEqual([]);
  });

  test('LF-2. Un 404 queda en la lista; el 🌐🔄 lo vuelve a pedir con su cuenta atrás, y lo que llega tarde se entrega', async ({ page }) => {
    await page.evaluate(() => { globalThis.__lf.planes['LF-2'] = [404, 404]; void globalThis.__lfPedir('LF-2'); });
    await expect.poll(() => delBanco(page, 'errores', 'LF-2'), { timeout: 5_000, message: 'un 404 se rinde sin reintentos rápidos' }).toBe(404);
    expect(await delBanco(page, 'intentos', 'LF-2')).toBe(1);
    expect(await aviso(page)).toEqual({ visible: true, imagen: 'foto-no-servidor.png', detalle: '404' });
    expect(await page.evaluate(() => globalThis.mensajeria.loQueFalta().map((f) => f.id)), 'queda en la lista').toEqual(['LF-2']);

    await page.locator('#internet-action').click();
    await expect.poll(() => delBanco(page, 'intentos', 'LF-2'), { timeout: 5_000, message: 'el 🌐🔄 lo vuelve a pedir' }).toBe(2);
    expect(await page.evaluate(() => ({
      apagado: document.getElementById('internet-action').disabled,
      cuenta: document.getElementById('internet-overlay-countdown').textContent,
    })), 'y se apaga con su cuenta atrás').toEqual({ apagado: true, cuenta: expect.stringMatching(/^1[45]$/) });
    expect(await avisoVisible(page), 'sigue sin llegar: el aviso sigue').toBe(true);

    // Lo vuelve a pedir el bus (la vuelta de la red, o el ritmo de reintentos): llega, y nadie espera su promesa.
    await page.evaluate(() => globalThis.mensajeria.volverAPedirTodo());
    await expect.poll(() => delBanco(page, 'tarde', 'LF-2'), { timeout: 5_000, message: 'lo que llega tarde se entrega' }).toBe('llegó LF-2');
    expect(await avisoVisible(page), 'y el aviso se quita').toBe(false);
    expect(await page.evaluate(() => document.getElementById('internet-action').disabled), 'con el botón otra vez encendido').toBe(false);
  });

  test('LF-3. Una sola petición en marcha por cosa; quien espera la promesa recibe lo que llega, sin «llega tarde»', async ({ page }) => {
    await page.evaluate(() => { globalThis.__lf.planes['LF-3'] = [404, 'espera']; void globalThis.__lfPedir('LF-3'); });
    await expect.poll(() => delBanco(page, 'errores', 'LF-3'), { timeout: 5_000 }).toBe(404);
    await page.locator('#internet-action').click();
    await expect.poll(() => page.evaluate(() => typeof globalThis.__lf.sueltas['LF-3']), { timeout: 5_000, message: 'el 🌐🔄 lo vuelve a pedir' }).toBe('function');
    const r = await page.evaluate(() => {
      const deNuevo = globalThis.__lfPedir('LF-3');
      const otra = globalThis.mensajeria.conseguir('LF-3', () => Promise.reject(new Error('LF-3: no debería pedirse')));
      globalThis.mensajeria.volverAPedirTodo();
      globalThis.dispatchEvent(new Event('online'));
      return { misma: deNuevo === otra, intentos: globalThis.__lf.intentos['LF-3'] };
    });
    expect(r, 'la misma promesa, y ningún intento más').toEqual({ misma: true, intentos: 2 });
    await page.evaluate(() => globalThis.__lf.sueltas['LF-3']());
    await expect.poll(() => delBanco(page, 'resultados', 'LF-3'), { timeout: 5_000, message: 'quien espera la promesa recibe lo que llega' }).toBe('llegó LF-3');
    expect(await delBanco(page, 'tarde', 'LF-3'), 'sin «llega tarde»: alguien lo esperaba').toBeNull();
    expect(await avisoVisible(page)).toBe(false);
  });

  test('LF-4. Lo que falta en la selección sube al padre, y el 🌐🔄 del padre baja hasta ella', async ({ page }) => {
    await page.waitForFunction(() => document.getElementById('seleccion')?.contentWindow?.mensajeria?.tieneControlador?.('SISTEMA.PADRE_CONFIRMA_HIJO_LISTO') === true, null, { timeout: 30_000 });
    const sel = seleccion(page);
    await sel.evaluate(() => {
      globalThis.__lf4 = 0;
      globalThis.mensajeria.apuntarFalta('LF-4', {
        reintentar: () => { globalThis.__lf4++; globalThis.mensajeria.quitarFalta('LF-4'); },
        error: Object.assign(new Error('HTTP 500'), { status: 500 }),
      });
    });
    await expect.poll(() => page.evaluate(() => globalThis.mensajeria.loQueFalta().map((f) => `${f.id} ${f.clase} ${f.numero}`)), {
      timeout: 5_000, message: 'sube al padre, con el nombre del hijo delante',
    }).toEqual(['seleccion/LF-4 servidor 500']);
    expect(await aviso(page)).toEqual({ visible: true, imagen: 'foto-no-servidor.png', detalle: '500' });
    await page.locator('#internet-action').click();
    await expect.poll(() => sel.evaluate(() => globalThis.__lf4), { timeout: 5_000, message: 'el 🌐🔄 del padre baja hasta el hijo' }).toBe(1);
    await expect.poll(() => avisoVisible(page), { timeout: 5_000, message: 'lo que llega en el hijo quita el aviso del padre' }).toBe(false);
  });

  test('LF-5. La ✗ lo quita; el mismo fallo no lo vuelve a enseñar, algo nuevo sí; lo cerrado se sigue pidiendo', async ({ page }) => {
    const antes = await page.evaluate(() => {
      globalThis.__lf5 = 0;
      globalThis.__lf5Reintentar = () => { globalThis.__lf5++; };
      globalThis.mensajeria.apuntarFalta('LF-5a', { reintentar: globalThis.__lf5Reintentar, error: Object.assign(new Error('HTTP 500'), { status: 500 }) });
      return globalThis.avisoConImagen.visible('descarga');
    });
    expect(antes, 'sale').toBe(true);
    await page.locator('#internet-overlay .btn-cerrar-overlay').click();
    const despues = await page.evaluate(() => {
      const m = globalThis.mensajeria;
      const visible = () => globalThis.avisoConImagen.visible('descarga');
      const trasCerrar = visible();
      m.apuntarFalta('LF-5a', { reintentar: globalThis.__lf5Reintentar, error: Object.assign(new Error('HTTP 502'), { status: 502 }) });
      const mismoFallo = visible();
      m.volverAPedirTodo({ aLosIframes: false });
      const pedidos = globalThis.__lf5;
      m.apuntarFalta('LF-5b', { reintentar: globalThis.__lf5Reintentar, error: Object.assign(new Error('HTTP 404'), { status: 404 }) });
      return { trasCerrar, mismoFallo, pedidos, nuevo: visible(), detalle: document.getElementById('internet-overlay-detalle').textContent };
    });
    expect(despues).toEqual({ trasCerrar: false, mismoFallo: false, pedidos: 1, nuevo: true, detalle: '404' });
    await page.evaluate(() => { globalThis.mensajeria.quitarFalta('LF-5a'); globalThis.mensajeria.quitarFalta('LF-5b'); });
    expect(await avisoVisible(page), 'sin nada que falte, se quita').toBe(false);
  });

  test('LF-6. Lo de fondo no lo enseña; un intento fallido de lo que pide el usuario, sí', async ({ page }) => {
    const r = await page.evaluate(async () => {
      const u = await import('/js/utils.js');
      globalThis.__lf.planes['LF-6'] = ['espera'];
      void globalThis.__lfPedir('LF-6');
      const falla = () => Promise.reject(Object.assign(new Error('HTTP 500'), { status: 500 }));
      await u.pedirConReintentos(falla, { reintentos: 1, esperaBaseMs: 10, deFondo: true, descripcion: 'LF-6 de fondo' }).catch(() => {});
      const trasElDeFondo = { visible: globalThis.avisoConImagen.visible('descarga'), lista: globalThis.mensajeria.loQueFalta().length };
      await u.pedirConReintentos(falla, { reintentos: 0, descripcion: 'LF-6 del usuario' }).catch(() => {});
      const trasElDelUsuario = { visible: globalThis.avisoConImagen.visible('descarga'), ids: globalThis.mensajeria.loQueFalta().map((f) => f.id) };
      return { trasElDeFondo, trasElDelUsuario };
    });
    expect(r.trasElDeFondo, 'lo de fondo no lo enseña').toEqual({ visible: false, lista: 0 });
    expect(r.trasElDelUsuario, 'un intento fallido de lo que pide el usuario marca lo que está en marcha').toEqual({ visible: true, ids: ['LF-6'] });
    await page.evaluate(() => globalThis.__lf.sueltas['LF-6']());
    await expect.poll(() => avisoVisible(page), { timeout: 5_000, message: 'al llegar, se quita' }).toBe(false);
  });

  test('LF-7. Nadie contesta y nuestra web sí: el servidor, sin número; ella tampoco: sin red', async ({ page }) => {
    let web = 'contesta';
    let preguntas = 0;
    await page.route('**/version.json*', (route) => {
      preguntas++;
      return web === 'contesta' ? route.fulfill({ status: 200, contentType: 'application/json', body: '{"version":"lf7"}' }) : route.abort('failed');
    });
    await page.evaluate(() => globalThis.mensajeria.apuntarFalta('LF-7a', { reintentar: () => {}, error: new TypeError('Failed to fetch') }));
    await expect.poll(() => aviso(page), { timeout: 5_000, message: 'nadie contesta y nuestra web sí: el servidor, sin número' })
      .toEqual({ visible: true, imagen: 'foto-no-servidor.png', detalle: '' });
    web = 'no contesta';
    const antes = preguntas;
    await page.evaluate(() => globalThis.mensajeria.apuntarFalta('LF-7b', { reintentar: () => {}, error: new TypeError('Failed to fetch') }));
    await expect.poll(() => preguntas, { timeout: 5_000, message: 'se pregunta a nuestra web' }).toBeGreaterThan(antes);
    expect(await page.evaluate(() => globalThis.mensajeria.loQueFalta().map((f) => `${f.id} ${f.clase}`)), 'cada uno con lo que contestó la web')
      .toEqual(['LF-7a servidor', 'LF-7b sin-red']);
    expect(await aviso(page), 'el más reciente: sin red').toEqual({ visible: true, imagen: 'imagen-no-internet.png', detalle: '' });
  });

  test('LF-8. En CASA no sale: el cambio de modo lo quita, y lo que falta en CASA no lo enseña', async ({ page }) => {
    test.setTimeout(120_000);
    await cargarHijosDelPadre(page);
    await page.evaluate(() => globalThis.mensajeria.apuntarFalta('LF-8a', { reintentar: () => {} }));
    expect(await avisoVisible(page), 'sin modo todavía, sale').toBe(true);
    await page.evaluate(() => { void globalThis.mensajeria.despacharLocal({ tipo: 'SISTEMA.CAMBIO_MODO', datos: { modo: globalThis.MODOS.CASA } }); });
    await expect.poll(() => page.evaluate(() => globalThis.estadoPadre?.modo?.actual === globalThis.MODOS.CASA), { timeout: 30_000, message: 'en CASA' }).toBe(true);
    await expect.poll(() => avisoVisible(page), { timeout: 5_000, message: 'el cambio de modo lo quita' }).toBe(false);
    const enCasa = await page.evaluate(() => {
      globalThis.mensajeria.apuntarFalta('LF-8b', { reintentar: () => {} });
      return { visible: globalThis.avisoConImagen.visible('descarga'), ids: globalThis.mensajeria.loQueFalta().map((f) => f.id) };
    });
    expect(enCasa, 'lo que falta en CASA sigue en la lista, sin aviso').toEqual({ visible: false, ids: ['LF-8a', 'LF-8b'] });
  });
});
