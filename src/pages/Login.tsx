import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import { fetchMyBusiness } from '@/services/businesses'

const inputClass = 'w-full rounded-lg border border-white/15 bg-transparent px-3 py-2 text-sm outline-none focus:border-[#c6f432]'

export default function Login() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await signIn(email, password)

      const { data: auth } = await supabase.auth.getUser()
      if (!auth.user) throw new Error('no session')

      const { data: miraAdmin } = await supabase
        .from('mira_admins')
        .select('user_id')
        .eq('user_id', auth.user.id)
        .maybeSingle()

      if (miraAdmin) {
        navigate('/mira-admin')
        return
      }

      const business = await fetchMyBusiness()
      if (business) {
        navigate('/admin')
        return
      }

      navigate('/register')
    } catch {
      setError('Incorrect email or password.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0b140f] px-5 text-[#e8e8e6]">
      <form onSubmit={handleSubmit} className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#151d19] p-8">
        <h1 className="font-display text-2xl">Sign in</h1>
        <p className="mt-1 text-sm text-white/50">MIRA account</p>

        <div className="mt-6 space-y-4">
          <div>
            <label htmlFor="login-email" className="mb-1 block text-sm text-white/60">Email</label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="login-password" className="mb-1 block text-sm text-white/60">Password</label>
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        {error && <p role="alert" className="mt-4 text-sm text-red-400">{error}</p>}

        <button
          type="submit"
          disabled={busy}
          className="mt-6 w-full rounded-lg bg-[#c6f432] py-2.5 text-sm font-semibold text-black hover:bg-[#d6ff52] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c6f432] disabled:opacity-50"
        >
          {busy ? 'Signing in...' : 'Sign in'}
        </button>

        <p className="mt-5 text-center text-sm text-white/50">
          Don't have a store yet?{' '}
          <Link to="/register" className="text-[#c6f432] hover:underline">Start your free store</Link>
        </p>
      </form>
    </div>
  )
}
