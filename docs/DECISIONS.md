# Decisions

- Next.js App Router, TypeScript strict, SQLite FTS5, and Zod stay as the default stack.
- Live collection runs only in GitHub Actions. Local `npm run ingest` exists for the workflow, not for AanSensei's machine.
- Ingest runs twice daily at 06:00 and 18:00 UTC, which is 13:00 and 01:00 Vietnam time, and can still be started with workflow_dispatch.
- Pages rebuilds after a successful ingest through `workflow_run`, because the ingest commit is pushed with `GITHUB_TOKEN` and does not trigger the Pages push workflow.
- The web reads `data/catalog.json` and rebuilds `.data/hub.db` when the catalog mtime changes.
- Radar cards without an LLM key are extracted from source titles and excerpts. Missing fields are marked `unknown`. Quotes must appear in the source text.
- Cohere, Meta AI, and xAI use public community feeds from Olshansk/rss-feeds because the official sites have no usable RSS.
- Uber, LinkedIn, and sites that block automated clients are listed as failed or skipped. No bypass.
- Header and favicon assets are the files from AanSensei's zip, served from `public/` without redrawing.
- `.npmrc` sets `ignore-scripts=true` because npm still invokes node-gyp for `better-sqlite3` even though the package ships a prebuild and this machine has no Visual Studio toolchain.
- Radar extraction without an LLM keeps a blog only when a source sentence contains a problem hint.
- Pixel art from the cyan fantasy kit is replaced with oil-stroke PNGs, keeping the cyan palette, day/night split, and motion rules.

- GitHub Pages builds a static export from main at the /aihub base path. Catalog-backed screens still use the existing SQLite index during build. Search and saved items lazily load the same real catalog snapshot in the browser. A query-based item route avoids thousands of duplicate static pages.
- Webpack is used for the production build because restricted Windows environments cannot create Turbopack's native dependency junctions. Inter is self-hosted with its license to avoid build-time font network requests. System serif fallbacks preserve Vietnamese text when the requested serif fonts are unavailable.
- Direction A is the reading layout: a short sky band, one paper column, a lead story, two secondary stories, and hairline news rows. Playfair Display SC is reserved for the site name and page names. RSS trailers and title-echo summaries are cleaned in `src/lib/copytext.ts` at display time and again on the next ingest. Catalog files in `data/` are not hand-edited.
