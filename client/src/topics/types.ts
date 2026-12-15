export type Topic = { id: number; title: string }
export type Note = { id: number; question: string; answer: string }
export type Status = 'loading' | 'error' | 'ready'

export function formatErrors(errors: Record<string, string[]>) {
  return Object.entries(errors)
    .flatMap(([field, msgs]) =>
      msgs.map((m) => `${field.charAt(0).toUpperCase()}${field.slice(1)} ${m}`),
    )
    .join(', ')
}
