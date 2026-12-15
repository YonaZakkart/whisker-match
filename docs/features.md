# Features

Everything Whisker Match does today. The public README keeps only the highlights.

## Gameplay

- Classic two-card memory rules with a mismatch lock, shake feedback, and matched-pair glow.
- One move is exactly two card flips; a mismatch stays visible briefly before hiding.
- Four board sizes: 3, 6, 8, or 10 pairs (6 to 20 cards), each with its own layout.
- Move counter, elapsed timer, completion results, and personal records per board size.
- Continue an unfinished game after reloading the page.

## Collection and rewards

- Every completed board grants one random cat from the catalog.
- New cats are added to the collection.
- Duplicates convert to **Lost Pawprints**.
- **3 Lost Pawprints** exchange for another random cat; a duplicate exchange returns 1
  pawprint.
- Dedicated **Collection** screen: progress, pawprint balance, the 3:1 exchange, and full
  keyboard and screen-reader support.

## Game modes and difficulty

- **Classic**: no loss condition.
- **Marathon**: Casual adds an overall time limit; Challenge limits each move to 4 seconds.
- **Perfectionist**: Casual adds a mistake limit; Challenge reduces it and adds a
  consecutive-mistake limit.
- **Casual** and **Challenge** levels for every mode.
- Wins, losses, and a win rate for the modes that can lose.

## Multiplayer

- **Bot**: random on Casual and memory-based on Challenge.
- **Friend**: two players on the same screen; a match keeps the turn, a mismatch passes it.
- **Friend challenge**: a 4-second move limit passes the turn.
- **Online**: planned; it needs a backend and is not implemented yet.

## Statistics and achievements

- Dedicated **Statistics** screen with per-mode totals, bests, win rate, and the most recent
  completed games.
- Seventeen local achievements with pawprint rewards and a discreet unlock notification.
- Achievements unlock retroactively for progress already in a save.

## Personalization

- Card backs: Classic and Black, plus three Paw backs unlocked by earning achievements.
- Background packs with morning, afternoon, evening, and midnight variants.
- Time-of-day backgrounds follow the local clock; manual choices are a temporary preview.
- **Cards** screen to hide or show cats from new boards (at least 10 stay visible).
- English and Spanish interface with browser detection and a saved preference.
- On phones, 6/8/10-pair boards keep 4 cards per row (the 20-card board fits in 5 rows).

## Credits and licenses

- **Credits screen** from the menu: source code on GitHub and a link to the author's site.
- Cat artwork was collected from the internet; some original sources are unknown
  (X, Pinterest, TikTok, and similar places).
- The pixel style was made with an automated converter, not by hand, and is Beta.
- Source code is MIT-licensed; the artwork is not covered by the MIT License and belongs to
  its original creators. Rights holders can request removal via a GitHub issue.

## Persistence and accessibility

- Safe `localStorage` persistence with schema versioning and validation; `v1`–`v9` saves
  migrate to schema `v10`.
- No account, backend, or network required.
- Responsive layout for desktop, tablet, and mobile.
- Visible focus, keyboard operation, 44 px touch targets, `aria-live` status, and
  `prefers-reduced-motion` support.
- Cards stay focusable and announce their board position and state for assistive technology.
- Pure, testable game logic with automated rule and persistence tests.