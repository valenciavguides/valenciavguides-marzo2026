/**
 * 79 — El contrato del bus único (js/mensajeria.js)
 *
 * POR QUE EXISTE
 *
 * La app va a pasar a un solo bus para todos los frames: padre, hijos y nietos
 * Este spec fija su contrato ANTES de
 * construirlo, con el bus real y nada de la app: el arnés de tests/e2e/fixtures/bus monta
 * padre → hijo → nieto, un iframe intruso sin registrar y tres iframes mudos que no contestan
 * al latido: uno que ya hizo el apretón de manos, uno que nunca lo hace y uno sin supervisar.
 *
 * Cada test mide desde el lado que falla por el motivo que describe, no por otro fallo que se
 * le cruce: por ejemplo, el acuse se prueba del padre al hijo, porque del hijo al padre fallaría
 * antes por no saber subir.
 *
 *   BC-0   Control: el arnés monta con el bus real y la jerarquía correcta.
 *   BC-1   Envío arriba, abajo y "a todos" (que no sube ni llega a los nietos).
 *   BC-2   Fuente: un iframe sin registrar no llega a ningún handler; el propio frame sí.
 *   BC-3   Un mensaje sin `origen` se descarta y se avisa.
 *   BC-4   Acuse: resuelve con valor, con undefined y con un { exito:false } devuelto; rechaza
 *          diciendo por qué ('fallo-handler', 'sin-respuesta', 'no-enviado').
 *   BC-5   Sin handler no se contesta: el emisor agota su plazo, y se avisa.
 *   BC-6   Registrar un tipo dos veces es un error ruidoso y se queda el primero.
 *   BC-7   Un frame sin padre ni iframes no envía, no espera y lo avisa una sola vez.
 *   BC-8   desregistrarIframe: ni se le envía ni se aceptan sus mensajes.
 *   BC-9   La fila de un tipo sobrevive a un fallo sin objeto de error.
 *   BC-10  despacharLocal pasa por la misma fila que los mensajes que llegan.
 *   BC-11  Un error sin capturar en el nieto llega al padre, con el nombre del nieto.
 *   BC-12a El latido llega a los supervisados que ya hicieron el apretón de manos, y a nadie más.
 *   BC-12b Un iframe listo que deja de contestar se recarga tras tres latidos; la consola dice cuál y por qué.
 *   BC-12c El reloj es uno y no se puede parar ni adelantar.
 *   BC-12d Un iframe que no hace el apretón no recibe latidos: se recarga al agotarse su gracia.
 *   BC-12e Cada recarga seguida duplica la gracia, hasta 4×, y no más.
 *   BC-12f La respuesta sana devuelve al hijo a la gracia base; la que contesta a un latido de antes de su recarga, no.
 *   BC-12g Al volver la red, el iframe que ya falló se reintenta al momento, sin contar como recarga seguida.
 *   BC-12h Al volver la red no se reintenta a quien todavía no ha fallado.
 *   BC-12i La respuesta al latido, la misma en todos (`{ latido, timestamp, sano, problemas }`): quien contesta pero no está
 *          entero (una pieza de su montaje no está) se recarga a los tres latidos, y la consola dice qué le falta; el
 *          entero, no (estudio K-70 y K-198).
 *   BC-12j El latido y lo que falta los atiende el bus: registrar un handler propio para ellos es un error ruidoso y no se registra.
 *   BC-12k Sin el montaje entero no se dice «preparado» (HIJO_PREPARADO), y la consola dice qué falta; entero, sí.
 *   BC-12l Cada botón que se conecta en el HTML (`onclick="…"`) tiene que llamar a una función que existe, o el frame no
 *          está entero; un atributo que no se puede comprobar así se avisa una vez y no cuenta.
 *   BC-15  El `origen` lo pone el bus: el que pasa quien envía se ignora (enviarMensaje y
 *          despacharLocal).
 *   BC-16  Al recibir de un iframe registrado, su `origen` tiene que ser su nombre de registro:
 *          si dice ser otro, se descarta y se avisa.
 *   BC-17  Un frame con el bus importado pero sin inicializar no envía: saldría sin `origen`.
 *   BC-18  Un frame no se envía nada a sí mismo por `enviarMensaje` (tampoco el padre a 'padre'):
 *          no sale y avisa. Para eso está `despacharLocal`.
 *   BC-19  Un envío sin `destino` (undefined/null) no sale y avisa: nunca fue lo mismo que
 *          `'broadcast'`, aunque antes se confundían.
 *   BC-20  `destino: 'todos'` ya no es sinónimo de `'broadcast'`: se descarta como destino
 *          desconocido.
 *
 * ROJO ANTES QUE VERDE: con el bus de antes de la unificación falla todo salvo BC-0.
 */
'use strict';

const { test, expect } = require('@playwright/test');

const ARNES = '/tests/e2e/fixtures/bus/padre.html';

async function montar(page) {
  const logs = [];
  page.on('console', (m) => logs.push({ tipo: m.type(), texto: m.text() }));
  await page.goto(ARNES);
  await page.waitForFunction(() => {
    const hijo = document.getElementById('hijo')?.contentWindow;
    const nieto = hijo?.document?.getElementById('nieto')?.contentWindow;
    return globalThis.__arnesListo === true && hijo?.__arnesListo === true && nieto?.__arnesListo === true
      && document.getElementById('intruso')?.contentWindow?.__arnesListo === true;
  }, null, { timeout: 15_000 });
  const frame = (nombre) => page.frames().find((f) => f.name() === nombre);
  return { logs, padre: page.mainFrame(), hijo: frame('hijo'), nieto: frame('nieto'), intruso: frame('intruso') };
}

/** Registra en `frame`, por el bus, un handler que apunta lo que recibe y devuelve `respuesta`. */
const escuchar = (frame, tipo, respuesta) => frame.evaluate(async ([t, r]) => {
  globalThis.__arnes.recibidos[t] = [];
  return globalThis.mensajeria.registrarControlador(t, (m) => {
    globalThis.__arnes.recibidos[t].push({ origen: m.origen, datos: m.datos });
    return r;
  });
}, [tipo, respuesta]);
const recibidos = (frame, tipo) => frame.evaluate((t) => globalThis.__arnes.recibidos[t] || [], tipo);
const enviar = (frame, mensaje) => frame.evaluate((m) => globalThis.mensajeria.enviarMensaje(m), mensaje);
const conAcuse = (frame, mensaje) => frame.evaluate(async (m) => {
  const t0 = Date.now();
  try {
    const valor = await globalThis.mensajeria.enviarMensajeConConfirmacion(m);
    return { ok: true, valor, ms: Date.now() - t0 };
  } catch (e) {
    return { ok: false, motivo: e && e.motivo, mensaje: e && e.message, ms: Date.now() - t0 };
  }
}, mensaje);
const avisos = (logs, patron) => logs.filter((l) => (l.tipo === 'warning' || l.tipo === 'error') && patron.test(l.texto));

/** Latidos que ha recibido un iframe mudo del arnés: mudo.html los apunta en localStorage, que sobrevive a las recargas. */
const latidosDe = (padre, id) => padre.evaluate((i) => Number(localStorage.getItem(`latidos:${i}`) || 0), id);
/** Instantes (Date.now) de cada carga de un iframe del arnés. */
const cargasDe = (padre, id) => padre.evaluate((i) => [...globalThis.__arnes.cargasT[i]], id);
/** Recargas seguidas que lleva un iframe registrado, tal como las cuenta el bus. */
const recargasDe = (padre, id) => padre.evaluate((i) => globalThis.mensajeria.getIframesRegistrados().get(i)?.recargas ?? null, id);

/**
 * Cargas de cada iframe del arnés una vez que dejan de subir. Insertar un iframe dispara dos (la página en blanco
 * y la real), sin que nada lo recargue: la cuenta base tiene que tomarse cuando ya no suben. Que el número sea 2
 * no se da por supuesto: se mira que deje de moverse.
 */
async function cargasEstables(page, padre) {
  await page.waitForFunction(() => Object.values(globalThis.__arnes.cargas).every((n) => n >= 1), null, { timeout: 5_000 });
  let anterior = -1;
  await expect.poll(async () => {
    const ahora = await padre.evaluate(() => Object.values(globalThis.__arnes.cargas).reduce((a, b) => a + b, 0));
    const quieto = ahora === anterior;
    anterior = ahora;
    return quieto;
  }, { timeout: 10_000, intervals: [250] }).toBe(true);
  return padre.evaluate(() => ({ ...globalThis.__arnes.cargas }));
}

/**
 * Arranca la supervisión con la gracia de arranque medida desde ahora: vuelve a registrar el iframe que no hace el
 * apretón, que reinicia su reloj de carga (al montar el arnés ya lleva registrado más tiempo que la gracia de
 * estos tests, y la primera vuelta lo recargaría de inmediato). Devuelve el instante del arranque.
 */
const arrancarSupervision = (padre, intervalo) => padre.evaluate((ms) => {
  globalThis.mensajeria.registrarIframe('mudo-arranque', document.getElementById('mudo-arranque'), { supervisado: true });
  const t0 = Date.now();
  globalThis.mensajeria.iniciarHeartbeat(ms);
  return t0;
}, intervalo);

test.describe('BC — Contrato del bus único', () => {
  test('BC-0. Control: el arnés monta con el bus real y la jerarquía correcta', async ({ page }) => {
    const { padre } = await montar(page);
    const r = await padre.evaluate(() => {
      const hijo = document.getElementById('hijo').contentWindow;
      const nieto = hijo.document.getElementById('nieto').contentWindow;
      return {
        buses: [globalThis, hijo, nieto].map((w) => typeof w.mensajeria?.enviarMensaje),
        intrusoSinBus: document.getElementById('intruso').contentWindow.mensajeria === undefined,
        nietoCuelgaDelHijo: nieto.parent === hijo,
        hijoCuelgaDelPadre: hijo.parent === globalThis,
      };
    });
    expect(r.buses, 'los tres frames cargan el bus real').toEqual(['function', 'function', 'function']);
    expect(r.intrusoSinBus).toBe(true);
    expect(r.nietoCuelgaDelHijo && r.hijoCuelgaDelPadre, 'jerarquía padre → hijo → nieto').toBe(true);
  });

  test('BC-1. Envío arriba, abajo y "a todos", que no sube ni llega a los nietos', async ({ page }) => {
    const { padre, hijo, nieto } = await montar(page);

    await escuchar(padre, 'PRUEBA.ARRIBA');
    expect(await enviar(hijo, { tipo: 'PRUEBA.ARRIBA', destino: 'padre', datos: { n: 1 } }), 'hijo → padre se envía').toBe(true);
    await expect.poll(() => recibidos(padre, 'PRUEBA.ARRIBA'), { timeout: 3_000 })
      .toEqual([{ origen: 'hijo', datos: { n: 1 } }]);

    await escuchar(hijo, 'PRUEBA.ABAJO');
    expect(await enviar(padre, { tipo: 'PRUEBA.ABAJO', destino: 'hijo', datos: {} })).toBe(true);
    await expect.poll(() => recibidos(hijo, 'PRUEBA.ABAJO'), { timeout: 3_000 }).toEqual([{ origen: 'padre', datos: {} }]);

    await escuchar(nieto, 'PRUEBA.AL_NIETO');
    expect(await enviar(hijo, { tipo: 'PRUEBA.AL_NIETO', destino: 'nieto', datos: {} })).toBe(true);
    await expect.poll(() => recibidos(nieto, 'PRUEBA.AL_NIETO'), { timeout: 3_000 }).toEqual([{ origen: 'hijo', datos: {} }]);

    // Desde el nieto, 'padre' es su contenedor: el hijo, no la ventana de arriba del todo.
    await escuchar(hijo, 'PRUEBA.DEL_NIETO');
    await escuchar(padre, 'PRUEBA.DEL_NIETO');
    expect(await enviar(nieto, { tipo: 'PRUEBA.DEL_NIETO', destino: 'padre', datos: {} }), 'nieto → su padre se envía').toBe(true);
    await expect.poll(() => recibidos(hijo, 'PRUEBA.DEL_NIETO'), { timeout: 3_000 }).toEqual([{ origen: 'nieto', datos: {} }]);
    expect(await recibidos(padre, 'PRUEBA.DEL_NIETO'), 'y no salta hasta el de arriba').toEqual([]);

    await escuchar(hijo, 'PRUEBA.TODOS');
    await escuchar(nieto, 'PRUEBA.TODOS');
    expect(await enviar(padre, { tipo: 'PRUEBA.TODOS', destino: 'broadcast', datos: {} })).toBe(true);
    await expect.poll(() => recibidos(hijo, 'PRUEBA.TODOS'), { timeout: 3_000 }).toHaveLength(1);
    // VENTANA-OBSERVACION: un "a todos" no puede bajar a los nietos
    await page.waitForTimeout(400);
    expect(await recibidos(nieto, 'PRUEBA.TODOS'), '"a todos" llega a los hijos directos, no a los nietos').toEqual([]);

    await escuchar(padre, 'PRUEBA.TODOS_HIJO');
    await escuchar(nieto, 'PRUEBA.TODOS_HIJO');
    expect(await enviar(hijo, { tipo: 'PRUEBA.TODOS_HIJO', destino: 'broadcast', datos: {} })).toBe(true);
    await expect.poll(() => recibidos(nieto, 'PRUEBA.TODOS_HIJO'), { timeout: 3_000 }).toHaveLength(1);
    // VENTANA-OBSERVACION: un "a todos" de un hijo no puede subir al padre
    await page.waitForTimeout(400);
    expect(await recibidos(padre, 'PRUEBA.TODOS_HIJO'), '"a todos" nunca sube').toEqual([]);
  });

  test('BC-2. Fuente: un iframe sin registrar no llega a ningún handler; el propio frame sí', async ({ page }) => {
    const { padre, intruso } = await montar(page);

    await escuchar(padre, 'PRUEBA.INTRUSO');
    await intruso.evaluate(() => globalThis.parent.postMessage(
      { tipo: 'PRUEBA.INTRUSO', origen: 'intruso', datos: {}, id: 'intruso-1', timestamp: Date.now() },
      globalThis.location.origin,
    ));

    await escuchar(padre, 'PRUEBA.PROPIO');
    await padre.evaluate(() => globalThis.postMessage(
      { tipo: 'PRUEBA.PROPIO', origen: 'propio', datos: {}, id: 'propio-1', timestamp: Date.now() },
      globalThis.location.origin,
    ));

    await expect.poll(() => recibidos(padre, 'PRUEBA.PROPIO'), { timeout: 3_000 }).toHaveLength(1);
    // VENTANA-OBSERVACION: un iframe sin registrar no puede llegar a ningun handler
    await page.waitForTimeout(400);
    expect(await recibidos(padre, 'PRUEBA.INTRUSO'), 'un iframe del mismo origen que el padre no registra no llega a ningún handler').toEqual([]);
  });

  test('BC-3. Un mensaje sin origen se descarta y se avisa', async ({ page }) => {
    const { padre, hijo, logs } = await montar(page);
    await escuchar(padre, 'PRUEBA.SIN_ORIGEN');

    await hijo.evaluate(() => globalThis.parent.postMessage(
      { tipo: 'PRUEBA.SIN_ORIGEN', datos: {}, id: 'sin-origen-1', timestamp: Date.now() },
      globalThis.location.origin,
    ));

    // Se espera al AVISO del descarte, que si ocurre: con el se sabe que el bus ya proceso y
    // tiro el mensaje, sin depender de un tiempo. La comprobacion de que no llego al handler
    // viene justo despues.
    await expect
      .poll(() => avisos(logs, /PRUEBA\.SIN_ORIGEN/).some((l) => /origen/i.test(l.texto)), { timeout: 5_000 })
      .toBe(true);
    expect(await recibidos(padre, 'PRUEBA.SIN_ORIGEN'), 'no llega al handler').toEqual([]);
    expect(
      avisos(logs, /PRUEBA\.SIN_ORIGEN/).some((l) => /origen/i.test(l.texto)),
      'y el descarte se avisa en el log: en silencio es como se escondió F1',
    ).toBe(true);
  });

  test('BC-4. Acuse: resuelve con lo devuelto y rechaza diciendo por qué', async ({ page }) => {
    const { padre, hijo } = await montar(page);

    await escuchar(hijo, 'PRUEBA.ACUSE_VALOR', { ok: 1 });
    expect(await conAcuse(padre, { tipo: 'PRUEBA.ACUSE_VALOR', destino: 'hijo', datos: {}, timeout: 2_000 }))
      .toMatchObject({ ok: true, valor: { ok: 1 } });

    await escuchar(hijo, 'PRUEBA.ACUSE_UNDEFINED', undefined);
    const sinValor = await conAcuse(padre, { tipo: 'PRUEBA.ACUSE_UNDEFINED', destino: 'hijo', datos: {}, timeout: 2_000 });
    expect(sinValor.ok, 'devolver undefined también es "recibido"').toBe(true);

    await escuchar(hijo, 'PRUEBA.ACUSE_EXITO_FALSE', { exito: false, error: 'gestionado' });
    expect(
      await conAcuse(padre, { tipo: 'PRUEBA.ACUSE_EXITO_FALSE', destino: 'hijo', datos: {}, timeout: 2_000 }),
      'un fallo que el handler gestiona y DEVUELVE es un resultado, no un fallo',
    ).toMatchObject({ ok: true, valor: { exito: false, error: 'gestionado' } });

    await hijo.evaluate(() => globalThis.mensajeria.registrarControlador('PRUEBA.ACUSE_LANZA', () => { throw new Error('rota'); }));
    expect(
      await conAcuse(padre, { tipo: 'PRUEBA.ACUSE_LANZA', destino: 'hijo', datos: {}, timeout: 2_000 }),
      'si el handler se rompe, "recibido, pero ha fallado" llega como FALLO',
    ).toMatchObject({ ok: false, motivo: 'fallo-handler' });

    const noEnviado = await conAcuse(padre, { tipo: 'PRUEBA.ACUSE_NADIE', destino: 'no-existe', datos: {}, timeout: 2_000 });
    expect(noEnviado, 'a un destino inexistente no se envía').toMatchObject({ ok: false, motivo: 'no-enviado' });
    expect(noEnviado.ms, 'y se sabe al momento, sin esperar el plazo').toBeLessThan(500);

    await hijo.evaluate(() => globalThis.mensajeria.registrarControlador('PRUEBA.ACUSE_CUELGA', () => new Promise(() => {})));
    expect(await conAcuse(padre, { tipo: 'PRUEBA.ACUSE_CUELGA', destino: 'hijo', datos: {}, timeout: 400 }))
      .toMatchObject({ ok: false, motivo: 'sin-respuesta' });
  });

  test('BC-5. Sin handler no se contesta: el emisor agota su plazo, y se avisa', async ({ page }) => {
    const { padre, logs } = await montar(page);
    const r = await conAcuse(padre, { tipo: 'PRUEBA.NADIE_ESCUCHA', destino: 'hijo', datos: {}, timeout: 600 });
    expect(r, 'si nadie procesó el mensaje no hay "recibido": así el emisor puede reintentar')
      .toMatchObject({ ok: false, motivo: 'sin-respuesta' });
    expect(avisos(logs, /PRUEBA\.NADIE_ESCUCHA/).length, 'y el hijo lo avisa en el log').toBeGreaterThan(0);
  });

  test('BC-6. Registrar un tipo dos veces es un error ruidoso y se queda el primero', async ({ page }) => {
    const { padre, hijo, logs } = await montar(page);
    const r = await padre.evaluate(async () => {
      const m = globalThis.mensajeria;
      const primero = await m.registrarControlador('PRUEBA.DOBLE', () => { globalThis.__arnes.quien = 'primero'; });
      const segundo = await m.registrarControlador('PRUEBA.DOBLE', () => { globalThis.__arnes.quien = 'segundo'; });
      return { primero, segundo };
    });
    expect(r).toEqual({ primero: true, segundo: false });
    expect(avisos(logs, /PRUEBA\.DOBLE/).some((l) => l.tipo === 'error'), 'el doble registro sale como error').toBe(true);

    await enviar(hijo, { tipo: 'PRUEBA.DOBLE', destino: 'padre', datos: {} });
    await expect.poll(() => padre.evaluate(() => globalThis.__arnes.quien), { timeout: 3_000 }).toBe('primero');
  });

  test('BC-7. Un frame sin padre ni iframes no envía, no espera y lo avisa una sola vez', async ({ page }) => {
    const logs = [];
    page.on('console', (m) => logs.push({ tipo: m.type(), texto: m.text() }));
    await page.goto('/tests/e2e/fixtures/bus/nieto.html');
    await page.waitForFunction(() => globalThis.__arnesListo === true, null, { timeout: 15_000 });

    const r = await page.evaluate(async () => {
      const m = globalThis.mensajeria;
      const envio1 = await m.enviarMensaje({ tipo: 'PRUEBA.SUELTO', destino: 'padre', datos: {} });
      const envio2 = await m.enviarMensaje({ tipo: 'PRUEBA.SUELTO', destino: 'padre', datos: {} });
      const t0 = Date.now();
      let motivo = null;
      try { await m.enviarMensajeConConfirmacion({ tipo: 'PRUEBA.SUELTO', destino: 'padre', datos: {}, timeout: 3_000 }); } catch (e) { motivo = e && e.motivo; }
      return { envio1, envio2, motivo, ms: Date.now() - t0 };
    });

    expect([r.envio1, r.envio2], 'sin padre no se envía nada').toEqual([false, false]);
    expect(r.motivo).toBe('no-enviado');
    expect(r.ms, 'y no se espera el plazo').toBeLessThan(500);
    expect(avisos(logs, /sin padre/i).length, 'un único aviso, no uno por envío').toBe(1);
  });

  test('BC-8. desregistrarIframe: ni se le envía ni se aceptan sus mensajes', async ({ page }) => {
    const { padre, hijo } = await montar(page);
    await escuchar(hijo, 'PRUEBA.BAJA');
    await escuchar(padre, 'PRUEBA.TRAS_BAJA');

    const baja = await padre.evaluate(() => {
      const m = globalThis.mensajeria;
      return typeof m.desregistrarIframe === 'function' ? m.desregistrarIframe('hijo') : 'desregistrarIframe no existe';
    });
    expect(baja).toBe(true);

    expect(await enviar(padre, { tipo: 'PRUEBA.BAJA', destino: 'hijo', datos: {} }), 'a un iframe dado de baja no se envía').toBe(false);
    await enviar(hijo, { tipo: 'PRUEBA.TRAS_BAJA', destino: 'padre', datos: {} });
    // VENTANA-OBSERVACION: un iframe dado de baja no recibe ni se le acepta nada
    await page.waitForTimeout(500);
    expect(await recibidos(hijo, 'PRUEBA.BAJA')).toEqual([]);
    expect(await recibidos(padre, 'PRUEBA.TRAS_BAJA'), 'ni se aceptan sus mensajes').toEqual([]);
  });

  test('BC-9. La fila de un tipo sobrevive a un fallo sin objeto de error', async ({ page }) => {
    const { padre } = await montar(page);
    await padre.evaluate(() => {
      globalThis.__arnes.fila = 0;
      // Rechazo SIN objeto de error: es justo el caso que se prueba.
      globalThis.mensajeria.registrarControlador('PRUEBA.FILA', () => { globalThis.__arnes.fila += 1; return globalThis.__arnes.fila === 1 ? Promise.reject() : 'ok'; });
      const mandar = (id) => globalThis.postMessage({ tipo: 'PRUEBA.FILA', origen: 'propio', datos: {}, id, timestamp: Date.now() }, globalThis.location.origin);
      mandar('fila-1');
      setTimeout(() => mandar('fila-2'), 300);
    });
    await expect.poll(() => padre.evaluate(() => globalThis.__arnes.fila), {
      timeout: 3_000,
      message: 'el segundo mensaje del mismo tipo tiene que procesarse aunque el primero fallara sin objeto de error',
    }).toBe(2);
  });

  test('BC-10. despacharLocal pasa por la misma fila que los mensajes que llegan', async ({ page }) => {
    const { padre } = await montar(page);
    const r = await padre.evaluate(async () => {
      const m = globalThis.mensajeria;
      if (typeof m.despacharLocal !== 'function') return { error: 'despacharLocal no existe' };
      const eventos = [];
      await m.registrarControlador('PRUEBA.LOCAL', async (msg) => {
        eventos.push(`ini:${msg.datos.n}`);
        await new Promise((res) => setTimeout(res, 300));
        eventos.push(`fin:${msg.datos.n}`);
        return msg.datos.n;
      });
      globalThis.postMessage({ tipo: 'PRUEBA.LOCAL', origen: 'propio', datos: { n: 1 }, id: 'local-1', timestamp: Date.now() }, globalThis.location.origin);
      const devuelto = await m.despacharLocal({ tipo: 'PRUEBA.LOCAL', datos: { n: 2 } });
      await new Promise((res) => setTimeout(res, 800));
      return { eventos, devuelto };
    });
    expect(r.error, r.error).toBeUndefined();
    expect(r.devuelto, 'despacharLocal devuelve lo que devolvió el handler').toBe(2);
    expect(r.eventos, 'los dos se ejecutan').toHaveLength(4);
    const [a, b, c, d] = r.eventos;
    expect(a.split(':')[1] === b.split(':')[1] && c.split(':')[1] === d.split(':')[1] && a.startsWith('ini') && b.startsWith('fin'),
      `en fila, sin solaparse: ${JSON.stringify(r.eventos)}`).toBe(true);
  });

  test('BC-11. Un error sin capturar en el nieto llega al padre, con el nombre del nieto', async ({ page }) => {
    const { padre, nieto } = await montar(page);
    await padre.evaluate(() => {
      globalThis.__arnes.errores = [];
      globalThis.addEventListener('message', (e) => {
        const d = e.data;
        if (d && d.tipo === 'SISTEMA.ERROR' && String(d.datos?.mensaje || '').includes('marca-BC11')) {
          globalThis.__arnes.errores.push({ origen: d.origen, reenviadoDe: d.datos?.reenviadoDe, codigo: d.datos?.codigo });
        }
      });
    });
    await nieto.evaluate(() => { setTimeout(() => { throw new Error('marca-BC11'); }, 0); });
    await expect.poll(() => padre.evaluate(() => globalThis.__arnes.errores), { timeout: 5_000 })
      .toEqual([{ origen: 'hijo', reenviadoDe: 'nieto', codigo: 'ERROR_NO_CONTROLADO' }]);
  });

  test('BC-12a. El latido llega a los supervisados que ya hicieron el apretón de manos, y a nadie más', async ({ page }) => {
    const { padre, hijo } = await montar(page);
    await cargasEstables(page, padre);
    await hijo.evaluate(() => {
      globalThis.__arnes.latidos = 0;
      globalThis.addEventListener('message', (e) => { if (e.source === globalThis.parent && e.data?.tipo === 'SISTEMA.HEARTBEAT') globalThis.__arnes.latidos += 1; });
    });
    await padre.evaluate(() => globalThis.mensajeria.iniciarHeartbeat(150));
    await expect.poll(() => hijo.evaluate(() => globalThis.__arnes.latidos), {
      timeout: 3_000,
      message: 'un iframe supervisado que ya hizo el apretón recibe latidos aunque no esté en ninguna lista escrita a mano',
    }).toBeGreaterThanOrEqual(3);
    expect(await latidosDe(padre, 'mudo-listo'), 'al que hizo el apretón y luego se calla también se le manda: se le exige contestar')
      .toBeGreaterThan(0);
    // VENTANA-OBSERVACION: lo que se mide es que NO llega nada. Con tres vueltas del reloj ya dadas, si el
    // latido le llegara a quien no debe estaría aquí. Es el control de la regla de las dos mitades: sin
    // apretón no hay nada que contestar, y sin supervisar no se le pide.
    expect(await latidosDe(padre, 'mudo-arranque'), 'a un supervisado que todavía no hizo el apretón no se le manda latido').toBe(0);
    expect(await latidosDe(padre, 'mudo-sin-supervisar'), 'a un iframe registrado sin supervisar no se le manda latido').toBe(0);
  });

  test('BC-12b. Un iframe listo que deja de contestar se recarga tras tres latidos, y la consola dice cuál y por qué', async ({ page }) => {
    const { padre, logs } = await montar(page);
    const base = await cargasEstables(page, padre);

    await padre.evaluate(() => globalThis.mensajeria.iniciarHeartbeat(150));
    await expect.poll(() => padre.evaluate(() => globalThis.__arnes.cargas['mudo-listo']), {
      timeout: 4_000,
      message: 'el iframe listo que no contesta se recarga',
    }).toBeGreaterThan(base['mudo-listo']);

    const errores = logs.filter((l) => l.tipo === 'error' && /mudo-listo/.test(l.texto));
    expect(errores.length, 'la consola lo dice como error, con el nombre del iframe').toBeGreaterThan(0);
    expect(errores[0].texto, 'y dice por qué: dejó de contestar al latido').toMatch(/dejó de contestar al latido/);
    expect(await padre.evaluate(() => globalThis.__vv_stateManager.hijoEstaListo('mudo-listo')),
      'recargado, vuelve a no estar listo: su apretón de manos empieza de nuevo').toBe(false);

    // Controles: lo que no debe recargarse no se recarga.
    expect(await padre.evaluate(() => globalThis.__arnes.cargas['hijo']), 'el que contesta no se recarga').toBe(base['hijo']);
    expect(await padre.evaluate(() => globalThis.__arnes.cargas['mudo-sin-supervisar']), 'el que no está supervisado no se recarga aunque no conteste')
      .toBe(base['mudo-sin-supervisar']);
    expect(avisos(logs, /mudo-sin-supervisar/).length, 'ni se le avisa: no es de la supervisión').toBe(0);
  });

  test('BC-12c. El reloj es uno y no se puede parar ni adelantar', async ({ page }) => {
    const { padre } = await montar(page);
    const r = await padre.evaluate(async () => {
      const m = globalThis.mensajeria;
      const hb = await globalThis.__vv_stateManager.getHeartbeat();
      return {
        sobrantes: ['pausarHeartbeat', 'reanudarHeartbeat', 'preiniciarHeartbeat', 'adelantarLatido'].filter((n) => typeof m[n] === 'function'),
        iniciar: typeof m.iniciarHeartbeat,
        tienePausa: 'userPaused' in hb,
      };
    });
    expect(r.iniciar, 'el bus sigue ofreciendo encender el reloj').toBe('function');
    expect(r.sobrantes, 'pausar, reanudar, preiniciar o adelantar el latido serían un segundo camino: el supervisor tiene que vigilar siempre').toEqual([]);
    expect(r.tienePausa, 'y el estado del latido no guarda ninguna pausa').toBe(false);
  });

  test('BC-12d. Un iframe que no hace el apretón no recibe latidos: se recarga al agotarse su gracia, y la consola lo dice', async ({ page }) => {
    const { padre, logs } = await montar(page);
    const base = await cargasEstables(page, padre);

    const t0 = await arrancarSupervision(padre, 100); // gracia base: 6 latidos × 100 ms
    await expect.poll(() => padre.evaluate(() => globalThis.__arnes.cargas['mudo-arranque']), {
      timeout: 4_000,
      message: 'el iframe que no llega a hacer el apretón se recarga cuando se le agota la gracia',
    }).toBeGreaterThan(base['mudo-arranque']);

    const carga = (await cargasDe(padre, 'mudo-arranque'))[base['mudo-arranque']];
    expect(carga - t0, 'no se recarga antes de que se le agote la gracia (6 latidos × 100 ms)').toBeGreaterThanOrEqual(550);
    expect(carga - t0, 'y se recarga en cuanto se agota, no mucho después').toBeLessThan(1_500);
    expect(await latidosDe(padre, 'mudo-arranque'), 'durante toda la gracia no se le manda ningún latido').toBe(0);

    const errores = logs.filter((l) => l.tipo === 'error' && /mudo-arranque/.test(l.texto));
    expect(errores.length, 'la consola lo dice como error, con el nombre del iframe').toBeGreaterThan(0);
    expect(errores[0].texto, 'y dice en qué fase falló: no completó el apretón de manos').toMatch(/no completó el apretón de manos/);
    expect(await recargasDe(padre, 'mudo-arranque'), 'y cuántas recargas seguidas lleva').toBe(1);
  });

  test('BC-12e. Cada recarga seguida duplica la gracia, hasta 4×, y no más', async ({ page }) => {
    test.setTimeout(40_000);
    const { padre } = await montar(page);
    const base = await cargasEstables(page, padre);
    const n0 = base['mudo-arranque'];

    const t0 = await arrancarSupervision(padre, 100); // gracias: 600, 1200, 2400, 2400 ms
    await expect.poll(() => padre.evaluate(() => globalThis.__arnes.cargas['mudo-arranque']), {
      timeout: 25_000,
      message: 'cuatro recargas seguidas',
    }).toBeGreaterThanOrEqual(n0 + 4);

    const t = await cargasDe(padre, 'mudo-arranque');
    const huecos = [t[n0] - t0, t[n0 + 1] - t[n0], t[n0 + 2] - t[n0 + 1], t[n0 + 3] - t[n0 + 2]];
    // Se mide un suelo y un techo por hueco: el suelo prueba que la gracia crece (no se recarga antes), el techo
    // que no crece de más. Entre el suelo y el techo caben la vuelta del reloj (100 ms) y la carga del iframe.
    const esperado = [600, 1_200, 2_400, 2_400];
    huecos.forEach((hueco, i) => {
      expect(hueco, `hueco ${i + 1} (esperado ${esperado[i]} ms; huecos medidos: ${huecos.join(', ')})`).toBeGreaterThanOrEqual(esperado[i] - 100);
      expect(hueco, `hueco ${i + 1} no supera con mucho su gracia (huecos medidos: ${huecos.join(', ')})`).toBeLessThan(esperado[i] + 500);
    });
  });

  test('BC-12f. La respuesta sana devuelve al hijo a la gracia base; la que contesta a un latido de antes de su recarga, no', async ({ page }) => {
    test.setTimeout(30_000);
    const { padre } = await montar(page);
    await cargasEstables(page, padre);

    await arrancarSupervision(padre, 100);
    await expect.poll(() => recargasDe(padre, 'mudo-arranque'), { timeout: 10_000, message: 'dos recargas seguidas' }).toBeGreaterThanOrEqual(2);

    // Todo en una sola evaluación: sin ningún await por medio el reloj no puede recargarlo entre un paso y otro.
    const r = await padre.evaluate(() => {
      const bus = globalThis.mensajeria;
      const registro = bus.getIframesRegistrados().get('mudo-arranque');
      const antes = registro.recargas;
      const respuesta = (latido) => ({ latido, timestamp: Date.now(), sano: true, problemas: [] });
      // Contesta a un latido mandado antes de su última recarga: es del iframe anterior.
      bus.procesarHeartbeatResponse({ origen: 'mudo-arranque', datos: respuesta(registro.cargaDesde - 1) });
      const trasRespuestaVieja = registro.recargas;
      bus.procesarHeartbeatResponse({ origen: 'mudo-arranque', datos: respuesta(Date.now()) });
      return { antes, trasRespuestaVieja, trasRespuestaDeSano: registro.recargas };
    });
    expect(r.antes, 'precondición: ya llevaba recargas seguidas').toBeGreaterThanOrEqual(2);
    expect(r.trasRespuestaVieja, 'la respuesta a un latido de antes de su recarga no demuestra que el iframe de ahora esté sano').toBe(r.antes);
    expect(r.trasRespuestaDeSano, 'la respuesta sana a un latido de ahora: la gracia vuelve a su base').toBe(0);
  });

  test('BC-12i. La respuesta, la misma en todos; quien contesta pero no está entero se recarga a los tres latidos, y la consola dice qué le falta', async ({ page }) => {
    const { padre, logs } = await montar(page);
    await cargasEstables(page, padre);
    // Un hijo que contesta al latido (lo hace el bus) pero que ha declarado una pieza que no está en su documento.
    await padre.evaluate(() => {
      const el = document.createElement('iframe');
      el.id = 'roto';
      el.name = 'roto';
      globalThis.__arnes.cargas.roto = 0;
      globalThis.__arnes.cargasT.roto = [];
      el.addEventListener('load', () => { globalThis.__arnes.cargas.roto += 1; globalThis.__arnes.cargasT.roto.push(Date.now()); });
      globalThis.mensajeria.registrarIframe('roto', el, { supervisado: true });
      globalThis.__vv_stateManager.marcarHijoListo('roto');
      document.body.appendChild(el);
      el.src = 'roto.html';
      globalThis.__respuestas = [];
      globalThis.addEventListener('message', (e) => {
        if (e.data?.tipo === 'SISTEMA.HEARTBEAT_RESPONSE') globalThis.__respuestas.push({ origen: e.data.origen, datos: e.data.datos });
      });
    });
    await page.waitForFunction(() => document.getElementById('roto')?.contentWindow?.__arnesListo === true, null, { timeout: 10_000 });
    const cargasRoto = await padre.evaluate(() => globalThis.__arnes.cargas.roto);
    const cargasHijo = await padre.evaluate(() => globalThis.__arnes.cargas['hijo']);

    await padre.evaluate(() => globalThis.mensajeria.iniciarHeartbeat(150));
    await expect.poll(() => padre.evaluate(() => globalThis.__arnes.cargas.roto), {
      timeout: 4_000,
      message: 'el hijo que contesta pero no está entero se recarga',
    }).toBeGreaterThan(cargasRoto);

    const respuestas = await padre.evaluate(() => globalThis.__respuestas);
    const deHijo = respuestas.find((x) => x.origen === 'hijo')?.datos;
    const deRoto = respuestas.find((x) => x.origen === 'roto')?.datos;
    expect(Object.keys(deHijo || {}).sort(), 'la respuesta tiene la misma forma en todos: a qué latido contesta, cuándo, si está entero y qué le falta')
      .toEqual(['latido', 'problemas', 'sano', 'timestamp']);
    expect(deHijo, 'el entero: sano, sin problemas').toMatchObject({ sano: true, problemas: [] });
    expect(typeof deHijo.latido, 'contesta a un latido, con su timestamp').toBe('number');
    expect(deRoto, 'el roto contesta, pero dice que no está entero y qué le falta').toMatchObject({ sano: false, problemas: ['falta el botón de prueba'] });
    const errores = logs.filter((l) => l.tipo === 'error' && /roto/.test(l.texto)).map((l) => l.texto);
    expect(errores.some((t) => /no está entero: falta el botón de prueba/.test(t)), `la consola dice qué le falta (${errores.join(' | ')})`).toBe(true);
    expect(errores.some((t) => /no está entero \(falta el botón de prueba\).*Se recarga su iframe/.test(t)), 'y que por eso se recarga').toBe(true);
    expect(await padre.evaluate(() => globalThis.__arnes.cargas['hijo']), 'el entero no se recarga').toBe(cargasHijo);
  });

  test('BC-12j. El latido y lo que falta los atiende el bus: un handler propio para ellos es un error ruidoso y no se registra', async ({ page }) => {
    const { hijo, logs } = await montar(page);
    const TIPOS = ['SISTEMA.HEARTBEAT', 'SISTEMA.LO_QUE_FALTA', 'SISTEMA.VOLVER_A_PEDIR'];
    const r = await hijo.evaluate(async (tipos) => {
      const salida = {};
      for (const tipo of tipos) {
        salida[tipo] = { registrado: await globalThis.mensajeria.registrarControlador(tipo, () => {}), tiene: globalThis.mensajeria.tieneControlador(tipo) };
      }
      return salida;
    }, TIPOS);
    for (const tipo of TIPOS) {
      expect(r[tipo], `${tipo}: no se registra`).toEqual({ registrado: false, tiene: false });
      expect(logs.some((l) => l.tipo === 'error' && l.texto.includes(`un handler para ${tipo}, y lo atiende el bus`)), `${tipo}: y la consola lo dice`).toBe(true);
    }
  });

  test('BC-12k. Sin el montaje entero no se dice «preparado», y la consola dice qué falta; entero, sí', async ({ page }) => {
    const { padre, hijo, logs } = await montar(page);
    await escuchar(padre, 'SISTEMA.HIJO_PREPARADO', true);
    const r = await hijo.evaluate(async () => {
      const bus = globalThis.mensajeria;
      bus.declararMontaje({ piezas: { 'el botón que falta': document.getElementById('no-existe') } });
      const roto = await bus.anunciarPreparado({ prueba: 'roto' });
      const boton = document.createElement('button');
      document.body.appendChild(boton);
      bus.declararMontaje({ piezas: { 'el botón que sí está': boton } });
      const entero = await bus.anunciarPreparado({ prueba: 'entero' });
      return { roto, entero };
    });
    expect(r, 'sin el montaje entero no se envía; con él, sí').toEqual({ roto: false, entero: true });
    await expect.poll(() => recibidos(padre, 'SISTEMA.HIJO_PREPARADO'), { timeout: 3_000 }).toHaveLength(1);
    const [preparado] = await recibidos(padre, 'SISTEMA.HIJO_PREPARADO');
    expect(preparado, 'llega solo el del montaje entero').toMatchObject({ origen: 'hijo', datos: { prueba: 'entero' } });
    expect(typeof preparado.datos.timestamp, 'con su timestamp').toBe('number');
    expect(logs.some((l) => l.tipo === 'error' && /no dice «preparado».*falta el botón que falta/.test(l.texto)), 'la consola dice qué falta').toBe(true);
  });

  test('BC-12l. Cada botón del HTML llama a una función que existe; el atributo que no se puede comprobar se avisa y no cuenta', async ({ page }) => {
    const { hijo, logs } = await montar(page);
    const r = await hijo.evaluate(() => {
      const bus = globalThis.mensajeria;
      const conAtributo = (codigo) => {
        const boton = document.createElement('button');
        boton.setAttribute('onclick', codigo);
        document.body.appendChild(boton);
      };
      globalThis.funcionQueSiExiste = () => {};
      conAtributo('funcionQueSiExiste()');
      conAtributo('void funcionQueSiExiste(1)');
      const entero = bus.declararMontaje();
      conAtributo('noExiste()');
      conAtributo('void tampocoExiste(2)');
      conAtributo('if (x) y()');
      return { entero, conFaltas: bus.comprobarMontaje() };
    });
    expect(r.entero, 'con funciones que existen, entero').toEqual([]);
    expect([...r.conFaltas].sort(), 'nombra cada función que no existe; el atributo que no se puede comprobar no cuenta').toEqual([
      'un botón del HTML llama a noExiste, que no existe',
      'un botón del HTML llama a tampocoExiste, que no existe',
    ]);
    expect(logs.some((l) => l.tipo === 'warning' && l.texto.includes('if (x) y()') && /no se puede comprobar/.test(l.texto)), 'el que no se puede comprobar se avisa').toBe(true);
  });

  test('BC-12g. Al volver la red, el iframe que ya falló se reintenta al momento, sin contar como recarga seguida', async ({ page }) => {
    test.setTimeout(30_000);
    const { padre, logs } = await montar(page);
    const base = await cargasEstables(page, padre);
    const n0 = base['mudo-arranque'];

    await arrancarSupervision(padre, 100); // primera recarga a los 600 ms; la siguiente gracia sería de 1200 ms
    await expect.poll(() => padre.evaluate(() => globalThis.__arnes.cargas['mudo-arranque']), { timeout: 4_000 }).toBe(n0 + 1);

    await padre.evaluate(() => globalThis.dispatchEvent(new Event('online')));
    // La gracia de 1200 ms no ha podido agotarse: una segunda carga a menos de 500 ms solo viene de la red que vuelve.
    await expect.poll(() => padre.evaluate(() => globalThis.__arnes.cargas['mudo-arranque']), {
      timeout: 500,
      message: 'al volver la red se reintenta sin esperar a que se agote la gracia',
    }).toBe(n0 + 2);
    expect(await recargasDe(padre, 'mudo-arranque'), 'volver la red no es un fallo del iframe: no cuenta como recarga seguida').toBe(1);
    expect(avisos(logs, /mudo-arranque.*vuelve la conexión/).length, 'y la consola lo dice').toBeGreaterThan(0);
  });

  test('BC-12h. Al volver la red no se reintenta a quien todavía no ha fallado', async ({ page }) => {
    const { padre } = await montar(page);
    const base = await cargasEstables(page, padre);

    // Intervalo largo: el reloj está activo (si no, el control pasaría porque nada vigila) pero no llega a dar ninguna vuelta.
    await padre.evaluate(async () => { await globalThis.mensajeria.iniciarHeartbeat(60_000); });
    expect(await padre.evaluate(async () => (await globalThis.__vv_stateManager.getHeartbeat()).activo), 'precondición: el reloj está activo').toBe(true);

    await padre.evaluate(() => globalThis.dispatchEvent(new Event('online')));
    // Una recarga por el evento sería inmediata (sale del `.then` de la lectura del reloj): 500 ms sobran para verla.
    // VENTANA-OBSERVACION: lo que se mide es que NO se recarga nada.
    await page.waitForTimeout(500);
    expect(await padre.evaluate(() => ({ ...globalThis.__arnes.cargas })), 'ningún iframe se recarga: ninguno había fallado todavía').toEqual(base);
    // Y el reloj sigue activo: el control no pasó por haberlo parado.
    expect(await padre.evaluate(async () => (await globalThis.__vv_stateManager.getHeartbeat()).activo), 'el reloj sigue activo').toBe(true);
  });

  test('BC-14. Un handler que no termina nunca no deja su tipo parado para siempre', async ({ page }) => {
    test.setTimeout(60_000);
    const { padre, logs } = await montar(page);
    await padre.evaluate(async () => {
      globalThis.__arnes.colgados = 0;
      let primero = true;
      await globalThis.mensajeria.registrarControlador('PRUEBA.CUELGUE', () => {
        globalThis.__arnes.colgados += 1;
        // El primero no se resuelve JAMÁS: es el caso que se prueba. Un try/catch no salva de
        // esto — no es un fallo, es un handler que se queda a medias.
        if (primero) { primero = false; return new Promise(() => {}); }
        return 'ok';
      });
      const mandar = (id) => globalThis.postMessage(
        { tipo: 'PRUEBA.CUELGUE', origen: 'propio', datos: {}, id, timestamp: Date.now() },
        globalThis.location.origin,
      );
      mandar('cuelgue-1');
      setTimeout(() => mandar('cuelgue-2'), 300);
    });

    await expect.poll(() => padre.evaluate(() => globalThis.__arnes.colgados), {
      timeout: 40_000,
      message: 'el segundo mensaje del mismo tipo tiene que acabar procesándose: si el primero se '
        + 'queda colgado para siempre, ese tipo deja de funcionar en silencio mientras todo lo demás sigue',
    }).toBe(2);

    expect(
      avisos(logs, /PRUEBA\.CUELGUE/).length,
      'y hay que decirlo en voz alta, con el tipo: un cuelgue mudo es indistinguible de "no ha vuelto a pasar nada"',
    ).toBeGreaterThan(0);
  });

  test('BC-13. Un handler roto no deja una promesa rechazada sin dueño', async ({ page }) => {
    const { padre } = await montar(page);
    const roto = await padre.evaluate(async () => {
      globalThis.__arnes.sinDueno = [];
      globalThis.addEventListener('unhandledrejection', (e) => {
        globalThis.__arnes.sinDueno.push(String(e.reason?.message || e.reason));
      });
      globalThis.__arnes.ejecutado = 0;
      await globalThis.mensajeria.registrarControlador('PRUEBA.ROTO', () => {
        globalThis.__arnes.ejecutado += 1;
        throw new Error('el handler revienta');
      });
      // Sin `requiereConfirmacion`: nadie espera respuesta, así que nadie recoge el rechazo.
      globalThis.postMessage({ tipo: 'PRUEBA.ROTO', origen: 'propio', datos: {}, id: 'roto-1', timestamp: Date.now() }, globalThis.location.origin);
      return true;
    });
    expect(roto).toBe(true);

    // Control: el handler tiene que haberse ejecutado, si no el verde de abajo no valdría nada.
    await expect.poll(() => padre.evaluate(() => globalThis.__arnes.ejecutado), { timeout: 3_000 }).toBe(1);
    // VENTANA-OBSERVACION: no puede quedar una promesa rechazada sin dueno
    await page.waitForTimeout(300); // margen para que el navegador emita el unhandledrejection

    expect(
      await padre.evaluate(() => globalThis.__arnes.sinDueno),
      'el fallo ya se registra en el log y ya se le contesta a quien envió; una rechazada suelta ' +
      'la recogería instalarReporteErroresAlPadre (js/utils.js) y mandaría un SEGUNDO aviso al padre',
    ).toEqual([]);
  });
});

test.describe('BC — Identidad: el bus pone el origen y lo comprueba al recibir', () => {
  test('BC-15. El origen lo pone el bus: el que pasa quien envía se ignora', async ({ page }) => {
    const { padre, hijo } = await montar(page);

    await escuchar(padre, 'PRUEBA.SELLO');
    expect(await enviar(hijo, { tipo: 'PRUEBA.SELLO', destino: 'padre', origen: 'falso', datos: {} })).toBe(true);
    await expect.poll(() => recibidos(padre, 'PRUEBA.SELLO'), { timeout: 3_000 })
      .toEqual([{ origen: 'hijo', datos: {} }]);

    await escuchar(padre, 'PRUEBA.SELLO_LOCAL');
    await padre.evaluate(() => globalThis.mensajeria.despacharLocal({ tipo: 'PRUEBA.SELLO_LOCAL', origen: 'falso', datos: {} }));
    expect(await recibidos(padre, 'PRUEBA.SELLO_LOCAL'), 'despacharLocal tampoco se fía del llamador')
      .toEqual([{ origen: 'padre', datos: {} }]);
  });

  test('BC-16. Un iframe registrado que dice ser otro se descarta y se avisa', async ({ page }) => {
    const { padre, hijo, logs } = await montar(page);
    await escuchar(padre, 'PRUEBA.SUPLANTA');

    // Control: con su nombre de registro, el mismo mensaje por el mismo camino llega.
    await hijo.evaluate(() => globalThis.parent.postMessage(
      { tipo: 'PRUEBA.SUPLANTA', origen: 'hijo', datos: { n: 'control' }, id: 'supl-control', timestamp: Date.now() },
      globalThis.location.origin,
    ));
    await expect.poll(() => recibidos(padre, 'PRUEBA.SUPLANTA'), { timeout: 3_000 })
      .toEqual([{ origen: 'hijo', datos: { n: 'control' } }]);

    await hijo.evaluate(() => globalThis.parent.postMessage(
      { tipo: 'PRUEBA.SUPLANTA', origen: 'otro', datos: { n: 'falso' }, id: 'supl-falso', timestamp: Date.now() },
      globalThis.location.origin,
    ));
    // VENTANA-OBSERVACION: un mensaje que se hace pasar por otro no puede llegar a ningun handler
    await page.waitForTimeout(400);
    expect(await recibidos(padre, 'PRUEBA.SUPLANTA'), 'el que dice ser otro no llega')
      .toEqual([{ origen: 'hijo', datos: { n: 'control' } }]);
    expect(avisos(logs, /descarta PRUEBA\.SUPLANTA: dice venir de 'otro' pero lo envía 'hijo'/),
      'y se avisa de quién lo envió de verdad').toHaveLength(1);
  });

  test('BC-17. Con el bus importado pero sin inicializar no se envía nada', async ({ page }) => {
    const logs = [];
    page.on('console', (m) => logs.push({ tipo: m.type(), texto: m.text() }));
    await page.goto('/tests/e2e/fixtures/bus/sin-init.html');
    await page.waitForFunction(() => globalThis.__arnesListo === true
      && document.getElementById('nieto')?.contentWindow?.__arnesListo === true, null, { timeout: 15_000 });
    const nieto = page.frames().find((f) => f.name() === 'nieto');
    await escuchar(nieto, 'PRUEBA.SIN_INIT');

    const enviado = await page.evaluate(() => globalThis.mensajeria.enviarMensaje({ tipo: 'PRUEBA.SIN_INIT', destino: 'nieto', datos: {} }));
    // VENTANA-OBSERVACION: un envio sin nombre no puede llegar a ningun handler
    await page.waitForTimeout(400);
    expect(enviado, 'el envío tiene que decir que no ha salido').toBe(false);
    expect(await recibidos(nieto, 'PRUEBA.SIN_INIT'), 'y no llega nada').toEqual([]);
    expect(avisos(logs, /No se envía PRUEBA\.SIN_INIT: el bus de este frame aún no está inicializado/),
      'y se avisa').toHaveLength(1);
  });

  test('BC-18. Enviarse algo a uno mismo no sale y avisa: para eso está despacharLocal', async ({ page }) => {
    const { padre, hijo, logs } = await montar(page);
    await escuchar(padre, 'PRUEBA.A_SI_MISMO');
    await escuchar(hijo, 'PRUEBA.A_SI_MISMO');

    // El padre se llama 'padre': mandar a 'padre' desde arriba es mandarse a sí mismo.
    expect(await enviar(padre, { tipo: 'PRUEBA.A_SI_MISMO', destino: 'padre', datos: {} }), 'el padre a sí mismo').toBe(false);
    expect(await enviar(hijo, { tipo: 'PRUEBA.A_SI_MISMO', destino: 'hijo', datos: {} }), 'el hijo a sí mismo').toBe(false);
    const r = await conAcuse(hijo, { tipo: 'PRUEBA.A_SI_MISMO', destino: 'hijo', datos: {} });
    expect(r, 'con acuse, rechazo que dice por qué').toMatchObject({ ok: false, motivo: 'no-enviado' });
    // VENTANA-OBSERVACION: un envio a uno mismo no puede llegar a ningun handler
    await page.waitForTimeout(400);
    expect(await recibidos(padre, 'PRUEBA.A_SI_MISMO'), 'al padre no le llega').toEqual([]);
    expect(await recibidos(hijo, 'PRUEBA.A_SI_MISMO'), 'al hijo no le llega').toEqual([]);
    expect(avisos(logs, /padre no se envía PRUEBA\.A_SI_MISMO a sí mismo/), 'aviso en el padre').toHaveLength(1);
    expect(avisos(logs, /hijo no se envía PRUEBA\.A_SI_MISMO a sí mismo/), 'aviso en el hijo, uno por tipo').toHaveLength(1);

    // Control: por despacharLocal sí llega.
    await padre.evaluate(() => globalThis.mensajeria.despacharLocal({ tipo: 'PRUEBA.A_SI_MISMO', datos: { n: 1 } }));
    expect(await recibidos(padre, 'PRUEBA.A_SI_MISMO')).toEqual([{ origen: 'padre', datos: { n: 1 } }]);
  });
});

test.describe('BC — Destino: obligatorio, y \'broadcast\' es el único alias de todos', () => {
  test('BC-19. Un envío sin destino no sale y avisa', async ({ page }) => {
    const { hijo, logs } = await montar(page);
    expect(await enviar(hijo, { tipo: 'PRUEBA.SIN_DESTINO', datos: {} }), 'enviarMensaje sin destino no sale').toBe(false);
    const r = await conAcuse(hijo, { tipo: 'PRUEBA.SIN_DESTINO', datos: {} });
    expect(r, 'con acuse, tampoco: rechazo que dice por qué').toMatchObject({ ok: false, motivo: 'no-enviado' });
    expect(avisos(logs, /hijo no envía PRUEBA\.SIN_DESTINO: falta destino/), 'un aviso por tipo').toHaveLength(1);
  });

  test("BC-20. destino: 'todos' ya no hace broadcast", async ({ page }) => {
    const { padre, hijo, nieto, logs } = await montar(page);
    await escuchar(hijo, 'PRUEBA.TODOS_LEGACY');
    await escuchar(nieto, 'PRUEBA.TODOS_LEGACY');
    expect(await enviar(padre, { tipo: 'PRUEBA.TODOS_LEGACY', destino: 'todos', datos: {} }), "'todos' no es un destino valido").toBe(false);
    // VENTANA-OBSERVACION: un destino que ya no existe no puede llegar a ningun handler
    await page.waitForTimeout(400);
    expect(await recibidos(hijo, 'PRUEBA.TODOS_LEGACY')).toEqual([]);
    expect(avisos(logs, /Destino desconocido desde padre: 'todos'/), 'se avisa como destino desconocido').toHaveLength(1);
  });
});
