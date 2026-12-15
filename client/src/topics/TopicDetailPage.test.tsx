import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http, HttpResponse } from 'msw'
import { expect, it } from 'vitest'
import { server } from '../test/server'
import { mockTopics, renderApp } from '../test/helpers'

it('opens a topic detail page with loading then the topic', async () => {
  mockTopics([
    { id: 1, title: 'React hooks' },
    { id: 2, title: 'ActiveRecord' },
  ])
  server.use(
    http.get('/api/topics/:id', async () => {
      await delay(50)
      return HttpResponse.json({ id: 1, title: 'React hooks' })
    }),
  )
  renderApp('/topics/1')

  expect(screen.getByText('Loading topic…')).toBeInTheDocument()
  expect(
    await screen.findByRole('heading', { level: 2, name: 'React hooks' }),
  ).toBeInTheDocument()
  expect(screen.queryByText('Loading topic…')).not.toBeInTheDocument()
})

it('shows an error when the topic is not found', async () => {
  mockTopics([
    { id: 1, title: 'React hooks' },
    { id: 2, title: 'ActiveRecord' },
  ])
  server.use(
    http.get('/api/topics/:id', () => new HttpResponse(null, { status: 404 })),
  )
  renderApp('/topics/1')

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Could not load topic',
  )
})

it('ignores a stale response when navigating between topics quickly', async () => {
  mockTopics([
    { id: 1, title: 'React hooks' },
    { id: 2, title: 'ActiveRecord' },
  ])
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
  renderApp('/topics/1')
  await user.click(screen.getByRole('link', { name: '← Back to topics' }))
  await user.click(
    await screen.findByRole('link', { name: 'View ActiveRecord' }),
  )
  expect(
    await screen.findByRole('heading', { level: 2, name: 'ActiveRecord' }),
  ).toBeInTheDocument()

  releaseFirst()
  await new Promise((r) => setTimeout(r, 50))

  expect(
    screen.getByRole('heading', { level: 2, name: 'ActiveRecord' }),
  ).toBeInTheDocument()
  expect(
    screen.queryByRole('heading', { name: 'React hooks' }),
  ).not.toBeInTheDocument()
})
