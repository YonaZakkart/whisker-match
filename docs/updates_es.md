# Novedades

Todas las versiones de Whisker Match, de la más reciente a la más antigua. El README público
solo muestra la última.

## v1.0.0 — Versión de estabilidad

- **Tableros en móvil**: los tableros de 6/8/10 parejas mantienen 4 cartas por fila en el
  teléfono, así que el tablero de 20 cartas pasa de 7 filas a 5.
- **Vista de créditos**: código fuente en GitHub, enlace al autor, origen del arte
  (internet, algunos orígenes inciertos), el estilo píxel por convertidor automático (Beta)
  y notas de licencias.
- **Auditoría de accesibilidad y rendimiento**: semántica de agrupación del HUD, arte de
  listados con carga diferida y matriz de navegadores/dispositivos documentada (ver
  `details_es.md`).
- **Esquema `v10` sin cambios**: los guardados `v1`–`v9` siguen migrando automáticamente a
  `v10`.
- **Sin dependencias nuevas**.

## v0.8.0 — Multijugador

- **Multijugador**: juega contra el bot o contra un amigo en la misma pantalla. Si aciertas
  mantienes el turno; si fallas, pasa al otro jugador.
- **Bot**: aleatorio en Casual y con memoria en Desafío.
- **Amigo en Desafío**: un límite de 4 segundos por movimiento pasa el turno.
- **Marcador y resultados**: el HUD muestra el turno y el marcador, y el resultado indica
  victoria, derrota o empate.
- **Esquema `v10`**: los guardados migran automáticamente desde `v1`–`v9`.
- **Sin dependencias nuevas**.

## v0.7.0 — Modos de juego

- **Modos de juego**: Clásico, Maratón y Perfeccionista, cada uno con Casual y Desafío.
  Maratón añade un límite de tiempo total (Casual) o de 4 segundos por movimiento (Desafío).
  Perfeccionista añade un límite de fallos y, en Desafío, de fallos seguidos.
- **Victorias y derrotas**: las partidas pueden terminar en derrota. Jugar y Estadísticas
  muestran victorias, derrotas y win rate en los modos que pueden perder.
- **Logros nuevos**: cuatro logros de modo (Maratón, Perfeccionista y ambos Desafíos).
- **Esquema `v9`**: los guardados migran automáticamente desde `v1`–`v8`; los récords por
  tablero pasan a Clásico/Casual como victorias.
- **Sin dependencias nuevas**.

## v0.6.0 — Contenido, menú y tamaños de tablero

- **Gatos y dorsos nuevos**: Mei Mei, Cool Cat y Chinese Cat se unen al catálogo (11 gatos).
  Los dorsos son Clásico, Black y tres Paw que se desbloquean con logros.
- **Tamaños de tablero**: elige 3, 6, 8 o 10 parejas (hasta 20 cartas) en una pantalla Jugar.
- **Menú y Jugar separados**: la pantalla de inicio es un menú limpio; Jugar reúne el tamaño,
  el modo, la dificultad y el récord correspondiente.
- **Pantalla de Cartas**: oculta o muestra gatos de los tableros nuevos (quedan al menos 10
  visibles).
- **Esquema `v8`**: los guardados migran automáticamente desde `v1`–`v7`; las dificultades
  antiguas se mapean a tamaños.
- **Sin dependencias nuevas** y sin cambios de juego más allá del tamaño nuevo.

## v0.5.0 — Logros

- **Logros**: doce logros locales con condiciones verificables y recompensas en huellas.
  Se desbloquean al completar tableros, coleccionar gatos y canjear huellas.
- **Pantalla de Logros**: una pantalla nueva desde el menú muestra cada logro con su
  recompensa, progreso y estado.
- **Toast de desbloqueo**: un aviso discreto y accesible aparece al desbloquear un logro, sin
  bloquear el juego.
- **Esquema `v6`**: los guardados migran automáticamente desde `v1`–`v5`. Los logros ya
  satisfechos se desbloquean al cargar.
- **Sin dependencias nuevas** y sin cambios de juego.

## v0.4.0 — Estadísticas y progreso

- **Pantalla de Estadísticas**: una pantalla nueva desde el menú muestra los récords por
  dificultad — partidas, mejores movimientos y tiempo, totales de movimientos, fallos y
  tiempo — y las partidas recientes.
- **Récords más ricos**: cada dificultad guarda también totales de movimientos, fallos y
  tiempo.
- **Esquema `v5`**: los guardados migran automáticamente desde `v1`–`v4`. Se conservan
  récords, colección, idioma y partida activa; los totales nuevos empiezan a contar aquí.
- **Sin dependencias nuevas** y sin cambios de juego.

## v0.3.1 — Auditoría de interfaz

- **Auditoría de interfaz**: revisión de legibilidad, contraste, áreas táctiles y layout
  responsive. Las etiquetas pixel-art se leen a un tamaño correcto, el texto secundario tiene
  más contraste y los controles móviles alcanzan los 44 px.
- **Pulido móvil**: el viewport usa `viewport-fit=cover` para respetar las safe areas de iOS,
  y los elementos interactivos mantienen una pulsación táctil sin el flash del navegador.
- **Sin cambios de juego ni de guardado**: el esquema sigue en `v4`.

## v0.3.0 — Inglés y español

- **Interfaz en inglés y español**: todos los textos visibles vienen de un catálogo tipado.
  Cambia de idioma en `Opciones > Idioma` sin recargar.
- **Detección y persistencia del idioma**: los jugadores nuevos empiezan en español si el
  navegador reporta un locale `es-*`; un guardado existente conserva su idioma.
- **Esquema `v4`**: los guardados almacenan `settings.language`. Los guardados v1, v2 y v3
  migran automáticamente con inglés como idioma canónico.
- **Accesibilidad**: los nombres de idioma llevan su atributo `lang` para que los lectores de
  pantalla pronuncien “English” y “Español” correctamente; `<html lang>` sigue al idioma.
- **Sin dependencias nuevas** y sin cambios de juego.

## v0.2.1 — Estabilización de la colección

- Arreglos de accesibilidad en la colección y el overlay de resultado.
- Textos y ayudas más claros sobre recompensas, duplicados y el canje 3:1.
- Migraciones y casos límite más robustos; el esquema sigue en `v3`.

## v0.2.0 — Colección y recompensas

- **Colección**: cada tablero completado concede un gato aleatorio.
- **Huellas perdidas**: los duplicados se convierten en huellas, y **3 huellas** se canjean
  por otro gato aleatorio (un duplicado devuelve 1 huella).
- **Pantalla de Colección**: progreso, saldo de huellas y canje.
- **Esquema `v3`**: los guardados almacenan las cartas poseídas y el saldo de huellas.

## v0.1.0 — MVP local

- Reglas clásicas de memoria de dos cartas con bloqueo al fallar y feedback.
- Tres tamaños de tablero, contador de movimientos, temporizador y récords personales.
- Persistencia segura en `localStorage`, continuar tras recargar y una UI pixel-art
  responsive.