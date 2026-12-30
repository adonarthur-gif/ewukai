'use server'
import {matchesSubscriptionQr} from '@/lib/wave-merchant'
import {waveMerchantId} from '@/lib/wave-merchant'
import {redirect} from 'next/navigation'
import {revalidatePath} from 'next/cache'
import {requirePlatformSuperAdmin} from '@/lib/auth/platform-admin'
import {createAdminClient} from '@/lib/supabase/admin'
import {methods,collectionDestination} from '@/lib/collection-accounts'

function finish(code:string):never{
  redirect('/admin/settings?collection='+code+'#encaissements')
}
function https(value:string){
  if(!value)return ''
  try{
    const url=new URL(value)
    if(url.protocol==='https:'&&!url.username&&!url.password&&url.href.length<=1000)return url.href
  }catch{return finish('url')}
  return finish('url')
}
export async function saveCollection(form:FormData){
  const {userId}=await requirePlatformSuperAdmin()
  const field=(name:string)=>String(form.get(name)??'').trim()
  const provider=field('provider')
  const beneficiary=field('beneficiary')
  const link=field('link')
  const merchant=provider==='wave'?waveMerchantId(link):null
  if(provider==='wave' && link && !(await matchesSubscriptionQr(link)))finish('waveLink')
  const destination=merchant && !field('destination') ? merchant : collectionDestination(provider,field('destination'))
  if(!destination)finish(provider==='wave'?'wave':'number')
  const mode=field('mode')
  if(!methods.some(m=>m.code===provider)||!['off','active','main'].includes(mode)||
     beneficiary.length<2||beneficiary.length>100||destination.length<4||destination.length>100)finish('invalid')
  if(mode!=='off'&&!form.has('checked'))finish('check')
  const {error}=await createAdminClient().rpc('save_collection_account',{
    p_provider:provider,p_beneficiary:beneficiary,p_destination:destination,
    p_qr:merchant?'':https(field('qr')),p_link:https(link),p_active:mode!=='off',
    p_preferred:mode==='main',p_actor:userId,p_version:field('version')||null
  })
  if(error)finish(error.code==='40001'?'stale':'error')
  revalidatePath('/admin/settings')
  revalidatePath('/business/espace')
  revalidatePath('/parametres/abonnement')
  finish('saved')
}
