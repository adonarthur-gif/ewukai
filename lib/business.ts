import 'server-only'
import {createAdminClient} from '@/lib/supabase/admin'
import {createClient} from '@/lib/supabase/server'
import type {Listing,Rate} from './business-model'
export const day=()=>new Date().toISOString().slice(0,10)
export async function account(){
 const db=await createClient()
 return (await db.auth.getUser()).data.user
}
export async function rates():Promise<Rate[]>{
 const {data,error}=await createAdminClient().from('business_rates').select('*').order('tier')
 if(error)throw error
 return data??[]
}
export async function directory(id?:string):Promise<Listing[]>{
 if(id && !/^[a-f0-9-]{36}$/i.test(id))return []
 const d=day()
 let query=createAdminClient().from('business_orders').select('id,tier,profile').eq('status','live').lte('starts',d).gte('ends',d).order('tier',{ascending:false}).order('created_at',{ascending:false})
 if(id)query=query.eq('id',id)
 const {data,error}=await query
 if(error)throw error
 return data??[]
}
