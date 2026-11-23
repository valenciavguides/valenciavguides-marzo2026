/**
 * 224 — La llegada la decide hijo2, y la que vale es la de la ficha
 *
 * POR QUE EXISTE
 *
 * La llegada tenía dos detectores, hijo2 y el mapa (js/funciones-mapa.js), cada uno con su ventana de lecturas, y la ficha
 * del elemento la apuntaba con el primero que la diera. La gracia de hijo2 (la de su franja, para quien se aleja de una
 * parada a la que ya ha llegado) miraba la llegada de su propio detector, que no se guarda: tras recargar la app con la
 * llegada en la ficha, alejarse a 30 m apagaba el audio al instante. Y el cartel «Ha llegado» del inicio lo sacaba el
 * mapa con su propio apunte, que una recarga pone a cero.
 *
 * Ahora la llegada la decide hijo2, y nadie más; el padre la apunta en la ficha, que se guarda, y le dice a hijo2 lo que
 * dice la ficha: al activar el elemento, en su cambio de parada, y cuando la llegada entra en ella, en un
 * NAVEGACION.ACTUALIZAR_ESTADO con `llegada`. La gracia de hijo2 mira esa. El cartel «Ha llegado» del inicio sale cuando
 * su llegada entra en la ficha: una vez por punto.
 *
 *   LH-1  Sin hijo2, las lecturas en la parada no dan la llegada: la ficha no la tiene (el mapa mide, y nada más).
 *   LH-2  Con hijo2, el cambio de parada le dice que la ficha aún no tiene la llegada; al llegar, la ficha la tiene y el
 *         padre se lo dice a hijo2.
 *   LH-3  Tras recargar con la llegada en la ficha, una lectura a 30 m no da el fuera de rango ni apaga el audio: corre la
 *         gracia de la franja «fuera».
 *   LH-4  Control: tras recargar sin la llegada, la misma lectura a 30 m da el fuera de rango (antes de llegar a una
 *         parada no hay gracia).
 *   LH-5  «Ha llegado» del inicio sale con la primera llegada, y tras recargar con ella en la ficha no vuelve a salir,
 *         aunque hijo2 la vuelva a dar.
 *
 * Por los caminos reales: el padre con sus hijos en AVENTURA, las lecturas por el mapa (como el spec 207) y la recarga con
 * su diálogo de reanudación (como el spec 124). LH-1 deja al padre en AVENTURA sin cargar los hijos, con el mismo atajo
 * del arnés que los specs 13 y 21.
 *
 * ROJO ANTES QUE VERDE: con los dos detectores caen LH-1 (el del mapa da la llegada), LH-2 (el padre no le dice nada a
 * hijo2), LH-3 (la gracia mira la llegada de hijo2, perdida en la recarga) y LH-5 (el mapa saca el cartel otra vez, con su
 * apunte a cero); LH-4 pasa antes y después.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, cargarHijosDelPadre } = require('./helpers/boot');

const MAPLIBRE_STUB = path.join(__dirname, 'helpers/maplibre-stub.js');
// Dos puntos reales de la Aventura1 (js/aventuras-ID-padre.js y js/coordenadas-aventuras.js), con audio y con reto: una
// parada y el inicio.
const PARADA = { id: 'Av1-P-1', clave: 'padre-P1', lat: 39.47959, lng: -0.37583 };
const INICIO = { id: 'Av1-P-0', clave: 'padre-P0', lat: 39.47876, lng: -0.37626 };
const R = 6371000; // el radio de la Tierra de calcularDistancia (js/utils.js)
const alNorte = (p, metros) => ({ lat: p.lat + (metros / R) * (180 / Math.PI), lng: p.lng });

/** Una lectura del GPS por el mismo sitio por el que entra la del sensor. */
const lectura = (page, p) => page.evaluate((x) => globalThis.funcionesMapa.procesarPosicionGPSParaAventura({ coords: { latitude: x.lat, longitude: x.lng, accuracy: 5 } }), p);
const activar = async (page, id) => {
  const r = await page.evaluate((i) => globalThis.mensajeria.despacharLocal({ tipo: 'NAVEGACION.CAMBIO_PARADA', datos: { idPunto: i } }), id);
  expect(r?.exito, `el punto ${id} tiene que activarse: ${JSON.stringify(r)}`).toBe(true);
};
const fichaDe = (page, p) => page.evaluate((c) => {
  const f = globalThis.estadoPadre?.pendingCompleciones?.[c];
  return f ? { llegada: f.llegada, audio: f.audio, reto: f.reto } : null;
}, p.clave);
const audioApagado = (page) => page.evaluate(() => document.getElementById('audio-main-toggle-btn')?.disabled ?? null);
const retosApagado = (page) => page.evaluate(() => {
  const b = document.getElementById('hijo3')?.contentDocument?.getElementById('retosBtn');
  // De fábrica no lleva opacidad en línea: sin ella, el padre todavía no le ha mandado su estado.
  return b && b.style.opacity !== '' ? b.disabled : null;
});
const hijosListos = (page) => page.waitForFunction(
  () => ['hijo2', 'hijo3', 'hijo4'].every((h) => globalThis.estadoPadre?.hijosInicializados?.has(h)),
  null, { timeout: 90_000 },
);

/** El padre real con sus hijos reales, en AVENTURA, sin ningún punto activado todavía. */
async function prepararPadreConHijos(page) {
  await page.evaluate(async () => {
    globalThis.aventuraSeleccionada = 'Aventura1';
    globalThis.idiomaSeleccionado = 'es';
    if (typeof globalThis.__cargarDatosAventuraDiferidos === 'function') await globalThis.__cargarDatosAventuraDiferidos();
    if (!globalThis.AVENTURA_PARADAS?.length) {
      const coords = globalThis.__vv_DATOS_AVENTURAS?.Aventura1?.['coordenadas-hijo2.html']?.coordenadas;
      if (coords?.length) globalThis.AVENTURA_PARADAS = coords;
    }
  });
  await cargarHijosDelPadre(page);
  await hijosListos(page);
  await page.evaluate(() => globalThis.mensajeria.despacharLocal({ tipo: 'SISTEMA.CAMBIO_MODO', datos: { modo: 'aventura' } }));
  await expect.poll(() => page.evaluate(() => globalThis.estadoPadre.modo?.actual), { timeout: 15_000 }).toBe('aventura');
}

/** Lo que hijo2 oye del padre (el cambio de parada y el estado) y lo que el padre oye de hijo2 (la llegada y el rango). */
async function ponerOidos(page) {
  await page.evaluate(() => {
    const h2 = document.getElementById('hijo2').contentWindow;
    h2.__delPadre = [];
    h2.addEventListener('message', (e) => {
      if (e.source === h2.parent && /^NAVEGACION\.(CAMBIO_PARADA|ACTUALIZAR_ESTADO)$/.test(e.data?.tipo)) h2.__delPadre.push({ tipo: e.data.tipo, datos: e.data.datos ?? null });
    });
    globalThis.__deHijo2 = [];
    globalThis.addEventListener('message', (e) => {
      if (e.data?.origen === 'hijo2' && /^NAVEGACION\.(LLEGADA_DETECTADA|USUARIO_FUERA_RANGO|GPS\.RESTRINGIDO)$/.test(e.data?.tipo)) globalThis.__deHijo2.push({ tipo: e.data.tipo, datos: e.data.datos ?? null });
    });
  });
}
const oyeHijo2 = (page, tipo) => page.evaluate((t) => (document.getElementById('hijo2').contentWindow.__delPadre || []).filter((m) => m.tipo === t).map((m) => m.datos), tipo);
const oyeElPadre = (page, tipo) => page.evaluate((t) => (globalThis.__deHijo2 || []).filter((m) => m.tipo === t).map((m) => m.datos), tipo);

/** Los carteles que se crean desde que se llama, por su id (cada uno se cierra solo a los 10 s y otro puede taparlo antes). */
async function contarCarteles(page) {
  await page.evaluate(() => {
    globalThis.__e2eCarteles = [];
    new MutationObserver((cambios) => {
      for (const c of cambios) for (const n of c.addedNodes) if (n.id && n.id.startsWith('cartel-')) globalThis.__e2eCarteles.push(n.id);
    }).observe(document.body, { childList: true });
  });
}
const carteles = (page) => page.evaluate(() => [...(globalThis.__e2eCarteles || [])]);

/** Una lectura en el punto por vuelta, hasta que la llegada consta en su ficha. */
async function llegar(page, p) {
  await expect.poll(async () => { await lectura(page, p); return (await fichaDe(page, p))?.llegada; },
    { timeout: 15_000, intervals: [300], message: `la llegada a ${p.id} consta en su ficha` }).toBe(true);
}

/**
 * Recarga la página y reanuda por el diálogo real, como el spec 124. `vv_progreso` es el que ha escrito el padre;
 * `vv_aventura_iniciada` lo escribe la activación real al entrar en la aventura (P16), que estos tests no recorren: se pone
 * aquí con esa misma forma.
 */
async function recargarYReanudar(page, p) {
  await page.evaluate(() => {
    localStorage.setItem('vv_aventura_iniciada', JSON.stringify({ aventura: 'Aventura1', idioma: 'es', modo: 'aventura', dev: false, timestamp: Date.now() }));
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#btn-continuar-aventura', { timeout: 60_000 });
  await page.evaluate(() => document.getElementById('btn-continuar-aventura').click());
  await hijosListos(page);
  await expect.poll(() => page.evaluate(() => globalThis._idDelElementoActual?.() ?? null), { timeout: 60_000, message: 'la reanudación restaura el punto' }).toBe(p.id);
  await expect.poll(async () => (await fichaDe(page, p)) !== null, { timeout: 30_000, message: 'la reanudación activa el punto: su ficha existe' }).toBe(true);
  await expect.poll(() => retosApagado(page), { timeout: 30_000, message: 'la activación ha terminado: hijo3 tiene el estado de su botón de retos' }).not.toBeNull();
}

test.describe('LH — La llegada la decide hijo2, y la que vale es la de la ficha', () => {
  test.beforeEach(async ({ page, context }) => {
    // Antes del goto: sin esto, el watchPosition real que arranca al entrar en AVENTURA se queda colgado en Firefox. El
    // sensor emulado está a 30 m de la parada: lo que mande no da ninguna llegada que el caso no haya buscado.
    await context.grantPermissions(['geolocation']);
    const lejos = alNorte(PARADA, 30);
    await context.setGeolocation({ latitude: lejos.lat, longitude: lejos.lng });
    await page.addInitScript({ path: MAPLIBRE_STUB });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
  });

  test('LH-1. Sin hijo2, las lecturas en la parada no dan la llegada', async ({ page }) => {
    const prep = await page.evaluate(async (p) => {
      globalThis.aventuraSeleccionada = 'Aventura1';
      globalThis.idiomaSeleccionado = 'es';
      await globalThis.__cargarDatosAventuraDiferidos();
      globalThis.AVENTURA_PARADAS = globalThis.__vv_DATOS_AVENTURAS?.Aventura1?.['coordenadas-hijo2.html']?.coordenadas || [];
      const fm = globalThis.funcionesMapa;
      fm.sincronizarModoMapa('aventura');
      fm.limpiarPorEstado({ modo: 'aventura', resetCompleto: true });
      fm.limpiarPorEstado({ modo: 'aventura', paradaActual: p.id });
      // El padre en AVENTURA con la parada como elemento actual, el mismo atajo del arnés que los specs 13 y 21.
      const { DATOS_PADRE } = await import('/js/aventuras-ID-padre.js');
      if (!globalThis.estadoPadre.modo) globalThis.estadoPadre.modo = {};
      globalThis.estadoPadre.modo.actual = 'aventura';
      globalThis.estadoPadre.elementoActual = DATOS_PADRE.Aventura1.es.elementosIDpadre.find((e) => e.parada_id === p.id) || null;
      return { paradas: globalThis.AVENTURA_PARADAS.length, elemento: globalThis._idDelElementoActual?.() ?? null, hijo2: globalThis.estadoPadre.hijosInicializados?.has('hijo2') === true };
    }, PARADA);
    expect(!(prep.paradas > 0) || prep.elemento !== PARADA.id || prep.hijo2, `precondición: los datos, la parada como elemento actual y sin hijo2: ${JSON.stringify(prep)}`).toBe(false);

    const logs = [];
    page.on('console', (m) => logs.push(m.text()));
    for (let i = 0; i < 4; i++) await lectura(page, PARADA);
    // VENTANA-OBSERVACION: que una llegada NO llega no admite poll; las cuatro lecturas ya están dadas
    await page.waitForTimeout(1_000);
    expect(logs.some((l) => l.includes(`Distancia a ${PARADA.id}: 0m`)), 'control: el mapa mide la parada a 0 m').toBe(true);
    expect((await fichaDe(page, PARADA))?.llegada ?? null, 'sin hijo2 no hay quien dé la llegada: la ficha no la tiene').not.toBe(true);
  });

  test('LH-2. Con hijo2, el cambio de parada lleva la llegada de la ficha, y al llegar el padre se la dice', async ({ page }) => {
    await prepararPadreConHijos(page);
    await ponerOidos(page);
    await activar(page, PARADA.id);
    await expect.poll(async () => (await oyeHijo2(page, 'NAVEGACION.CAMBIO_PARADA')).filter((d) => d?.idPunto === PARADA.id).at(-1)?.llegada,
      { timeout: 10_000, message: 'el cambio de parada le dice a hijo2 que la ficha aún no tiene la llegada' }).toBe(false);

    await llegar(page, PARADA);
    await expect.poll(async () => (await oyeHijo2(page, 'NAVEGACION.ACTUALIZAR_ESTADO')).filter((d) => typeof d?.llegada === 'boolean').at(-1) ?? null,
      { timeout: 10_000, message: 'con la llegada en la ficha, el padre se lo dice a hijo2' }).toMatchObject({ idPunto: PARADA.id, llegada: true });
  });

  test('LH-3. Tras recargar con la llegada en la ficha, a 30 m corre la gracia: ni fuera de rango ni audio apagado', async ({ page }) => {
    test.setTimeout(180_000);
    await prepararPadreConHijos(page);
    await activar(page, PARADA.id);
    await llegar(page, PARADA);

    await recargarYReanudar(page, PARADA);
    expect((await fichaDe(page, PARADA))?.llegada, 'la ficha vuelve con la llegada').toBe(true);
    await expect.poll(() => audioApagado(page), { timeout: 15_000, message: 'precondición: el audio está encendido tras reanudar' }).toBe(false);
    await ponerOidos(page);

    await expect.poll(async () => { await lectura(page, alNorte(PARADA, 30)); return (await oyeElPadre(page, 'NAVEGACION.GPS.RESTRINGIDO')).filter((d) => d?.idPunto === PARADA.id).at(-1)?.franja ?? null; },
      { timeout: 15_000, intervals: [300], message: 'control: hijo2 mide la lectura a 30 m fuera del radio, en la franja «fuera»' }).toBe('fuera');
    // VENTANA-OBSERVACION: que el fuera de rango NO llega no admite poll; hijo2 ya ha juzgado la lectura (la franja de arriba)
    await page.waitForTimeout(1_000);
    expect(await oyeElPadre(page, 'NAVEGACION.USUARIO_FUERA_RANGO'), 'con la llegada en la ficha, la gracia de «fuera» corre: sin fuera de rango').toEqual([]);
    expect(await page.evaluate(() => globalThis.estadoPadre.usuarioFueraRango?.activo === true), 'el padre no apunta fuera de rango').toBe(false);
    expect(await audioApagado(page), 'y el audio sigue encendido').toBe(false);
  });

  test('LH-4. Control: tras recargar sin la llegada, a 30 m hay fuera de rango', async ({ page }) => {
    test.setTimeout(180_000);
    await prepararPadreConHijos(page);
    await activar(page, PARADA.id);
    await expect.poll(() => fichaDe(page, PARADA), { timeout: 10_000, message: 'la parada activada tiene su ficha, sin la llegada' }).toMatchObject({ llegada: false });

    await recargarYReanudar(page, PARADA);
    expect((await fichaDe(page, PARADA))?.llegada, 'la ficha vuelve sin la llegada').toBe(false);
    await ponerOidos(page);

    await expect.poll(async () => { await lectura(page, alNorte(PARADA, 30)); return (await oyeElPadre(page, 'NAVEGACION.USUARIO_FUERA_RANGO')).filter((d) => d?.idPunto === PARADA.id).length; },
      { timeout: 15_000, intervals: [300], message: 'sin la llegada, a 30 m de una parada no hay gracia: fuera de rango' }).toBeGreaterThan(0);
    await expect.poll(() => page.evaluate(() => globalThis.estadoPadre.usuarioFueraRango?.activo === true), { timeout: 10_000, message: 'el padre lo apunta' }).toBe(true);
  });

  test('LH-5. «Ha llegado» del inicio sale una vez: tras recargar con su llegada en la ficha no vuelve a salir', async ({ page }) => {
    test.setTimeout(180_000);
    await prepararPadreConHijos(page);
    await contarCarteles(page);
    await activar(page, INICIO.id);
    await llegar(page, INICIO);
    await expect.poll(() => carteles(page), { timeout: 10_000, message: 'control: la primera llegada al inicio saca «Ha llegado»' }).toContain('cartel-llegada-parada');

    await recargarYReanudar(page, INICIO);
    expect((await fichaDe(page, INICIO))?.llegada, 'la ficha del inicio vuelve con la llegada').toBe(true);
    await contarCarteles(page);
    await ponerOidos(page);
    await expect.poll(async () => { await lectura(page, INICIO); return (await oyeElPadre(page, 'NAVEGACION.LLEGADA_DETECTADA')).filter((d) => d?.idPunto === INICIO.id).length; },
      { timeout: 15_000, intervals: [300], message: 'control: tras la recarga, hijo2 vuelve a dar la llegada al inicio' }).toBeGreaterThan(0);
    // VENTANA-OBSERVACION: que un cartel NO sale no admite poll; la espera máxima de un cartel al audio (2 s) y margen
    await page.waitForTimeout(2_500);
    expect(await carteles(page), 'la llegada ya estaba en la ficha: «Ha llegado» no sale otra vez').not.toContain('cartel-llegada-parada');
  });
});
