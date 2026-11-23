/**
 * 222-la-camara-de-cada-cambio-dura-dos-segundos-y-medio.spec.js
 *
 * La cámara de cada cambio de parada o tramo dura 2,5 s, y al alejarse enseña a la vez el punto de donde se viene y el de
 * destino (estudio K-03; guía, §11, «La cámara al cambiar de parada o de modo»).
 *
 * Al pasar a otra parada o tramo, la cámara se aleja durante 1 s hasta encuadrar a la vez el centro de la vista que había y
 * el destino, en el hueco libre que dejan el logo y la «U» de botones, nunca más cerca que el zoom 15, y se acerca durante
 * 1,5 s al destino hasta el 18. Sin elemento anterior (el primero, o el primero tras un cambio de modo), solo se acerca. En
 * un cambio de modo, la vista vuelve al centro y al zoom por defecto: en 2,5 s en CASA; en 1 s en AVENTURA, y cuando acaba,
 * el acercamiento al primer elemento. El mapa nace en ese mismo centro y zoom (CONFIG.MAPA). Con «Seguir mi rumbo», la
 * brújula no gira el mapa mientras dura la animación: setBearing() de MapLibre corta cualquier animación en marcha.
 *
 * Mira las órdenes de vuelo que recibe el MapLibre de verdad (flyTo/easeTo: destino, zoom y duración), dónde está la cámara
 * al darlas y dónde acaba; no cronometra la pantalla. El arranque con el MapLibre de verdad es el del 168
 * (helpers/maplibre-real.js), con los hijos cargados para que exista la «U».
 *
 *   CZ-1  El mapa nace en el centro y el zoom por defecto (CONFIG.MAPA.CENTRO_DEFECTO, ZOOM_INICIAL: 15).
 *   CZ-2  El primer elemento (Av3-P-0): un solo vuelo, de 1,5 s, hasta el 18 sobre él.
 *   CZ-3  Uno que sale del mismo sitio (el tramo Av3-TR-1): alejar 1 s hasta el 15, no más cerca, y acercar 1,5 s al 18.
 *   CZ-4  Uno lejano (Av3-P-17, a 3,6 km): alejar 1 s más allá del 15, con el punto de donde se viene y el de destino en el
 *         hueco libre de la «U»; acercar 1,5 s al 18 sobre el destino.
 *   CZ-5  Con «Seguir mi rumbo» y la brújula leyendo cada 50 ms, el cambio llega igual al 18, y la brújula no gira el mapa
 *         mientras tanto.
 *   CZ-6  Con el mapa girado, «Norte fijo» en mitad de un cambio: el giro espera a que acabe la animación, y el mapa acaba
 *         al norte y en el 18.
 *   CZ-7  Cambio de modo: a CASA, la vista por defecto en 2,5 s, y el elemento siguiente solo se acerca; a AVENTURA, la
 *         vista por defecto en 1 s y, cuando acaba, el acercamiento de 1,5 s al primer elemento.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const { cargarHijosDelPadre } = require('./helpers/boot');
const { arrancarConMapLibreReal } = require('./helpers/maplibre-real');

const AV3_P0 = { lat: 39.47876, lng: -0.37626 };
const AV3_P17 = { lat: 39.45352, lng: -0.35081 };
const CENTRO_DEFECTO = { lat: 39.4699, lng: -0.3763 };

test.use({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } });

/**
 * Espía las órdenes de cámara del mapa de verdad: cada flyTo/easeTo/jumpTo con su destino, la cámara de la que sale y dónde
 * caen en pantalla, en ese momento, los puntos de `globalThis.__e2ePuntos`; y cada moveend.
 */
function espiarCamara(page) {
  return page.evaluate(() => {
    const mapa = globalThis.__e2eMapa;
    const registro = [];
    globalThis.__e2eCamara = registro;
    globalThis.__e2ePuntos = [];
    const centroDe = (c) => (Array.isArray(c) ? { lng: c[0], lat: c[1] } : { lng: c.lng, lat: c.lat });
    for (const metodo of ['flyTo', 'easeTo', 'jumpTo']) {
      const original = mapa[metodo];
      mapa[metodo] = function (opciones, ...resto) {
        const c = this.getCenter();
        registro.push({
          metodo,
          t: performance.now(),
          desde: { lng: c.lng, lat: c.lat, zoom: this.getZoom() },
          enPantalla: globalThis.__e2ePuntos.map((p) => { const q = this.project([p.lng, p.lat]); return { x: q.x, y: q.y }; }),
          center: opciones?.center ? centroDe(opciones.center) : null,
          zoom: opciones?.zoom ?? null,
          duration: opciones?.duration ?? null,
          bearing: opciones?.bearing ?? null,
        });
        return original.call(this, opciones, ...resto);
      };
    }
    mapa.on('moveend', () => registro.push({ metodo: 'moveend', t: performance.now() }));
  });
}

const registro = (page) => page.evaluate(() => globalThis.__e2eCamara.slice());
const marca = async (page) => (await registro(page)).length;
const camara = (page) => page.evaluate(() => {
  const m = globalThis.__e2eMapa;
  const c = m.getCenter();
  return { lng: c.lng, lat: c.lat, zoom: m.getZoom() };
});

/** Lleva el mapa a un elemento por su entrada real: el evento que el padre dispara al final de un CAMBIO_PARADA. */
const cambiarA = (page, idPunto) => page.evaluate((id) => globalThis.dispatchEvent(new CustomEvent('vv-parada-cambiada', { detail: { origen: 'padre', datos: { idPunto: id } } })), idPunto);

/**
 * Los vuelos (flyTo o easeTo) desde una marca del registro, cuando han llegado `n`, el último ha terminado (su moveend) y el
 * mapa está quieto; con un plazo, y si no se cumple, los que haya. `acabo` dice si se cumplió.
 */
async function esperarVuelos(page, desde, n) {
  const hasta = Date.now() + 15_000;
  for (;;) {
    const r = (await registro(page)).slice(desde);
    const indices = r.map((e, i) => (['flyTo', 'easeTo'].includes(e.metodo) ? i : -1)).filter((i) => i >= 0);
    const quieto = await page.evaluate(() => !globalThis.__e2eMapa.isMoving());
    const acabo = indices.length >= n && r.slice(indices[n - 1] + 1).some((e) => e.metodo === 'moveend') && quieto;
    if (acabo || Date.now() > hasta) return { acabo, vuelos: indices.map((i) => r[i]), registro: r };
    await page.waitForTimeout(100); // VENTANA-OBSERVACION: sondeo de las órdenes de cámara, acotado arriba
  }
}

const cerca = (a, b) => Math.abs(a.lat - b.lat) < 1e-5 && Math.abs(a.lng - b.lng) < 1e-5;

test.describe('CZ — la cámara de cada cambio: 2,5 s y los dos puntos a la vista (MapLibre de verdad)', () => {
  test('CZ-1 a CZ-7. Nacer, acercar, alejar y acercar, con la brújula, «Norte fijo» a medias y el cambio de modo', async ({ page, context }) => {
    test.setTimeout(240_000);
    await arrancarConMapLibreReal(page, context, AV3_P0);

    await test.step('CZ-1. El mapa nace en el centro y el zoom por defecto', async () => {
      const c = await camara(page);
      expect.soft(c.zoom, 'CZ-1: el zoom con el que nace el mapa').toBeCloseTo(15, 2);
      expect.soft(cerca(c, CENTRO_DEFECTO), `CZ-1: nace en el centro por defecto (está en ${c.lat}, ${c.lng})`).toBe(true);
    });

    expect(await page.evaluate(async () => {
      globalThis.aventuraSeleccionada = 'Aventura3';
      globalThis.idiomaSeleccionado = 'es';
      return globalThis.__cargarDatosAventuraDiferidos();
    }), 'la fase 2 de la Aventura3 en español').toBe(true);
    await cargarHijosDelPadre(page);
    // La banda del logo se enseña como al activarse la aventura (_mostrarUIActivada, que no se publica; igual que el spec 150).
    await page.evaluate(() => { document.getElementById('fondo-blanco').style.display = 'block'; });
    const hueco = await page.evaluate(() => {
      const caja = (id) => document.getElementById(id)?.getBoundingClientRect();
      const [logo, izq, der, abajo] = ['fondo-blanco', 'hijo1-opciones', 'hijo2', 'hijo3'].map(caja);
      return { faltan: [logo, izq, der, abajo].map((r, i) => (r && r.width > 0 && r.height > 0 ? null : i)).filter((i) => i !== null),
        arriba: logo?.bottom, izquierda: izq?.right, derecha: der?.left, abajo: abajo?.top };
    });
    expect(hueco.faltan.length > 0, `faltan en pantalla el logo, las columnas o la fila de abajo: ${hueco.faltan}`).toBe(false);
    await espiarCamara(page);

    await test.step('CZ-2. El primer elemento: un solo vuelo, de 1,5 s, al 18', async () => {
      const desde = await marca(page);
      await cambiarA(page, 'Av3-P-0');
      const { acabo, vuelos } = await esperarVuelos(page, desde, 1);
      expect.soft(acabo, 'CZ-2: el vuelo termina').toBe(true);
      await page.waitForTimeout(400); // VENTANA-OBSERVACION: no llega un segundo vuelo
      const todos = (await registro(page)).slice(desde).filter((e) => ['flyTo', 'easeTo'].includes(e.metodo));
      expect.soft(todos.length, 'CZ-2: sin elemento anterior, un solo vuelo').toBe(1);
      expect.soft(vuelos[0]?.duration, 'CZ-2: el acercamiento dura 1,5 s').toBe(1500);
      expect.soft(vuelos[0]?.zoom, 'CZ-2: hasta el 18').toBe(18);
      expect.soft(!!vuelos[0]?.center && cerca(vuelos[0].center, AV3_P0), 'CZ-2: sobre el elemento').toBe(true);
      expect.soft((await camara(page)).zoom, 'CZ-2: la cámara acaba en el 18').toBeCloseTo(18, 2);
    });

    await test.step('CZ-3. Uno que sale del mismo sitio: alejar 1 s hasta el 15 y acercar 1,5 s al 18', async () => {
      const desde = await marca(page);
      await cambiarA(page, 'Av3-TR-1');
      const { acabo, vuelos } = await esperarVuelos(page, desde, 2);
      expect.soft(acabo, 'CZ-3: los dos vuelos terminan').toBe(true);
      expect.soft(vuelos.map((v) => v.duration), 'CZ-3: alejar 1 s y acercar 1,5 s').toEqual([1000, 1500]);
      expect.soft(vuelos[0]?.zoom, 'CZ-3: con los dos puntos en el mismo sitio, el alejamiento se queda en el 15').toBeCloseTo(15, 5);
      expect.soft(vuelos[1]?.zoom, 'CZ-3: el acercamiento, al 18').toBe(18);
      expect.soft(!!vuelos[1]?.center && cerca(vuelos[1].center, AV3_P0), 'CZ-3: sobre el inicio del tramo').toBe(true);
    });

    await test.step('CZ-4. Uno lejano: alejar más allá del 15 con los dos puntos en el hueco libre, y acercar', async () => {
      const origen = await camara(page);
      await page.evaluate((puntos) => { globalThis.__e2ePuntos = puntos; }, [origen, AV3_P17]);
      const desde = await marca(page);
      await cambiarA(page, 'Av3-P-17');
      const { acabo, vuelos } = await esperarVuelos(page, desde, 2);
      expect.soft(acabo, 'CZ-4: los dos vuelos terminan').toBe(true);
      expect.soft(vuelos.map((v) => v.duration), 'CZ-4: alejar 1 s y acercar 1,5 s').toEqual([1000, 1500]);
      expect.soft(vuelos[0]?.zoom, 'CZ-4: con 3,6 km entre los dos puntos, el alejamiento pasa del 15').toBeLessThan(15);
      // Cuando sale el acercamiento, la cámara está en el encuadre del alejamiento: ahí se miran los dos puntos.
      const [o, d] = vuelos[1]?.enPantalla || [];
      const dentro = (p) => !!p && p.x > hueco.izquierda && p.x < hueco.derecha && p.y > hueco.arriba && p.y < hueco.abajo;
      expect.soft(dentro(o), `CZ-4: el punto de donde se viene, en el hueco libre (${JSON.stringify(o)} en ${JSON.stringify(hueco)})`).toBe(true);
      expect.soft(dentro(d), `CZ-4: el destino, en el hueco libre (${JSON.stringify(d)} en ${JSON.stringify(hueco)})`).toBe(true);
      expect.soft(vuelos[1]?.zoom, 'CZ-4: el acercamiento, al 18').toBe(18);
      expect.soft(!!vuelos[1]?.center && cerca(vuelos[1].center, AV3_P17), 'CZ-4: sobre el destino').toBe(true);
      expect.soft((await camara(page)).zoom, 'CZ-4: la cámara acaba en el 18').toBeCloseTo(18, 2);
      await page.evaluate(() => { globalThis.__e2ePuntos = []; });
    });

    await test.step('CZ-5. Con «Seguir mi rumbo» y la brújula leyendo, el cambio llega al 18 sin giros a medias', async () => {
      // El marcador del usuario enciende la brújula, como la primera posición en AVENTURA (spec 27); la cámara lo sigue.
      await page.evaluate(async (p) => {
        const mod = await import('/js/funciones-mapa.js');
        mod.actualizarMarcadorUsuario(p.lat, p.lng, 8, 'aventura');
      }, AV3_P0);
      await expect.poll(() => page.evaluate(() => !globalThis.__e2eMapa.isMoving()), { timeout: 10_000 }).toBe(true);
      await page.evaluate(() => globalThis.funcionesMapa.activarSeguimientoRumbo());
      await expect.poll(() => page.evaluate(() => !globalThis.__e2eMapa.isMoving()), { timeout: 10_000 }).toBe(true);
      await page.evaluate(() => {
        const nombre = ('ondeviceorientationabsolute' in globalThis) ? 'deviceorientationabsolute' : 'deviceorientation';
        let alpha = 300;
        globalThis.__e2eBrujula = setInterval(() => {
          const ev = document.createEvent('Event');
          ev.initEvent(nombre, true, true);
          ev.alpha = alpha;
          alpha = (alpha + 7) % 360;
          globalThis.dispatchEvent(ev);
        }, 50);
      });
      const desde = await marca(page);
      await cambiarA(page, 'Av3-P-0');
      const { acabo, vuelos, registro: r } = await esperarVuelos(page, desde, 2);
      // Los giros de la brújula entre la primera orden de vuelo y el final del último vuelo; los de antes y después no cuentan.
      const inicio = vuelos[0]?.t ?? Infinity;
      const fin = r.find((e) => e.metodo === 'moveend' && vuelos[1] && e.t > vuelos[1].t)?.t ?? -Infinity;
      const giros = r.filter((e) => e.metodo === 'jumpTo' && e.bearing !== null && e.t > inicio && e.t < fin);
      await page.evaluate(() => clearInterval(globalThis.__e2eBrujula));
      expect.soft(acabo, 'CZ-5: los dos vuelos terminan').toBe(true);
      expect.soft(vuelos.map((v) => v.duration), 'CZ-5: alejar 1 s y acercar 1,5 s, enteros').toEqual([1000, 1500]);
      expect.soft(giros.length, 'CZ-5: la brújula no gira el mapa mientras dura el cambio').toBe(0);
      expect.soft((await camara(page)).zoom, 'CZ-5: la cámara acaba en el 18').toBeCloseTo(18, 2);
    });

    await test.step('CZ-6. «Norte fijo» en mitad de un cambio, con el mapa girado: acaba al norte y en el 18', async () => {
      // El mapa girado por la brújula (sigue «Seguir mi rumbo» del paso anterior), sin ninguna animación en marcha.
      await page.evaluate(() => {
        const nombre = ('ondeviceorientationabsolute' in globalThis) ? 'deviceorientationabsolute' : 'deviceorientation';
        globalThis.__e2eBrujula = setInterval(() => {
          const ev = document.createEvent('Event');
          ev.initEvent(nombre, true, true);
          ev.alpha = 300;
          globalThis.dispatchEvent(ev);
        }, 50);
      });
      await expect.poll(() => page.evaluate(() => Math.abs(globalThis.__e2eMapa.getBearing())), { timeout: 10_000, message: 'CZ-6: el mapa, girado por la brújula' }).toBeGreaterThan(20);
      await page.evaluate(() => clearInterval(globalThis.__e2eBrujula));
      await expect.poll(() => page.evaluate(() => !globalThis.__e2eMapa.isMoving()), { timeout: 10_000 }).toBe(true);
      const desde = await marca(page);
      await cambiarA(page, 'Av3-P-17');
      // En cuanto sale el primer vuelo, «Norte fijo», lo que llama su opción del menú de cámara.
      await expect.poll(async () => (await registro(page)).slice(desde).some((e) => e.metodo === 'flyTo'), { timeout: 10_000 }).toBe(true);
      await page.evaluate(() => globalThis.funcionesMapa.desactivarSeguimientoRumbo());
      const { acabo } = await esperarVuelos(page, desde, 2);
      expect.soft(acabo, 'CZ-6: los vuelos terminan').toBe(true);
      await page.waitForTimeout(800); // VENTANA-OBSERVACION: el giro al norte, si espera a la animación, sale y termina
      await expect.poll(() => page.evaluate(() => !globalThis.__e2eMapa.isMoving()), { timeout: 10_000 }).toBe(true);
      const final = await page.evaluate(() => ({ bearing: globalThis.__e2eMapa.getBearing(), zoom: globalThis.__e2eMapa.getZoom() }));
      expect.soft(Math.abs(final.bearing), `CZ-6: al norte (bearing ${final.bearing})`).toBeLessThan(0.5);
      expect.soft(final.zoom, 'CZ-6: y en el 18').toBeCloseTo(18, 2);
    });

    await test.step('CZ-7. El cambio de modo: a CASA en 2,5 s; a AVENTURA en 1 s y, detrás, el acercamiento', async () => {
      // El mapa, en AVENTURA, como al recorrer la aventura: el paso a CASA es un cambio de modo de verdad, el que deja al
      // elemento siguiente sin anterior (limpiarPorEstado).
      await page.evaluate(() => globalThis.funcionesMapa.sincronizarModoMapa('aventura'));
      let desde = await marca(page);
      await page.evaluate(() => globalThis.funcionesMapa.manejarCambioModoMapa({ origen: 'padre', datos: { modo: 'casa' } }));
      let { acabo, vuelos } = await esperarVuelos(page, desde, 1);
      expect.soft(acabo, 'CZ-7: la vuelta a la vista por defecto termina').toBe(true);
      expect.soft(vuelos[0]?.duration, 'CZ-7: en CASA, la vuelta dura 2,5 s').toBe(2500);
      expect.soft(vuelos[0]?.zoom, 'CZ-7: al zoom por defecto').toBe(15);
      expect.soft(!!vuelos[0]?.center && cerca(vuelos[0].center, CENTRO_DEFECTO), 'CZ-7: al centro por defecto').toBe(true);

      // El primer elemento tras el cambio de modo: solo se acerca.
      desde = await marca(page);
      await cambiarA(page, 'Av3-P-17');
      ({ acabo, vuelos } = await esperarVuelos(page, desde, 1));
      await page.waitForTimeout(400); // VENTANA-OBSERVACION: no llega un segundo vuelo
      const todos = (await registro(page)).slice(desde).filter((e) => ['flyTo', 'easeTo'].includes(e.metodo));
      expect.soft(todos.map((v) => v.duration), 'CZ-7: el primero tras el cambio de modo, un solo acercamiento de 1,5 s').toEqual([1500]);

      // A AVENTURA: la vuelta, de 1 s, y el primer elemento, que espera a que acabe.
      desde = await marca(page);
      await page.evaluate(async () => {
        await globalThis.funcionesMapa.manejarCambioModoMapa({ origen: 'padre', datos: { modo: 'aventura' } });
        globalThis.dispatchEvent(new CustomEvent('vv-parada-cambiada', { detail: { origen: 'padre', datos: { idPunto: 'Av3-P-0' } } }));
      });
      const resultado = await esperarVuelos(page, desde, 2);
      const [vuelta, acercar] = resultado.vuelos;
      const finDeLaVuelta = resultado.registro.find((e) => e.metodo === 'moveend' && vuelta && e.t > vuelta.t);
      expect.soft(resultado.acabo, 'CZ-7: la vuelta y el acercamiento terminan').toBe(true);
      expect.soft(vuelta?.duration, 'CZ-7: en AVENTURA, la vuelta dura 1 s').toBe(1000);
      expect.soft(!!vuelta?.center && cerca(vuelta.center, CENTRO_DEFECTO), 'CZ-7: la vuelta va al centro por defecto').toBe(true);
      expect.soft(acercar?.duration, 'CZ-7: y el acercamiento, 1,5 s').toBe(1500);
      expect.soft(!!acercar && !!finDeLaVuelta && acercar.t >= finDeLaVuelta.t, 'CZ-7: el acercamiento sale cuando la vuelta ha terminado').toBe(true);
      expect.soft((await camara(page)).zoom, 'CZ-7: la cámara acaba en el 18').toBeCloseTo(18, 2);
    });
  });
});
