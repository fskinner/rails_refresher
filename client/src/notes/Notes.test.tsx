import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { mockTopics, renderApp } from '../test/helpers'

const topics = [{ id: 1, title: 'React hooks' }]
const notes = {
  1: [{ id: 10, question: 'What is useEffect?', answer: 'A side-effect hook' }],
}

it('shows a topic’s notes on the detail page', async () => {
  mockTopics(topics, notes)
  renderApp('/topics/1')

  expect(await screen.findByText('What is useEffect?')).toBeInTheDocument()
  expect(screen.getByText('A side-effect hook')).toBeInTheDocument()
})

it('adds a note', async () => {
  mockTopics(topics)
  const user = userEvent.setup()
  renderApp('/topics/1')

  await user.type(await screen.findByLabelText('Question'), 'What is JSX?')
  await user.type(
    screen.getByLabelText('Answer'),
    'Syntax sugar for createElement',
  )
  await user.click(screen.getByRole('button', { name: 'Add note' }))

  expect(await screen.findByText('What is JSX?')).toBeInTheDocument()
  expect(screen.getByText('Syntax sugar for createElement')).toBeInTheDocument()
  expect(screen.getByLabelText('Question')).toHaveValue('')
  expect(screen.getByLabelText('Answer')).toHaveValue('')
})

it('shows validation errors when adding a blank note', async () => {
  mockTopics(topics)
  const user = userEvent.setup()
  renderApp('/topics/1')

  await user.click(await screen.findByRole('button', { name: 'Add note' }))

  expect(await screen.findByRole('alert')).toHaveTextContent(
    "Question can't be blank, Answer can't be blank",
  )
})

it('edits a note', async () => {
  mockTopics(topics, notes)
  const user = userEvent.setup()
  renderApp('/topics/1')

  await user.click(
    await screen.findByRole('button', { name: 'Edit What is useEffect?' }),
  )
  const answer = screen.getByLabelText('Edit answer')
  await user.clear(answer)
  await user.type(answer, 'Runs after render')
  await user.click(screen.getByRole('button', { name: 'Save' }))

  expect(await screen.findByText('Runs after render')).toBeInTheDocument()
  expect(screen.queryByText('A side-effect hook')).not.toBeInTheDocument()
  expect(screen.queryByLabelText('Edit answer')).not.toBeInTheDocument()
})

it('shows validation errors when saving a blank edit and keeps editing', async () => {
  mockTopics(topics, notes)
  const user = userEvent.setup()
  renderApp('/topics/1')

  await user.click(
    await screen.findByRole('button', { name: 'Edit What is useEffect?' }),
  )
  await user.clear(screen.getByLabelText('Edit question'))
  await user.click(screen.getByRole('button', { name: 'Save' }))

  expect(await screen.findByRole('alert')).toHaveTextContent(
    "Question can't be blank",
  )
  expect(screen.getByLabelText('Edit question')).toBeInTheDocument()
})

it('cancels an edit', async () => {
  mockTopics(topics, notes)
  const user = userEvent.setup()
  renderApp('/topics/1')

  await user.click(
    await screen.findByRole('button', { name: 'Edit What is useEffect?' }),
  )
  await user.click(screen.getByRole('button', { name: 'Cancel' }))

  expect(screen.queryByLabelText('Edit question')).not.toBeInTheDocument()
  expect(screen.getByText('What is useEffect?')).toBeInTheDocument()
})

it('deletes a note', async () => {
  mockTopics(topics, notes)
  const user = userEvent.setup()
  renderApp('/topics/1')

  await user.click(
    await screen.findByRole('button', { name: 'Delete What is useEffect?' }),
  )

  expect(screen.queryByText('What is useEffect?')).not.toBeInTheDocument()
  expect(await screen.findByText('No notes yet')).toBeInTheDocument()
})
