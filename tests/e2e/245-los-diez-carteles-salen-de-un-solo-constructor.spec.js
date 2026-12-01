/**
 * 245 — Los diez carteles del padre salen de un solo constructor
 *
 * POR QUE EXISTE
 *
 * Los diez carteles de codigo-padre.html —los cinco de «algo acaba de pasar» (transición, inicio de tramo, llegada a una
 * parada y las dos bienvenidas), el recordatorio de rescate, los tres recordatorios (pulsar el audio, saltarlo y el reto) y
 * el aviso de progreso no guardado— comparten su caja: arriba, por debajo del cuadro blanco del logo, en su capa, con el
 * borde naranja, la X delante, una vibración al salir y un cierre solo a su plazo. La monta un solo constructor,
 * `_montarCartel`, con lo propio de cada uno como dato: su contenido, su plazo (10 s los seis que siempre ganan y 7 s los
 * cuatro que esperan su hueco), si antes quita a cualquier otro cartel o solo a otro igual que él, y los estilos propios del
 * de rescate (alto máximo y scroll). Con una copia de la caja en cada cartel, un cambio en una no llegaría a las otras.
 *
 *   CA-1  En codigo-padre.html la caja de los carteles está escrita una vez —su capa sale una sola vez y ningún cartel pone
 *         su id a mano—, y el constructor monta los diez de la familia (`_TODOS_LOS_CARTELES_IDS`), cada uno una vez.
 *         Control: la familia son diez.
 *   CA-2  Los seis que siempre ganan, abiertos con su abridor: cada uno quita el cartel que hubiera a la vista, sale con la
 *         caja de siempre (el de rescate, con su alto máximo y su scroll), con la X delante, vibra una vez, y se cierra solo
 *         a los 10 s: a los 8 sigue, a los 11 ya no.
 *   CA-3  Los tres recordatorios y el aviso de progreso, por su camino (el reloj simulado; un guardado que falla): cada uno
 *         sale con la caja de siempre, con la X delante, vibra una vez y se cierra solo a los 7 s: a los 5 sigue, a los 8 ya
 *         no.
 *
 * Los plazos se miden con el reloj simulado de Playwright (como los specs 29, 34, 35 y 164), con dos saltos que dejan dos
 * segundos de margen para lo que tarda la página en contestar. La caja se compara con la de siempre declaración por
 * declaración, leídas por el propio navegador de un elemento de referencia con los mismos estilos: así el orden en que se
 * escriben no cuenta, ni la forma en que cada motor los devuelve.
 *
 * ROJO ANTES QUE VERDE: con una caja por cartel cae CA-1 (la capa, diez veces). CA-2 y CA-3 pasan con los dos: vigilan que
 * lo que se ve no cambie.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const RAIZ = path.join(__dirname, '..', '..');
const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
// La caja de siempre: los estilos que llevan los diez.
const COMUNES = [
  'position:fixed', 'top:calc(10.7vh + 10px + 0.5rem)', 'left:50%', 'transform:translateX(-50%)', 'width:min(92vw, 30rem)',
  'max-width:92vw', 'z-index:1000060', 'background:#fff8e7', 'border:clamp(2.5px,0.6vmin,4px) solid var(--vv-naranja)',
  'border-radius:0.75rem', 'box-shadow:0 0.375rem 1.25rem rgba(0,0,0,0.35)',
  'padding:0.75rem calc(var(--vv-equis) + 0.5rem) 0.75rem 1rem', 'box-sizing:border-box', 'font-family:Verdana,sans-serif',
];
const DEL_RESCATE = ['max-height:calc(100vh - 10.7vh - 10px - 0.5rem - var(--gap-inferior))', 'overflow-y:auto'];

/** La caja de un cartel y la de referencia, declaración por declaración, leídas por el navegador; y si la X va delante. */
const caja = (page, id, propios) => page.evaluate(({ id, estilos }) => {
  const declaraciones = (estilo) => estilo.cssText.split(';').map((d) => d.trim()).filter(Boolean).sort();
  const referencia = document.createElement('div');
  referencia.style.cssText = estilos.join(';');
  const cartel = document.getElementById(id);
  return {
    estilos: declaraciones(cartel.style),
    esperados: declaraciones(referencia.style),
    xDelante: cartel.firstElementChild?.matches('button.btn-cerrar-overlay') === true,
  };
}, { id, estilos: [...COMUNES, ...propios] });

const vibraciones = (page) => page.evaluate(() => globalThis.__vibraciones);
const hay = (page, id) => page.evaluate((i) => document.getElementById(i) !== null, id);

/** Lo que se comprueba de cada cartel: sale, su caja, la X, una vibración, y su plazo con dos saltos del reloj. */
async function comprobarCartel(page, { id, propios = [], plazo, vibracionesAntes }) {
  const c = await caja(page, id, propios);
  expect(c.estilos, `${id}: la caja de siempre`).toEqual(c.esperados);
  expect(c.xDelante, `${id}: la X delante`).toBe(true);
  expect(await vibraciones(page), `${id}: vibra una vez`).toBe(vibracionesAntes + 1);
  await page.clock.runFor(plazo - 2_000);
  expect(await hay(page, id), `${id}: a los ${(plazo - 2_000) / 1000} s sigue`).toBe(true);
  await page.clock.runFor(3_000);
  await expect.poll(() => hay(page, id), { timeout: 5_000, message: `${id}: a los ${(plazo + 1_000) / 1000} s ya no está` }).toBe(false);
}

test.describe('CA — Los diez carteles del padre salen de un solo constructor', () => {
  test('CA-1. La caja de los carteles está escrita una vez, y el constructor monta los diez', () => {
    const padre = fs.readFileSync(path.join(RAIZ, 'codigo-padre.html'), 'utf8');
    expect(padre.split("'z-index:1000060'").length - 1, 'la capa de los carteles, una vez').toBe(1);
    expect(/cartel\.id = '/.test(padre), 'ningún cartel pone su id a mano').toBe(false);
    const familia = /const _TODOS_LOS_CARTELES_IDS = (\[[^\]]*\]);/.exec(padre);
    expect(familia, 'la lista de la familia').not.toBeNull();
    const ids = JSON.parse(familia[1].replaceAll("'", '"'));
    expect(ids.length, 'control: la familia son diez').toBe(10);
    const montados = [...padre.matchAll(/_montarCartel\(\{\s*id: '([^']+)'/g)].map((m) => m[1]);
    expect([...montados].sort(), 'el constructor monta los diez, cada uno una vez').toEqual([...ids].sort());
  });

  test.describe('en el padre, con el reloj simulado', () => {
    test.beforeEach(async ({ page, context }) => {
      test.setTimeout(120_000);
      await context.grantPermissions(['geolocation']);
      await context.setGeolocation({ latitude: 39.47876, longitude: -0.37626 });
      // Con el stub, el mapa se crea al momento y el padre queda entero enseguida: con el reloj simulado avanzado a mano,
      // sin él se cruzaría la gracia de arranque (como en el spec 35).
      await page.addInitScript({ path: MAPLIBRE_STUB });
      // Las vibraciones, contadas: vibrar() (js/utils.js) llama a navigator.vibrate, que en WebKit no existe.
      await page.addInitScript(() => {
        globalThis.__vibraciones = 0;
        Object.defineProperty(Navigator.prototype, 'vibrate', { configurable: true, writable: true, value() { globalThis.__vibraciones++; return true; } });
      });
      await injectInitSpy(page);
      await stubCDNResources(page);
      await page.clock.install();
      await gotoAndWaitForFase1(page);
      await page.evaluate(() => { globalThis.idiomaSeleccionado = 'es'; });
      await page.waitForFunction(
        () => ['mostrarCartelTransicion', '_mostrarCartelRecordatorioRescate', '_iniciarRecordatorioAudio', '_iniciarRecordatorioSaltarAudio', '_iniciarRecordatorioReto', 'persistProgressState']
          .every((n) => typeof globalThis[n] === 'function'),
        null, { timeout: 15_000 },
      );
      // La selección se aparta: sin aventura arrancada sigue a la vista, y los carteles van encima del padre (spec 164).
      await page.evaluate(() => { document.getElementById('seleccion').style.display = 'none'; });
    });

    test('CA-2. Los seis que siempre ganan: quitan al que hubiera, la caja, la X, una vibración y 10 s', async ({ page }) => {
      const casos = [
        ['cartel-transicion', () => globalThis.mostrarCartelTransicion('parada', 'Torres de Serranos', 'parada', 'Plaza de la Crida')],
        ['cartel-inicio-tramo', () => globalThis.mostrarCartelInicioTramo('parada', 'Torres de Serranos', 'Hacia la Plaza de la Virgen')],
        ['cartel-llegada-parada', () => globalThis.mostrarCartelLlegadaParada('Plaza de la Virgen')],
        ['cartel-bienvenida-tramo', () => globalThis.mostrarCartelBienvenidaTramo()],
        ['cartel-bienvenida-parada', () => globalThis.mostrarCartelBienvenidaParada()],
        ['cartel-recordatorio-rescate', () => globalThis._mostrarCartelRecordatorioRescate()],
      ];
      for (const [id, abrir] of casos) {
        // Un cartel de otro miembro de la familia a la vista, como el que hubiera al salir este.
        await page.evaluate(() => { const otro = document.createElement('div'); otro.id = 'cartel-aviso-progreso'; document.body.appendChild(otro); });
        const vibracionesAntes = await vibraciones(page);
        await page.evaluate(abrir);
        await expect.poll(() => hay(page, id), { timeout: 10_000, message: `${id}: sale` }).toBe(true);
        expect(await hay(page, 'cartel-aviso-progreso'), `${id}: quita el cartel que hubiera`).toBe(false);
        await comprobarCartel(page, { id, propios: id === 'cartel-recordatorio-rescate' ? DEL_RESCATE : [], plazo: 10_000, vibracionesAntes });
      }
    });

    test('CA-3. Los tres recordatorios y el aviso de progreso: la caja, la X, una vibración y 7 s', async ({ page }) => {
      // Lo que encienden los recordatorios, a mano como en el spec 164: la proximidad, el botón del audio y el de saltarlo;
      // y para el del reto, AVENTURA con una parada con su reto pendiente y el audio ya terminado (spec 34).
      await page.evaluate(() => {
        const e = globalThis.estadoPadre;
        e.gps = e.gps || {};
        e.gps.proximidadReal = true;
        document.getElementById('audio-main-toggle-btn').disabled = false;
        document.getElementById('audio-control-overlay').classList.add('mostrar-saltar-audio');
      });
      const recordatorios = [
        ['cartel-recordatorio-audio', () => globalThis._iniciarRecordatorioAudio()],
        ['cartel-recordatorio-saltar-audio', () => globalThis._iniciarRecordatorioSaltarAudio()],
        ['cartel-recordatorio-reto', () => {
          const e = globalThis.estadoPadre;
          e.modo = e.modo || {};
          e.modo.actual = globalThis.MODOS.AVENTURA;
          e.usuarioFueraRango = { activo: false };
          e.elementoActual = { padreid: 'padre-P1', tipo: 'parada', parada_id: 'Av1-P-1', audio_id: 'audio-Av1-P-1-es', reto_id: 'R4-Av1-es' };
          e.pendingCompleciones = { 'padre-P1': { tipo: 'parada', llegada: true, audio: true, reto: false, retosTotal: 1, retosCompletadosCount: 0, timestamp: Date.now() } };
          globalThis._iniciarRecordatorioReto();
        }],
      ];
      for (const [id, iniciar] of recordatorios) {
        // Cada recordatorio, solo: el anterior se para antes de empezar el siguiente.
        await page.evaluate(() => { globalThis._detenerRecordatorioAudio(); globalThis._detenerRecordatorioSaltarAudio(); globalThis._detenerRecordatorioReto(); });
        const vibracionesAntes = await vibraciones(page);
        await page.evaluate(iniciar);
        await page.clock.runFor(10_000);
        await expect.poll(() => hay(page, id), { timeout: 5_000, message: `${id}: sale a los 10 s` }).toBe(true);
        await comprobarCartel(page, { id, plazo: 7_000, vibracionesAntes });
      }
      await page.evaluate(() => { globalThis._detenerRecordatorioAudio(); globalThis._detenerRecordatorioSaltarAudio(); globalThis._detenerRecordatorioReto(); });

      // El aviso de progreso: el almacenamiento no deja guardar el progreso en AVENTURA (specs 35 y 164).
      const vibracionesAntes = await vibraciones(page);
      await page.evaluate(() => {
        globalThis.estadoPadre.modo = { actual: globalThis.MODOS.AVENTURA };
        globalThis.estadoPadre._avisoPersistenciaMostrado = false;
        const original = Storage.prototype.setItem;
        Storage.prototype.setItem = function (k, v) {
          if (k === 'vv_progreso') throw new Error('sin espacio (prueba)');
          return original.call(this, k, v);
        };
        globalThis.persistProgressState();
      });
      await expect.poll(() => hay(page, 'cartel-aviso-progreso'), { timeout: 5_000, message: 'cartel-aviso-progreso: sale' }).toBe(true);
      await comprobarCartel(page, { id: 'cartel-aviso-progreso', plazo: 7_000, vibracionesAntes });
    });
  });
});
