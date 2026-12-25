/**
 * js/boton-de-reintentar.js — el botón de reintentar de la app, con su cuenta atrás dentro.
 *
 * Una sola pieza para todo lo que vuelve a pedir lo que no ha llegado: los dos avisos con imagen del padre (sin GPS, y lo
 * que no llega: sin red o el servidor; avisoConImagen, en codigo-padre.html), las cinco pantallas de distancia del GPS que
 * lo llevan (_montarPantallaDistancia; el cartel de los 5 km no lo lleva) y la página «sin internet» (sin-conexion.html).
 * Debajo de la imagen, para no taparla, va una franja oscura con el botón dentro, transparente y con un borde fino; encima
 * de la franja, el número de su cuenta atrás. Lo que se ve en el botón dice qué se vuelve a pedir (🌐🔄 la conexión, 🛰️🔄
 * el GPS, 🛰️⏳ el GPS que tarda, 🛰️→🌐→⚙️ su permiso), sin texto, que valdría para un solo idioma.
 *
 * Al pulsarlo se apaga durante SEGUNDOS y se ve más claro, con el número contando encima, y pulsarlo otra vez no hace nada:
 * un reintento no se pide dos veces a la vez, y nadie que lo monte tiene que acordarse (decisión del usuario: «un solo botón
 * que lleve la cuenta atrás dentro»; su aspecto, el de las pantallas de distancia: «con borde, en una franja»). Se enciende
 * otra vez al acabar la cuenta, o antes si quien lo monta lo para porque su ventana se quita. Al cerrarse la página de
 * verdad, para sus relojes; al guardarla el navegador en su caché de atrás, no: el navegador los suspende y los reanuda.
 *
 * Un script clásico, no un módulo: lo usan el aviso con imagen, que corre aunque los módulos del padre no lleguen, y la
 * página «sin internet», que tiene que funcionar con lo que guarda el service worker y nada más. Su hoja es
 * css/boton-de-reintentar.css; los dos ficheros están en la precarga (APP_SHELL de sw.js). Spec 318.
 *
 *   montar({ id, dibujo, etiqueta, alPulsar })  la franja, con el botón (`id`) y su número (`${id}-cuenta`) dentro
 *   poner(id, { dibujo, etiqueta, alPulsar })   lo que se ve en el botón y lo que hace, sin tocar su cuenta
 *   parar(id)                                   la cuenta, parada, y el botón, encendido y sin número
 */
globalThis.botonDeReintentar = (function () {
    'use strict';

    /** Lo que el botón queda apagado tras pulsarlo, en segundos: lo que dura un reintento (el del aviso del GPS pide su posición con este plazo). */
    const SEGUNDOS = 15;
    /** Cada botón montado: su número, lo que hace al pulsarlo y el reloj de su cuenta atrás (sin reloj, encendido). */
    const botones = new Map();

    function montar({ id, dibujo, etiqueta, alPulsar = null }) {
        const franja = document.createElement('div');
        franja.className = 'reintentar-franja';
        const cuenta = document.createElement('div');
        cuenta.id = `${id}-cuenta`;
        cuenta.className = 'reintentar-cuenta';
        const boton = document.createElement('button');
        boton.id = id;
        boton.type = 'button';
        boton.className = 'reintentar-boton';
        botones.set(boton, { cuenta, alPulsar: null, reloj: undefined });
        boton.addEventListener('click', () => pulsar(boton));
        franja.append(cuenta, boton);
        ponerEn(boton, { dibujo, etiqueta, alPulsar });
        return franja;
    }

    function ponerEn(boton, { dibujo, etiqueta, alPulsar = null }) {
        boton.textContent = dibujo;
        boton.setAttribute('aria-label', etiqueta);
        boton.title = etiqueta;
        botones.get(boton).alPulsar = alPulsar;
    }

    function poner(id, cambios) {
        const boton = document.getElementById(id);
        if (botones.has(boton)) ponerEn(boton, cambios);
        else (globalThis.logger || console).warn(`[REINTENTAR] ${id}: no hay ningún botón de reintentar montado con ese nombre; no se cambia nada`);
    }

    function pulsar(boton) {
        const estado = botones.get(boton);
        if (estado.reloj !== undefined) return;
        let quedan = SEGUNDOS;
        boton.disabled = true;
        estado.cuenta.textContent = String(quedan);
        estado.reloj = setInterval(() => {
            quedan--;
            if (quedan > 0) estado.cuenta.textContent = String(quedan);
            else pararEn(boton);
        }, 1000);
        try {
            estado.alPulsar?.();
        } catch (error) {
            (globalThis.logger || console).warn(`[REINTENTAR] ${boton.id}: lo que hace el botón ha fallado:`, error?.message);
        }
    }

    function pararEn(boton) {
        const estado = botones.get(boton);
        if (!estado) return;
        if (estado.reloj !== undefined) {
            clearInterval(estado.reloj);
            estado.reloj = undefined;
        }
        estado.cuenta.textContent = '';
        boton.disabled = false;
    }

    /** Parar un botón que no está montado no hace nada: las ventanas lo piden al quitarse, salgan o no con él. */
    function parar(id) {
        pararEn(document.getElementById(id));
    }

    globalThis.addEventListener('pagehide', (evento) => {
        if (evento.persisted) return;
        for (const boton of botones.keys()) pararEn(boton);
    });

    return Object.freeze({ SEGUNDOS, montar, poner, parar });
})();
