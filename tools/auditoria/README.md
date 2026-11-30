# tools/auditoria — los instrumentos de la auditoría

Son los instrumentos con los que la auditoría mide la PWA entera. Los pasos de la auditoría, sus ejes y la pasada inversa están
en un solo sitio, la sección 36 de [`docs/GUIA-COMPLETA.md`](../../docs/GUIA-COMPLETA.md), que dice qué herramienta usa cada eje;
aquí solo están las herramientas y cómo se ejecutan. No forman parte de la aplicación ni del `npm run lint` ni del
`npm run inventory`. Todos siguen la regla 10 de `CLAUDE.md`: parsean con `acorn` (el que ya está en `node_modules`) en vez de
buscar por patrón, y **imprimen su residuo** — lo que dejaron sin casar — dentro de su propia salida. Un recuento sin su residuo
no se reporta.

## Cómo se ejecutan

```bash
node tools/auditoria/<script>.cjs        # uno
node tools/auditoria/correr.cjs          # todos, en orden, con un resumen
```

- Desde cualquier carpeta: `lib.cjs` resuelve la raíz del repo desde su propia ubicación.
- Los ficheros intermedios (`funciones.json`, `mensajes.json`…) y los informes se escriben en
  `<carpeta temporal del sistema>/auditoria`, o en la que diga la variable de entorno `AUDITORIA_SALIDA`. Nunca en el repo.
- Los módulos de `js/` cuyos valores leen (`js/constants.js`, `js/config.js`) los cargan con `importarModulo`
  (`tools/lib/importar-texto.js`), la forma única de `tools/`: `npm run verificar-lecturas` lo vigila.
- `globals-sin-lector.cjs`, `comentarios-nombres-citados.cjs`, `descargas.cjs` y `guia-payloads.cjs` usan además
  `tools/lib/analisis-js.js`.
- Los cuatro que comparan la guía con el código (`guia-handlers-por-frame`, `guia-fichas-mensaje`, `guia-payloads`, `guia-nombres-citados`) leen `docs/GUIA-COMPLETA.md`,
  o la copia que diga la variable `AUDITORIA_GUIA` (`git show <commit>:docs/GUIA-COMPLETA.md > copia.md`): ejecutados contra la guía de un
  commit anterior son el control de que detectan lo que dicen detectar.

- Los tres que comparan con la guía lo de cada frame (`guia-handlers-por-frame`, `guia-fichas-mensaje`, `guia-payloads`) cuentan
  para un frame su página y lo que carga, de import en import (`ficherosDelFrame` de `lib.cjs`, sobre `cierreDeFrame` de
  `tools/lib/analisis-js.js`): lo que registra un módulo importado cuenta para el frame que lo carga. En los hijos queda fuera el
  bus, cuyo trabajo por cada hijo se les atribuye aparte. Imprimen los `import()` que no pudieron seguir.

## Orden y dependencias

Un script de la primera columna deja un fichero que leen los de la segunda; el resto son independientes. `correr.cjs` los lanza en
este orden.

| Primero | Después | Qué mide |
|---|---|---|
| `extract-functions` → `funciones.json` | `analiza-funciones`, `clones-mismo-fichero`, `extract-tests` | funciones, homónimos entre ficheros, clones |
| `extract-mensajes` → `mensajes.json` | `reporte-mensajes`, `destinos`, `destinos-inverso`, `handlers-duplicados`, `handlers-solo-log`, `guia-handlers-por-frame`, `guia-fichas-mensaje` | emisores y receptores de cada tipo del bus; emisiones sin receptor y receptores sin emisión; lo que la guía dice de cada tipo frente al código |
| `extract-mensajes` + `extract-payload` → `mensajes.json` y `payload.json` | `guia-payloads` | claves de payload que la guía da por enviadas en §7, §8 y §10 y que ningún emisor del código manda |
| `extract-globals` → `globals.json` | `extract-tests` | `globalThis.X` escritos por frame y sus escritores |
| `extract-constantes` → `constantes.json` | `analiza-const` | declaraciones, comparaciones y plazos con valor numérico |
| `extract-recursos` → `recursos.json` | `analiza-recursos` | `setInterval`, listeners, observers, `map.on` y su pareja de parada |
| `extract-estado` → `estado-writes.json` | `specs-estado-fantasma`, `barrido-extra` | escritores por ruta de campo de `estado`, `estadoMapa`… |

`guia-nombres-citados` y `comentarios-nombres-citados` no necesitan ninguno. El primero busca como token, en los ficheros rastreados con código,
cada función, handler o global propio que la guía cita entre backticks. El segundo hace lo mismo con los identificadores que citan los comentarios
de JavaScript de las páginas, de `js/*.js` y de `sw.js`, contra el código sin comentarios de esos ficheros y de los specs. Los dos listan los que
no aparecen: son candidatos, se confirman leyendo la frase o el comentario.

`guia-narracion` tampoco necesita ninguno y es la excepción de este directorio: **busca por patrón, no con `acorn`**. Lista las frases de la guía que
cuentan un cambio en vez de describir lo que hay («ya no …», «antes … ahora …», «se retiró», imperfectos de incidente, «reporte de campo», fechas,
enlaces a la memoria privada). Tiene una familia dura y una blanda (cualquier imperfecto, «antes» sin «de», «ahora», «sigue siendo»: casi todo flujo
legítimo, y donde se esconde lo que las duras no ven). Lo que lista son candidatos que se leen uno a uno, y que una frase no salga no prueba que no
cuente un cambio. Por eso lleva `--autoprueba` (casos que deben casar y casos que no; sale con 1 si alguno falla: `\b` no es frontera tras una vocal
acentuada seguida de espacio, y sin esa prueba «se retiró», «se eliminó» y «se añadió» no saldrían nunca), `--solo-duras` para la guía entera y
`--desde=HEAD` para revisar solo lo que se acaba de escribir.

Independientes: `extract-storage`, `extract-payload`, `extract-discriminadores`, `extract-idiomas`, `barrido-constants`,
`barrido-i18n`, `i18n-completitud`, `paginas-idiomas`, `barrido-css-dom`, `barrido-clases`, `ids-duplicados`, `api-keys`,
`estado-solo-escritura`, `exports-sin-uso`, `exports-tokens`, `globals-fantasma`, `globals-fantasma-lecturas`, `globals-por-frame`,
`globals-sin-lector`, `config-lectores`, `config-lectores2`, `recursos-locales`, `listeners-duplicados`, `cadenas-respaldo`,
`query-params`, `specs-globals-fantasma`, `appshell-existe`, `sw-lista`, `sw-sueltos`, `tipos-citados`.

`descargas` es el censo del EJE 31 (guía §36.31): cada llamada de la app que pide algo a la red —`fetch`, `import()`,
`new Image()`, `.src =`, `pedirConReintentos`, `pedirJson`, `importarConReintentos` y la API de `js/data-loader.js`— con su cobertura:
dentro de lo que se pasa a `conseguir` (con la cadena, que no cruza ficheros), de fondo (`deFondo`) o sin clasificar. Lo que está dentro
del bus, de las utilidades, de `data-loader` y de `api-client` no cuenta como sitio: cuentan sus llamadores. Cada sitio sin clasificar se
lee y se clasifica a mano; un hueco es lo que el usuario pide y, si no llega, no lo sabe. `--sin` lista solo los sin clasificar.

## El contraste

Dos verificadores del repo dan las mismas cifras por otro camino: `tools/verificar-mensajeria.js` frente a `extract-mensajes`, y
`node tools/codigo-muerto.js` (categoría 5) frente a `exports-tokens`. `correr.cjs` los lanza también.

## Límites

Los extractores ven JavaScript dentro de `<script>` sin `src` y en `js/*.js`; no ven accesos por clave computada (`obj['nombre']`)
ni código en atributos `on*=`, y un token igual en otro fichero cuenta como uso. `barrido-css-dom` y `barrido-clases` no leen las hojas
de estilo enlazadas (`css/*.css`), los módulos que importa una página, las lecturas de una variable CSS desde JavaScript
(`getPropertyValue`) ni los specs. `exports-sin-uso` solo cuenta los `import` estáticos: un export que se toma de un `import()`
dinámico (los datos de las aventuras, por ejemplo) sale como «sin uso». Lo que listan es casi siempre ausencia casi segura, no
prueba: antes de borrar nada, la búsqueda desnuda del nombre en todo el repo (app, specs y `tools/`) y la lectura del llamador.
