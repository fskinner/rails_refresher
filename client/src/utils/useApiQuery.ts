import { useQuery, useQueryClient } from '@tanstack/react-query'
import type { Status } from '../topics/types'
import { getRequest } from './request'

// GET JSON via React Query, keyed by url. Cached across navigation (shown
// instantly, refetched in the background); concurrent callers share one
// request. `setData` patches the cache after a mutation. `total` is the
// list's X-Total-Count, if the API sent one.
export function useApiQuery<T>(url: string) {
  const queryClient = useQueryClient()
  const { data: cached, isError } = useQuery({
    queryKey: [url],
    retry: false,
    queryFn: async () => {
      const result = await getRequest<T>(url)
      if ('error' in result) throw new Error(result.error)
      return { data: result.data, total: result.total }
    },
  })
  const data = cached?.data

  const status: Status =
    data !== undefined ? 'ready' : isError ? 'error' : 'loading'

  return {
    data: data ?? null,
    total: cached?.total,
    setData: (update: (prev: T | undefined) => T) =>
      queryClient.setQueryData<{ data: T; total?: number }>([url], (prev) => ({
        data: update(prev?.data),
        total: prev?.total,
      })),
    status,
  }
}
