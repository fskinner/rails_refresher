# React Query Q&A

**Q: What does React Query solve versus the raw `useEffect` fetch?**
Raw effect (`useFetch`): per-mount `data`/`status` state, a hand-written `ignore` flag for stale responses, refetch on every remount with a blank "Loading…" flash, no sharing between components. React Query: a cache keyed by URL, stale responses handled by the key, request dedupe, background refetch.

**Q: What changed for the user?**
Going list → detail → back shows the cached topics instantly while a refetch runs, instead of "Loading topics…". Also new: React Query refetches on mount, window focus and reconnect (old code fetched once per mount). Loading, error and mutation results otherwise match.

**Q: Cache key?**
`[url]`. `useApiQuery('/api/topics/1/notes')` is keyed by its full path, so ids never collide, and changing the URL switches entries (no `ignore` flag needed).

**Q: Why `retry: false`?**
Default is 3 retries with backoff, so an error would appear seconds late. Old behaviour: fail once, show error.

**Q: How do mutations update the list?**
Same flow: `useCollection` sends the request (`request`), then `setData` → `queryClient.setQueryData`. `setData` now takes only an updater function, and `prev` is `undefined` (was `null`) before data loads. No invalidation or `useMutation` yet; the server response is applied directly.

**Q: Why clear the cache on sign out / 401?**
Data is per-user ([07](07-scoping.md)). Without clearing the cache (`useSession` does it on any signed-in → signed-out transition), the next user would briefly see the previous user's cached topics. Tested for sign out only (the 401 path ends the Session the same way, so it clears too, untested): sign out, sign in, list shows "Loading topics…", not old rows.

**Q: Where is the `QueryClientProvider`?**
`main.tsx` in the app; `renderApp` in tests (fresh client per render, so no cache leaks between tests).

**Q: Why does `status` stay "ready" if a refetch fails?**
`status` is derived from `data`: any cached data wins over `isError`. A failed background refetch keeps showing the last good data.
