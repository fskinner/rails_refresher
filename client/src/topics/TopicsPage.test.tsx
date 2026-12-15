import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse, delay, http } from 'msw'
import { expect, it } from 'vitest'
import { mockTopics, renderApp } from '../test/helpers'
import { server } from '../test/server'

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

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Could not load topics',
  )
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

  expect(await screen.findByRole('alert')).toHaveTextContent(
    "Title can't be blank",
  )
})

it('renames a topic', async () => {
  mockTopics([{ id: 1, title: 'React hooks' }])
  const user = userEvent.setup()
  renderApp()

  await user.click(
    await screen.findByRole('button', { name: 'Edit React hooks' }),
  )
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

  await user.click(
    await screen.findByRole('button', { name: 'Edit React hooks' }),
  )
  await user.clear(screen.getByLabelText('Edit title'))
  await user.click(screen.getByRole('button', { name: 'Save' }))

  expect(await screen.findByRole('alert')).toHaveTextContent(
    "Title can't be blank",
  )
  expect(screen.getByLabelText('Edit title')).toBeInTheDocument()
})

it('deletes a topic', async () => {
  mockTopics([
    { id: 1, title: 'React hooks' },
    { id: 2, title: 'ActiveRecord' },
  ])
  const user = userEvent.setup()
  renderApp()

  await user.click(
    await screen.findByRole('button', { name: 'Delete React hooks' }),
  )

  await waitFor(() =>
    expect(screen.queryByText('React hooks')).not.toBeInTheDocument(),
  )
  expect(screen.getByText('ActiveRecord')).toBeInTheDocument()
})

it('shows an error when deleting an unknown topic', async () => {
  mockTopics([{ id: 1, title: 'React hooks' }])
  server.use(
    http.delete(
      '/api/topics/:id',
      () => new HttpResponse(null, { status: 404 }),
    ),
  )
  const user = userEvent.setup()
  renderApp()

  await user.click(
    await screen.findByRole('button', { name: 'Delete React hooks' }),
  )

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Could not delete topic',
  )
  expect(screen.getByText('React hooks')).toBeInTheDocument()
})

it('shows cached topics immediately when returning from a detail page', async () => {
  mockTopics([{ id: 1, title: 'React hooks' }])
  renderApp()
  const user = userEvent.setup()

  await user.click(
    await screen.findByRole('link', { name: 'View React hooks' }),
  )
  await screen.findByRole('heading', { level: 2, name: 'React hooks' })
  server.use(
    http.get('/api/topics', async () => {
      await delay(200)
      return HttpResponse.json([{ id: 1, title: 'React hooks' }])
    }),
  )
  await user.click(screen.getByRole('link', { name: '← Back to topics' }))

  expect(screen.queryByText('Loading topics…')).not.toBeInTheDocument()
  expect(screen.getByText('React hooks')).toBeInTheDocument()
})

it('searches topics by title or note text', async () => {
  mockTopics(
    [
      { id: 1, title: 'React hooks' },
      { id: 2, title: 'ActiveRecord' },
      { id: 3, title: 'Testing' },
    ],
    { 3: [{ id: 1, question: 'What is a hook?', answer: 'A function' }] },
  )
  const user = userEvent.setup()
  renderApp()
  await screen.findByText('React hooks')

  await user.type(screen.getByLabelText('Search topics'), 'hook')

  await waitFor(() =>
    expect(screen.queryByText('ActiveRecord')).not.toBeInTheDocument(),
  )
  expect(screen.getByText('React hooks')).toBeInTheDocument()
  expect(screen.getByText('Testing')).toBeInTheDocument()
})

it('shows an empty-result state when nothing matches, and recovers on clear', async () => {
  mockTopics([{ id: 1, title: 'React hooks' }])
  const user = userEvent.setup()
  renderApp()
  await screen.findByText('React hooks')

  await user.type(screen.getByLabelText('Search topics'), 'zzz')

  expect(await screen.findByText('No topics match “zzz”')).toBeInTheDocument()
  await user.clear(screen.getByLabelText('Search topics'))
  expect(await screen.findByText('React hooks')).toBeInTheDocument()
  expect(screen.queryByText(/No topics match/)).not.toBeInTheDocument()
})

it('shows the matching note under a topic that matched through a note', async () => {
  mockTopics(
    [
      { id: 1, title: 'Mountain' },
      { id: 2, title: 'Tall trees' },
    ],
    {
      1: [
        { id: 1, question: 'Height?', answer: 'Super tall' },
        { id: 2, question: 'Is it tall?', answer: 'Yes' },
      ],
    },
  )
  const user = userEvent.setup()
  renderApp()
  await screen.findByText('Mountain')

  await user.type(screen.getByLabelText('Search topics'), 'tall')

  const mountain = (await screen.findByText('Mountain')).closest('li')!
  await waitFor(() => expect(mountain).toHaveTextContent('Height?'))
  expect(mountain).toHaveTextContent('Super tall')
  expect(mountain).toHaveTextContent('2 matching notes')
  expect(screen.getByText('tall', { selector: 'mark' })).toBeInTheDocument()
  const trees = screen.getByText('Tall trees').closest('li')!
  expect(trees).not.toHaveTextContent(/matching note/)
})

it('hides the matching note once the search is cleared', async () => {
  mockTopics([{ id: 1, title: 'Mountain' }], {
    1: [{ id: 1, question: 'Height?', answer: 'Super tall' }],
  })
  const user = userEvent.setup()
  renderApp()
  await screen.findByText('Mountain')

  await user.type(screen.getByLabelText('Search topics'), 'tall')
  await screen.findByText('Height?', { exact: false })
  await user.clear(screen.getByLabelText('Search topics'))

  await waitFor(() =>
    expect(screen.queryByText(/Height\?/)).not.toBeInTheDocument(),
  )
})

it('says "1 matching note" for a single match', async () => {
  mockTopics([{ id: 1, title: 'Mountain' }], {
    1: [{ id: 1, question: 'Height?', answer: 'Super tall' }],
  })
  const user = userEvent.setup()
  renderApp()
  await screen.findByText('Mountain')

  await user.type(screen.getByLabelText('Search topics'), 'tall')

  expect(await screen.findByText('1 matching note')).toBeInTheDocument()
})

const many = (n: number) =>
  Array.from({ length: n }, (_, i) => ({
    id: i + 1,
    title: `Topic ${String(i + 1).padStart(2, '0')}`,
  }))

it('pages through topics with Previous and Next', async () => {
  mockTopics(many(25))
  const user = userEvent.setup()
  renderApp()

  expect(await screen.findByText('Topic 01')).toBeInTheDocument()
  expect(screen.getByText('Topic 10')).toBeInTheDocument()
  expect(screen.queryByText('Topic 11')).not.toBeInTheDocument()
  expect(screen.getByText('Page 1 of 3')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled()

  await user.click(screen.getByRole('button', { name: 'Next' }))

  expect(await screen.findByText('Topic 11')).toBeInTheDocument()
  expect(screen.queryByText('Topic 01')).not.toBeInTheDocument()
  expect(screen.getByText('Page 2 of 3')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Next' }))
  expect(await screen.findByText('Topic 25')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled()

  await user.click(screen.getByRole('button', { name: 'Previous' }))
  expect(await screen.findByText('Page 2 of 3')).toBeInTheDocument()
})

it('hides paging controls when everything fits on one page', async () => {
  mockTopics(many(3))
  renderApp()

  await screen.findByText('Topic 03')

  expect(screen.queryByRole('button', { name: 'Next' })).not.toBeInTheDocument()
})

it('returns to page 1 when the search changes', async () => {
  mockTopics(many(25))
  const user = userEvent.setup()
  renderApp()

  await user.click(await screen.findByRole('button', { name: 'Next' }))
  await screen.findByText('Topic 11')
  await user.type(screen.getByLabelText('Search topics'), 'Topic 0')

  expect(await screen.findByText('Topic 01')).toBeInTheDocument()
  expect(screen.queryByText(/^Page /)).not.toBeInTheDocument()
})

it('updates the page count and page contents after adding a topic', async () => {
  mockTopics(many(10))
  const user = userEvent.setup()
  renderApp()

  await user.type(await screen.findByLabelText('Title'), 'Extra')
  await user.click(screen.getByRole('button', { name: 'Add topic' }))

  expect(await screen.findByText('Page 1 of 2')).toBeInTheDocument()
  expect(screen.queryByText('Extra')).not.toBeInTheDocument()
  expect(screen.getAllByRole('listitem')).toHaveLength(10)
})

it('steps back when deleting the last topic of the last page', async () => {
  mockTopics(many(11))
  const user = userEvent.setup()
  renderApp()

  await user.click(await screen.findByRole('button', { name: 'Next' }))
  await user.click(
    await screen.findByRole('button', { name: 'Delete Topic 11' }),
  )

  expect(await screen.findByText('Topic 01')).toBeInTheDocument()
  await waitFor(() =>
    expect(screen.queryByText(/^Page /)).not.toBeInTheDocument(),
  )
  expect(screen.getAllByRole('listitem')).toHaveLength(10)
})
