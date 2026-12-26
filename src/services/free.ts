import { supabase } from '@/lib/supabase'
import type { Business } from '@/types'

// Every store is free, so a store that is still "setting up" is switched on. The database makes this safe to call again
// and again, and a suspended store stays suspended.
export async function activateFreeStore(): Promise<Business> {
  const { data, error } = await supabase.rpc('activate_free_store')
  if (error) throw new Error(error.message)
  return data as Business
}
