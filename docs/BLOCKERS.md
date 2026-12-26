# Current blockers

## Frontend and Pages handoff (2026-12-25)

- GitHub Pages: the static export and local `/aihub/` smoke test pass, but the live URL DNS lookup failed and the GitHub CLI could not connect to `api.github.com`. The owner must confirm Settings > Pages uses GitHub Actions, push the changes, run the Pages workflow, and verify the public HTTP response.
- Git: staging returned exit 128, `fatal: Unable to create 'E:/aihub/.git/index.lock': Permission denied`. The sandbox permits worktree edits but not Git metadata writes. No new commit or push occurred. The latest existing commit remains `7ce6d65`, authored and committed by An Nguyen <nguyencaothienan937@gmail.com>. All frontend and Pages changes are left in the worktree for the owner to commit.
- Design DONE: individual independent critic scores of at least 9/10 after three critique and revision rounds remain unverified. Radar evidence readability and the Models timeline density remain the principal issues. The new serif fallback does not exactly match the specified typography. Current screenshots are in `docs/screenshots/`.
- Lighthouse: the existing report predates this handoff. Repeat the headless accessibility and performance audit on the deployed frontend.
- LLM output: the three Actions secrets are not configured. Radar and other articles display source text and explicitly distinguish unreported fields. Secret setup and source-data correctness are outside this frontend assignment.
