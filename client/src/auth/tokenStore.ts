// The token in localStorage is the single source of truth for a Session.
// `subscribe` lets React read it through useSyncExternalStore.
const KEY = 'token'
const listeners = new Set<() => void>()

export const getToken = () => localStorage.getItem(KEY)

export function setToken(token: string) {
  localStorage.setItem(KEY, token)
  listeners.forEach((l) => l())
}

export function clearToken() {
  localStorage.removeItem(KEY)
  listeners.forEach((l) => l())
}

export function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
