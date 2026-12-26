import { useEffect, useState } from 'react'
import { Check, Copy, MessageCircle, Share2, Sparkles } from 'lucide-react'
import { fetchMyReferrals } from '@/services/referrals'
import type { ReferralSummary } from '@/services/referrals'
import { referralLink, referralShareMessage, referralStageLabel } from '@/utils/referral'

const btn = 'inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/25 px-5 text-sm text-white/90 hover:border-white/50'

// Refer & Earn: a personal link, and a real count of how many referred boutiques have set up and published their store.
export default function ReferralPanel({ storeName }: { storeName: string }) {
  const [summary, setSummary] = useState<ReferralSummary | null>(null)
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [note, setNote] = useState('')

  useEffect(() => {
    fetchMyReferrals()
      .then((s) => { setSummary(s); setState('ready') })
      .catch(() => setState('error'))
  }, [])

  if (state === 'loading') return <p className="text-sm text-white/50">Loading your referral details...</p>
  if (state === 'error' || !summary) {
    return <p role="alert" className="text-sm text-red-300">We could not load your referral details right now. Please try again later.</p>
  }

  const link = referralLink(summary.code)
  const message = referralShareMessage(storeName, link)
  const whatsapp = 'https://wa.me/?text=' + encodeURIComponent(message)

  async function copy() {
    try {
      await navigator.clipboard.writeText(link)
      setNote('Link copied')
    } catch {
      setNote('Copy this link: ' + link)
    }
  }

  async function share() {
    try {
      await navigator.share({ title: 'MIRA', text: message, url: link })
    } catch { /* the person closed the share sheet */ }
  }

  const stats: [string, number][] = [
    ['Signed up', summary.signed_up],
    ['Store set up', summary.set_up],
    ['Published', summary.published],
    ['Active', summary.active],
  ]

  return (
    <div className="space-y-6">
      <div>
        <p className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.2em] text-white/50">
          <Sparkles size={12} aria-hidden="true" /> COMING SOON - MIRA MARKETPLACE
        </p>
        <h3 className="mt-2 font-display text-xl">Refer &amp; Earn a Top Spot!</h3>
        <p className="mt-1 max-w-xl text-sm text-white/60">
          Invite other boutique owners to join MIRA for a chance to qualify for a top spot on our upcoming marketplace.
        </p>
        <p className="mt-1 text-xs text-white/50">Marketplace launch details and placement criteria will be announced soon.</p>
      </div>

      <div>
        <label htmlFor="referral-link" className="mb-1 block text-xs text-white/50">Your personal referral link</label>
        <input
          id="referral-link"
          readOnly
          value={link}
          onFocus={(e) => e.currentTarget.select()}
          className="w-full rounded-lg border border-white/15 bg-transparent px-3 py-2 text-sm text-white/80"
        />
        <p className="mt-1 text-xs text-white/50">Your code: <span className="font-mono text-white/70">{summary.code}</span></p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button type="button" onClick={copy} className={btn}>
            <Copy size={16} aria-hidden="true" /> Copy link
          </button>
          <a href={whatsapp} target="_blank" rel="noreferrer" className={btn}>
            <MessageCircle size={16} aria-hidden="true" /> Share on WhatsApp
          </a>
          {typeof navigator !== 'undefined' && 'share' in navigator && (
            <button type="button" onClick={share} className={btn}>
              <Share2 size={16} aria-hidden="true" /> More ways to share
            </button>
          )}
          {note && <span role="status" className="text-xs text-white/60">{note}</span>}
        </div>
      </div>

      <section aria-label="Your referral numbers">
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-white/10 md:grid-cols-4">
          {stats.map(([label, value]) => (
            <div key={label} className="bg-[#0b140f] p-4">
              <dt className="text-xs text-white/45">{label}</dt>
              <dd className="mt-1 text-xl font-medium">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-[11px] text-white/50">
          A referral counts as active once the new boutique has signed up, set up its store and published it.
        </p>
      </section>

      <section aria-label="Boutiques you referred">
        <h4 className="text-xs font-medium uppercase tracking-wide text-white/50">Boutiques you referred</h4>
        {summary.referrals.length === 0 ? (
          <p className="mt-3 text-sm text-white/50">No one has joined through your link yet. Share it with boutique owners you know.</p>
        ) : (
          <ul className="mt-2 divide-y divide-white/10 border-y border-white/10">
            {summary.referrals.map((r) => (
              <li key={r.name + r.joined_at} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <span className="min-w-0 truncate">{r.name}</span>
                <span className="inline-flex shrink-0 items-center gap-1.5 text-xs text-white/60">
                  {r.set_up && r.published && <Check size={12} aria-hidden="true" className="text-[#c6f432]" />}
                  {referralStageLabel(r)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
