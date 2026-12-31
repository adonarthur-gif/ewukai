import Link from 'next/link'
import {createAdminClient} from '@/lib/supabase/admin'

export default async function WaveAlerts(){
  const db=createAdminClient()
  const [bills,orders]=await Promise.all([
    db.from('subscription_invoices').select('id,invoice_number,total_xof,wave_reported_at')
      .eq('status','open').not('wave_reported_at','is',null).order('wave_reported_at'),
    db.from('business_orders').select('id,profile,price,wave_reported_at')
      .eq('status','approved').not('wave_reported_at','is',null).order('wave_reported_at')
  ])
  if(bills.error||orders.error)return <p className="p-3 text-center text-sm text-amber-900">Signalements Wave indisponibles.</p>
  const items=[
    ...bills.data.map(i=>({href:'/admin/billing/'+i.id,name:'Abonnement · '+i.invoice_number,amount:i.total_xof,at:i.wave_reported_at})),
    ...orders.data.map(o=>({href:'/admin/partenariats/business#order-'+o.id,name:'Business · '+o.profile.name,amount:o.price,at:o.wave_reported_at}))
  ].sort((a,b)=>Date.parse(a.at)-Date.parse(b.at))
  if(!items.length)return null
  return <details className="mx-auto my-3 w-[94%] max-w-5xl rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
    <summary className="cursor-pointer font-bold">Wave · Paiements signalés à vérifier ({items.length})</summary>
    <p className="my-3">Heure de déclaration à Abidjan. Contrôlez le relevé marchand avant toute validation.</p>
    <div className="max-h-64 overflow-y-auto">
      {items.map(item=><Link key={item.href} href={item.href} className="mb-2 flex flex-wrap justify-between gap-2 rounded-xl bg-white p-3 hover:underline">
        <strong className="break-all">{item.name}</strong>
        <span>{Number(item.amount).toLocaleString('fr-FR')} FCFA · {new Date(item.at).toLocaleString('fr-FR',{timeZone:'Africa/Abidjan'})} →</span>
      </Link>)}
    </div>
  </details>
}