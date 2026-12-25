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
