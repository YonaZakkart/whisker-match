# Project details

Extra details that are not needed on the README landing page.

## Scripts

| Command           | Description                         |
| ----------------- | ----------------------------------- |
| `npm run dev`     | Start the development server        |
| `npm run build`   | Type-check and build for production |
| `npm run preview` | Preview the production build        |
| `npm run test`    | Run tests                           |
| `npm run check`   | Run Biome checks                    |
| `npm run format`  | Format code with Biome              |

## Local data

Saved data lives under the `whisker-match:save` key in `localStorage`. It contains:

- the selected board size, mode, level, players, and rival, plus hidden cards;
- the selected card back and background pack;
- the selected interface language;
- per-mode records (games completed, wins, losses, best moves and time, total moves,
  mismatches, total time);
- the cat collection: owned cards and Lost Pawprint balance;
- the most recent completed games (bounded history);
- unlocked achievements and the exchange counter;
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
`dist/` during the build, so the folder does not need to be renamed. Any file placed in
`public/` is served from the site root; for example, `public/cards/cats/Kotaro.png` becomes
`/cards/cats/Kotaro.png`.

Netlify and Cloudflare Pages use the same build command and `dist` output. GitHub Pages can
also host the build, but the Vite `base` option must be set to the repository path and the
deployment workflow must publish `dist/`.