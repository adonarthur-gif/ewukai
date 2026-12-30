import 'server-only'
import {createAdminClient} from '@/lib/supabase/admin'

export async function eligibleWaveInvoice(id:string,organization:string,amount:number){
  const db=createAdminClient()
  const {data:bill}=await db.from('subscription_invoices').select('subscription_id,plan_id,billing_cycle')
    .eq('id',id).eq('organization_id',organization).eq('status','open').eq('currency','XOF')
    .eq('amount_paid_xof',0).eq('total_xof',amount).in('plan_code',['standard','pro'])
    .in('billing_cycle',['monthly','yearly']).maybeSingle()
  if(!bill)return false
  const [subscription,attempts]=await Promise.all([
    db.from('organization_subscriptions').select('id').eq('id',bill.subscription_id)
      .eq('organization_id',organization).eq('plan_id',bill.plan_id).eq('billing_cycle',bill.billing_cycle)
      .eq('status','pending_payment').maybeSingle(),
    db.from('subscription_payment_attempts').select('id').eq('invoice_id',id)
      .in('status',['created','checkout_ready','pending','confirmed','anomaly']).limit(1)
  ])
  return !!subscription.data && attempts.data?.length===0
}