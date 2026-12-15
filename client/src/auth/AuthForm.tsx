import { type FormEvent, useState } from 'react'
import { Link } from 'react-router'
import { formatErrors } from '../topics/types'

type Props = {
  mode: 'sign-in' | 'sign-up'
  onToken: (token: string) => void
}

const copy = {
  'sign-in': {
    title: 'Sign in',
    lead: 'Pick up where you left off.',
    url: '/api/sign_in',
    switchTo: '/sign-up',
    switchText: 'Create an account',
  },
  'sign-up': {
    title: 'Sign up',
    lead: 'Start a study list for your next interview.',
    url: '/api/sign_up',
    switchTo: '/sign-in',
    switchText: 'I have an account',
  },
}

export default function AuthForm({ mode, onToken }: Props) {
  const { title, lead, url, switchTo, switchText } = copy[mode]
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
    <div className="grid min-h-screen bg-paper text-ink lg:grid-cols-[35fr_65fr]">
      <FlashCard />
      <main className="flex items-center justify-center px-6 py-12">
        <form
          onSubmit={handleSubmit}
          className="flex w-full max-w-md flex-col gap-5"
        >
          <div>
            <h2 className="font-display text-4xl font-extrabold tracking-tight">
              {title}
            </h2>
            <p className="mt-2 text-ink/70">{lead}</p>
          </div>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-lg border border-ink/20 bg-white px-3.5 py-2.5 text-base font-normal outline-none transition focus:border-cobalt focus:ring-4 focus:ring-cobalt/20"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="rounded-lg border border-ink/20 bg-white px-3.5 py-2.5 text-base font-normal outline-none transition focus:border-cobalt focus:ring-4 focus:ring-cobalt/20"
            />
          </label>
          {error && (
            <p
              role="alert"
              className="rounded-lg border border-red-300 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
            >
              {error}
            </p>
          )}
          <button
            type="submit"
            className="rounded-lg bg-cobalt px-4 py-3 font-semibold text-white transition hover:bg-cobalt-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
          >
            {title}
          </button>
          <Link
            to={switchTo}
            className="text-center text-sm font-medium text-cobalt underline-offset-4 hover:underline"
          >
            {switchText}
          </Link>
        </form>
      </main>
    </div>
  )
}

function FlashCard() {
  const [revealed, setRevealed] = useState(false)
  return (
    <aside className="flex flex-col justify-between gap-10 bg-ink px-8 py-10 text-paper sm:px-14 lg:px-10 lg:py-16">
      <p className="font-display text-xl font-bold tracking-tight">
        Study Tracker
      </p>
      <div className="max-w-md">
        <p className="mb-4 text-sm text-paper/60">Interview question</p>
        <p className="font-display text-3xl leading-[1.1] font-bold tracking-tight sm:text-5xl lg:text-4xl xl:text-5xl">
          What does the cleanup function in{' '}
          <span className="rounded bg-highlight px-1.5 text-ink">
            useEffect
          </span>{' '}
          run on?
        </p>
        <button
          type="button"
          onClick={() => setRevealed((r) => !r)}
          aria-expanded={revealed}
          className="mt-8 rounded-lg border border-paper/30 px-4 py-2 text-sm font-medium transition hover:bg-paper/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-highlight"
        >
          {revealed ? 'Hide answer' : 'Show answer'}
        </button>
        <div
          className={`grid transition-all duration-300 motion-reduce:transition-none ${revealed ? 'mt-5 grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
        >
          <p className="overflow-hidden leading-relaxed text-paper/80">
            Before the next effect runs, and when the component unmounts.
          </p>
        </div>
      </div>
      <p className="hidden text-sm text-paper/50 lg:block">
        Topics, notes, and the questions you keep missing.
      </p>
    </aside>
  )
}
