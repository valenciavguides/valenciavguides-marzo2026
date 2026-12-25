/**
 * halos-de-la-u.js — el halo de los botones de la U, entero (decisión del usuario). El brillo de un botón que se puede pulsar
 * (glow-activo y glow-suave, css/la-u.css; docs/GUIA-COMPLETA.md §4.9) es un halo que sale del botón hasta 31 u y un fondo que va
 * del verde al cian, y un iframe corta todo lo que su documento pinta fuera de su caja: el halo de las dos columnas y el del
 * botón de retos se cortaban en el borde de su marco. Por eso el brillo de esos botones se pinta en dos mitades:
 *  - el hijo pinta el fondo, en el botón; el halo no (`box-shadow: none !important` en su hoja: el brillo y el giro lo animan);
 *  - el padre pinta el halo, encima del marco, en una capa que no recoge ningún toque: un disco del diámetro de los botones de
 *    la U en el sitio del botón, con el mismo brillo y sin el fondo (`background: none !important`), que lo pinta el botón.
 *    Un halo hacia fuera no se pinta dentro de su propio círculo: encima del marco, no tapa el botón, y se pinta encima de las
 *    barras y de los otros botones del hijo, como cuando lo pintaba él, y como el del audio, que es del padre.
 * Las dos mitades salen de los mismos keyframes y van a compás (alCompas): las dos empiezan su vuelta con el reloj del
 * sistema, el mismo en los dos documentos, así que el halo crece mientras el fondo va al cian, como en una sola animación.
 *
 * Quién lo usa:
 *   extrainfo-hijo1.html, coordenadas-hijo2.html y audio-hijo3.html   el lado del hijo: instalarHalosDelHijo y girarConHalo
 *   codigo-padre.html                                                 el lado del padre: pintarHalos y girarHalo
 *
 * El hijo le dice al padre qué botones brillan y dónde, con `UI.BRILLO { botones: [{ x, y, brillo }] }`: el centro de cada
 * uno, en u (la regla de tres, js/escala.js), desde el borde izquierdo y desde el de abajo de su marco, y el nombre de su
 * brillo. Lo dice al instalarse y otra vez solo si cambia, y lo mira cada vez que puede cambiar: al cambiar una clase, un
 * estilo, el `disabled` o el `hidden` de algo de su documento, al empezar o quitarse una animación, al acabar o quitarse una
 * transición (un botón que cambia de tamaño con una, como el de retos y los de hijo2, llega a su sitio al acabarla), al
 * cambiar de tamaño su
 * marco o la pantalla (de eso avisa la regla de tres, escala.alCambiar, y no el `resize` de la ventana: js/escala.js dice
 * por qué) y al volver de la caché del navegador. Al irse su documento dice que no queda ninguno: un hijo recargado no deja
 * halos sin su botón. Un giro (girarBoton, js/utils.js) lo da con girarConHalo, que le dice al padre `UI.GIRO { x, y }`: el
 * halo de ese botón gira con él.
 *
 * Cada vez que mira, arranca el brillo que su hoja le da a un botón y el navegador no ha puesto en marcha (arrancarLosQueFaltan):
 * WebKit, al enseñarse el hijo, a veces no lo crea, y el botón se queda sin brillo y sin halo.
 *
 * El padre pinta los halos de cada marco en su capa (`#halos-<id del marco>`, codigo-padre.html): con la caja de su marco,
 * encima de él, sin recoger toques, y con su marco en la lupa de los botones (js/lupa.js). Un disco por botón, que reconoce
 * por su sitio, con un margen (discoEn): el centro que mide el hijo mientras su botón gira baila unas décimas de u en WebKit.
 */
import logger from './logger.js';
import * as bus from './mensajeria.js';
import { TIPOS_MENSAJE } from './constants.js';
import { girarBoton } from './utils.js';

/** Los dos brillos de los botones de la U, por el nombre de sus keyframes (css/la-u.css). */
const BRILLOS = new Set(['glow-activo', 'glow-suave']);
const _aCompas = new WeakSet();

/** Las animaciones del brillo de un elemento (las de CSS: el giro, de girarBoton, no cuenta). */
const brillosDe = (elemento) => elemento.getAnimations().filter((animacion) => BRILLOS.has(animacion.animationName));

/**
 * Los botones a los que su hoja les da uno de los dos brillos: el selector de cada regla de las hojas del documento con uno de
 * ellos en su animation-name, también dentro de un @media, un @supports o un @import. Se leen otra vez solo si cambia el
 * número de hojas.
 */
let _hojasLeidas = -1;
let _losQueBrillan = '';
function losQueBrillan() {
    const hojas = document.styleSheets;
    if (hojas.length === _hojasLeidas) return _losQueBrillan;
    const selectores = [];
    const leer = (reglas) => {
        for (const regla of reglas) {
            if (regla.selectorText !== undefined) {
                const nombres = regla.style.getPropertyValue('animation-name').split(',');
                if (nombres.some((nombre) => BRILLOS.has(nombre.trim()))) selectores.push(regla.selectorText);
            } else if (regla.styleSheet) leer(regla.styleSheet.cssRules);
            else if (regla.cssRules) leer(regla.cssRules);
        }
    };
    for (const hoja of hojas) {
        try {
            leer(hoja.cssRules);
        } catch (e) {
            logger.warn('[HALOS] Una hoja de estilos no se deja leer: el brillo de sus botones no se vigila.', e?.message);
        }
    }
    _hojasLeidas = hojas.length;
    _losQueBrillan = selectores.join(', ');
    return _losQueBrillan;
}

/** Cuándo se ha empujado cada botón por última vez (`Date.now()`), y los empujones que lleva seguidos sin que se vea su brillo
 * en marcha. */
const _empujados = new WeakMap();
const _seguidos = new WeakMap();
/** Lo que espera un botón empujado antes de otro empujón: cada uno cambia su estilo, y eso se vuelve a mirar; si con uno no
 * arranca, no se le empuja en bucle. */
const OTRO_EMPUJON_MS = 1000;
/** Los empujones seguidos a un botón cuyo brillo no arranca; después se deja, y su registro lo dice una vez. */
const EMPUJONES = 3;

/**
 * Arranca el brillo que su hoja le da a un botón y el navegador no ha puesto en marcha. WebKit, al enseñarse el body de un hijo
 * (ocultarInterfazHastaConfirmar, js/utils.js), a veces no crea la animación de un botón que brilla desde el principio: su
 * animation-name calculado la lleva, el botón no la tiene (getAnimations()) y el navegador no la crea después; sin ella, el
 * botón no brilla y no tiene halo (medido en iphone12: el de «más opciones» de hijo1, 34 cargas de 92,
 * también con su marco a la vista). Se le quita su animation-name y se le devuelve: con ese cambio, la crea (medido: las
 * ocho veces que le faltaba).
 * Al que le falta antes de que le toque otro empujón se le da cuando le toca, y al que se empuja se le vuelve a mirar
 * entonces: devuelve en cuántos ms (0, si a ninguno), y quien mira vuelve a mirar en ese momento, porque puede que nada más
 * lo haga mirar (medido en iphone12: el brillo quitado otra vez dentro de ese segundo se quedaba sin arrancar, diez veces de
 * diez; y quitado antes de que el navegador lo arranque, no da ningún evento, ni animationcancel ni animationstart, en los
 * cuatro navegadores de las pruebas). Tras EMPUJONES seguidos sin que arranque, se deja.
 * @returns {number}
 */
function arrancarLosQueFaltan() {
    const selector = losQueBrillan();
    if (!selector) return 0;
    let otraVez = 0;
    for (const boton of document.querySelectorAll(selector)) {
        // Sin caja (display: none, él o algo por encima), no se anima: no le falta nada.
        if (boton.getClientRects().length === 0) continue;
        const suyos = getComputedStyle(boton).animationName.split(',').map((nombre) => nombre.trim()).filter((nombre) => BRILLOS.has(nombre));
        const enMarcha = new Set(brillosDe(boton).map((animacion) => animacion.animationName));
        if (suyos.every((nombre) => enMarcha.has(nombre))) {
            _seguidos.delete(boton);
            continue;
        }
        const seguidos = _seguidos.get(boton) ?? 0;
        if (seguidos > EMPUJONES) continue; // dejado: su registro ya lo ha dicho
        const falta = OTRO_EMPUJON_MS - (Date.now() - (_empujados.get(boton) ?? -Infinity));
        if (falta > 0) {
            otraVez = otraVez === 0 ? falta : Math.min(otraVez, falta);
            continue;
        }
        const nombre = boton.id ? `#${boton.id}` : boton.className;
        _seguidos.set(boton, seguidos + 1);
        if (seguidos === EMPUJONES) {
            logger.error(`[HALOS] El brillo de ${nombre} no arranca con ${EMPUJONES} empujones seguidos: se deja, sin brillo ni halo.`);
            continue;
        }
        _empujados.set(boton, Date.now());
        const conEstilo = boton.hasAttribute('style');
        const previo = boton.style.getPropertyValue('animation-name');
        const prioridad = boton.style.getPropertyPriority('animation-name');
        boton.style.setProperty('animation-name', 'none', 'important');
        void getComputedStyle(boton).animationName; // el navegador ve el `none`…
        if (previo) boton.style.setProperty('animation-name', previo, prioridad);
        else boton.style.removeProperty('animation-name'); // …y, al volver el brillo, lo crea
        if (!conEstilo && boton.getAttribute('style') === '') boton.removeAttribute('style');
        logger.warn(`[HALOS] El brillo de ${nombre} no estaba en marcha (el navegador no lo había creado): se pone en marcha.`);
        // Un segundo después se le mira otra vez: quitado antes de que el navegador lo arranque, no da ningún evento.
        otraVez = otraVez === 0 ? OTRO_EMPUJON_MS : Math.min(otraVez, OTRO_EMPUJON_MS);
    }
    return otraVez;
}

/**
 * Pone una animación del brillo a compás del reloj del sistema: su vuelta, empezada donde la lleva `Date.now()`, el mismo en
 * todos los documentos de la app. Una vez por animación: el navegador la mantiene mientras su regla se aplique.
 * @param {Animation} animacion
 */
function alCompas(animacion) {
    if (_aCompas.has(animacion)) return;
    const ahora = animacion.timeline?.currentTime;
    const vuelta = animacion.effect?.getComputedTiming().duration;
    if (typeof ahora !== 'number' || !(vuelta > 0)) return;
    animacion.startTime = ahora - (Date.now() % vuelta);
    _aCompas.add(animacion);
}

/** Un número de u con dos decimales: lo que viaja en el mensaje, y lo que el hijo compara para no decir dos veces lo mismo. */
const conDosDecimales = (n) => Math.round(n * 100) / 100;

/**
 * El centro de un botón, en u, desde el borde izquierdo y desde el de abajo de su marco. El de su caja en pantalla: el giro y
 * el `scale` de una pulsación no lo mueven, salvo unas décimas de u en WebKit mientras el botón gira (medido en iphone12:
 * hasta 0,255 u), que el padre no tiene en cuenta (discoEn).
 * @param {Element} boton
 * @returns {{x: number, y: number}}
 */
function centroDe(boton) {
    const u = globalThis.escala.factor();
    const caja = boton.getBoundingClientRect();
    return { x: conDosDecimales((caja.left + caja.width / 2) / u), y: conDosDecimales((globalThis.innerHeight - caja.top - caja.height / 2) / u) };
}

/**
 * El lado del hijo: le dice al padre qué botones brillan y dónde (`UI.BRILLO`), al instalarse y cada vez que cambia, y que
 * no queda ninguno al irse su documento; y pone a compás del reloj el brillo de cada uno. Se llama una vez, con el bus del
 * frame ya inicializado.
 */
export function instalarHalosDelHijo() {
    let dicho = null; // lo último que se le ha dicho al padre, en texto
    let porMirar = false;
    let otraVez = 0; // el temporizador de la próxima mirada que pide arrancarLosQueFaltan, si hay una
    const decir = (botones) => {
        const texto = JSON.stringify(botones);
        if (texto === dicho) return;
        dicho = texto;
        void bus.enviarMensaje({ tipo: TIPOS_MENSAJE.UI.BRILLO, destino: 'padre', datos: { botones } });
    };
    const mirar = () => {
        porMirar = false;
        const falta = arrancarLosQueFaltan();
        // Al botón al que le toca otro empujón más tarde, y al que se acaba de empujar, se le mira entonces: puede que nada
        // más lo haga mirar.
        if (falta > 0 && otraVez === 0) {
            otraVez = setTimeout(() => {
                otraVez = 0;
                volverAMirar();
            }, falta);
        }
        const brillos = document.getAnimations().filter((animacion) => BRILLOS.has(animacion.animationName) && animacion.effect?.target);
        brillos.forEach(alCompas);
        decir(brillos.map((animacion) => ({ ...centroDe(animacion.effect.target), brillo: animacion.animationName })));
    };
    // Lo que llega junto (varios cambios de una vez) se mira una sola vez, al acabar lo que se está haciendo.
    const volverAMirar = () => {
        if (porMirar) return;
        porMirar = true;
        globalThis.queueMicrotask(mirar);
    };
    new MutationObserver(volverAMirar).observe(document.documentElement, {
        subtree: true, attributes: true, attributeFilter: ['class', 'style', 'disabled', 'hidden'],
    });
    document.addEventListener('animationstart', volverAMirar);
    document.addEventListener('animationcancel', volverAMirar);
    // Un botón que cambia de tamaño con una transición (el de retos y los de hijo2, `transition: all 0.3s`, con la regla de
    // tres nueva) llega a su sitio al acabarla: se mira entonces, y no solo al empezar.
    document.addEventListener('transitionend', volverAMirar);
    document.addEventListener('transitioncancel', volverAMirar);
    // El tamaño de su marco o el de la pantalla: lo avisa la regla de tres, con la página colocada (js/escala.js).
    globalThis.escala.alCambiar(volverAMirar);
    globalThis.addEventListener('pageshow', () => {
        dicho = null;
        volverAMirar();
    });
    globalThis.addEventListener('pagehide', () => decir([]));
    volverAMirar();
}

/**
 * El giro de un botón de un hijo, con su halo: el giro de siempre (girarBoton, js/utils.js), y el padre da el mismo a su halo
 * (`UI.GIRO`). Lo usan los botones de los hijos que giran, también los que no brillan (el mapa completo y el idioma de hijo2):
 * el halo del giro también sale del marco.
 * @param {HTMLElement} boton
 */
export function girarConHalo(boton) {
    girarBoton(boton);
    const { x, y } = centroDe(boton);
    void bus.enviarMensaje({ tipo: TIPOS_MENSAJE.UI.GIRO, destino: 'padre', datos: { x, y } });
}

/**
 * Hasta dónde un disco es del botón cuyo centro dice su marco: a menos de CERCA u. El que mide el hijo mientras su botón gira
 * baila unas décimas de u en WebKit (centroDe), y lo que mira entonces también le llega al padre (medido en iphone12, con una
 * sonda que repite el giro de HE-5 del spec 315: tres veces de cuarenta, con el centro 0,2 u más allá); con el disco buscado
 * en el centro exacto, el padre ponía otro en su lugar, sin el giro, y el giro siguiente, en el centro de siempre, no daba con
 * él. Dos botones de la U están a un diámetro el uno del otro.
 */
const CERCA = 2;

/** El disco de `capa` del botón con el centro en (x, y): el más cercano, a menos de CERCA u; o null. */
function discoEn(capa, x, y) {
    let suyo = null;
    let menos = CERCA;
    for (const disco of capa.children) {
        const lejos = Math.hypot(Number(disco.style.getPropertyValue('--x')) - x, Number(disco.style.getPropertyValue('--y')) - y);
        if (lejos < menos) {
            suyo = disco;
            menos = lejos;
        }
    }
    return suyo;
}

/**
 * Un disco sin brillo se va al acabar su giro, o ya, si no gira; si otro giro lo vuelve a empezar, al acabar ese; y si para
 * entonces brilla, se queda.
 * @param {HTMLElement} disco
 */
function irseAlAcabarSuGiro(disco) {
    const halo = disco.getAnimations().find((animacion) => animacion.id === 'halo-del-giro');
    if (!halo) {
        disco.remove();
        return;
    }
    halo.finished.then(() => {
        if (!disco.className) disco.remove();
    }, () => { /* otro giro lo ha empezado otra vez: lo quita el suyo */ });
}

/**
 * El lado del padre: pinta en `capa` los halos de los botones que brillan en su marco (`UI.BRILLO`), un disco por botón, en
 * su sitio, con su brillo y a compás del reloj. Lo que dice el marco sustituye a lo de antes: el disco de un botón que sigue
 * ahí (discoEn) se queda, con su giro si gira, y va a su centro y a su brillo, también el de paso de un giro (girarHalo) de
 * un botón que empieza a brillar; el que falta se crea; y el de un botón que deja de brillar se va, al acabar su giro si
 * gira (irseAlAcabarSuGiro). Los de paso no son de lo que dice el marco: se van al acabar su giro.
 * @param {HTMLElement} capa - la capa de halos del marco
 * @param {Array<{x: number, y: number, brillo: string}>} botones
 */
export function pintarHalos(capa, botones) {
    const dejanDeBrillar = new Set([...capa.children].filter((disco) => disco.className));
    for (const { x, y, brillo } of Array.isArray(botones) ? botones : []) {
        if (!BRILLOS.has(brillo) || !Number.isFinite(x) || !Number.isFinite(y)) continue;
        let disco = discoEn(capa, x, y);
        if (!disco) {
            disco = document.createElement('div');
            capa.append(disco);
        }
        disco.className = brillo;
        disco.style.setProperty('--x', String(x));
        disco.style.setProperty('--y', String(y));
        dejanDeBrillar.delete(disco);
        brillosDe(disco).forEach(alCompas);
    }
    for (const disco of dejanDeBrillar) {
        disco.removeAttribute('class');
        irseAlAcabarSuGiro(disco);
    }
}

/**
 * El lado del padre: el giro del halo del botón que está en (x, y) de `capa` (`UI.GIRO`), con el giro de su botón
 * (girarBoton, js/utils.js): el de su disco (discoEn); si no tiene, el de uno de paso, sin brillo, que se va al acabar el giro.
 * @param {HTMLElement} capa - la capa de halos del marco
 * @param {number} x
 * @param {number} y
 */
export function girarHalo(capa, x, y) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    let disco = discoEn(capa, x, y);
    if (!disco) {
        disco = document.createElement('div');
        disco.style.setProperty('--x', String(x));
        disco.style.setProperty('--y', String(y));
        capa.append(disco);
    }
    girarBoton(disco);
    if (!disco.className) irseAlAcabarSuGiro(disco);
}
