# Per-user scoping Q&A

**Q: How are Topics scoped?**
`topics.user_id` (`null: false`, FK). Controllers query via `@current_user.topics`, never `Topic` directly.

**Q: Why 404, not 403, for another user's record?**
`@current_user.topics.find` raises `RecordNotFound` → 404. Same response as a missing id, so existence isn't leaked.

**Q: How are Notes scoped?**
Through their Topic: `NotesController#set_topic` finds the topic via `@current_user.topics`. A foreign topic 404s before any note is touched. No `user_id` on notes.

**Q: Why `has_many :topics, dependent: :destroy` on User?**
FK would otherwise block deleting a User with Topics; Topic then cascades to Notes.

**Q: Existing unowned topics?**
`null: false` migration fails on a DB holding pre-auth topics; clear them first (dev data only).

**Q: Client changes?**
None. Server returns only the user's data; the client already sends the token.
