# Current blockers

## UI fix pass (2026-12-25)

- LLM output: Actions secrets are not configured. Radar and articles keep source excerpts and mark missing fields as unknown. This UI pass does not invent summaries.
- Lighthouse: the last recorded scores predate this UI pass. A new live audit is outside the FIX_UI_PROMPT done list.
- Live Pages: `ci` and `pages` succeeded for `aad4347`. Home and digest on `https://aansensei.dev/aihub/` and `https://aansensei.github.io/aihub/` serve the UI fix.
