# Git conventions

- Branches: `feat/<short-slice>` (`feat/topics`). One branch per ticket.
- Work without a ticket (retro, docs, tooling) goes on the current branch as its own commit, no new branch. Create `chore/<slice>` only when asked, or when the current branch is `main`.
- Start every branch from fresh main: `git fetch && git switch -c feat/<slice> origin/main`. Rebase onto `origin/main` before the first push. Unless explicitly told otherwise.
- Commit red test and green code separately, so review can verify test-first.
- Red commits start with `Red:`; the commit-msg hook skips tests for them (lint and typecheck still run). Never use `--no-verify`.
