import Link from 'next/link'
import {directory} from '@/lib/business'
import {Visual} from '../showcase'
export default async function Page({searchParams}:{searchParams:Promise<{q?:string,city?:string}>}){
 const {q='',city=''}=await searchParams
 const list=await directory()
 const clean=(s:string)=>String(s).trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 const results=list.filter(({profile:p})=>clean([p.name,p.sector,p.description].join(' ')).includes(clean(q))&&clean(p.city).includes(clean(city)))
 return <>
 <span className="tag">PARTENAIRES</span><h1>Les entreprises de la communauté</h1>
 <form className="card mb-6 grid items-end gap-3 md:grid-cols-[2fr_1fr_auto]">
 <label>Entreprise, service ou activité<input name="q" defaultValue={q} placeholder="Ex. Assurance"/></label>
 <label>Ville<input name="city" defaultValue={city} placeholder="Ex. Abidjan"/></label>
 <button className="btn">Rechercher</button></form>
 {(q||city)&&<Link href="/business/annuaire" className="link mb-4 inline-block">Effacer les filtres</Link>}
 <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{results.map(({id,profile:p,tier})=>
 <Link key={id} className="card transition hover:ring-2 hover:ring-emerald-600" href={'/business/annuaire/'+id}>
 <Visual p={p}/><span className="tag">{tier===4?'Sponsor officiel · ':tier===3?'À la une · ':''}{p.sector}</span>
 <h3 className="my-3">{p.name}</h3><p className="muted">{p.city}</p><p className="my-3 line-clamp-2">{p.description}</p>
 <span className="link">Voir la vitrine →</span></Link>)}</div>
 {!results.length&&<section className="hero text-center"><h2>{list.length?'Aucune entreprise ne correspond à votre recherche.':'Votre entreprise pourrait être la première ici.'}</h2>
 <Link href="/business" className="btn soft">Découvrir les formules</Link></section>}
 </>
}