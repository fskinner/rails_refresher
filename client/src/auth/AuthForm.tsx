import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { formatErrors } from '../topics/types'

type Props = {
  mode: 'sign-in' | 'sign-up'
  onToken: (token: string) => void
}

const copy = {
  'sign-in': {
    title: 'Sign in',
    url: '/api/sign_in',
    switchTo: '/sign-up',
    switchText: 'Create an account',
  },
  'sign-up': {
    title: 'Sign up',
    url: '/api/sign_up',
    switchTo: '/sign-in',
    switchText: 'I have an account',
  },
}

export default function AuthForm({ mode, onToken }: Props) {
  const { title, url, switchTo, switchText } = copy[mode]
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user: { email, password } }),
      })
      if (res.status === 401) {
        setError('Invalid email or password')
        return
      }
      if (res.status === 422) {
        const { errors } = (await res.json()) as {
          errors: Record<string, string[]>
        }
        setError(formatErrors(errors))
        return
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const { token } = (await res.json()) as { token: string }
      onToken(token)
    } catch {
      setError(`Could not ${title.toLowerCase()}`)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-2">
      <h2 className="text-2xl font-semibold">{title}</h2>
      <label className="flex flex-col">
        Email
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="rounded border px-2 py-1"
        />
      </label>
      <label className="flex flex-col">
        Password
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="rounded border px-2 py-1"
        />
      </label>
      {error && <p role="alert">{error}</p>}
      <button type="submit" className="rounded border px-3 py-1">
        {title}
      </button>
      <Link to={switchTo} className="underline">
        {switchText}
      </Link>
    </form>
  )
}
