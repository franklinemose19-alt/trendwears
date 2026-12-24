import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Check, Lock, Smartphone, Sparkles } from 'lucide-react'
import { usePlans } from '@/hooks/usePlans'
import { PREVIEW_TRIAL_DAYS } from '@/config'
import ReferEarnBanner from '@/components/ReferEarnBanner'
import DemoSection from '@/demo/DemoSection'
import PayInstructions from '@/components/PayInstructions'
import InstallButton from '@/components/InstallButton'
import { activateManifest, MIRA_MANIFEST_HREF } from '@/utils/installPrompt'

// Forest black page (#0b140f) with a lime accent (#c6f432). Cards and the table sit on a slightly lighter forest surface
// (#151d19). Lime is used for the main actions, the "29 DAYS FREE" badge, the recommended plan and the check marks that
// matter: about 14.6:1 on the page, and black text on a lime button is just as readable. Small text is never dimmer than
// white at 50% (5.3:1), which keeps it readable.

type Cell = string | boolean
interface Row { label: string; essential: Cell; signature: Cell }

function CompareCell({ value, accent }: { value: Cell; accent?: boolean }) {
  if (value === true) return <Check size={16} className={'mx-auto ' + (accent ? 'text-[#c6f432]' : 'text-white')} />
  if (value === false) return <span className="text-white/25">-</span>
  return <span className="text-xs text-white/70">{value}</span>
}

function Soon() {
  return <span className="ml-2 rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-white/60">Coming soon</span>
}

const focusRing = ' focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c6f432]'

export default function MiraLanding() {
  const { byId } = usePlans()
  const essential = byId('basic')
  const signature = byId('popular')
  const atelier = byId('pro')
  const essentialPrice = essential.monthly_price ?? 0
  const signaturePrice = signature.monthly_price ?? 0

  useEffect(() => activateManifest(MIRA_MANIFEST_HREF), [])

  // Links like /#pricing should land on the pricing section even on a fresh page load.
  useEffect(() => {
    if (window.location.hash === '#pricing') document.getElementById('pricing')?.scrollIntoView()
  }, [])

  const previewFeatures = [
    PREVIEW_TRIAL_DAYS + ' days free - no automatic charges, no payment details',
    'Build a real boutique storefront',
    'Add your products and up to ' + essential.max_images + ' images',
    'Test customer enquiries on WhatsApp',
    'Installable store (Add to Home Screen)',
    'Mobile-friendly storefront',
  ]

  const essentialFeatures = [
    essential.max_images + ' active product images',
    'Online product catalogue',
    'Product images and details',
    'WhatsApp ordering',
    'Mobile-friendly design',
    'Installable store (Add to Home Screen)',
    'About and Contact sections',
    'Basic customization',
    'Hosting and website maintenance included',
  ]

  const signatureFeatures: { text: string; soon?: boolean }[] = [
    { text: 'Everything in ' + essential.name },
    { text: signature.max_images + ' active product images' },
    { text: 'Product categories' },
    { text: 'Search and filtering' },
    { text: 'Featured products' },
    { text: 'Better product organization', soon: true },
    { text: 'Customer inquiry features' },
    { text: 'Store analytics' },
    { text: 'Custom branding (store colour)' },
    { text: 'More advanced customization', soon: true },
    { text: 'Hosting and website maintenance included' },
  ]

  const rows: Row[] = [
    { label: 'Monthly price', essential: 'KSh ' + essentialPrice.toLocaleString(), signature: 'KSh ' + signaturePrice.toLocaleString() },
    { label: 'Active product images', essential: String(essential.max_images), signature: String(signature.max_images) },
    { label: 'Online catalogue and WhatsApp ordering', essential: true, signature: true },
    { label: 'Mobile-friendly design', essential: true, signature: true },
    { label: 'Installable store (Add to Home Screen)', essential: true, signature: true },
    { label: 'About and Contact sections', essential: true, signature: true },
    { label: 'Basic customization', essential: true, signature: true },
    { label: 'Product categories', essential: false, signature: true },
    { label: 'Search and filtering', essential: false, signature: true },
    { label: 'Featured products', essential: false, signature: true },
    { label: 'Customer inquiry features', essential: false, signature: true },
    { label: 'Store analytics', essential: false, signature: true },
    { label: 'Custom branding (store colour)', essential: false, signature: true },
    { label: 'Better product organization', essential: false, signature: 'Soon' },
    { label: 'More advanced customization', essential: false, signature: 'Soon' },
    { label: 'Hosting and website maintenance', essential: true, signature: true },
  ]

  return (
    <div className="min-h-screen bg-[#0b140f] text-[#e8e8e6] selection:bg-[#c6f432] selection:text-black">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-5 py-6">
        <span className="font-display text-xl">MIRA<span className="text-[#c6f432]">.</span></span>
        <div className="flex items-center gap-4">
          <InstallButton manifestHref={MIRA_MANIFEST_HREF} label="Install MIRA" variant="dark" />
          <Link to="/login" className={'text-sm text-white/70 hover:text-[#c6f432]' + focusRing}>Sign in</Link>
        </div>
      </header>

      <section className="relative mx-auto max-w-3xl px-5 pb-16 pt-8 text-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-10 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(198,244,50,0.13),transparent_65%)]"
        />
        <div className="relative">
          <p className="inline-flex items-center gap-1.5 rounded-full border border-[#c6f432]/40 bg-[#c6f432]/10 px-4 py-1.5 text-[11px] font-medium tracking-[0.2em] text-[#c6f432]">
            <Sparkles size={12} aria-hidden="true" /> {PREVIEW_TRIAL_DAYS} DAYS FREE
          </p>
          <h1 className="mt-6 font-display text-5xl leading-[1.05] md:text-7xl">
            Take Your Business <span className="text-[#c6f432]">Beyond the Shop.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-sm text-white/60 md:text-base">
            Your own branded online store, powered by MIRA. Let customers discover your products, browse your catalogue and place orders through WhatsApp.
          </p>
          <p className="mx-auto mt-4 max-w-md text-sm text-white/80">
            No upfront subscription payment. No automatic charges. Start your online store today and experience MIRA.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/register"
              className={'w-full rounded-full bg-[#c6f432] px-8 py-3.5 text-sm font-semibold tracking-wide text-black shadow-[0_0_32px_-8px_rgba(198,244,50,0.7)] transition hover:scale-[1.02] hover:bg-[#d6ff52] sm:w-auto' + focusRing}
            >
              Start My Free Store
            </Link>
            <a
              href="#demo"
              className={'w-full rounded-full border border-white/30 px-8 py-3.5 text-sm font-medium tracking-wide text-white hover:border-[#c6f432] hover:text-[#c6f432] sm:w-auto' + focusRing}
            >
              Explore demo stores
            </a>
          </div>
        </div>
      </section>

      <DemoSection essential={essential} signature={signature} atelier={atelier} />

      <section className="mx-auto max-w-5xl px-5 pb-16">
        <ReferEarnBanner variant="landing" />
      </section>

      <section id="pricing" className="mx-auto max-w-6xl px-5 pb-20">
        <h2 className="mb-2 text-center font-display text-2xl">Pricing</h2>
        <p className="mx-auto mb-8 max-w-md text-center text-sm text-white/50">
          Start with a free {PREVIEW_TRIAL_DAYS}-day trial, then choose the package that fits your boutique.
        </p>

        <div className="mx-auto mb-10 flex max-w-2xl items-start gap-3 rounded-xl border border-[#c6f432]/30 bg-[#c6f432]/10 p-4">
          <Smartphone size={20} className="mt-0.5 shrink-0 text-[#c6f432]" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium text-white">Installable store included with every plan</p>
            <p className="mt-1 text-xs text-white/70">
              Customers can add your store to their phone's home screen for quick, convenient access. It installs from the
              browser, not an app store, and runs as its own shortcut with your store's name, separate from the MIRA app.
              Included in your free trial too.
            </p>
          </div>
        </div>

        <div className="grid items-start gap-5 md:grid-cols-2 lg:grid-cols-4">
          {/* PREVIEW - free trial */}
          <div className="relative rounded-2xl border border-dashed border-[#c6f432]/40 bg-[#151d19] p-6">
            <span className="absolute -top-3 left-5 inline-flex items-center gap-1 rounded-full border border-[#c6f432]/40 bg-[#0b140f] px-3 py-1 text-[11px] text-[#c6f432]">
              <Sparkles size={11} /> {PREVIEW_TRIAL_DAYS}-DAY FREE TRIAL
            </span>
            <p className="text-sm text-white/60">MIRA Preview</p>
            <p className="mt-1 text-2xl font-medium">
              KSh 0<span className="text-sm text-white/50"> for {PREVIEW_TRIAL_DAYS} days</span>
            </p>
            <p className="mt-2 text-xs text-white/50">Try MIRA before you pay. This is a temporary trial, not a permanent free plan.</p>
            <ul className="mt-5 space-y-2.5">
              {previewFeatures.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm text-white/70">
                  <Check size={15} className="mt-0.5 shrink-0 text-[#c6f432]" />
                  {f}
                </li>
              ))}
            </ul>
            <Link
              to="/register"
              className={'mt-6 block rounded-full border border-[#c6f432]/60 py-2.5 text-center text-sm font-medium text-[#c6f432] hover:bg-[#c6f432] hover:text-black' + focusRing}
            >
              Start free trial
            </Link>
            <p className="mt-3 text-xs text-white/50">
              After {PREVIEW_TRIAL_DAYS} days you choose a plan to keep your store online. Your products and settings are saved.
            </p>
          </div>

          {/* ESSENTIAL */}
          <div className="rounded-2xl border border-white/10 bg-[#151d19] p-6">
            <p className="text-sm text-white/60">{essential.name}</p>
            <p className="mt-1 text-2xl font-medium">
              KSh {essentialPrice.toLocaleString()}<span className="text-sm text-white/50">/month</span>
            </p>
            <p className="mt-2 text-xs text-white/50">A simple online home for your boutique.</p>
            <ul className="mt-5 space-y-2.5">
              {essentialFeatures.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm text-white/70">
                  <Check size={15} className="mt-0.5 shrink-0 text-white/50" />
                  {f}
                </li>
              ))}
            </ul>
            <Link
              to="/register"
              className={'mt-6 block rounded-full border border-white/30 py-2.5 text-center text-sm font-medium text-white hover:border-[#c6f432] hover:text-[#c6f432]' + focusRing}
            >
              Get {essential.name}
            </Link>
            <PayInstructions planName={essential.name} amount={essentialPrice} />
          </div>

          {/* SIGNATURE - recommended */}
          <div className="relative rounded-2xl border-2 border-[#c6f432] bg-[#c6f432]/[0.04] p-6 shadow-[0_0_40px_-12px_rgba(198,244,50,0.5)]">
            <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#c6f432] px-3 py-1 text-xs font-semibold text-black">
              {'\u2B50 Recommended'}
            </span>
            <p className="text-sm text-white/70">{signature.name}</p>
            <p className="mt-1 text-2xl font-medium">
              KSh {signaturePrice.toLocaleString()}<span className="text-sm text-white/50">/month</span>
            </p>
            <p className="mt-2 text-xs text-white/60">A more organized, branded shopping experience for growing boutiques.</p>
            <ul className="mt-5 space-y-2.5">
              {signatureFeatures.map((f) => (
                <li key={f.text} className="flex items-start gap-2 text-sm text-white/80">
                  <Check size={15} className="mt-0.5 shrink-0 text-[#c6f432]" />
                  <span>
                    {f.text}
                    {f.soon && <Soon />}
                  </span>
                </li>
              ))}
            </ul>
            <Link
              to="/register"
              className={'mt-6 block rounded-full bg-[#c6f432] py-2.5 text-center text-sm font-semibold text-black hover:scale-[1.01] hover:bg-[#d6ff52]' + focusRing}
            >
              Choose {signature.name}
            </Link>
            <PayInstructions planName={signature.name} amount={signaturePrice} />
          </div>

          {/* ATELIER - coming soon, no price */}
          <div className="relative rounded-2xl border border-white/10 bg-white/[0.02] p-6">
            <span className="absolute -top-3 right-5 rounded-full border border-white/20 bg-[#0b140f] px-3 py-1 text-xs text-white/70">
              Coming Soon
            </span>
            <div className="flex items-center gap-2 opacity-70">
              <p className="text-sm text-white/60">{atelier.name}</p>
              <Lock size={13} className="text-white/50" />
            </div>
            <p className="mt-1 text-xl font-medium text-white/50">Coming Soon</p>
            <p className="mt-4 text-sm text-white/50">
              Advanced e-commerce tools and powerful business features are coming soon.
            </p>
            <button
              disabled
              aria-disabled="true"
              className="mt-6 w-full cursor-not-allowed rounded-full bg-white/10 py-2.5 text-sm text-white/50"
            >
              Coming Soon
            </button>
          </div>
        </div>

        <div className="mt-14 overflow-x-auto rounded-2xl border border-white/10 bg-[#151d19]">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10">
                <th className="p-3 font-normal text-white/50">Compare plans</th>
                <th className="p-3 text-center font-medium">{essential.name}</th>
                <th className="p-3 text-center font-medium text-[#c6f432]">{signature.name}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label} className="border-b border-white/5 last:border-0">
                  <td className="p-3 text-white/70">{r.label}</td>
                  <td className="p-3 text-center"><CompareCell value={r.essential} /></td>
                  <td className="p-3 text-center"><CompareCell value={r.signature} accent /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-6 text-center text-xs text-white/50">
          MIRA Preview gives you the {essential.name} features for {PREVIEW_TRIAL_DAYS} days. Hosting and website
          maintenance are included in the monthly price. There is no separate maintenance fee, and nothing is charged
          automatically.
        </p>
      </section>

      <footer className="border-t border-white/10 py-8 text-center text-xs text-white/50">
        MIRA · Built by FRANK DAVINCI TECHNOLOGIES
      </footer>
    </div>
  )
}
