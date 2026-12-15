# Pagination Q&A

**Q: How does `GET /api/topics` paginate?**
`?page=` (1-based, default 1) and `?size=` (default 20, max 100). Invalid values (non-numeric, zero, negative) fall back to the defaults; a larger size is capped. Ordered by `id`, so pages are stable. A page past the end returns `[]`.

**Q: Why headers, not an envelope?**
The body stays a JSON array, so existing clients and specs are untouched. The total is in `X-Total-Count`, set by `ApplicationController#paginate` (one `COUNT`, then `OFFSET`/`LIMIT`).

**Q: Offset vs keyset pagination?**
Offset is simple and allows jumping to a page, but cost grows with the offset and rows inserted or deleted between requests shift pages. Keyset (`WHERE id > last LIMIT n`) is O(1) per page and stable, but only supports next/previous. Fine here: small per-User data.

**Q: How does it combine with search?**
`q` filters first; the total counts matches only. The matched-note stats query is limited to the Topics on the current page.

**Q: How does the UI page?**
`TopicsPage` holds `page` (size fixed at 10) and passes it to `useCollection`, which fetches `?page=&size=` (cache key is the full URL, so visited pages are cached, see [08](08-react-query.md)). `useApiQuery` also returns the `X-Total-Count`; `pages = ceil(total / size)`. Previous/Next and "Page n of N" show only when there is more than one page. Changing the search resets to page 1.

**Q: Known gaps?**
Notes (`GET /api/topics/:id/notes`) are not paginated. Create/delete patch the cached page but not its total, so the page count is stale until the next fetch; deleting the last row of a page leaves an empty page.
