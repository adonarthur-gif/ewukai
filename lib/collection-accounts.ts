import 'server-only'
import {createAdminClient} from '@/lib/supabase/admin'

export const methods = [
  {code:'wave',name:'Wave Business',color:'bg-sky-100 text-sky-800'},
  {code:'orange_money',name:'Orange Money',color:'bg-orange-100 text-orange-900'},
  {code:'mtn_momo',name:'MTN MoMo',color:'bg-yellow-100 text-yellow-900'},
  {code:'moov_money',name:'Moov Money',color:'bg-indigo-100 text-indigo-800'},
  {code:'bank_transfer',name:'Virement bancaire',color:'bg-slate-100 text-slate-800'},
]
export type CollectionAccount = {
  provider:string
  beneficiary:string
  destination:string
  qr_url:string
  payment_url:string
  active:boolean
  preferred:boolean
  updated_at:string
}
export async function collectionAccounts(activeOnly:boolean):Promise<CollectionAccount[]|null>{
  try {
    let query=createAdminClient().from('platform_collection_accounts')
      .select('provider,beneficiary,destination,qr_url,payment_url,active,preferred,updated_at')
      .order('preferred',{ascending:false}).order('provider')
    if(activeOnly)query=query.eq('active',true)
    const {data,error}=await query
    return error?null:data
  }catch{return null}
}
