/**
 * 248 — Un texto que no cabe en su línea nunca se corta: corre en marquesina
 *
 * POR QUE EXISTE
 *
 * Un texto de una línea que no cabe en su sitio no se corta con «…», que esconde lo que no se ve: corre en bucle, en
 * marquesina, y lo hace una sola función para toda la PWA, `ponerEnMarquesina` (js/utils.js), con su CSS
 * (css/marquesina.css). Si el texto no cabe, le añade detrás una copia, oculta a los lectores de pantalla, y lo pone a
 * correr a una velocidad de lectura fija (un texto más largo tarda más en dar la vuelta); mide solo el último contenido que
 * llegó a la caja, y vuelve a medir cuando la caja cambia de tamaño. La usan el banner de hijo3, los botones de hijo5, el
 * listado de paradas del padre, la línea de datos de cada aventura en P7 y las frases de las dos pantallas de carga, que con
 * una frase que corre esperan a que dé su vuelta entera.
 *
 *   MQ-1  Una sola forma: ningún «…» (`text-overflow`) en la PWA; la única medida de si un texto cabe y la única vuelta en
 *         bucle son las de la marquesina; los cinco ficheros que enseñan esos textos la usan, los cuatro marcos cargan su
 *         CSS y el service worker lo guarda. Control: los ficheros de la PWA son más de veinte.
 *   MQ-2  La función: un texto largo corre con su copia (oculta a los lectores, con el mismo texto) y devuelve lo que dura
 *         una vuelta, la que lleva puesta; uno el doble de largo tarda el doble (la velocidad de lectura es fija); uno
 *         corto queda quieto, sin copia, y devuelve 0; de dos seguidos manda el último; y al cambiar la caja de tamaño
 *         vuelve a medir (estrecha, corre; ancha otra vez, quieta), con un texto que cabe en la pantalla de un teléfono: la
 *         caja de la marquesina no pasa del ancho de su contenedor, y las dos medidas salen del ancho del texto.
 *   MQ-3  El listado de paradas de la Aventura1 en un móvil (390 × 844): cada fila se lee entera —su texto, sin «…»— o
 *         corre. Control: alguna fila corre.
 *   MQ-4  P7: la línea de datos de una aventura que no cabe en su botón corre, con su texto entero; la de una que cabe,
 *         quieta.
 *   MQ-5  Las frases de carga: una que no cabe corre y se queda hasta dar su vuelta entera (sigue pasados los 5 s y ha
 *         cambiado pasada la vuelta); una que cabe cambia a los 5 s. Con el reloj simulado.
 *
 * El texto de una caja en marquesina es el de su `.marquesina-texto` sin su `.marquesina-copia` (`__textoOriginal`).
 *
 * ROJO ANTES QUE VERDE: con los «…» y una marquesina propia en hijo3 y en hijo5 caen los cinco.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const RAIZ = path.join(__dirname, '..', '..');
const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
const LARGO = 'Un texto bastante más largo de lo que cabe en doscientos píxeles, para que tenga que correr';
const CORTO = 'Corto';
const MEDIO = 'Cabe en la ancha, no en la estrecha';

async function arrancarPadre(page) {
  await page.addInitScript({ path: MAPLIBRE_STUB });
  await injectInitSpy(page);
  await stubCDNResources(page);
  await gotoAndWaitForFase1(page);
}

/**
 * Los ayudantes del spec, puestos en el marco como funciones (el padre no deja evaluar texto: su CSP no lleva
 * 'unsafe-eval'): el texto que enseña una caja en marquesina —el de su `.marquesina-texto` sin la copia, o el de la caja si
 * no la lleva—, esperar dos fotogramas —lo que la marquesina decide en el siguiente, y el observador de tamaño, ya han
 * pasado— y una caja de prueba de un ancho, arriba a la izquierda.
 */
const instalarAyudas = (marco) => marco.evaluate(() => {
  globalThis.__textoOriginal = (caja) => {
    const texto = caja.querySelector(':scope > .marquesina-texto');
    if (!texto) return caja.textContent;
    const sinCopia = texto.cloneNode(true);
    sinCopia.querySelector(':scope > .marquesina-copia')?.remove();
    return sinCopia.textContent;
  };
  globalThis.__dosFotogramas = () => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
  globalThis.__cajaDePrueba = (ancho, { arriba = 0, clase = '' } = {}) => {
    const caja = document.createElement('div');
    if (clase) caja.className = clase;
    caja.style.cssText = `position:fixed;left:0;top:${arriba}px;width:${ancho}px;font:16px sans-serif;z-index:2147483647;`;
    document.body.appendChild(caja);
    return caja;
  };
});

test.describe('MQ — Un texto que no cabe en su línea nunca se corta: corre en marquesina', () => {
  test('MQ-1. Una sola forma: ningún «…», una sola medida y una sola vuelta, y la usan todos', () => {
    const app = execFileSync('git', ['ls-files', ':(glob)*.html', ':(glob)*.js', ':(glob)js/*.js', ':(glob)css/*.css'], { cwd: RAIZ, encoding: 'utf8' })
      .split('\n').filter(Boolean);
    expect(app.length, 'control: los ficheros de la PWA').toBeGreaterThan(20);
    const leer = (f) => fs.readFileSync(path.join(RAIZ, f), 'utf8');
    const con = (re) => app.filter((f) => re.test(leer(f)));
    expect(con(/text-overflow/), 'ningún «…»').toEqual([]);
    expect(con(/scrollWidth/), 'la única medida de si un texto cabe').toEqual(['js/utils.js']);
    // Las animaciones que dan la vuelta de una marquesina (las que mueven el texto la mitad de su ancho): cada @keyframes con
    // su cuerpo entero, emparejando sus llaves.
    const vueltas = (texto) => {
      const nombres = [];
      const re = /@keyframes\s+([\w-]+)\s*\{/g;
      let m;
      while ((m = re.exec(texto))) {
        let i = re.lastIndex;
        for (let nivel = 1; i < texto.length && nivel > 0; i++) nivel += texto[i] === '{' ? 1 : texto[i] === '}' ? -1 : 0;
        if (/translateX\(\s*-50%\s*\)/.test(texto.slice(re.lastIndex, i))) nombres.push(`${m[1]}`);
      }
      return nombres;
    };
    expect(app.flatMap((f) => vueltas(leer(f)).map((n) => `${f}: ${n}`)), 'ninguna vuelta de marquesina propia en una hoja').toEqual([]);
    const conVuelta = app.filter((f) => /\.animate\(\[\{ transform: 'translateX\(0\)' \}, \{ transform: 'translateX\(-50%\)' \}\]/.test(leer(f)));
    expect(conVuelta, 'la única vuelta en bucle, la de ponerEnMarquesina').toEqual(['js/utils.js']);
    for (const f of ['audio-hijo3.html', 'boton-casa-hijo5.html', 'codigo-padre.html', 'En-busca-del-tesoro.html', 'js/utils.js']) {
      expect(leer(f).includes('ponerEnMarquesina('), `${f} usa ponerEnMarquesina`).toBe(true);
    }
    for (const f of ['audio-hijo3.html', 'boton-casa-hijo5.html', 'codigo-padre.html', 'En-busca-del-tesoro.html']) {
      expect(/<link rel="stylesheet" href="css\/marquesina\.css"/.test(leer(f)), `${f} carga css/marquesina.css`).toBe(true);
    }
    expect(leer('sw.js').includes("'/css/marquesina.css'"), 'el service worker lo guarda').toBe(true);
  });

  test.describe('en el padre', () => {
    test.beforeEach(async ({ page }) => {
      test.setTimeout(90_000);
      await arrancarPadre(page);
      await instalarAyudas(page);
    });

    test('MQ-2. La función: corre si no cabe, quieta si cabe, manda el último, y vuelve a medir al cambiar de tamaño', async ({ page }) => {
      const r = await page.evaluate(async ({ largo, corto, medio }) => {
        const { ponerEnMarquesina } = await import('/js/utils.js');
        const estado = (caja) => {
          const copia = caja.querySelector('.marquesina-copia');
          return { corre: caja.classList.contains('corre'), texto: globalThis.__textoOriginal(caja), copia: copia ? { texto: copia.textContent, oculta: copia.getAttribute('aria-hidden') } : null };
        };
        const a = globalThis.__cajaDePrueba(200);
        const vueltaLargo = await ponerEnMarquesina(a, largo);
        const textoA = a.querySelector('.marquesina-texto');
        const largoSolo = { vuelta: vueltaLargo, puesta: textoA.getAnimations()[0]?.effect.getTiming().duration ?? null, conEstilo: textoA.hasAttribute('style'), ...estado(a) };
        const e = globalThis.__cajaDePrueba(200);
        const vueltaDoble = await ponerEnMarquesina(e, `${largo} ${largo}`);
        const b = globalThis.__cajaDePrueba(200);
        const vueltaCorto = await ponerEnMarquesina(b, corto);
        const cortoSolo = { vuelta: vueltaCorto, ...estado(b) };
        const c = globalThis.__cajaDePrueba(200);
        const primero = ponerEnMarquesina(c, largo);
        const segundo = ponerEnMarquesina(c, corto);
        const [vPrimero, vSegundo] = await Promise.all([primero, segundo]);
        await globalThis.__dosFotogramas();
        const dosSeguidos = { vPrimero, vSegundo, ...estado(c) };
        // Al cambiar de tamaño: un texto que cabe en la caja ancha y no en la estrecha, y las dos, del ancho del texto.
        const muestra = document.body.appendChild(document.createElement('span'));
        muestra.style.cssText = 'position:fixed;visibility:hidden;white-space:nowrap;font:16px sans-serif;';
        muestra.textContent = medio;
        const natural = muestra.getBoundingClientRect().width;
        muestra.remove();
        const anchoGrande = Math.ceil(natural) + 40;
        const anchoPequeno = Math.floor(natural / 2);
        const d = globalThis.__cajaDePrueba(anchoGrande);
        await ponerEnMarquesina(d, medio);
        const ancha = estado(d).corre;
        d.style.width = `${anchoPequeno}px`;
        await globalThis.__dosFotogramas();
        const estrecha = estado(d).corre;
        d.style.width = `${anchoGrande}px`;
        await globalThis.__dosFotogramas();
        const anchaOtraVez = estado(d).corre;
        for (const x of [a, b, c, d, e]) x.remove();
        return { largoSolo, vueltaDoble, cortoSolo, dosSeguidos, tamano: { ancha, estrecha, anchaOtraVez }, cabeEnPantalla: anchoGrande <= innerWidth };
      }, { largo: LARGO, corto: CORTO, medio: MEDIO });
      const { vuelta, puesta, ...largo } = r.largoSolo;
      expect(largo, 'un texto largo corre con su copia, oculta, sin estilo en línea').toEqual({ conEstilo: false, corre: true, texto: LARGO, copia: { texto: LARGO, oculta: 'true' } });
      expect(vuelta, 'y dice lo que dura la vuelta').toBeGreaterThan(0);
      expect(puesta, 'la que lleva su animación').toBe(vuelta);
      expect(r.vueltaDoble / vuelta, 'uno el doble de largo tarda el doble').toBeGreaterThan(1.8);
      expect(r.vueltaDoble / vuelta, 'uno el doble de largo tarda el doble').toBeLessThan(2.2);
      expect(r.cortoSolo, 'uno corto, quieto y sin copia').toEqual({ vuelta: 0, corre: false, texto: CORTO, copia: null });
      expect(r.dosSeguidos, 'de dos seguidos manda el último').toEqual({ vPrimero: 0, vSegundo: 0, corre: false, texto: CORTO, copia: null });
      expect(r.cabeEnPantalla, 'control: la caja ancha cabe en la pantalla').toBe(true);
      expect(r.tamano, 'al cambiar la caja de tamaño vuelve a medir').toEqual({ ancha: false, estrecha: true, anchaOtraVez: false });
    });

    test('MQ-5. Las frases de carga: la que no cabe espera su vuelta entera; la que cabe cambia a los 5 s', async ({ page }) => {
      // El reloj simulado, ya con el padre entero (con el stub, el mapa no cruza la gracia de arranque; spec 35).
      await page.clock.install();
      await page.evaluate(async () => {
        const { rotarFrasesDeCarga } = await import('/js/utils.js');
        globalThis.__frasesLargas = globalThis.__cajaDePrueba(200);
        globalThis.__frasesCortas = globalThis.__cajaDePrueba(1200, { arriba: 40 });
        globalThis.__pararLargas = rotarFrasesDeCarga(globalThis.__frasesLargas, ['Primera frase larga, que no cabe en doscientos píxeles de ancho ni de lejos', 'Segunda frase larga, que tampoco cabe en doscientos píxeles de ancho']);
        globalThis.__pararCortas = rotarFrasesDeCarga(globalThis.__frasesCortas, ['Uno', 'Dos']);
      });
      const leer = () => page.evaluate(() => ({
        larga: globalThis.__textoOriginal(globalThis.__frasesLargas),
        corre: globalThis.__frasesLargas.classList.contains('corre'),
        vuelta: globalThis.__frasesLargas.querySelector('.marquesina-texto')?.getAnimations()[0]?.effect.getTiming().duration || 0,
        corta: globalThis.__textoOriginal(globalThis.__frasesCortas),
      }));
      await page.clock.runFor(1_000);
      await expect.poll(async () => (await leer()).corre, { timeout: 5_000, message: 'la frase larga corre' }).toBe(true);
      const al1 = await leer();
      expect(al1.larga && al1.corta, 'las dos tienen frase').toBeTruthy();
      expect(al1.vuelta, 'control: la vuelta de la larga dura más de 6 s, así que con 5 s se cortaría').toBeGreaterThan(6_000);
      await page.clock.runFor(5_000);
      const al6 = await leer();
      expect(al6.larga, 'pasados los 5 s, la larga sigue: espera su vuelta').toBe(al1.larga);
      expect(al6.corta, 'la corta ha cambiado a los 5 s').not.toBe(al1.corta);
      await page.clock.runFor(al1.vuelta - 5_000 + 1_000);
      await expect.poll(async () => (await leer()).larga, { timeout: 5_000, message: 'pasada la vuelta, la larga cambia' }).not.toBe(al1.larga);
      await page.evaluate(() => { globalThis.__pararLargas(); globalThis.__pararCortas(); });
    });
  });

  test.describe('en un móvil (390 × 844)', () => {
    test.use({ viewport: { width: 390, height: 844 } });

    test('MQ-3. El listado de paradas: cada fila se lee entera o corre', async ({ page }) => {
      test.setTimeout(90_000);
      await arrancarPadre(page);
      await instalarAyudas(page);
      const filas = await page.evaluate(async () => {
        globalThis.aventuraSeleccionada = 'Aventura1';
        globalThis.idiomaSeleccionado = 'es';
        if (typeof globalThis.__cargarDatosAventuraDiferidos === 'function') await globalThis.__cargarDatosAventuraDiferidos();
        await globalThis.mensajeria.despacharLocal({ tipo: globalThis.TIPOS_MENSAJE.PARADAS.LISTADO_TOGGLE, datos: {} });
        await globalThis.__dosFotogramas();
        return [...document.querySelectorAll('#ventana-listado-paradas-padre .listado-parada-texto')].map((caja) => ({
          texto: globalThis.__textoOriginal(caja),
          cabe: caja.scrollWidth <= caja.clientWidth,
          corre: caja.classList.contains('corre'),
        }));
      });
      expect(filas.length, 'el listado tiene filas').toBeGreaterThan(10);
      expect(filas.filter((f) => !f.texto || f.texto.includes('…')), 'filas sin texto o con «…»').toEqual([]);
      expect(filas.filter((f) => !f.cabe && !f.corre), 'filas que no caben y no corren').toEqual([]);
      expect(filas.some((f) => f.corre), 'control: en el móvil alguna fila corre').toBe(true);
    });

    test('MQ-4. P7: la línea de datos que no cabe corre; la que cabe, quieta', async ({ page }) => {
      test.setTimeout(90_000);
      await arrancarPadre(page);
      const sel = page.frame({ name: 'seleccion' });
      expect(sel == null, 'el marco de la selección').toBe(false);
      await sel.waitForFunction(() => typeof _crearBotonAventura === 'function');
      await instalarAyudas(sel);
      const r = await sel.evaluate(async () => {
        const aventura = (n) => ({ id: 'Aventura1', nombre: 'Prueba', disponible: true, idiomas: { es: { disponible: true } }, vehiculo: '🚶', distanciaKm: n, totalMonumentos: n, totalParadas: n, tiempoEstimado: 3600 });
        const estrecha = globalThis.__cajaDePrueba(120, { clase: 'aventuras-lista' });
        const ancha = globalThis.__cajaDePrueba(1000, { arriba: 140, clase: 'aventuras-lista' });
        _crearBotonAventura(aventura(123456789012345), 'es', estrecha);
        _crearBotonAventura(aventura(3), 'es', ancha);
        const stats = (caja) => caja.querySelector('.aventura-stats');
        for (let i = 0; i < 50 && !(stats(estrecha).textContent && stats(ancha).textContent); i++) await globalThis.__dosFotogramas();
        await globalThis.__dosFotogramas();
        const resultado = {
          noCabe: { corre: stats(estrecha).classList.contains('corre'), texto: globalThis.__textoOriginal(stats(estrecha)) },
          cabe: { corre: stats(ancha).classList.contains('corre'), texto: globalThis.__textoOriginal(stats(ancha)) },
        };
        estrecha.remove();
        ancha.remove();
        return resultado;
      });
      expect(r.noCabe.corre, 'la que no cabe corre').toBe(true);
      expect(r.noCabe.texto.includes('123456789012345'), 'con su texto entero').toBe(true);
      expect(r.cabe.corre, 'la que cabe, quieta').toBe(false);
    });
  });
});
