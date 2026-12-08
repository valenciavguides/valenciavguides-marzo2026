#!/usr/bin/env node
/**
 * build-mapas-de-ruta.js — la imagen de la ruta de cada aventura, la que enseña P7 antes de pagar.
 *
 *   node tools/build-mapas-de-ruta.js              las rehace todas, en el disco (npm run build:mapas-de-ruta)
 *   node tools/build-mapas-de-ruta.js --comprobar  no escribe: sale con 1 si falta alguna o los datos de su ruta han
 *                                                  cambiado desde que se hizo
 *   Un flag que no conoce lo para con error, sin hacer nada (tools/lib/argumentos.js).
 *
 * POR QUÉ EXISTE
 *
 * Al elegir una aventura en la selección (P7), antes de pagar, el cliente ve por dónde va: la línea de la ruta y un 🏛️ en
 * cada monumento, sin número ni nombre, para no adelantar las paradas (decisión del usuario). Es una imagen y no un mapa:
 * antes de pagar no se descarga ninguna coordenada. La hace este script con los mismos datos que pinta el mapa completo,
 * así que cuando cambia una ruta hay que rehacerla; la huella de los datos de cada una (MAPAS_DE_RUTA_HUELLAS) dice cuáles.
 *
 * QUÉ PINTA
 *
 *   - La ortofoto PNOA del IGN, con la pintura de lejos del satélite del padre (PINTURA_SATELITE_LEJOS, js/estilos-mapa.js:
 *     la imagen se ve entera y pequeña), y su atribución en una línea.
 *   - La ruta como la pinta el mapa completo (mapa-completo.html, pintarRuta): el punto de cada inicio y parada y el camino
 *     de cada tramo (puntosDelCamino, js/utils.js), en orden; el mismo azul, con un borde blanco para verse sobre la foto.
 *   - Un 🏛️ en cada referencia, sin número ni nombre; el de salida (el número 1, las Torres de Serranos en las siete), en su
 *     sitio, más grande y en morado, como en el mapa completo (esElMonumentoDeSalida, js/estilos-mapa.js).
 *   - El logo alargado y una rosa de los vientos que señala el norte real, cada uno en el hueco que más se aparta de la
 *     línea y de los 🏛️ (no tapan ninguno).
 *   En vertical, 1080×1920. Si la ruta es alargada, el mapa se gira para que su eje largo vaya de arriba abajo.
 *
 * CÓMO
 *
 * Levanta el servidor de desarrollo (js/server.js, puerto 8080; si ya hay uno contestando, usa ese) y pinta cada imagen en
 * el Chromium de Playwright con MapLibre, como las pinta la app. Necesita internet: las teselas del IGN. Las imágenes van
 * a las rutas de MAPAS_DE_RUTA (js/mapas-de-ruta.js); su copia pública, la de P7 y la demo, la hace build-demo.
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const crypto = require('node:crypto');
const { spawn } = require('node:child_process');
const { argumentosConocidos } = require('./lib/argumentos.js');
const { importarModulo } = require('./lib/importar-texto.js');

const RAIZ = path.resolve(__dirname, '..');
const flags = argumentosConocidos('build-mapas-de-ruta', ['--comprobar']);
const SOLO_COMPROBAR = flags.has('--comprobar');
const HUELLAS = path.join(__dirname, 'mapas-de-ruta-huellas.json');
const ANCHO = 1080;
const ALTO = 1920;
const URL_BASE = 'http://localhost:8080';
// La atribución de la ortofoto (licencia CC BY 4.0 del IGN): la imagen es una obra derivada de la PNOA.
const ATRIBUCION = 'Obra derivada de PNOA · CC BY 4.0 scne.es';

/** La huella de lo que dibuja la imagen de una aventura: la ruta y las referencias, en orden. */
function huellaDe(entradas) {
    const dibujado = entradas
        .filter((e) => ['inicio', 'parada', 'tramo', 'referencia'].includes(e.tipo))
        .map((e) => [e.tipo, e.coordenadas, e.inicio, e.waypoints, e.fin]);
    return crypto.createHash('sha256').update(JSON.stringify(dibujado)).digest('hex').slice(0, 16);
}

const contesta = () => new Promise((ok) => {
    const peticion = http.get(URL_BASE, (r) => { r.resume(); ok(true); });
    peticion.on('error', () => ok(false));
    peticion.setTimeout(2000, () => { peticion.destroy(); ok(false); });
});

async function servidor() {
    if (await contesta()) return null;
    const hijo = spawn(process.execPath, ['js/server.js'], { cwd: RAIZ, stdio: 'ignore' });
    for (let i = 0; i < 50; i++) {
        if (await contesta()) return hijo;
        await new Promise((ok) => setTimeout(ok, 200));
    }
    hijo.kill();
    throw new Error('el servidor de desarrollo (js/server.js) no contesta en el puerto 8080');
}

// La página donde se pinta: un módulo que carga lo de la app (estilos del mapa, puntosDelCamino) y deja una función.
const PAGINA = `<!doctype html><html lang="es"><head><meta charset="utf-8"><link rel="stylesheet" href="/css/textos.css">
<link rel="stylesheet" href="/js/vendor/maplibre-gl.css"><script src="/js/vendor/maplibre-gl-csp.js"></script>
<style>html,body{margin:0;background:#fff}#lienzo{position:relative;width:${ANCHO}px;height:${ALTO}px;overflow:hidden}
#m{position:absolute;inset:0}
.mon{position:absolute;transform:translate(-50%,-50%);width:52px;height:52px;border-radius:50%;background:#fff;border:2px solid #8B6914;
box-shadow:0 1px 4px rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;font-size:28px;line-height:1}
.mon.salida{width:66px;height:66px;font-size:36px;background:var(--vv-color-salida);border:4px solid #fff;
box-shadow:0 0 0 2px var(--vv-color-salida-borde),0 2px 8px rgba(0,0,0,.55)}
.pie{position:absolute;left:0;right:0;bottom:0;height:46px;background:rgba(255,255,255,.92);font:24px 'VV Atkinson',sans-serif;color:#444;
display:flex;align-items:center;padding:0 22px}
.logo{position:absolute;background:rgba(255,255,255,.9);border-radius:22px;padding:14px 22px;box-shadow:0 2px 8px rgba(0,0,0,.35)}
.logo img{display:block;width:100%;height:auto}
.rosa{position:absolute}</style>
<script type="module">
import { fuentePNOA, PINTURA_SATELITE_LEJOS, capasDeLinea, esElMonumentoDeSalida } from '/js/estilos-mapa.js';
import { puntosDelCamino } from '/js/utils.js';
maplibregl.setWorkerUrl('/js/vendor/maplibre-gl-csp-worker.js');
globalThis.pintarMapaDeRuta = (entradas) => globalThis.pintar(entradas, { fuentePNOA, PINTURA_SATELITE_LEJOS, capasDeLinea, esElMonumentoDeSalida, puntosDelCamino });
globalThis.__listo = true;
</script></head><body><div id="lienzo"><div id="m"></div></div></body></html>`;

// La rosa de los vientos: una estrella de ocho puntas (las cuatro largas, mitad clara y mitad oscura, con el norte en
// rojo; las cuatro cortas, verdes) y N, E, S y O. El norte del dibujo mira arriba; la gira el mapa.
const ROSA = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-110 -110 220 220">
<defs><filter id="s" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="2" stdDeviation="3" flood-opacity=".45"/></filter></defs>
<g filter="url(#s)"><circle r="62" fill="rgba(255,255,255,.88)" stroke="#1a5276" stroke-width="3"/>
${[45, 135, 225, 315].map((a) => `<g transform="rotate(${a})"><polygon points="0,-58 9,-9 0,0" fill="#7cb342"/><polygon points="0,-58 -9,-9 0,0" fill="#33691e"/></g>`).join('')}
${[0, 90, 180, 270].map((a) => `<g transform="rotate(${a})"><polygon points="0,-86 13,-13 0,0" fill="${a === 0 ? '#c0392b' : '#d9e6ef'}"/><polygon points="0,-86 -13,-13 0,0" fill="${a === 0 ? '#7b241c' : '#1a5276'}"/></g>`).join('')}
<circle r="7" fill="#fff" stroke="#1a5276" stroke-width="3"/></g>
<g font-family="VV Lexend, sans-serif" font-weight="700" font-size="26" text-anchor="middle" dominant-baseline="central" fill="#1a5276" stroke="#fff" stroke-width="5" paint-order="stroke">
<text x="0" y="-98" fill="#c0392b">N</text><text x="98" y="0">E</text><text x="0" y="98">S</text><text x="-98" y="0">O</text></g></svg>`;

/** Se ejecuta en la página (la pasa Playwright como texto): pinta una aventura y espera a que todo haya llegado. */
async function pintar(entradas, { fuentePNOA, PINTURA_SATELITE_LEJOS, capasDeLinea, esElMonumentoDeSalida, puntosDelCamino }) {
    const { ANCHO, ALTO, ROSA, ATRIBUCION } = globalThis.__constantes;
    const ruta = [];
    for (const e of entradas) {
        if (e.tipo === 'parada' || e.tipo === 'inicio') ruta.push([e.coordenadas.lng, e.coordenadas.lat]);
        else if (e.tipo === 'tramo') for (const p of puntosDelCamino(e)) ruta.push([p.lng, p.lat]);
    }
    // El monumento de salida (el número 1: las Torres de Serranos en las siete), en su sitio y en morado: un color que no
    // sale ni en la foto ni en la línea, ni es el verde o el rojo de lo actual y lo completado. Uno por aventura.
    const referencias = entradas.filter((e) => e.tipo === 'referencia');
    const enElMapa = (e) => [e.coordenadas.lng, e.coordenadas.lat];
    const monumentos = referencias.filter((e) => !esElMonumentoDeSalida(e)).map(enElMapa);
    const salida = referencias.filter(esElMonumentoDeSalida).map(enElMapa);
    if (salida.length !== 1) throw new Error(`${salida.length} monumentos de salida (el número 1 del mapa); tiene que haber uno`);
    const todos = [...ruta, ...monumentos, ...salida];
    // El giro: el eje largo de los puntos (componentes principales, en metros), de arriba abajo si la ruta es alargada.
    const lat0 = todos.reduce((s, p) => s + p[1], 0) / todos.length;
    const lng0 = todos.reduce((s, p) => s + p[0], 0) / todos.length;
    const kx = 111320 * Math.cos(lat0 * Math.PI / 180);
    const ky = 110540;
    let sxx = 0, syy = 0, sxy = 0;
    for (const [lng, lat] of todos) { const x = (lng - lng0) * kx, y = (lat - lat0) * ky; sxx += x * x; syy += y * y; sxy += x * y; }
    const radio = Math.hypot((sxx - syy) / 2, sxy);
    const alargada = Math.sqrt(((sxx + syy) / 2 + radio) / Math.max((sxx + syy) / 2 - radio, 1)) > 1.35;
    let bearing = 0;
    if (alargada) {
        bearing = 90 - 0.5 * Math.atan2(2 * sxy, sxx - syy) * 180 / Math.PI;
        while (bearing > 90) bearing -= 180;
        while (bearing < -90) bearing += 180;
    }
    const linea = { type: 'Feature', geometry: { type: 'LineString', coordinates: ruta } };
    const map = new maplibregl.Map({
        container: 'm', attributionControl: false, interactive: false, center: [lng0, lat0], zoom: 14, bearing,
        style: { version: 8, sources: { pnoa: fuentePNOA(), ruta: { type: 'geojson', data: linea } }, layers: [
            { id: 'pnoa', type: 'raster', source: 'pnoa', paint: PINTURA_SATELITE_LEJOS },
            // La línea, con su borde blanco para verse sobre la foto (capasDeLinea, js/estilos-mapa.js).
            ...capasDeLinea('ruta', 'ruta', { 'line-color': '#2255cc', 'line-width': 10 }, { borde: 6 }),
        ] },
    });
    // El encuadre se mide en la pantalla ya girada: cameraForBounds encajaría la caja de latitud y longitud, que girada es
    // mucho mayor que la ruta.
    const PAD = { top: 120, bottom: 140, left: 80, right: 80 };
    const caja = () => {
        const ps = todos.map((p) => map.project(p));
        return { x0: Math.min(...ps.map((p) => p.x)), x1: Math.max(...ps.map((p) => p.x)), y0: Math.min(...ps.map((p) => p.y)), y1: Math.max(...ps.map((p) => p.y)) };
    };
    const c0 = caja();
    const escala = Math.min((ANCHO - PAD.left - PAD.right) / (c0.x1 - c0.x0), (ALTO - PAD.top - PAD.bottom) / (c0.y1 - c0.y0));
    map.jumpTo({ center: map.unproject([(c0.x0 + c0.x1) / 2, (c0.y0 + c0.y1) / 2]), zoom: 14 + Math.log2(escala), bearing });
    const c1 = caja();
    map.panBy([(c1.x0 + c1.x1) / 2 - (PAD.left + (ANCHO - PAD.left - PAD.right) / 2), (c1.y0 + c1.y1) / 2 - (PAD.top + (ALTO - PAD.top - PAD.bottom) / 2)], { animate: false });
    await new Promise((ok) => { map.once('idle', ok); setTimeout(ok, 90_000); });

    const lienzo = document.getElementById('lienzo');
    const enPantalla = (p) => { const q = map.project(p); return [q.x, q.y]; };
    // Lo que no se puede tapar: la línea (muestreada cada 12 px) y los 🏛️, cada punto con su radio.
    const ocupado = [];
    const rp = ruta.map(enPantalla);
    for (let i = 0; i < rp.length - 1; i++) {
        const [a, b] = [rp[i], rp[i + 1]];
        const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 12));
        for (let k = 0; k <= n; k++) ocupado.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, 16]);
    }
    const ponerMonumento = (p, clase, radio) => {
        const [x, y] = enPantalla(p);
        ocupado.push([x, y, radio]);
        const d = document.createElement('div');
        d.className = clase;
        d.textContent = '🏛️';
        d.style.left = `${x}px`;
        d.style.top = `${y}px`;
        lienzo.appendChild(d);
    };
    for (const m of monumentos) ponerMonumento(m, 'mon', 30);
    // El de salida, el último: encima de los demás.
    ponerMonumento(salida[0], 'mon salida', 38);
    const pie = document.createElement('div');
    pie.className = 'pie';
    pie.textContent = ATRIBUCION;
    lienzo.appendChild(pie);
    // El hueco: entre cajas candidatas cada 20 px, la que más se aparta de todo lo ocupado.
    const holgura = (x, y, w, h) => {
        let m = Infinity;
        for (const [px, py, r] of ocupado) m = Math.min(m, Math.hypot(Math.max(x - px, 0, px - (x + w)), Math.max(y - py, 0, py - (y + h))) - r);
        return m;
    };
    const hueco = (w, h) => {
        let mejor = null;
        for (let y = 20; y + h <= ALTO - 46 - 20; y += 20) for (let x = 20; x + w <= ANCHO - 20; x += 20) {
            const g = holgura(x, y, w, h);
            if (!mejor || g > mejor.g) mejor = { x, y, g };
        }
        return mejor;
    };
    const logo = document.createElement('div');
    logo.className = 'logo';
    logo.innerHTML = '<img src="/imagenes/imagenes-aplicación/logo_alargado_3.png" alt="">';
    logo.style.width = '426px';
    lienzo.appendChild(logo);
    const img = logo.querySelector('img');
    await new Promise((ok) => { if (img.complete) ok(); else { img.onload = ok; img.onerror = ok; } });
    if (!img.naturalWidth) throw new Error('el logo (logo_alargado_3.png) no ha llegado');
    const LOGO_W = logo.offsetWidth;
    const LOGO_H = logo.offsetHeight;
    const sitioLogo = hueco(LOGO_W, LOGO_H);
    logo.style.left = `${sitioLogo.x}px`;
    logo.style.top = `${sitioLogo.y}px`;
    for (let x = sitioLogo.x; x <= sitioLogo.x + LOGO_W; x += 20) for (let y = sitioLogo.y; y <= sitioLogo.y + LOGO_H; y += 20) ocupado.push([x, y, 20]);
    const LADO_ROSA = 230;
    const sitioRosa = hueco(LADO_ROSA, LADO_ROSA);
    const rosa = document.createElement('div');
    rosa.className = 'rosa';
    Object.assign(rosa.style, { left: `${sitioRosa.x}px`, top: `${sitioRosa.y}px`, width: `${LADO_ROSA}px`, height: `${LADO_ROSA}px`, transform: `rotate(${-bearing}deg)` });
    rosa.innerHTML = ROSA;
    lienzo.appendChild(rosa);
    await document.fonts.ready;
    return { bearing: Math.round(bearing), holguraLogo: Math.round(sitioLogo.g), holguraRosa: Math.round(sitioRosa.g), monumentos: monumentos.length + salida.length };
}

async function main() {
    const { MAPAS_DE_RUTA } = await importarModulo('js/mapas-de-ruta.js');
    const { DATOS_AVENTURAS } = await importarModulo('js/coordenadas-aventuras.js');
    const guardadas = fs.existsSync(HUELLAS) ? JSON.parse(fs.readFileSync(HUELLAS, 'utf8')) : {};
    const huellas = {};
    for (const aventura of Object.keys(MAPAS_DE_RUTA)) {
        const entradas = DATOS_AVENTURAS[aventura]?.coordenadas;
        if (!Array.isArray(entradas) || !entradas.length) throw new Error(`${aventura} no tiene coordenadas en js/coordenadas-aventuras.js`);
        huellas[aventura] = huellaDe(entradas);
    }
    if (SOLO_COMPROBAR) {
        const mal = Object.entries(MAPAS_DE_RUTA).filter(([aventura, ruta]) => !fs.existsSync(path.join(RAIZ, ruta)) || guardadas[aventura] !== huellas[aventura]);
        for (const [aventura, ruta] of mal) console.error(`[build-mapas-de-ruta] ${aventura}: ${fs.existsSync(path.join(RAIZ, ruta)) ? 'sus datos han cambiado desde la imagen' : `falta ${ruta}`}`);
        if (mal.length) process.exit(1);
        console.log(`[build-mapas-de-ruta] las ${Object.keys(MAPAS_DE_RUTA).length} imágenes están al día con sus datos.`);
        return;
    }
    const { chromium } = require('@playwright/test');
    const hijo = await servidor();
    const navegador = await chromium.launch();
    try {
        const pagina = await navegador.newPage({ viewport: { width: ANCHO, height: ALTO }, deviceScaleFactor: 1, serviceWorkers: 'block' });
        await pagina.route(`${URL_BASE}/__mapa-de-ruta.html`, (r) => r.fulfill({ contentType: 'text/html', body: PAGINA }));
        for (const [aventura, ruta] of Object.entries(MAPAS_DE_RUTA)) {
            await pagina.goto(`${URL_BASE}/__mapa-de-ruta.html`);
            await pagina.waitForFunction(() => globalThis.__listo === true);
            await pagina.evaluate((c) => { globalThis.__constantes = c; }, { ANCHO, ALTO, ROSA, ATRIBUCION });
            await pagina.addScriptTag({ content: `globalThis.pintar = ${pintar.toString()};` });
            const info = await pagina.evaluate((entradas) => globalThis.pintarMapaDeRuta(entradas), DATOS_AVENTURAS[aventura].coordenadas);
            fs.mkdirSync(path.dirname(path.join(RAIZ, ruta)), { recursive: true });
            await pagina.locator('#lienzo').screenshot({ path: path.join(RAIZ, ruta), type: 'jpeg', quality: 85 });
            console.log(`[build-mapas-de-ruta] ${ruta} (${info.monumentos} 🏛️, giro ${info.bearing}°, holgura del logo ${info.holguraLogo} px y de la rosa ${info.holguraRosa} px)`);
            if (info.holguraLogo < 0 || info.holguraRosa < 0) throw new Error(`${aventura}: el logo o la rosa tapan la ruta o un 🏛️`);
        }
    } finally {
        await navegador.close();
        hijo?.kill();
    }
    fs.writeFileSync(HUELLAS, `${JSON.stringify(huellas, null, 2)}\n`);
    console.log(`[build-mapas-de-ruta] huellas en ${path.relative(RAIZ, HUELLAS)}.`);
}

main().catch((e) => { console.error(`[build-mapas-de-ruta] ${e.message}`); process.exit(1); });
