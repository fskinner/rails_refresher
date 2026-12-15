# Search Q&A

**Q: What does search match?**
`GET /api/topics?q=` returns the User's Topics whose title, or any of whose Notes' question or answer, contains `q`. `GET /api/topics/:id/notes?q=` filters that Topic's Notes by question or answer. Case-insensitive substring (`ILIKE`).

**Q: Why `sanitize_sql_like`?**
`%` and `_` are `LIKE` wildcards. Without escaping, searching `%` would match everything. Escaped, they match literally. Values are bound (`:p`), so no SQL injection.

**Q: How is a Topic with several matching Notes kept to one row?**
Notes are matched in a subquery (`where(id: Note.search(q).select(:topic_id))`), not a join, so no duplicates and no `DISTINCT`.

**Q: How is it scoped to the User?**
Search is a scope chained on `@current_user.topics` (and on a Topic found through it for Notes), so another User's rows are never candidates. Specs cover both endpoints.

**Q: Blank `q`?**
Ignored (whitespace too): full list.

**Q: Performance?**
`ILIKE '%x%'` can't use a btree index: sequential scan. Fine at this scale; at larger scale use `pg_trgm` GIN indexes or full-text search.

**Q: How does the UI search?**
`TopicsPage` keeps a `search` string and passes it to `useCollection`, which fetches `/api/topics?q=…` (cache key is the full URL, see [08](08-react-query.md)). Each keystroke fetches; no debounce yet. While a new query loads the list shows "Loading topics…". Zero results with a non-blank search shows "No topics match “x”". Mutations patch the cache entry of the current (filtered) list, so a Topic created while filtering is shown even if it doesn't match, until the next fetch.

**Q: How does the user see why a Topic matched through a Note?**
With a non-blank `q`, each Topic in `GET /api/topics` carries `matched_notes_count` and `matched_note` (first matching Note by id: `id`, `question`, `answer`; `null` and `0` when only the title matched). Without `q` both keys are absent. The row shows "2 matching notes · question — answer" (or "1 matching note") under the title, one truncated line, with the query highlighted in `<mark>`.

**Q: Is counting matches slow?**
No extra scan: one grouped query (`COUNT(*)`, `MIN(id)` per Topic) over the User's matching Notes, plus one by-id fetch of the first notes. Still a sequential `ILIKE` scan (see above), but no note bodies are loaded for the rest and no N+1. Renaming a Topic while filtering replaces the row with the PATCH response, which has no `matched_note`, so the line disappears until the next fetch.

**Q: Is there a Notes search box?**
No: the Notes endpoint supports `q`, the UI doesn't use it yet.
