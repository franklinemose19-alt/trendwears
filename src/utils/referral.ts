const KEY = 'mira_ref'

// A referral code is 8 letters/numbers. Anything else in a link is ignored.
export const REFERRAL_CODE_PATTERN = /^[A-Z0-9]{6,12}$/

export function normalizeReferralCode(raw: string | null | undefined): string | null {
  const code = (raw ?? '').trim().toUpperCase()
  return REFERRAL_CODE_PATTERN.test(code) ? code : null
}

// When someone opens a link like https://your-site/?ref=ABCD1234 the code is remembered, so it survives
// the signup steps (including confirming an email and coming back later).
export function captureReferralFromUrl(search: string = window.location.search): void {
  try {
    const code = normalizeReferralCode(new URLSearchParams(search).get('ref'))
    if (code) localStorage.setItem(KEY, code)
  } catch { /* storage can be blocked in private mode: the referral simply is not remembered */ }
}

export function getPendingReferral(): string | null {
  try {
    return normalizeReferralCode(localStorage.getItem(KEY))
  } catch {
    return null
  }
}

export function clearPendingReferral(): void {
  try { localStorage.removeItem(KEY) } catch { /* nothing to clear */ }
}

export function referralLink(code: string, origin: string = window.location.origin): string {
  return origin + '/?ref=' + code
}

export function referralShareMessage(storeName: string, link: string): string {
  return (
    'Hi! I sell on MIRA (' + storeName + '). MIRA gives boutiques and thrift stores their own branded online store ' +
    'with WhatsApp ordering, and it is free to start: ' + link
  )
}

export type ReferralStep = { set_up: boolean; published: boolean }

// How far a referred store has got. It counts as an active referral once it is set up AND published.
export function referralStageLabel(r: ReferralStep): string {
  if (r.set_up && r.published) return 'Active'
  if (r.set_up) return 'Store set up'
  return 'Signed up'
}
