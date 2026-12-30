import Link from 'next/link'
import { requirePlatformSuperAdmin } from '@/lib/auth/platform-admin'
import { createAdminClient } from '@/lib/supabase/admin'
import { slots, today, type Campaign } from '@/lib/partners'
import PartnerCard from '@/components/partner-card'
import { managePartner } from './actions'

const field = 'mt-1 block w-full min-w-0 rounded-xl border border-slate-300 bg-white p-3 font-normal text-slate-950 focus:ring-2 focus:ring-emerald-500'
const button = 'rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-800'
const messages:Record<string,string> = {
  saved:'Modification enregistrée.', draft:'Brouillon enregistré. Vérifiez l’aperçu avant d’activer la campagne.',
  overlap:'Cet emplacement est déjà réservé sur ces dates. Ajustez la période ou suspendez l’autre campagne.',
  invalid:'Enregistrement impossible. Vérifiez les champs et les dates.',
  url:'Utilisez des liens HTTPS valides, sans identifiants.'
}
function Editor({ad}:{ad?:Campaign}) {
  return <form action={managePartner} className="mt-5 grid gap-4 text-sm font-semibold text-slate-700 sm:grid-cols-2">
    <input type="hidden" name="id" value={ad?.id ?? ''}/>
    <label>Annonceur<input className={field} name="advertiser" maxLength={100} required defaultValue={ad?.advertiser}/></label>
    <label>Emplacement sur l’accueil<select name="slot" className={field} defaultValue={ad?.slot ?? 1}>
      {slots.map((s,i)=><option key={s} value={i+1}>{s}</option>)}
    </select></label>
    <label>Début<input type="date" className={field} name="starts" defaultValue={ad?.starts ?? today()} required/></label>
    <label>Fin incluse<input type="date" className={field} name="ends" defaultValue={ad?.ends} required/></label>
    <label>Lien du partenaire<input type="url" name="destination" className={field} required placeholder="https://" defaultValue={ad?.destination}/></label>
    <label>Montant total encaissé (FCFA)<input type="number" min="0" max="999999999999" step="1" name="income" required className={field} defaultValue={ad?.income_xof ?? 0}/></label>
    <label>URL du logo (facultatif)<input className={field} type="url" name="logo" defaultValue={ad?.logo ?? ''} placeholder="https://"/></label>
    <label>URL de la bannière (facultatif)<input className={field} type="url" name="banner" defaultValue={ad?.banner ?? ''} placeholder="https://"/></label>
    <p className="text-xs font-normal leading-5 sm:col-span-2">Utilisez des images publiques HTTPS, un logo carré et une bannière au format 3:1. Les dates suivent l’heure d’Abidjan. Le montant est saisi manuellement et ne déclenche aucun paiement.</p>
    <div><button className={button}>{ad?'Enregistrer les modifications':'Enregistrer en brouillon'}</button></div>
  </form>
}

export default async function Partnerships({searchParams}:{searchParams:Promise<{etat?:string}>}) {
  await requirePlatformSuperAdmin()
  const {etat} = await searchParams
  const {data,error} = await createAdminClient().from('partner_campaigns').select('*').order('created_at',{ascending:false})
  const rows:Campaign[]=data ?? []
  const day=today()
  const number=(v:number)=>v.toLocaleString('fr-FR')
  const date=(v:string)=>v.split('-').reverse().join('/')
  const total=(key:'income_xof'|'impressions'|'clicks')=>number(rows.reduce((n,c)=>n+Number(c[key]),0))
  const notice=etat && Object.hasOwn(messages,etat) ? messages[etat] : null
  return <main className="mx-auto max-w-6xl px-4 py-8 text-slate-950 sm:px-8">
    <h1 className="text-3xl font-black tracking-tight">Publicités &amp; Partenariats</h1>
    <Link href="/admin/partenariats/business" className="my-4 flex items-center justify-between rounded-2xl bg-emerald-800 p-5 font-bold text-white">EWUKAI Business · Demandes, règlements et tarifs <span>→</span></Link>
    <h2 className="font-bold">Campagnes gérées directement</h2>
    <p className="mt-2 text-sm text-slate-600">Trois emplacements sur la page d’accueil. Une seule campagne par emplacement et par période.</p>
    {notice && <p role="status" className="mt-4 rounded-xl border bg-white p-4 font-semibold">{notice}</p>}
    {error ? <p role="alert" className="mt-5 text-red-800">Impossible de charger les campagnes. Réessayez plus tard.</p> : <>
      <div className="my-6 grid gap-3 sm:grid-cols-3">
        {[[total('income_xof')+' FCFA','Recettes déclarées'],[total('impressions'),'Affichages visibles'],[total('clicks'),'Clics']].map(([value,name])=>
          <div key={name} className="rounded-2xl bg-slate-950 p-5 text-white">
            <p className="text-sm text-emerald-300">{name}</p><p className="mt-2 text-2xl font-bold">{value}</p>
          </div>)}
      </div>
      <details className="rounded-2xl border border-slate-200 bg-white p-5" open={!rows.length}>
        <summary className="cursor-pointer font-bold text-emerald-800">Nouvelle campagne</summary>
        <Editor/>
      </details>
      <h2 className="mb-4 mt-8 text-xl font-black">Campagnes ({rows.length})</h2>
      {!rows.length && <p className="text-slate-600">Aucune campagne. Les trois encarts par défaut restent visibles.</p>}
      {rows.map(ad=>{
        const state=ad.ends<day?'Terminée':!ad.enabled?'Hors ligne':ad.starts>day?'Programmée':'En ligne'
        return <article key={ad.id} className="mb-4 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="grid items-center gap-5 md:grid-cols-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">{state} · {slots[ad.slot-1]}</p>
              <h3 className="mt-2 break-words text-xl font-bold">{ad.advertiser}</h3>
              <p className="my-2 text-sm text-slate-600">Du {date(ad.starts)} au {date(ad.ends)}</p>
              <p className="text-sm font-semibold">{number(ad.income_xof)} FCFA · {number(ad.impressions)} affichages · {number(ad.clicks)} clics</p>
              <form action={managePartner} className="mt-4">
                <input type="hidden" name="id" value={ad.id}/>
                {(ad.enabled || ad.ends>=day) && <button className={ad.enabled?'rounded-xl border px-4 py-2 font-bold text-amber-800':button} name="action" value={ad.enabled?'off':'on'}>{ad.enabled?'Suspendre':ad.starts>day?'Programmer':'Activer'}</button>}
              </form>
            </div>
            <div><p className="mb-2 text-xs font-medium text-slate-500">Aperçu · {new URL(ad.destination).hostname}</p>
              <PartnerCard ad={{id:ad.id,advertiser:ad.advertiser,slot:ad.slot,logo:ad.logo,banner:ad.banner,destination:ad.destination}} en={false} preview/></div>
          </div>
          <details className="mt-4 border-t border-slate-100 pt-4">
            <summary className="cursor-pointer text-sm font-bold">Modifier la campagne</summary>
            <Editor ad={ad}/>
          </details>
        </article>
      })}
      <p className="mt-6 text-xs text-slate-500">Un affichage est compté lorsque la moitié de l’encart devient visible. Les compteurs sont indicatifs et les aperçus sont exclus.</p>
    </>}
  </main>
}
