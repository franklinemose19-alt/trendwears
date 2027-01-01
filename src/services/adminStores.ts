import { supabase } from '@/lib/supabase'

export interface DeletedStore {
  name: string
  slug: string
  products_deleted: number
}

// Deletes a store for good, with everything linked to it. The database only allows this for MIRA administrators.
export async function deleteStore(businessId: string): Promise<DeletedStore> {
  const { data, error } = await supabase.rpc('admin_delete_store', { p_business_id: businessId })
  if (error) throw new Error(error.message)
  return data as DeletedStore
}

// How many products each store has (so empty sign-ups are easy to spot).
export async function fetchStoreCounts(): Promise<Record<string, number>> {
  const { data, error } = await supabase.rpc('admin_store_counts')
  if (error) throw new Error(error.message)
  return Object.fromEntries(((data ?? []) as { business_id: string; products: number }[]).map((r) => [r.business_id, r.products]))
}

// Removes a deleted store's photos from storage. This is a clean-up that runs after the store is already gone, so it
// reports "failed" instead of stopping anything.
export async function removeStoreImages(businessId: string): Promise<'removed' | 'failed'> {
  try {
    const bucket = supabase.storage.from('product-images')
    const folder = 'businesses/' + businessId
    for (let round = 0; round < 40; round++) {
      const { data, error } = await bucket.list(folder, { limit: 100 })
      if (error) return 'failed'
      if (!data || data.length === 0) return 'removed'
      const { error: removeError } = await bucket.remove(data.map((f: { name: string }) => folder + '/' + f.name))
      if (removeError) return 'failed'
    }
    return 'failed'
  } catch {
    return 'failed'
  }
}
