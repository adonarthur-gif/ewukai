'use server'
import {redirect} from 'next/navigation'
import {revalidatePath} from 'next/cache'
import {createClient} from '@/lib/supabase/server'
import {createAdminClient} from '@/lib/supabase/admin'
import {requirePlatformSuperAdmin} from '@/lib/auth/platform-admin'
import {account,rates} from '@/lib/business'
import {fields,type Profile} from '@/lib/business-model'

const desk='/business/espace'
const admin='/admin/partenariats/business'
const field=(form:FormData,k:string)=>String(form.get(k)??'').trim()
export async function auth(form:FormData){
 const db=await createClient()
 const dest=desk+'?tier='+(Number(field(form,'tier'))||1)
 const email=field(form,'email'),password=String(form.get('password')??'')
 if(field(form,'mode')==='register'){
  const site=(process.env.NEXT_PUBLIC_SITE_URL||'https://ewukai.vercel.app').replace(/\/$/,'')
  const {data,error}=await db.auth.signUp({email,password,options:{emailRedirectTo:site+dest,data:{full_name:field(form,'name')}}})
  if(error)redirect(desk+'?msg=signup')
  if(!data.session)redirect(desk+'?msg=mail')
 }else{
  const {error}=await db.auth.signInWithPassword({email,password})
  if(error)redirect(desk+'?msg=login')
 }
 redirect(dest)
}

export async function submit(form:FormData){
 const user=await account()
 if(!user?.email || !user.email_confirmed_at)redirect(desk+'?msg=mail')
 const tier=Number(field(form,'tier'))
 const rate=(await rates()).find(r=>r.tier===tier)
 if(!rate||rate.price!==Number(field(form,'price')))redirect(desk+'?msg=price')
 const profile={} as Profile
 for(const [key,,max] of fields){
  const value=field(form,key)
  if(value.length>max || (!value && ['name','sector','city','phone','description'].includes(key)))redirect(desk+'?msg=invalid')
  if(value && ['website','social','logo','banner'].includes(key)){
   let url:URL
   try{url=new URL(value)}catch{redirect(desk+'?msg=invalid')}
   if(url.protocol!=='https:'||url.username||url.password)redirect(desk+'?msg=invalid')
   profile[key]=url.href
  }else profile[key]=value
 }
 if(!/^\+?[0-9 ()-]{7,25}$/.test(profile.phone)|| (profile.whatsapp&&!/^\+?\d{8,15}$/.test(profile.whatsapp))||!form.has('consent'))redirect(desk+'?msg=invalid')
 const {error}=await createAdminClient().from('business_orders').insert({profile,tier,price:rate.price,email:user.email,owner_id:user.id})
 if(error)redirect(desk+'?msg='+(error.code==='23505'?'pending':'error'))
 redirect(desk+'?msg=sent')
}

export async function review(form:FormData){
 const {userId,supabase}=await requirePlatformSuperAdmin()
 const db=createAdminClient()
 const id=field(form,'id'),action=field(form,'action')
 const fail=(code='error'):never=>redirect(admin+'?msg='+code)
 if(action==='rate'){
  const price=Number(field(form,'price'))
  if(!Number.isInteger(price)||price<1||price>100000000)fail()
  const {error}=await db.from('business_rates').update({price,instructions:field(form,'instructions')}).eq('tier',Number(field(form,'tier'))).select('tier').single()
  if(error)fail()
 }else if(action==='pay'){
  if(!form.has('verified'))fail()
  const wave=field(form,'method')==='wave'
  if(!wave&&field(form,'method')!=='other')fail()
  const {error}=wave?await supabase.rpc('review_ewukai_wave',{
    p_target:id,p_kind:'business',p_amount:Number(field(form,'amount')),p_reference:field(form,'reference'),p_slot:Number(field(form,'slot'))||null
  }):await db.rpc('business_activate',{target:id,actor:userId,position_id:Number(field(form,'slot'))||null})
  if(error)fail(error.code==='23P01'?'overlap':error.code==='23505'?'duplicate':'error')
 }else{
  const transitions:Record<string,[string,string]>={approve:['pending','approved'],reject:['pending','rejected'],pause:['live','paused'],resume:['paused','live'],cancel:['approved','rejected']}
  if(!Object.hasOwn(transitions,action))fail()
  const [from,status]=transitions[action]
  const {error}=await db.from('business_orders').update({status,reviewed_by:userId,note:field(form,'note').slice(0,350)}).eq('id',id).eq('status',from).select('id').single()
  if(error)fail(error.code==='23P01'?'overlap':'error')
 }
 revalidatePath('/')
 revalidatePath('/business','layout')
 revalidatePath(admin)
 redirect(admin+'?msg=saved')
}