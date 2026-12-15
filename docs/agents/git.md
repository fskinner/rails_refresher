# Git conventions

- Branches: `feat/<short-slice>` (`feat/topics`). One branch per ticket.
- Work without a ticket (retro, docs, tooling) goes on the current branch as its own commit, no new branch. Create `chore/<slice>` only when asked, or when the current branch is `main`.
- Start every branch from fresh main with `bin/new-branch <type>/<slice>` (fetches, branches from `origin/main`). Rebase onto `origin/main` before the first push. Unless explicitly told otherwise.
- Commit red test and green code separately, so review can verify test-first. Test support (helpers, mocks, `spec/support`) goes in the red commit; green changes no test files.
- Red commits start with `Red:`; the commit-msg hook skips tests for them (lint and typecheck still run) and rejects any staged file that isn't a test or test support. Never use `--no-verify`.
- PR URL: `gh pr view --json url -q .url` (`gh pr create` output ends in hints, not the URL).
- After pushing and opening the PR (CI runs on `pull_request`), `bin/wait-ci` blocks until CI on HEAD finishes (exit 1 if it fails).
- Merge with `gh pr merge --squash --delete-branch` (non-interactive `gh` needs a strategy flag; history is squash): removes remote and local branch. Remote auto-deletes anyway (repo setting); if merged elsewhere, `git switch main && git pull && git branch -D <branch>` (squash merges need `-D`).
- Overlapping open PRs: merge one, `git fetch && git rebase origin/main` the other, resolve conflicts, `git push --force-with-lease`, `bin/wait-ci`, then merge.
- Review runs the code-review skill in full, both sub-agents. To skip or shorten it, say so and why before doing it. Verify a sub-agent's claim about history (commit order, which files a commit touched) with `git show --stat` before reporting it.
