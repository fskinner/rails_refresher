import { type Result, request } from './request'
import { useApiQuery } from './useApiQuery'

// A REST collection at `url` (list, POST, PATCH /:id, DELETE /:id). `resource`
// is the request body key and the noun in error messages. Mutations patch the
// cached list and return an error message to show, or ok.
export function useCollection<T extends { id: number }, Attrs = Omit<T, 'id'>>(
  url: string,
  resource: string,
) {
  const { data, setData, status } = useApiQuery<T[]>(url)

  async function create(attrs: Attrs): Promise<Result> {
    const result = await request<T>(url, {
      method: 'POST',
      body: { [resource]: attrs },
      failure: `Could not create ${resource}`,
    })
    if ('error' in result) return { error: result.error }
    setData((prev) => [...(prev ?? []), result.data])
    return { ok: true }
  }

  async function update(id: number, attrs: Attrs): Promise<Result> {
    const result = await request<T>(`${url}/${id}`, {
      method: 'PATCH',
      body: { [resource]: attrs },
      failure: `Could not update ${resource}`,
    })
    if ('error' in result) return { error: result.error }
    const updated = result.data
    setData((prev) => (prev ?? []).map((i) => (i.id === id ? updated : i)))
    return { ok: true }
  }

  async function remove(id: number): Promise<Result> {
    const result = await request<undefined>(`${url}/${id}`, {
      method: 'DELETE',
      failure: `Could not delete ${resource}`,
    })
    if ('error' in result) return { error: result.error }
    setData((prev) => (prev ?? []).filter((i) => i.id !== id))
    return { ok: true }
  }

  return { items: data ?? [], status, create, update, remove }
}
