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