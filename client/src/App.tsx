import { useEffect, useState } from 'react'
import { Navigate, Outlet, Route, Routes } from 'react-router'
import AuthForm from './auth/AuthForm'
import { useSession } from './auth/session'
import TopicDetailPage from './topics/TopicDetailPage'
import TopicsPage from './topics/TopicsPage'

export default function App() {
  const [message, setMessage] = useState('')
  const { signedIn, signOut } = useSession()

  useEffect(() => {
    fetch('/api/hello')
      .then((res) => res.json())
      .then((data: { message: string }) => setMessage(data.message))
  }, [])

  return (
    <Routes>
      <Route path="/sign-in" element={<AuthForm mode="sign-in" />} />
      <Route path="/sign-up" element={<AuthForm mode="sign-up" />} />
      <Route
        element={
          signedIn ? (
            <div className="min-h-screen bg-paper text-ink">
              <header className="bg-ink text-paper">
                <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
                  <h1 className="font-display text-xl font-bold tracking-tight">
                    {message}
                  </h1>
                  <button
                    onClick={signOut}
                    className="rounded-md px-3 py-1.5 text-sm font-medium text-paper/80 transition hover:bg-paper/10 hover:text-paper focus-visible:outline-2 focus-visible:outline-highlight"
                  >
                    Sign out
                  </button>
                </div>
              </header>
              <main className="mx-auto max-w-3xl px-6 py-10">
                <Outlet />
              </main>
            </div>
          ) : (
            <Navigate to="/sign-in" replace />
          )
        }
      >
        <Route path="/" element={<TopicsPage />} />
        <Route path="/topics/:id" element={<TopicDetailPage />} />
      </Route>
    </Routes>
  )
}
