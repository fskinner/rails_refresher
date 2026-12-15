# UI verification

Tests don't show layout. Look at the page before opening a PR for any visual change.

1. API: `api/README.md` (needs Postgres on PATH), serves `localhost:3000`.
2. Client: `cd client && npm run dev`, serves `localhost:5173` and proxies `/api`.
3. Open `/sign-up`, create a user, then capture each page you changed: `/sign-in`, `/sign-up`, `/`, `/topics/:id`. Use the `claude-in-chrome` skill for screenshots.
4. PR Evidence names only what you saw. Pages you couldn't render are listed as unverified.

No browser tools: curl the dev server (changed modules return 200, auth endpoints respond as expected), then give the user a numbered checklist of the pages and flows changed. PR Evidence says the author checked them.

Behaviour-preserving refactors that touch the auth flow or every request (`src/auth/`, `utils/request.ts`) get the same pass.

Styling: theme tokens in `client/src/index.css`, shared classes in `client/src/ui.ts`.
