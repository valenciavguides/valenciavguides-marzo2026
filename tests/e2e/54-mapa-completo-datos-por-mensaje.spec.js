/**
 * 54-mapa-completo-datos-por-mensaje.spec.js
 *
 * `mapa-completo.html` importaba `DATOS_AVENTURAS` de coordenadas-aventuras.js. Eso
 * tenía dos consecuencias medidas:
 *
 *   · Era uno de los caminos que se saltaban `data-loader.js` (pendiente 13, §22.12).
 *   · Abriendo la URL a pelo entregaba la ruta COMPLETA de la aventura —88 paradas de
 *     Av1 con nombre y coordenadas, y las 7 aventuras accesibles— sin código de compra
 *     ni GPS.
 *
 * Ahora sigue el patrón de los demás hijos: no importa datos, los pide al padre. Sin
 * padre no hay datos y el mapa sale vacío. No hay guard que puentear: sencillamente no
 * tiene nada que pintar.
 *
 *   MC-1  Suelto por URL: ni un marcador, ni mapa (donde va la ruta), y el aviso al usuario.
 *   MC-2  Suelto por URL: NO descarga coordenadas-aventuras.js (el import se fue).
 *   MC-3  Con un padre que responde: pinta la ruta y los monumentos. La ruta va dentro del fondo de MapLibre, debajo de
 *         sus nombres de calle (lineaDebajoDeLosNombres, js/estilos-mapa.js), y se lee ahí (helpers/mapa-leaflet.js).
 *   MC-4  El padre solo responde al iframe del overlay, no a cualquiera del mismo origen.
 *   MC-5  La aventura del mapa la decide el padre, la elegida: aunque el mensaje de hijo2 traiga otra aventura y
 *         otra URL, se abre `mapa-completo.html` con la elegida (docs/estudio-caminos.md, K-107). Rojo antes que
 *         verde: el padre anterior abría la URL del mensaje.
 *   MC-6  Los números que el padre da por completados salen en rojo, con el rojo del listado de paradas; los demás no.
 *   MC-7  Cada MAPA_COMPLETO.VISIBLE repinta los números con la lista al día: los que entran salen rojos, y los que
 *         dejan de estar, no.
 *   MC-8  Con el padre de verdad, el mapa y el listado de paradas dicen lo mismo: un número sale pintado en el mapa
 *         cuando todas sus filas del listado están completadas, también las de un puente, y en verde los de la parada
 *         actual del listado. Y la numeración interior de los Jardines del Real (v…) no sale entre los completados
 *         (docs/estudio-caminos.md, K-190).
 *   MC-9  Si el padre no puede calcular los números completados, MAPA_COMPLETO.VISIBLE sale sin lista —una vacía diría
 *         «ninguno completado» y el mapa quitaría los colores— y el error queda en el log.
 *   MC-10 El mapa completo dibuja el camino de cada tramo con puntosDelCamino (js/utils.js), la misma definición del camino
 *         que el mapa principal: el inicio, sus waypoints y el fin.
 *   MC-11 Con el padre de verdad, al mapa completo le llega solo lo que pinta (lo que nadie lee no viaja): de cada punto de
 *         la ruta, su sitio —el punto de salida y las paradas, su punto; cada tramo, su camino—, y de cada referencia, su
 *         sitio, su número, su nombre y su foto; todos los puntos de la ruta y todas las referencias. Control: el mapa pinta
 *         la línea de la ruta y un marcador por referencia. Rojo antes que verde: el padre anterior mandaba cada entrada
 *         entera (su id, los nombres de las paradas, sus fotos, los nombres de sus imágenes por idioma…).
 *   MC-12 Los números de la parada actual salen en verde, con el verde del listado de paradas, aunque estén también
 *         completados; los demás completados, en rojo. Rojo antes que verde: el mapa anterior no conocía los actuales.
 */

const { test, expect } = require('@playwright/test');
const path = require('path');
const fs = require('fs');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1 } = require('./helpers/boot');
const { capturarMapaLeaflet, lineasDelFondo } = require('./helpers/mapa-leaflet');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');

test.describe('MC — mapa-completo recibe los datos por mensaje, no por import', () => {

  test('MC-1. Abierto por URL no muestra ruta ni monumentos, y avisa', async ({ page }) => {
    await page.goto('/mapa-completo.html');
    await page.waitForLoadState('networkidle');
    // VENTANA-OBSERVACION: MC-1 comprueba que sin padre NO se pinta nada; hay que dar margen a que se pintara si fuera a pintarse
    await page.waitForTimeout(1500);

    const r = await page.evaluate(() => ({
      marcadores: document.querySelectorAll('.monumento-marker').length,
      mapa: document.querySelectorAll('#map.leaflet-container').length,
      texto: (document.getElementById('map')?.textContent || '').trim(),
    }));

    expect(r.marcadores, 'sin padre no debe pintarse ni un monumento').toBe(0);
    expect(r.mapa, 'ni el mapa, donde va la ruta').toBe(0);
    expect(r.texto, 'debe explicar por qué no hay mapa').toContain('forma parte de la aventura');
  });

  test('MC-2. Abierto por URL no descarga coordenadas-aventuras.js', async ({ page }) => {
    // Se mide con Resource Timing, no con page.route(): en WebKit la interceptación no
    // ve todas las peticiones (ver EI-4 en 49-escalera-espera-imagen.spec.js).
    await page.goto('/mapa-completo.html');
    await page.waitForLoadState('networkidle');
    // VENTANA-OBSERVACION: MC-2 comprueba que NO se descarga coordenadas-aventuras.js; una condición no puede esperar a algo que no ocurre
    await page.waitForTimeout(1000);

    const pedidos = await page.evaluate(() =>
      performance.getEntriesByType('resource')
        .map((e) => e.name)
        .filter((u) => /coordenadas-aventuras\.js/.test(u))
    );

    expect(pedidos, `no debe pedir el fichero de datos: ${pedidos.join(', ')}`).toEqual([]);
  });

  test('MC-3. Con un padre que responde, pinta la ruta y los monumentos', async ({ page }) => {
    // Padre mínimo: solo implementa el lado del protocolo que nos interesa, y lo implementa
    // como lo hace el padre real — tipos de `constants.js` y las coordenadas dentro de
    // `datos`. El bus del mapa acepta a su ventana de arriba, así que no hace falta más.
    await page.route('**/__contenedor-mc.html', (route) => route.fulfill({
      contentType: 'text/html',
      body: `<!DOCTYPE html><html><body>
        <script type="module">
          const m = await import('/js/coordenadas-aventuras.js');
          const { TIPOS_MENSAJE } = await import('/js/constants.js');
          globalThis.addEventListener('message', (ev) => {
            if (ev.data?.tipo !== TIPOS_MENSAJE.MAPA_COMPLETO.SOLICITAR_DATOS) return;
            // Como el padre real: contesta con SU aventura elegida, el mapa no la dice (K-107).
            const c = m.DATOS_AVENTURAS.Aventura1.coordenadas;
            ev.source.postMessage({
              tipo: TIPOS_MENSAJE.MAPA_COMPLETO.DATOS,
              origen: 'padre',
              destino: 'mapa-completo',
              datos: { coordenadas: c },
            }, globalThis.location.origin);
          });
          // El mapa, con la escucha ya puesta: pide sus datos en cuanto arranca, y una petición sin nadie que la escuche se
          // pierde (el padre de verdad escucha desde su arranque).
          const f = document.createElement('iframe');
          f.id = 'f'; f.src = '/mapa-completo.html'; f.style.cssText = 'width:100vw;height:100vh;border:0';
          document.body.appendChild(f);
        <\/script></body></html>`,
    }));

    await page.goto('/__contenedor-mc.html');
    await page.waitForLoadState('networkidle');
    await expect.poll(async () => page.evaluate(() =>
      document.getElementById('f')?.contentDocument?.querySelectorAll('.monumento-marker').length || 0
    ), { timeout: 15000 }).toBeGreaterThan(0);

    const marcadores = await page.evaluate(() => document.getElementById('f').contentDocument.querySelectorAll('.monumento-marker').length);
    expect(marcadores, 'los monumentos de referencia deben aparecer').toBeGreaterThan(0);
    const marco = page.frames().find((f) => f.url().includes('mapa-completo.html'));
    await capturarMapaLeaflet(marco);
    await expect.poll(async () => (await lineasDelFondo(marco))?.lineas.length ?? 0, {
      timeout: 15_000, message: 'y la línea de la ruta, en el fondo del mapa',
    }).toBeGreaterThan(0);
  });

  test('MC-4. Sin mapa abierto, una petición forjada no saca coordenadas de ningún sitio', async ({ page }) => {
    // Antes el padre comprobaba a mano que la petición viniera del iframe del overlay. Ya no
    // hace falta: la respuesta va DIRIGIDA a `mapa-completo`, y ese nombre solo existe en el
    // bus mientras el overlay está abierto. Sin overlay no hay a quién mandárselas, y quien
    // forjó la petición no recibe nada — no porque se le reconozca, sino porque la respuesta
    // nunca fue para él.
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    const logs = [];
    page.on('console', (m) => logs.push(m.text()));
    await gotoAndWaitForFase1(page);

    // Control: sin esto, MC-4 pasaría también si el handler no existiera —y entonces no
    // estaría comprobando la protección, sino la ausencia del mecanismo entero.
    await expect
      .poll(() => page.evaluate(() => globalThis.mensajeria.tieneControlador('MAPA_COMPLETO.SOLICITAR_DATOS')), { timeout: 20_000 })
      .toBe(true);

    const recibidos = await page.evaluate(async () => {
      const vistos = [];
      globalThis.addEventListener('message', (ev) => {
        if (ev.data?.tipo === 'MAPA_COMPLETO.DATOS') vistos.push(ev.data);
      });
      globalThis.postMessage({
        tipo: 'MAPA_COMPLETO.SOLICITAR_DATOS',
        origen: 'intruso',
        datos: {},
      }, globalThis.location.origin);
      await new Promise((r) => setTimeout(r, 600));
      return vistos;
    });

    expect(recibidos, 'la petición forjada no puede recibir coordenadas').toEqual([]);

    const entregas = logs.filter((l) => l.includes('[MAPA_COMPLETO] Enviadas'));
    expect(entregas.length, 'y el padre no puede dar por enviadas unas coordenadas que no salieron').toBe(0);
  });

  test('MC-5. La aventura del mapa completo la decide el padre, no el mensaje', async ({ page }) => {
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
    await expect.poll(() => page.evaluate(() => globalThis.mensajeria.tieneControlador('NAVEGACION.MOSTRAR_MAPA_COMPLETO')), { timeout: 20_000 }).toBe(true);
    const abierto = await page.evaluate(async () => {
      globalThis.aventuraSeleccionada = 'Aventura1';
      const llamadas = [];
      const original = globalThis.mostrarIframeOverlay;
      globalThis.mostrarIframeOverlay = (url, titulo) => { llamadas.push({ url, titulo }); };
      try {
        await globalThis.mensajeria.despacharLocal({
          tipo: globalThis.TIPOS_MENSAJE.NAVEGACION.MOSTRAR_MAPA_COMPLETO,
          datos: { aventura: 'Aventura3', url: 'mapa-completo.html?aventura=Aventura3' },
        });
      } finally { globalThis.mostrarIframeOverlay = original; }
      return llamadas;
    });
    expect(abierto, 'se abre una sola vez').toHaveLength(1);
    expect(abierto[0].url, 'la página del mapa, sin aventura en la URL').toBe('mapa-completo.html');
    expect(abierto[0].titulo, 'con la aventura elegida, no la del mensaje').toContain('Aventura1');
  });

  /**
   * Un contenedor que contesta como el padre: a MAPA_COMPLETO.SOLICITAR_DATOS, las coordenadas de la Aventura1 con su
   * primer número de monumento como completado; y deja `globalThis.__visible(completados, actuales)` para mandar
   * MAPA_COMPLETO.VISIBLE.
   */
  const contenedorConCompletados = (page) => page.route('**/__contenedor-verde.html', (route) => route.fulfill({
    contentType: 'text/html',
    body: `<!DOCTYPE html><html><body>
      <script type="module">
        const m = await import('/js/coordenadas-aventuras.js');
        const { TIPOS_MENSAJE } = await import('/js/constants.js');
        const c = m.DATOS_AVENTURAS.Aventura1.coordenadas;
        const numeros = [...new Set(c.filter((e) => e.tipo === 'referencia').map((e) => String(e.mapa_numero)))];
        globalThis.__caso = { a: numeros[0], b: numeros[1] };
        const mandar = (tipo, datos) => document.getElementById('f').contentWindow.postMessage({ tipo, origen: 'padre', destino: 'mapa-completo', datos }, globalThis.location.origin);
        globalThis.__visible = (numerosCompletados, numerosActuales) => mandar(TIPOS_MENSAJE.MAPA_COMPLETO.VISIBLE, { numerosCompletados, numerosActuales });
        globalThis.addEventListener('message', (ev) => {
          if (ev.data?.tipo !== TIPOS_MENSAJE.MAPA_COMPLETO.SOLICITAR_DATOS) return;
          mandar(TIPOS_MENSAJE.MAPA_COMPLETO.DATOS, { coordenadas: c, numerosCompletados: [globalThis.__caso.a] });
        });
        // El mapa, con la escucha ya puesta: pide sus datos en cuanto arranca, y una petición sin nadie que la escuche se
        // pierde (el padre de verdad escucha desde su arranque).
        const f = document.createElement('iframe');
        f.id = 'f'; f.src = '/mapa-completo.html'; f.style.cssText = 'width:100vw;height:100vh;border:0';
        document.body.appendChild(f);
      <\/script></body></html>`,
  }));

  /** Los números de los círculos con una clase (completado, en rojo; actual, en verde), en el iframe del mapa. */
  const numerosCon = (frame, clase) => frame.evaluate((c) => [...document.querySelectorAll(`.monumento-marker.${c}`)]
    .map((el) => el.textContent.replace('🏛️', '').trim()).sort(), clase);
  const numerosEnRojo = (frame) => numerosCon(frame, 'completado');
  const numerosEnVerde = (frame) => numerosCon(frame, 'actual');

  test('MC-6. Los números que el padre da por completados salen en rojo; los demás no', async ({ page }) => {
    await contenedorConCompletados(page);
    await page.goto('/__contenedor-verde.html');
    await expect.poll(() => page.evaluate(() => document.getElementById('f')?.contentDocument?.querySelectorAll('.monumento-marker').length || 0), { timeout: 15000 }).toBeGreaterThan(1);
    const caso = await page.evaluate(() => globalThis.__caso);
    const frame = page.frame({ url: /mapa-completo\.html/ });
    await expect.poll(() => numerosEnRojo(frame)).toEqual([caso.a]);
    const fondo = await frame.evaluate(() => getComputedStyle(document.querySelector('.monumento-marker.completado')).backgroundImage);
    expect(fondo, 'el rojo de completado, el mismo del listado de paradas').toContain('rgba(255, 77, 77');
  });

  test('MC-7. Cada VISIBLE repinta los números con la lista al día: los que entran, en rojo; los que salen, no', async ({ page }) => {
    await contenedorConCompletados(page);
    await page.goto('/__contenedor-verde.html');
    await expect.poll(() => page.evaluate(() => document.getElementById('f')?.contentDocument?.querySelectorAll('.monumento-marker').length || 0), { timeout: 15000 }).toBeGreaterThan(1);
    const frame = page.frame({ url: /mapa-completo\.html/ });
    const caso = await page.evaluate(() => globalThis.__caso);
    await expect.poll(() => numerosEnRojo(frame)).toEqual([caso.a]);
    await page.evaluate(() => globalThis.__visible([globalThis.__caso.a, globalThis.__caso.b]));
    await expect.poll(() => numerosEnRojo(frame)).toEqual([caso.a, caso.b].sort());
    await page.evaluate(() => globalThis.__visible([globalThis.__caso.b]));
    await expect.poll(() => numerosEnRojo(frame)).toEqual([caso.b]);
  });

  test('MC-8. Con el padre de verdad, el mapa y el listado de paradas dicen lo mismo', async ({ page }) => {
    test.setTimeout(120_000);
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
    await expect.poll(() => page.evaluate(() => globalThis.mensajeria.tieneControlador('NAVEGACION.MOSTRAR_MAPA_COMPLETO')), { timeout: 20_000 }).toBe(true);
    // La Aventura34km a algo más de media ruta: hechos el punto de salida y el 60 % de las paradas, que pasan por sus
    // puentes (números sin parada propia); la última, la actual. Primero el listado.
    const conParada = await page.evaluate(async () => {
      globalThis.aventuraSeleccionada = 'Aventura34km';
      globalThis.idiomaSeleccionado = 'es';
      if (typeof globalThis.__cargarDatosAventuraDiferidos === 'function') await globalThis.__cargarDatosAventuraDiferidos();
      const c = globalThis.__vv_DATOS_AVENTURAS.Aventura34km.coordenadas;
      const puntos = c.filter((e) => e.tipo === 'inicio' || e.tipo === 'parada');
      const hechos = puntos.slice(0, Math.ceil(puntos.length * 0.6)).map((e) => e.id);
      globalThis.estadoPadre.paradasCompletadas = new Map(hechos.map((id) => [id, { completada: true }]));
      await globalThis.mensajeria.despacharLocal({ tipo: globalThis.TIPOS_MENSAJE.PARADAS.LISTADO_TOGGLE, datos: { timestamp: Date.now() } });
      // Los números que lleva alguna parada (o el punto de salida): un verde que no esté aquí es un puente.
      return [...new Set(puntos.flatMap((e) => String(e.mapa_numero ?? '').split(/[,/]|-(?=v)/)))];
    });
    // El listado: un número está completado si lo están todas sus filas (las de la numeración interior no cuentan).
    await expect.poll(() => page.evaluate(() => document.querySelectorAll('#ventana-listado-paradas-padre .listado-parada-fila').length), { timeout: 20_000 }).toBeGreaterThan(100);
    const delListado = await page.evaluate(() => {
      const completado = new Map();
      for (const fila of document.querySelectorAll('#ventana-listado-paradas-padre .listado-parada-fila')) {
        const numeros = (fila.querySelector('.listado-parada-pin')?.textContent || '').replace('📍', '').split('/').filter(Boolean);
        const circulo = fila.querySelector('.listado-parada-circulo');
        const hecha = circulo?.classList.contains('completada') === true || circulo?.classList.contains('actual') === true;
        for (const n of numeros) if (!n.startsWith('v')) completado.set(n, (completado.get(n) ?? true) && hecha);
      }
      // Y los números de la fila actual (la última parada completada), los que van en verde.
      const actual = document.querySelector('#ventana-listado-paradas-padre .listado-parada-circulo.actual')?.closest('.listado-parada-fila');
      const actuales = (actual?.querySelector('.listado-parada-pin')?.textContent || '').replace('📍', '').split('/').filter((n) => n && !n.startsWith('v'));
      return { hechos: [...completado].filter(([, hecho]) => hecho).map(([n]) => n), actuales };
    });
    expect(delListado.actuales.length, 'control: el listado tiene una parada actual con número').toBe(1);
    // Se cierra el listado y se abre el mapa: sus pintados (rojos y verdes) son esos mismos números, entre los que tienen
    // monumento, y sus verdes, los de la parada actual.
    await page.evaluate(async () => {
      await globalThis.mensajeria.despacharLocal({ tipo: globalThis.TIPOS_MENSAJE.PARADAS.LISTADO_TOGGLE, datos: { timestamp: Date.now() } });
      await globalThis.mensajeria.despacharLocal({ tipo: globalThis.TIPOS_MENSAJE.NAVEGACION.MOSTRAR_MAPA_COMPLETO, datos: {} });
    });
    await expect.poll(() => page.frames().some((f) => f.url().includes('mapa-completo.html')), { timeout: 10_000 }).toBe(true);
    const frame = page.frames().find((f) => f.url().includes('mapa-completo.html'));
    await frame.waitForFunction(() => document.querySelectorAll('.monumento-marker').length > 0, null, { timeout: 30_000 });
    const conMonumento = await frame.evaluate(() => [...document.querySelectorAll('.monumento-marker')].map((el) => el.textContent.replace('🏛️', '').trim()));
    const esperado = delListado.hechos.filter((n) => conMonumento.includes(n)).sort();
    expect(esperado.length, 'hay números completados que comparar').toBeGreaterThan(5);
    const pintados = async () => [...await numerosEnRojo(frame), ...await numerosEnVerde(frame)].sort();
    await expect.poll(pintados, { timeout: 20_000 }).toEqual(esperado);
    expect(await numerosEnVerde(frame), 'en verde, los de la parada actual, que tiene monumento').toEqual(delListado.actuales);
    const todos = await pintados();
    expect(todos.some((n) => !conParada.includes(n)), 'entre los pintados, un puente: un número sin parada propia').toBe(true);
    // La numeración interior de los Jardines del Real, con todas sus paradas hechas: ni un v entre los completados.
    const delJardin = await page.evaluate(() => {
      const puntos = globalThis.__vv_DATOS_AVENTURAS.Aventura34km.coordenadas.filter((e) => e.tipo === 'inicio' || e.tipo === 'parada');
      const ultima = puntos.findLastIndex((e) => String(e.mapa_numero).startsWith('v'));
      globalThis.estadoPadre.paradasCompletadas = new Map(puntos.slice(0, ultima + 1).map((e) => [e.id, { completada: true }]));
      return { completados: globalThis._numerosDeMapaCompletados() };
    });
    expect(delJardin.completados.length, 'control: hay completados').toBeGreaterThan(5);
    expect(delJardin.completados.filter((n) => n.startsWith('v')), 'ni un v entre los completados').toEqual([]);
  });

  test('MC-9. Si el padre no puede calcular los números completados, VISIBLE sale sin lista y el error queda en el log', async ({ page }) => {
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    const errores = [];
    page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
    await gotoAndWaitForFase1(page);
    await expect.poll(() => page.evaluate(() => globalThis.mensajeria.tieneControlador('NAVEGACION.MOSTRAR_MAPA_COMPLETO')), { timeout: 20_000 }).toBe(true);
    await page.evaluate(async () => {
      globalThis.aventuraSeleccionada = 'Aventura1';
      globalThis.idiomaSeleccionado = 'es';
      if (typeof globalThis.__cargarDatosAventuraDiferidos === 'function') await globalThis.__cargarDatosAventuraDiferidos();
      globalThis._numerosDeMapaCompletados = () => { throw new Error('lista rota a propósito'); };
      // Lo que el padre manda en cada MAPA_COMPLETO.VISIBLE, sin cambiar el envío.
      globalThis.__visibles = [];
      const enviar = globalThis.mensajeria.enviarMensaje;
      globalThis.mensajeria.enviarMensaje = (m, ...resto) => {
        if (m?.tipo === globalThis.TIPOS_MENSAJE.MAPA_COMPLETO.VISIBLE) globalThis.__visibles.push(m.datos);
        return enviar.call(globalThis.mensajeria, m, ...resto);
      };
      await globalThis.mensajeria.despacharLocal({ tipo: globalThis.TIPOS_MENSAJE.NAVEGACION.MOSTRAR_MAPA_COMPLETO, datos: {} });
    });
    await expect.poll(() => page.evaluate(() => globalThis.__visibles.length), { timeout: 10_000 }).toBe(1);
    const sinLista = await page.evaluate(() => globalThis.__visibles[0] !== undefined && globalThis.__visibles[0].numerosCompletados === undefined);
    expect(sinLista, 'VISIBLE sale, pero sin lista de números completados').toBe(true);
    await expect.poll(() => errores.some((t) => t.includes('[PADRE][MAPA_COMPLETO] Sin los números completados')), { timeout: 5_000 }).toBe(true);
  });

  test('MC-10. El camino de cada tramo, con puntosDelCamino: la definición del mapa principal', () => {
    const fuente = fs.readFileSync(path.join(__dirname, '..', '..', 'mapa-completo.html'), 'utf8');
    expect(fuente, 'importa puntosDelCamino de js/utils.js').toMatch(/import \{[^}]*\bpuntosDelCamino\b[^}]*\} from '\.\/js\/utils\.js';/);
    expect((fuente.match(/puntosDelCamino\(entry\)/g) || []).length, 'y la usa con cada tramo').toBe(1);
    expect(fuente, 'sin recorrer a mano sus waypoints').not.toMatch(/\.waypoints\.forEach/);
  });

  test('MC-11. Al mapa completo le llega solo lo que pinta, y lo pinta', async ({ page }) => {
    test.setTimeout(120_000);
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
    await expect.poll(() => page.evaluate(() => globalThis.mensajeria.tieneControlador('NAVEGACION.MOSTRAR_MAPA_COMPLETO')), { timeout: 20_000 }).toBe(true);
    const enLaTabla = await page.evaluate(async () => {
      globalThis.aventuraSeleccionada = 'Aventura1';
      globalThis.idiomaSeleccionado = 'es';
      await globalThis.__cargarDatosAventuraDiferidos();
      // Lo que el padre manda al mapa completo, sin cambiar el envío (como el CA-6 del spec 233).
      globalThis.__alMapa = null;
      const enviar = globalThis.mensajeria.enviarMensaje;
      globalThis.mensajeria.enviarMensaje = (m, ...resto) => {
        if (m?.tipo === 'MAPA_COMPLETO.DATOS') globalThis.__alMapa = m.datos;
        return enviar.call(globalThis.mensajeria, m, ...resto);
      };
      await globalThis.mensajeria.despacharLocal({ tipo: globalThis.TIPOS_MENSAJE.NAVEGACION.MOSTRAR_MAPA_COMPLETO, datos: {} });
      const tabla = globalThis.__vv_DATOS_AVENTURAS.Aventura1.coordenadas;
      return { ruta: tabla.filter((e) => e.tipo !== 'referencia').length, referencias: tabla.filter((e) => e.tipo === 'referencia').length };
    });
    await expect.poll(() => page.evaluate(() => globalThis.__alMapa !== null), { timeout: 30_000, message: 'el padre contesta al mapa' }).toBe(true);
    const mandado = await page.evaluate(() => globalThis.__alMapa.coordenadas);
    // Lo que lee el mapa de cada entrada (pintarRuta, mapa-completo.html), según su tipo; nada más.
    const LEE = { inicio: ['coordenadas', 'tipo'], parada: ['coordenadas', 'tipo'], tramo: ['fin', 'inicio', 'tipo', 'waypoints'], referencia: ['coordenadas', 'imagen', 'mapa_numero', 'nombre', 'tipo'] };
    const deMas = mandado.filter((e) => Object.keys(e).some((k) => !(LEE[e.tipo] || []).includes(k))).map((e) => `${e.tipo}: ${Object.keys(e).sort().join(', ')}`);
    expect([...new Set(deMas)], 'ninguna entrada lleva lo que el mapa no lee').toEqual([]);
    expect(mandado.filter((e) => e.tipo !== 'referencia').length, 'todos los puntos de la ruta').toBe(enLaTabla.ruta);
    expect(mandado.filter((e) => e.tipo === 'referencia').length, 'y todas las referencias').toBe(enLaTabla.referencias);
    await expect.poll(() => page.frames().some((f) => f.url().includes('mapa-completo.html')), { timeout: 10_000 }).toBe(true);
    const frame = page.frames().find((f) => f.url().includes('mapa-completo.html'));
    await frame.waitForFunction((n) => document.querySelectorAll('.monumento-marker').length === n, enLaTabla.referencias, { timeout: 30_000 });
    await capturarMapaLeaflet(frame);
    await expect.poll(async () => (await lineasDelFondo(frame))?.lineas.length ?? 0, { timeout: 15_000, message: 'control: y la línea de la ruta' }).toBeGreaterThan(0);
  });

  test('MC-12. Los números de la parada actual, en verde aunque estén completados; los demás completados, en rojo', async ({ page }) => {
    await contenedorConCompletados(page);
    await page.goto('/__contenedor-verde.html');
    await expect.poll(() => page.evaluate(() => document.getElementById('f')?.contentDocument?.querySelectorAll('.monumento-marker').length || 0), { timeout: 15000 }).toBeGreaterThan(1);
    const frame = page.frame({ url: /mapa-completo\.html/ });
    const caso = await page.evaluate(() => globalThis.__caso);
    await expect.poll(() => numerosEnRojo(frame)).toEqual([caso.a]);
    await page.evaluate(() => globalThis.__visible([globalThis.__caso.a, globalThis.__caso.b], [globalThis.__caso.b]));
    await expect.poll(() => numerosEnVerde(frame), 'el actual, en verde').toEqual([caso.b]);
    expect(await numerosEnRojo(frame), 'el otro completado, en rojo; el actual, no').toEqual([caso.a]);
    const fondo = await frame.evaluate(() => getComputedStyle(document.querySelector('.monumento-marker.actual')).backgroundImage);
    expect(fondo, 'el verde de la actual, el mismo del listado de paradas').toContain('rgba(76, 175, 80');
  });
});
