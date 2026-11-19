/**
 * 185 — La precisión de cada lectura la decide el mapa
 *
 * POR QUE EXISTE
 *
 * Si una lectura del GPS es fiable (su círculo de error, dentro de CONFIG.GPS.PRECISION_MINIMA) lo decide un solo sitio, el
 * mapa (js/funciones-mapa.js). Se lo dice a hijo2 en NAVEGACION.ACTUALIZAR_ESTADO (`fiable`), y hijo2 no saca ninguna
 * conclusión de distancia de una lectura que no lo es. El aviso de señal no fiable lo enseña el padre
 * (precisionDeLaLectura), una vez por episodio, y lo retira la primera lectura fiable (guía §31.4). Un ACTUALIZAR_ESTADO
 * del padre no trae lectura —el del reto abierto o resuelto— y no dice nada de la precisión: aquí, el del reto resuelto,
 * tal como lo manda el padre al recibir RETO.COMPLETADO, con acuse para saber cuándo lo ha atendido hijo2.
 *
 *   PM-1  Lo que el mapa le dice a hijo2: con ±80 m, `fiable: false`; con ±5 m, `fiable: true`.
 *   PM-2  Con la señal mala, el aviso sale; el mensaje del reto, sin lectura, no lo quita.
 *   PM-3  Con la señal mala y a 100 m de la parada, el mensaje del reto no hace que hijo2 saque una franja.
 *   PM-4  Control: la primera lectura fiable quita el aviso.
 *   PM-5  hijo2 no avisa de la precisión: ninguno de sus mensajes al padre habla de ella.
 *
 * ROJO ANTES QUE VERDE: con la precisión decidida en hijo2 caen PM-1 (no hay `fiable`), PM-2 (el mensaje del reto daba la
 * señal por recuperada), PM-3 (con él, hijo2 medía la franja con la distancia de la lectura mala) y PM-5. PM-4 pasa antes y
 * después.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const PARADA = { id: 'Av1-P-1', lat: 39.47959, lng: -0.37583 };
const R = 6371000; // el radio de la Tierra de calcularDistancia (js/utils.js)
const MALA = 80; // por encima de los 50 m de CONFIG.GPS.PRECISION_MINIMA
const BUENA = 5;

/** Un punto a `metros` al norte de la parada: a lo largo de un meridiano, la distancia es exacta. */
const alNorte = (metros) => ({ lat: PARADA.lat + (metros / R) * (180 / Math.PI), lng: PARADA.lng });
const hijo2 = (page) => page.frames().find((f) => f.name() === 'hijo2');

const lectura = (page, p, precision) => page.evaluate(({ x, a }) => globalThis.funcionesMapa.procesarPosicionGPSParaAventura({ coords: { latitude: x.lat, longitude: x.lng, accuracy: a } }), { x: p, a: precision });
const avisoAlaVista = (page) => page.evaluate(() => document.getElementById('gps-precision-overlay')?.classList.contains('show') === true);
/** Los ACTUALIZAR_ESTADO que le llegan a hijo2, tal como llegan. */
const recibidosPorHijo2 = (page) => hijo2(page).evaluate(() => globalThis.__alHijo2);
/** Lo que hijo2 le manda al padre: el tipo y, si la trae, la franja. */
const deHijo2 = (page) => page.evaluate(() => globalThis.__deHijo2);

/** El mensaje del reto resuelto, con acuse: cuando vuelve, hijo2 ya lo ha atendido entero. */
const mensajeDelReto = (page) => page.evaluate(() => globalThis.mensajeria.enviarMensajeConConfirmacion({
  tipo: 'NAVEGACION.ACTUALIZAR_ESTADO', destino: 'hijo2', datos: { retoActivo: false, retoId: 'R-prueba', timestamp: Date.now() },
}));

test.describe('PM — La precisión de cada lectura la decide el mapa', () => {
  test.beforeEach(async ({ page, context }) => {
    test.setTimeout(150_000);
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: PARADA.lat, longitude: PARADA.lng });
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
    await page.evaluate(async () => {
      globalThis.aventuraSeleccionada = 'Aventura1';
      globalThis.idiomaSeleccionado = 'es';
      if (typeof globalThis.__cargarDatosAventuraDiferidos === 'function') await globalThis.__cargarDatosAventuraDiferidos();
    });
    await cargarHijosDelPadre(page);
    await page.waitForFunction(() => ['hijo2', 'hijo3', 'hijo4'].every((h) => globalThis.estadoPadre?.hijosInicializados?.has(h)), null, { timeout: 90_000 });
    await page.evaluate(() => globalThis.mensajeria.despacharLocal({ tipo: 'SISTEMA.CAMBIO_MODO', datos: { modo: 'aventura' } }));
    await expect.poll(() => page.evaluate(() => globalThis.estadoPadre.modo?.actual), { timeout: 15_000 }).toBe('aventura');
    expect((await page.evaluate((i) => globalThis.mensajeria.despacharLocal({ tipo: 'NAVEGACION.CAMBIO_PARADA', datos: { idPunto: i } }), PARADA.id))?.exito).toBe(true);
    await page.evaluate(() => {
      globalThis.__deHijo2 = [];
      globalThis.addEventListener('message', (e) => {
        if (e.data?.origen === 'hijo2' && typeof e.data.tipo === 'string') globalThis.__deHijo2.push({ tipo: e.data.tipo, franja: e.data.datos?.franja ?? null });
      });
    });
    await hijo2(page).evaluate(() => {
      globalThis.__alHijo2 = [];
      globalThis.addEventListener('message', (e) => { if (e.data?.tipo === 'NAVEGACION.ACTUALIZAR_ESTADO') globalThis.__alHijo2.push(e.data.datos); });
    });
  });

  test('PM-1. El mapa le dice a hijo2 si la lectura es fiable', async ({ page }) => {
    const ultimaConLectura = async () => (await recibidosPorHijo2(page)).filter((d) => d.idPunto === PARADA.id).at(-1) ?? null;
    await lectura(page, alNorte(5), MALA);
    await expect.poll(async () => (await ultimaConLectura())?.fiable, { timeout: 10_000, message: `con ±${MALA} m, no fiable` }).toBe(false);
    await lectura(page, alNorte(5), BUENA);
    await expect.poll(async () => (await ultimaConLectura())?.fiable, { timeout: 10_000, message: `con ±${BUENA} m, fiable` }).toBe(true);
  });

  test('PM-2. Con la señal mala, el aviso sale, y el mensaje del reto no lo quita', async ({ page }) => {
    await lectura(page, alNorte(5), MALA);
    await expect.poll(() => avisoAlaVista(page), { timeout: 10_000, message: 'con la señal mala, el aviso sale' }).toBe(true);
    await mensajeDelReto(page);
    // hijo2 ya ha atendido el mensaje (acuse): se le da al padre un segundo para atender lo que hijo2 le haya mandado.
    // VENTANA-OBSERVACION: comprobar que el aviso NO se quita no admite poll
    await page.waitForTimeout(1_000);
    expect(await avisoAlaVista(page), 'un mensaje sin lectura no dice nada de la precisión: el aviso sigue').toBe(true);
  });

  test('PM-3. Con la señal mala y lejos, el mensaje del reto no hace salir una franja', async ({ page }) => {
    const franjas = async () => (await deHijo2(page)).filter((m) => m.tipo === 'NAVEGACION.GPS.RESTRINGIDO' || m.tipo === 'NAVEGACION.USUARIO_FUERA_RANGO');
    await lectura(page, alNorte(100), MALA);
    await expect.poll(async () => (await recibidosPorHijo2(page)).some((d) => d.idPunto === PARADA.id), { timeout: 10_000, message: 'la lectura llega a hijo2' }).toBe(true);
    await mensajeDelReto(page);
    // hijo2 ya ha atendido la lectura y el mensaje (acuse): se le da un segundo a lo que haya mandado para llegar al padre.
    // VENTANA-OBSERVACION: comprobar que una franja NO sale no admite poll
    await page.waitForTimeout(1_000);
    expect(await franjas(page), 'de la distancia de una lectura no fiable no sale ninguna franja').toEqual([]);
  });

  test('PM-4. Control: la primera lectura fiable quita el aviso', async ({ page }) => {
    await lectura(page, alNorte(5), MALA);
    await expect.poll(() => avisoAlaVista(page), { timeout: 10_000, message: 'con la señal mala, el aviso sale' }).toBe(true);
    await lectura(page, alNorte(5), BUENA);
    await expect.poll(() => avisoAlaVista(page), { timeout: 10_000, message: 'con la primera lectura fiable, se va' }).toBe(false);
  });

  test('PM-5. hijo2 no avisa de la precisión', async ({ page }) => {
    await lectura(page, alNorte(5), MALA);
    await expect.poll(() => avisoAlaVista(page), { timeout: 10_000 }).toBe(true);
    await lectura(page, alNorte(5), BUENA);
    await expect.poll(() => avisoAlaVista(page), { timeout: 10_000 }).toBe(false);
    expect((await deHijo2(page)).map((m) => m.tipo).filter((t) => t.includes('PRECISION')), 'ningún mensaje de hijo2 habla de la precisión').toEqual([]);
  });
});
