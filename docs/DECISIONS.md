# Decisions

- Next.js App Router, TypeScript strict, SQLite FTS5, and Zod stay as the default stack.
- Live collection runs only in GitHub Actions. Local `npm run ingest` exists for the workflow, not for AanSensei's machine.
- The web reads `data/catalog.json` and rebuilds `.data/hub.db` when the catalog mtime changes.
- Radar cards without an LLM key are extracted from source titles and excerpts. Missing fields are marked `unknown`. Quotes must appear in the source text.
- Cohere, Meta AI, and xAI use public community feeds from Olshansk/rss-feeds because the official sites have no usable RSS.
- Uber, LinkedIn, and sites that block automated clients are listed as failed or skipped. No bypass.
- The header currently shows the AI HUB wordmark. The logo file slot is `public/brand/` and waits for AanSensei's zip.
- Pixel art from the cyan fantasy kit is replaced with oil-stroke PNGs, keeping the cyan palette, day/night split, and motion rules.
