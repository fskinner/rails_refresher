import { useQueryClient } from '@tanstack/react-query'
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
// lists `?q=<search>`; mutations patch that filtered list's cache entry. With
// `page` (1-based) the list is `?page=&size=` and `pages` is the page count;
// mutations then refetch the lists rather than patch them.
export function useCollection<T extends { id: number }, Attrs = Omit<T, 'id'>>(
  url: string,
  resource: string,
  search = '',
  paging?: { page: number; size: number },
) {
  const q = search.trim()
  const query = new URLSearchParams()
  if (q) query.set('q', q)
  if (paging) {
    query.set('page', String(paging.page))
    query.set('size', String(paging.size))
  }
  const listUrl = query.size ? `${url}?${query}` : url
  const { data, total, setData, status } = useApiQuery<T[]>(listUrl)
  const queryClient = useQueryClient()
  // Paged lists: a mutation changes the total and shifts rows across pages, so
  // refetch every cached list under `url` instead of patching one page.
  const refetchLists = () =>
    queryClient.invalidateQueries({
      predicate: ({ queryKey: [key] }) =>
        typeof key === 'string' && (key === url || key.startsWith(`${url}?`)),
    })
  const pages = paging && total ? Math.ceil(total / paging.size) : 1

  async function create(attrs: Attrs): Promise<Result> {
    const result = await postRequest<T>(
      url,
      { [resource]: attrs },
      `Could not create ${resource}`,
    )
    if ('error' in result) return { error: result.error }
    if (paging) await refetchLists()
    else setData((prev) => [...(prev ?? []), result.data])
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
    if (paging) await refetchLists()
    return { ok: true }
  }

  return { items: data ?? [], status, pages, create, update, remove }
}
