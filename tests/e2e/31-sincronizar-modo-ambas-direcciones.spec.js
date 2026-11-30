/**
 * MD — el cambio de modo se aplica igual en las dos direcciones, y cada hijo guarda el modo en su estado
 *
 * `sincronizarEstadoModo` (hijo4) y `sincronizarSeekPorModo` (hijo3) tienen que funcionar
 * tanto en CASA→AVENTURA como en AVENTURA→CASA, no solo en la dirección que se probó a mano.
 * Cada uno guarda el modo como texto en su estado (`estado.modo`), no en el DOM, y lo usa donde importa: hijo4, para
 * decidir si `RETO.LIMPIAR_ESTADO` hace reaparecer su botón de retos (solo en CASA, con el guard `retoSigueActivo`);
 * hijo3, para decidir si se puede arrastrar la barra de progreso (en CASA, siempre).
 *
 *   MD-1  hijo4: tras CAMBIO_MODO→casa, RETO.LIMPIAR_ESTADO con el reto activo hace reaparecer el wrapper
 *   MD-2  hijo4: tras CAMBIO_MODO→aventura (desde CASA), ya no lo hace reaparecer
 *   MD-3  hijo4: RETO.LIMPIAR_ESTADO con retoSigueActivo:false NO reaparece el wrapper
 *   MD-4  hijo4: RETO.LIMPIAR_ESTADO con retoSigueActivo:true SÍ lo reaparece
 *   MD-5  hijo4: sin el campo (compatibilidad) también lo reaparece
 *   MD-6  hijo3: CAMBIO_MODO→casa deja la barra de progreso arrastrable
 *   MD-7  hijo3: CAMBIO_MODO→aventura la deja no-arrastrable si el padre no la habilitó
 *   MD-8  El modo no se guarda en el DOM: tras un CAMBIO_MODO, el body de hijo3 y el de hijo4 no llevan clase de modo
 *
 * ROJO ANTES QUE VERDE: con el modo de hijo3 y de hijo4 en una clase del body (`modo-casa`/`modo-aventura`), cae MD-8.
 *
 * LOS DOS HIJOS VIVEN EN UN MARCO, COMO EN LA APP
 *
 * `helpers/marco-vacio.html` les hace de padre. Cargarlos como página de primer nivel dejó de
 * valer al migrarlos al bus: un frame sin padre no envía ni recibe por el camino real, y el
 * montaje anterior lo suplía inyectando un `globalThis.mensajeria` de mentira — o sea que
 * comprobaba su propio muñeco.
 *
 * Ese muñeco además tapaba una carrera real, medida en su día: el `enviarMensaje` propio de
 * cada hijo bifurcaba por `parent !== window` y, suelto, caía en un reintento de 10×500 ms
 * sobre un objeto que no existía. Eran 5.000 ms exactos, justo el plazo que esperaba el
 * `expect.poll`: empate resuelto por el planificador, y de ahí que MD-2/MD-3 pasaran sueltos
 * y cayeran en tandas completas. Dentro del marco esa rama no existe.
 *
 * LA ESPERA AL HANDLER SE LE PREGUNTA AL BUS, Y LA ESPERA AL CAMBIO, AL HIJO
 *
 * `mensajeria.tieneControlador(tipo)`, que es API pública. Antes se miraba
 * `messagingAdapter._listenerRegistry`, la estructura privada del envoltorio de cada hijo: al
 * desaparecer el envoltorio, el test se caía sin que la aplicación tuviera nada roto.
 * Y el cambio de modo está hecho cuando el hijo contesta su `CAMBIO_MODO_EFECTUADO`, que recibe el marco que le hace de padre.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const { abrirHijoEnMarco, enviarAlHijo, recibidosPorElMarco } = require('./helpers/boot');

/** Abre el hijo en el marco y espera a que su handler de cambio de modo exista. */
async function abrirConHandlerDeModo(page, fichero) {
  const hijo = await abrirHijoEnMarco(page, fichero);
  await expect
    .poll(() => hijo.evaluate(() => globalThis.mensajeria.tieneControlador('SISTEMA.CAMBIO_MODO')), { timeout: 10_000 })
    .toBe(true);
  return hijo;
}

// La respuesta de un hijo a un cambio de modo lleva el mensajeId de ese cambio: es lo que mira el padre (js/app.js).
const efectuados = (page, origen, mensajeId) => recibidosPorElMarco(page)
  .then((r) => r.filter((m) => m.tipo === 'SISTEMA.CAMBIO_MODO_EFECTUADO' && m.origen === origen && m.datos?.mensajeId === mensajeId).length);

/** Manda el cambio de modo y espera a que el hijo diga que lo ha aplicado (su EFECTUADO, con el mensajeId de ese cambio). */
async function cambiarModo(page, destino, modo) {
  const mensajeId = `md-${modo}-${Date.now()}`;
  await enviarAlHijo(page, { tipo: 'SISTEMA.CAMBIO_MODO', origen: 'padre', destino, datos: { modo, timestamp: Date.now(), mensajeId } });
  await expect.poll(() => efectuados(page, destino, mensajeId), { timeout: 5000, message: `${destino} aplica ${modo}` }).toBe(1);
}

const clasesDeModo = (hijo) => hijo.evaluate(() => [...document.body.classList].filter((c) => c.startsWith('modo-')));

test.describe('MD — sincronizarEstadoModo (hijo4) en ambas direcciones', () => {
  const abrirHijo4 = (page) => abrirConHandlerDeModo(page, 'retos-hijo4.html');

  const enviarLimpiarEstado = (page, datos) => enviarAlHijo(page, {
    tipo: 'RETO.LIMPIAR_ESTADO',
    origen: 'padre',
    destino: 'hijo4',
    datos,
  });

  const displayDelWrapper = (hijo) => hijo.evaluate(() => document.getElementById('botonRetos-wrapper').style.display);

  test('MD-1. Tras CAMBIO_MODO→casa, RETO.LIMPIAR_ESTADO con el reto activo hace reaparecer botonRetos-wrapper', async ({ page }) => {
    const hijo = await abrirHijo4(page);
    await cambiarModo(page, 'hijo4', 'casa');
    await enviarLimpiarEstado(page, { retoSigueActivo: true });
    await expect.poll(() => displayDelWrapper(hijo), { timeout: 5000, message: 'en CASA, el wrapper vuelve' }).toBe('');
  });

  test('MD-2. Tras CAMBIO_MODO→aventura (desde CASA), RETO.LIMPIAR_ESTADO ya no lo hace reaparecer', async ({ page }) => {
    const hijo = await abrirHijo4(page);
    await cambiarModo(page, 'hijo4', 'casa');
    await cambiarModo(page, 'hijo4', 'aventura');
    expect(await displayDelWrapper(hijo), 'control: el wrapper arranca oculto').toBe('none');
    await enviarLimpiarEstado(page, { retoSigueActivo: true });
    // VENTANA-OBSERVACION: MD-2 demuestra que el wrapper NO reaparece; no hay condición que esperar
    await page.waitForTimeout(300);
    expect(await displayDelWrapper(hijo), 'en AVENTURA, el wrapper sigue oculto').toBe('none');
  });

  test('MD-3. RETO.LIMPIAR_ESTADO con retoSigueActivo:false NO reaparece botonRetos-wrapper en CASA', async ({ page }) => {
    const hijo = await abrirHijo4(page);
    await cambiarModo(page, 'hijo4', 'casa');

    // Punto de partida conocido: oculto (el HTML estático ya arranca así).
    expect(await displayDelWrapper(hijo)).toBe('none');

    await enviarLimpiarEstado(page, { retoSigueActivo: false });
    // VENTANA-OBSERVACION: MD-3 demuestra que el wrapper NO reaparece; no hay condición que esperar
    await page.waitForTimeout(300);
    expect(await displayDelWrapper(hijo), 'retoSigueActivo:false debe dejar el wrapper oculto').toBe('none');
  });

  test('MD-4. RETO.LIMPIAR_ESTADO con retoSigueActivo:true SÍ reaparece botonRetos-wrapper en CASA', async ({ page }) => {
    const hijo = await abrirHijo4(page);
    await cambiarModo(page, 'hijo4', 'casa');

    await enviarLimpiarEstado(page, { retoSigueActivo: true });
    await expect.poll(() => displayDelWrapper(hijo), {
      timeout: 5000,
      message: 'retoSigueActivo:true debe volver a mostrar el wrapper',
    }).toBe('');
  });

  test('MD-5. RETO.LIMPIAR_ESTADO sin campo retoSigueActivo (compatibilidad) también reaparece el wrapper en CASA', async ({ page }) => {
    const hijo = await abrirHijo4(page);
    await cambiarModo(page, 'hijo4', 'casa');

    await enviarLimpiarEstado(page, {});
    await expect.poll(() => displayDelWrapper(hijo), {
      timeout: 5000,
      message: 'Sin el campo retoSigueActivo, el valor por defecto (!== false) debe mostrar el wrapper — no romper el caso normal',
    }).toBe('');
  });
});

test.describe('MD — sincronizarSeekPorModo (hijo3) en ambas direcciones', () => {
  const abrirHijo3 = (page) => abrirConHandlerDeModo(page, 'audio-hijo3.html');
  const barraDeshabilitada = (hijo) =>
    hijo.evaluate(() => document.getElementById('progressContainer').classList.contains('deshabilitado'));

  test('MD-6. CAMBIO_MODO→casa deja la barra de progreso arrastrable', async ({ page }) => {
    const hijo = await abrirHijo3(page);
    await cambiarModo(page, 'hijo3', 'casa');
    expect(
      await barraDeshabilitada(hijo),
      'En CASA la barra debe quedar arrastrable aunque el padre no la haya habilitado explícitamente',
    ).toBe(false);
  });

  test('MD-7. CAMBIO_MODO→aventura deja la barra deshabilitada si el padre no la habilitó', async ({ page }) => {
    const hijo = await abrirHijo3(page);
    await cambiarModo(page, 'hijo3', 'casa');
    await cambiarModo(page, 'hijo3', 'aventura');
    expect(
      await barraDeshabilitada(hijo),
      'En AVENTURA sin CONTROL.HABILITAR{control:progressBar} del padre, la barra debe seguir no-arrastrable',
    ).toBe(true);
  });
});

test.describe('MD — el modo se guarda en el estado del hijo, no en el DOM', () => {
  for (const [fichero, id] of [['audio-hijo3.html', 'hijo3'], ['retos-hijo4.html', 'hijo4']]) {
    test(`MD-8. ${id}: tras un CAMBIO_MODO, su body no lleva clase de modo`, async ({ page }) => {
      const hijo = await abrirConHandlerDeModo(page, fichero);
      await cambiarModo(page, id, 'casa');
      expect(await clasesDeModo(hijo)).toEqual([]);
    });
  }
});
