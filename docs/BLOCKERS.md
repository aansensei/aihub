# Current blockers

## Frontend and Pages handoff (2026-12-25)

- Design DONE: individual independent critic scores of at least 9/10 after three critique and revision rounds remain unverified. Radar evidence readability and the Models timeline density remain the principal issues. The new serif fallback does not exactly match the specified typography. Current screenshots are in `docs/screenshots/`.
- Lighthouse: the existing report predates this handoff. Repeat the headless accessibility and performance audit on the deployed frontend.
- LLM output: the three Actions secrets are not configured. Radar and other articles display source text and explicitly distinguish unreported fields. Secret setup and source-data correctness are outside this frontend assignment.
