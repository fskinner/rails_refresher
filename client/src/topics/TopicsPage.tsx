import { type FormEvent, useState } from 'react'
import { Link } from 'react-router'
import { apiFetch } from '../auth/token'
import { alertBox, dangerButton, input, primaryButton, rowButton } from '../ui'
import { type Topic, formatErrors } from './types'
import { useFetch } from './useFetch'

export default function TopicsPage() {
  const { data, setData, status } = useFetch<Topic[]>('/api/topics')
  const topics = data ?? []
  const [title, setTitle] = useState('')
  const [formError, setFormError] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [rowError, setRowError] = useState('')

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setFormError('')
    try {
      const res = await apiFetch('/api/topics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: { title } }),
      })
      if (res.status === 422) {
        const { errors } = (await res.json()) as {
          errors: Record<string, string[]>
        }
        setFormError(formatErrors(errors))
        return
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const created = (await res.json()) as Topic
      setData((prev) => [...(prev ?? []), created])
      setTitle('')
    } catch {
      setFormError('Could not create topic')
    }
  }

  function startEdit(t: Topic) {
    setRowError('')
    setEditingId(t.id)
    setEditTitle(t.title)
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault()
    setRowError('')
    try {
      const res = await apiFetch(`/api/topics/${editingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: { title: editTitle } }),
      })
      if (res.status === 422) {
        const { errors } = (await res.json()) as {
          errors: Record<string, string[]>
        }
        setRowError(formatErrors(errors))
        return
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const updated = (await res.json()) as Topic
      setData((prev) =>
        (prev ?? []).map((t) => (t.id === updated.id ? updated : t)),
      )
      setEditingId(null)
    } catch {
      setRowError('Could not update topic')
    }
  }

  async function handleDelete(id: number) {
    setRowError('')
    try {
      const res = await apiFetch(`/api/topics/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      setData((prev) => (prev ?? []).filter((t) => t.id !== id))
    } catch {
      setRowError('Could not delete topic')
    }
  }

  return (
    <>
      <h2 className="font-display text-4xl font-extrabold tracking-tight">
        Topics
      </h2>

      {status === 'loading' && (
        <p className="mt-6 text-ink/60">Loading topics…</p>
      )}
      {status === 'error' && (
        <p role="alert" className={`mt-6 ${alertBox}`}>
          Could not load topics
        </p>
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
                  <span className="font-display text-lg font-bold tracking-tight">
                    {t.title}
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
