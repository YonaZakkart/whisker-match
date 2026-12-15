# Características

Todo lo que hace Whisker Match hoy. El README público solo mantiene lo más destacado.

## Juego

- Reglas clásicas de memoria de dos cartas con bloqueo al fallar, sacudida y brillo al
  emparejar.
- Un movimiento son exactamente dos volteos; un fallo queda visible un instante antes de
  ocultarse.
- Cuatro tamaños de tablero: 3, 6, 8 o 10 parejas (de 6 a 20 cartas), cada uno con su layout.
- Contador de movimientos, temporizador, resultados y récords personales por tamaño.
- Continuar una partida sin terminar tras recargar la página.

## Colección y recompensas

- Cada tablero completado concede un gato aleatorio del catálogo.
- Los gatos nuevos se añaden a la colección.
- Los duplicados se convierten en **Huellas perdidas**.
- **3 huellas** se canjean por otro gato aleatorio; un canje duplicado devuelve 1 huella.
- Pantalla de **Colección** dedicada: progreso, saldo de huellas, canje 3:1 y soporte completo
  de teclado y lector de pantalla.

## Modos y dificultad

- **Clásico**: sin condición de derrota.
- **Maratón**: Casual añade un límite de tiempo total; Desafío limita cada movimiento a 4
  segundos.
- **Perfeccionista**: Casual añade un límite de fallos; Desafío lo reduce y añade un límite
  de fallos seguidos.
- Niveles **Casual** y **Desafío** en todos los modos.
- Victorias, derrotas y win rate en los modos que pueden perder.

## Multijugador

- **Bot**: aleatorio en Casual y con memoria en Desafío.
- **Amigo**: dos jugadores en la misma pantalla; si aciertas mantienes el turno, si fallas
  pasa.
- **Amigo en Desafío**: un límite de 4 segundos por movimiento pasa el turno.
- **En línea**: planificado; necesita backend y no está implementado.

## Estadísticas y logros

- Pantalla de **Estadísticas** dedicada con totales por modo, récords, win rate y las
  partidas recientes.
- Diecisiete logros locales con recompensas en huellas y un aviso discreto al desbloquear.
- Los logros se desbloquean retroactivamente con el progreso ya guardado.

## Personalización

- Dorsos: Clásico y Black, más tres Paw que se desbloquean con logros.
- Packs de fondos con variantes de mañana, tarde, noche y medianoche.
- Los fondos siguen el reloj local; la elección manual es una vista previa temporal.
- Pantalla de **Cartas** para ocultar o mostrar gatos en tableros nuevos (quedan al menos 10
  visibles).
- Interfaz en inglés y español con detección del navegador y preferencia guardada.
- En el teléfono, los tableros de 6/8/10 parejas mantienen 4 cartas por fila (el tablero de
  20 cartas cabe en 5 filas).

## Créditos y licencias

- **Vista de créditos** desde el menú: código fuente en GitHub y enlace al sitio del autor.
- El arte de los gatos se recopiló de internet; algunos orígenes son inciertos (X,
  Pinterest, TikTok y sitios similares).
- El estilo píxel se hizo con un convertidor automático, no a mano, y está en Beta.
- El código fuente va bajo Licencia MIT; el arte no está cubierto por la MIT y pertenece a
  sus creadores originales. Los titulares pueden pedir su retirada con un issue en GitHub.

## Persistencia y accesibilidad

- Persistencia segura en `localStorage` con versionado y validación; los guardados `v1`–`v9`
  migran al esquema `v10`.
- Sin cuenta, backend ni red.
- Layout responsive para escritorio, tablet y móvil.
- Foco visible, teclado, áreas táctiles de 44 px, estado `aria-live` y soporte de
  `prefers-reduced-motion`.
- Las cartas siguen siendo enfocables y anuncian su posición y estado.
- Lógica pura y testeable con tests automáticos de reglas y persistencia.