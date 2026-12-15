import { type FormEvent, useState } from 'react'
import { apiFetch } from '../auth/token'
import { type Note, formatErrors } from '../topics/types'
import { useFetch } from '../topics/useFetch'
import { alertBox, dangerButton, input, primaryButton, rowButton } from '../ui'

type Draft = { question: string; answer: string }

const empty: Draft = { question: '', answer: '' }

// Creates or updates a note. Returns the saved note, or an error message to show.
async function saveNote(
  url: string,
  method: 'POST' | 'PATCH',
  draft: Draft,
  failure: string,
): Promise<{ note: Note } | { error: string }> {
  try {
    const res = await apiFetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ note: draft }),
    })
    if (res.status === 422) {
      const { errors } = (await res.json()) as {
        errors: Record<string, string[]>
      }
      return { error: formatErrors(errors) }
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return { note: (await res.json()) as Note }
  } catch {
    return { error: failure }
  }
}

export default function Notes({ topicId }: { topicId: string }) {
  const base = `/api/topics/${topicId}/notes`
  const { data, setData, status } = useFetch<Note[]>(base)
  const notes = data ?? []
  const [draft, setDraft] = useState<Draft>(empty)
  const [formError, setFormError] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editDraft, setEditDraft] = useState<Draft>(empty)
  const [rowError, setRowError] = useState('')

  async function handleAdd(e: FormEvent) {
    e.preventDefault()
    setFormError('')
    const result = await saveNote(base, 'POST', draft, 'Could not create note')
    if ('error' in result) return setFormError(result.error)
    setData((prev) => [...(prev ?? []), result.note])
    setDraft(empty)
  }

  function startEdit(n: Note) {
    setRowError('')
    setEditingId(n.id)
    setEditDraft({ question: n.question, answer: n.answer })
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault()
    setRowError('')
    const result = await saveNote(
      `${base}/${editingId}`,
      'PATCH',
      editDraft,
      'Could not update note',
    )
    if ('error' in result) return setRowError(result.error)
    setData((prev) =>
      (prev ?? []).map((n) => (n.id === result.note.id ? result.note : n)),
    )
    setEditingId(null)
  }

  async function handleDelete(id: number) {
    setRowError('')
    try {
      const res = await apiFetch(`${base}/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      setData((prev) => (prev ?? []).filter((n) => n.id !== id))
      if (editingId === id) setEditingId(null)
    } catch {
      setRowError('Could not delete note')
    }
  }

  return (
    <section className="mt-10">
      <h3 className="font-display text-2xl font-bold tracking-tight">Notes</h3>

      {status === 'loading' && (
        <p className="mt-4 text-ink/60">Loading notes…</p>
      )}
      {status === 'error' && (
        <p role="alert" className={`mt-4 ${alertBox}`}>
          Could not load notes
        </p>
      )}
      {status === 'ready' && notes.length === 0 && (
        <p className="mt-4 text-ink/60">No notes yet</p>
      )}
      {status === 'ready' && notes.length > 0 && (
        <ul className="mt-4 flex flex-col gap-3">
          {notes.map((n) => (
            <li
              key={n.id}
              className="rounded-xl border border-ink/10 bg-white p-5"
            >
              {editingId === n.id ? (
                <form onSubmit={handleSave} className="flex flex-col gap-2">
                  <input
                    aria-label="Edit question"
                    value={editDraft.question}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, question: e.target.value })
                    }
                    className={input}
                  />
                  <textarea
                    aria-label="Edit answer"
                    value={editDraft.answer}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, answer: e.target.value })
                    }
                    rows={3}
                    className={input}
                  />
                  <div className="flex gap-2">
                    <button type="submit" className={primaryButton}>
                      Save
                    </button>
                    <button
                      type="button"
                      className={`${rowButton} px-4`}
                      onClick={() => {
                        setEditingId(null)
                        setRowError('')
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <p className="font-display text-lg font-bold tracking-tight">
                    {n.question}
                  </p>
                  <p className="mt-2 border-l-4 border-highlight pl-3 leading-relaxed text-ink/80">
                    {n.answer}
                  </p>
                  <div className="mt-3 flex gap-1">
                    <button
                      type="button"
                      aria-label={`Edit ${n.question}`}
                      onClick={() => startEdit(n)}
                      className={rowButton}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${n.question}`}
                      onClick={() => handleDelete(n.id)}
                      className={dangerButton}
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      {rowError && (
        <p role="alert" className={`mt-3 ${alertBox}`}>
          {rowError}
        </p>
      )}

      {status === 'ready' && (
        <form
          onSubmit={handleAdd}
          className="mt-8 flex flex-col gap-2 border-t border-ink/10 pt-6"
        >
          <label htmlFor="note-question" className="text-sm font-medium">
            Question
          </label>
          <input
            id="note-question"
            value={draft.question}
            onChange={(e) => setDraft({ ...draft, question: e.target.value })}
            className={input}
          />
          <label htmlFor="note-answer" className="text-sm font-medium">
            Answer
          </label>
          <textarea
            id="note-answer"
            value={draft.answer}
            onChange={(e) => setDraft({ ...draft, answer: e.target.value })}
            rows={4}
            className={input}
          />
          {formError && (
            <p role="alert" className={alertBox}>
              {formError}
            </p>
          )}
          <button type="submit" className={`mt-1 ${primaryButton}`}>
            Add note
          </button>
        </form>
      )}
    </section>
  )
}
