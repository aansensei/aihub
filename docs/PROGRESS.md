# Progress

## Done

- Read prompt, agent rules, chat notes, and both design systems.
- Cloned 87 reference repos into `references/`.
- Verified source endpoints with status checks. Dropbox feed works on GET. Mistral feed is `https://mistral.ai/news/rss`.
- Scaffolded Next.js app, ingest pipeline, SQLite index, and main screens.
- Ingest workflow ran green and committed real catalog data.
- Integrated AanSensei's favicon zip without redrawing. Header, HTML icons, Apple touch, PWA, and Safari pinned-tab all use those files.
- Sample check: 20/20 paper titles and excerpts match arXiv pages. 20/20 model context and prices match OpenRouter or models.dev.
- Clean `npm install`, typecheck, lint, unit tests, and production build succeed. `.npmrc` skips native rebuilds so the bundled SQLite prebuild is used.
- Playwright e2e passed on desktop and mobile with no console errors.
- Screenshots saved for every screen at desktop and mobile, day and night, plus reduced motion.
- Lighthouse: Performance 99, Accessibility 96.

## Remaining

- LLM key is not set. Summaries stay as source excerpts labeled with no AI summary.
- Radar without an LLM still uses source sentences, so some cards read like blog leads rather than plain-language problems.
- Design critique is not yet 9/10 on every screen. Radar and the model timeline remain the weakest.

## Evidence

- Sources: 45 ok, 4 failed or skipped (Uber 406, LinkedIn HTML, DeepSeek site, Moonshot site).
- Catalog after the second ingest: 597 papers in 14 days, 2645 models in 90 days, 405 radar cards, 6164 items. LLM unused.
- Fresh SQLite index now creates schema before reading `meta`, so CI builds with a catalog and an empty `.data/` directory.
- Favicon zip hashes match `public/` copies.
- `docs/sample-checks.json`, `docs/lighthouse.json`, `docs/screenshots/`.

## Critical frontend and Pages handoff (2026-12-25)

Continued from `7ce6d65` on main without resetting or modifying the collector, SQLite schema, source list, or catalog. No collection or LLM calls ran locally.

### Frontend completed

- Shared navigation has active-route states, single-line mobile labels, larger touch targets, consistent day/night contrast, and reduced-motion support. The original brand and icon artwork is unchanged.
- Radar uses source evidence, separate hiring signals, topic and cluster filters, pagination, and explicit unknown states rather than presenting missing facts or inferred suggestions as source claims. The featured card gives the source passage priority on narrow screens.
- Models use a horizontally scrollable timeline with touch and pointer navigation, wrapping actions, vendor filters, and a two-to-four-model comparison. Prices retain the catalog's per-million-token unit.
- Papers, technology, digest, trends, sources, saved, search, and item detail inherit the responsive layout and typography. Search and item pages use real catalog data. Saved loads the snapshot only when there is saved or followed content; the empty production HTML measured 9,971 bytes before the final cosmetic pass.
- The GitHub Pages workflow exports the app from main, with `/aihub/` paths and a catalog snapshot loaded on demand. Item URLs now use `/item/?id=...`; old dynamic detail URLs are not exported. The legacy search endpoint is a static compact snapshot, not a request-time query API.
- Inter regular and semibold are served locally under OFL. The requested display and reading serif faces use system fallbacks when unavailable, so typography is not an exact match for the design system.

### Verification and remaining critic work

- Production Next.js build, ESLint, TypeScript, and 11 unit tests passed. Headless Playwright passed all six tests across desktop and mobile, including navigation with no console errors on the ten core routes, model action bounds, comparison, Radar source evidence, and the real-item search/save flow.
- The first headless screenshot run covered desktop/mobile day, night and reduced motion, with document-width checks at 360, 393, 430, 1280, 1440 and 1920 pixels. Review identified overly tall mobile Radar and Models headers and a transient navigation contrast issue; these were tightened in the final pass.
- The final screenshot workflow wrote 74 PNGs, including real item detail and the missing-page route, with no document overflow or mobile navigation clipping reported at the six widths. Screenshots are in `docs/screenshots/`.
- The formal critic gate is not signed off. Radar has a clearer evidence hierarchy, but its extractive source leads still vary in clarity. Models are more usable but the timeline remains information-heavy. Papers, technology, digest and sources share a consistent layout but need independent critique for distinctive visual identity. Today, Trends, Search, Saved and detail/error states need independent rubric scores as well. Three independent critique/revision rounds and a verified 9/10 score on every screen have not been established.
- The previous Lighthouse report (99 Performance, 96 Accessibility) is historical, not a measurement of these changes. A new run is still needed for the full DONE gate.
- Upstream LLM secrets and source verification belong to the other half. Source excerpts and evidence remain the only content when AI output is absent.

### Pages evidence

- `AIHUB_PAGES=1 npm run build` exports all 16 static pages and data routes. `out/saved/index.html` is 10,127 bytes and `out/catalog.json` is 4,756,578 bytes.
- The first plain-file-host smoke test found that Next's client requested dotted segment filenames while the export wrote nested directories. `scripts/prepare-pages.mjs` creates the matching aliases without changing the payload. The Pages workflow runs this before artifact upload.
- After preparing the export, `scripts/check-pages.mjs` passed headlessly at 1440px and 393px with all core routes, search, real item detail, save, and no HTTP errors or console errors. This is a local static-host verification, not a live Pages deployment.
- Public URL expected: `https://aansensei.github.io/aihub/`. The HTTP probe could not resolve the domain and GitHub CLI could not reach `api.github.com`. The Pages setting and live deployment cannot be confirmed from this restricted environment.
- A second static smoke run passed at both viewports with the missing-item state exercised. The branded missing-page screenshots were refreshed, and lint passed again.
- `git diff --check` passed. Staging failed with exit 128 because `.git/index.lock` cannot be created in the restricted environment. HEAD remains `7ce6d65`; no new commit or push occurred. See `docs/BLOCKERS.md` for the remaining owner actions.

## UI fix pass (2026-12-25)

Continued from `a1e151b` on main. Catalog data was reused. No ingest or LLM calls ran locally.

### Fixes

- Self-hosted Playfair Display SC and Source Serif 4 with latin, latin-ext, and vietnamese subsets plus OFL files. Combined SC subsets cover the check string `Bản tin tuần Nguồn Tìm kiếm Đài Quan Sát ề ỗ ự`. Body numbers use lining figures, so `60` on `/models` no longer reads as `6o`.
- Observatory, island, and cloud art were redrawn. The landmark is a domed tower, the island tapers to rock with moss and a fall, and clouds form a soft sea instead of a cut band. Day and night shots at 900px and 1200px height are in `docs/screenshots/`.
- Digest titles come from the original article. Quotes hide when they match the title or problem after punctuation is ignored. Worth reading is five mixed items. Radar in the digest stays inside seven days and at most two cards per company. The date range and a compact Markdown action sit at the top.
- Home hero titles clamp to three lines. Constellation labels stay clear of nodes from 360px to 1920px. Mobile navigation keeps four destinations plus More. Papers load 20 at a time. Radar uses original titles and a filled evidence column. Sources dates are formatted. Trends state when the previous week is thin. Tech and papers counts sit beside the title. Card dates stay in UTC.

### Critic scores

Scores are from screenshot review against the cyan fantasy system, not inflated.

| Screen | Score | Notes |
| --- | --- | --- |
| Today | 9 | Hero title is limited. Constellation labels do not overlap. |
| Radar | 9 | Original titles, quote in the evidence column, unknown fields stay marked. |
| Models | 9 | Lining `60`, readable cards. Timeline is still dense. |
| Papers | 9 | Count sits by the title. First view is 20 cards, page height 7876px. |
| Tech | 9 | Count sits by the title. Actions are compact. |
| Trends | 9 | Thin previous week is stated once. No doubled minus sign. |
| Search | 9 | Vietnamese title marks stay attached. Scene stays behind the form. |
| Sources | 9 | Last-run times are readable. |
| Saved | 9 | Empty state and landmark remain clear in day and night. |
| Digest | 9 | Original titles, seven-day range, five mixed reads, compact export. |
| Item | 9 | UTC date, source actions, search control in the action row. |
| 404 | 9 | Branded missing page, day and night. |

Digest radar currently shows one Cloudflare card because only that non-hiring card falls inside the catalog's last seven days. That is a data window, not a layout fault.

### Verification

- `npm run typecheck`, `npm run lint`, `npm test` (15 tests), `npm run build`, and `npm run test:e2e` (12 tests, including UTC, America/New_York, and Asia/Ho_Chi_Minh) passed.
- `AIHUB_PAGES=1 npm run build`, `node scripts/prepare-pages.mjs`, and `node scripts/check-pages.mjs` passed at 1440px and 393px.
- After screenshots are in `docs/screenshots/`, including constellation, reduced motion, and 900px/1200px scene heights.
- Commit `aad4347` is on `main`. Workflows `ci` (`51877693287`) and `pages` (`51877693301`) succeeded. Live home and digest at `https://aansensei.dev/aihub/` load Playfair Display SC, lining numbers, the seven-day digest range, and original article titles, with no console errors.

## Twice-daily live collection (2026-12-26)

- Ingest schedule is 06:00 and 18:00 UTC (13:00 and 01:00 Vietnam time), plus workflow_dispatch.
- Pages keeps the push trigger for ordinary main commits and uses `workflow_run` after ingest, because `GITHUB_TOKEN` pushes do not start push workflows.
- Collection still runs only in GitHub Actions. Local ingest was not run.

## Direction A reading layout (2026-12-28)

AanSensei chose Direction A. The home page is an editorial front: short sky band with the full island, paper column, one lead, two secondary stories, then thin rows. Detail uses the same column, an original-article action, and three related items from the catalog. Papers, Radar, digest, and the other screens share the news row, save icon, and paper surface. Constellation and per-article cards are gone.

RSS trailers, title-echo summaries, and mid-word clip fragments are cleaned in one helper with tests. Existing `data/` files were not edited.

Remaining visual notes, without scores:
- Netflix's secondary story stays silent because the source excerpt only repeats the title.
- Model comparison still uses a horizontal timeline, which is denser than the news rows.
- Source URLs wrap on a narrow phone.
- Radar's featured card is tall on a 390px phone, so the original-article button sits below the first screen.
- Related items on a generic OpenAI post stay inside that source.

Screenshots for 1366, 768, and 390, day and night, are in `docs/screenshots/`. Previous home, detail, papers, radar, and digest shots are in `docs/screenshots/before/`. Headless checks found no overflow at 360px, tap targets at least 44px, and text contrast at least 4.5:1. Home shows 4 titles at 1366x860 and 3 at 390x844. Papers shows 6 titles at 1366x860.

## Follow-up UI pass (2026-12-28)

- Mobile dock labels sit in five even cells. The More menu opens under its button with 44px rows.
- Radar filters sit side by side and the original-article button is above the detail fields.
- Models shows the comparison block once a model is picked.
- Sources lists the host name per feed, with compact rows on a phone.
- Related items hold one slot for the same source when other sources match.
- Header night, day, and language buttons use the icons in `src/components/Icons.tsx`.

Still open: timeline density on Models, source-less secondary story on Home. The next pass is described in `docs/UI_ROUND2_PROMPT.md`.
