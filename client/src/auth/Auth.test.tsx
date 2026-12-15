import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse, delay, http } from 'msw'
import { expect, it } from 'vitest'
import { mockAuth, mockTopics, renderApp } from '../test/helpers'
import { server } from '../test/server'

async function fillAndSubmit(
  button: string,
  email = 'me@example.com',
  password = 'secret123',
) {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('Email'), email)
  await user.type(screen.getByLabelText('Password'), password)
  await user.click(screen.getByRole('button', { name: button }))
}

it('redirects to sign-in when there is no token', async () => {
  mockTopics()

  renderApp('/', { signedIn: false })

  expect(
    await screen.findByRole('button', { name: 'Sign in' }),
  ).toBeInTheDocument()
})

it('signs in, stores the token and shows the topics', async () => {
  mockTopics([{ id: 1, title: 'React hooks' }])
  mockAuth()
  renderApp('/', { signedIn: false })

  await screen.findByRole('button', { name: 'Sign in' })
  await fillAndSubmit('Sign in')

  expect(await screen.findByText('React hooks')).toBeInTheDocument()
  expect(localStorage.getItem('token')).toBe('issued-token')
})

it('shows an error for bad credentials and stays signed out', async () => {
  mockTopics()
  mockAuth()
  renderApp('/', { signedIn: false })

  await screen.findByRole('button', { name: 'Sign in' })
  await fillAndSubmit('Sign in', 'me@example.com', 'wrong')

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Invalid email or password',
  )
  expect(localStorage.getItem('token')).toBeNull()
})

it('signs up and lands on the topics', async () => {
  mockTopics([{ id: 1, title: 'React hooks' }])
  mockAuth()
  renderApp('/sign-up', { signedIn: false })

  await fillAndSubmit('Sign up', 'new@example.com')

  expect(await screen.findByText('React hooks')).toBeInTheDocument()
  expect(localStorage.getItem('token')).toBe('issued-token')
})

it('shows validation errors on sign-up', async () => {
  mockTopics()
  mockAuth()
  renderApp('/sign-up', { signedIn: false })

  await fillAndSubmit('Sign up')

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Email has already been taken',
  )
})

it('signs out: clears the token and returns to sign-in', async () => {
  mockTopics([{ id: 1, title: 'React hooks' }])
  renderApp()
  await screen.findByText('React hooks')

  await userEvent.click(screen.getByRole('button', { name: 'Sign out' }))

  expect(
    await screen.findByRole('button', { name: 'Sign in' }),
  ).toBeInTheDocument()
  expect(localStorage.getItem('token')).toBeNull()
})

it('sends the token as a Bearer header', async () => {
  let header: string | null = null
  mockTopics()
  server.use(
    http.get('/api/topics', ({ request }) => {
      header = request.headers.get('Authorization')
      return HttpResponse.json([])
    }),
  )

  renderApp()

  await waitFor(() => expect(header).toBe('Bearer test-token'))
})

it('clears the token and redirects to sign-in on a 401', async () => {
  mockTopics()
  server.use(
    http.get('/api/topics', () => new HttpResponse(null, { status: 401 })),
  )

  renderApp()

  expect(
    await screen.findByRole('button', { name: 'Sign in' }),
  ).toBeInTheDocument()
  expect(localStorage.getItem('token')).toBeNull()
})

it('drops cached data on sign out so the next sign-in starts fresh', async () => {
  mockTopics([{ id: 1, title: 'React hooks' }])
  mockAuth()
  renderApp()
  const user = userEvent.setup()

  await screen.findByText('React hooks')
  await user.click(screen.getByRole('button', { name: 'Sign out' }))
  await screen.findByRole('button', { name: 'Sign in' })
  server.use(
    http.get('/api/topics', async () => {
      await delay(200)
      return HttpResponse.json([{ id: 1, title: 'React hooks' }])
    }),
  )
  await fillAndSubmit('Sign in')

  expect(await screen.findByText('Loading topics…')).toBeInTheDocument()
  expect(screen.queryByText('React hooks')).not.toBeInTheDocument()
})
