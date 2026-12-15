# Topics Q&A

**Q: How does Rails return 422 on validation failure?**
`topic.save` returns false; render `{ errors: topic.errors }` with `:unprocessable_content`. `errors` serializes to `{ field: [messages] }`.

**Q: What are strong params / `params.expect`?**
Whitelist of permitted attributes (mass-assignment protection). Rails 8 `expect` also 400s on missing/malformed shape.

**Q: Why `ignore` flag in the `useEffect` cleanup?**
Effect may re-run or unmount before fetch resolves; cleanup flips the flag so a stale response never sets state (race condition guard).

**Q: Why loading/error/ready as one status, not separate booleans?**
Impossible states (loading and error) are unrepresentable.

**Q: Why re-render the list from the POST response, not refetch?**
Cheaper, instant. Tradeoff: can drift from server; React Query invalidation (later slice) solves this.

**Q: Why is `fetch` not rejecting on 422?**
`fetch` only rejects on network failure; check `res.ok`/`status` yourself.
