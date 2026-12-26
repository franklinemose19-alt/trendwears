import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Check, Lock, Smartphone, Sparkles } from 'lucide-react'
import { usePlans } from '@/hooks/usePlans'
import ReferEarnBanner from '@/components/ReferEarnBanner'
import DemoSection from '@/demo/DemoSection'
import InstallButton from '@/components/InstallButton'
import { activateManifest, MIRA_MANIFEST_HREF } from '@/utils/installPrompt'

// Forest black page (#0b140f) with a lime accent (#c6f432). Cards sit on a slightly lighter forest surface (#151d19).
// MIRA is free for boutiques and thrift stores, so there are no prices anywhere on this page.

const focusRing = ' focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c6f432]'

const premiumTools = [
  'Product categories',
  'Search and filtering',
  'Featured products',
  'Customer inquiry features',
  'Store analytics',
  'Custom branding (store colour)',
  'More advanced customization',
]

export default function MiraLanding() {
  const { byId } = usePlans()
  const essential = byId('basic')
  const signature = byId('popular')
  const atelier = byId('pro')

  useEffect(() => activateManifest(MIRA_MANIFEST_HREF), [])

  // Links like /#pricing should land on the free-plan section even on a fresh page load.
  useEffect(() => {
    if (window.location.hash === '#pricing') document.getElementById('pricing')?.scrollIntoView()
  }, [])

  const freeFeatures = [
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
          <p className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#c6f432]/40 bg-[#c6f432]/10 px-4 py-1.5 text-[10px] font-medium tracking-[0.14em] text-[#c6f432] sm:text-[11px]">
            <Sparkles size={12} aria-hidden="true" className="shrink-0" /> FREE FOR BOUTIQUES AND THRIFT STORES
          </p>
          <h1 className="mt-6 font-display text-5xl leading-[1.05] md:text-7xl">
            Take Your Business <span className="text-[#c6f432]">Beyond the Shop.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-sm text-white/60 md:text-base">
            Your own branded online store, powered by MIRA. Let customers discover your products, browse your catalogue and place orders through WhatsApp.
          </p>
          <p className="mx-auto mt-4 max-w-md text-sm text-white/80">
            No subscription. No payment details. Start your online store today and experience MIRA.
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

      <section id="pricing" className="mx-auto max-w-4xl px-5 pb-20">
        <h2 className="mb-2 text-center font-display text-2xl">Free for every boutique and thrift store</h2>
        <p className="mx-auto mb-8 max-w-md text-center text-sm text-white/50">
          Open your online store at no cost. No subscription, no payment details, and your store never expires.
        </p>

        <div className="mx-auto mb-10 flex max-w-2xl items-start gap-3 rounded-xl border border-[#c6f432]/30 bg-[#c6f432]/10 p-4">
          <Smartphone size={20} className="mt-0.5 shrink-0 text-[#c6f432]" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium text-white">Installable store included free</p>
            <p className="mt-1 text-xs text-white/70">
              Customers can add your store to their phone's home screen for quick, convenient access. It installs from the
              browser, not an app store, and runs as its own shortcut with your store's name, separate from the MIRA app.
            </p>
          </div>
        </div>

        <div className="grid items-start gap-5 md:grid-cols-2">
          {/* FREE */}
          <div className="relative rounded-2xl border-2 border-[#c6f432] bg-[#c6f432]/[0.04] p-6 shadow-[0_0_40px_-12px_rgba(198,244,50,0.5)]">
            <span className="absolute -top-3 left-5 rounded-full bg-[#c6f432] px-3 py-1 text-xs font-semibold text-black">
              Available now
            </span>
            <p className="text-sm text-white/70">{essential.name}</p>
            <p className="mt-1 text-4xl font-medium">Free</p>
            <p className="mt-2 text-xs text-white/60">Everything a boutique or thrift store needs to sell online.</p>
            <ul className="mt-5 space-y-2.5">
              {freeFeatures.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm text-white/80">
                  <Check size={15} className="mt-0.5 shrink-0 text-[#c6f432]" />
                  {f}
                </li>
              ))}
            </ul>
            <Link
              to="/register"
              className={'mt-6 block rounded-full bg-[#c6f432] py-2.5 text-center text-sm font-semibold text-black hover:scale-[1.01] hover:bg-[#d6ff52]' + focusRing}
            >
              Start My Free Store
            </Link>
          </div>

          {/* PREMIUM - coming soon */}
          <div className="relative rounded-2xl border border-white/10 bg-white/[0.02] p-6">
            <span className="absolute -top-3 right-5 rounded-full border border-white/20 bg-[#0b140f] px-3 py-1 text-xs text-white/70">
              Coming Soon
            </span>
            <div className="flex items-center gap-2">
              <p className="text-sm text-white/60">Premium tools</p>
              <Lock size={13} aria-hidden="true" className="text-white/50" />
            </div>
            <p className="mt-1 text-xl font-medium text-white/50">Coming Soon</p>
            <p className="mt-2 text-xs text-white/50">Nothing to buy today. We will announce these when they launch.</p>
            <ul className="mt-5 space-y-2.5">
              {premiumTools.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm text-white/60">
                  <Lock size={14} aria-hidden="true" className="mt-0.5 shrink-0 text-white/30" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 py-8 text-center text-xs text-white/50">
        MIRA · Built by FRANK DAVINCI TECHNOLOGIES
      </footer>
    </div>
  )
}
