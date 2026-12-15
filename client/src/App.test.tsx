import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { expect, it } from 'vitest'
import App from './App'
import { server } from './test/server'

type Topic = { id: number; title: string }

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
  )
}

it('renders the message from the API as a heading', async () => {
  mockTopics()

  render(<App />)

  expect(
    await screen.findByRole('heading', { level: 1, name: 'fskinner study' }),
  ).toBeInTheDocument()
})

it('shows a loading state, then the topics', async () => {
  mockTopics([{ id: 1, title: 'React hooks' }])

  render(<App />)

  expect(screen.getByText('Loading topics…')).toBeInTheDocument()
  expect(await screen.findByText('React hooks')).toBeInTheDocument()
  expect(screen.queryByText('Loading topics…')).not.toBeInTheDocument()
})

it('shows an error when topics fail to load', async () => {
  mockTopics()
  server.use(http.get('/api/topics', () => HttpResponse.error()))

  render(<App />)

  expect(await screen.findByRole('alert')).toHaveTextContent('Could not load topics')
})

it('creates a topic and shows it in the list', async () => {
  mockTopics()
  const user = userEvent.setup()
  render(<App />)

  await user.type(await screen.findByLabelText('Title'), 'ActiveRecord')
  await user.click(screen.getByRole('button', { name: 'Add topic' }))

  expect(await screen.findByText('ActiveRecord')).toBeInTheDocument()
  expect(screen.getByLabelText('Title')).toHaveValue('')
})

it('shows a validation error for a blank title', async () => {
  mockTopics()
  const user = userEvent.setup()
  render(<App />)

  await user.click(await screen.findByRole('button', { name: 'Add topic' }))

  expect(await screen.findByRole('alert')).toHaveTextContent("Title can't be blank")
})
