// Wraps case-insensitive occurrences of `query` in <mark>.
export default function Highlight({
  text,
  query,
}: {
  text: string
  query: string
}) {
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  if (!escaped) return <>{text}</>
  const parts = text.split(new RegExp(`(${escaped})`, 'i'))
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <mark key={i} className="rounded bg-cobalt/15 px-0.5 text-ink">
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  )
}
