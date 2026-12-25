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

## In progress

- Re-run ingest on GitHub so radar, tech filters, and models.dev URLs land in `data/`.

## Remaining

- LLM key is not set. Summaries stay as source excerpts labeled with no AI summary.
- Radar cards in the current catalog were extracted before the tighter problem-sentence filter.
- Design critique is below 9/10 on radar noise and the dense model timeline until the new catalog lands.

## Evidence

- Sources: 45 ok, 4 failed or skipped (Uber 406, LinkedIn HTML, DeepSeek site, Moonshot site).
- Catalog: 597 papers in 14 days, 2645 models in 90 days, 827 radar cards, 3776 items. LLM unused.
- Favicon zip hashes match `public/` copies.
- `docs/sample-checks.json`, `docs/lighthouse.json`, `docs/screenshots/`.
