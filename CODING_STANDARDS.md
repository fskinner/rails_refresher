# Coding standards

Read during review. Mechanical rules live in `.githooks/pre-commit`, not here.

- Trim generated scaffold to RFC scope (`docs/rfc/`): no CI, Docker, Kamal, deploy files.
- Each slice ships tests at the seams its ticket names, written test-first, plus a Q&A note under `docs/qa/`.
