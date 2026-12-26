import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Sparkles } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { fetchMyBusiness, registerBusiness } from '@/services/businesses'
import { activateFreeStore } from '@/services/free'
import { claimReferral } from '@/services/referrals'
import { captureReferralFromUrl, getPendingReferral, clearPendingReferral } from '@/utils/referral'
import type { Business } from '@/types'

const inputClass = 'w-full rounded-lg border border-white/15 bg-transparent px-3 py-2 text-sm outline-none focus:border-[#c6f432]'

// MIRA is free: shown wherever a new store is created.
function FreeNote({ referralCode }: { referralCode: string | null }) {
  return (
    <div className="mt-4 rounded-xl border border-[#c6f432]/30 bg-[#c6f432]/10 px-4 py-3">
      <p className="inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.14em] text-[#c6f432]">
        <Sparkles size={12} aria-hidden="true" /> FREE FOR BOUTIQUES AND THRIFT STORES
      </p>
      <p className="mt-1 text-xs text-white/60">
        No subscription. No payment details. Your store goes live as soon as you create it.
      </p>
      {referralCode && (
        <p className="mt-2 text-xs text-white/50">
          Referral code <span className="font-mono text-white/70">{referralCode}</span> will be applied to your new store.
        </p>
      )}
    </div>
  )
}

export default function Register() {
  const navigate = useNavigate()
  const [checkingSession, setCheckingSession] = useState(true)
  const [loggedInEmail, setLoggedInEmail] = useState<string | null>(null)
  const [existingBusiness, setExistingBusiness] = useState<Business | null>(null)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [businessName, setBusinessName] = useState('')
  const [whatsappNumber, setWhatsappNumber] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [referralCode, setReferralCode] = useState<string | null>(null)

  // Every store is free, so it goes live straight away. If this fails, the dashboard switches it on when it opens.
  async function goLive() {
    try {
      await activateFreeStore()
    } catch {
      /* the dashboard tries again */
    }
  }

  // Apply the referral code from the link the merchant arrived through. A problem here never blocks signing up.
  async function applyReferral() {
    const code = getPendingReferral()
    if (!code) return
    try {
      await claimReferral(code)
    } catch {
      /* an invalid, expired or self-referral code is simply not applied */
    } finally {
      clearPendingReferral()
    }
  }

  async function checkSession() {
    setCheckingSession(true)
    const { data: auth } = await supabase.auth.getUser()
    if (auth.user) {
      setLoggedInEmail(auth.user.email ?? null)
      const business = await fetchMyBusiness()
      setExistingBusiness(business)
    } else {
      setLoggedInEmail(null)
      setExistingBusiness(null)
    }
    setCheckingSession(false)
  }

  useEffect(() => {
    captureReferralFromUrl()
    setReferralCode(getPendingReferral())
    checkSession()
  }, [])

  async function handleLogoutAndRegisterNew() {
    await supabase.auth.signOut()
    await checkSession()
  }

  async function handleCompleteRegistration(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await registerBusiness({ name: businessName, whatsappNumber })
      await goLive()
      await applyReferral()
      navigate('/admin')
    } catch (err: any) {
      setError(err?.message ?? 'Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  async function handleSignUpAndRegister(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({ email, password })
      if (signUpError) throw signUpError

      if (!signUpData.session) {
        setNotice('Check your email to confirm your account, then come back here and sign in to finish setting up your store.')
        setBusy(false)
        return
      }

      await registerBusiness({ name: businessName, whatsappNumber })
      await goLive()
      await applyReferral()
      navigate('/admin')
    } catch (err: any) {
      setError(err?.message ?? 'Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  if (checkingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b140f] text-white/50">
        Loading...
      </div>
    )
  }

  // Already signed in AND already owns a business - don't silently redirect, explain clearly.
  if (loggedInEmail && existingBusiness) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b140f] px-5 text-center text-[#e8e8e6]">
        <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#151d19] p-8">
          <h1 className="font-display text-xl">You already have a store</h1>
          <p className="mt-2 text-sm text-white/60">
            Signed in as {loggedInEmail}, which already owns <strong>{existingBusiness.name}</strong>.
          </p>
          <Link
            to="/admin"
            className="mt-6 block rounded-lg bg-[#c6f432] py-2.5 text-sm font-semibold text-black hover:bg-[#d6ff52] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c6f432]"
          >
            Go to your dashboard
          </Link>
          <button
            onClick={handleLogoutAndRegisterNew}
            className="mt-3 w-full rounded-lg border border-white/15 py-2.5 text-sm text-white/70 hover:text-white"
          >
            Not you? Log out and register a different business
          </button>
        </div>
      </div>
    )
  }

  // Already signed in but no business yet (e.g. confirmed email, came back to finish up).
  if (loggedInEmail && !existingBusiness) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b140f] px-5 text-[#e8e8e6]">
        <form onSubmit={handleCompleteRegistration} className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#151d19] p-8">
          <h1 className="font-display text-2xl">Finish setting up your store</h1>
          <p className="mt-1 text-sm text-white/50">Signed in as {loggedInEmail}</p>

          <FreeNote referralCode={referralCode} />

          <div className="mt-6 space-y-4">
            <div>
              <label htmlFor="reg-name" className="mb-1 block text-sm text-white/60">Business name</label>
              <input id="reg-name" required value={businessName} onChange={(e) => setBusinessName(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label htmlFor="reg-whatsapp" className="mb-1 block text-sm text-white/60">WhatsApp number (e.g. 254712345678)</label>
              <input id="reg-whatsapp" required value={whatsappNumber} onChange={(e) => setWhatsappNumber(e.target.value)} className={inputClass} />
            </div>
          </div>

          {error && <p role="alert" className="mt-4 text-sm text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className="mt-6 w-full rounded-lg bg-[#c6f432] py-2.5 text-sm font-semibold text-black hover:bg-[#d6ff52] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c6f432] disabled:opacity-50"
          >
            {busy ? 'Setting up...' : 'Start My Free Store'}
          </button>
        </form>
      </div>
    )
  }

  // Not signed in at all - full signup form.
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0b140f] px-5 py-10 text-[#e8e8e6]">
      <form onSubmit={handleSignUpAndRegister} className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#151d19] p-8">
        <h1 className="font-display text-2xl">Start your free store</h1>
        <p className="mt-1 text-sm text-white/50">Your own branded online store, powered by MIRA</p>

        <FreeNote referralCode={referralCode} />

        <div className="mt-6 space-y-4">
          <div>
            <label htmlFor="reg-name" className="mb-1 block text-sm text-white/60">Business name</label>
            <input id="reg-name" required value={businessName} onChange={(e) => setBusinessName(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="reg-whatsapp" className="mb-1 block text-sm text-white/60">WhatsApp number (e.g. 254712345678)</label>
            <input id="reg-whatsapp" required value={whatsappNumber} onChange={(e) => setWhatsappNumber(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="reg-email" className="mb-1 block text-sm text-white/60">Email</label>
            <input id="reg-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="reg-password" className="mb-1 block text-sm text-white/60">Password</label>
            <input id="reg-password" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
          </div>
        </div>

        {error && <p role="alert" className="mt-4 text-sm text-red-400">{error}</p>}
        {notice && <p role="status" className="mt-4 text-sm text-yellow-400">{notice}</p>}

        <button
          type="submit"
          disabled={busy}
          className="mt-6 w-full rounded-lg bg-[#c6f432] py-2.5 text-sm font-semibold text-black hover:bg-[#d6ff52] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c6f432] disabled:opacity-50"
        >
          {busy ? 'Setting up...' : 'Start My Free Store'}
        </button>

        <p className="mt-5 text-center text-sm text-white/50">
          Already have a store? <Link to="/login" className="text-[#c6f432] hover:underline">Sign in</Link>
        </p>
      </form>
    </div>
  )
}
