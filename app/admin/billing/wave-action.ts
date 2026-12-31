'use server'
import {redirect} from 'next/navigation'
import {revalidatePath} from 'next/cache'
import {requirePlatformSuperAdmin} from '@/lib/auth/platform-admin'
export async function confirmWave(form:FormData){
 const {supabase}=await requirePlatformSuperAdmin()
 const id=String(form.get('invoice'))
 if(!/^[a-f0-9-]{36}$/i.test(id))redirect('/admin/billing')
 const path='/admin/billing/'+id
 if(!form.has('verified'))redirect(path+'?wave=error')
 const {error}=await supabase.rpc('review_ewukai_wave',{
   p_kind:'subscription',p_target:id,p_amount:Number(form.get('amount')),p_reference:String(form.get('reference')??'').trim(),p_slot:null
 })
 if(error)redirect(path+'?wave='+(error.code==='23505'?'duplicate':'error'))
 revalidatePath('/admin/billing')
 revalidatePath('/parametres/abonnement')
 redirect(path+'?wave=ok')
}

export async function correctWave(form:FormData){
  const {supabase}=await requirePlatformSuperAdmin()
  const field=(key:string)=>String(form.get(key)??'').trim()
  const id=field('invoice')
  if(!/^[a-f0-9-]{36}$/i.test(id))redirect('/admin/billing')
  const path='/admin/billing/'+id
  const result=(code:string):never=>redirect(path+'?correction='+code+'#wave-reference')
  const before=field('before'),after=field('after').toUpperCase(),reason=field('reason')
  if(!form.has('checked') || !/^[A-Z0-9_-]{5,100}$/.test(after) ||
     before.toUpperCase()===after || reason.length<5 || reason.length>350)result('invalid')
  const {error}=await supabase.rpc('correct_wave_reference',{
    p_invoice:id,p_before:before,p_after:after,p_reason:reason
  })
  if(error)result(error.code==='23505'?'duplicate':'error')
  revalidatePath('/admin/billing')
  revalidatePath(path)
  revalidatePath('/parametres/abonnement')
  result('saved')
}
