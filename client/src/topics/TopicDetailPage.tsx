import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import type { Status, Topic } from "./types";

export default function TopicDetailPage() {
  const { id } = useParams();
  return <TopicDetail key={id} id={id!} />;
}

// Keyed by id so navigating between topics remounts with fresh loading state.
function TopicDetail({ id }: { id: string }) {
  const [topic, setTopic] = useState<Topic | null>(null);
  const [status, setStatus] = useState<Status>("loading");

  useEffect(() => {
    let ignore = false;
    fetch(`/api/topics/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<Topic>;
      })
      .then((data) => {
        if (ignore) return;
        setTopic(data);
        setStatus("ready");
      })
      .catch(() => {
        if (!ignore) setStatus("error");
      });
    return () => {
      ignore = true;
    };
  }, [id]);

  return (
    <section className="mt-8">
      <Link to="/">← Back to topics</Link>
      {status === "loading" && <p>Loading topic…</p>}
      {status === "error" && <p role="alert">Could not load topic</p>}
      {status === "ready" && topic && (
        <h2 className="text-2xl font-semibold">{topic.title}</h2>
      )}
    </section>
  );
}
