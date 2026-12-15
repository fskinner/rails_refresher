## Agent skills

### General

Be extremely concise. Sacrifice grammar for the sake of concision. Unless the user asks to explain.

### Issue tracker

Issues live in GitHub Issues (`fskinner/rails_refresher`), via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` + `docs/adr/` at the repo root. See `docs/agents/domain.md`.

### Git

Branch and commit conventions: `docs/agents/git.md`. New branch: `bin/new-branch <type>/<slice>`.

### Coding standards

Reviewers enforce `CODING_STANDARDS.md`.

### UI changes

Visual change: look at it in a browser before the PR. See `docs/agents/ui-verification.md`.

### Running tests

API needs Postgres on PATH: see `api/README.md` before running `rspec`.
Client: run from `client/` (`npx vitest run <file>`, `npx tsc -b`), not `client/src`. Use absolute paths.
