# RFC: Rails API + React study app

Status: draft. Spec: to be written after acceptance. Code: none yet (a throwaway scaffold was built and reverted). Related decisions: none.

Reviewers: author, plus friends reading out of curiosity. Push back most on "Design points". Not up for debate: solo refresher for a job interview, so scope stays small.

## Trigger

Job interview upcoming (live coding plus concepts expected). Last used Rails and React in 2015. Need hands-on refresher with current versions.

## Problem

Author's Rails/React skills are a decade stale and an interview is coming. Biggest gap is modern React (hooks, `useEffect`); Rails fundamentals should return quickly. Without a running, tested project to extend, practice stays abstract.

## Proposal

1. Monorepo: `api/` (Rails API-only, Postgres) and `client/` (Vite + React + TypeScript + Tailwind).
2. Baseline: `GET /api/hello` returns `{"message":"fskinner study"}`; React fetches it and renders a minimal centered `<h1>`.
3. Then one growing app, built in thin slices: Topic CRUD, then Notes (associations, nested resources), then auth, then search. Small isolated drills for gaps (hooks).
4. Frontend data fetching: raw `fetch` in `useEffect` first (loading, error, cleanup, stale responses), then migrate to React Query.
5. Auth: JWT only, `Authorization: Bearer`, token in `localStorage` with short expiry, no refresh token initially. Two implementations compared on separate branches: hand-rolled (`jwt` gem + `has_secure_password`) and `devise-jwt`. Hand-rolled merges to `main`; Devise stays a reference spike plus a comparison note.
6. Tests: RSpec (API), Vitest + Testing Library (client).
7. Each slice adds a short interview-style Q&A note in `docs/`.
8. Dev: Rails :3000, Vite :5173, Vite proxies `/api`.

Nothing in production: local-only, no deploy.

## Design points worth reviewing

- **Split API + SPA (not Rails-served React).** Mirrors typical job setups. Cost: two servers, proxy/CORS. Production hosting out of scope.
- **Postgres over SQLite.** Likely matches the job's stack (assumed, unverified). Cost: install via Homebrew, slightly more setup. Cheap to choose now, costly to switch later.
- **JWT only, cookie sessions rejected.** Author preference; common in API+SPA jobs. Risks: XSS token theft via `localStorage`; hard revocation (stateless). Mitigation: short expiry, tradeoff documented in Q&A notes, refresh tokens as optional later drill.
- **Two auth implementations on separate branches.** `has_secure_password` and Devise conflict on one User model, so side-by-side coexistence in `main` is rejected. Cost: second branch must be kept comparable to base.
- **`useEffect` fetching before React Query.** Slower, but targets the largest gap and shows what the library solves.
- **Tailwind (v4 via `@tailwindcss/vite`).** Author choice. Styling is not the learning goal; adds config surface.
- **RSpec over Minitest.** Industry prevalence. Extra gem.
- **TypeScript + Vite + npm.** Current norm.
- **Ruby 4.0.10 + Rails 8.1.x** (committed `api/.ruby-version`, system Ruby). Newer than most production setups. Unverified beyond the reverted scaffold; revisit only if a gem breaks.

## Alternatives considered

- **Single Rails app + `jsbundling-rails`/esbuild, or `vite_ruby`:** simpler or tighter, but hides the API boundary being practiced.
- **Cookie sessions (Rails 8 auth generator):** more secure default and easy revocation. Rejected: author wants JWT; API-only mode needs manual middleware re-add.
- **Devise-JWT only / hand-rolled only:** each hides or omits something worth comparing; both kept on branches.
- **Minitest, SQLite, plain CSS:** Rails default / zero setup / less tooling. Rejected per choices above.
- **Isolated exercises only (no growing app):** less like interview work; kept only as gap drills.

## Risks

- Ruby 4.0 / Rails 8.1 gem incompatibilities (detect: `bundle install` or test failures). Unverified beyond earlier scaffold.
- Job stack assumptions (Postgres, RSpec, TypeScript, React Query/Context, plain SPA) are unverified. Detect: author checks job posting/recruiter.
- Scope creep before baseline lands (detect: baseline not committed).
- Two-branch auth diverges from `main` as slices continue (detect: painful rebases).
- `localStorage` JWT is XSS-exposed; acceptable for a local study app only.

## Rollout and rollback

1. Accept RFC, write spec, split into tickets, implement via `/implement`.
2. Install Postgres (Homebrew) before the `api/` scaffold.
3. Baseline first; verify with `bundle exec rspec`, `npm test`, `npm run build`, manual check at :5173. Then slices in order.

**Rollback:** `git revert` slice commits, or delete `api/` and `client/`. Global Rails gem and Postgres install stay.

## Out of scope

- Deployment, Docker/Kamal. (CI was lifted from scope: see `docs/adr/0001-ci-with-github-actions.md`.)
- Hotwire/Turbo, Next.js, GraphQL, background jobs. Revisit if the job's stack needs them.
- Cookie-session auth and refresh tokens (refresh tokens possibly a later drill).
- Time-boxed curriculum (author studies as much as possible, no date constraint).

## Open questions

1. Job's actual stack (Postgres, RSpec, TypeScript, React Query vs Context, SPA vs Rails-served)? Owner: author; currently assumed. Could flip Postgres and architecture choices.
2. After auth, what comes next (search, pagination, background-free extras)? Owner: author, decide in spec.
3. Commit the RFC to the repo or keep private? Owner: author (`docs/rfc/` is not gitignored).
