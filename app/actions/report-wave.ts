'use server'
import {revalidatePath} from 'next/cache'
import {createClient} from '@/lib/supabase/server'

export async function reportWave(kind:string,id:string){
  if(!['business','subscription'].includes(kind)||!/^[a-f0-9-]{36}$/i.test(id))return false
  const db=await createClient()
  const {data,error}=await db.rpc('report_ewukai_wave',{p_kind:kind,p_id:id})
  if(error||!data)return false
  revalidatePath(kind==='subscription'?'/parametres/abonnement':'/business/espace')
  revalidatePath('/admin','layout')
  return true
}