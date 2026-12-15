import { render } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { MemoryRouter } from 'react-router'
import App from '../App'
import { server } from './server'

export type Topic = { id: number; title: string }

export function renderApp(path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

export type Note = { id: number; question: string; answer: string }

type NoteBody = { note: { question?: string; answer?: string } }

function blankErrors(note: NoteBody['note'], partial: boolean) {
  const errors: Record<string, string[]> = {}
  for (const field of ['question', 'answer'] as const) {
    const value = note[field]
    if (partial ? value !== undefined && !value.trim() : !value?.trim())
      errors[field] = ["can't be blank"]
  }
  return Object.keys(errors).length ? errors : null
}

export function mockTopics(
  initial: Topic[] = [],
  initialNotes: Record<number, Note[]> = {},
) {
  const topics = [...initial]
  const notes: Record<number, Note[]> = {}
  for (const [k, v] of Object.entries(initialNotes)) notes[Number(k)] = [...v]
  let nextNoteId = 1000
  const notesFor = (topicId: unknown) => (notes[Number(topicId)] ??= [])
  server.use(
    http.get('/api/hello', () =>
      HttpResponse.json({ message: 'fskinner study' }),
    ),
    http.get('/api/topics', () => HttpResponse.json(topics)),
    http.get('/api/topics/:id', ({ params }) => {
      const found = topics.find((t) => t.id === Number(params.id))
      return found
        ? HttpResponse.json(found)
        : new HttpResponse(null, { status: 404 })
    }),
    http.post('/api/topics', async ({ request }) => {
      const { topic } = (await request.json()) as { topic: { title: string } }
      if (!topic.title.trim()) {
        return HttpResponse.json(
          { errors: { title: ["can't be blank"] } },
          { status: 422 },
        )
      }
      const created = { id: topics.length + 1, title: topic.title }
      topics.push(created)
      return HttpResponse.json(created, { status: 201 })
    }),
    http.patch('/api/topics/:id', async ({ params, request }) => {
      const { topic } = (await request.json()) as { topic: { title: string } }
      const existing = topics.find((t) => t.id === Number(params.id))
      if (!existing) return new HttpResponse(null, { status: 404 })
      if (!topic.title.trim()) {
        return HttpResponse.json(
          { errors: { title: ["can't be blank"] } },
          { status: 422 },
        )
      }
      existing.title = topic.title
      return HttpResponse.json(existing)
    }),
    http.delete('/api/topics/:id', ({ params }) => {
      const i = topics.findIndex((t) => t.id === Number(params.id))
      if (i === -1) return new HttpResponse(null, { status: 404 })
      topics.splice(i, 1)
      delete notes[Number(params.id)]
      return new HttpResponse(null, { status: 204 })
    }),
    http.get('/api/topics/:topicId/notes', ({ params }) =>
      HttpResponse.json(notesFor(params.topicId)),
    ),
    http.post('/api/topics/:topicId/notes', async ({ params, request }) => {
      const { note } = (await request.json()) as NoteBody
      const errors = blankErrors(note, false)
      if (errors) return HttpResponse.json({ errors }, { status: 422 })
      const created = {
        id: nextNoteId++,
        question: note.question!,
        answer: note.answer!,
      }
      notesFor(params.topicId).push(created)
      return HttpResponse.json(created, { status: 201 })
    }),
    http.patch(
      '/api/topics/:topicId/notes/:id',
      async ({ params, request }) => {
        const { note } = (await request.json()) as NoteBody
        const existing = notesFor(params.topicId).find(
          (n) => n.id === Number(params.id),
        )
        if (!existing) return new HttpResponse(null, { status: 404 })
        const errors = blankErrors(note, true)
        if (errors) return HttpResponse.json({ errors }, { status: 422 })
        Object.assign(existing, note)
        return HttpResponse.json(existing)
      },
    ),
    http.delete('/api/topics/:topicId/notes/:id', ({ params }) => {
      const list = notesFor(params.topicId)
      const i = list.findIndex((n) => n.id === Number(params.id))
      if (i === -1) return new HttpResponse(null, { status: 404 })
      list.splice(i, 1)
      return new HttpResponse(null, { status: 204 })
    }),
  )
}
