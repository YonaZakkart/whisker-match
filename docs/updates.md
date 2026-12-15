# Updates

Every Whisker Match release, newest first. The public README only shows the latest one.

## v1.0.0 — Stability release

- **Mobile boards**: 6/8/10-pair boards keep 4 cards per row on phones, so the 20-card board
  fits in 5 rows instead of 7.
- **Credits screen**: source code on GitHub, author link, artwork origin (internet, some
  sources unknown), the automated-converter pixel style (Beta), and license notes.
- **Accessibility & performance audit**: HUD grouping semantics, deferred listing artwork,
  and a documented browser/device matrix (see `details.md`).
- **Schema `v10` unchanged**: `v1`–`v9` saves still migrate automatically to `v10`.
- **No new dependencies**.

## v0.8.0 — Multiplayer

- **Multiplayer**: play against the bot or a friend on the same screen. A match keeps the
  turn; a mismatch passes it.
- **Bot**: random on Casual and memory-based on Challenge.
- **Friend challenge**: a 4-second move limit passes the turn.
- **Scores and results**: the HUD shows the turn and score, and the result reports a win,
  loss, or tie.
- **Schema `v10`**: saves migrate automatically from `v1`–`v9`.
- **No new dependencies**.

## v0.7.0 — Game modes

- **Game modes**: Classic, Marathon, and Perfectionist, each with Casual and Challenge.
  Marathon adds an overall time limit (Casual) or a 4-second per-move limit (Challenge).
  Perfectionist adds a mistake limit, plus a consecutive-mistake limit on Challenge.
- **Wins and losses**: games can now end in defeat. The Play screen and Statistics show wins,
  losses, and a win rate for the modes that can lose.
- **New achievements**: four mode achievements (Marathon, Perfectionist, and both Challenges).
- **Schema `v9`**: saves migrate automatically from `v1`–`v8`; the old per-board records become
  Classic/Casual wins.
- **No new dependencies**.

## v0.6.0 — Content, menu, and board sizes

- **New cats and card backs**: Mei Mei, Cool Cat, and Chinese Cat join the roster (11 cats).
  Card backs are now Classic, Black, and three Paw backs unlocked with achievements.
- **Board sizes**: choose 3, 6, 8, or 10 pairs (up to 20 cards) on a new Play screen.
- **Menu and Play split**: the start screen is a clean menu; a dedicated Play screen holds
  the board size, mode, difficulty, and the matching record.
- **Cards screen**: hide or show any cat from new boards (at least 10 stay visible).
- **Schema `v8`**: saves migrate automatically from `v1`–`v7`; the old difficulty records map
  to board sizes.
- **No new dependencies** and no gameplay changes beyond the new board size.

## v0.5.0 — Achievements

- **Achievements**: twelve local achievements with verifiable conditions and pawprint
  rewards. Unlock them by clearing boards, collecting cats, and exchanging pawprints.
- **Achievements screen**: a new screen from the menu shows every achievement with its
  reward, progress, and locked/unlocked state.
- **Unlock toast**: a discreet, accessible notification appears when an achievement unlocks,
  without blocking play.
- **Schema `v6`**: saves migrate automatically from `v1`–`v5`. Achievements already satisfied
  by a saved game unlock on load.
- **No new dependencies** and no gameplay changes.

## v0.4.0 — Statistics and progress

- **Statistics screen**: a new screen from the menu shows per-difficulty records — games
  completed, best moves and time, total moves, mismatches, and total time — plus the most
  recent completed games.
- **Richer records**: each difficulty now tracks total moves, mismatches, and total time
  alongside the existing bests.
- **Schema `v5`**: saves migrate automatically from `v1`–`v4`. Existing records, collection,
  language, and an unfinished game are preserved; the new totals start counting from this
  release.
- **No new dependencies** and no gameplay changes.

## v0.3.1 — Interface audit

- **Interface audit**: a full pass over readability, contrast, touch targets, and
  responsive layout. Pixel-art labels now render at a legible size, secondary text meets
  stronger contrast on dark backgrounds, and small-screen controls reach the 44 px
  touch-target minimum.
- **Mobile polish**: the viewport opts into `viewport-fit=cover` so controls respect iOS
  safe areas, and interactive elements keep a tactile press without the browser's default
  tap flash.
- **No gameplay or save changes**: the save schema stays `v4`; existing saves are
  unaffected.

## v0.3.0 — English and Spanish

- **English and Spanish interface**: every visible string now comes from a typed catalog.
  Use `Options > Language` to switch languages without reloading.
- **Language detection and persistence**: new players start in Spanish when the browser
  reports an `es-*` locale; an existing save always keeps its chosen language.
- **Schema `v4`**: saves now store `settings.language`. Version 1, 2, and 3 saves migrate
  automatically with English as the canonical language.
- **Accessibility**: language names carry their own `lang` attribute so screen readers
  pronounce “English” and “Español” correctly; `<html lang>` follows the active language.
- **No new dependencies** and no gameplay changes.

## v0.2.1 — Collection stabilization

- Accessibility fixes for the collection screen and the result overlay.
- Clearer texts and help around rewards, duplicates, and the 3:1 exchange.
- Hardened migrations and edge cases; the save schema stays `v3`.

## v0.2.0 — Collection and rewards

- **Collection**: every completed board grants one random cat.
- **Lost Pawprints**: duplicates convert to pawprints, and **3 pawprints** exchange for
  another random cat (a duplicate returns 1 pawprint).
- **Collection screen**: progress, pawprint balance, and the exchange.
- **Schema `v3`**: saves store the owned cards and pawprint balance.

## v0.1.0 — Local MVP

- Classic two-card memory rules with mismatch lock and feedback.
- Three board sizes, move counter, timer, and personal records.
- Safe `localStorage` persistence, continue after reload, and a responsive pixel-art UI.