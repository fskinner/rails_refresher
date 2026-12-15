import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useSyncExternalStore } from 'react'
import { formatErrors } from '../topics/types'

// A Session is the User's signed-in period. localStorage holds the token and
// is the single source of truth; React reads it through `useSession`.
const KEY = 'token'
const listeners = new Set<() => void>()

const getToken = () => localStorage.getItem(KEY)

function setToken(token: string) {
  localStorage.setItem(KEY, token)
  listeners.forEach((l) => l())
}

function endSession() {
  localStorage.removeItem(KEY)
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

const copy = {
  'sign-in': { url: '/api/sign_in', failure: 'Could not sign in' },
  'sign-up': { url: '/api/sign_up', failure: 'Could not sign up' },
}

async function signIn(
  mode: keyof typeof copy,
  email: string,
  password: string,
): Promise<{ error: string } | { ok: true }> {
  const { url, failure } = copy[mode]
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user: { email, password } }),
    })
    if (res.status === 401) return { error: 'Invalid email or password' }
    if (res.status === 422) {
      const { errors } = (await res.json()) as {
        errors: Record<string, string[]>
      }
      return { error: formatErrors(errors) }
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const { token } = (await res.json()) as { token: string }
    setToken(token)
    return { ok: true }
  } catch {
    return { error: failure }
  }
}

// Signed-in state plus sign-in/out. Any signed-in -> signed-out transition
// (explicit, or a 401 from `apiFetch`) also clears the query cache.
export function useSession() {
  const queryClient = useQueryClient()
  const signedIn = useSyncExternalStore(subscribe, () => getToken() !== null)
  const wasSignedIn = useRef(signedIn)

  useEffect(() => {
    if (wasSignedIn.current && !signedIn) queryClient.clear()
    wasSignedIn.current = signedIn
  }, [signedIn, queryClient])

  return { signedIn, signIn, signOut: endSession }
}

// fetch + Bearer header. A 401 ends the Session; the response is still
// returned so callers' error paths run.
export async function apiFetch(url: string, init: RequestInit = {}) {
  const token = getToken()
  const headers = new Headers(init.headers)
  if (token) headers.set('Authorization', `Bearer ${token}`)
  const res = await fetch(url, { ...init, headers })
  if (res.status === 401 && token) endSession()
  return res
}
