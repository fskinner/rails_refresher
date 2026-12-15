# CI with GitHub Actions

RFC 0001 put CI out of scope. We reversed that: PRs and `main` now run api (rspec, rubocop, brakeman, bundler-audit) and client (oxlint, tsc, vitest, build) checks in GitHub Actions, so the local pre-commit hook is no longer the only gate. Alternative was local-only checks; rejected because hooks are skippable and don't cover the full lint/audit set.

Side effect: bundler-audit flagged the unused scaffold gem `image_processing` (critical advisories), so it was removed from `api/Gemfile`.
