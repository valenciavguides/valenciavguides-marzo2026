/**
 * 217 — El rechazo (`SISTEMA.NACK`) es del padre y llega a quien pidió; un modo inválido en un hijo se avisa como error
 *
 * POR QUE EXISTE
 *
 * `SISTEMA.NACK` es la respuesta con la que el padre rechaza una petición puntual: un `RETO.SOLICITAR_RETO` sin reto que
 * dar. Lo piden dos hijos, hijo3 (su botón de retos) e hijo4, y el padre contesta a quien lo pidió, así que los dos lo
 * escuchan, con la forma de los avisos de error (`{ codigo, mensaje }`, §10.16). Los hijos no mandan NACK: el padre no lo
 * escucha. Un hijo que recibe un `CAMBIO_MODO` con un modo que no es CASA ni AVENTURA lo avisa con `SISTEMA.ERROR`
 * (`MODO_INVALIDO`), como cualquier otro fallo.
 *
 *   NK-1  El único que envía `SISTEMA.NACK` es el padre, con `codigo` y `mensaje` (extractor de cargas).
 *   NK-2  hijo3 e hijo4 escuchan el rechazo y lo escriben como `codigo: mensaje`.
 *   NK-3  La selección e hijo1 a hijo5, ante un modo inválido, avisan al padre con `SISTEMA.ERROR` (`MODO_INVALIDO`), y
 *         ningún `SISTEMA.NACK`.
 *
 * ROJO ANTES QUE VERDE: con siete NACK de los hijos al padre en la forma `{ error }`, el del padre en `{ error, mensaje }`
 * y hijo3 sin handler, caen los tres.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { abrirHijoEnMarco, enviarAlHijo, recibidosPorElMarco } = require('./helpers/boot');

const RAIZ = path.join(__dirname, '..', '..');
const FRAMES = [
  ['En-busca-del-tesoro.html', 'seleccion'], ['extrainfo-hijo1.html', 'hijo1-opciones'], ['coordenadas-hijo2.html', 'hijo2'],
  ['audio-hijo3.html', 'hijo3'], ['retos-hijo4.html', 'hijo4'], ['boton-casa-hijo5.html', 'hijo5'],
];

test.describe('NK — el rechazo es del padre y llega a quien lo pidió', () => {
  test('NK-1. Solo el padre envía SISTEMA.NACK, con codigo y mensaje', () => {
    const salida = fs.mkdtempSync(path.join(os.tmpdir(), 'vv-nk-'));
    execFileSync(process.execPath, [path.join(RAIZ, 'tools', 'auditoria', 'extract-payload.cjs')], {
      cwd: RAIZ, env: { ...process.env, AUDITORIA_SALIDA: salida }, stdio: 'ignore',
    });
    const envios = JSON.parse(fs.readFileSync(path.join(salida, 'payload.json'), 'utf8')).emisores['SISTEMA.NACK'] || [];
    expect(envios.length, 'control: el extractor ve los rechazos del padre').toBeGreaterThan(0);
    expect([...new Set(envios.map((e) => e.rel))], 'quién envía SISTEMA.NACK').toEqual(['codigo-padre.html']);
    const mal = envios.filter((e) => e.opaque || !e.keys.includes('codigo') || !e.keys.includes('mensaje') || e.keys.includes('error'));
    expect(mal.map((e) => `${e.rel}:${e.line} [${(e.keys || []).join(', ')}]`), 'rechazos sin { codigo, mensaje }').toEqual([]);
  });

  for (const [fichero, id] of [['audio-hijo3.html', 'hijo3'], ['retos-hijo4.html', 'hijo4']]) {
    test(`NK-2. ${id} escucha el rechazo y lo escribe como «codigo: mensaje»`, async ({ page }) => {
      const avisos = [];
      page.on('console', (m) => { if (m.type() === 'warning' || m.type() === 'error') avisos.push(m.text()); });
      const hijo = await abrirHijoEnMarco(page, fichero);
      expect(await hijo.evaluate(() => globalThis.mensajeria.tieneControlador('SISTEMA.NACK')), `${id} escucha SISTEMA.NACK`).toBe(true);
      await enviarAlHijo(page, { tipo: 'SISTEMA.NACK', origen: 'padre', destino: id, datos: { codigo: 'PRUEBA_NK', mensaje: 'rechazo de prueba' } });
      await expect.poll(() => avisos.some((t) => t.includes('PRUEBA_NK: rechazo de prueba')), { timeout: 10_000, message: `lo que escribe ${id}: ${avisos.join(' | ').slice(0, 300)}` })
        .toBe(true);
    });
  }

  for (const [fichero, id] of FRAMES) {
    test(`NK-3. ${id}: un modo inválido se avisa con SISTEMA.ERROR, sin NACK`, async ({ page }) => {
      await abrirHijoEnMarco(page, fichero);
      await enviarAlHijo(page, { tipo: 'SISTEMA.CAMBIO_MODO', origen: 'padre', destino: id, datos: { modo: 'otro' } });
      await expect.poll(() => recibidosPorElMarco(page).then((r) => r.some((m) => m.tipo === 'SISTEMA.ERROR' && m.datos?.codigo === 'MODO_INVALIDO')), { timeout: 10_000, message: `${id} avisa MODO_INVALIDO` })
        .toBe(true);
      expect((await recibidosPorElMarco(page)).filter((m) => m.tipo === 'SISTEMA.NACK').length, 'ningún NACK').toBe(0);
    });
  }
});
