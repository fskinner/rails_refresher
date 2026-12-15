import { type Dispatch, type SetStateAction, useEffect, useState } from 'react'
import { apiFetch } from '../auth/token'
import type { Status } from './types'

// Fetches JSON on mount / url change. Cleanup drops a stale response so a
// slow earlier request can't overwrite a newer one.
export function useFetch<T>(url: string) {
  const [data, setData] = useState<T | null>(null)
  const [status, setStatus] = useState<Status>('loading')

  useEffect(() => {
    let ignore = false
    apiFetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json() as Promise<T>
      })
      .then((json) => {
        if (ignore) return
        setData(json)
        setStatus('ready')
      })
      .catch(() => {
        if (!ignore) setStatus('error')
      })
    return () => {
      ignore = true
    }
  }, [url])

  return {
    data,
    setData: setData as Dispatch<SetStateAction<T | null>>,
    status,
  }
}
