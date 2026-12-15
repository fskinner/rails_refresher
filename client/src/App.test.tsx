import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http, HttpResponse } from 'msw'
import { MemoryRouter } from 'react-router'
import { expect, it } from 'vitest'
import App from './App'
import { server } from './test/server'

type Topic = { id: number; title: string }

function renderApp() {
  return render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  )
}

function mockTopics(initial: Topic[] = []) {
  const topics = [...initial]
  server.use(
    http.get('/api/hello', () => HttpResponse.json({ message: 'fskinner study' })),
    http.get('/api/topics', () => HttpResponse.json(topics)),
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

it('renders the message from the API as a heading', async () => {
  mockTopics()

  renderApp()

  expect(
    await screen.findByRole('heading', { level: 1, name: 'fskinner study' }),
  ).toBeInTheDocument()
})

it('shows a loading state, then the topics', async () => {
  mockTopics([{ id: 1, title: 'React hooks' }])

  renderApp()

  expect(screen.getByText('Loading topics…')).toBeInTheDocument()
  expect(await screen.findByText('React hooks')).toBeInTheDocument()
  expect(screen.queryByText('Loading topics…')).not.toBeInTheDocument()
})

it('shows an error when topics fail to load', async () => {
  mockTopics()
  server.use(http.get('/api/topics', () => HttpResponse.error()))

  renderApp()

  expect(await screen.findByRole('alert')).toHaveTextContent('Could not load topics')
})

it('creates a topic and shows it in the list', async () => {
  mockTopics()
  const user = userEvent.setup()
  renderApp()

  await user.type(await screen.findByLabelText('Title'), 'ActiveRecord')
  await user.click(screen.getByRole('button', { name: 'Add topic' }))

  expect(await screen.findByText('ActiveRecord')).toBeInTheDocument()
  expect(screen.getByLabelText('Title')).toHaveValue('')
})

it('shows a validation error for a blank title', async () => {
  mockTopics()
  const user = userEvent.setup()
  renderApp()

  await user.click(await screen.findByRole('button', { name: 'Add topic' }))

  expect(await screen.findByRole('alert')).toHaveTextContent("Title can't be blank")
})

it('renames a topic', async () => {
  mockTopics([{ id: 1, title: 'React hooks' }])
  const user = userEvent.setup()
  renderApp()

  await user.click(await screen.findByRole('button', { name: 'Edit React hooks' }))
  const input = screen.getByLabelText('Edit title')
  await user.clear(input)
  await user.type(input, 'React state')
  await user.click(screen.getByRole('button', { name: 'Save' }))

  expect(await screen.findByText('React state')).toBeInTheDocument()
  expect(screen.queryByText('React hooks')).not.toBeInTheDocument()
  expect(screen.queryByLabelText('Edit title')).not.toBeInTheDocument()
})

it('shows a validation error when renaming to blank', async () => {
  mockTopics([{ id: 1, title: 'React hooks' }])
  const user = userEvent.setup()
  renderApp()

  await user.click(await screen.findByRole('button', { name: 'Edit React hooks' }))
  await user.clear(screen.getByLabelText('Edit title'))
  await user.click(screen.getByRole('button', { name: 'Save' }))

  expect(await screen.findByRole('alert')).toHaveTextContent("Title can't be blank")
  expect(screen.getByLabelText('Edit title')).toBeInTheDocument()
})

it('deletes a topic', async () => {
  mockTopics([
    { id: 1, title: 'React hooks' },
    { id: 2, title: 'ActiveRecord' },
  ])
  const user = userEvent.setup()
  renderApp()

  await user.click(await screen.findByRole('button', { name: 'Delete React hooks' }))

  await waitFor(() => expect(screen.queryByText('React hooks')).not.toBeInTheDocument())
  expect(screen.getByText('ActiveRecord')).toBeInTheDocument()
})

it('shows an error when deleting an unknown topic', async () => {
  mockTopics([{ id: 1, title: 'React hooks' }])
  server.use(http.delete('/api/topics/:id', () => new HttpResponse(null, { status: 404 })))
  const user = userEvent.setup()
  renderApp()

  await user.click(await screen.findByRole('button', { name: 'Delete React hooks' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('Could not delete topic')
  expect(screen.getByText('React hooks')).toBeInTheDocument()
})

function mockTopicDetail() {
  server.use(
    http.get('/api/hello', () => HttpResponse.json({ message: 'fskinner study' })),
    http.get('/api/topics', () =>
      HttpResponse.json([
        { id: 1, title: 'React hooks' },
        { id: 2, title: 'ActiveRecord' },
      ]),
    ),
  )
}

it('opens a topic detail page with loading then the topic', async () => {
  mockTopicDetail()
  server.use(
    http.get('/api/topics/:id', async () => {
      await delay(50)
      return HttpResponse.json({ id: 1, title: 'React hooks' })
    }),
  )
  const user = userEvent.setup()
  renderApp()

  await user.click(await screen.findByRole('link', { name: 'View React hooks' }))

  expect(screen.getByText('Loading topic…')).toBeInTheDocument()
  expect(
    await screen.findByRole('heading', { level: 2, name: 'React hooks' }),
  ).toBeInTheDocument()
  expect(screen.queryByText('Loading topic…')).not.toBeInTheDocument()
})

it('shows an error when the topic is not found', async () => {
  mockTopicDetail()
  server.use(http.get('/api/topics/:id', () => new HttpResponse(null, { status: 404 })))
  const user = userEvent.setup()
  renderApp()

  await user.click(await screen.findByRole('link', { name: 'View React hooks' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('Could not load topic')
})

it('ignores a stale response when navigating between topics quickly', async () => {
  mockTopicDetail()
  let releaseFirst!: () => void
  const firstGate = new Promise<void>((r) => (releaseFirst = r))
  server.use(
    http.get('/api/topics/:id', async ({ params }) => {
      if (params.id === '1') {
        await firstGate
        return HttpResponse.json({ id: 1, title: 'React hooks' })
      }
      return HttpResponse.json({ id: 2, title: 'ActiveRecord' })
    }),
  )
  const user = userEvent.setup()
  renderApp()

  await user.click(await screen.findByRole('link', { name: 'View React hooks' }))
  await user.click(screen.getByRole('link', { name: '← Back to topics' }))
  await user.click(await screen.findByRole('link', { name: 'View ActiveRecord' }))
  expect(
    await screen.findByRole('heading', { level: 2, name: 'ActiveRecord' }),
  ).toBeInTheDocument()

  releaseFirst()
  await new Promise((r) => setTimeout(r, 50))

  expect(screen.getByRole('heading', { level: 2, name: 'ActiveRecord' })).toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: 'React hooks' })).not.toBeInTheDocument()
})
