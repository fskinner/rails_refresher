import { clearToken, getToken } from '../auth/tokenStore'
import { formatErrors } from '../topics/types'

export type Result = { error: string } | { ok: true }
export type Reply<T> = { data: T } | { error: string; status: number }

// JSON request to the API. Adds the Bearer token when there is one; a 401
// on a token'd request ends the Session. Never throws: a 422 yields the
// formatted field errors, anything else not ok (or a network failure,
// status 0) yields `failure`. A 204 yields `data: undefined`.
export async function request<T>(
  url: string,
  {
    method = 'GET',
    body,
    failure = 'Request failed',
  }: { method?: string; body?: unknown; failure?: string } = {},
): Promise<Reply<T>> {
  const token = getToken()
  const headers = new Headers()
  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (body !== undefined) headers.set('Content-Type', 'application/json')
  try {
    const res = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    if (res.status === 401 && token) clearToken()
    if (res.status === 422) {
      const { errors } = (await res.json()) as {
        errors: Record<string, string[]>
      }
      return { error: formatErrors(errors), status: res.status }
    }
    if (!res.ok) return { error: failure, status: res.status }
    const data = res.status === 204 ? undefined : await res.json()
    return { data: data as T }
  } catch {
    return { error: failure, status: 0 }
  }
}
