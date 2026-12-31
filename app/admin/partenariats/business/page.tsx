import Link from 'next/link'
import {requirePlatformSuperAdmin} from '@/lib/auth/platform-admin'
import {createAdminClient} from '@/lib/supabase/admin'
import {rates,day} from '@/lib/business'
import {state,dateFR,plans,money,type Order} from '@/lib/business-model'
import {review} from '@/app/business/actions'
import {Showcase} from '@/app/business/showcase'
import '@/app/business/business.css'

export default async function Page({searchParams}:{searchParams:Promise<{msg?:string}>}){
 await requirePlatformSuperAdmin()
 const {msg}=await searchParams
 const {data,error}=await createAdminClient().from('business_orders').select('*').order('created_at',{ascending:false})
 if(error)throw error
 const rows:(Order & {wave_reported_at?:string|null})[]=data??[]
 const offers=await rates(),today=day()
 return <div className="eb"><main className="wrap stack pt-6">
 <Link className="link" href="/admin/partenariats">← Publicités &amp; Partenariats</Link>
 <h1>EWUKAI Business</h1>
 {msg&&<p className="notice" role="status">{msg==='saved'?'Enregistrement confirmé.':msg==='duplicate'?'Référence Wave déjà utilisée.':msg==='overlap'?'Emplacement réservé sur cette période. Choisissez un autre emplacement.':'Action impossible. Vérifiez le statut de la commande.'}</p>}
 <div className="gridbox">{[['Demandes à examiner',rows.filter(o=>o.status==='pending').length],['Règlements attendus',rows.filter(o=>o.status==='approved').length],['Recettes Business',money(rows.reduce((n,o)=>o.paid_at?n+o.price:n,0))]].map(([label,value])=>
 <div className="card" key={label}><p className="muted">{label}</p><h3>{value}</h3></div>)}</div>
 <Link className="card link" href="/admin/settings#encaissements">Gérer les comptes d’encaissement · Wave, Orange Money et autres →</Link>
 <details className="card"><summary>Tarifs mensuels et consignes de règlement</summary>
 <p className="muted my-4">Une modification de prix concerne les nouvelles demandes. Les consignes sont visibles par les annonceurs après approbation. Ne saisissez aucun code secret.</p>
 <div className="grid gap-5 md:grid-cols-2">{offers.map(r=><form key={r.tier} className="card stack" action={review}>
 <input type="hidden" name="tier" value={r.tier}/>
 <label>{plans[r.tier-1].name} · FCFA<input type="number" required min={1} max={100000000} name="price" defaultValue={r.price}/></label>
 <label>Consignes complémentaires (sans numéro de compte)<textarea name="instructions" maxLength={500} defaultValue={r.instructions}/></label>
 <button className="btn" name="action" value="rate">Enregistrer</button></form>)}</div></details>
 <h2>Demandes et campagnes ({rows.length})</h2>
 {!rows.length&&<p className="card">Aucune demande pour le moment.</p>}
 {rows.map(o=><article key={o.id} id={'order-'+o.id} className="card stack scroll-mt-48">
 {o.status==='approved'&&o.wave_reported_at&&<p className="notice">Paiement Wave signalé le {new Date(o.wave_reported_at).toLocaleString('fr-FR',{timeZone:'Africa/Abidjan'})}. Vérifiez le versement avant de publier.</p>}
 <div className="row justify-between"><h3>{o.profile.name}</h3><span className="tag">{state(o,today)}</span></div>
 <p>{plans[o.tier-1].name} · {money(o.price)} · {o.email} · {dateFR(o.created_at)}</p>
 <p className="muted">{o.id} {o.starts&&o.ends&&' · '+dateFR(o.starts)+' – '+dateFR(o.ends)+' · '+o.impressions+' affichages · '+o.clicks+' clics'}</p>
 <details><summary>Examiner la fiche et les liens</summary><Showcase p={o.profile} preview/><p className="muted">{o.profile.logo} {o.profile.banner}</p></details>
 {o.note&&<p>{o.note}</p>}
 {o.status==='approved'&&<form action={review} className="stack rounded-xl bg-emerald-50 p-4">
 <input type="hidden" name="id" value={o.id}/>
 {o.tier===4&&<label>Emplacement exclusif<select name="slot" required><option value="">Choisir</option>{[1,2,3].map(n=><option key={n} value={n}>Emplacement {n}</option>)}</select></label>}
 <label>Moyen vérifié<select required name="method" defaultValue={o.wave_reported_at?'wave':''}><option value="">Choisir le moyen reçu</option><option value="wave">Wave Business</option><option value="other">Autre moyen hors Wave</option></select></label>
 <label>Montant reçu en FCFA<input name="amount" type="number" min={o.price} max={o.price} required/></label>
 <label>Référence du relevé marchand (obligatoire pour Wave)<input name="reference" minLength={5} maxLength={100}/></label>
 <label><input type="checkbox" required name="verified"/> J’ai vérifié la réception de {money(o.price)} sur le compte EWUKAI pour cette commande.</label>
 <button className="btn" name="action" value="pay">Confirmer l’encaissement et programmer</button></form>}
 <form action={review} className="stack"><input type="hidden" name="id" value={o.id}/>
 {['approved','pending'].includes(o.status)&&<><label>Message à l’annonceur<textarea name="note" maxLength={350}/></label>
 <div className="row">{o.status==='pending'&&<button className="btn" name="action" value="approve">Approuver le contenu</button>}
 <button className="btn soft" name="action" value={o.status==='pending'?'reject':'cancel'}>Renvoyer pour correction</button></div></>}
 {o.ends&&o.ends>=today&&<button className="btn soft" name="action" value={o.status==='live'?'pause':'resume'}>{o.status==='live'?'Suspendre':'Réactiver'}</button>}
 </form></article>)}
 </main></div>
}