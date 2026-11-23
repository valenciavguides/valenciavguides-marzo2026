/**
 * 216 — El aviso de error (`SISTEMA.ERROR`) tiene una sola forma: `{ codigo, mensaje }`, más los detalles de cada caso
 *
 * POR QUE EXISTE
 *
 * El padre actúa según el `codigo` del aviso (con `AUDIO_CONTROL_FALLIDO` da el audio por no disponible) y escribe en su
 * registro `codigo: mensaje`; la captura automática de errores de los frames (`js/utils.js`, garantía BC-11 del bus) manda
 * `ERROR_NO_CONTROLADO`. Cada envío lleva esa misma forma, y cada hijo que recibe avisos (hijo2, hijo4, hijo5) los escribe
 * igual que el padre.
 *
 *   ER-1  Cada envío de `SISTEMA.ERROR` del proyecto lleva `codigo` y `mensaje`, y ninguno `error`; el único que no se puede
 *         leer es el reenvío del bus (`js/mensajeria.js`, que pasa los datos tal cual del nieto). Lo cuenta el extractor de
 *         cargas (`tools/auditoria/extract-payload.cjs`), con un parser, y dice dónde está cada uno.
 *   ER-2  hijo2, hijo4 e hijo5 escriben en su registro el aviso recibido como `codigo: mensaje`.
 *   ER-3  Y detrás, los detalles de cada caso, con la misma función (`textoDeUnAviso`, js/utils.js).
 *   ER-4  El padre escribe igual el aviso que recibe: `codigo: mensaje` y sus detalles.
 *
 * ROJO ANTES QUE VERDE: con 21 de los envíos en la forma `{ error, contexto }` cae ER-1, y con los hijos leyendo `error`
 * cae ER-2 en los tres.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { abrirHijoEnMarco, enviarAlHijo, injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const RAIZ = path.join(__dirname, '..', '..');

test.describe('ER — el aviso de error tiene una sola forma', () => {
  test('ER-1. Cada envío de SISTEMA.ERROR lleva codigo y mensaje, y ninguno error', () => {
    const salida = fs.mkdtempSync(path.join(os.tmpdir(), 'vv-er-'));
    execFileSync(process.execPath, [path.join(RAIZ, 'tools', 'auditoria', 'extract-payload.cjs')], {
      cwd: RAIZ, env: { ...process.env, AUDITORIA_SALIDA: salida }, stdio: 'ignore',
    });
    const envios = JSON.parse(fs.readFileSync(path.join(salida, 'payload.json'), 'utf8')).emisores['SISTEMA.ERROR'] || [];
    const donde = (e) => `${e.rel}:${e.line} [${(e.keys || []).join(', ')}]`;
    const opacos = envios.filter((e) => e.opaque || e.spread);
    const legibles = envios.filter((e) => !e.opaque && !e.spread);
    expect(legibles.length, 'control: el extractor ve los envíos del proyecto').toBeGreaterThan(20);
    expect(opacos.map((e) => e.rel), 'el único que no se puede leer es el reenvío del bus').toEqual(['js/mensajeria.js']);
    const mal = legibles.filter((e) => !e.keys.includes('codigo') || !e.keys.includes('mensaje') || e.keys.includes('error'));
    expect(mal.map(donde), 'envíos sin { codigo, mensaje } o con error').toEqual([]);
  });

  for (const [fichero, id] of [['coordenadas-hijo2.html', 'hijo2'], ['retos-hijo4.html', 'hijo4'], ['boton-casa-hijo5.html', 'hijo5']]) {
    test(`ER-2. ${id} escribe el aviso recibido como «codigo: mensaje»`, async ({ page }) => {
      const errores = [];
      page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
      await abrirHijoEnMarco(page, fichero);
      await enviarAlHijo(page, { tipo: 'SISTEMA.ERROR', origen: 'padre', destino: id, datos: { codigo: 'PRUEBA_ER', mensaje: 'aviso de prueba' } });
      await expect.poll(() => errores.some((t) => t.includes('PRUEBA_ER: aviso de prueba')), { timeout: 10_000, message: `lo que escribe ${id}: ${errores.join(' | ').slice(0, 300)}` })
        .toBe(true);
    });

    test(`ER-3. ${id} escribe también los detalles del aviso`, async ({ page }) => {
      const errores = [];
      page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
      await abrirHijoEnMarco(page, fichero);
      await enviarAlHijo(page, { tipo: 'SISTEMA.ERROR', origen: 'padre', destino: id, datos: { codigo: 'PRUEBA_ER', mensaje: 'aviso de prueba', retoId: 'R-PRUEBA' } });
      await expect.poll(() => errores.some((t) => t.includes('PRUEBA_ER: aviso de prueba') && t.includes('"retoId":"R-PRUEBA"')), { timeout: 10_000, message: `lo que escribe ${id}: ${errores.join(' | ').slice(0, 300)}` })
        .toBe(true);
    });
  }

  test('ER-4. El padre escribe el aviso recibido con su código, su texto y sus detalles', async ({ page }) => {
    const avisos = [];
    page.on('console', (m) => avisos.push(m.text()));
    await page.addInitScript({ path: path.join(__dirname, 'helpers/maplibre-stub.js') });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
    await page.evaluate(() => globalThis.mensajeria.despacharLocal({ tipo: 'SISTEMA.ERROR', datos: { codigo: 'PRUEBA_ER', mensaje: 'aviso de prueba', url: 'https://ejemplo.org' } }));
    await expect.poll(() => avisos.some((t) => t.includes('PRUEBA_ER: aviso de prueba') && t.includes('"url":"https://ejemplo.org"')), { timeout: 10_000, message: 'lo que escribe el padre' })
      .toBe(true);
  });
});
