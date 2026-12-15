import {
  type Result,
  deleteRequest,
  patchRequest,
  postRequest,
} from './request'
import { useApiQuery } from './useApiQuery'

// A REST collection at `url` (list, POST, PATCH /:id, DELETE /:id). `resource`
// is the request body key and the noun in error messages. Mutations patch the
// cached list and return an error message to show, or ok. A non-blank `search`
// lists `?q=<search>`; mutations patch that filtered list's cache entry.
export function useCollection<T extends { id: number }, Attrs = Omit<T, 'id'>>(
  url: string,
  resource: string,
  search = '',
) {
  const q = search.trim()
  const listUrl = q ? `${url}?q=${encodeURIComponent(q)}` : url
  const { data, setData, status } = useApiQuery<T[]>(listUrl)

  async function create(attrs: Attrs): Promise<Result> {
    const result = await postRequest<T>(
      url,
      { [resource]: attrs },
      `Could not create ${resource}`,
    )
    if ('error' in result) return { error: result.error }
    setData((prev) => [...(prev ?? []), result.data])
    return { ok: true }
  }

  async function update(id: number, attrs: Attrs): Promise<Result> {
    const result = await patchRequest<T>(
      `${url}/${id}`,
      { [resource]: attrs },
      `Could not update ${resource}`,
    )
    if ('error' in result) return { error: result.error }
    const updated = result.data
    setData((prev) => (prev ?? []).map((i) => (i.id === id ? updated : i)))
    return { ok: true }
  }

  async function remove(id: number): Promise<Result> {
    const result = await deleteRequest(
      `${url}/${id}`,
      `Could not delete ${resource}`,
    )
    if ('error' in result) return { error: result.error }
    setData((prev) => (prev ?? []).filter((i) => i.id !== id))
    return { ok: true }
  }

  return { items: data ?? [], status, create, update, remove }
}
