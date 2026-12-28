/**
 * sw.js — Valencia VGuides Service Worker
 *
 * Estrategia: Network First con plazo para el shell de la app, Cache First para las imágenes, y directos a red los
 * audios, los vídeos y la API.
 *
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║  CACHE_VERSION: SHA-256 auto-generada vía tools/build-sw.js,     ║
 * ║  disparada por el hook de pre-commit (tools/install-hooks.js)    ║
 * ║  y por `npm run dev:watch` (tools/watch-sw.js) — ver §21.        ║
 * ║                                                                  ║
 * ║  ESTRATEGIAS DE CACHÉ:                                           ║
 * ║  · Shell (HTML/JS/manifest): Network First con plazo (5 s) →     ║
 * ║    copia guardada, o la página «sin internet» (redPrimero)       ║
 * ║  · Imágenes (/imagenes/imagenes-aventuras/valencia/,             ║
 * ║    /imagenes/imagenes-idiomas/valencia/ y                        ║
 * ║    /publico/valencia/imagenes/): Cache First, con 100 entradas   ║
 * ║    como mucho (salen las guardadas hace más tiempo); la guardada ║
 * ║    sale solo si su huella es la de esta versión                  ║
 * ║  · Dibujos de los monumentos (/imagenes/monumentos/valencia/) y  ║
 * ║    planos de pájaro (/imagenes/planos/valencia/): Cache First    ║
 * ║    con su huella, como las fotos, en su caché y sin límite de    ║
 * ║    entradas                                                      ║
 * ║  · Audios y vídeos (/audios-aventuras/valencia/,                 ║
 * ║    /videos-aventuras/valencia/, /publico/valencia/audios/ y      ║
 * ║    /publico/valencia/videos/): sin interceptar, van directos a   ║
 * ║    red (por las peticiones Range)                                ║
 * ║  · API (/api/): Network Only, sin caché                          ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

// ─── Build timestamp (metadato opcional; no controla el versionado) ─────────
// @build-ts: 2026-06-17T22:00:00.000Z

// ─── App Shell ────────────────────────────────────────────────────────────────
// Estos ficheros se precargan al instalar el SW.
// Son el esqueleto mínimo para que la app arranque sin red.
const APP_SHELL = [
  '/index.html',
  // La portada, la página de entrada (index.html lleva a ella), y lo suyo: su hoja, su módulo, las ciudades, los eventos y los
  // dos logos de España (el redondo, el icono de su pestaña).
  '/portada.html',
  '/css/portada.css',
  '/js/portada.js',
  '/js/ciudades.js',
  '/js/valencia/eventos.js',
  '/imagenes/imagenes-aplicación/logo-espana-redondo.png',
  '/imagenes/imagenes-aplicación/logo-espana-alargado.png',
  '/codigo-padre.html',
  '/En-busca-del-tesoro.html',
  '/mapa-completo.html',
  '/coordenadas-hijo2.html',
  '/audio-hijo3.html',
  '/retos-hijo4.html',
  '/boton-casa-hijo5.html',
  '/consejos-valencia.html',
  '/gastronomia.html',
  '/paginas-oficiales-valencia.html',
  '/videos-valencia-historica.html',
  // El cuerpo y el recuadro de esas cuatro páginas:
  '/css/pagina-de-contenido.css',
  // La X común de esas cuatro páginas, que hijo1 abre en otra ventana:
  '/css/boton-cerrar.css',
  '/css/ventana-flotante.css',
  '/puzzle.html',
  '/extrainfo-hijo1.html',
  '/chat-hijo6.html',
  '/video-intro.html',
  '/manifest.json',
  // Las huellas de las fotos de esta versión, que escribe tools/build-sw.js: con ellas el worker sabe si la foto que tiene
  // guardada es la de esta versión (huellasDeEstaVersion, más abajo).
  '/huellas-de-las-fotos.json',
  // Lógica de la app
  '/js/constants.js',
  '/js/config.js',
  '/js/utils.js',
  '/js/logger.js',
  '/js/mensajeria.js',
  '/js/app.js',
  '/js/state-manager.js',
  '/js/device-detection.js',
  '/js/validacion.js',
  '/js/funciones-mapa.js',
  '/js/estilos-mapa.js',
  // Los emojis de la ruta, dibujados y medidos (los usan el mapa del padre y el del vídeo):
  '/js/iconos-medidos.js',
  // Los dibujos de los monumentos del mapa: su constructor y sus datos, que el mapa pide la primera vez que se ven.
  '/js/dibujos-del-mapa.js',
  '/js/valencia/monumentos.js',
  '/js/valencia/monumentos-medidas.js',
  // Los planos de pájaro del mapa del padre: su tabla, que lleva el módulo de los estilos, y lo que tapa cada uno, que el mapa
  // pide con los datos de los dibujos.
  '/js/valencia/planos-de-pajaro.js',
  '/js/valencia/planos-medidas.js',
  '/js/api-client.js',
  '/js/suppress-warnings.js',
  '/js/proteccion.js',
  '/js/almacenamiento.js',
  '/js/controladores-padre.js',
  '/js/reciclaje-digital.js',
  '/js/final-aventura.js',
  '/js/pantallas-del-final.js',
  '/js/reloj-aventura.js',
  '/js/traducciones-ui.js',
  '/js/nombres-en-pantalla.js',
  '/js/feedback-forms.js',
  '/js/data-loader.js',
  '/js/video-playback-utils.js',
  '/js/efectos-sonido.js',
  '/js/capa-con-atras.js',
  '/js/lupa.js',
  '/js/halos-de-la-u.js',
  // El idioma de las páginas que se abren fuera del bus, por su `?lang=` (las cuatro de hijo1 y el vídeo de introducción):
  '/js/idioma-por-direccion.js',
  // Los créditos de los vídeos, en el idioma de la app (las dos páginas de hijo1 que enlazan vídeos de YouTube):
  '/js/creditos-de-los-videos.js',
  // Que la página entera no se acerque nunca (lo importan los once documentos, las cuatro páginas de hijo1 y la de «sin internet»):
  '/js/sin-zoom-de-pagina.js',
  // La regla de tres de la PWA, un solo número para toda la app (lo cargan todas sus páginas, menos debug-brujula.html):
  '/js/escala.js',
  '/js/boceto-paleta.js',     // solo del boceto: la paleta 08 (se va con la forma final)
  // El zoom de una imagen (lo cargan el padre, para las fotos de su ventana, y la selección, para la ruta de P7):
  '/js/zoom-de-imagen.js',
  '/css/zoom-de-imagen.css',
  // Los botones del mundo, verde y rojo (los cargan el padre, la selección, el vídeo de introducción y hijo4):
  '/css/botones-mundo.css',
  // El botón de play/pausa y el guante que recuerda pulsarlo (los cargan la selección, en P11, y el vídeo de introducción):
  '/css/boton-de-audio.css',
  // El botón de reintentar, con su cuenta atrás (lo cargan el padre y la página «sin internet», que lo necesita sin red):
  '/js/boton-de-reintentar.js',
  '/css/boton-de-reintentar.css',
  // La U de la pantalla principal, el lado de su columna, el diámetro de sus botones y sus dos brillos (la cargan el padre, hijo1, hijo2 e hijo3):
  '/css/la-u.css',
  // El número de mapa de los textos (lo cargan el padre y la selección):
  '/css/numero-mapa.css',
  // La píldora del número de un punto del mapa (la cargan el padre y el mapa completo):
  '/css/pildora-del-numero.css',
  // La marquesina común de los textos que no caben (la cargan el padre, la selección, hijo3 y hijo5):
  '/css/marquesina.css',
  // La tarjeta de valoración (la cargan el padre y la selección):
  '/css/valoracion.css',
  // Las banderas de los idiomas (la cargan el padre y la selección):
  '/css/banderas.css',
  // Las respuestas de un reto y su 🫵 (la cargan la selección, en P8 y P16, y hijo4):
  '/css/reto.css',
  // Los botones con palabras de una ventana que pide decidir (los cargan el padre, la selección, hijo6 y el vídeo de
  // introducción):
  '/css/boton-con-palabras.css',
  // La banda de la atribución de los mapas (la cargan el padre, el mapa completo y el vídeo de introducción):
  '/css/atribucion.css',
  // Los textos: la hoja común (la cargan todos los documentos) y sus fuentes. Las de chino y japonés no se precargan: el
  // navegador solo las pide si la página tiene esas letras, y entonces este worker las guarda como el resto del shell.
  '/css/textos.css',
  '/css/fuentes/lexend.woff2',
  '/css/fuentes/atkinson-normal.woff2',
  '/css/fuentes/atkinson-negrita.woff2',
  '/css/fuentes/noto-sans-cirilico.woff2',
  '/css/fuentes/noto-sans-simbolos.woff2',
  // Librerías de terceros, una copia de cada una en js/vendor/ y ninguna de otro sitio (este worker no guarda nada de otro
  // origen): MapLibre, el de los tres mapas, y page-flip, desde video-intro.html.
  '/js/vendor/maplibre-gl-csp.js',
  '/js/vendor/maplibre-gl-csp-worker.js',
  '/js/vendor/maplibre-gl.css',
  '/js/vendor/page-flip.browser.js',
  // Datos de las aventuras que el servidor no protege (se actualizan con Network First en runtime). Los de pago —los de
  // PROTECTED_FILES en js/server.js— no se precargan: se descargan cuando la app los importa, tras el pago (spec 151,
  // SW-3).
  '/js/indice-aventuras.js',
  '/js/terminos-aventuras.js',
  '/js/valencia/aventuras-ID-padre.js',
  '/js/valencia/traducciones-nombres.js',
  '/js/valencia/agradecimientos-aventuras.js',
  '/js/valencia/mapas-de-ruta.js',
  // Iconos
  '/imagenes/imagenes-aplicación/logo-redondo.png',
  '/imagenes/imagenes-aplicación/logo-splash-192.png',
  '/imagenes/imagenes-aplicación/logo-splash-512.png',
  // Los dibujos de la pantalla del padre: la marca, los botones del audio, del asistente, del tipo de mapa y de la brújula, y el
  // teléfono que pide girarlo. La página los pide al abrirse, antes de que este worker la controle: no pasan por él, así que solo
  // los tiene si están aquí. Sin su copia, la app abierta sin red saldría con esos botones en blanco, y abierta con red volvería a
  // bajar los que el navegador no ha guardado por su cuenta: en WebKit, la mitad (spec 165, SWR-12 y SWR-17).
  '/imagenes/imagenes-aplicación/logo_alargado_3.png',
  '/imagenes/imagenes-aplicación/boton-audio-central.png',
  '/imagenes/imagenes-aplicación/boton-audio-avanzar.png',
  '/imagenes/imagenes-aplicación/boton-audio-play.png',
  '/imagenes/imagenes-aplicación/boton-audio-pausa.png',
  '/imagenes/imagenes-aplicación/boton-audio-stop.png',
  '/imagenes/imagenes-aplicación/boton-audio-replay.png',
  '/imagenes/imagenes-aplicación/fotochat-boton.png',
  '/imagenes/imagenes-aplicación/mapa-cambio-modo.png',
  '/imagenes/imagenes-aplicación/mapa-thumb-callejero.png',
  '/imagenes/imagenes-aplicación/mapa-thumb-nocturno.png',
  '/imagenes/imagenes-aplicación/boton-brujula.png',
  '/imagenes/imagenes-aplicación/brujula-norte.png',
  '/imagenes/imagenes-aplicación/brujula-seguimiento.png',
  '/imagenes/imagenes-aplicación/brujula-centrar.png',
  '/imagenes/imagenes-aplicación/movil-vertical.png',
  // Las imágenes del aviso de lo que no llega (avisoConImagen, codigo-padre.html): sin red y el servidor. Salen justo cuando
  // la red o el servidor no dan nada, y entonces ya no se pueden descargar (spec 151, SW-2).
  '/imagenes/imagenes-aplicación/imagen-no-internet.jpg',
  '/imagenes/imagenes-aplicación/foto-no-servidor.jpg',
  // Las imágenes de las pantallas del GPS del padre: las de distancia (fuera, desviado, lejos, perdido y a más de 5 km) y la
  // de precisión, que es también la del aviso sin GPS. Salen andando, donde puede no haber red: tienen que estar guardadas
  // antes (spec 151, SW-2 y SW-5).
  '/imagenes/imagenes-aplicación/fotogpserror.jpg',
  '/imagenes/imagenes-aplicación/foto-rango-fuera.jpg',
  '/imagenes/imagenes-aplicación/foto-rango-desviado.jpg',
  '/imagenes/imagenes-aplicación/foto-rango-lejos.jpg',
  '/imagenes/imagenes-aplicación/foto-rango-perdido.jpg',
  '/imagenes/imagenes-aplicación/imagen-no-gps.jpg',
  // La página «sin internet» (redPrimero, más abajo): el worker la sirve en lugar de una página de la app que no llega y
  // de la que no tiene copia, así que tiene que estar guardada antes (spec 165, SWR-10). Enseña la imagen de arriba.
  '/sin-conexion.html',
  // Efectos de sonido (js/efectos-sonido.js). No son /audios-aventuras/valencia/: esa ruta no la intercepta
  // el SW y el servidor la protege como contenido de pago, y estos suenan antes de pagar.
  '/audios-efectos/sonido_eleccion_respuesta_reto.mp3',
  '/audios-efectos/sonido_pieza_colocada.mp3',
  '/audios-efectos/sonido_reto_completado.mp3',
  '/audios-efectos/sonido_tiempo_acabado.mp3',
];

// ─── CACHE_VERSION: Auto-generada en pre-commit ──────────────────────────────
// El archivo tools/build-sw.js calcula un SHA-256 de:
// 1) sw.js normalizado (ignorando la línea CACHE_VERSION),
// 2) el contenido de todos los ficheros del shell, descubiertos automáticamente
//    (ficherosDelShell) — todo el HTML/JS/CSS/JSON que el navegador carga como
//    código, no la lista de APP_SHELL de arriba: un fichero de app nuevo entra en
//    el hash solo, sin tocar nada; entre ellos, huellas-de-las-fotos.json, con la
//    huella de cada foto: si cambia una foto, cambia la versión; y
// 3) los bytes de lo que APP_SHELL precarga y no es código, sus imágenes y sus
//    sonidos (mediaDeLaPrecarga): si cambia uno, cambia la versión.
// APP_SHELL dice qué se PRECARGA para uso offline; el hash, qué cuenta como versión.
// Así, cualquier cambio real de shell actualiza la versión de caché
// automáticamente en pre-commit y en dev:watch.
// El navegador detecta el cambio byte-a-byte y re-registra el SW automáticamente.
const CACHE_VERSION = 'v-59c7bba0c5ee';
const IS_DEV = self.location.hostname === 'localhost' || self.location.hostname === '127.0.0.1';
const CACHE_NAME = `vvguides-shell-${CACHE_VERSION}`;
const MEDIA_CACHE_NAME = 'vvguides-media-v1';
const MEDIA_CACHE_MAX_ENTRIES = 100; // Máximo 100 archivos media en caché
// Los dibujos de los monumentos del mapa, en tres tamaños, y los planos de pájaro, en su caché: en la de las fotos, con su
// límite de 100, se echarían unos a otros. Sin límite de entradas: no caben más que los de sus dos carpetas.
const DIBUJOS_CACHE_NAME = 'vvguides-dibujos-v1';

// ─── Plazo de la red en el Network First (shell, módulos y datos de js/) ─────
// La red tiene este tiempo para empezar a contestar (las cabeceras: el cuerpo puede seguir llegando después). Pasado el
// plazo se sirve la copia guardada, si la hay: una cobertura mala que deja la petición colgada no deja la app —ni la
// recarga de un hijo que hace el supervisor— sin su página (spec 165).
const PLAZO_RED_MS = 5000;
const PLAZO_VENCIDO = Symbol('plazo vencido');
const SIN_RED = Symbol('sin red');

// Abrir la app es una cadena de peticiones: la página, sus scripts, lo que importa cada uno, los marcos. Con la red colgada,
// esperar el plazo en cada eslabón sería abrirla a razón de 5 s por eslabón. Por eso, vencido un plazo sin que la red haya
// contestado a nada desde que se pidió, durante este tiempo lo que tiene copia sale de ella al momento. La red se sigue
// pidiendo por detrás, y en cuanto contesta a algo se la vuelve a esperar (spec 165, SWR-13 y SWR-14).
const MEMORIA_RED_COLGADA_MS = 30_000;
let ultimaRespuestaDeLaRed = 0;
let ultimoPlazoVencido = 0;
const redColgada = () => ultimoPlazoVencido > ultimaRespuestaDeLaRed && Date.now() - ultimoPlazoVencido < MEMORIA_RED_COLGADA_MS;

// ─── Imágenes de las aventuras y de la carpeta pública, cacheables con límite ─
// Estrategia: Cache First con límite, y con la huella de cada foto (abajo), para permitir uso offline
// y evitar re-descargas innecesarias. Los audios y los vídeos no llegan aquí: el manejador
// `fetch` los deja ir directos a red antes de mirar esta lista. Los dibujos de los monumentos del mapa
// y los planos de pájaro van igual, con su huella, y en su caché, sin límite (cacheDe, abajo).
function esMedia(url) {
  const p = url.pathname;
  return (
    p.startsWith('/imagenes/imagenes-aventuras/valencia/') ||
    p.startsWith('/imagenes/imagenes-idiomas/valencia/') ||
    p.startsWith('/publico/valencia/imagenes/') ||
    p.startsWith('/imagenes/monumentos/valencia/') ||
    p.startsWith('/imagenes/planos/valencia/')
  );
}

/** Los dibujos de los monumentos del mapa y los planos de pájaro: de las imágenes de esMedia(), las que van en su caché (cacheDe). */
const esDibujo = (url) => url.pathname.startsWith('/imagenes/monumentos/valencia/') || url.pathname.startsWith('/imagenes/planos/valencia/');

/** La caché de una imagen de esMedia() y cuántas guarda como mucho: los dibujos, la suya, todos; las demás, la de las fotos, con su límite. */
function cacheDe(url) {
  return esDibujo(url) ? { nombre: DIBUJOS_CACHE_NAME, maximo: Infinity } : { nombre: MEDIA_CACHE_NAME, maximo: MEDIA_CACHE_MAX_ENTRIES };
}

// ─── La huella de cada foto: la guardada sale si es la de esta versión ──────
// Una foto que cambia conserva su nombre, y con él su dirección: el Cache First de abajo serviría la guardada para siempre.
// Por eso cada foto se guarda con su huella —la que le da git a su contenido, la que calcula huellaDe— y tools/build-sw.js
// escribe en HUELLAS_DE_LAS_FOTOS, que va en la precarga, la de cada foto de git de las carpetas de esMedia(). Una guardada
// con otra huella no se sirve: se pide la de esta versión. Y al activarse una versión, se borran las guardadas que no son las
// suyas (borrarFotosDeOtraVersion).
const HUELLAS_DE_LAS_FOTOS = '/huellas-de-las-fotos.json';
const CABECERA_HUELLA = 'X-VV-Huella';
let huellasDeLasFotos = null;

/**
 * Las huellas de las fotos de esta versión ({ '/imagenes/…/foto.jpg': 'a1b2c3d4e5f6', … }), de su copia en la precarga; si la
 * precarga no la ha podido guardar, de la red (pedirLasHuellas). Sin ninguna de las dos, null, y lo dice: entonces las fotos
 * guardadas se sirven como están, y la próxima foto lo vuelve a intentar.
 */
function huellasDeEstaVersion() {
  huellasDeLasFotos ??= copiaDe(HUELLAS_DE_LAS_FOTOS)
    .then((copia) => copia || pedirLasHuellas())
    .then((respuesta) => (respuesta ? respuesta.json() : null))
    .catch((e) => { console.warn(`[SW] ${HUELLAS_DE_LAS_FOTOS}: no se puede leer:`, e); return null; })
    .then((huellas) => {
      if (huellas) return huellas;
      console.warn(`[SW] Sin las huellas de las fotos (${HUELLAS_DE_LAS_FOTOS}): las guardadas se sirven como están`);
      huellasDeLasFotos = null;
      return null;
    });
  return huellasDeLasFotos;
}

/**
 * Las huellas, de la red, cuando la precarga no las tiene: se guardan en la caché de esta versión, para la próxima vez. Si
 * la red no las da, null.
 */
async function pedirLasHuellas() {
  const respuesta = await fetch(HUELLAS_DE_LAS_FOTOS, { cache: 'no-cache' });
  if (!respuesta.ok) return null;
  const guardada = respuesta.clone();
  caches.open(CACHE_NAME).then((cache) => cache.put(HUELLAS_DE_LAS_FOTOS, guardada))
    .catch((e) => console.warn(`[SW] ${HUELLAS_DE_LAS_FOTOS}: no se han podido guardar:`, e));
  return respuesta;
}

/** La ruta de una dirección tal como la escribe git, sin codificar: así se busca en las huellas. */
function rutaDe(url) {
  try {
    return decodeURIComponent(url.pathname);
  } catch {
    return url.pathname; // mal codificada no casa con ninguna huella, y la foto se pide a la red: no hay nada que avisar
  }
}

/** La huella de unos bytes: la que les da git, el SHA-1 de «blob <tamaño>\0» seguido de ellos, en sus 12 primeras cifras. */
async function huellaDe(bytes) {
  const cabecera = new TextEncoder().encode(`blob ${bytes.byteLength}\0`);
  const todo = new Uint8Array(cabecera.byteLength + bytes.byteLength);
  todo.set(cabecera);
  todo.set(new Uint8Array(bytes), cabecera.byteLength);
  const sha1 = new Uint8Array(await crypto.subtle.digest('SHA-1', todo));
  return Array.from(sha1, (b) => b.toString(16).padStart(2, '0')).join('').slice(0, 12);
}

/**
 * Guarda una foto que ha llegado de la red, con su huella, si es la de esta versión. Una que no lo es —otra copia que se ha
 * quedado por el camino, o una foto que esta versión no tiene— se ha servido, pero no se guarda, y lo dice. Sin las huellas,
 * se guarda como llega. Pasadas las `maximo` de su caché (cacheDe), borra las guardadas hace más tiempo.
 */
async function guardarFoto(cache, clave, response, huellas, maximo) {
  const bytes = await response.arrayBuffer();
  const huella = await huellaDe(bytes);
  const ruta = rutaDe(new URL(clave));
  if (huellas && huellas[ruta] !== huella) {
    console.warn(`[SW] ${ruta}: la red ha dado la foto con la huella ${huella}, y la de esta versión es ${huellas[ruta] ?? 'ninguna'}: se sirve, pero no se guarda`);
    return;
  }
  const headers = new Headers(response.headers);
  headers.set(CABECERA_HUELLA, huella);
  await cache.put(clave, new Response(bytes, { status: response.status, statusText: response.statusText, headers }));
  if (!Number.isFinite(maximo)) return;
  const keys = await cache.keys();
  await Promise.all(keys.slice(0, Math.max(0, keys.length - maximo)).map(vieja => cache.delete(vieja)));
}

/**
 * Al activarse una versión, borra las fotos guardadas que no son las suyas: con otra huella, sin ninguna (las de un worker
 * sin huellas) o las de una foto que esta versión no tiene. La próxima vez que se pidan, llega la de esta versión. Sin las
 * huellas no borra nada (lo dice huellasDeEstaVersion).
 */
async function borrarFotosDeOtraVersion() {
  const huellas = await huellasDeEstaVersion();
  if (!huellas) return;
  // De las dos cachés con huella: la de las fotos y la de los dibujos de los monumentos y los planos de pájaro.
  let borradas = 0;
  for (const nombre of [MEDIA_CACHE_NAME, DIBUJOS_CACHE_NAME]) {
    const cache = await caches.open(nombre);
    const otras = [];
    for (const peticion of await cache.keys()) {
      const guardada = await cache.match(peticion);
      if (guardada?.headers.get(CABECERA_HUELLA) !== huellas[rutaDe(new URL(peticion.url))]) otras.push(peticion);
    }
    await Promise.all(otras.map(peticion => cache.delete(peticion)));
    borradas += otras.length;
  }
  if (borradas) console.log(`[SW] ${borradas} foto(s) guardada(s) que no son las de esta versión, borradas`);
}

function esApi(url) {
  return url.pathname.startsWith('/api/');
}

// La respuesta que se inventa el worker cuando no hay red ni copia: un 503 que no manda ningún servidor. Lleva una marca
// para que la app la lea como «sin red» y no como un servidor caído (CABECERA_SIN_CONEXION de js/utils.js, que este
// fichero no puede importar: el nombre está escrito en los dos).
const CABECERA_SIN_CONEXION = 'X-VV-Sin-Conexion';

function sinConexion(texto = 'Sin conexión') {
  return new Response(texto, {
    status: 503,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', [CABECERA_SIN_CONEXION]: '1' }
  });
}

/**
 * La página «sin internet» (sin-conexion.html, de la precarga): la imagen del aviso y el botón 🌐🔄, sin texto. Se sirve
 * en lugar de una página de la app que no ha llegado y no tiene copia; su botón vuelve a pedir esa misma dirección. Si
 * tampoco ella está guardada, queda el 503 de texto.
 */
async function paginaSinConexion(pathname) {
  const pagina = await caches.match('/sin-conexion.html');
  console.warn(`[SW] ${pathname}: sin copia guardada; se sirve ${pagina ? 'la página «sin internet»' : 'un 503 (la página «sin internet» tampoco está guardada)'}`);
  return pagina || sinConexion();
}

/** Por qué la red no ha dado algo bueno, para el aviso de la consola. */
function motivoDeLaRed(resultado) {
  if (resultado === PLAZO_VENCIDO) return `la red no contestó en ${PLAZO_RED_MS / 1000} s`;
  if (resultado === SIN_RED) return 'sin conexión';
  return `la red contestó ${resultado.status}`;
}

/** Lo que el worker tiene guardado de `clave` en esta versión; si la caché falla, nada, y lo dice: se sigue con la red. */
function copiaDe(clave) {
  return caches.open(CACHE_NAME).then(cache => cache.match(clave))
    .catch((e) => { console.warn(`[SW] ${clave}: no se ha podido mirar lo guardado:`, e); });
}

/**
 * Le pide `request` a la red, pero solo si ha cambiado: con la huella (`ETag`) de `copia`, lo que el worker tiene guardado de él. Si
 * es el mismo, el servidor contesta 304, sin cuerpo, y la respuesta es la copia. Abrir la app otra vez, o instalar una versión nueva, baja
 * así solo lo que ha cambiado.
 *
 * La huella la pone el worker porque la caché HTTP del navegador solo pregunta por lo que guarda ella, y en WebKit no lo guarda todo: de
 * los dibujos de la app, medido con un perfil que guarda, la mitad volvía a bajar entera en cada apertura. Sin copia con huella, pregunta ella
 * (`cache: 'no-cache'`). Las dos formas ven siempre la versión del servidor. Un trozo (`Range`, el de un `<audio>`) se pide como
 * viene: la copia es el fichero entero.
 */
async function pedirSiHaCambiado(request, copia) {
  const huella = copia?.headers.get('ETag');
  if (!huella || request.headers.has('Range')) return fetch(new Request(request, { cache: 'no-cache' }));
  const headers = new Headers(request.headers);
  headers.set('If-None-Match', huella);
  // 'same-origin': la petición de un dibujo o de una hoja de estilo es 'no-cors', y con ese modo el navegador quita la cabecera.
  const response = await fetch(new Request(request, { mode: 'same-origin', cache: 'no-store', headers }));
  return response.status === 304 ? copia : response;
}

/**
 * Network First con plazo, para el shell, los módulos y los datos de js/. Cada respuesta buena y nueva de la red se guarda bajo
 * `clave`, también la que llega cuando ya se ha servido la copia por el plazo: la próxima vez sale la nueva. Una
 * respuesta por debajo de 400 (incluida la redirección opaca de una navegación) se devuelve tal cual. Si no:
 *
 *   | La red…                      | Con copia | Sin copia, una página       | Sin copia, un dato           |
 *   |------------------------------|-----------|-----------------------------|------------------------------|
 *   | rechaza (sin conexión)       | la copia  | la página «sin internet»    | 503 «Sin conexión»           |
 *   | contesta 5xx                 | la copia  | la página «sin internet»    | el 5xx tal cual              |
 *   | contesta 4xx                 | la copia  | el 4xx tal cual             | el 4xx tal cual              |
 *   | no contesta en PLAZO_RED_MS  | la copia  | la página «sin internet»    | se sigue esperando a la red  |
 *
 * La copia gana ante cualquier error porque lo que se pide es que la app cargue. Sin copia, un 4xx es la respuesta del
 * servidor (una página que no existe no es «sin internet»). Un dato sin copia espera a la red porque no hay nada que
 * servir en su lugar: el plazo y los reintentos son de quien lo pide. Una página sin copia no espera: sale la página
 * «sin internet», con su botón para volver a pedirla. Cada vez que se usa la copia o esa página, lo dice la consola.
 *
 * A la red se le pregunta si el fichero ha cambiado (pedirSiHaCambiado, arriba): si no, lo que se sirve es la copia, que no se vuelve a
 * guardar.
 *
 * Con la red sin contestar a nada (redColgada), lo que tiene copia sale de ella sin esperar el plazo; lo que no, como en la
 * tabla.
 */
async function redPrimero(event, clave) {
  const { request } = event;
  const { pathname } = new URL(request.url);
  const guardada = copiaDe(clave);
  const pedido = Date.now();
  let vencer;
  const plazo = new Promise(resolve => { vencer = resolve; });
  const temporizador = setTimeout(() => {
    if (ultimaRespuestaDeLaRed < pedido) ultimoPlazoVencido = Date.now();
    vencer(PLAZO_VENCIDO);
  }, PLAZO_RED_MS);
  let guardar = null;
  const red = guardada.then(copia => pedirSiHaCambiado(request, copia).then(response => {
    ultimaRespuestaDeLaRed = Date.now();
    if (response !== copia && response.ok && response.status !== 206) {
      const clon = response.clone();
      guardar = caches.open(CACHE_NAME).then(cache => cache.put(clave, clon));
    }
    return response;
  })).finally(() => clearTimeout(temporizador));
  // El worker sigue vivo hasta que la red termine y lo bueno quede guardado, aunque ya se haya servido la copia.
  const sinRespuesta = () => { /* la red no ha dado nada: lo dice abajo quien sirve la copia */ };
  event.waitUntil(red.then(() => guardar, sinRespuesta).catch((e) => console.warn(`[SW] ${pathname}: no se ha podido guardar:`, e)));

  if (redColgada()) {
    const copia = await guardada;
    if (copia) {
      console.warn(`[SW] ${pathname}: la red no está contestando a nada; se sirve la copia guardada sin esperarla`);
      return copia;
    }
  }

  let resultado;
  try {
    resultado = await Promise.race([red, plazo]);
  } catch {
    resultado = SIN_RED;
  }
  if (resultado !== PLAZO_VENCIDO && resultado !== SIN_RED && resultado.status < 400) return resultado;

  const copia = await guardada;
  if (copia) {
    console.warn(`[SW] ${pathname}: ${motivoDeLaRed(resultado)}; se sirve la copia guardada`);
    return copia;
  }
  const esPagina = request.mode === 'navigate';
  if (resultado === PLAZO_VENCIDO) return esPagina ? paginaSinConexion(pathname) : red.catch(sinConexion);
  if (resultado === SIN_RED) return esPagina ? paginaSinConexion(pathname) : sinConexion();
  if (esPagina && resultado.status >= 500) return paginaSinConexion(pathname);
  return resultado;
}

// ─── INSTALL: precargar el app shell ─────────────────────────────────────────
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        // addAll falla si cualquier recurso devuelve error.
        // Precachamos en paralelo pero toleramos fallos individuales. Lo que no ha cambiado desde la versión anterior sale de
        // su caché, que sigue ahí hasta que esta se activa (pedirSiHaCambiado).
        return Promise.allSettled(
          APP_SHELL.map(url =>
            caches.match(url).then(copia => pedirSiHaCambiado(new Request(url), copia))
              .then(res => { if (res.ok) return cache.put(url, res); })
              .catch(err => console.warn(`[SW] No se pudo precargar: ${url}`, err))
          )
        );
      })
      .then(() => {
        console.log(`[SW] Instalado: ${CACHE_NAME}`);
        // Activar inmediatamente sin esperar a que el usuario cierre tabs
        return globalThis.skipWaiting();
      })
  );
});

// ─── ACTIVATE: limpiar cachés de versiones anteriores ────────────────────────
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key =>
            (key.startsWith('vvguides-shell-') && key !== CACHE_NAME) ||
            (key.startsWith('vvguides-media-') && key !== MEDIA_CACHE_NAME) ||
            (key.startsWith('vvguides-dibujos-') && key !== DIBUJOS_CACHE_NAME)
          )
          .map(key => {
            console.log(`[SW] Eliminando caché antigua: ${key}`);
            return caches.delete(key);
          })
      ))
      // Las fotos guardadas que no son las de esta versión, fuera: la próxima vez que se pidan, llega la suya.
      .then(() => borrarFotosDeOtraVersion().catch((e) => console.warn('[SW] No se han podido borrar las fotos de otra versión:', e)))
      .then(() => {
        console.log(`[SW] Activado: ${CACHE_NAME} + ${MEDIA_CACHE_NAME} + ${DIBUJOS_CACHE_NAME}`);
        return globalThis.clients.claim();
      })
      .then(() => globalThis.clients.matchAll({ type: 'window' }))
      .then(clientList => {
        clientList.forEach(c => c.postMessage({ tipo: 'SW_ACTIVADO', version: CACHE_VERSION }));
        if (clientList.length) console.log(`[SW] SW_ACTIVADO enviado a ${clientList.length} cliente(s)`);
      })
  );
});

// ─── MESSAGE: responder qué versión está corriendo ───────────────────────────
// La página (codigo-padre.html) necesita saber qué CACHE_VERSION ejecuta el SW
// que la controla AHORA para poder compararla con la desplegada (version.json).
// Es el único dato fiable: cualquier valor guardado en localStorage puede haber
// quedado de otra sesión y describir una versión que ya no es la que corre.
// Se responde solo al cliente que pregunta (event.source), nunca en broadcast.
self.addEventListener('message', event => {
  if (event.data?.tipo !== 'SW_VERSION_REQUEST') return;
  event.source?.postMessage({ tipo: 'SW_VERSION', version: CACHE_VERSION });
});

// ─── FETCH: estrategias diferenciadas ────────────────────────────────────────
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  // Solo manejar peticiones del mismo origen (no CDN externas)
  if (url.origin !== self.location.origin) return;

  // Solo peticiones GET
  if (event.request.method !== 'GET') return;

  // version.json: Network Only, nunca cacheado. Es el fichero que dice qué
  // versión hay desplegada; una copia cacheada respondería con la versión
  // vieja y haría imposible detectar que existe una nueva. Además la página lo
  // pide con un parámetro distinto en cada consulta, así que cachearlo dejaría
  // una entrada basura por consulta en una caché que no tiene límite de entradas.
  if (url.pathname === '/version.json') {
    event.respondWith(fetch(new Request(event.request, { cache: 'no-store' })));
    return;
  }

  // Localhost/dev: siempre red directa, sin caché SW — el dev siempre ve la versión más reciente
  if (IS_DEV) {
    event.respondWith(fetch(new Request(event.request, { cache: 'no-store' })));
    return;
  }

  // Videos y audios: nunca interceptar — las range requests del browser deben ir
  // directas a red para evitar latencia extra por request y bugs de cache con 206
  // parciales. Ya está aceptado que el audio requiere conexión en el momento de
  // reproducirse (§25.17); esta exclusión lo hace cierto sin excepción, en vez de
  // depender de si esa parada ya se cacheó antes por casualidad.
  if (url.pathname.startsWith('/videos-aventuras/valencia/')) return;
  if (url.pathname.startsWith('/audios-aventuras/valencia/')) return;
  if (url.pathname.startsWith('/publico/valencia/audios/')) return;
  if (url.pathname.startsWith('/publico/valencia/videos/')) return;

  // API: Network Only (sin caché)
  if (esApi(url)) {
    event.respondWith(
      fetch(event.request).catch(() => sinConexion('API no disponible sin conexión'))
    );
    return;
  }

  // Cada fichero se guarda una sola vez, bajo su dirección sin parámetros: el servidor manda lo mismo con ellos y sin ellos. Los
  // llevan lo que se vuelve a pedir con otra dirección (`_v`: volverAPedir, js/utils.js, y el botón «Actualizar») y las páginas que
  // los leen ellas mismas (`?lang=`, `?id=`). Con una copia por dirección, la de la precarga no se encontraría, y la caché del shell,
  // que no tiene límite, crecería con cada una.
  const clave = url.origin + url.pathname;

  // Media: Cache First con su huella, cada una en su caché (cacheDe): las fotos, con límite; los dibujos de los monumentos y los
  // planos de pájaro, sin él
  // → Busca primero en caché (rápido, sin consumir datos): la guardada sale si es la de esta versión, por su huella
  // → Si no está, o es de otra versión, la pide a la red sin la copia de la caché HTTP del navegador, que puede ser la vieja,
  //   y la guarda con su huella (guardarFoto); pasadas las que caben en su caché, borra las guardadas hace más tiempo
  if (esMedia(url)) {
    let guardar = null;
    // En su caché: los dibujos de los monumentos y los planos de pájaro, en la suya; las fotos, en la de media, con su límite
    // (cacheDe).
    const suya = cacheDe(url);
    const foto = Promise.all([caches.open(suya.nombre), huellasDeEstaVersion()]).then(([cache, huellas]) => cache.match(clave).then(cached => {
      if (cached && (!huellas || cached.headers.get(CABECERA_HUELLA) === huellas[rutaDe(url)])) return cached;
      return fetch(new Request(event.request, { cache: 'no-cache' })).then(response => {
        if (response.ok && response.status !== 206) guardar = guardarFoto(cache, clave, response.clone(), huellas, suya.maximo);
        return response;
      }).catch(() => sinConexion('Recurso no disponible sin conexión'));
    }));
    event.respondWith(foto);
    // El worker sigue vivo hasta que la foto quede guardada, aunque ya se haya servido. Si no cabe, se ha visto igual.
    event.waitUntil(foto.then(() => guardar).catch((e) => console.warn(`[SW] ${url.pathname}: no se ha podido guardar:`, e)));
    return;
  }

  // Shell, módulos y datos de js/: Network First con plazo (redPrimero, arriba).
  // → Intenta red primero (contenido fresco), preguntando siempre al servidor
  //   (pedirSiHaCambiado): nunca una copia vieja del caché HTTP. Se construye
  //   desde event.request para conservar cabeceras, credenciales y modo de
  //   redirección originales — una navegación tiene redirect:'manual', y
  //   responder a una navegación con una respuesta redirigida lanza TypeError.
  event.respondWith(redPrimero(event, clave));
});
