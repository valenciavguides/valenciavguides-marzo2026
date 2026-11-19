/**
 * 72 — La concesión del rescate: qué se da, cuándo se cobra y cuándo no se da
 *
 * POR QUE EXISTE
 *
 * Tercera pieza del rescate a petición (`docs/GUIA-COMPLETA.md` §25.19). El usuario dice que sí
 * dos veces y el punto queda atrás. Lo que se prueba aquí no es que funcione el camino feliz
 * —eso se ve mirando— sino las tres cosas que cuestan dinero al usuario si fallan:
 *
 *  1. SE COBRA AL CONCEDERLO. El punto rescatado queda completado y guardado en ese mismo
 *     paso (`vv_paradas_completadas`), así que pagar y recibirlo van juntos: un móvil sin
 *     batería entre la pantalla y «avanzar» no le quita nada al usuario, y una recarga
 *     tampoco deja el rescate sin cobrar. Queda el registro del rescate (`estado.rescateEnCurso`),
 *     que se guarda con el progreso y se gasta al avanzar (`docs/estudio-caminos.md`, K-91 y K-86).
 *
 *  2. SE VUELVE A COMPROBAR TODO (huecos 4 y 20). Entre el botón y el Sí final hay dos
 *     pantallas que el usuario lee sin prisa. En ese rato pudo llegar andando, pudo cambiar
 *     el elemento o pudo acabarse el tiempo de la aventura. Conceder sobre un punto distinto
 *     del prometido, o cuando la aventura ya ha terminado, es cobrar por nada.
 *
 *  3. DECIR QUE NO ES GRATIS. Cerrar por cualquier vía equivale a no: el gasto ocurre
 *     únicamente al pulsar Sí en la segunda pantalla.
 *
 * ROJO ANTES QUE VERDE: con el cobro al avanzar (el código anterior) caen CR-1 y CR-2; sin las
 * comprobaciones de `_concederRescate`, CR-4 y CR-5 conceden y fallan.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

/** Deja el padre en AVENTURA sobre un tramo, sin rescates gastados. */
async function prepararAventura(page) {
  return page.evaluate(async () => {
    globalThis.aventuraSeleccionada = 'Aventura1';
    globalThis.idiomaSeleccionado = 'es';
    if (typeof globalThis.__cargarDatosAventuraDiferidos === 'function') {
      await globalThis.__cargarDatosAventuraDiferidos();
    }
    const elementos = globalThis.DATOS_PADRE?.Aventura1?.es?.elementosIDpadre;
    const tramo = elementos?.find((e) => e.tipo === 'tramo');
    if (!tramo) return { listo: false };

    if (!globalThis.estadoPadre.modo) globalThis.estadoPadre.modo = {};
    globalThis.estadoPadre.modo.actual = 'aventura';
    globalThis.estadoPadre.elementoActual = tramo;
    globalThis.estadoPadre.indiceProgreso = elementos.indexOf(tramo);
    globalThis.estadoPadre.pendingCompleciones = {};
    globalThis.estadoPadre.paradasCompletadas = new Map();
    globalThis.estadoPadre.tramoSkipsUsados = 0;
    globalThis.estadoPadre.rescateEnCurso = null;
    return {
      listo: true,
      nombre: tramo.nombre,
      clave: tramo.padreid,
      idLimpio: String(tramo.tramo_id || tramo.parada_id || tramo.padreid).replace(/^padre-/, '').trim(),
    };
  });
}

/** Abre el asistente y despliega su FAQ, dejando el botón de rescate a la vista. */
async function abrirAsistenteConBoton(page) {
  // Los hijos se cargan juntos, el asistente entre ellos (como en P15); su botón solo lo enseña.
  await cargarHijosDelPadre(page);
  await page.evaluate(() => { document.getElementById('btn-chat-soporte').click(); });
  await page.waitForFunction(
    () => [...(globalThis.mensajeria?.getIframesRegistrados?.() || new Map()).keys()].includes('hijo6-chat'),
    null, { timeout: 20_000 },
  );
  await page.waitForFunction(
    () => !!document.getElementById('hijo6-chat')?.contentDocument?.querySelector('.tema-btn'),
    null, { timeout: 20_000 },
  );
  await page.evaluate(async () => {
    const doc = document.getElementById('hijo6-chat').contentDocument;
    // Se abre comprobando `aria-expanded`, nunca pulsando a ciegas: son interruptores.
    for (const b of doc.querySelectorAll('.tema-btn')) if (b.getAttribute('aria-expanded') !== 'true') b.click();
    await new Promise((r) => setTimeout(r, 150));
    for (const b of doc.querySelectorAll('.pregunta-btn')) if (b.getAttribute('aria-expanded') !== 'true') b.click();
    await new Promise((r) => setTimeout(r, 150));
  });
  await page.waitForFunction(
    () => !!document.getElementById('hijo6-chat')?.contentDocument?.querySelector('.boton-rescate'),
    null, { timeout: 10_000 },
  );
}

/** La primera pantalla pone la opción segura arriba; la segunda, abajo. Así se distinguen. */
const esSegundaPantalla = () =>
  document.querySelector('#decision-rescate button[data-clave]')?.dataset.clave === 'si';

/**
 * Recorre el camino del usuario: pulsa el botón del asistente y contesta a las dos
 * pantallas. `entreConfirmaciones` corre justo antes del Sí definitivo, que es donde se
 * simula lo que puede cambiar mientras el usuario lee.
 */
async function recorrerFlujo(page, { primera = 'si', segunda = 'si', entreConfirmaciones = null } = {}) {
  await page.evaluate(() => {
    document.getElementById('hijo6-chat').contentDocument.querySelector('.boton-rescate').click();
  });
  await page.waitForSelector('#decision-rescate button[data-clave]', { timeout: 10_000 });

  await page.evaluate((c) => document.querySelector(`#decision-rescate button[data-clave="${c}"]`).click(), primera);
  if (primera !== 'si') return;

  await page.waitForFunction(esSegundaPantalla, null, { timeout: 10_000 });
  if (entreConfirmaciones) await page.evaluate(entreConfirmaciones);

  await page.evaluate((c) => document.querySelector(`#decision-rescate button[data-clave="${c}"]`).click(), segunda);
  await page.waitForTimeout(800);
}

/** Lo que hay que mirar después: qué se completó, qué se cobró y qué registro del rescate quedó. */
const leerEstado = (page, idLimpio) => page.evaluate((id) => ({
  completado: !!globalThis.estadoPadre.paradasCompletadas?.has(id),
  usadas: globalThis.estadoPadre.tramoSkipsUsados,
  registro: globalThis.estadoPadre.rescateEnCurso?.elementoId ?? null,
  pantalla: document.getElementById('decision-rescate')?.innerText ?? null,
}), idLimpio);

test.describe('CR — La concesión del rescate', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
    await page.waitForFunction(() => typeof globalThis._estadoRescate === 'function', null, { timeout: 15_000 });
  });

  test('CR-1. Dos síes dejan el punto atrás, y el rescate se cobra en ese momento', async ({ page }) => {
    const prep = await prepararAventura(page);
    expect(!prep.listo, `Precondición no disponible: ${JSON.stringify(prep)}`).toBe(false);
    await abrirAsistenteConBoton(page);

    await recorrerFlujo(page);
    const r = await leerEstado(page, prep.idLimpio);

    expect(r.completado, 'el punto tiene que quedar dado por visitado').toBe(true);
    expect(r.usadas, 'y se cobra en el acto: el punto ya queda completado y guardado').toBe(1);
    expect(r.registro, 'con el registro del rescate sobre ese punto').toBe(prep.idLimpio);
    expect(r.pantalla, 'la pantalla le dice lo que ha gastado, contando este').toMatch(/1 de 12/);
    expect(r.pantalla, 'y jamás una llave sin rellenar').not.toMatch(/\{[a-z]+\}/i);
  });

  test('CR-2. Al avanzar no se cobra otra vez, y el registro del rescate se gasta', async ({ page }) => {
    // El cobro ya se hizo al concederlo: avanzar solo gasta el registro.
    const prep = await prepararAventura(page);
    expect(!prep.listo, `Precondición no disponible: ${JSON.stringify(prep)}`).toBe(false);
    await abrirAsistenteConBoton(page);

    await recorrerFlujo(page);
    expect((await leerEstado(page, prep.idLimpio)).usadas, 'antes de avanzar, ya cobrado').toBe(1);

    await page.evaluate(async () => { await globalThis.progresarSiguienteElemento(); });
    const r = await leerEstado(page, prep.idLimpio);

    expect(r.usadas, 'al avanzar no se vuelve a cobrar').toBe(1);
    expect(r.registro, 'y el registro del rescate se gasta').toBeNull();
  });

  test('CR-3. Volver al recorrido en la primera pantalla no gasta ni completa nada', async ({ page }) => {
    const prep = await prepararAventura(page);
    expect(!prep.listo, `Precondición no disponible: ${JSON.stringify(prep)}`).toBe(false);
    await abrirAsistenteConBoton(page);

    await recorrerFlujo(page, { primera: 'no' });
    await page.waitForTimeout(500);
    const r = await leerEstado(page, prep.idLimpio);

    expect(r.completado, 'no se completa nada').toBe(false);
    expect(r.usadas, 'no se cobra nada').toBe(0);
    expect(r.registro, 'y no queda ningún registro de rescate').toBeNull();
    expect(r.pantalla, 'y la pantalla se cierra').toBeNull();
  });

  test('CR-4. Si el punto cambia mientras decide, no se concede sobre otro distinto', async ({ page }) => {
    // Hueco 4: el padre resuelve el elemento de su estado, y ese estado puede cambiar entre
    // el cartel y el Sí. Conceder sobre el nuevo sería rescatar un punto que el usuario no
    // ha pedido — y cobrárselo.
    const prep = await prepararAventura(page);
    expect(!prep.listo, `Precondición no disponible: ${JSON.stringify(prep)}`).toBe(false);
    await abrirAsistenteConBoton(page);

    await recorrerFlujo(page, {
      entreConfirmaciones: () => {
        const els = globalThis.DATOS_PADRE.Aventura1.es.elementosIDpadre;
        const otro = els.filter((e) => e.tipo === 'tramo')[1];
        globalThis.estadoPadre.elementoActual = otro;
      },
    });
    const r = await leerEstado(page, prep.idLimpio);

    expect(r.completado, 'el punto prometido no se completa').toBe(false);
    expect(r.usadas, 'y no se cobra nada').toBe(0);
    expect(r.registro, 'ni queda registro de rescate sobre ningún punto').toBeNull();
  });

  test('CR-5. Si la aventura termina mientras decide, no hay rescate posible', async ({ page }) => {
    // Hueco 20: hijo1 lleva su propia cuenta atrás en vivo y al llegar a cero el padre monta
    // su modal a pantalla completa. Si la aventura ha terminado, no hay nada que rescatar.
    const prep = await prepararAventura(page);
    expect(!prep.listo, `Precondición no disponible: ${JSON.stringify(prep)}`).toBe(false);
    await abrirAsistenteConBoton(page);

    await recorrerFlujo(page, {
      entreConfirmaciones: () => {
        const modal = document.createElement('div');
        modal.id = 'modal-tiempo-agotado';
        document.body.appendChild(modal);
      },
    });
    const r = await leerEstado(page, prep.idLimpio);

    expect(r.completado, 'con el tiempo agotado no se completa nada').toBe(false);
    expect(r.usadas, 'y no se cobra nada').toBe(0);
    expect(r.registro, 'ni queda registro de rescate').toBeNull();
  });

  test('CR-6. Si la aventura se completa mientras decide, tampoco hay rescate', async ({ page }) => {
    // El otro final de la aventura: el modal de fin (`#modal-finalizacion-aventura`) a pantalla completa.
    const prep = await prepararAventura(page);
    expect(!prep.listo, `Precondición no disponible: ${JSON.stringify(prep)}`).toBe(false);
    await abrirAsistenteConBoton(page);

    await recorrerFlujo(page, {
      entreConfirmaciones: () => {
        const modal = document.createElement('div');
        modal.id = 'modal-finalizacion-aventura';
        document.body.appendChild(modal);
      },
    });
    const r = await leerEstado(page, prep.idLimpio);

    expect(r.completado, 'con la aventura completada no se completa nada más').toBe(false);
    expect(r.usadas, 'y no se cobra nada').toBe(0);
    expect(r.registro, 'ni queda registro de rescate').toBeNull();
  });
});
