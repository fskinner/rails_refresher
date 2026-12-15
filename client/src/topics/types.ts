export type Note = { id: number; question: string; answer: string }
// `matched_note` (first hit) and `matched_notes_count` only appear on search
// results.
export type Topic = {
  id: number
  title: string
  matched_note?: Note | null
  matched_notes_count?: number
}
export type Status = 'loading' | 'error' | 'ready'

export function formatErrors(errors: Record<string, string[]>) {
  return Object.entries(errors)
    .flatMap(([field, msgs]) =>
      msgs.map((m) => `${field.charAt(0).toUpperCase()}${field.slice(1)} ${m}`),
    )
    .join(', ')
}
