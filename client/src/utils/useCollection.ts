import { apiFetch } from '../auth/session'
import { formatErrors } from '../topics/types'
import { useApiQuery } from './useApiQuery'

type Result = { error: string } | { ok: true }

// A REST collection at `url` (list, POST, PATCH /:id, DELETE /:id). `resource`
// is the request body key and the noun in error messages. Mutations patch the
// cached list and return an error message to show, or ok.
export function useCollection<T extends { id: number }, Attrs = Omit<T, 'id'>>(
  url: string,
  resource: string,
) {
  const { data, setData, status } = useApiQuery<T[]>(url)

  async function save(
    method: 'POST' | 'PATCH',
    target: string,
    attrs: Attrs,
    failure: string,
  ): Promise<{ data: T } | { error: string }> {
    try {
      const res = await apiFetch(target, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [resource]: attrs }),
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

  async function create(attrs: Attrs): Promise<Result> {
    const result = await save(
      'POST',
      url,
      attrs,
      `Could not create ${resource}`,
    )
    if ('error' in result) return result
    setData((prev) => [...(prev ?? []), result.data])
    return { ok: true }
  }

  async function update(id: number, attrs: Attrs): Promise<Result> {
    const result = await save(
      'PATCH',
      `${url}/${id}`,
      attrs,
      `Could not update ${resource}`,
    )
    if ('error' in result) return result
    const updated = result.data
    setData((prev) => (prev ?? []).map((i) => (i.id === id ? updated : i)))
    return { ok: true }
  }

  async function remove(id: number): Promise<Result> {
    try {
      const res = await apiFetch(`${url}/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      setData((prev) => (prev ?? []).filter((i) => i.id !== id))
      return { ok: true }
    } catch {
      return { error: `Could not delete ${resource}` }
    }
  }

  return { items: data ?? [], status, create, update, remove }
}
