# Topic detail Q&A

**Q: Why does the effect need cleanup?**
Fast navigation 1→2: fetch 1 may resolve after fetch 2. Cleanup sets `ignore = true` for the old effect run, so its late response is dropped. Test: topic 1 held open, navigate to 2, release 1, heading stays "ActiveRecord".

**Q: Why not AbortController?**
Would also cancel the request, but `ignore` flag is enough to prevent wrong state; the request still completes.

**Q: Why does the effect run twice in dev?**
StrictMode mounts, cleans up, re-mounts to surface missing cleanup. First run gets `ignore = true`, second run's response wins. Code that's correct under this is correct under fast navigation.

**Q: How does the previous topic avoid showing while the new one loads?**
`TopicDetailPage` renders `<TopicDetail key={id}>`; a new key remounts it with fresh loading state, so no setState inside the effect.

**Q: Why `react-router`, and how is the code split?**
`App` owns the heading and `<Routes>`; `TopicsPage` (list/create/edit/delete) and `TopicDetailPage` live in `src/topics/`. Router gives a URL per topic (`/topics/:id`), `useParams`, and `<Link>` without full reloads. Tests render `App` inside `MemoryRouter`; `main.tsx` uses `BrowserRouter`.

**Q: What does show return for an unknown id?**
`Topic.find` raises `RecordNotFound`, Rails renders 404. The client treats any non-OK as "Could not load topic".

**Q: Where does the cleanup live now?**
In `useFetch(url)` (`src/topics/useFetch.ts`), shared by the list and detail pages. It doesn't reset state when `url` changes, so `TopicDetailPage` keeps `key={id}` to remount per topic.
