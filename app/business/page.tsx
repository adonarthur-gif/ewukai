import Link from 'next/link'
import {ArrowRight,Store,Radio,Star,Award} from 'lucide-react'
import {rates} from '@/lib/business'
import {plans,money} from '@/lib/business-model'
export default async function Page(){
 const offers=await rates()
 return <>
 <section className="hero">
 <span className="tag">EWUKAI BUSINESS</span>
 <h1>Faites connaître votre entreprise <span className="text-emerald-200">aux communautés.</span></h1>
 <p className="max-w-xl text-slate-100">Présentez vos services, partagez vos offres et permettez aux membres de vous contacter directement.</p>
 <div className="row mt-7"><a href="#offres" className="btn soft">Choisir une formule <ArrowRight size={17}/></a>
 <Link className="px-2 py-3 text-sm font-bold" href="/business/annuaire">Explorer l’annuaire ↗</Link></div>
 </section>
 <section id="offres" className="scroll-mt-6 pt-3"><h2>Une vitrine pour chaque budget</h2>
 <p className="muted mb-5">Un mois de diffusion, sans renouvellement automatique. Les espaces partagés dépendent des places libres sur l’accueil.</p>
 <div className="gridbox">{offers.map(({tier,price})=>{
 const Icon=[Store,Radio,Star,Award][tier-1]
 return <article key={tier} className={'card flex flex-col gap-4 '+(tier===3?'ring-2 ring-emerald-600':'')}>
 <Icon className="rounded-xl bg-emerald-50 p-3 text-emerald-800" size={48}/>
 <h3>{plans[tier-1].name}</h3><p className="text-xl font-bold">{money(price)}<small className="muted"> / mois</small></p>
 <p className="muted flex-1">{plans[tier-1].detail}</p>
 <Link className={'btn '+(tier===3?'':'soft')} href={'/business/espace?tier='+tier}>Choisir <ArrowRight size={16}/></Link></article>})}</div>
 <p className="notice">Déposez votre demande gratuitement. Après validation du contenu, vous recevrez les consignes de règlement dans votre espace. Le paiement en ligne sera disponible ultérieurement.</p>
 </section></>
}