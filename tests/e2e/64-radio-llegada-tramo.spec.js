/**
 * 64 — La llegada se declara con el círculo de 15 m, también en tramos
 *
 * POR QUE EXISTE
 *
 * `calcularToleranciaGPS()` resolvia TRES decisiones con un solo numero: revelar el
 * trazado, avisar de "fuera de rango" y declarar la llegada. Las tres quieren cosas
 * opuestas — contra el ruido del GPS urbano interesa un radio GRANDE; para declarar una
 * llegada interesa PEQUENO. Con un unico valor, la llegada pagaba el radio del ruido: en
 * un tramo se daba por llegado a 35 m o mas, que en el centro historico de Valencia es al
 * otro lado de la manzana.
 *
 * 15 m no es un numero nuevo: es el radio del circulo naranja que la app YA dibuja
 * alrededor del usuario en AVENTURA y que su propio codigo llama "zona de activacion de
 * parada". Ese circulo es el contrato visible: si la diana esta dentro, ha llegado. Con
 * 35 m la app decia "ha llegado" con la diana fuera del circulo que el usuario mira.
 *
 * `calcularToleranciaGPS()` conserva su valor dinamico y sus otros dos trabajos. La llegada la declara hijo2, con los dos
 * numeros que le manda el mapa en cada lectura: `radioLlegada` para la llegada, `toleranciaGPS` para los botones y el
 * fuera de rango.
 *
 * ROJO ANTES QUE VERDE: RL-1 falla si el radio deja de ser 15 o la tolerancia de un tramo deja de ser dinamica; RL-2, si
 * hijo2 declara la llegada a un tramo con `toleranciaGPS` en vez de con `radioLlegada`; RL-3, si el mapa deja de enviar
 * `radioLlegada`.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const path = require('path');
const { injectInitSpy, stubCDNResources, gotoAndWaitForFase1, abrirHijoEnMarco, enviarAlHijo, recibidosPorElMarco } = require('./helpers/boot');

/** Un tramo cuyos waypoints estan MUY separados: su toleranciaGPS sube muy por encima de 15. */
const TRAMO_ANCHO = {
  id: 'TEST-TR-ancho',
  tipo: 'tramo',
  inicio: { lat: 39.47500, lng: -0.37500 },
  waypoints: [{ lat: 39.47600, lng: -0.37500 }, { lat: 39.47800, lng: -0.37500 }],
  fin: { lat: 39.47900, lng: -0.37500 },
};

test.describe('RL — El radio de llegada es 15 m en paradas y en tramos', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript({ path: path.join(__dirname, 'helpers/maplibre-stub.js') });
    await injectInitSpy(page);
    await stubCDNResources(page);
    await gotoAndWaitForFase1(page);
  });

  test('RL-1. La tolerancia de un tramo sigue siendo grande, pero su radio de llegada es 15', async ({ page }) => {
    const r = await page.evaluate(async (tramo) => {
      const fm = await import('./js/funciones-mapa.js');
      return {
        // El valor dinamico NO se toca: lo siguen usando botones y fuera-de-rango.
        tolerancia: fm.calcularToleranciaGPS(tramo),
        radio: fm.radioLlegada(),
      };
    }, TRAMO_ANCHO);

    // Si el modulo no expone estas funciones, el test no puede afirmar nada: que se vea.
    expect(r.tolerancia, 'calcularToleranciaGPS debe seguir existiendo y ser dinamica').not.toBeNull();
    expect(r.radio, 'radioLlegada debe existir').not.toBeNull();
    expect(r.tolerancia, 'un tramo ancho debe tener tolerancia muy por encima de 15').toBeGreaterThan(35);
    expect(r.radio, 'el radio de llegada es el del circulo naranja').toBe(15);
  });

  test('RL-3. El mapa manda los DOS numeros a hijo2, y son distintos en un tramo', async ({ page }) => {
    // hijo2 necesita `radioLlegada` para declarar la llegada, y `toleranciaGPS` para los botones. Si solo llegara uno,
    // hijo2 declararia la llegada a un tramo con el radio del ruido.
    // Se afirma el CONTRATO del payload leyendo el fuente servido: forzar una lectura GPS
    // real para capturar el mensaje exigiria permisos de geolocalizacion y un watch vivo
    // (ver la nota de Firefox en las memorias del proyecto), y lo que se rompe si alguien
    // quita el campo es literalmente esta linea.
    const contrato = await page.evaluate(async () => {
      const txt = await (await fetch('./js/funciones-mapa.js')).text();
      const bloque = txt.slice(txt.indexOf('NAVEGACION.ACTUALIZAR_ESTADO'));
      return {
        mandaTolerancia: /toleranciaGPS:\s*toleranciaGPS/.test(bloque),
        mandaRadio: /radioLlegada:\s*radioLlegada\(\)/.test(bloque),
      };
    });
    expect(contrato.mandaTolerancia, 'toleranciaGPS sigue viajando para los botones').toBe(true);
    expect(contrato.mandaRadio, 'radioLlegada debe viajar para la llegada que declara hijo2').toBe(true);
  });
});

// hijo2 se abre DENTRO de helpers/marco-vacio.html, que le hace de padre (ver abrirHijoEnMarco en helpers/boot.js): las
// lecturas le llegan como se las manda el mapa, y lo que declara queda en lo que recibe el marco.
test.describe('RL — hijo2 declara la llegada a un tramo con el radio de 15 m', () => {
  const enviarAHijo2 = (page, tipo, datos) => enviarAlHijo(page, { tipo, origen: 'padre', destino: 'hijo2', datos: { ...datos, timestamp: Date.now() } });
  const llegadas = async (page) => (await recibidosPorElMarco(page)).filter((m) => m.tipo === 'NAVEGACION.LLEGADA_DETECTADA').length;

  test('RL-2. A 30 m del fin de un tramo NO se ha llegado; a 10 m sí', async ({ page }) => {
    const logs = [];
    page.on('console', (m) => logs.push(m.text()));
    await abrirHijoEnMarco(page, 'coordenadas-hijo2.html');
    const efectuados = async () => (await recibidosPorElMarco(page)).filter((m) => m.tipo === 'SISTEMA.CAMBIO_MODO_EFECTUADO').length;
    await enviarAHijo2(page, 'SISTEMA.CAMBIO_MODO', { modo: 'aventura' });
    await expect.poll(efectuados, { message: 'hijo2 entra en AVENTURA' }).toBe(1);
    await enviarAHijo2(page, 'NAVEGACION.CAMBIO_PARADA', { idPunto: TRAMO_ANCHO.id, tipo: 'tramo', llegada: false });
    // hijo2 dice en su log que ha tomado el elemento, después de tomarlo: desde ahí mide las lecturas contra el tramo.
    await expect.poll(() => logs.some((l) => l.includes(`[hijo2][CAMBIO_PARADA] parada=${TRAMO_ANCHO.id} tipo=tramo`)),
      { message: 'hijo2 toma el tramo' }).toBe(true);

    // Cada lectura como la manda el mapa: la tolerancia del tramo ancho (muy por encima de 35) y el radio de llegada, 15.
    const lectura = (metros) => enviarAHijo2(page, 'NAVEGACION.ACTUALIZAR_ESTADO', {
      idPunto: TRAMO_ANCHO.id, tipoParada: 'tramo', distanciaAlDestino: metros, distanciaAlCamino: 0,
      recorridoSuficiente: true, toleranciaGPS: 120, radioLlegada: 15, fiable: true,
    });
    for (let i = 0; i < 4; i++) await lectura(30);
    // VENTANA-OBSERVACION: que una llegada NO llega no admite poll; hijo2 juzga cada lectura al recibirla
    await page.waitForTimeout(500);
    // Este es el caso del usuario: el trazado dice que has llegado y estas a media manzana.
    expect(await llegadas(page), 'a 30 m la diana esta FUERA del circulo naranja: no es una llegada, aunque la tolerancia del tramo la abarque').toBe(0);

    for (let i = 0; i < 2; i++) await lectura(10);
    await expect.poll(() => llegadas(page), { message: 'a 10 m la diana esta dentro del circulo' }).toBeGreaterThan(0);
  });
});
