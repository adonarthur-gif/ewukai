import Image from 'next/image'
import {MapPin,Phone,Globe} from 'lucide-react'
import type {Profile} from '@/lib/business-model'

export function Visual({p}:{p:Profile}){
 return <div className="relative mb-4 pb-7">
 {p.banner && /^https:\/\//.test(p.banner)?<Image unoptimized src={p.banner} alt="" referrerPolicy="no-referrer" width={900} height={300} className="aspect-[3/1] w-full rounded-xl object-contain"/>:<div className="aspect-[3/1] rounded-xl bg-gradient-to-br from-slate-900 via-teal-900 to-emerald-500"/>}
 <div className="absolute bottom-0 left-4 grid h-16 w-16 place-items-center overflow-hidden rounded-2xl border-4 border-white bg-emerald-100 text-xl font-black">
 {p.logo && /^https:\/\//.test(p.logo)?<Image unoptimized src={p.logo} alt="" referrerPolicy="no-referrer" width={56} height={56} className="object-contain"/>:p.name.slice(0,2).toUpperCase()}</div>
 </div>
}
export function Showcase({p,preview=false}:{p:Profile,preview?:boolean}){
 return <article className="card stack mx-auto w-full max-w-3xl">
 <Visual p={p}/><div><span className="tag">{p.sector}</span><h2>{p.name}</h2>
 <p className="muted flex items-center gap-1"><MapPin size={16}/>{[p.city,p.address].filter(Boolean).join(' · ')}</p></div>
 <p className="whitespace-pre-line">{p.description}</p>
 {p.offer&&<p className="rounded-xl bg-emerald-50 p-4 font-semibold text-emerald-900">{p.offer}</p>}
 <div className="row">
 {preview?<p>{[p.phone,p.whatsapp,p.website,p.social].filter(Boolean).join(' · ')}</p>:<>
 <a className="btn" href={'tel:'+p.phone}><Phone size={16}/>{p.phone}</a>
 {p.whatsapp&&<a rel="noopener noreferrer" target="_blank" className="btn soft" href={'https://wa.me/'+p.whatsapp.replace(/\D/g,'')}>WhatsApp</a>}
 {[[p.website,'Site web'],[p.social,'Réseau social']].map(([url,label])=>url&&<a key={label} href={url} className="btn soft" rel="sponsored noopener noreferrer" target="_blank"><Globe size={16}/>{label}</a>)}</>}
 </div></article>
}