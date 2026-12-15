import { type FormEvent, useState } from 'react'
import { Link } from 'react-router'
import { apiFetch } from '../auth/token'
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
      <h2 className="mt-8 text-2xl font-semibold">Topics</h2>

      {status === 'loading' && <p>Loading topics…</p>}
      {status === 'error' && <p role="alert">Could not load topics</p>}
      {status === 'ready' && (
        <ul className="mt-2 list-disc pl-6">
          {topics.map((t) => (
            <li key={t.id}>
              {editingId === t.id ? (
                <form onSubmit={handleSave} className="inline-flex gap-2">
                  <input
                    aria-label="Edit title"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="rounded border px-2 py-1"
                  />
                  <button type="submit">Save</button>
                  <button
                    type="button"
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
                  {t.title}{' '}
                  <Link to={`/topics/${t.id}`} aria-label={`View ${t.title}`}>
                    View
                  </Link>{' '}
                  <button
                    type="button"
                    aria-label={`Edit ${t.title}`}
                    onClick={() => startEdit(t)}
                  >
                    Edit
                  </button>{' '}
                  <button
                    type="button"
                    aria-label={`Delete ${t.title}`}
                    onClick={() => handleDelete(t.id)}
                  >
                    Delete
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      {rowError && <p role="alert">{rowError}</p>}

      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-2">
        <label htmlFor="topic-title">Title</label>
        <input
          id="topic-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="rounded border px-2 py-1"
        />
        {formError && <p role="alert">{formError}</p>}
        <button
          type="submit"
          className="self-start rounded bg-black px-3 py-1 text-white"
        >
          Add topic
        </button>
      </form>
    </>
  )
}
