import { Link, useParams } from 'react-router'
import Notes from '../notes/Notes'
import type { Topic } from './types'
import { useFetch } from './useFetch'

export default function TopicDetailPage() {
  const { id } = useParams()
  return <TopicDetail key={id} id={id!} />
}

// Keyed by id so navigating between topics remounts with fresh loading state.
function TopicDetail({ id }: { id: string }) {
  const { data: topic, status } = useFetch<Topic>(`/api/topics/${id}`)

  return (
    <section className="mt-8">
      <Link to="/">← Back to topics</Link>
      {status === 'loading' && <p>Loading topic…</p>}
      {status === 'error' && <p role="alert">Could not load topic</p>}
      {status === 'ready' && topic && (
        <>
          <h2 className="text-2xl font-semibold">{topic.title}</h2>
          <Notes topicId={id} />
        </>
      )}
    </section>
  )
}
