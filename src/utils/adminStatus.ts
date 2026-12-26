import type { Business } from '@/types'

export interface Visibility {
  live: boolean
  label: string
  detail: string
}

// Is the store visible to customers right now? Every store is free and has no end date, so only two things can hide it.
// (The second argument is ignored: it is kept so older callers still compile.)
export function storeVisibility(b: Business, _now?: number): Visibility {
  if (b.status === 'suspended') return { live: false, label: 'Hidden', detail: 'Your store is suspended' }
  if (b.status === 'pending') return { live: false, label: 'Hidden', detail: 'Your store is being set up' }
  return { live: true, label: 'Live', detail: 'Customers can see your store' }
}

export interface Notice {
  id: string
  tone: 'info' | 'warn' | 'alert'
  text: string
  to?: string
  cta?: string
}

// Important things for the merchant, built only from their real state. Nothing here is invented.
export function buildNotices(input: { business: Business; usedImages: number | null; imageLimit: number }): Notice[] {
  const { business: b, usedImages, imageLimit } = input
  const out: Notice[] = []

  if (b.status === 'suspended') {
    out.push({ id: 'suspended', tone: 'alert', text: 'Your store has been suspended by MIRA. Contact MIRA support to get it back online.' })
  } else if (b.status === 'pending') {
    out.push({ id: 'pending', tone: 'warn', text: 'Your store is being set up and should go live in a moment. Refresh this page. If it stays hidden, contact MIRA support.' })
  }

  if (usedImages !== null && imageLimit > 0 && usedImages / imageLimit >= 0.9) {
    out.push({ id: 'images', tone: 'warn', text: 'You have used ' + usedImages + ' of ' + imageLimit + ' product images. Remove products you no longer sell to make room.', to: '/admin/products', cta: 'My Products' })
  }

  const order = { alert: 0, warn: 1, info: 2 }
  return out.sort((a, c) => order[a.tone] - order[c.tone]).slice(0, 4)
}
