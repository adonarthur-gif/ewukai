import 'server-only'
import { createAdminClient } from '@/lib/supabase/admin'

export const slots = ['Banque / Institution financière','Mobile Money','Assurance / Autre partenaire']
export type Campaign = {
  id: string
  advertiser: string
  slot: number
  destination: string
  logo: string | null
  banner: string | null
  starts: string
  ends: string
  enabled: boolean
  income_xof: number
  impressions: number
  clicks: number
}
export type Creative = Pick<Campaign,'id'|'advertiser'|'slot'|'destination'|'logo'|'banner'>
export function today() { return new Date().toISOString().slice(0,10) }

export async function livePartners(): Promise<Creative[]> {
  try {
    const day = today()
    const { data, error } = await createAdminClient().from('partner_campaigns')
      .select('id,advertiser,slot,destination,logo,banner')
      .eq('enabled',true).lte('starts',day).gte('ends',day).limit(3)
      .abortSignal(AbortSignal.timeout(2500))
    if (error) throw error
    return data ?? []
  } catch {
    console.warn('EWUKAI: encarts partenaires indisponibles')
    return []
  }
}
