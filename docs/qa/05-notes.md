# Notes Q&A

**Q: Why nested routes (`/api/topics/:topic_id/notes`)?**
A Note only exists under a Topic. The URL carries the parent id, so the client never sends `topic_id` in the body and strong params only permit `question` and `answer`.

**Q: How is a note under the wrong topic handled?**
Controllers look up through the parent: `Topic.find(topic_id).notes.find(id)`. A note id from another topic raises `RecordNotFound`, so Rails returns 404. Tested with a note owned by a different topic.

**Q: How does deleting a Topic delete its Notes?**
`has_many :notes, dependent: :destroy` runs Rails callbacks per note. The `notes.topic_id` foreign key (`null: false`) also guards at the DB level: no orphan notes, and a Topic can't be removed around the model.

**Q: Where are validations?**
`Note` validates presence of `question` and `answer`; both columns are `null: false`. Invalid writes return 422 with `{ errors: { field: [msg] } }`, same shape as Topics. The UI joins them via `formatErrors`.

**Q: How does the client load and update notes?**
`Notes` (`src/notes/Notes.tsx`) uses `useFetch` on `/api/topics/:id/notes` and updates local state from each response (add, replace, filter). It renders only once the Topic has loaded, so a missing Topic shows one error, not two.

**Q: Why separate form error and row error?**
Add form errors show under the add form; edit/delete errors show in a row-level alert. A failed edit keeps the edit form open so input isn't lost.
