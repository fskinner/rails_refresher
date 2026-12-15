import { render, screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { expect, it } from 'vitest'
import App from './App'
import { server } from './test/server'

it('renders the message from the API as a heading', async () => {
  server.use(
    http.get('/api/hello', () => HttpResponse.json({ message: 'fskinner study' })),
  )

  render(<App />)

  expect(
    await screen.findByRole('heading', { level: 1, name: 'fskinner study' }),
  ).toBeInTheDocument()
})
