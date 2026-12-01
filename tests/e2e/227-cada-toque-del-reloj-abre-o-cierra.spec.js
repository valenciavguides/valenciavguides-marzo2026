/**
 * 227 — Cada toque en el reloj de hijo1 abre o cierra su ventana, y el gesto del código pide cinco en menos de 2 s
 *
 * POR QUE EXISTE
 *
 * Cada toque en un icono del menú de «más opciones» de hijo1 cierra el menú. El del reloj también lo cerraba, y el gesto
 * de los cinco toques (el código del modo desarrollador, §24) solo podía darse porque, desde el segundo toque, el toque
 * se perdía: la ventana del reloj no se cerraba, el usuario seguía tocando y al quinto salía la ventana del código. El
 * usuario lo quiere así: el icono del reloj no cierra el menú, cada toque abre o cierra la ventana, y el gesto pide cinco
 * toques en menos de 2 s en total, difícil de hacer sin querer.
 *
 *   GR-1  Cinco toques seguidos en el reloj: cinco avisos de abrir o cerrar la ventana, el menú sigue abierto, y el gesto
 *         del código sale una vez.
 *   GR-2  Cinco toques espaciados (más de 2 s entre el primero y el quinto): cinco avisos, y ningún gesto.
 *   GR-3  Control: otro icono del menú (el listado de paradas) lo sigue cerrando.
 *
 * Con toques de verdad (táctil), con hijo1 dentro de marco-vacio.html, que le hace de padre: lo que manda queda en lo que
 * recibe el marco. El marco tiene el tamaño de su columna en el padre, porque hijo1 mide sus iconos con su ancho.
 *
 * ROJO ANTES QUE VERDE: con el reloj que cierra el menú y el gesto que se traga los toques caen los tres primeros
 * (GR-1: un solo aviso y el menú cerrado; GR-2: el gesto sale con toques a menos de 5 s); GR-3 pasa antes y después.
 */
'use strict';

const { test, expect } = require('@playwright/test');
const { abrirHijoEnMarco, recibidosPorElMarco } = require('./helpers/boot');

// Los toques, con el dedo (hasTouch). Sin isMobile: Firefox no lo admite (cae al crear el contexto), y lo que se vigila
// aquí son los toques del reloj, no la emulación de un móvil.
test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

const cuantos = async (page, tipo) => (await recibidosPorElMarco(page)).filter((m) => m.tipo === tipo).length;

async function abrirHijo1(page) {
  const hijo = await abrirHijoEnMarco(page, 'extrainfo-hijo1.html', { confirmar: true });
  // El tamaño de su columna en el padre (#hijo1-opciones): con el marco a pantalla completa los iconos salen fuera de la vista.
  await page.evaluate(() => {
    document.getElementById('marco-hijo').style.cssText = 'position:fixed;left:1.5px;bottom:0;border:0;display:block;'
      + 'width:clamp(44px,7.2vh,80px);height:calc(7 * clamp(44px,7.2vh,80px) + 26px);';
  });
  await expect.poll(() => hijo.evaluate(() => document.getElementById('mas-opciones').getBoundingClientRect().width > 0), { message: 'hijo1 se dibuja en su columna' }).toBe(true);
  return hijo;
}
const relojVisible = (hijo) => hijo.evaluate(() => getComputedStyle(document.getElementById('icono-temporizador')).display !== 'none');
async function abrirMenu(hijo) {
  await hijo.locator('#mas-opciones').tap();
  await expect.poll(() => relojVisible(hijo), { message: 'el menú se abre y enseña el reloj' }).toBe(true);
}

test.describe('GR — El reloj de hijo1: cada toque abre o cierra, y el gesto pide cinco en menos de 2 s', () => {
  test('GR-1. Cinco toques seguidos: cinco avisos, el menú abierto y el gesto una vez', async ({ page }) => {
    const hijo = await abrirHijo1(page);
    await abrirMenu(hijo);
    for (let i = 1; i <= 5; i++) {
      expect(await relojVisible(hijo), `antes del toque ${i}, el reloj sigue a la vista: el menú no se ha cerrado`).toBe(true);
      await hijo.locator('#icono-temporizador').tap();
    }
    await expect.poll(() => cuantos(page, 'TEMPORIZADOR.TOGGLE'), { message: 'cada toque abre o cierra la ventana' }).toBe(5);
    await expect.poll(() => cuantos(page, 'CONTROL.DEV_CINCO_TOQUES'), { message: 'cinco toques en menos de 2 s: el gesto' }).toBe(1);
    expect(await relojVisible(hijo), 'el menú sigue abierto').toBe(true);
  });

  test('GR-2. Cinco toques espaciados: cinco avisos y ningún gesto', async ({ page }) => {
    const hijo = await abrirHijo1(page);
    await abrirMenu(hijo);
    const inicio = Date.now();
    for (let i = 1; i <= 5; i++) {
      expect(await relojVisible(hijo), `antes del toque ${i}, el reloj sigue a la vista`).toBe(true);
      await hijo.locator('#icono-temporizador').tap();
      // VENTANA-OBSERVACION: el ritmo del usuario que abre y cierra la ventana sin prisa, más de 2 s para los cinco
      if (i < 5) await page.waitForTimeout(650);
    }
    expect(Date.now() - inicio, 'precondición: más de 2 s entre el primero y el quinto').toBeGreaterThan(2_000);
    await expect.poll(() => cuantos(page, 'TEMPORIZADOR.TOGGLE'), { message: 'cada toque abre o cierra la ventana' }).toBe(5);
    // VENTANA-OBSERVACION: que el gesto NO sale no admite poll; los cinco toques ya están dados
    await page.waitForTimeout(500);
    expect(await cuantos(page, 'CONTROL.DEV_CINCO_TOQUES'), 'con más de 2 s entre el primero y el quinto, no hay gesto').toBe(0);
  });

  test('GR-3. Control: otro icono del menú lo sigue cerrando', async ({ page }) => {
    const hijo = await abrirHijo1(page);
    await abrirMenu(hijo);
    await hijo.locator('#icono-listado-paradas').tap();
    await expect.poll(() => cuantos(page, 'PARADAS.LISTADO_TOGGLE'), { message: 'el listado se pide' }).toBe(1);
    await expect.poll(() => relojVisible(hijo), { message: 'y el menú se cierra' }).toBe(false);
  });
});
