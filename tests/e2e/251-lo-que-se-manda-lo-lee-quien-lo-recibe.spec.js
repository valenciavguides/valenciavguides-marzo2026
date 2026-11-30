/**
 * 251 — Lo que se manda, lo lee quien lo recibe
 *
 * POR QUE EXISTE
 *
 * Una clave que el marco que recibe el mensaje no lee viaja para nada, y quien la mira en el emisor cree que sirve. El
 * extractor de cargas (tools/auditoria/extract-payload.cjs) mira, para cada envío con un destino literal, las claves que no
 * lee ningún lector del marco que lo recibe (la página y lo que carga, con el bus): un tipo puede ir en varias direcciones,
 * y una clave que lee un destino puede no leerla otro (el padre reenvía a hijo3 lo que le llega de hijo1). Sin destino
 * literal (la respuesta a quien preguntó, un destino en una variable), el envío se compara con todos los lectores del tipo.
 *
 *   QL-1  Ningún envío lleva una clave que su destino no lee, salvo las del código validado (SELECCION.CODIGO_VALIDADO:
 *         aventura, idioma y email), preparadas para el backend (guía §16). Fuera de la cuenta: `timestamp` (el bus pone
 *         también el suyo en el sobre); los avisos de error y de rechazo (SISTEMA.ERROR y SISTEMA.NACK: su detalle es para
 *         saber qué ha fallado, y lo escribe textoDeUnAviso); y lo que el bus contesta y lee por dentro (el latido, su
 *         respuesta y lo que falta). Control: el extractor ve más de cien envíos, y las claves del código validado.
 *   QL-2  Los envíos cuyo lector pasa el mensaje entero a otra función, que el extractor no puede seguir, son los revisados
 *         a mano: cada uno con la clave que no ve y quién la lee de verdad (abajo, REVISADOS).
 *
 * ROJO ANTES QUE VERDE: con las claves que nadie leía caen los dos: QL-1 con veinte envíos, y QL-2 con los reenvíos de
 * UI.ACCION_USUARIO a hijo3 y las respuestas al cambio de modo (el lector de hijo3 pasaba el mensaje a una función que no
 * lo usaba, y el de js/app.js guardaba el mensaje entero sin leerlo).
 */
'use strict';

const { test, expect } = require('@playwright/test');
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const RAIZ = path.join(__dirname, '..', '..');
const FUERA_DE_LA_CUENTA = new Set(['SISTEMA.ERROR', 'SISTEMA.NACK', 'SISTEMA.HEARTBEAT', 'SISTEMA.HEARTBEAT_RESPONSE', 'SISTEMA.LO_QUE_FALTA']);
const BACKEND = ['SELECCION.CODIGO_VALIDADO En-busca-del-tesoro.html → padre: aventura, idioma, email'];
// Envíos con un lector que el extractor no puede seguir, leídos a mano: la clave que no ve y quién la lee de verdad.
const REVISADOS = [
  'AVENTURA.TIEMPO_ACTUALIZADO extrainfo-hijo1.html → padre: estado', // _pintarReloj (el color del reloj)
  'NAVEGACION.ACTUALIZAR_ESTADO codigo-padre.html → hijo2: retoActivo', // _aplicarDatosEstado
  'NAVEGACION.ACTUALIZAR_ESTADO js/funciones-mapa.js → hijo2: distanciaAlCamino, fiable', // _aplicarDatosEstado
  'NAVEGACION.GPS.ESTADO_ACTUALIZADO codigo-padre.html → hijo2: activo, permisos, precision, error', // hijo2 lo escribe entero en su registro
  'RETO.ESTADO_CASA codigo-padre.html → hijo4: tipo', // hijo4 lo escribe entero en su registro
  'SELECCION.AVENTURA_ACTIVADA En-busca-del-tesoro.html → padre: terminosAceptados', // el padre escribe el mensaje entero en su registro
  'SISTEMA.CAMBIO_MODO codigo-padre.html → (todos los lectores): timestampCompra', // _activarAventura (la hora de la compra)
  'SISTEMA.PADRE_CONFIRMA_HIJO_LISTO codigo-padre.html → (todos los lectores): mensaje', // el apretón de manos (§10.24): la selección lo escribe entero en su registro
  'TEMPORIZADOR.TOGGLE extrainfo-hijo1.html → padre: tiempoRestante, estado', // _pintarReloj
].sort();

/** Lo que el extractor dice por destino, sin `timestamp` y sin los tipos que quedan fuera de la cuenta. */
function porDestino() {
  const salida = fs.mkdtempSync(path.join(os.tmpdir(), 'vv-ql-'));
  execFileSync(process.execPath, [path.join(RAIZ, 'tools', 'auditoria', 'extract-payload.cjs')], {
    cwd: RAIZ, env: { ...process.env, AUDITORIA_SALIDA: salida }, stdio: 'ignore',
  });
  const { emisores, porDestino: filas } = JSON.parse(fs.readFileSync(path.join(salida, 'payload.json'), 'utf8'));
  const texto = (p) => `${p.tipo} ${p.rel} → ${p.destino ?? '(todos los lectores)'}: ${p.sinLeer.filter((k) => k !== 'timestamp').join(', ')}`;
  const cuentan = filas.filter((p) => !FUERA_DE_LA_CUENTA.has(p.tipo) && (p.sinLector || p.sinLeer.some((k) => k !== 'timestamp')));
  return {
    envios: Object.values(emisores).flat().length,
    ciertos: [...new Set(cuentan.filter((p) => !p.incierto).map(texto))].sort(),
    inciertos: [...new Set(cuentan.filter((p) => p.incierto).map(texto))].sort(),
  };
}

test.describe('QL — Lo que se manda, lo lee quien lo recibe', () => {
  test('QL-1. Ningún envío lleva una clave que su destino no lee (salvo las del código validado, para el backend)', () => {
    const r = porDestino();
    expect(r.envios, 'control: los envíos que ve el extractor').toBeGreaterThan(100);
    expect(r.ciertos, 'claves que el destino no lee').toEqual(BACKEND);
  });

  test('QL-2. Los envíos con un lector que el extractor no puede seguir son los revisados a mano', () => {
    expect(porDestino().inciertos, 'con lector dinámico: cada uno, revisado').toEqual(REVISADOS);
  });
});
