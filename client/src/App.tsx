import { useEffect, useState } from 'react'
import { Navigate, Outlet, Route, Routes, useNavigate } from 'react-router'
import AuthForm from './auth/AuthForm'
import { clearToken, getToken, onUnauthorized, setToken } from './auth/token'
import TopicDetailPage from './topics/TopicDetailPage'
import TopicsPage from './topics/TopicsPage'

export default function App() {
  const [message, setMessage] = useState('')
  const [token, setTokenState] = useState(getToken())
  const navigate = useNavigate()

  useEffect(() => {
    fetch('/api/hello')
      .then((res) => res.json())
      .then((data: { message: string }) => setMessage(data.message))
  }, [])

  useEffect(() => onUnauthorized(() => setTokenState(null)), [])

  function signIn(newToken: string) {
    setToken(newToken)
    setTokenState(newToken)
    navigate('/')
  }

  function signOut() {
    clearToken()
    setTokenState(null)
  }

  return (
    <Routes>
      <Route
        path="/sign-in"
        element={<AuthForm mode="sign-in" onToken={signIn} />}
      />
      <Route
        path="/sign-up"
        element={<AuthForm mode="sign-up" onToken={signIn} />}
      />
      <Route
        element={
          token ? (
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
