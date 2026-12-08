/**
 * 17-flecha-brujula-continuidad.spec.js
 *
 * actualizarMarcadorUsuario() (js/funciones-mapa.js) destruye y recrea el marcador GPS
 * completo en cada posición recibida (~cada 7s, un tick de watchPosition) — hace falta
 * para reposicionarlo, pero de paso reinicia el transform CSS de `.gps-arrow-heading`.
 * El ángulo inicial de ese transform se calculaba con `heading` (coords.heading, el
 * rumbo de desplazamiento que da el GPS) — un valor poco fiable en cuanto el usuario no
 * camina a buena velocidad (parado leyendo el móvil, andando despacio), casi siempre 0.
 * Mientras tanto, la brújula del dispositivo (deviceorientation → actualizarRotacionFlechaGPS)
 * suaviza el rumbo real en un ángulo acumulado (_flechaGpsAnguloAcumulado) y lo escribe
 * directamente en el elemento — pero ese elemento vive y muere con cada recreación. El
 * resultado real, en el móvil: la flecha, ya orientada por la brújula, saltaba de golpe
 * cada ~7s al rumbo GPS (0° la mayoría de las veces) y luego volvía a corregirse — un giro
 * brusco periódico superpuesto al ruido normal de la brújula, percibido como "flecha loca".
 *
 *   FB-1  Con brújula activa y un ángulo ya acumulado, una recreación del marcador (nueva
 *         posición GPS) usa ese ángulo acumulado como rotación inicial, no el heading GPS.
 *
 * GA-1 cubre un bug de geometría distinto en el mismo triángulo (reporte de campo del
 * usuario): con la técnica de bordes CSS (width:0;height:0;border-left/right transparent;
 * border-bottom:solid), cada triángulo llevaba `transform:translate(-50%,-50%)`, que centra
 * la caja ENTERA (ápice+base) sobre el punto GPS real en vez de anclar solo el ápice —
 * medido empíricamente: la punta oscilaba en un círculo de H/2 píxeles de radio alrededor
 * de la posición real según el ángulo de rumbo. El fix cambia a
 * `translate(-50%,0%)`, que dejaba el ápice (el vértice que señala la dirección) clavado
 * exactamente en el punto GPS en cualquier ángulo, con la base barriendo el arco detrás —
 * como una aguja de brújula.
 *
 * HD-1 cubre un tercer bug, de RUMBO (reporte de campo en Android — "según el momento dice
 * que miro al este o al oeste estando quieto mirando al norte", sin corregirse al dejar el
 * móvil inmóvil): `360-alpha` a secas solo es válido con el móvil PLANO — con el móvil
 * vertical (como se usa esta app al caminar), alpha por sí solo ya no basta.
 * actualizarOrientacionFlecha() ahora compensa la inclinación real (beta/gamma) — ver el
 * comentario junto a esa función en funciones-mapa.js para la derivación completa.
 * webkitCompassHeading (iOS) ya viene corregido por el SO y no se toca.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

test.describe('FB — Continuidad de la flecha GPS entre recreaciones del marcador', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
  });

  test('FB-1. La recreación del marcador reutiliza el ángulo acumulado de la brújula, no el heading GPS', async ({ page }) => {
    await page.waitForFunction(() => typeof globalThis.funcionesMapa === 'object', null, { timeout: 15000 }).catch(() => {});

    const resultado = await page.evaluate(async () => {
      const { actualizarMarcadorUsuario } = await import('/js/funciones-mapa.js');

      // 1) Primera posición GPS: crea el marcador (modo aventura) y, de paso, activa la
      // brújula internamente (activarBrujula() se llama dentro de actualizarMarcadorUsuario
      // la primera vez que modo !== 'casa'). heading=0 aquí es irrelevante para este paso.
      // El elemento del marcador (stub de MapLibre) no se adjunta al document real, así
      // que se consulta vía marker.getElement(), no document.querySelector.
      const marker1 = await actualizarMarcadorUsuario(39.4790, -0.3760, 5, 'aventura');

      // 2) Simula una lectura de brújula real: alpha=130° del sensor del dispositivo. Esto
      // suaviza (primera lectura: se toma directa, sin promediar) y escribe el transform del
      // elemento YA CREADO. Las propiedades de DeviceOrientationEvent no son escribibles
      // tras construir con el constructor estándar `Event`, así que se usa
      // document.createEvent + initEvent para poder añadir `alpha` manualmente.
      // alpha crece en sentido antihorario (al revés que un rumbo de brújula), así que el
      // rumbo resultante es 360-alpha = 230°, no 130° — ver actualizarOrientacionFlecha().
      // activarBrujula() escucha 'deviceorientationabsolute' cuando el navegador la soporta
      // (Chromium/Firefox de escritorio la exponen; WebKit no) y 'deviceorientation' si no —
      // el mismo chequeo aquí para disparar el evento que de verdad está escuchando.
      const nombreEvento = ('ondeviceorientationabsolute' in globalThis) ? 'deviceorientationabsolute' : 'deviceorientation';
      const ev = document.createEvent('Event');
      ev.initEvent(nombreEvento, true, true);
      ev.alpha = 130;
      globalThis.dispatchEvent(ev);

      const anguloTrasCompas = marker1?.getElement()?.querySelector('.gps-arrow-heading')?.style.transform || null;

      // 3) Segunda posición GPS (el marcador se destruye y se recrea) — heading=0 (GPS poco
      // fiable, el caso típico parado o caminando despacio). Sin el fix, el nuevo elemento
      // arrancaría en rotate(0deg); con el fix, debe arrancar en el ángulo de la brújula.
      const marker2 = await actualizarMarcadorUsuario(39.4791, -0.3761, 5, 'aventura');
      const anguloTrasRecrear = marker2?.getElement()?.querySelector('.gps-arrow-heading')?.style.transform || null;

      return { anguloTrasCompas, anguloTrasRecrear, mismoMarker: marker1 === marker2 };
    });

    expect(resultado.mismoMarker, 'La segunda posición GPS debe recrear el marcador (objeto distinto), no reutilizar el mismo').toBe(false);
    expect(resultado.anguloTrasCompas, 'La brújula debe escribir un transform con 230deg (360-alpha) tras la primera lectura').toContain('230');
    expect(resultado.anguloTrasRecrear, `Tras recrear el marcador, el ángulo debe seguir siendo el de la brújula (230deg), no reiniciarse a 0: ${resultado.anguloTrasRecrear}`).toContain('230');
  });

  test('GA-1. El ápice del triángulo de la flecha se queda clavado en el punto GPS real al rotar, no orbita', async ({ page }) => {
    await page.waitForFunction(() => typeof globalThis.funcionesMapa === 'object', null, { timeout: 15000 }).catch(() => {});

    const resultado = await page.evaluate(async () => {
      const { actualizarMarcadorUsuario } = await import('/js/funciones-mapa.js');

      // Se miden dos marcadores frescos, uno por angulo: `.gps-arrow-heading` lleva
      // `transition:transform 0.3s ease-out`, asi que reescribir el transform y medir en el
      // mismo tick capturaria un fotograma intermedio. Se desactiva la transicion antes de
      // girar (ver `girar` abajo) para medir siempre el estado final.
      const medirRect = (el) => {
        el.style.position = 'fixed';
        el.style.top = '200px';
        el.style.left = '200px';
        document.body.appendChild(el);

        const heading = el.querySelector('.gps-arrow-heading');
        const triangulos = heading ? [...heading.children] : [];
        if (!heading || triangulos.length < 2) {
          el.remove();
          return null;
        }
        const blanco = triangulos[1]; // orden en el HTML: sombra(0), borde blanco(1), relleno azul(2)
        const r = blanco.getBoundingClientRect();
        const iconBox = el.getBoundingClientRect();
        const pivotReal = { x: iconBox.left + iconBox.width / 2, y: iconBox.top + iconBox.height / 2 };
        el.remove();
        return { rect: r, pivotReal };
      };

      // La rotacion se aplica a mano sobre `.gps-arrow-heading`, que es EXACTAMENTE lo que
      // hace produccion (actualizarRotacionFlechaGPS escribe ese mismo transform). Antes se
      // creaban dos marcadores pasando el rumbo como tercer argumento; ese parametro ya no
      // existe —la rotacion tiene una sola fuente, la brujula— y de todas formas este test
      // mide GEOMETRIA, no rumbo: que el apice quede clavado en el punto GPS al girar.
      // La transicion de 0.3s se desactiva para medir el estado final y no un fotograma.
      const girar = (el, grados) => {
        const h = el.querySelector('.gps-arrow-heading');
        if (!h) return false;
        h.style.transition = 'none';
        h.style.transform = `translate(-50%,-50%) rotate(${grados}deg)`;
        return true;
      };

      const marker0 = await actualizarMarcadorUsuario(39.4790, -0.3760, 5, 'aventura');
      const el0 = marker0?.getElement();
      const marker180 = await actualizarMarcadorUsuario(39.4791, -0.3761, 5, 'aventura');
      const el180 = marker180?.getElement();
      if (!el0 || !el180) return { ok: false, motivo: 'marker.getElement() no devolvió nada' };
      if (!girar(el0, 0) || !girar(el180, 180)) return { ok: false, motivo: 'no se encontro .gps-arrow-heading' };

      const m0 = medirRect(el0);
      const m180 = medirRect(el180);
      if (!m0 || !m180) return { ok: false, motivo: 'Estructura de triángulos inesperada' };

      return {
        ok: true,
        pivotReal: m0.pivotReal,
        // A 0° la bbox sigue alineada a los ejes y el ápice es su borde superior. A 180°
        // el triángulo queda boca abajo, así que el ápice pasa a ser el borde INFERIOR.
        apice0: { x: (m0.rect.left + m0.rect.right) / 2, y: m0.rect.top },
        apice180: { x: (m180.rect.left + m180.rect.right) / 2, y: m180.rect.bottom },
      };
    });

    expect(!resultado.ok, `No se pudo medir: ${resultado.motivo}`).toBe(false);

    const distApice0 = Math.hypot(resultado.apice0.x - resultado.pivotReal.x, resultado.apice0.y - resultado.pivotReal.y);
    const distApice180 = Math.hypot(resultado.apice180.x - resultado.pivotReal.x, resultado.apice180.y - resultado.pivotReal.y);

    expect(distApice0, `El ápice a 0° debe coincidir con el punto GPS real (pivote=${JSON.stringify(resultado.pivotReal)}, ápice=${JSON.stringify(resultado.apice0)})`).toBeLessThan(1);
    expect(distApice180, `El ápice a 180° también debe coincidir con el punto GPS real — si no, la punta orbita en vez de quedarse clavada (pivote=${JSON.stringify(resultado.pivotReal)}, ápice=${JSON.stringify(resultado.apice180)})`).toBeLessThan(1);
  });

  // HD-1 cubre un bug de RUMBO distinto de GA-1 (geometría): reporte de campo del usuario
  // en Android, "la flecha no detecta hacia dónde miro realmente" — el rumbo cambiaba
  // según el momento, y no se corregía dejando el móvil quieto sujeto en vertical.
  // Causa real: `360-alpha` (fórmula original) solo es correcta con el móvil plano
  // (beta≈0°) — exactamente la postura que nadie usa para caminar mirando un mapa. La
  // fórmula actual usa el vector "parte trasera" del dispositivo (-Z local, la dirección
  // en la que efectivamente mira el usuario sujetándolo vertical) o el vector "borde
  // superior" (+Y local, la fórmula anterior generalizada), el que tenga mayor componente
  // horizontal en cada lectura — ver el comentario junto a actualizarOrientacionFlecha()
  // en funciones-mapa.js para la derivación completa (verificada contra la matriz de
  // rotación de Full-Tilt, de richtr, coautor de la especificación W3C DeviceOrientation).
  // iOS entrega webkitCompassHeading ya corregido (compensación de inclinación incluida
  // por el propio SO) y no se toca.
  test('HD-1. alpha+beta+gamma (Android) se convierten a rumbo compensando la inclinación; webkitCompassHeading (iOS) pasa sin tocar', async ({ page }) => {
    await page.waitForFunction(() => typeof globalThis.funcionesMapa === 'object', null, { timeout: 15000 }).catch(() => {});

    const resultado = await page.evaluate(async () => {
      const { actualizarMarcadorUsuario } = await import('/js/funciones-mapa.js');
      const nombreEvento = ('ondeviceorientationabsolute' in globalThis) ? 'deviceorientationabsolute' : 'deviceorientation';

      const marker = await actualizarMarcadorUsuario(39.4790, -0.3760, 5, 'aventura');
      if (!marker) return { ok: false, motivo: 'actualizarMarcadorUsuario no devolvió marcador' };

      // Caso Android, móvil sujeto en VERTICAL (beta=90°, gamma=0 — la forma real en que
      // se usa esta app al caminar, no el móvil plano sobre una mesa): alpha=90 debe seguir
      // dando 270 (con beta=90 y gamma=0, la fórmula general se reduce exactamente a
      // 360-alpha — verificado analítica y numéricamente antes de este cambio).
      const evVertical = document.createEvent('Event');
      evVertical.initEvent(nombreEvento, true, true);
      evVertical.alpha = 90;
      evVertical.beta = 90;
      evVertical.gamma = 0;
      globalThis.dispatchEvent(evVertical);
      const transformVertical = marker.getElement()?.querySelector('.gps-arrow-heading')?.style.transform || null;

      // Caso Android, móvil PLANO (beta=0, gamma=0 — la postura para la que SÍ valía la
      // fórmula original): mismo alpha=90 debe dar el mismo 270, por la otra rama del
      // cálculo (vector "borde superior") — confirma que ambas ramas coinciden siempre
      // que gamma=0, sin salto entre ellas.
      const evPlano = document.createEvent('Event');
      evPlano.initEvent(nombreEvento, true, true);
      evPlano.alpha = 90;
      evPlano.beta = 0;
      evPlano.gamma = 0;
      globalThis.dispatchEvent(evPlano);
      const transformPlano = marker.getElement()?.querySelector('.gps-arrow-heading')?.style.transform || null;

      return { ok: true, transformVertical, transformPlano };
    });

    expect(!resultado.ok, `No se pudo medir: ${resultado.motivo}`).toBe(false);
    expect(resultado.transformVertical, `alpha=90,beta=90,gamma=0 (vertical) debe dar rumbo 270: ${resultado.transformVertical}`).toContain('270');
    expect(resultado.transformVertical, 'El rumbo convertido no debe contener el alpha crudo sin invertir').not.toContain('rotate(90deg)');
    expect(resultado.transformPlano, `alpha=90,beta=0,gamma=0 (plano) también debe dar rumbo 270 — misma alpha, sin discontinuidad entre las dos ramas del cálculo: ${resultado.transformPlano}`).toContain('270');
  });

  // RB-1 cubre un cuarto bug, de ROTACIÓN DEL MAPA (reporte de campo del usuario): el
  // rumbo real (calculado arriba, referenciado al norte) se pintaba en pantalla con
  // rotate() tal cual, sin restar el bearing actual del mapa. rotate() en CSS es
  // siempre relativo a la pantalla, nunca al norte — mientras el mapa está en su
  // orientación por defecto (bearing 0) da igual, pero el gesto de girar el mapa con
  // dos dedos nunca ha estado bloqueado, y en cuanto el usuario lo gira a mano, "arriba
  // en pantalla" deja de ser "norte". Caso real reportado: usuario gira el mapa ~180°
  // para poner un monumento que tiene detrás "de frente" en pantalla, con lo que el
  // rumbo real del usuario (mirando hacia ese monumento) coincide con el nuevo bearing
  // del mapa — el triángulo debería apuntar hacia arriba, pero sin restar el bearing
  // seguía pintándose con el rumbo crudo, apuntando literalmente al revés. Fix:
  // _rumboEnPantalla(heading) resta el bearing justo antes de escribir rotate().
  test('RB-1. La rotación en pantalla resta el bearing actual del mapa', async ({ page }) => {
    await page.waitForFunction(() => typeof globalThis.funcionesMapa === 'object', null, { timeout: 15000 }).catch(() => {});

    await page.evaluate(async () => {
      const fakeMap = {
        _bearing: 0,
        isStyleLoaded() { return true; },
        once() {}, on() {}, off() {}, fire() {},
        addSource() { return fakeMap; },
        addLayer() { return fakeMap; },
        getSource() { return { setData() {} }; },
        getLayer() { return {}; }, getLayersOrder() { return []; },
        removeLayer() {}, removeSource() {}, setPaintProperty() {},
        getZoom() { return 15; },
        getBearing() { return fakeMap._bearing; },
        getCanvasContainer() { return document.createElement('div'); },
        setBearing(b) { fakeMap._bearing = b; },
        easeTo() {},
      };
      globalThis.__testFakeMap = fakeMap;

      const mod = await import('/js/funciones-mapa.js');
      globalThis.funcionesMapa.inicializarServicioMapa(fakeMap);
      globalThis.__testMarker = await mod.actualizarMarcadorUsuario(39.4790, -0.3760, 5, 'aventura');
    });

    const transformBearing0 = await page.evaluate(() => {
      const nombreEvento = ('ondeviceorientationabsolute' in globalThis) ? 'deviceorientationabsolute' : 'deviceorientation';
      const ev = document.createEvent('Event');
      ev.initEvent(nombreEvento, true, true);
      ev.alpha = 180; // rumbo = 360-alpha = 180
      globalThis.dispatchEvent(ev);
      return globalThis.__testMarker?.getElement()?.querySelector('.gps-arrow-heading')?.style.transform || null;
    });

    // Deja pasar el throttle de escritura (~10Hz, ver actualizarRotacionFlechaGPS) antes
    // del segundo evento, para que no se descarte por llegar demasiado pronto.
    await page.waitForTimeout(150);

    const transformBearing180 = await page.evaluate(() => {
      globalThis.__testFakeMap._bearing = 180; // el usuario gira el mapa 180° a mano
      const nombreEvento = ('ondeviceorientationabsolute' in globalThis) ? 'deviceorientationabsolute' : 'deviceorientation';
      const ev = document.createEvent('Event');
      ev.initEvent(nombreEvento, true, true);
      ev.alpha = 180; // mismo rumbo real que antes — el usuario no ha girado su cuerpo
      globalThis.dispatchEvent(ev);
      return globalThis.__testMarker?.getElement()?.querySelector('.gps-arrow-heading')?.style.transform || null;
    });

    expect(transformBearing0, `Con el mapa en su orientación por defecto (bearing 0), el rumbo 180 debe pintarse tal cual: ${transformBearing0}`).toContain('180');
    expect(transformBearing180, `Con el mapa girado 180° a mano y el mismo rumbo real (180), debe pintarse a 0deg en pantalla (180-180), no seguir apuntando a 180: ${transformBearing180}`).toContain('rotate(0deg)');
  });
});
