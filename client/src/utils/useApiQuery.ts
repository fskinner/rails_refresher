import { useQuery, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '../auth/session'
import type { Status } from '../topics/types'

// GET JSON via React Query, keyed by url. Cached across navigation (shown
// instantly, refetched in the background); concurrent callers share one
// request. `setData` patches the cache after a mutation.
export function useApiQuery<T>(url: string) {
  const queryClient = useQueryClient()
  const { data, isError } = useQuery({
    queryKey: [url],
    retry: false,
    queryFn: async () => {
      const res = await apiFetch(url)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return (await res.json()) as T
    },
  })

  const status: Status =
    data !== undefined ? 'ready' : isError ? 'error' : 'loading'

  return {
    data: data ?? null,
    setData: (update: (prev: T | undefined) => T) =>
      queryClient.setQueryData<T>([url], update),
    status,
  }
}
