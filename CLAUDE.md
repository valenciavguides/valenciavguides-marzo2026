# Instrucciones para Claude Code — Valencia VGuides

## Regla de oro antes de implementar

**Antes de escribir cualquier función nueva, busca si ya existe.**

```bash
node tools/inventory.js | grep -i "nombre_o_concepto"
```

Si encuentras algo con nombre similar o propósito parecido, muéstraselo al usuario antes de continuar. No implementes hasta confirmar que realmente hace falta algo nuevo.

**Que el grep no encuentre nada no es prueba de que no exista.** `inventory.js` lista por patrón,
igual que cualquier `grep`: un alias (`const fn_S1 = modulo.fn`), una asignación a `globalThis`
con otro nombre, o un método colgado de un objeto pueden no aparecer con el nombre o concepto que
se busca. Antes de decir "no existe nada parecido", repasar la fila de **ausencia** de
`docs/GUIA-COMPLETA.md` §36.0 — la comprobación es una búsqueda del identificador pelado en los
ficheros reales, no solo un filtro sobre la lista curada del inventario.

Comandos disponibles:
- `npm run inventory` — lista completa de todas las funciones del proyecto (orden alfabético)
- `npm run inventory:dupes` — solo nombres que aparecen en más de un archivo
- `npm run inventory:file` — agrupado por archivo

## Arquitectura

PWA de audioguía con arquitectura iframe + postMessage.

- **Padre**: `codigo-padre.html` — orquesta todo. Cinco `<script type="module">` con scope separado.
- **Hijos**: `coordenadas-hijo2.html`, `audio-hijo3.html`, `retos-hijo4.html`, `boton-casa-hijo5.html`, `chat-hijo6.html`, `extrainfo-hijo1.html`
- **Pantalla de selección**: `En-busca-del-tesoro.html`
- **Módulos JS**: `js/*.js` — importables por ESM
- **Comunicación**: `js/mensajeria.js` → `globalThis.mensajeria`

## Funciones en scope separado

`codigo-padre.html` tiene 5 bloques `<script type="module">` (las líneas se desplazan con cada edición del archivo, tratar como aproximadas): Script 1 (~2830–7893), Script 2 (~7925–12268, "Lógica post-carga y funciones auxiliares"), Script 3 (~12277–12311, visibilidad de hijo4), Script 4 (~12363–12455, "Migración de controladores y diagnóstico GPS"), Script 5 (~12766–fin, panel de logs en pantalla). Una función definida en un script es **invisible** en cualquier otro a menos que se exponga via `globalThis.nombreFuncion = nombreFuncion` — la misma regla aplica a los 5 entre sí, no solo a Script 1↔Script 2.

Antes de añadir cualquier función nueva en código padre, comprueba que no existe ya en otro script del mismo archivo.

## Reglas duras (se cumplen aquí, no en la memoria)

Estas reglas ya estaban en la memoria del proyecto y aun así se han incumplido varias veces.
La memoria solo se lee si alguien decide ir a leerla; este fichero está delante siempre. Por eso
viven aquí.

1. **La migración de mensajería (opción A, bus único) quedó cerrada** — los 12 pasos de la
   lavadora, verificados en `docs/GUIA-COMPLETA.md` §10, §10.24 (contrato del bus) y §28
   (cleanup). Antes de proponer o tocar algo de la mensajería, releer esas secciones contra el
   código real (regla 8) — no reabrir una decisión ya tomada sin decir antes qué cambió desde
   entonces.
1b. **`docs/estudio-caminos.md` recibe el mismo trato que la regla 1 da a mensajería, y más
   severo** — mensajería es una sola pieza del proyecto; esto es la PWA entera. Antes de tocar
   cualquier mecanismo que tenga, o se sospeche que pueda tener, más de un camino para la misma
   decisión, releer la entrada correspondiente de ese documento contra el código real (regla 8)
   antes de actuar. Mientras el documento no exista todavía, ningún hallazgo de "dos caminos" se
   arregla al vuelo ni de pasada: se investiga y se registra primero — eso es lo que construye su
   Parte I, el mapa — y solo después se decide el arreglo. Un segundo camino nunca se cierra sin
   pasar por el catálogo, ni siquiera uno pequeño.
2. **Antes de escribir en `docs/GUIA-COMPLETA.md`**, leer `feedback_guia_es_manifiesto`,
   `feedback_guia_detalle` y `feedback_guia_encoding` de la memoria. La guía describe lo que
   existe, en presente — «la pared es azul», nunca «era roja y se cambió a azul»: prohibidas las fechas, el "antes/ahora", el "ya no", "se eliminó/arregló/añadió" y cualquier verbo
   en pasado o imperfecto sobre el proyecto, también al corregir la propia guía. El porqué de una decisión va en los comentarios del código. Al
   cerrar cualquier tanda de ediciones: `grep -n "20[0-9][0-9]-[0-9][0-9]" docs/GUIA-COMPLETA.md`
   (fechas; el patrón de un año y un mes fijos dejó pasar «2026-08») y, contra corrupción de encoding real: `grep -c $'\xef\xbf\xbd' docs/GUIA-COMPLETA.md`
   (U+FFFD) más `grep -c $'\x14' docs/GUIA-COMPLETA.md` (carácter de control invisible donde
   debería ir un guion largo) — los tres deben dar 0. Esto no lo atrapa ningún lint: si una frase
   no cuadra gramaticalmente sin motivo aparente, inspeccionar los códigos de carácter uno a uno,
   no solo releer el texto por encima. Y contra la narración de cambios: `node tools/auditoria/guia-narracion.cjs --desde=HEAD`, leyendo **cada línea** que marque (son candidatos, no un veredicto: lo que no marque tampoco está demostrado limpio; `--autoprueba` comprueba el instrumento).
3. **Un inventario que salga de un `grep` por nombre no es un inventario**: devuelve a quien tiene
   la cosa, nunca a quien le falta. Para "¿quién no lo tiene?" usar `npm run verificar-frames` o
   enumerar las ausencias a mano, fichero por fichero.
3b. **Al reportar un barrido sobre varios frames, nombrar también los que NO se han tocado y por
   qué.** El censo son los once: padre, selección, hijo1 a hijo6, mapa-completo, puzzle y
   video-intro. Decir solo dónde se ha actuado hace indistinguible "mirado y no hacía falta" de
   "olvidado" — y hijo6 ya se ha quedado fuera de una lista por ese motivo. La ausencia se
   justifica con una comprobación citable (`git show <commit>:<fichero> | grep -c …`), no con un
   recuerdo.
4. **Parchear con un script escrito en disco**, nunca con `node -e`, heredoc, ni `sed -i "…"` entre
   comillas dobles: el shell se come las barras invertidas y los backticks, y rompe literales y
   comentarios sin que el lint lo vea. En el working tree hay ficheros en CRLF y ficheros en LF (cada parche conserva el
   del suyo; se mide contando bytes, `tr -cd '\r' < f | wc -c` frente a `tr -cd '\n' < f | wc -c`: el grep de Git Bash no ve los CR), así que ningún ancla debe cruzar un salto de línea. El script aborta si su ancla no aparece exactamente una vez. El fin de un bloque no se ancla a una línea que se repite (una `}`, un `});`, una línea en blanco): se busca desde la línea de inicio, o se toma la primera línea única que lo sigue. Después
   de parchear, comprobar que el texto sobrevivió — no basta con que el script diga que aplicó.
5. **Mientras corre `npx playwright test`, no lanzar nada más** en el proyecto: ni greps, ni lint,
   ni otra tanda. Para iterar, el spec tocado en `--project=chromium`; la tanda de los cuatro
   navegadores (~47 min) solo antes de un commit grande o del push.
6. **Cuando una lectura estática y una medición en ejecución se contradigan, gana la medición** — y
   se arregla o se retira el instrumento estático, no se ignora la contradicción.
7. **Leer la memoria COMPLETA, no el índice.** De la memoria solo llegan solos los títulos de
   `MEMORY.md`: una línea por fichero, que sirve para saber que algo existe y para nada más. El
   contenido —el porqué, las trampas medidas, las reincidencias— hay que ir a leerlo. Hacerlo al
   empezar una sesión de trabajo, al cambiar de frente, y siempre antes de escribir en la guía o
   de tocar la mensajería. Un título leído no es la regla leída: las tres recaídas del estilo de
   la guía ocurrieron con su memoria escrita y sin abrir.
8. **La `GUIA-COMPLETA` se consulta siempre, y no se cree nunca.** Es el mejor mapa del proyecto
   y ahorra horas, así que hay que tenerla presente en cada cambio — pero no es fuente de verdad
   todavía: contiene afirmaciones que el código nunca implementó, algunas contradiciendo a otra
   sección del propio documento. Toda afirmación en la que se vaya a apoyar una decisión se
   verifica contra el código, y la discrepancia se corrige en el mismo trabajo en que aparece, no
   "para luego".
9. **No se recomienda nada mientras quede algo sin comprobar de lo que lo sostiene.** Primero se
   comprueba todo —el código entero de lo que se toca, quién lo lee y quién lo escribe, los `js/`
   compartidos que carga ese frame, la línea entera del dato— y después se recomienda. Etiquetar
   algo como "sin comprobar" no es la solución: es presentar trabajo a medias. Si falta un dato que
   solo tiene el usuario, se le pregunta eso, y no se recomienda encima. Se incumplió dos veces en una
   misma sesión, con la regla ya escrita en la memoria.
10. **Una herramienta que busca por patrón no demuestra una ausencia.** Un `grep`, una regex o
   un extractor devuelven **lo que casa**; que algo no salga puede ser que no esté o que el
   patrón no lo viera, y la salida no distingue las dos. Antes de reportar, clasificar la
   afirmación y aplicar su comprobación: **ausencia** ("no existe", "falta", "no lo llama
   nadie") → búsqueda desnuda del nombre, sin anclas, sin distinguir mayúsculas (`grep -i`), en todo el repositorio (un trozo en minúscula no casa dentro de un nombre en camelCase: `grep fiable` no ve `avisoNoFiable`); **recuento**
   ("son 19") → el extractor tiene que imprimir lo que dejó **sin casar** dentro de su propia
   entrada, o el recuento no se reporta; **ejecución** ("lanza", "no se dispara", "está roto")
   → ejecutarlo o leer las líneas exactas, nunca deducirlo de la salida de otra herramienta.
   Coincidir con la guía **no** corrobora: en una auditoría la guía es la acusada. La gravedad
   sube el listón — una errata pasa con una comprobación, "hay algo roto que el usuario toca"
   necesita tres caminos independientes. Cada hallazgo se reporta con el método pegado
   ("medido con", "leído en fichero:línea", "ejecutado"); lo que solo esté inferido no sale del
   borrador: o se termina de comprobar, o se plantea como pregunta. Antes de escribir CUALQUIER
   hallazgo (dentro o fuera de una auditoría formal), repasar `docs/GUIA-COMPLETA.md` §36.0 —
   la tabla de 30 segundos, una fila por tipo de afirmación. Detalle y más casos en §36.27.7.

## Convenciones de código (una sola forma por decisión)

Cada decisión de código tiene una sola forma. Esta lista recoge las ya decididas, una línea cada una; las que faltan se deciden familia a familia (`docs/estudio-caminos.md`, R2.10) y se añaden aquí al cerrarse. Antes de escribir código nuevo, mirar si la decisión ya figura aquí.

- **Specs, `goto`:** en `tests/`, todo `goto` recibe una ruta que empieza por `/` (se resuelve contra el `baseURL` de `playwright.config.js`): ni el origen escrito a mano ni una ruta sin barra.
- **Specs, `src` de un iframe:** el `src` de un iframe que inyecta un spec empieza por `/` (se resuelve contra el documento anfitrión, no contra `baseURL`).
- **Specs, precondiciones:** lo que un test necesita para poder correr se exige con `expect(<lo que falta>, <qué falta>).toBe(false)`, nunca con `test.skip(<lo que falta>)`: una precondición rota hace caer el test con su mensaje, no lo salta en silencio.
- **Almacenamiento del dispositivo:** todo acceso a `localStorage` y `sessionStorage` pasa por `globalThis.almacen` (`js/almacenamiento.js`), y cada clave está registrada en `almacen.CLAVES`; ESLint lo exige.
- **Volver a pedir un fichero:** un `<img>`, un `<audio>` o un `<video>` que vuelve a pedir su fichero lo hace con `volverAPedir` (`js/utils.js`), con una dirección nueva (`_v`), la forma que vale en los cuatro navegadores; ESLint no deja `.load()` fuera de `js/utils.js`.
- **El modo:** siempre `MODOS.CASA` / `MODOS.AVENTURA` (`js/constants.js`), nunca el literal `'casa'` / `'aventura'`; solo `constants.js` escribe los dos valores.
- **El número de un elemento:** en todo mensaje viaja en una sola casilla, `idPunto` (el id de su entrada en la tabla del mapa: `Av1-P-1`, `Av1-TR-1`). En el padre, de una fila se saca con `idPuntoDe`, la fila de un número con `filaPorPunto` y la clave de su ficha con `claveDe` (la `padreid`); solo el padre traduce. El spec 207 (GN-5) lo exige en todos los envíos.
- **Audios, carpeta y nombre:** cada audio va en `audios-aventuras/<carpeta del idioma>/`, con la carpeta de `LANG_ARCHIVO_PARRAFOS` (`js/data-loader.js`: `espanol`, `ingles`…), y su fichero en minúsculas, sin espacios ni tildes; `npm run verificar-datos` lo exige.
- **Herramientas que escriben (`tools/`):** un flag que no conocen las para con error, sin hacer nada (`tools/lib/argumentos.js`); «solo comprobar» se dice `--comprobar` en todas.
- **Herramientas que leen datos (`tools/`):** un módulo de `js/` se carga con `importarModulo` (`tools/lib/importar-texto.js`), desde su texto y con sus imports relativos resueltos, y un JSON, con `JSON.parse` de su texto; `npm run verificar-lecturas` lo exige.
- **Lo que se monta igual varias veces:** sale de un solo constructor, con lo propio de cada uno como dato: el tamaño del texto del mapa, de `_tamanoDeTextoDelMapa` (`codigo-padre.html`), sobre la escala de pantalla de `escalaDePantalla()` (`js/funciones-mapa.js`), la única que la calcula (spec 243); el «leído hasta abajo» de la selección, de `comprobarLeidoHastaAbajo` (`En-busca-del-tesoro.html`, spec 244); la caja de los diez carteles del padre, de `_montarCartel` (`codigo-padre.html`, spec 245); las seis pantallas de distancia del GPS, de `_montarPantallaDistancia`, que se sacan y se quitan con `_mostrarPantallaDistancia` y `_quitarPantallaDistancia` (`codigo-padre.html`, spec 246); y la tarjeta de valoración de la selección y del padre, de `mostrarPulsoValoracion` (`js/utils.js`, con su hoja `css/valoracion.css`; cada marco pone su capa, spec 249).
- **Fuentes y tamaños de texto:** salen de `css/textos.css`, que enlaza cada documento como su primer estilo: ninguna `font-family` propia y cada tamaño, uno de los cinco (`var(--vv-texto-pequeno|cuerpo|destacado|titulo|titular)`); la letra raíz, una vez por documento y en CSS. Las excepciones, con su motivo, las nombra el spec 272, que lo exige.
- **Un texto de una línea que no cabe:** nunca se corta (`text-overflow` no se usa): corre en marquesina con `ponerEnMarquesina` (`js/utils.js`) y `css/marquesina.css`; lo que rota solo con un reloj espera su vuelta entera (la duración que devuelve `ponerEnMarquesina`, como en `rotarFrasesDeCarga`). El spec 248 lo exige.
- **Esperar a que algo exista:** con `retryUntilAvailable` (`js/utils.js`), con su plazo (`maxIntentos` × `intervalo`), importada en cada script que la usa; quien la llama decide qué hace al agotarse. Fuera de `js/utils.js`, ningún bucle con pausa (`await sleep(…)`) ni ningún `setInterval` que resuelva una promesa. El spec 250 lo exige.
- **Lo que viaja en un mensaje:** solo lo que lee el marco que lo recibe (o lo escribe entero en su registro); las claves preparadas para el backend, nombradas en el spec 251, que lo exige con el extractor de cargas (`tools/auditoria/extract-payload.cjs`, por destino).
- **La posición del GPS:** la última lectura es del padre (`estadoPadre.gps.posicionUsuario`, que escribe él al recibirla); el mapa guarda su copia para dibujar y al padre solo le copia lo que decide él (`visualActivo`, `proximidadReal`). El spec 252 lo exige.
- **Una tesela que no llega:** se vuelve a pedir, con el plazo y los reintentos de todo lo que la app descarga: la de MapLibre (los tres mapas: el del padre y el fondo de los dos de Leaflet), por el protocolo `reintento://` al que la manda el `transformRequest` de `transformRequestConReintentos(maplibregl)`, con `pedirTesela`; la que es un `<img>`, con `vigilarTesela(img, url)` (`js/utils.js`). Ninguna capa de imagen de Leaflet (`L.tileLayer`). El spec 253 lo exige.
- **Librerías de terceros:** una copia de cada una en `js/vendor/`, en el `APP_SHELL` del service worker; ninguna página pide código ni estilos a otro origen. La que el usuario necesita y no está en la cabecera se pide con `conseguir` del bus y `cargarScriptConReintentos` (`js/utils.js`), como Leaflet en los dos mapas. El spec 257 lo exige.
- **Lo que la app dibuja en un mapa:** debajo de sus nombres de calle, con las piezas de `js/estilos-mapa.js`: en el padre, `anadirDebajoDeLosNombres` sobre un estilo con los nombres al final (`conLosNombresArriba`); en los dos mapas de Leaflet, dentro de su fondo de MapLibre, con `lineaDebajoDeLosNombres`. Ninguna `L.polyline`, y ningún `addLayer` fuera de `js/estilos-mapa.js`. El spec 277 lo exige.

## Documentación de autoridad

`docs/GUIA-COMPLETA.md` es la fuente de verdad de la arquitectura. Mantenla actualizada con cada cambio significativo. No usar lenguaje de "diario de cambios" — describir el estado actual, no el historial.
