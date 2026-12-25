# Progress

## Done

- Read prompt, agent rules, chat notes, and both design systems.
- Cloned 87 reference repos into `references/`.
- Verified source endpoints with status checks. Dropbox feed works on GET. Mistral feed is `https://mistral.ai/news/rss`.
- Scaffolded Next.js app, ingest pipeline, SQLite index, and main screens.
- Logo redesign skipped. AanSensei will send a zip. Header uses the wordmark and a `public/brand/` slot.

## In progress

- Typecheck, lint, unit tests, production build.
- Push ingest workflow and collect real data on GitHub Actions.
- Playwright, screenshots, Lighthouse, design critique.

## Remaining

- Real `data/catalog.json` from the workflow.
- DONE checklist evidence.
- Logo files from AanSensei.

## Evidence

- Endpoint checks on 2026-12-25: arXiv RSS/API, Hugging Face, OpenRouter, models.dev, HN, major lab blogs returned 200.
- Failed or skipped: Uber 406, LinkedIn HTML, Cohere/Meta AI official RSS missing (community feeds used).
