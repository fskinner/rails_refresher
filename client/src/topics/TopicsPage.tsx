import { type FormEvent, useState } from 'react'
import { Link } from 'react-router'
import { alertBox, dangerButton, input, primaryButton, rowButton } from '../ui'
import { useCollection } from '../utils/useCollection'
import Highlight from './Highlight'
import type { Topic } from './types'

const PAGE_SIZE = 10

export default function TopicsPage() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const {
    items: topics,
    status,
    pages,
    create,
    update,
    remove,
  } = useCollection<Topic>('/api/topics', 'topic', search, {
    page,
    size: PAGE_SIZE,
  })
  const [title, setTitle] = useState('')
  const [formError, setFormError] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [rowError, setRowError] = useState('')

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setFormError('')
    const result = await create({ title })
    if ('error' in result) return setFormError(result.error)
    setTitle('')
  }

  function startEdit(t: Topic) {
    setRowError('')
    setEditingId(t.id)
    setEditTitle(t.title)
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault()
    setRowError('')
    const result = await update(editingId!, { title: editTitle })
    if ('error' in result) return setRowError(result.error)
    setEditingId(null)
  }

  async function handleDelete(id: number) {
    setRowError('')
    const result = await remove(id)
    if ('error' in result) return setRowError(result.error)
    // Emptied the last page: step back.
    if (topics.length === 1 && page > 1) setPage(page - 1)
  }

  return (
    <>
      <h2 className="font-display text-4xl font-extrabold tracking-tight">
        Topics
      </h2>

      <input
        type="search"
        aria-label="Search topics"
        placeholder="Search topics and notes"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value)
          setPage(1)
        }}
        className={`${input} mt-4 w-full`}
      />

      {status === 'loading' && (
        <p className="mt-6 text-ink/60">Loading topics…</p>
      )}
      {status === 'error' && (
        <p role="alert" className={`mt-6 ${alertBox}`}>
          Could not load topics
        </p>
      )}
      {status === 'ready' && topics.length === 0 && search.trim() && (
        <p className="mt-6 text-ink/60">No topics match “{search.trim()}”</p>
      )}
      {status === 'ready' && (
        <ul className="mt-6 flex flex-col gap-2">
          {topics.map((t) => (
            <li
              key={t.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-ink/10 bg-white px-4 py-3"
            >
              {editingId === t.id ? (
                <form
                  onSubmit={handleSave}
                  className="flex w-full items-center gap-2"
                >
                  <input
                    aria-label="Edit title"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className={`${input} flex-1 py-1.5`}
                  />
                  <button type="submit" className={rowButton}>
                    Save
                  </button>
                  <button
                    type="button"
                    className={rowButton}
                    onClick={() => {
                      setEditingId(null)
                      setRowError('')
                    }}
                  >
                    Cancel
                  </button>
                </form>
              ) : (
                <>
                  <span className="min-w-0">
                    <span className="font-display text-lg font-bold tracking-tight">
                      {t.title}
                    </span>
                    {t.matched_note && (
                      <span className="mt-0.5 block truncate text-sm text-ink/60">
                        <span className="font-medium">{`${t.matched_notes_count} ${t.matched_notes_count === 1 ? 'matching note' : 'matching notes'}`}</span>{' '}
                        ·{' '}
                        <Highlight
                          text={t.matched_note.question}
                          query={search.trim()}
                        />{' '}
                        —{' '}
                        <Highlight
                          text={t.matched_note.answer}
                          query={search.trim()}
                        />
                      </span>
                    )}
                  </span>
                  <span className="flex shrink-0 items-center gap-1">
                    <Link
                      to={`/topics/${t.id}`}
                      aria-label={`View ${t.title}`}
                      className={`${rowButton} text-cobalt`}
                    >
                      View
                    </Link>
                    <button
                      type="button"
                      aria-label={`Edit ${t.title}`}
                      onClick={() => startEdit(t)}
                      className={rowButton}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${t.title}`}
                      onClick={() => handleDelete(t.id)}
                      className={dangerButton}
                    >
                      Delete
                    </button>
                  </span>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      {status === 'ready' && pages > 1 && (
        <nav aria-label="Pagination" className="mt-4 flex items-center gap-3">
          <button
            type="button"
            className={rowButton}
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </button>
          <span className="text-sm text-ink/60">{`Page ${page} of ${pages}`}</span>
          <button
            type="button"
            className={rowButton}
            disabled={page >= pages}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </nav>
      )}
      {rowError && (
        <p role="alert" className={`mt-3 ${alertBox}`}>
          {rowError}
        </p>
      )}

      <form
        onSubmit={handleSubmit}
        className="mt-8 flex flex-col gap-2 border-t border-ink/10 pt-6"
      >
        <label htmlFor="topic-title" className="text-sm font-medium">
          Title
        </label>
        <input
          id="topic-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className={input}
        />
        {formError && (
          <p role="alert" className={alertBox}>
            {formError}
          </p>
        )}
        <button type="submit" className={`mt-1 ${primaryButton}`}>
          Add topic
        </button>
      </form>
    </>
  )
}
