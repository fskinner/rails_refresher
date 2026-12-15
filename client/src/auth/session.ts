import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useSyncExternalStore } from 'react'
import { type Result, request } from '../utils/request'
import { clearToken, getToken, setToken, subscribe } from './tokenStore'

const copy = {
  'sign-in': { url: '/api/sign_in', failure: 'Could not sign in' },
  'sign-up': { url: '/api/sign_up', failure: 'Could not sign up' },
}

async function signIn(
  mode: keyof typeof copy,
  email: string,
  password: string,
): Promise<Result> {
  const { url, failure } = copy[mode]
  const result = await request<{ token: string }>(url, {
    method: 'POST',
    body: { user: { email, password } },
    failure,
  })
  if ('error' in result) {
    return result.status === 401
      ? { error: 'Invalid email or password' }
      : { error: result.error }
  }
  setToken(result.data.token)
  return { ok: true }
}

// Signed-in state plus sign-in/out. Any signed-in -> signed-out transition
// (explicit, or a 401 from `request`) also clears the query cache.
export function useSession() {
  const queryClient = useQueryClient()
  const signedIn = useSyncExternalStore(subscribe, () => getToken() !== null)
  const wasSignedIn = useRef(signedIn)

  useEffect(() => {
    if (wasSignedIn.current && !signedIn) queryClient.clear()
    wasSignedIn.current = signedIn
  }, [signedIn, queryClient])

  return { signedIn, signIn, signOut: clearToken }
}
