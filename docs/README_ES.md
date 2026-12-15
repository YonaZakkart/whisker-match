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

**Estado:** Juego local jugable con colección y recompensas, interfaz en inglés/español, una
auditoría de interfaz en la v0.3.1, estadísticas en la v0.4.0, logros en la v0.5.0, tamaños de
tablero y cartas en la v0.6.0, modos de juego en la v0.7.0, multijugador en la v0.8.0 y la
versión de estabilidad v1.0.0. Las características, el arte y los formatos de guardado pueden
cambiar entre actualizaciones.

## Novedades de la v1.0.0

- **Tableros en móvil**: los tableros de 6/8/10 parejas mantienen 4 cartas por fila en el
  teléfono, así que el tablero de 20 cartas pasa de 7 filas a 5.
- **Vista de créditos**: código fuente, autoría, origen del arte y notas de licencia, desde
  el menú.
- **Auditoría de accesibilidad y rendimiento**: semántica de agrupación del HUD, arte de
  listados con carga diferida y matriz de navegadores/dispositivos documentada.
- **Esquema `v10` sin cambios**: los guardados `v1`–`v9` siguen migrando automáticamente.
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
- Vista de créditos con código fuente, autoría y notas de arte/licencias.
- Dorsos, packs de fondos y tema pixel-art.
- Persistencia segura en `localStorage`; los guardados `v1`–`v9` migran al esquema `v10`.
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

El código fuente se publica bajo la [Licencia MIT](../LICENSE). Desarrollado por
[YonaZakkart](https://yona-zakkart.vercel.app/); código disponible en
[GitHub](https://github.com/YonaZakkart/whisker-match).

El arte de gatos de `public/cards/cats/` se recopiló de internet. Algunos orígenes son
inciertos (X, Pinterest, TikTok y sitios similares). El estilo píxel se produjo con un
convertidor automático, no a mano, y se considera Beta. El arte no está cubierto por la
Licencia MIT y los derechos pertenecen a sus creadores originales. Se incluye solo para
demostración. Si eres titular de los derechos y quieres que se retire una pieza, abre un
issue y se eliminará.

Los mismos términos se aplican al arte de los dorsos en `public/cards/backs/`: no está
cubierto por la Licencia MIT, los derechos pertenecen a sus creadores originales y se incluye
solo para demostración.