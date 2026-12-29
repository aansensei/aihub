# AI HUB: The Observatory

Track AI papers, new models, emerging tech and the problems Big Tech is solving, so you don't fall out of the meta and get laid off from the tech industry.

The UI defaults to Vietnamese, with an English toggle. Original titles and English technical terms stay as published.

## What is inside

- **Today:** an editorial front page with one lead story, two secondary stories, and thinner news rows.
- **Problem Radar:** company problems with quotes that must appear in the source.
- **Models:** a draggable timeline and side-by-side compare for 2 to 4 models.
- **Papers:** arXiv by topic, with three-layer summaries when an LLM key is set.
- **New tech and trends:** repos, tools, and weekly topic counts from collected data only.
- **Search:** full text, filters, and Ctrl+K.
- **Sources:** last run, item counts, and errors.

## Install and run

```bash
npm install
git pull
npm run dev
```

`better-sqlite3` ships a prebuild. The repo `.npmrc` sets `ignore-scripts=true` so install does not compile native addons on machines without a C++ toolchain.

The local app reads `data/catalog.json` and builds a SQLite index. It does not scrape.

## Collect data

Live collection runs only in GitHub Actions, twice daily at 06:00 and 18:00 UTC (13:00 and 01:00 Vietnam time).

1. Open Actions and run **ingest**, or wait for the twice-daily schedule.
2. The workflow writes JSON into `data/` and commits it.
3. After a successful ingest, the Pages workflow rebuilds https://aansensei.dev/aihub/.
4. `git pull`, then restart `npm run dev`.

Do not run `npm run ingest` on a personal machine if you want to follow the project rule. The script exists so the workflow can call it.

## LLM key

Summaries use an OpenAI-compatible endpoint.

1. Copy `.env.example` to `.env` only if you are testing the workflow locally in CI. Do not commit keys.
2. In the GitHub repo, add Actions secrets: `LLM_BASE_URL`, `LLM_API_KEY`, `LLM_MODEL`.
3. Optional: `LLM_DAILY_TOKEN_CAP`.

Without a key, the site still runs and shows source excerpts labeled as having no AI summary.

## Add a source

1. Confirm the feed or API with a real request.
2. Add it to `src/ingest/sources.ts` or a fetch function under `src/ingest/`.
3. Register it in `src/ingest/run.ts` so one failure cannot stop the run.
4. Keep a tiny fixture in `tests/fixtures/` for the adapter.

Prefer RSS or a public API. Store metadata, short excerpts, quotes, and links only.

## Logo

The header mark and browser icons come from the provided favicon pack. Files live in `public/` (`favicon.ico`, `favicon.svg`, PNG sizes, Apple touch icon, PWA icons, and the web manifest).

## Scripts

- `npm run dev` local site
- `npm run build` production build
- `npm test` unit tests
- `npm run lint` lint
- `npm run typecheck` TypeScript
- `npm run ingest` workflow collection entry

## GitHub Pages

The Pages workflow builds only from main and deploys the static export to https://aansensei.dev/aihub/. In Settings > Pages, select GitHub Actions as the source. Ingest commits use `GITHUB_TOKEN`, which does not start a push workflow, so Pages also runs after a successful ingest.

For a local Pages-compatible build:

```powershell
$env:AIHUB_PAGES = "1"
npm run build
node scripts/prepare-pages.mjs
Remove-Item Env:AIHUB_PAGES
```

The export is in `out/`. Search, item details and saved items read the existing catalog snapshot on demand in the browser. No server-side API or live collection is required on Pages.

Item links use `/item/?id=...`; the former `/item/<id>` routes are not exported. The legacy `/api/search` route now provides a compact catalog snapshot rather than a request-time query API.
