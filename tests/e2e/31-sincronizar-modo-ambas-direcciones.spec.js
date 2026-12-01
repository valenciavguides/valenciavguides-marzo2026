/**
 * MD — el cambio de modo se aplica igual en las dos direcciones, y el modo no se guarda en el DOM
 *
 * `sincronizarSeekPorModo` (hijo3) tiene que funcionar tanto en CASA→AVENTURA como en AVENTURA→CASA, no solo en la
 * dirección que se probó a mano. hijo3 guarda el modo como texto en su estado (`estado.modo`), no en el DOM, y lo usa
 * para decidir si se puede arrastrar la barra de progreso (en CASA, siempre). hijo4 no guarda el modo: al cambiar, solo
 * vacía la ventana del reto si no hay ninguno abierto.
 *
 *   MD-1  hijo3: CAMBIO_MODO→casa deja la barra de progreso arrastrable
 *   MD-2  hijo3: CAMBIO_MODO→aventura la deja no-arrastrable si el padre no la habilitó
 *   MD-3  El modo no se guarda en el DOM: tras un CAMBIO_MODO, el body de hijo3 y el de hijo4 no llevan clase de modo
 *
 * ROJO ANTES QUE VERDE: con el modo de hijo3 y de hijo4 en una clase del body (`modo-casa`/`modo-aventura`), cae MD-3.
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
 * `expect.poll`: empate resuelto por el planificador, y de ahí que dos casos pasaran sueltos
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

test.describe('MD — sincronizarSeekPorModo (hijo3) en ambas direcciones', () => {
  const abrirHijo3 = (page) => abrirConHandlerDeModo(page, 'audio-hijo3.html');
  const barraDeshabilitada = (hijo) =>
    hijo.evaluate(() => document.getElementById('progressContainer').classList.contains('deshabilitado'));

  test('MD-1. CAMBIO_MODO→casa deja la barra de progreso arrastrable', async ({ page }) => {
    const hijo = await abrirHijo3(page);
    await cambiarModo(page, 'hijo3', 'casa');
    expect(
      await barraDeshabilitada(hijo),
      'En CASA la barra debe quedar arrastrable aunque el padre no la haya habilitado explícitamente',
    ).toBe(false);
  });

  test('MD-2. CAMBIO_MODO→aventura deja la barra deshabilitada si el padre no la habilitó', async ({ page }) => {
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
    test(`MD-3. ${id}: tras un CAMBIO_MODO, su body no lleva clase de modo`, async ({ page }) => {
      const hijo = await abrirConHandlerDeModo(page, fichero);
      await cambiarModo(page, id, 'casa');
      expect(await clasesDeModo(hijo)).toEqual([]);
    });
  }
});
