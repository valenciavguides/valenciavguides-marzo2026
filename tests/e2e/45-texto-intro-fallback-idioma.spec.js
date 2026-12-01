/**
 * 45-texto-intro-fallback-idioma.spec.js
 *
 * Grupo TI — cargarTextoIntro() (En-busca-del-tesoro.html, P11) muestra el texto
 * introductorio del idioma elegido, que monta ensamblarTexto() de js/data-loader.js con las
 * copias públicas de la entrada txt-intro y de sus párrafos (publico/textos/, las hace
 * tools/build-demo.js; ver el spec 149). Si las copias no traen el texto de la aventura, el aviso
 * sale en el idioma elegido (MSG_TEXTO_INTRO_NO_DISPONIBLE, js/traducciones-ui.js, 12 idiomas),
 * no en español fijo (TI-3). Si las copias no llegan, no es que el texto no exista: no sale
 * ningún aviso de «no disponible»; sigue el logo girando, y el texto queda en la lista de lo
 * que falta, que enseña el aviso del padre (TI-1; estudio K-178).
 *
 * Grupo AI — cargarAudioIntro() (mismo P11): para 11 de los 12 idiomas, audio-intro-{idioma}
 * existe pero con file:"" (solo español tiene grabación real, mismo hueco documentado en
 * §25.5f para el audio de las paradas). Antes de este fix, #btn-siguiente-audio-intro solo
 * se habilitaba con el evento 'play' real del reproductor — sin fichero, ese evento nunca
 * llega, y el usuario se queda bloqueado en P11 para siempre, incluso tras aceptar
 * explícitamente en P9 continuar sin audio (tieneAudiosDisponibles/mostrarAvisoSinAudio,
 * que ya detectan y avisan de este caso un paso antes). Sin audio: el botón se habilita
 * directamente y el reproductor se oculta (nada que reproducir).
 *
 * Con audio real, el reproductor nativo (<audio controls>) fue sustituido por uno propio
 * (#audio-intro-toggle-btn + barra de progreso) — el control nativo se dibuja distinto en
 * cada navegador/SO, así que el guante-hint (_iniciarGuantePlayHint) no podía apuntar de
 * forma fiable a su botón play interno; con un botón propio, su posición es exacta y
 * calculable con getBoundingClientRect() en cualquier pantalla (2026-08-19).
 *
 * Arnés de test: En-busca-del-tesoro.html se redirige a codigo-padre.html si se navega a
 * él como página de nivel superior (guardia deliberada — ver comentario al inicio del
 * archivo, excepción solo para ?despedida=1). Para cargarlo de verdad hay que insertarlo
 * como <iframe> real, igual que hace codigo-padre.html en producción: navegar primero a
 * cualquier página real del origen (para que el iframe comparta el mismo servidor/red),
 * inyectar el iframe con document.createElement, y localizar el frame resultante en
 * page.frames() por URL — el iframe recién insertado no está listo en el instante de
 * page.evaluate(), así que hace falta un polling corto (300ms) hasta que aparece.
 */
'use strict';

const { test, expect } = require('@playwright/test');

async function cargarComoIframe(page) {
  await page.goto('/audio-hijo3.html');
  await page.evaluate(() => {
    const f = document.createElement('iframe');
    f.id = 'f-seleccion-test';
    f.src = '/En-busca-del-tesoro.html';
    f.style.cssText = 'width:100vw;height:100vh;';
    document.body.appendChild(f);
  });
  let frame = null;
  for (let i = 0; i < 30 && !frame; i++) {
    frame = page.frames().find((fr) => /En-busca-del-tesoro/.test(fr.url()));
    if (!frame) await page.waitForTimeout(300);
  }
  await frame.waitForFunction(
    () => typeof globalThis.cargarTextoIntro === 'function',
    null, { timeout: 15_000 }
  );
  return frame;
}

test.describe('TI — cargarTextoIntro(): fallback traducido cuando falla la carga del texto (P11)', () => {
  test('TI-1. Sin las copias públicas (un 500), ningún «texto no disponible»: el texto espera con el logo girando, en lo que falta', async ({ page }) => {
    test.setTimeout(60_000);
    // El texto de introducción se monta con las copias de publico/textos/ (la entrada txt-intro y sus párrafos): un 500 del
    // servidor en esas peticiones, que se reintenta y se rinde a los 15 s. Lo que no ha llegado no es un texto que no existe.
    await page.route('**/publico/textos/**', (route) => route.fulfill({ status: 500, body: 'error' }));
    const frame = await cargarComoIframe(page);

    const resultado = await frame.evaluate(async () => {
      idiomaSeleccionado = 'ja'; // ligadura léxica real (let de script clásico) — no globalThis
      aventuraSeleccionada = 'Aventura1'; // la elegida en P7: al llegar a P11 la app ya la tiene
      const contenedor = document.getElementById('texto-intro-contenido');
      await cargarTextoIntro();
      return {
        texto: contenedor.textContent.trim(),
        esperando: contenedor.querySelector('.spinner-inline-spin') !== null,
        falta: globalThis.mensajeria.loQueFalta().map((f) => `${f.id} ${f.clase} ${f.numero}`),
      };
    });

    expect(resultado.esperando, 'el logo girando sigue').toBe(true);
    expect(resultado.texto, 'sin ningún mensaje: ni «no disponible» ni un error').toBe('');
    expect(resultado.falta, 'el texto, en lo que falta, con el 500 del servidor').toEqual(['P11-Aventura1-ja servidor 500']);
  });

  test('TI-2. Carga correcta (sin fallo) sigue mostrando el texto real, no el fallback', async ({ page }) => {
    const frame = await cargarComoIframe(page);
    const resultado = await frame.evaluate(async () => {
      idiomaSeleccionado = 'es';
      aventuraSeleccionada = 'Aventura1'; // la elegida en P7: al llegar a P11 la app ya la tiene
      const contenedor = document.getElementById('texto-intro-contenido');
      await cargarTextoIntro();
      return contenedor.textContent;
    });

    expect(resultado, 'Con carga real correcta debe mostrar el texto de la aventura, no un aviso de fallback').toContain('Calle de los Serranos');
  });

  test('TI-3. Sin el texto de introducción de la aventura en las copias: el aviso en el idioma elegido, no en español fijo', async ({ page }) => {
    // La copia de las entradas de introducción llega, pero sin la de esta aventura: el texto no existe, y lo dice el aviso.
    await page.route('**/publico/textos/intro.json*', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
    const frame = await cargarComoIframe(page);
    const resultado = await frame.evaluate(async () => {
      idiomaSeleccionado = 'ja';
      aventuraSeleccionada = 'Aventura1';
      const contenedor = document.getElementById('texto-intro-contenido');
      await cargarTextoIntro();
      return contenedor.textContent;
    });
    expect(resultado).toContain('紹介文は現在読み込めませんでした。');
    expect(resultado, 'No debe caer al español fijo cuando el idioma elegido es otro').not.toContain('Texto introductorio no disponible');
  });
});

test.describe('AI — cargarAudioIntro(): #btn-siguiente-audio-intro no se queda bloqueado sin audio real', () => {
  test('AI-1. Sin fichero real de audio (inglés): el botón se habilita directamente y el reproductor se oculta', async ({ page }) => {
    const frame = await cargarComoIframe(page);
    const resultado = await frame.evaluate(async () => {
      idiomaSeleccionado = 'en'; // audio-intro-en existe pero con file:""
      aventuraSeleccionada = 'Aventura1'; // la elegida en P7: al llegar a P11 la app ya la tiene
      const btn = document.getElementById('btn-siguiente-audio-intro');
      const disabledAntes = btn.disabled;
      await cargarAudioIntro();
      const container = document.getElementById('audio-player-container');
      return { disabledAntes, disabledDespues: btn.disabled, containerDisplay: container.style.display };
    });

    expect(resultado.disabledAntes, 'Empieza deshabilitado, como siempre').toBe(true);
    expect(resultado.disabledDespues, 'Sin audio real, debe habilitarse directamente, sin esperar el evento play').toBe(false);
    expect(resultado.containerDisplay, 'Sin nada que reproducir, el reproductor no debe mostrarse').toBe('none');
  });

  test('AI-2. Con fichero real de audio (español): el botón NO se habilita solo — sigue exigiendo el evento play real', async ({ page }) => {
    const frame = await cargarComoIframe(page);
    const resultado = await frame.evaluate(async () => {
      idiomaSeleccionado = 'es'; // único idioma con fichero real grabado
      aventuraSeleccionada = 'Aventura1'; // la elegida en P7: al llegar a P11 la app ya la tiene
      const btn = document.getElementById('btn-siguiente-audio-intro');
      await cargarAudioIntro();
      const audio = document.getElementById('audio-intro-player');
      const container = document.getElementById('audio-player-container');
      return { disabledTrasCargar: btn.disabled, src: audio.src, containerDisplay: container.style.display };
    });

    expect(resultado.disabledTrasCargar, 'Con audio real disponible, el botón sigue bloqueado hasta que el usuario pulse play de verdad — el fix no debe tocar este camino').toBe(true);
    expect(resultado.src, 'El fichero real de audio debe asignarse igual que siempre').toMatch(/\.mp3$/);
    expect(resultado.containerDisplay, 'Con audio real, el reproductor debe mostrarse').not.toBe('none');
  });

  test('AI-3. Pulsar el botón propio reproduce el audio real, cambia el icono a pausa, y habilita "siguiente"', async ({ page }) => {
    const frame = await cargarComoIframe(page);
    await frame.evaluate(async () => {
      idiomaSeleccionado = 'es';
      aventuraSeleccionada = 'Aventura1'; // la elegida en P7: al llegar a P11 la app ya la tiene
      await cargarAudioIntro();
      // btn-siguiente-audio-intro se habilita desde el listener 'play' que engancha
      // _iniciarGuantePlayHint() (no cargarAudioIntro()) — en la app real, el dispatcher
      // de P11 llama a las dos siempre juntas; aquí hay que replicarlo explícitamente.
      _iniciarGuantePlayHint();
    });

    // .click() de Playwright exige actionability real (layout/visibilidad) — #pantalla11
    // usa height:100dvh, que en este arnés (iframe anidado dentro de otra página, sin
    // pasar por el ciclo real de arranque de la app) resuelve a 0, así que no hay layout
    // real que pulsar. Lo que de verdad importa aquí es el cableado del evento (el
    // onclick llama a audioPlayer.play(), y el 'play' real dispara el resto) — se
    // ejercita con un click programático (igual de real para la lógica bajo prueba, solo
    // distinto en no depender de layout/visibilidad de este arnés).
    await frame.evaluate(() => document.getElementById('audio-intro-toggle-btn').click());
    // Esperar a que el evento 'play' real del <audio> se dispare y propague (icono +
    // btn-siguiente-audio-intro), no una espera ciega — ver EJE 23 (esperas ciegas).
    await frame.waitForFunction(
      () => document.getElementById('audio-intro-toggle-icon').src.includes('boton-audio-pausa.png'),
      null, { timeout: 5000 }
    );

    const resultado = await frame.evaluate(() => ({
      paused: document.getElementById('audio-intro-player').paused,
      iconoSrc: document.getElementById('audio-intro-toggle-icon').src,
      btnSiguienteDisabled: document.getElementById('btn-siguiente-audio-intro').disabled,
    }));

    expect(resultado.paused, 'Pulsar el botón debe reproducir de verdad el <audio> subyacente').toBe(false);
    expect(resultado.iconoSrc, 'El icono debe cambiar a pausa mientras suena').toContain('boton-audio-pausa.png');
    expect(resultado.btnSiguienteDisabled, 'El evento play real debe habilitar "siguiente", igual que con el reproductor nativo antes').toBe(false);
  });

  test('AI-4. _posicionarGuanteSobreBoton() calcula left/top a partir de la posición real del botón, no una coordenada fija adivinada', async ({ page }) => {
    const frame = await cargarComoIframe(page);
    await frame.evaluate(async () => {
      idiomaSeleccionado = 'es';
      aventuraSeleccionada = 'Aventura1'; // la elegida en P7: al llegar a P11 la app ya la tiene
      await cargarAudioIntro();
    });

    // Mismo motivo que en AI-3 (100dvh → 0 en este arnés): en vez de depender del layout
    // real para producir rects no-nulos, se sustituye getBoundingClientRect() por valores
    // sintéticos conocidos en los 3 elementos que usa _posicionarGuanteSobreBoton(), y se
    // comprueba que el cálculo (no adivinado, real) coloca el guante centrado sobre el
    // botón y apoyado justo encima — la fórmula es la misma que correría con rects reales.
    const resultado = await frame.evaluate(() => {
      const pantalla = document.getElementById('pantalla11');
      const boton = document.getElementById('audio-intro-toggle-btn');
      const guante = document.getElementById('guante-play-hint');

      pantalla.getBoundingClientRect = () => ({ left: 0, top: 0, right: 400, bottom: 800, width: 400, height: 800 });
      boton.getBoundingClientRect = () => ({ left: 120, top: 300, right: 180, bottom: 360, width: 60, height: 60 });
      guante.getBoundingClientRect = () => ({ left: 0, top: 0, right: 90, bottom: 90, width: 90, height: 90 });

      _posicionarGuanteSobreBoton(guante, boton);
      return { left: guante.style.left, top: guante.style.top };
    });

    // Botón sintético: 120..180 × 300..360 (centro en 150, 330). Guante: 90×90. La punta del dedo, en las fracciones
    // PUNTA_DEL_GUANTE de su imagen, tiene que caer en el centro del botón. Con medidas reales, el spec 265.
    const punta = await frame.evaluate(() => PUNTA_DEL_GUANTE);
    expect(parseFloat(resultado.left) + 90 * punta.x, 'la punta del dedo, en el centro del botón (x)').toBeCloseTo(150, 3);
    expect(parseFloat(resultado.top) + 90 * punta.y, 'la punta del dedo, en el centro del botón (y)').toBeCloseTo(330, 3);
  });
});
