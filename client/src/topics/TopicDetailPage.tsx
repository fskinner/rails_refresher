import { Link, useParams } from 'react-router'
import Notes from '../notes/Notes'
import { alertBox } from '../ui'
import { useApiQuery } from '../utils/useApiQuery'
import type { Topic } from './types'

export default function TopicDetailPage() {
  const { id } = useParams()
  return <TopicDetail key={id} id={id!} />
}

// Keyed by id so navigating between topics remounts with fresh loading state.
function TopicDetail({ id }: { id: string }) {
  const { data: topic, status } = useApiQuery<Topic>(`/api/topics/${id}`)

  return (
    <section>
      <Link
        to="/"
        className="text-sm font-medium text-cobalt underline-offset-4 hover:underline"
      >
        ← Back to topics
      </Link>
      {status === 'loading' && (
        <p className="mt-6 text-ink/60">Loading topic…</p>
      )}
      {status === 'error' && (
        <p role="alert" className={`mt-6 ${alertBox}`}>
          Could not load topic
        </p>
      )}
      {status === 'ready' && topic && (
        <>
          <h2 className="mt-3 font-display text-4xl font-extrabold tracking-tight">
            {topic.title}
          </h2>
          <Notes topicId={id} />
        </>
      )}
    </section>
  )
}
