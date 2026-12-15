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

export function mockTopics(initial: Topic[] = []) {
  const topics = [...initial]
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
      return new HttpResponse(null, { status: 204 })
    }),
  )
}
