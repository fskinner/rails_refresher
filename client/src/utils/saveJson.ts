import { apiFetch } from '../auth/session'
import { formatErrors } from '../topics/types'

// POSTs/PATCHes a JSON body. Returns the parsed response, or an error
// message to show (server validation errors, else `failure`).
export async function saveJson<T>(
  url: string,
  method: 'POST' | 'PATCH',
  body: unknown,
  failure: string,
): Promise<{ data: T } | { error: string }> {
  try {
    const res = await apiFetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (res.status === 422) {
      const { errors } = (await res.json()) as {
        errors: Record<string, string[]>
      }
      return { error: formatErrors(errors) }
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return { data: (await res.json()) as T }
  } catch {
    return { error: failure }
  }
}
