import { useEffect, useState } from 'react'
import { Check, Lock } from 'lucide-react'
import { fetchImageUsage } from '@/services/plans'
import { useAdmin } from '@/hooks/useAdmin'
import { usePlans } from '@/hooks/usePlans'
import ImageUsageBar from '@/components/ImageUsageBar'
import type { PlanFeatures } from '@/types'

const premium: [keyof PlanFeatures, string][] = [
  ['categories', 'Product categories'],
  ['search_filter', 'Search and filtering'],
  ['featured_products', 'Featured products'],
  ['inquiries', 'Customer inquiry features'],
  ['analytics', 'Store Insights (analytics)'],
  ['custom_branding', 'Custom branding (store colour)'],
]

// What the store has today, and what is coming. Nothing here costs anything.
export default function PlanSettings() {
  const { business, features } = useAdmin()
  const { byId } = usePlans()
  const [usedImages, setUsedImages] = useState<number | null>(null)

  useEffect(() => {
    if (business) fetchImageUsage(business.id).then(setUsedImages).catch(() => setUsedImages(null))
  }, [business?.id])

  if (!business) return <p className="text-white/50">Loading...</p>

  const plan = byId(business.plan)
  const included = [
    plan.max_images + ' active product images',
    'Online product catalogue',
    'WhatsApp ordering',
    'Mobile-friendly design',
    ...(features?.installable_store ? ['Installable store (Add to Home Screen)'] : []),
    'About and Contact sections',
    'Basic customization',
    'Hosting and website maintenance',
  ]
  const unlocked = features ? premium.filter(([key]) => features[key]) : []
  const locked = features ? premium.filter(([key]) => !features[key]) : []

  return (
    <div className="space-y-8">
      <section aria-label="Your plan">
        <p className="text-xs text-white/45">Your plan</p>
        <p className="mt-1 flex flex-wrap items-center gap-2 text-lg font-medium">
          {plan.name}
          {business.plan === 'basic' && (
            <span className="rounded-full bg-[#c6f432]/15 px-3 py-0.5 text-xs font-normal text-[#c6f432]">Free</span>
          )}
        </p>
        <p className="mt-1 text-xs text-white/50">
          {business.plan === 'basic'
            ? 'MIRA is free for boutiques and thrift stores. No payment is needed, and your store never expires.'
            : 'Hosting and website maintenance are included.'}
        </p>
      </section>

      {usedImages !== null && (
        <ImageUsageBar used={usedImages} limit={plan.max_images} planName={plan.name} upgrade={null} />
      )}

      <section aria-label="What your store includes">
        <h2 className="text-xs font-medium uppercase tracking-wide text-white/50">What your store includes</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {included.map((label) => (
            <li key={label} className="flex items-center gap-2 text-sm">
              <Check size={15} aria-hidden="true" className="text-[#c6f432]" />
              <span>{label}</span>
            </li>
          ))}
          {unlocked.map(([key, label]) => (
            <li key={key} className="flex items-center gap-2 text-sm">
              <Check size={15} aria-hidden="true" className="text-[#c6f432]" />
              <span>{label}</span>
            </li>
          ))}
        </ul>
      </section>

      {locked.length > 0 && (
        <section aria-label="Premium tools coming soon">
          <h2 className="text-xs font-medium uppercase tracking-wide text-white/50">Premium tools - coming soon</h2>
          <p className="mt-1 text-xs text-white/50">These tools are not available yet. We will announce them here when they launch.</p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {locked.map(([key, label]) => (
              <li key={key} className="flex items-center gap-2 text-sm">
                <Lock size={15} aria-hidden="true" className="text-white/30" />
                <span className="text-white/50">{label}</span>
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-white/60">Coming soon</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
