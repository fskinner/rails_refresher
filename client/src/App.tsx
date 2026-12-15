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
            <main className="mx-auto max-w-xl p-6">
              <h1 className="text-4xl font-bold">{message}</h1>
              <button onClick={signOut} className="mt-2 underline">
                Sign out
              </button>
              <Outlet />
            </main>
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
