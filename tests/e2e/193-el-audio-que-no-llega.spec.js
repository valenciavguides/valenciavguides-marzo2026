/**
 * 193 — El audio que no llega: el aviso con su número, y al llegar, el ▶ del padre otra vez encendido (estudio K-176 y
 * K-201; guía §31.1)
 *
 * POR QUE EXISTE
 *
 * hijo3 reintentaba dos veces el audio que no carga y, al rendirse, el padre lo daba por escuchado y apagaba su ▶: no se
 * volvía a pedir, y el aviso solo salía si el teléfono decía no tener red. Ahora hijo3 apunta el audio en la lista de lo que
 * falta con el primer fallo, con el número de su respuesta (una petición HEAD, errorDeUnFichero); volverlo a pedir lo
 * recarga sin que suene, y al llegar el padre vuelve a encender su ▶. Un audio nuevo deja de pedir el anterior.
 *
 *   AU-1  Un audio que da 404: con el primer fallo, el aviso del servidor con el 404; al rendirse hijo3, el padre apaga su ▶.
 *         Con el fichero ya en su sitio, el 🌐🔄 lo trae: el aviso se quita, el ▶ del padre se enciende y el audio no suena
 *         solo.
 *   AU-2  Con un audio sin llegar, pedir un audio nuevo saca el anterior de lo que falta, y el aviso se quita.
 *
 * El 404 es del servidor de verdad (una dirección que no existe, y después un fichero que el spec copia y borra al acabar):
 * en WebKit, page.route no ve la descarga de un medio.
 *
 * ROJO ANTES QUE VERDE: con hijo3 y el padre anteriores, AU-1 y AU-2 caen: el aviso no sale.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const RAIZ = path.join(__dirname, '..', '..');
const UN_MP3 = path.join(RAIZ, 'audios-efectos', 'sonido_pieza_colocada.mp3');
const PARADA = { padreid: 'padre-P1', parada_id: 'Av1-P-1', audio: 'audio-Av1-P-1-es', otroAudio: 'audio-Av1-P-2-es' };

const marco = (page, nombre) => page.frames().find((f) => f.name() === nombre);
const aviso = (page) => page.evaluate(() => ({
  visible: document.getElementById('internet-overlay')?.classList.contains('show') === true,
  imagen: decodeURIComponent(document.getElementById('internet-overlay-img')?.getAttribute('src') || '').split('/').pop(),
  detalle: document.getElementById('internet-overlay-detalle')?.textContent ?? null,
}));
const avisoVisible = (page) => aviso(page).then((a) => a.visible);
const loQueFalta = (page) => page.evaluate(() => globalThis.mensajeria.loQueFalta().map((f) => f.id));
const reproducirDelPadre = (page) => page.evaluate(() => ({
  apagado: document.getElementById('audio-main-toggle-btn')?.disabled === true,
  falloDe: globalThis.estadoPadre._audioFalloId ?? null,
}));
/** El audio al reproductor de hijo3, como lo manda el padre al activar un elemento: listo, sin sonar. */
const enviarAudio = (page, audioId, file) => page.evaluate(([id, f]) => globalThis.mensajeria.enviarMensaje({
  tipo: globalThis.TIPOS_MENSAJE.AUDIO.REPRODUCIR_REQUEST,
  destino: 'hijo3',
  datos: { audioId: id, audioData: { id, title: 'spec 193', file: f }, autoplay: false },
}), [audioId, file]);
/** Un nombre de fichero de audio que no existe, distinto en cada pasada y en cada navegador. */
const ficheroNuevo = () => `zz-spec193-${test.info().project.name}-${Date.now().toString(36)}.mp3`;

test.describe('AU — el audio que no llega', () => {
  test.use({ serviceWorkers: 'block' });

  test.beforeEach(async ({ page, context }) => {
    test.setTimeout(120_000);
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: 39.47876, longitude: -0.37626 });
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
    expect(await page.evaluate(async () => {
      globalThis.aventuraSeleccionada = 'Aventura1';
      globalThis.idiomaSeleccionado = 'es';
      return globalThis.__cargarDatosAventuraDiferidos();
    }), 'la fase 2 de la Aventura1 en español').toBe(true);
    await cargarHijosDelPadre(page);
    await page.waitForFunction(() => globalThis.estadoPadre?.hijosInicializados?.has('hijo3'), null, { timeout: 60_000 });
    // El elemento activo es la parada con su audio, en AVENTURA, con la llegada en su ficha (el audio de una parada espera a
    // la llegada, K-185): el ▶ del padre es el de ese audio.
    await page.evaluate((p) => {
      globalThis.estadoPadre.modo = globalThis.estadoPadre.modo || {};
      globalThis.estadoPadre.modo.actual = globalThis.MODOS.AVENTURA;
      globalThis.estadoPadre.elementoActual = { padreid: p.padreid, tipo: 'parada', parada_id: p.parada_id, audio_id: p.audio };
      globalThis.estadoPadre.pendingCompleciones = { ...(globalThis.estadoPadre.pendingCompleciones || {}), [p.padreid]: { llegada: true, audio: false, reto: false, retosTotal: 0, retosCompletadosCount: 0, timestamp: Date.now(), ttlMs: 600000 } };
      globalThis.estadoPadre._audioFalloId = null;
    }, PARADA);
  });

  test('AU-1. Un 404: el aviso con su número; el padre apaga su ▶; el 🌐🔄 lo trae, el ▶ vuelve y no suena solo', async ({ page }) => {
    const nombre = ficheroNuevo();
    const ruta = path.join(RAIZ, 'audios-aventuras', nombre);
    try {
      await enviarAudio(page, PARADA.audio, `audios-aventuras/${nombre}`);
      await expect.poll(() => aviso(page), { timeout: 10_000, message: 'con el primer fallo, el aviso del servidor con el 404' })
        .toEqual({ visible: true, imagen: 'foto-no-servidor.png', detalle: '404' });
      expect(await loQueFalta(page), 'el audio, en lo que falta, con el nombre de hijo3 delante').toEqual([`hijo3/${PARADA.audio}`]);
      await expect.poll(() => reproducirDelPadre(page), { timeout: 15_000, message: 'al rendirse hijo3, el padre apaga su ▶' })
        .toEqual({ apagado: true, falloDe: PARADA.audio });

      fs.copyFileSync(UN_MP3, ruta);
      await page.locator('#internet-action').click();
      await expect.poll(() => avisoVisible(page), { timeout: 15_000, message: 'el 🌐🔄 lo trae: el aviso se quita' }).toBe(false);
      expect(await loQueFalta(page), 'ya no falta nada').toEqual([]);
      await expect.poll(() => reproducirDelPadre(page), { timeout: 10_000, message: 'y el ▶ del padre se enciende' })
        .toEqual({ apagado: false, falloDe: null });
      expect(await marco(page, 'hijo3').evaluate(() => {
        const a = document.getElementById('audioPlayer');
        return { pausado: a.paused, cargado: a.readyState >= a.HAVE_METADATA };
      }), 'listo, sin sonar: suena al pulsar ▶').toEqual({ pausado: true, cargado: true });
    } finally {
      fs.rmSync(ruta, { force: true });
    }
  });

  test('AU-2. Con un audio sin llegar, un audio nuevo saca el anterior de lo que falta', async ({ page }) => {
    await enviarAudio(page, PARADA.audio, `audios-aventuras/${ficheroNuevo()}`);
    await expect.poll(() => avisoVisible(page), { timeout: 10_000, message: 'el audio que no llega, en el aviso' }).toBe(true);
    // Un audio nuevo (sin fichero grabado: no se pide nada).
    await enviarAudio(page, PARADA.otroAudio, '');
    await expect.poll(() => loQueFalta(page), { timeout: 5_000, message: 'el anterior sale de lo que falta' }).toEqual([]);
    expect(await avisoVisible(page), 'y el aviso se quita').toBe(false);
  });
});
