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
    const cards:Creative[]=data??[]
    if(cards.length===3)return cards
    try {
      const {data:ads,error:issue}=await createAdminClient().from('business_orders')
        .select('id,tier,slot,profile').eq('status','live').gte('tier',2).lte('starts',day).gte('ends',day)
        .order('tier',{ascending:false}).order('id').abortSignal(AbortSignal.timeout(1800))
      if(issue || !ads)return cards
      type Ad=typeof ads[number]
      const add=(a:Ad,slot:number)=>cards.push({id:a.id,slot,advertiser:a.profile.name,
        destination:'/business/annuaire/'+a.id,logo:a.profile.logo||null,banner:a.profile.banner||null})
      for(const ad of ads)if(ad.tier===4&&!cards.some(c=>c.slot===ad.slot))add(ad,ad.slot)
      const pool=ads.filter(a=>a.tier!==4)
      const minute=Math.floor(Date.now()/60000)
      for(const slot of [1,2,3]){
        if(cards.some(c=>c.slot===slot)||!pool.length)continue
        const weighted=pool.flatMap(a=>a.tier===3?[a,a]:[a])
        const chosen=weighted[minute%weighted.length]
        add(chosen,slot)
        pool.splice(pool.indexOf(chosen),1)
      }
    }catch{console.warn('EWUKAI Business indisponible')}
    return cards
  } catch {
    console.warn('EWUKAI: encarts partenaires indisponibles')
    return []
  }
}
