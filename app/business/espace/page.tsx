import {ReportBox} from '@/components/wave-controls'
import CollectionOptions from '@/components/collection-options'
import {collectionAccounts} from '@/lib/collection-accounts'
import Link from 'next/link'
import {account,rates,day} from '@/lib/business'
import {createAdminClient} from '@/lib/supabase/admin'
import {state,dateFR,plans,money,type Order} from '@/lib/business-model'
import {auth} from '../actions'
import Editor,{Print} from './editor'
const messages:Record<string,string>={
 signup:'Inscription impossible. Vérifiez votre adresse et le mot de passe ou connectez-vous avec votre compte existant.',
 mail:'Confirmez votre adresse depuis le courriel reçu, puis revenez dans Mon espace.',
 login:'Connexion impossible. Vérifiez vos identifiants et la confirmation de votre adresse.',
 pending:'Une demande est déjà en cours.',invalid:'Vérifiez les champs et vos liens HTTPS.',
 error:'Envoi impossible. Réessayez plus tard.',price:'Le tarif a changé. Vérifiez le montant avant de renvoyer.',
 sent:'Demande reçue. Vous pourrez suivre sa validation sur cette page.'
}
export default async function Page({searchParams}:{searchParams:Promise<{tier?:string,msg?:string,new?:string}>}){
 const query=await searchParams
 const user=await account()
 const notice=query.msg&&Object.hasOwn(messages,query.msg)&&<p role="status" className="notice">{messages[query.msg]}</p>
 if(!user)return <div className="mx-auto max-w-lg"><h1>Espace annonceur</h1>{notice}
 <p className="muted mb-5">Utilisez votre compte EWUKAI ou créez-en un pour votre entreprise.</p>
 {[false,true].map(register=><details key={String(register)} open={!register} className="card mb-3">
 <summary>{register?'Créer un compte':'Se connecter'}</summary>
 <form className="stack mt-5" action={auth}>
 <input type="hidden" name="mode" value={register?'register':'login'}/>
 <input type="hidden" name="tier" value={query.tier??''}/>
 {register&&<label>Nom du responsable<input name="name" required maxLength={100}/></label>}
 <label>Adresse e-mail privée<input name="email" type="email" autoComplete="email" required/></label>
 <label>Mot de passe{register?' · 8 caractères minimum':''}<input name="password" type="password" autoComplete={register?'new-password':'current-password'} minLength={register?8:1} required/></label>
 <button className="btn">{register?'Créer mon compte':'Accéder à mon espace'}</button>
 </form></details>)}</div>
 const {data,error}=await createAdminClient().from('business_orders').select('*').eq('owner_id',user.id).order('created_at',{ascending:false})
 if(error)throw error
 const rows:(Order & {wave_reported_at?:string|null})[]=data??[]
 const accounts=rows.some(o=>o.status==='approved')?await collectionAccounts(true):[]
 const offers=await rates(),today=day(),last=rows[0]
 const available=!rows.some(o=>['pending','approved'].includes(o.status))
 const tier=offers.find(r=>r.tier===Number(query.tier))?.tier??last?.tier??1
 return <><div className="row justify-between"><h1>Mon espace annonceur</h1><form method="post" action="/signout"><button className="link cursor-pointer">Déconnexion</button></form></div>
 <p className="muted mb-4 break-all">{user.email} · Adresse privée</p>{notice}
 {available&&(!last||query.new||query.tier)?<Editor initial={tier} offers={offers.map(r=>({...r,instructions:''}))} previous={last?.profile}/>:available&&<Link className="btn mb-4" href="/business/espace?new=1">{last?.status==='rejected'?'Corriger ma demande':'Renouveler ma vitrine'}</Link>}
 <div className="stack mt-5">{rows.map((o,i)=>{
 const info=offers.find(r=>r.tier===o.tier)?.instructions
 return <article className="card stack" key={o.id}><div className="row justify-between"><h3>{o.profile.name}</h3><span className="tag">{o.status==='approved'&&o.wave_reported_at?'Vérification en attente':state(o,today)}</span></div>
 {o.note&&<p className="notice">{o.note}</p>}
 {o.starts&&o.ends&&<p>Du {dateFR(o.starts)} au {dateFR(o.ends)} · Accueil : {o.impressions} affichages et {o.clicks} clics</p>}
 {o.status==='live'&&o.starts&&o.starts<=today&&o.ends&&o.ends>=today&&<Link className="link" href={'/business/annuaire/'+o.id}>Voir ma vitrine ↗</Link>}
 {!i&&o.ends&&Date.parse(o.ends)-Date.parse(today)<=604800000&&<p className="notice">Votre période se termine le {dateFR(o.ends)}. Pensez à renouveler votre vitrine.</p>}
 {o.status==='approved'&&!o.paid_at&&Number.isSafeInteger(o.price)&&o.price>0&&<>
 <ReportBox kind="business" id={o.id} reported={!!o.wave_reported_at} enabled={!!accounts?.some(a=>a.provider==="wave"&&a.payment_url)}>
 {accounts?.length?<><p>Facture {o.id} · {money(o.price)}</p><CollectionOptions accounts={accounts} amount={money(o.price)}/></>:null}
 </ReportBox>
 <p className="notice">{o.wave_reported_at?"Vérification en cours.":info||(!accounts?.length?'Contactez EWUKAI pour obtenir les modalités de règlement.':'Besoin d’aide pour le règlement ?')} <Link className="link" href="/contact">Contacter EWUKAI</Link></p>
 </>}
 {o.status!=='rejected'&&<details><summary>{o.paid_at?'Reçu de règlement':'Facture pro forma'}</summary>
 <section className="invoice stack mt-4"><strong>EWUKAI Business · {o.paid_at?'Reçu':'Pro forma'} · {o.id}</strong>
 <p>{dateFR(o.paid_at??o.created_at)} · {o.profile.name} · {o.email}</p>
 <p>{plans[o.tier-1].name} · 1 mois · {money(o.price)} · {o.paid_at?'Encaissé':'Non réglé'}</p>
 <Print/></section></details>}
 </article>
 })}</div></>
}