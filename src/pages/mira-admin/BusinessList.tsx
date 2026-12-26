import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import { fetchAllBusinesses, updateBusinessStatus, updateBusinessPlan } from '@/services/businesses'
import { fetchAdminReferralOverview } from '@/services/referrals'
import type { AdminReferralRow } from '@/services/referrals'
import { usePlans } from '@/hooks/usePlans'
import type { Business, BusinessStatus, Plan } from '@/types'

const statusStyle: Record<BusinessStatus, string> = {
  active: 'bg-green-500/15 text-green-400',
  pending: 'bg-yellow-500/15 text-yellow-400',
  suspended: 'bg-red-500/15 text-red-400',
}
const statusLabel: Record<BusinessStatus, string> = { active: 'Live', pending: 'Setting up', suspended: 'Suspended' }

const joined = (iso: string) => new Date(iso).toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' })

// MIRA administrators: every store, who referred how many, and the controls to suspend a store or unlock premium tools.
export default function BusinessList() {
  const { byId } = usePlans()
  const [businesses, setBusinesses] = useState<Business[]>([])
  const [referrals, setReferrals] = useState<Record<string, AdminReferralRow>>({})
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [confirming, setConfirming] = useState<string | null>(null)
  const [message, setMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null)

  async function load() {
    const data = await fetchAllBusinesses()
    setBusinesses(data)
    try {
      const rows = await fetchAdminReferralOverview()
      setReferrals(Object.fromEntries(rows.map((r) => [r.business_id, r])))
    } catch { /* referral counts are extra information: the list still works without them */ }
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function setStatus(b: Business, status: BusinessStatus) {
    setConfirming(null)
    try {
      await updateBusinessStatus(b.id, status)
      setMessage({ type: 'ok', text: b.name + (status === 'suspended' ? ' is now suspended.' : ' is now live.') })
      await load()
    } catch (err: any) {
      setMessage({ type: 'error', text: 'Could not update ' + b.name + ': ' + (err?.message ?? 'unknown error') })
    }
  }

  async function setPlan(b: Business, plan: Plan) {
    try {
      await updateBusinessPlan(b.id, plan)
      setMessage({ type: 'ok', text: b.name + ' now has ' + byId(plan).name + '.' })
      await load()
    } catch (err: any) {
      setMessage({ type: 'error', text: 'Could not change the plan for ' + b.name + ': ' + (err?.message ?? 'unknown error') })
    }
  }

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase()
    return businesses.filter((b) => !q || b.name.toLowerCase().includes(q) || b.slug.toLowerCase().includes(q))
  }, [businesses, search])

  const live = businesses.filter((b) => b.status === 'active').length
  const suspended = businesses.filter((b) => b.status === 'suspended').length
  const settingUp = businesses.filter((b) => b.status === 'pending').length

  const tiles: [string, number][] = [['Stores', businesses.length], ['Live', live], ['Suspended', suspended]]
  if (settingUp > 0) tiles.push(['Setting up', settingUp])

  return (
    <div>
      <h1 className="font-display text-2xl md:text-3xl">Stores</h1>

      <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-white/10 md:grid-cols-4">
        {tiles.map(([label, value]) => (
          <div key={label} className="bg-[#0f0f10] p-4">
            <dt className="text-xs text-white/50">{label}</dt>
            <dd className="mt-1 text-xl font-medium">{value}</dd>
          </div>
        ))}
      </dl>

      {message && (
        <p role={message.type === 'error' ? 'alert' : 'status'} className={'mt-4 rounded-lg px-4 py-3 text-sm ' + (message.type === 'ok' ? 'bg-green-500/15 text-green-400' : 'bg-red-500/15 text-red-400')}>
          {message.text}
        </p>
      )}

      <div className="mt-6 flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 md:w-72">
        <Search size={15} aria-hidden="true" className="text-white/50" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search stores"
          aria-label="Search stores"
          className="w-full bg-transparent text-sm outline-none placeholder:text-white/50"
        />
      </div>

      {loading ? (
        <p className="mt-6 text-sm text-white/50">Loading...</p>
      ) : visible.length === 0 ? (
        <p className="mt-6 text-sm text-white/50">{businesses.length === 0 ? 'No stores yet.' : 'No stores match your search.'}</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {visible.map((b) => {
            const ref = referrals[b.id]
            return (
              <li key={b.id} className="rounded-xl border border-white/10 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link to={'/store/' + b.slug} className="truncate font-medium underline-offset-2 hover:underline">{b.name}</Link>
                    <p className="mt-0.5 text-xs text-white/50">/{b.slug} - {b.whatsapp_number ?? 'no WhatsApp number'} - joined {joined(b.created_at)}</p>
                  </div>
                  <span className={'rounded-full px-2.5 py-0.5 text-xs ' + statusStyle[b.status]}>{statusLabel[b.status]}</span>
                </div>

                {ref && (
                  <p className="mt-2 text-xs text-white/50">Referrals: {ref.signed_up} signed up, {ref.active} active</p>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <label className="flex items-center gap-2 text-xs text-white/60">
                    Tools
                    <select
                      value={b.plan === 'pro' ? 'basic' : b.plan}
                      onChange={(e) => setPlan(b, e.target.value as Plan)}
                      className="rounded-lg border border-white/15 bg-[#0f0f10] px-2 py-1.5 text-xs text-white"
                    >
                      <option value="basic">{byId('basic').name} (free)</option>
                      <option value="popular">{byId('popular').name} (premium tools unlocked)</option>
                    </select>
                  </label>

                  {b.status === 'active' && confirming !== b.id && (
                    <button type="button" onClick={() => setConfirming(b.id)} className="min-h-[36px] rounded-full border border-red-400/40 px-4 text-xs text-red-300 hover:bg-red-500/10">
                      Suspend
                    </button>
                  )}
                  {b.status !== 'active' && (
                    <button type="button" onClick={() => setStatus(b, 'active')} className="min-h-[36px] rounded-full bg-white px-4 text-xs font-medium text-black">
                      {b.status === 'suspended' ? 'Reactivate' : 'Make live'}
                    </button>
                  )}
                </div>

                {confirming === b.id && (
                  <div role="alertdialog" aria-label={'Confirm suspending ' + b.name} className="mt-3 rounded-xl border border-red-500/30 bg-red-500/10 p-3">
                    <p className="text-sm">Suspend {b.name}? Customers will no longer see the store until you reactivate it.</p>
                    <div className="mt-3 flex gap-2">
                      <button type="button" onClick={() => setConfirming(null)} className="min-h-[36px] rounded-full border border-white/25 px-4 text-xs text-white/80">Cancel</button>
                      <button type="button" onClick={() => setStatus(b, 'suspended')} className="min-h-[36px] rounded-full bg-red-500 px-4 text-xs font-medium text-white">Yes, suspend it</button>
                    </div>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
