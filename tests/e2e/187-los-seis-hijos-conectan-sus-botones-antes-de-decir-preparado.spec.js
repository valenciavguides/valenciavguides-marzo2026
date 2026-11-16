/**
 * 187 — Los seis hijos conectan sus botones antes de decir «preparado»
 *
 * POR QUE EXISTE
 *
 * Los seis hijos arrancan igual (guía §26.13, «El arranque de los seis hijos»): inicializan su bus, conectan sus botones,
 * registran sus handlers y solo entonces mandan SISTEMA.HIJO_PREPARADO; la interfaz la enseña después la confirmación del
 * padre. Así «preparado» quiere decir «mis botones funcionan», tarde lo que tarde cualquier otra cosa: la confirmación del
 * padre, la red o un arranque del bus que un día tenga que esperar al servidor.
 *
 * Aquí, en el mismo instante en que cada hijo manda su HIJO_PREPARADO, se pulsa uno de sus botones desde el código, sin
 * esperar a nada más, y tiene que salir el mensaje de ese botón. Un caso por hijo. Los botones de retos de hijo3 y de hijo4
 * vienen apagados de fábrica y se encienden para pulsarlos: lo que se mide es que su handler ya esté puesto. Cada hijo va
 * solo en el marco vacío (helpers/marco-vacio.html), que apunta lo que le manda.
 *
 *   HP-1  hijo1, «Más opciones» → UI.CLOSE_MENUS
 *   HP-2  hijo2, el mapa completo → NAVEGACION.MOSTRAR_MAPA_COMPLETO
 *   HP-3  hijo3, el botón de retos → RETO.SOLICITAR_RETO
 *   HP-4  hijo4, el botón de retos → RETO.SOLICITAR_RETO
 *   HP-5  hijo5, el botón GPS → SISTEMA.CAMBIO_MODO
 *   HP-6  hijo6, la ✗ → CHAT.CERRAR
 *
 * ROJO ANTES QUE VERDE: con el arranque anterior caen HP-1 (hijo1 conectaba sus botones al llegar la confirmación), HP-2
 * (hijo2, en su DOMContentLoaded, que corría después del «preparado») y HP-5 (hijo5 conectaba el botón GPS después de
 * mandarlo); HP-3, HP-4 y HP-6 pasan antes y después.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const { abrirHijoEnMarco } = require('./helpers/boot');

const CASOS = [
  { hijo: 'hijo1', fichero: 'extrainfo-hijo1.html', boton: '#mas-opciones', encender: false, mensaje: 'UI.CLOSE_MENUS' },
  { hijo: 'hijo2', fichero: 'coordenadas-hijo2.html', boton: '#btn-mapa-completo', encender: false, mensaje: 'NAVEGACION.MOSTRAR_MAPA_COMPLETO' },
  { hijo: 'hijo3', fichero: 'audio-hijo3.html', boton: '#retosBtn', encender: true, mensaje: 'RETO.SOLICITAR_RETO' },
  { hijo: 'hijo4', fichero: 'retos-hijo4.html', boton: '#botonRetos', encender: true, mensaje: 'RETO.SOLICITAR_RETO' },
  { hijo: 'hijo5', fichero: 'boton-casa-hijo5.html', boton: '#gps-casa-btn', encender: false, mensaje: 'SISTEMA.CAMBIO_MODO' },
  { hijo: 'hijo6', fichero: 'chat-hijo6.html', boton: '#btn-cerrar', encender: false, mensaje: 'CHAT.CERRAR' },
];

test.describe('HP — Los seis hijos conectan sus botones antes de decir «preparado»', () => {
  CASOS.forEach((caso, i) => {
    test(`HP-${i + 1}. ${caso.hijo}: pulsado en el instante de su «preparado», ${caso.boton} manda ${caso.mensaje}`, async ({ page }) => {
      // Dentro del hijo, antes que su propio código: lo que manda a su padre pasa por aquí; en cuanto sale su
      // HIJO_PREPARADO, y en la misma llamada, se pulsa el botón. El hijo se reconoce al enviar y no al instalarse: en
      // firefox este script corre en el iframe cuando todavía está en blanco (`location.href` vale ''), y esa misma
      // ventana se reutiliza al cargar la página (como en los specs 47 y 115).
      await page.addInitScript(({ fichero, boton, encender }) => {
        if (window === window.top || window.__gancho187) return;
        window.__gancho187 = true;
        const padre = window.parent;
        const enviar = padre.postMessage.bind(padre);
        padre.postMessage = function (mensaje, ...resto) {
          enviar(mensaje, ...resto);
          if (!location.pathname.endsWith(`/${fichero}`)) return;
          if (mensaje?.tipo !== 'SISTEMA.HIJO_PREPARADO' || window.__pulsado) return;
          window.__pulsado = true;
          const b = document.querySelector(boton);
          window.__botonEncontrado = !!b;
          if (!b) return;
          if (encender) b.disabled = false;
          b.click();
        };
      }, caso);
      const marco = await abrirHijoEnMarco(page, caso.fichero);
      expect(await marco.evaluate(() => window.__botonEncontrado === true), `${caso.boton} existe al decir «preparado»`).toBe(true);
      await expect.poll(
        () => page.evaluate((tipo) => (globalThis.__recibidos || []).some((m) => m.tipo === tipo), caso.mensaje),
        { timeout: 5_000, message: `${caso.hijo}: el botón tiene su handler cuando dice «preparado», y su pulsación manda ${caso.mensaje}` },
      ).toBe(true);
    });
  });
});
