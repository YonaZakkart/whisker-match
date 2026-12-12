<p align="center">
  <img src="../assets/whisker-match-banner.svg" alt="Whisker Match: un juego de memoria de gatos pixel art" width="100%" />
</p>

<p align="center">
  Un juego de memoria para navegador construido alrededor de cartas de gatos coleccionables,
  con estética pixel-art retro y una mesa de madera cálida.
</p>

<p align="center">
  <a href="https://whisker-match.vercel.app/">
    <img src="../assets/demo-button.svg" alt="Juega la demo de Whisker Match" width="300" />
  </a>
</p>

<p align="center">
  <a href="../README.md">English ver.</a>
</p>

**Estado:** MVP local jugable con colección y recompensas, interfaz en inglés/español, una
auditoría de interfaz en la v0.3.1, estadísticas en la v0.4.0, logros en la v0.5.0, tamaños de
tablero y cartas en la v0.6.0, modos de juego en la v0.7.0 y multijugador en la v0.8.0. Las
características, el arte y los formatos de guardado pueden cambiar entre actualizaciones.

## Novedades de la v0.8.0

- **Multijugador**: juega contra el bot o contra un amigo en la misma pantalla. Si aciertas
  mantienes el turno; si fallas, pasa al otro jugador.
- **Bot**: aleatorio en Casual y con memoria en Desafío.
- **Amigo en Desafío**: un límite de 4 segundos por movimiento pasa el turno.
- **Marcador y resultados**: el HUD muestra el turno y el marcador, y el resultado indica
  victoria, derrota o empate.
- **Esquema `v10`**: los guardados migran automáticamente desde `v1`–`v9`.
- **Sin dependencias nuevas**.

[Ver todas las novedades](updates_es.md)

## Características

- Reglas clásicas de memoria de dos cartas con bloqueo al fallar, sacudida y brillo al
  emparejar.
- Cuatro tamaños de tablero: 3, 6, 8 o 10 parejas (de 6 a 20 cartas).
- Once cartas de gatos coleccionables, con un subconjunto aleatorio en cada partida.
- Colección y recompensas: cada tablero completado concede un gato aleatorio; los duplicados
  se convierten en **Huellas perdidas**, y 3 huellas se canjean por otro gato.
- Modos de juego: Clásico, Maratón y Perfeccionista, cada uno con Casual y Desafío.
- Multijugador: contra el bot o contra un amigo en la misma pantalla.
- Estadísticas, win rate y diecisiete logros con recompensas en huellas.
- Interfaz en inglés y español, guardada localmente.
- Dorsos, packs de fondos y tema pixel-art.
- Persistencia segura en `localStorage` con migración `v1`–`v9`.
- Responsive y accesible, con teclado y lector de pantalla.

[Ver todas las características](features_es.md)

## Stack

- Vite 6
- TypeScript (estricto)
- SolidJS
- Biome (lint + formato)
- Vitest + jsdom

## Desarrollo

```bash
npm install
npm run dev
```

Abre la URL que imprime Vite, normalmente `http://localhost:5173`.

## Estructura del proyecto

```
assets/           # Banner del README y botón de demo
public/
  cards/
    cats/         # Arte de los gatos jugables
    backs/        # Dorsos seleccionables
  backgrounds/
    <pack-id>/    # Una imagen por periodo del día
  og/             # Imagen de previsualización social
src/
  content/        # Catálogos de cartas, dorsos y fondos
  game/           # Lógica pura, tamaños de tablero y reglas
  collection/     # Reglas puras de colección: recompensas, duplicados y canje
  achievements/   # Catálogo puro de logros, condiciones y recompensas
  i18n/           # Catálogos en inglés/español y ayudas de traducción
  persistence/    # Adaptador de localStorage, validación y registros
  store/          # Señales/store de Solid, timers, personalización y sesión
  components/
    screens/      # Pantallas de menú, opciones, colección, estadísticas y juego
    game/         # UI del tablero y las cartas
  utils/          # Ayudas de formato e índices aleatorios
  styles/         # Tema pixel-art global y layout responsive
```

## Añadir contenido

### Gatos

1. Añade un PNG a `public/cards/cats/`.
2. Añade una entrada a `src/content/cards.ts` con un `pairId` estable, un nombre visible y la
   ruta de la imagen.
3. Mantén el nombre alineado con el archivo. Los `pairId` se guardan en las partidas, así que
   no los cambies una vez usados.

### Dorsos

1. Añade un PNG a `public/cards/backs/`.
2. Añade una entrada y su id a `src/content/cardBacks.ts`.
3. Añade el id al union `CardBackId`.

### Packs de fondos

1. Crea `public/backgrounds/<pack-id>/` con `morning.png`, `afternoon.png`, `evening.png` y
   `midnight.png`.
2. Añade un pack a `src/content/backgrounds.ts` con las mismas rutas.

La pantalla de Opciones lee estos catálogos automáticamente; los selectores vacíos y los
packs futuros no necesitan cambios de UI.

[Ver más detalles](details_es.md): scripts, datos locales y despliegue.

## Licencia

El código fuente se publica bajo la [Licencia MIT](../LICENSE).

El arte de gatos de `public/cards/cats/` son adaptaciones pixel-art de memes de internet. No
está cubierto por la Licencia MIT y los derechos pertenecen a sus creadores originales. Se
incluye solo para demostración. Si eres titular de los derechos y quieres que se retire una
pieza, abre un issue y se eliminará.

Los mismos términos se aplican al arte de los dorsos en `public/cards/backs/`: no está
cubierto por la Licencia MIT, los derechos pertenecen a sus creadores originales y se incluye
solo para demostración.