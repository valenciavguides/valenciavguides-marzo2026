/**
 * js/boceto-paleta.js — SOLO DEL BOCETO (rama boceto-1): la paleta 08 del usuario, con sus matices, sobre los colores de hoy.
 *
 * No es la forma final: los colores de verdad se escriben en cada hoja y en cada página, y entonces este fichero se va. Sirve
 * para que el usuario vea la paleta en su móvil, en toda la app, con la misma regla que las hojas de muestra que aprobó
 * (scratchpad/paletas-7): cada color se lleva al de su papel en la paleta según su tono y su luz —los claros y los grises,
 * de fondo, al verde (#2F6F6D), y de letra, al crema (#F3E9D2); los oscuros, al verde muy oscuro (#1A3D3C) o, en la letra,
 * al crema; los naranjas y amarillos, al crema; los azules y morados, al melocotón (#F4BD9F)—, y los verdes (el «sí») y
 * los rojos (la ✗) se quedan como están, igual que las sombras transparentes, las fotos, los dibujos y el mapa.
 *
 * Se cambian las reglas de las hojas (y no el color de cada elemento), para que los estados sigan cambiando el color: un
 * botón encendido o apagado lleva la regla de su estado. También lo que escribe cada página en el `style` de un elemento,
 * al cargar y cada vez que cambia. Y la letra que, aun así, no se lee sobre su fondo pasa al oscuro o al claro de la
 * paleta, el que más se lea. Los matices (la ✗ y las flechas de la galería con su aro naranja, la placa del logo y las
 * píldoras del audio en crema, los botones de elegir aventura sin velo y con la letra crema perfilada, los círculos del
 * listado y los números del mapa completo, y el borde del recuadro de las tarjetas de la portada), en su hoja, que no se
 * cambia.
 */
(function bocetoPaleta() {
    'use strict';
    const PALETA = Object.freeze({ claro: [47, 111, 109], oscuro: [26, 61, 60], acento: [243, 233, 210], acento2: [244, 189, 159], texto: [243, 233, 210] });
    const FONDOS = new Set(['background-color', 'background-image']);
    const DE_COLOR = /^(?:color|background-color|background-image|border-(?:top|right|bottom|left)-color|outline-color|fill|stroke|box-shadow|text-shadow|text-decoration-color|column-rule-color|caret-color)$/;
    const NOMBRES = { white: 'rgb(255, 255, 255)', black: 'rgb(0, 0, 0)', gray: 'rgb(128, 128, 128)', grey: 'rgb(128, 128, 128)', silver: 'rgb(192, 192, 192)' };

    /** El papel de un color en la paleta (o null, si se queda como está), según su tono, su luz y lo que pinta. */
    function papel(r, g, b, a, prop) {
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const croma = max - min;
        const luz = (max + min) / 510;
        if (croma < 40 || luz >= 0.85) {
            if (a < 1 && luz <= 0.4) return null;
            return FONDOS.has(prop) ? 'claro' : 'oscuro';
        }
        let h;
        if (max === r) h = ((g - b) / croma) % 6;
        else if (max === g) h = (b - r) / croma + 2;
        else h = (r - g) / croma + 4;
        h = (h * 60 + 360) % 360;
        // Los colores que dicen algo se quedan como están, también los oscuros: el rojo (el «no», el error, la bola roja de
        // empezar otra vez), el amarillo y el verde (el reloj, el acierto, la bola verde) y el cian (el brillo de lo que hay
        // que pulsar).
        if (h < 12 || h > 340 || (h >= 45 && h <= 200)) return null;
        if (luz <= 0.3) return FONDOS.has(prop) ? 'claro' : 'oscuro';
        return h < 45 ? 'acento' : 'acento2';
    }

    /** Los colores escritos en hexadecimal o con su nombre, en rgb()/rgba(), para poder leerlos. */
    function normalizar(valor) {
        return valor
            .replace(/#([0-9a-f]{3,8})\b/gi, (m, h) => {
                if (![3, 4, 6, 8].includes(h.length)) return m;
                const largo = h.length <= 4 ? h.split('').map((c) => c + c).join('') : h;
                const n = [0, 2, 4, 6].map((i) => Number.parseInt(largo.slice(i, i + 2), 16));
                return largo.length === 8 ? `rgba(${n[0]}, ${n[1]}, ${n[2]}, ${(n[3] / 255).toFixed(3)})` : `rgb(${n[0]}, ${n[1]}, ${n[2]})`;
            })
            .replace(/\b(white|black|gray|grey|silver)\b/gi, (m) => NOMBRES[m.toLowerCase()]);
    }

    /** El valor con cada color en el suyo de la paleta. */
    function cambiar(valor, prop) {
        return normalizar(valor).replace(/rgba?\(([^)]+)\)/g, (m, dentro) => {
            const n = dentro.split(/[\s,/]+/).filter(Boolean).map(Number);
            if (n.length < 3 || n.some((x) => Number.isNaN(x))) return m;
            const a = n.length > 3 ? n[3] : 1;
            let p = papel(n[0], n[1], n[2], a, prop);
            if (p === 'oscuro' && prop === 'color') p = 'texto';
            if (!p) return m;
            const [r, g, b] = PALETA[p];
            return a < 1 ? `rgba(${r}, ${g}, ${b}, ${a})` : `rgb(${r}, ${g}, ${b})`;
        });
    }

    /** Lo que pinta una propiedad: la letra, un fondo o lo demás (bordes y sombras); las variables, por su nombre. */
    function rolDe(prop) {
        if (prop.startsWith('--')) return /fondo|bg|background/i.test(prop) ? 'background-color' : 'color';
        return DE_COLOR.test(prop) ? prop : null;
    }

    const luminancia = (c) => {
        const canal = (x) => { const v = x / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
        return 0.2126 * canal(c[0]) + 0.7152 * canal(c[1]) + 0.0722 * canal(c[2]);
    };
    const contraste = (x, y) => {
        const a = luminancia(x);
        const b = luminancia(y);
        return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    };
    const numeros = (s) => s.split(/[\s,/]+/).filter(Boolean).map(Number);
    const LETRAS = [PALETA.texto, PALETA.oscuro, PALETA.claro];
    const laQueMasSeLee = (fondo) => LETRAS.reduce((m, c) => (contraste(c, fondo) > contraste(m, fondo) ? c : m));

    /** Cambia los colores de un bloque de declaraciones (una regla o el `style` de un elemento). Devuelve cuántos. */
    function cambiarDeclaraciones(style) {
        let cambiados = 0;
        for (let i = 0; i < style.length; i++) {
            const prop = style[i];
            const rol = rolDe(prop);
            if (!rol) continue;
            const valor = style.getPropertyValue(prop);
            if (!valor || !/rgb|#|white|black|gr[ae]y|silver/i.test(valor)) continue;
            const nuevo = cambiar(valor, rol);
            if (nuevo === normalizar(valor)) continue;
            style.setProperty(prop, nuevo, style.getPropertyPriority(prop));
            cambiados++;
        }
        // Una regla que pone su letra y su fondo: si después no se leen juntos, la letra pasa a la que más se lea.
        const letra = style.getPropertyValue('color').match(/rgba?\(([^)]+)\)/);
        const fondo = style.getPropertyValue('background-color').match(/rgba?\(([^)]+)\)/);
        if (letra && fondo && (numeros(fondo[1])[3] ?? 1) >= 0.5) {
            const f = numeros(fondo[1]).slice(0, 3);
            if (contraste(numeros(letra[1]).slice(0, 3), f) < 4.5) {
                style.setProperty('color', `rgb(${laQueMasSeLee(f).join(', ')})`, style.getPropertyPriority('color'));
            }
        }
        return cambiados;
    }

    const hojasHechas = new WeakSet();
    function recorrer(reglas) {
        let n = 0;
        for (const r of reglas) {
            if (r.style) n += cambiarDeclaraciones(r.style);
            if (r.cssRules) n += recorrer(r.cssRules);
        }
        return n;
    }
    /**
     * Las hojas de la página que no se han hecho todavía. La de los matices, no: sus colores son los de la paleta. Ni la de
     * la píldora del número: su borde dice si el número es de la aventura o de los Jardines del Real.
     */
    function cambiarHojas() {
        let n = 0;
        for (const hoja of document.styleSheets) {
            if (hojasHechas.has(hoja) || hoja.ownerNode?.dataset?.bocetoPaleta !== undefined) continue;
            if (hoja.href?.endsWith('/css/pildora-del-numero.css')) continue;
            let reglas;
            try {
                reglas = hoja.cssRules;
            } catch (e) {
                // Una hoja que todavía se está cargando no deja leer sus reglas: se hace en la siguiente pasada.
                (globalThis.logger || console).debug('[BOCETO][PALETA] Una hoja todavía no se deja leer; se hará en la siguiente pasada', e?.name);
                continue;
            }
            hojasHechas.add(hoja);
            n += recorrer(reglas);
        }
        return n;
    }

    // El `style` de cada elemento: lo que se escribió la última vez, para no volver a cambiar un color ya cambiado.
    const escritoPorMi = new WeakMap();
    function cambiarEnLinea(el) {
        if (!el.style || !el.getAttribute('style')) return;
        if (escritoPorMi.get(el) === el.getAttribute('style')) return;
        cambiarDeclaraciones(el.style);
        escritoPorMi.set(el, el.getAttribute('style'));
    }

    // La letra que no se lee sobre su fondo, aunque su regla no diga el fondo (lo pone otro elemento de debajo). Cada pasada
    // quita primero lo que puso la anterior, para que la letra siga a su estado.
    const letraPuesta = new Set();
    function fondoDe(el) {
        for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
            const cs = getComputedStyle(e);
            const imagen = cs.backgroundImage;
            if (imagen && imagen !== 'none') {
                if (/url\(/.test(imagen)) return null;
                const colores = [...imagen.matchAll(/rgba?\(([^)]+)\)/g)].map((m) => numeros(m[1])).filter((n) => (n.length > 3 ? n[3] : 1) >= 0.5);
                if (colores.length) return [0, 1, 2].map((i) => colores.reduce((s, n) => s + n[i], 0) / colores.length);
            }
            const m = cs.backgroundColor.match(/rgba?\(([^)]+)\)/);
            if (m) {
                const n = numeros(m[1]);
                if ((n.length > 3 ? n[3] : 1) >= 0.5) return n.slice(0, 3);
            }
        }
        return null;
    }
    function letraQueSeLea() {
        for (const el of letraPuesta) el.style.removeProperty('color');
        letraPuesta.clear();
        for (const el of document.querySelectorAll('body *')) {
            if (el.closest('[data-boceto-paleta-no]')) continue;
            if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
            const cs = getComputedStyle(el);
            const m = cs.color.match(/rgba?\(([^)]+)\)/);
            if (!m) continue;
            const fondo = fondoDe(el);
            if (!fondo) continue;
            const tam = Number.parseFloat(cs.fontSize);
            const minimo = tam >= 24 || (tam >= 18.66 && Number(cs.fontWeight) >= 700) ? 3 : 4.5;
            const ahora = contraste(numeros(m[1]).slice(0, 3), fondo);
            if (ahora >= minimo) continue;
            const mejor = laQueMasSeLee(fondo);
            if (contraste(mejor, fondo) <= ahora) continue;
            el.style.setProperty('color', `rgb(${mejor.join(', ')})`, 'important');
            escritoPorMi.set(el, el.getAttribute('style'));
            letraPuesta.add(el);
        }
    }

    // Los botones de elegir aventura, sin el velo de encima de su foto (lo escribe la selección en su `style`).
    function sinVelo() {
        for (const el of document.querySelectorAll('.aventuras-lista .btn')) {
            const antes = el.style.backgroundImage;
            if (!antes) continue;
            const despues = antes.replace(/rgba\((\d+),\s*(\d+),\s*(\d+),\s*0?\.\d+\)/g, 'rgba($1, $2, $3, 0)');
            if (despues !== antes) {
                el.style.backgroundImage = despues;
                escritoPorMi.set(el, el.getAttribute('style'));
            }
        }
    }

    const MATICES = `
        .btn-cerrar-overlay, .galeria-flecha { border-color: #F28500 !important; }
        #fondo-blanco { background-color: rgba(243, 233, 210, 0.85) !important; background-image: none !important; }
        .progress-container, .titulo-parada { background-color: #F3E9D2 !important; background-image: none !important; color: #1A3D3C !important; }
        .progress-container *:not(#progressBar), .titulo-parada * { color: #1A3D3C !important; }
        .aventuras-lista .btn, .aventuras-lista .btn * {
            color: #F3E9D2 !important;
            text-shadow: calc(-1.5 * var(--vv-px)) calc(-1.5 * var(--vv-px)) 0 #1A3D3C, calc(1.5 * var(--vv-px)) calc(-1.5 * var(--vv-px)) 0 #1A3D3C,
                calc(-1.5 * var(--vv-px)) calc(1.5 * var(--vv-px)) 0 #1A3D3C, calc(1.5 * var(--vv-px)) calc(1.5 * var(--vv-px)) 0 #1A3D3C,
                0 0 calc(5 * var(--vv-px)) #1A3D3C !important;
        }
        .aventuras-lista .aventura-stats { opacity: 1 !important; }
        .listado-parada-circulo { border-color: #F28500 !important; background: #F3E9D2 !important; }
        .listado-parada-circulo.completada { background: radial-gradient(circle at 35% 35%, #E53935, #800020) !important; }
        .listado-parada-circulo.actual { background: radial-gradient(circle at 35% 35%, #CCFF33, #76B900) !important; }
        .monumento-marker { --vv-fondo-de-pildora: #F3E9D2 !important; }
        .monumento-marker.completado { --vv-fondo-de-pildora: radial-gradient(circle at 35% 35%, #E53935, #800020) !important; }
        .monumento-marker.actual { --vv-fondo-de-pildora: radial-gradient(circle at 35% 35%, #CCFF33, #76B900) !important; }
        .banner-recuadro { border: calc(4 * var(--vv-px)) solid #F4BD9F !important; }
    `;
    function ponerMatices() {
        if (document.querySelector('style[data-boceto-paleta]')) return;
        const hoja = document.createElement('style');
        hoja.dataset.bocetoPaleta = '';
        hoja.textContent = MATICES;
        (document.head || document.documentElement).append(hoja);
    }

    // Lo que cambia dentro del mapa (sus marcadores se mueven con él) y la barra del audio no pide otra pasada: van a
    // cada momento, y no cambian ningún color. Ni un `style` que cambia sin tocar ningún color (la brújula que gira, lo
    // que se mueve o crece): solo cuentan sus declaraciones de color.
    const SIN_PASADA = '.maplibregl-map, #progressBar';
    const deColor = (texto) => (texto || '').split(';').map((d) => d.trim()).filter((d) => {
        const prop = d.split(':')[0].trim().toLowerCase();
        return prop.startsWith('--') || /color|background|border|outline|fill|stroke|shadow/.test(prop);
    }).join(';');
    const cuenta = (m) => {
        if (m.target.nodeType !== 1) return true;
        if (m.target.closest(SIN_PASADA)) return false;
        if (m.type === 'attributes' && m.attributeName === 'style') return deColor(m.oldValue) !== deColor(m.target.getAttribute('style'));
        return true;
    };
    const observador = new MutationObserver((cambios) => {
        if (cambios.some(cuenta)) pedirPasada();
    });
    const vigilar = () => observador.observe(document.documentElement, {
        subtree: true, childList: true, attributes: true, attributeOldValue: true, attributeFilter: ['style', 'class', 'disabled'],
    });

    let pendiente = null;
    function pasada() {
        pendiente = null;
        // Lo que escribe la pasada no pide otra: el vigilante se aparta mientras dura.
        observador.disconnect();
        try {
            ponerMatices();
            cambiarHojas();
            for (const el of document.querySelectorAll('[style]')) cambiarEnLinea(el);
            sinVelo();
            letraQueSeLea();
        } catch (e) {
            (globalThis.logger || console).warn('[BOCETO][PALETA] La pasada de la paleta ha fallado; la página sigue con sus colores', e);
        } finally {
            observador.takeRecords();
            vigilar();
        }
    }
    function pedirPasada() {
        if (pendiente === null) pendiente = setTimeout(pasada, 250);
    }

    vigilar();
    // Al tener la página y al tener sus hojas, sin esperar: cuanto antes, menos rato se ven los colores de antes.
    document.addEventListener('DOMContentLoaded', pasada);
    globalThis.addEventListener('load', pasada);
    pedirPasada();
}());
