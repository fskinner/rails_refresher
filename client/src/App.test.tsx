import { screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { mockTopics, renderApp } from './test/helpers'

it('renders the message from the API as a heading', async () => {
  mockTopics()

  renderApp()

  expect(
    await screen.findByRole('heading', { level: 1, name: 'fskinner study' }),
  ).toBeInTheDocument()
})
