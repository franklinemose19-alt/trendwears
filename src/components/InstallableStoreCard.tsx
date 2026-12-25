import { useEffect, useRef, useState } from 'react'
import { Smartphone, MessageCircle, Download, Check, Loader2 } from 'lucide-react'
import { getSubscriptionState } from '@/utils/subscription'
import { activateManifest, storeManifestHref } from '@/utils/installPrompt'
import { useInstallPrompt } from '@/hooks/useInstallPrompt'
import { supportWhatsAppUrl } from '@/config'
import type { Business } from '@/types'

interface Props {
  business: Business
  enabled: boolean
  // No longer used: the installable store now comes with every plan. Kept so existing callers still compile.
  popularName?: string
}

// How long the button waits for the browser to offer the install after it is tapped.
const WAIT_MS = 6000

type Phase = 'idle' | 'waiting' | 'unavailable' | 'cancelled' | 'accepted'

const installButton =
  'inline-flex items-center gap-2 rounded-full bg-[#c6f432] px-5 py-2.5 text-sm font-semibold text-black transition-transform hover:scale-[1.02] hover:bg-[#d6ff52] disabled:cursor-wait disabled:opacity-70 disabled:hover:scale-100'

export default function InstallableStoreCard({ business, enabled }: Props) {
  // "Live" follows the dates, so a paid month, the free trial and the Founding Partner period all count.
  const live = business.status === 'active' && getSubscriptionState(business).state === 'active'
  const canUse = enabled && live
  const href = storeManifestHref(business.slug)
  const [phase, setPhase] = useState<Phase>('idle')
  const removeManifest = useRef<(() => void) | null>(null)

  // While this card is on screen, point the page at THIS store's app so the browser can offer to install it.
  useEffect(() => {
    if (!canUse) return
    removeManifest.current = activateManifest(href)
    return () => {
      removeManifest.current?.()
      removeManifest.current = null
    }
  }, [canUse, href])

  const { canInstall, installed, promptInstall, standalone, ios } = useInstallPrompt(href)

  // Chrome, Edge, Samsung Internet and Opera can open an install prompt from a button. Safari and Firefox cannot.
  const supportsPrompt = typeof window !== 'undefined' && 'onbeforeinstallprompt' in window

  async function runPrompt() {
    const outcome = await promptInstall()
    if (outcome === 'accepted') setPhase('accepted')
    else if (outcome === 'dismissed') setPhase('cancelled')
    else setPhase('unavailable')
  }

  // The button. If the browser already offered the install, show its window right away. If it has not yet, attach this
  // store's app again to nudge it, then wait a few seconds: the moment it offers, the window opens by itself.
  async function handleInstall() {
    if (phase === 'waiting') return
    if (canInstall) {
      await runPrompt()
      return
    }
    if (ios || !supportsPrompt) {
      setPhase('unavailable')
      return
    }
    removeManifest.current?.()
    removeManifest.current = activateManifest(href)
    setPhase('waiting')
  }

  useEffect(() => {
    if (phase !== 'waiting') return
    if (canInstall) {
      runPrompt()
      return
    }
    const timer = setTimeout(() => setPhase('unavailable'), WAIT_MS)
    return () => clearTimeout(timer)
  }, [phase, canInstall])

  function unavailableMessage(): string {
    if (ios) {
      return 'iPhone and iPad do not let websites open an install window. Open your store in Safari, tap the Share button, then choose Add to Home Screen.'
    }
    if (!supportsPrompt) {
      return 'This browser cannot install websites as apps. Open this page in Chrome or Edge, then tap Install my store.'
    }
    return 'Your browser has not offered the install yet. Reload this page and tap the button again. If your store is already on your home screen, remove it first.'
  }

  // Included in every plan, but switched off in the database (for example the plan settings were not updated yet)
  if (!enabled) {
    return (
      <div className="rounded-2xl border border-yellow-400/30 bg-yellow-400/5 p-5">
        <div className="flex items-center gap-2">
          <Smartphone size={16} aria-hidden="true" className="text-yellow-400" />
          <p className="text-sm font-medium">Installable store</p>
        </div>
        <p className="mt-2 text-xs text-yellow-300">
          This feature is included in your plan but is not switched on yet. Please contact MIRA support.
        </p>
        <a
          href={supportWhatsAppUrl('Hi MIRA, the Installable store feature is not showing on my ' + business.plan + ' plan. Store: ' + business.name)}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-flex items-center gap-1.5 text-xs text-white/70 underline hover:text-white"
        >
          <MessageCircle size={13} aria-hidden="true" />
          Chat with MIRA support
        </a>
      </div>
    )
  }

  const isInstalled = standalone || installed || phase === 'accepted'

  // Included in the plan
  return (
    <div className="rounded-2xl border border-white/20 bg-white/5 p-5">
      <div className="flex flex-wrap items-center gap-2">
        <Smartphone size={16} aria-hidden="true" className="text-white" />
        <p className="text-sm font-medium">Installable store</p>
        <span className={'rounded-full px-2 py-0.5 text-[11px] ' + (live ? 'bg-[#c6f432]/15 text-[#c6f432]' : 'bg-yellow-500/15 text-yellow-400')}>
          {live ? 'Active' : 'Waiting for your store to go live'}
        </span>
      </div>

      <p className="mt-2 text-xs text-white/60">
        Add your store to your phone's home screen like an app. Your customers can do the same from your store pages.
        Included with your plan, including during your free trial.
      </p>

      {!live && (
        <p className="mt-2 text-xs text-yellow-400">
          The install button only works while your store is online: during your free trial, your Founding Partner period
          or a paid plan. It will work again as soon as your store is back online.
        </p>
      )}

      {live && standalone && <p className="mt-3 text-xs text-[#c6f432]">You are using the installed app.</p>}

      {live && !standalone && isInstalled && (
        <p role="status" className="mt-3 flex items-center gap-1.5 text-xs text-[#c6f432]">
          <Check size={13} aria-hidden="true" />
          Installed. Look for your store on your home screen.
        </p>
      )}

      {live && !isInstalled && (
        <div className="mt-3">
          <button type="button" onClick={handleInstall} disabled={phase === 'waiting'} aria-busy={phase === 'waiting'} className={installButton}>
            {phase === 'waiting' ? (
              <Loader2 size={15} aria-hidden="true" className="animate-spin" />
            ) : (
              <Download size={15} aria-hidden="true" />
            )}
            {phase === 'waiting' ? 'Getting your install ready...' : 'Install my store'}
          </button>

          <div aria-live="polite">
            {phase === 'idle' && canInstall && (
              <p className="mt-2 text-xs text-white/50">
                Tap the button and confirm in the window your browser shows. Your store is added to your home screen with the MIRA icon.
              </p>
            )}
            {phase === 'cancelled' && (
              <p className="mt-2 text-xs text-white/50">Installation was cancelled. Tap Install my store to try again.</p>
            )}
            {phase === 'unavailable' && <p className="mt-2 text-xs text-yellow-400">{unavailableMessage()}</p>}
          </div>
        </div>
      )}

      <p className="mt-3 text-[11px] text-white/50">
        Installing works on supported browsers only, and not inside the WhatsApp or Instagram in-app browser.
      </p>
    </div>
  )
}
