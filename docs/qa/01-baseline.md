# Baseline Q&A

**Q: Why split API + SPA?**
Mirrors typical jobs; the API boundary is explicit. Cost: two servers, proxy/CORS.

**Q: How does the browser reach Rails in dev without CORS?**
Vite dev server proxies `/api` to :3000, so the browser sees one origin.

**Q: What does `rails new --api` drop?**
Views, cookies/session middleware, asset pipeline; `ApplicationController` inherits `ActionController::API`.

**Q: What's a request spec?**
RSpec `type: :request`: full stack (routing, controller, rendering) via HTTP verbs, no browser. Assert on status and parsed JSON.

**Q: Why MSW instead of mocking `fetch`?**
Intercepts at the network layer; component code stays unchanged and tests the real `fetch` path.

**Q: Why `useEffect` for the fetch?**
Syncs component with an external system on mount. Known gaps (loading, error, cleanup, races) are the next drill; React Query later.
