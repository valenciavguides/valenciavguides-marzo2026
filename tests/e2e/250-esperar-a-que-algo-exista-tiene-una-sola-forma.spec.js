/**
 * 250 — Esperar a que algo exista tiene una sola forma: retryUntilAvailable
 *
 * POR QUE EXISTE
 *
 * Una espera a que algo exista o llegue —lo que publica otro script del padre (el bus, el estado, el registro de
 * controladores, el logger, el reparto de los datos), el mapa, el control de audio de un cartel, las respuestas de los
 * hijos a un cambio de modo— se escribe con `retryUntilAvailable(comprobar, { maxIntentos, intervalo, mensaje })`
 * (js/utils.js; guía §11, «Patrón retryUntilAvailable()»): comprueba al llamarla y cada `intervalo`, resuelve `true` en
 * cuanto se cumple y `false` agotados los intentos, y cada sitio decide qué hace entonces (lanzar, seguir con un error,
 * abortar con un aviso). Con un bucle escrito a mano en cada sitio, cada uno contaría y se rendiría a su manera, y uno
 * sin plazo no se rendiría nunca.
 *
 *   EP-1  En el código de la aplicación (las páginas, js/*.js sin los datos y sw.js, leídos con un parser), ningún bucle
 *         espera una pausa fuera de js/utils.js, ningún setInterval resuelve una promesa, y cada script que llama a
 *         retryUntilAvailable la importa: nadie la lee de globalThis. Control: el lector ve más de veinte bucles y más de
 *         veinte setInterval, ningún bloque se queda sin parsear, y en js/utils.js ve el único bucle con pausa, el de los
 *         reintentos de una petición (pedirConReintentos).
 *   EP-2  El contrato de retryUntilAvailable, con el reloj simulado: comprueba al llamarla y cada `intervalo`; resuelve
 *         `true` en la comprobación que se cumple, sin hacer ninguna más; y `false` tras `maxIntentos` comprobaciones, con
 *         un aviso que lleva su `mensaje`.
 *   EP-3  Un sitio conserva su plazo: el cartel de transición espera hasta 2 s a que el control de audio se pueda pulsar.
 *         Si se puede al segundo, el cartel sale entonces y pide play; si no se puede en 2 s, sale sin pedirlo, y que se
 *         pueda después no lo cambia.
 *
 * ROJO ANTES QUE VERDE: con los bucles escritos a mano cae EP-1 (las esperas con pausa fuera de js/utils.js, la espera
 * sin plazo de initializeMap y el retryUntilAvailable que Script 2 lee de globalThis). EP-2 y EP-3 pasan con los dos:
 * vigilan el contrato del que dependen las esperas y que un sitio conserve su plazo.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const L = require('../../tools/lib/analisis-js');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const BUCLES = new Set(['WhileStatement', 'DoWhileStatement', 'ForStatement', 'ForOfStatement', 'ForInStatement']);

/** ¿Es `nodo` una pausa: `sleep(…)`, o una promesa que se resuelve con un `setTimeout`? */
function esPausa(nodo) {
  if (nodo?.type === 'CallExpression') {
    const c = nodo.callee;
    return (c.type === 'Identifier' && c.name === 'sleep') || (c.type === 'MemberExpression' && !c.computed && c.property.name === 'sleep');
  }
  if (nodo?.type === 'NewExpression' && nodo.callee.type === 'Identifier' && nodo.callee.name === 'Promise') {
    let conTemporizador = false;
    L.recorrer(nodo, (m) => { if (m.type === 'CallExpression' && m.callee.type === 'Identifier' && m.callee.name === 'setTimeout') conTemporizador = true; });
    return conTemporizador;
  }
  return false;
}

/** Los bucles y los setInterval de la aplicación, y cuáles de ellos esperan; también quién usa retryUntilAvailable y cómo le llega. */
function censo() {
  const r = { bucles: [], conPausa: [], intervalos: [], intervalosQueResuelven: [], sinImportar: [], porGlobal: [], sinParsear: [] };
  for (const f of [...L.paginas(), ...L.modulos({ conDatos: false }), 'sw.js']) {
    for (const b of L.bloques(f)) {
      const p = L.parsear(b.code);
      if (!p) { r.sinParsear.push(`${f}:${b.lineaBase + 1}`); continue; }
      let llama = null;
      let importa = false;
      L.recorrer(p.ast, (n) => {
        const donde = () => `${f}:${b.lineaBase + n.loc.start.line}`;
        if (BUCLES.has(n.type)) {
          r.bucles.push(donde());
          let pausa = false;
          L.recorrer(n.body, (m) => { if (m.type === 'AwaitExpression' && esPausa(m.argument)) pausa = true; });
          if (pausa) r.conPausa.push(donde());
        }
        if (n.type === 'CallExpression' && n.callee.type === 'Identifier' && n.callee.name === 'setInterval') {
          r.intervalos.push(donde());
          let resuelve = false;
          L.recorrer(n.arguments[0], (m) => { if (m.type === 'CallExpression' && m.callee.type === 'Identifier' && /^resolv(e|er)$/.test(m.callee.name)) resuelve = true; });
          if (resuelve) r.intervalosQueResuelven.push(donde());
        }
        if (n.type === 'CallExpression' && n.callee.type === 'Identifier' && n.callee.name === 'retryUntilAvailable') llama ??= donde();
        if (n.type === 'ImportSpecifier' && n.imported.name === 'retryUntilAvailable') importa = true;
        if (n.type === 'Property' && n.key?.name === 'retryUntilAvailable' && n.value?.type === 'Identifier') importa = true;
        if (n.type === 'MemberExpression' && !n.computed && n.property.name === 'retryUntilAvailable') r.porGlobal.push(donde());
      });
      if (llama && !importa && f !== 'js/utils.js') r.sinImportar.push(llama);
    }
  }
  return r;
}

async function arrancarPadre(page) {
  await page.addInitScript({ path: MAPLIBRE_STUB });
  await injectInitSpy(page);
  await stubCDNResources(page);
  await gotoAndWaitForFase1(page);
}

test.describe('EP — Esperar a que algo exista tiene una sola forma: retryUntilAvailable', () => {
  test('EP-1. Ninguna espera escrita a mano: ni bucles con pausa fuera de js/utils.js, ni setInterval que resuelvan, y la función por su import', () => {
    const r = censo();
    expect(r.sinParsear, 'ningún bloque sin parsear').toEqual([]);
    expect(r.bucles.length, 'control: los bucles de la aplicación').toBeGreaterThan(20);
    expect(r.intervalos.length, 'control: los setInterval de la aplicación').toBeGreaterThan(20);
    expect(r.conPausa.filter((d) => d.startsWith('js/utils.js:')).length,
      'control: en js/utils.js, el único bucle con pausa, el de los reintentos de una petición (pedirConReintentos)').toBe(1);
    expect(r.conPausa.filter((d) => !d.startsWith('js/utils.js:')), 'ninguna espera con un bucle escrito a mano').toEqual([]);
    expect(r.intervalosQueResuelven, 'ninguna espera con un setInterval').toEqual([]);
    expect(r.sinImportar, 'cada script que la llama importa retryUntilAvailable').toEqual([]);
    expect(r.porGlobal, 'nadie la lee de globalThis').toEqual([]);
  });

  test('EP-2. El contrato de retryUntilAvailable: comprueba al llamarla y cada intervalo; true al cumplirse, false agotados los intentos, con su aviso', async ({ page }) => {
    test.setTimeout(90_000);
    const avisos = [];
    page.on('console', (m) => { if (m.type() === 'warning') avisos.push(m.text()); });
    await arrancarPadre(page);
    await page.clock.install();
    await page.evaluate(async () => {
      const { retryUntilAvailable } = await import('/js/utils.js');
      const inicio = Date.now();
      const ep2 = { siLlega: [], llega: null, noLlega: 0, noLlegaFin: null };
      globalThis.__ep2 = ep2;
      void retryUntilAvailable(() => { ep2.siLlega.push(Date.now() - inicio); return ep2.siLlega.length === 3; }, { maxIntentos: 10, intervalo: 50 })
        .then((valor) => { ep2.llega = { valor, ms: Date.now() - inicio }; });
      void retryUntilAvailable(() => { ep2.noLlega++; return false; }, { maxIntentos: 4, intervalo: 50, mensaje: 'EP-2 sin llegar' })
        .then((valor) => { ep2.noLlegaFin = { valor, ms: Date.now() - inicio }; });
    });
    await page.clock.runFor(1_000);
    const ep2 = await page.evaluate(() => globalThis.__ep2);
    expect(ep2.siLlega, 'comprueba al llamarla y cada 50 ms, y ninguna más tras cumplirse').toEqual([0, 50, 100]);
    expect(ep2.llega, 'resuelve true en la comprobación que se cumple').toEqual({ valor: true, ms: 100 });
    expect(ep2.noLlega, 'cuatro comprobaciones, ni una más').toBe(4);
    expect(ep2.noLlegaFin, 'resuelve false tras la cuarta').toEqual({ valor: false, ms: 150 });
    await expect.poll(() => avisos.some((t) => t.includes('EP-2 sin llegar - no disponible después de 4 intentos')), { timeout: 5_000 }).toBe(true);
  });

  test('EP-3. El cartel de transición espera hasta 2 s al control de audio: a tiempo pide play; tarde, no', async ({ page }) => {
    test.setTimeout(90_000);
    await arrancarPadre(page);
    // El reloj simulado, ya con el padre entero (con el stub, el mapa no cruza la gracia de arranque; spec 35).
    await page.clock.install();
    const lanzar = () => page.evaluate(() => {
      globalThis.idiomaSeleccionado = 'es';
      document.getElementById('cartel-transicion')?.remove();
      document.getElementById('audio-main-toggle-btn').disabled = true;
      document.getElementById('audio-control-overlay')?.classList.remove('mostrar-saltar-audio');
      void globalThis.mostrarCartelTransicion('parada', 'Uno', 'parada', 'Dos');
    });
    const sePuedePulsar = () => page.evaluate(() => { document.getElementById('audio-main-toggle-btn').disabled = false; });
    const cartel = () => page.evaluate(() => {
      const c = document.getElementById('cartel-transicion');
      return c ? { pidePlay: !!c.querySelector('img[src*="boton-audio-central"]') } : null;
    });

    await lanzar();
    await page.clock.runFor(1_000);
    expect(await cartel(), 'mientras espera al control de audio, el cartel no sale').toBeNull();
    await sePuedePulsar();
    await page.clock.runFor(200);
    await expect.poll(cartel, { timeout: 5_000, message: 'a tiempo: sale y pide play' }).toEqual({ pidePlay: true });

    await lanzar();
    await page.clock.runFor(1_500);
    expect(await cartel(), 'a 1,5 s sigue esperando').toBeNull();
    await page.clock.runFor(700);
    await expect.poll(cartel, { timeout: 5_000, message: 'agotados los 2 s: sale sin pedir play' }).toEqual({ pidePlay: false });
    await sePuedePulsar();
    await page.clock.runFor(500);
    expect(await cartel(), 'que se pueda después no cambia el cartel').toEqual({ pidePlay: false });
  });
});
