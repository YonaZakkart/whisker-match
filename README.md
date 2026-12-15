<p align="center">
  <img src="assets/whisker-match-banner.svg" alt="Whisker Match: a pixel cat memory game" width="100%" />
</p>

<p align="center">
  A browser-based memory game built around collectible cat artwork, with a retro pixel-art
  style and a warm wooden table.
</p>

<p align="center">
  <a href="https://whisker-match.vercel.app/">
    <img src="assets/demo-button.svg" alt="Play the Whisker Match demo" width="300" />
  </a>
</p>

<p align="center">
  <a href="docs/README_ES.md">Spanish ver.</a>
</p>

**Status:** Playable local game with collection & rewards, English/Spanish interface, a
v0.3.1 interface audit, v0.4.0 statistics, v0.5.0 achievements, v0.6.0 board sizes and cards,
v0.7.0 game modes, v0.8.0 multiplayer, and the v1.0.0 stability release. Features, artwork,
and save formats may change between updates.

## What's new in v1.0.0

- **Mobile boards**: 6/8/10-pair boards keep 4 cards per row on phones, so the 20-card board
  fits in 5 rows instead of 7.
- **Credits screen**: source code, author, artwork origin, and license notes, from the menu.
- **Accessibility & performance audit**: HUD grouping semantics, deferred listing artwork,
  and a documented browser/device matrix.
- **Schema `v10` unchanged**: saves from `v1`–`v9` still migrate automatically.
- **No new dependencies**.

[See all updates](docs/updates.md)

## Features

- Classic two-card memory rules with mismatch lock, shake feedback, and matched-pair glow.
- Four board sizes: 3, 6, 8, or 10 pairs (6 to 20 cards).
- Eleven collectible cat cards, with a random subset drawn for every new game.
- Collection & rewards: every completed board grants a random cat; duplicates become **Lost
  Pawprints**, and 3 pawprints exchange for another cat.
- Game modes: Classic, Marathon, and Perfectionist, each with Casual and Challenge.
- Multiplayer: play against the bot or a friend on the same screen.
- Statistics, win rate, and seventeen achievements with pawprint rewards.
- English and Spanish interface, saved locally.
- Credits screen with source code, author, and artwork/license notes.
- Card backs, background packs, and a pixel-art theme.
- Safe `localStorage` persistence; `v1`–`v9` saves migrate to schema `v10`.
- Responsive and accessible, with full keyboard and screen-reader support.

[See all features](docs/features.md)

## Stack

- Vite 6
- TypeScript (strict)
- SolidJS
- Biome (lint + format)
- Vitest + jsdom

## Development

```bash
npm install
npm run dev
```

Open the URL printed by Vite, usually `http://localhost:5173`.

## Project structure

```
assets/           # README banner and demo button artwork
public/
  cards/
    cats/         # Playable cat artwork
    backs/        # Selectable card backs
  backgrounds/
    <pack-id>/    # One image per time period
  og/             # Social preview image
src/
  content/        # Card, card-back, and background catalogs
  game/           # Pure game logic, board sizes, and rules
  collection/     # Pure collection rules: rewards, duplicates, and exchange
  achievements/   # Pure achievement catalog, conditions, and rewards
  i18n/           # English/Spanish catalogs and translation helpers
  persistence/    # localStorage adapter, schema validation, records
  store/          # Solid signals/store, timers, personalization, session actions
  components/
    screens/      # Menu, options, collection, statistics, and game screens
    game/         # Board and card UI
  utils/          # Formatting and random-index helpers
  styles/         # Global pixel-art theme and responsive layout
```

## Adding content

### Cats

1. Add a PNG to `public/cards/cats/`.
2. Add an entry to `src/content/cards.ts` with a stable `pairId`, a display name, and the
   image path.
3. Keep the display name aligned with the artwork filename. Pair ids are stored in saved
   games, so avoid changing them once used.

### Card backs

1. Add a PNG to `public/cards/backs/`.
2. Add an entry and its id to `src/content/cardBacks.ts`.
3. Add the id to the `CardBackId` union.

### Background packs

1. Create `public/backgrounds/<pack-id>/` with `morning.png`, `afternoon.png`,
   `evening.png`, and `midnight.png`.
2. Add a pack entry to `src/content/backgrounds.ts` with the same image paths.

The Options screen reads these catalogs automatically; empty selectors and future packs
need no UI changes.

[See more details](docs/details.md) — scripts, local data, and deployment.

## License

The source code is released under the [MIT License](LICENSE). Developed by
[YonaZakkart](https://yona-zakkart.vercel.app/); source available on
[GitHub](https://github.com/YonaZakkart/whisker-match).

The cat artwork in `public/cards/cats/` was collected from the internet. Some original
sources are unknown (X, Pinterest, TikTok, and similar places). The pixel style was produced
with an automated converter, not drawn by hand, and is considered Beta. The artwork is not
covered by the MIT License, and the rights belong to their original creators. It is included
here for demonstration purposes only. If you are a rights holder and want a piece removed,
open an issue and it will be taken down.

The same terms apply to the card back artwork in `public/cards/backs/`: it is not covered by
the MIT License, the rights belong to its original creators, and it is included for
demonstration purposes only.