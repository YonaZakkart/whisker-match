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

**Status:** Playable local MVP with collection & rewards, English/Spanish interface, a
v0.3.1 interface audit, v0.4.0 statistics, v0.5.0 achievements, v0.6.0 board sizes and cards,
v0.7.0 game modes, and v0.8.0 multiplayer. Features, artwork, and save formats may change
between updates.

## What's new in v0.8.0

- **Multiplayer**: play against the bot or a friend on the same screen. A match keeps the
  turn; a mismatch passes it.
- **Bot**: random on Casual and memory-based on Challenge.
- **Friend challenge**: a 4-second move limit passes the turn.
- **Scores and results**: the HUD shows the turn and score, and the result reports a win,
  loss, or tie.
- **Schema `v10`**: saves migrate automatically from `v1`–`v9`.
- **No new dependencies**.

## What's new in v0.7.0

- **Game modes**: Classic, Marathon, and Perfectionist, each with Casual and Challenge.
  Marathon adds an overall time limit (Casual) or a 4-second per-move limit (Challenge).
  Perfectionist adds a mistake limit, plus a consecutive-mistake limit on Challenge.
- **Wins and losses**: games can now end in defeat. The Play screen and Statistics show wins,
  losses, and a win rate for the modes that can lose.
- **New achievements**: four mode achievements (Marathon, Perfectionist, and both Challenges).
- **Schema `v9`**: saves migrate automatically from `v1`–`v8`; the old per-board records become
  Classic/Casual wins.
- **No new dependencies**.

## What's new in v0.6.0

- **New cats and card backs**: Mei Mei, Cool Cat, and Chinese Cat join the roster (11 cats).
  Card backs are now Classic, Black, and three Paw backs unlocked with achievements.
- **Board sizes**: choose 3, 6, 8, or 10 pairs (up to 20 cards) on a new Play screen.
- **Menu and Play split**: the start screen is a clean menu; a dedicated Play screen holds
  the board size, mode, difficulty, and the matching record.
- **Cards screen**: hide or show any cat from new boards (at least 10 stay visible).
- **Schema `v8`**: saves migrate automatically from `v1`–`v7`; the old difficulty records map
  to board sizes.
- **No new dependencies** and no gameplay changes beyond the new board size.

## What's new in v0.5.0

- **Achievements**: twelve local achievements with verifiable conditions and pawprint
  rewards. Unlock them by clearing boards, collecting cats, and exchanging pawprints.
- **Achievements screen**: a new screen from the menu shows every achievement with its
  reward, progress, and locked/unlocked state.
- **Unlock toast**: a discreet, accessible notification appears when an achievement unlocks,
  without blocking play.
- **Schema `v6`**: saves migrate automatically from `v1`–`v5`. Achievements already satisfied
  by a saved game unlock on load.
- **No new dependencies** and no gameplay changes.

## What's new in v0.4.0

- **Statistics screen**: a new screen from the menu shows per-difficulty records — games
  completed, best moves and time, total moves, mismatches, and total time — plus the most
  recent completed games.
- **Richer records**: each difficulty now tracks total moves, mismatches, and total time
  alongside the existing bests.
- **Schema `v5`**: saves migrate automatically from `v1`–`v4`. Existing records, collection,
  language, and an unfinished game are preserved; the new totals start counting from this
  release.
- **No new dependencies** and no gameplay changes.

## What's new in v0.3.1

- **Interface audit**: a full pass over readability, contrast, touch targets, and
  responsive layout. Pixel-art labels now render at a legible size, secondary text meets
  stronger contrast on dark backgrounds, and small-screen controls reach the 44 px
  touch-target minimum.
- **Mobile polish**: the viewport opts into `viewport-fit=cover` so controls respect iOS
  safe areas, and interactive elements keep a tactile press without the browser's default
  tap flash.
- **No gameplay or save changes**: the save schema stays `v4`; existing saves are
  unaffected.

## What's new in v0.3.0

- **English and Spanish interface**: every visible string now comes from a typed catalog.
  Use `Options > Language` to switch languages without reloading.
- **Language detection and persistence**: new players start in Spanish when the browser
  reports an `es-*` locale; an existing save always keeps its chosen language.
- **Schema `v4`**: saves now store `settings.language`. Version 1, 2, and 3 saves migrate
  automatically with English as the canonical language.
- **Accessibility**: language names carry their own `lang` attribute so screen readers
  pronounce “English” and “Español” correctly; `<html lang>` follows the active language.
- **No new dependencies** and no gameplay changes.

## Demo

Play the live demo at **[whisker-match.vercel.app](https://whisker-match.vercel.app/)**.

The game runs entirely in the browser and keeps progress in `localStorage`; no account or
backend is required.

## Features

- Classic two-card memory rules with mismatch lock, shake feedback, and matched-pair glow.
- Four board sizes: 3, 6, 8, or 10 pairs (6 to 20 cards).
- Eleven collectible cat cards, with a random subset drawn for every new game.
- Card names shown under each piece of artwork.
- **Collection & rewards (v0.2.0):** every completed board grants one random cat.
  - New cats are added to the collection.
  - Duplicates convert to **Lost Pawprints**.
  - **Exchange 3 Lost Pawprints** for another random cat (duplicate returns 1 pawprint).
- Dedicated **Collection** screen: progress, pawprint balance, 3:1 exchange, full keyboard
  and screen-reader support.
- **Play setup (v0.6.0–v0.7.0):** choose the board size, mode, and difficulty, see the rules
  and the matching record.
- **Cards screen (v0.6.0):** hide or show cats from new boards.
- Card backs: Classic and Black, plus three Paw backs unlocked by earning achievements.
- **Game modes (v0.7.0):** Classic, Marathon, and Perfectionist, each with Casual and Challenge.
- **Wins, losses, and win rate (v0.7.0):** defeat conditions for Marathon and Perfectionist.
- Background packs with morning, afternoon, evening, and midnight variants.
- **English and Spanish interface (v0.3.0):** language selector in Options, browser
  detection for new players, and the chosen language saved locally.
- `Options > Personalization` for language, card backs, background packs, and time-of-day
  previews.
- Time-of-day backgrounds follow the local clock automatically; manual time choices are a
  temporary preview and reset when the game is reopened.
- Move counter, elapsed timer, completion results, and personal records per board size.
- **Statistics (v0.4.0–v0.7.0):** a dedicated screen with per-mode totals, bests, win rate, and
  the most recent completed games.
- **Achievements (v0.5.0–v0.7.0):** seventeen local achievements with pawprint rewards, a
  dedicated screen, and a discreet unlock notification.
- Safe `localStorage` persistence with schema versioning, validation, and v1–v9 migration.
- Continue an unfinished game after reloading the page.
- Responsive layout for desktop, tablet, and mobile.
- Cards stay focusable and announce their board position and state for assistive technology.
- Pure, testable game logic with automated rule and persistence tests.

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

## Scripts

| Command           | Description                         |
| ----------------- | ----------------------------------- |
| `npm run dev`     | Start the development server        |
| `npm run build`   | Type-check and build for production |
| `npm run preview` | Preview the production build        |
| `npm run test`    | Run tests                           |
| `npm run check`   | Run Biome checks                    |
| `npm run format`  | Format code with Biome              |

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

## Local data

Saved data lives under the `whisker-match:save` key in `localStorage`. It contains:

- the selected board size, mode, and level, plus hidden cards;
- the selected card back and background pack;
- **the selected interface language;**
- per-board records (games completed, best moves and time, total moves, mismatches, total time);
- **the cat collection: owned cards and Lost Pawprint balance;**
- the most recent completed games (bounded history);
- **unlocked achievements and the exchange counter;**
- an optional unfinished game with its timer.

Version 1–9 saves are migrated in place to schema `v10`. Malformed or incompatible data is
discarded and replaced with safe defaults. The temporary time-of-day preview is
intentionally not saved.

## Deployment

Vercel is the recommended first host for this Vite app:

1. Import the GitHub repository into Vercel.
2. Keep the detected framework preset as **Vite**.
3. Build command: `npm run build`.
4. Output directory: `dist`.

`public/` is Vite's standard static-assets directory. Vercel copies its contents into
`dist/` during the build, so **the folder does not need to be renamed**. Any file placed in
`public/` is served from the site root; for example,
`public/cards/cats/Kotaro.png` becomes `/cards/cats/Kotaro.png`.

Netlify and Cloudflare Pages use the same build command and `dist` output. GitHub Pages can
also host the build, but the Vite `base` option must be set to the repository path and the
deployment workflow must publish `dist/`.

## License

The source code is released under the [MIT License](LICENSE).

The cat artwork in `public/cards/cats/` is pixel-art adaptations of internet memes. It is
not covered by the MIT License, and the rights belong to their original creators. It is
included here for demonstration purposes only. If you are a rights holder and want a piece
removed, open an issue and it will be taken down.

The same terms apply to the card back artwork in `public/cards/backs/`: it is not covered by
the MIT License, the rights belong to its original creators, and it is included for
demonstration purposes only.
