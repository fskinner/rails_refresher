# Coding standards

Read during review. Mechanical rules live in `.githooks/pre-commit`, not here.

- Trim generated scaffold to RFC scope (`docs/rfc/`): no Docker, Kamal, deploy files.
- Each slice ships tests at the seams its ticket names, written test-first, plus a Q&A note under `docs/qa/`.
- Q&A notes are named `NN-slice.md`, NN = slice order (`01-baseline.md`, `02-topics.md`).
- Columns the model validates for presence get `null: false` in the migration.
- Q&A notes describe behaviour the code actually has; check each claim against the diff.
- Client tests: one file per feature next to its code (`src/topics/TopicsPage.test.tsx`), all rendering `<App />` via `renderApp(path)` from `src/test/helpers.tsx` (App-level seam, not per-component). Shared MSW mocks live in helpers.
- Every endpoint a page fetches gets a default handler in `mockTopics` (helpers). Tests run with `onUnhandledFrame: 'error'`, so an unmocked request fails every existing test that renders that page.
- Client UI uses the shared classes in `client/src/ui.ts` and theme tokens in `client/src/index.css`. No ad-hoc input, button, or alert styling; extend `ui.ts` instead.
- Duplicated class strings from `client/src/ui.ts` (inputs, buttons, alerts) inline in a component are a violation: grep the diff for them.
- Behaviour-preserving chores (refactors, cleanup) skip the Q&A note; existing tests must pass untouched.
- A migration adding a `null: false` column to a populated table backfills existing rows, or the Q&A note says what to clear first. Migrations never delete data.
