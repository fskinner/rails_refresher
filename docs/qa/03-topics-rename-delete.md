# Topics rename/delete Q&A

**Q: PATCH vs PUT?**
PATCH = partial update (only `title`); PUT = full replacement. Rails routes both to `update`.

**Q: How does Rails return 404 for an unknown id?**
`Topic.find` raises `ActiveRecord::RecordNotFound`; Rails rescues it to 404 (in production, not the debug page).

**Q: Why 204 on DELETE?**
Success, no body. Client removes the item from local state.

**Q: `destroy!` vs `destroy`?**
Bang raises if a callback halts, so failure isn't silently reported as 204.

**Q: Why a separate `rowError` from `formError`?**
Different surfaces (list actions vs create form); one shared message would show in the wrong place. Shown once below the list, not per row.

**Q: Why aria-labels like "Edit React hooks"?**
Repeated buttons need unique accessible names; tests query by role+name like a user would.

**Q: Why 422 (`:unprocessable_content`) for a blank rename, not 400?**
Request is well-formed but fails validation; 400 is for malformed/missing params (`params.expect`).
