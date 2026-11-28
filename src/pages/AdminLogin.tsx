import { useState, type FormEvent } from 'react'
import { LockKeyhole, ShieldCheck } from 'lucide-react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function AdminLogin() {
  const { signIn, isOwner, loading } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#101116] text-white">
        Checking authentication...
      </div>
    )
  }

  if (isOwner) {
    return <Navigate to="/admin" replace />
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      await signIn(email.trim(), password)
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to sign in. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#101116] px-5">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#171820] p-8 shadow-2xl">
        <div className="mb-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#d5a85c]/10 text-[#d5a85c]">
            <ShieldCheck size={32} />
          </div>

          <h1 className="mt-5 text-2xl font-bold text-white">
            Portfolio Admin
          </h1>

          <p className="mt-2 text-sm text-gray-400">
            Sign in to manage your website
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="email" className="mb-2 block text-sm text-gray-300">
              Email Address
            </label>

            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter your email"
              autoComplete="username"
              required
              className="w-full rounded-lg border border-white/10 bg-[#101116] px-4 py-3 text-white outline-none focus:border-[#d5a85c]"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-2 block text-sm text-gray-300">
              Password
            </label>

            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
              className="w-full rounded-lg border border-white/10 bg-[#101116] px-4 py-3 text-white outline-none focus:border-[#d5a85c]"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#d5a85c] px-5 py-3 font-semibold text-[#101116] transition hover:bg-[#e4b96f] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <LockKeyhole size={18} />
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <Link
          to="/"
          className="mt-7 block text-center text-sm text-gray-400 hover:text-[#d5a85c]"
        >
          Back to portfolio
        </Link>
      </div>
    </main>
  )
}