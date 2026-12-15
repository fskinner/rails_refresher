import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import { MemoryRouter } from 'react-router'
import App from '../App'
import type { Note } from '../topics/types'
import { server } from './server'

export type Topic = { id: number; title: string }

// Token key is shared with src/auth/tokenStore.ts; tests seed it directly.
export function renderApp(path = '/', { signedIn = true } = {}) {
  if (signedIn) localStorage.setItem('token', 'test-token')
  else localStorage.removeItem('token')
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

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
    http.all(/\/api\/topics/, ({ request }) =>
      request.headers.get('Authorization')?.startsWith('Bearer ')
        ? undefined
        : new HttpResponse(null, { status: 401 }),
    ),
    http.get('/api/hello', () =>
      HttpResponse.json({ message: 'fskinner study' }),
    ),
    http.get('/api/topics', ({ request }) => {
      const q = new URL(request.url).searchParams.get('q')?.trim().toLowerCase()
      const has = (text: string) => text.toLowerCase().includes(q!)
      const params = new URL(request.url).searchParams
      const page = Number(params.get('page') ?? 1)
      const size = Number(params.get('size') ?? 20)
      const paged = (all: unknown[]) =>
        HttpResponse.json(all.slice((page - 1) * size, page * size), {
          headers: { 'X-Total-Count': String(all.length) },
        })
      if (!q) return paged(topics)
      const found = topics.flatMap((t) => {
        const hits = notesFor(t.id).filter(
          (n) => has(n.question) || has(n.answer),
        )
        return has(t.title) || hits.length
          ? [
              {
                ...t,
                matched_note: hits[0] ?? null,
                matched_notes_count: hits.length,
              },
            ]
          : []
      })
      return paged(found)
    }),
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

const known = { email: 'me@example.com', password: 'secret123' }

export function mockAuth() {
  const body = { token: 'issued-token', user: { id: 1, email: known.email } }
  type Creds = { user: { email: string; password: string } }
  server.use(
    http.post('/api/sign_in', async ({ request }) => {
      const { user } = (await request.json()) as Creds
      return user.email === known.email && user.password === known.password
        ? HttpResponse.json(body)
        : new HttpResponse(null, { status: 401 })
    }),
    http.post('/api/sign_up', async ({ request }) => {
      const { user } = (await request.json()) as Creds
      return user.email === known.email
        ? HttpResponse.json(
            { errors: { email: ['has already been taken'] } },
            { status: 422 },
          )
        : HttpResponse.json(body, { status: 201 })
    }),
  )
}
