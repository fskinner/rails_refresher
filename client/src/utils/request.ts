import { clearToken, getToken } from '../auth/tokenStore'
import { formatErrors } from '../topics/types'

export type Result = { error: string } | { ok: true }
// `total` is the X-Total-Count header of a paginated list, when sent.
export type Reply<T> =
  { data: T; total?: number } | { error: string; status: number }

const DEFAULT_FAILURE = 'Request failed'

// Shared by every request below. Adds the Bearer token when there is one; a
// 401 on a token'd request ends the Session. Resolves to undefined on a
// network failure.
async function send(
  url: string,
  init: RequestInit,
): Promise<Response | undefined> {
  const token = getToken()
  const headers = new Headers(init.headers)
  if (token) headers.set('Authorization', `Bearer ${token}`)
  try {
    const res = await fetch(url, { ...init, headers })
    if (res.status === 401 && token) clearToken()
    return res
  } catch {
    return undefined
  }
}

// Never throws: anything not ok (or a network failure, status 0) yields
// `failure`.
async function parseResponse<T>(
  res: Response | undefined,
  failure: string,
): Promise<Reply<T>> {
  if (!res) return { error: failure, status: 0 }
  if (!res.ok) return { error: failure, status: res.status }
  try {
    const total = res.headers.get('X-Total-Count')
    return {
      data: (await res.json()) as T,
      ...(total === null ? {} : { total: Number(total) }),
    }
  } catch {
    return { error: failure, status: res.status }
  }
}

export async function getRequest<T>(
  url: string,
  failure = DEFAULT_FAILURE,
): Promise<Reply<T>> {
  const res = await send(url, { method: 'GET' })
  return parseResponse<T>(res, failure)
}

// A 422 yields the formatted field errors.
export async function postRequest<T>(
  url: string,
  body: unknown,
  failure = DEFAULT_FAILURE,
): Promise<Reply<T>> {
  const res = await send(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (res?.status === 422) {
    const { errors } = (await res.json()) as {
      errors: Record<string, string[]>
    }
    return { error: formatErrors(errors), status: res.status }
  }
  return parseResponse<T>(res, failure)
}

// A 422 yields the formatted field errors.
export async function patchRequest<T>(
  url: string,
  body: unknown,
  failure = DEFAULT_FAILURE,
): Promise<Reply<T>> {
  const res = await send(url, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (res?.status === 422) {
    const { errors } = (await res.json()) as {
      errors: Record<string, string[]>
    }
    return { error: formatErrors(errors), status: res.status }
  }
  return parseResponse<T>(res, failure)
}

// A 204 yields `data: undefined`.
export async function deleteRequest(
  url: string,
  failure = DEFAULT_FAILURE,
): Promise<Reply<undefined>> {
  const res = await send(url, { method: 'DELETE' })
  if (res?.status === 204) return { data: undefined }
  return parseResponse<undefined>(res, failure)
}
