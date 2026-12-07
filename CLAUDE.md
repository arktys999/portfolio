# Portfolio

## Agent skills

### Issue tracker

Issues and specs are GitHub issues in arktys999/portfolio, managed with the `gh` CLI. Work closes through pull requests. See `docs/agents/issue-tracker.md`.

### Triage labels

Uses the five default labels (needs-triage, needs-info, ready-for-agent, ready-for-human, wontfix). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

## Workflow

- Never commit ticket work directly to `main`. Each ticket gets its own branch from an up-to-date `main`, named `<issue number>-<short-slug>` (e.g. `12-project-page-charts`).
- When the work is done, push the branch and open a pull request whose body says `Closes #<issue number>`.
- The owner reviews and merges pull requests ("Squash and merge"). Claude never merges.
- After a merge, switch back to `main` and pull before starting the next ticket.
