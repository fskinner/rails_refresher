const KEY = 'token'
const UNAUTHORIZED = 'auth:unauthorized'

export const getToken = () => localStorage.getItem(KEY)
export const setToken = (token: string) => localStorage.setItem(KEY, token)
export const clearToken = () => localStorage.removeItem(KEY)

// fetch + Bearer header. A 401 drops the token and tells the app to
// sign out; the response is still returned so callers' error paths run.
export async function apiFetch(url: string, init: RequestInit = {}) {
  const token = getToken()
  const headers = new Headers(init.headers)
  if (token) headers.set('Authorization', `Bearer ${token}`)
  const res = await fetch(url, { ...init, headers })
  if (res.status === 401 && token) {
    clearToken()
    window.dispatchEvent(new Event(UNAUTHORIZED))
  }
  return res
}

export function onUnauthorized(listener: () => void) {
  window.addEventListener(UNAUTHORIZED, listener)
  return () => window.removeEventListener(UNAUTHORIZED, listener)
}
