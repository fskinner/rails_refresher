import { useEffect, useState } from "react";
import { Route, Routes } from "react-router";
import TopicDetailPage from "./topics/TopicDetailPage";
import TopicsPage from "./topics/TopicsPage";

export default function App() {
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/hello")
      .then((res) => res.json())
      .then((data: { message: string }) => setMessage(data.message));
  }, []);

  return (
    <main className="mx-auto max-w-xl p-6">
      <h1 className="text-4xl font-bold">{message}</h1>
      <Routes>
        <Route path="/" element={<TopicsPage />} />
        <Route path="/topics/:id" element={<TopicDetailPage />} />
      </Routes>
    </main>
  );
}
