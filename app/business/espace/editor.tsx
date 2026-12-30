'use client'
import {useState} from 'react'
import {useFormStatus} from 'react-dom'
import {fields,money,plans,type Profile,type Rate} from '@/lib/business-model'
import {Showcase} from '../showcase'
import {submit} from '../actions'

export function Print(){return <button type="button" className="link cursor-pointer" onClick={()=>window.print()}>Imprimer ou enregistrer en PDF</button>}
function Send(){
 const {pending}=useFormStatus()
 return <button disabled={pending} className="btn">{pending?'Envoi…':'Soumettre pour validation'}</button>
}
export default function Editor({offers,initial,previous}:{offers:Rate[],initial:number,previous?:Profile}){
 const [tier,select]=useState(initial)
 const [draft,set]=useState<Profile>(previous??Object.fromEntries(fields.map(([k])=>[k,''])) as Profile)
 const [preview,show]=useState(false)
 const rate=offers.find(r=>r.tier===tier)!
 return <form className="stack" action={submit} onSubmit={e=>{
  if(!preview){e.preventDefault();show(true)}
 }}>
 <input type="hidden" name="price" value={rate.price}/>
 <div hidden={preview}>
 <section className="card">
 <label>1 · Formule mensuelle<select name="tier" value={tier} onChange={e=>select(Number(e.target.value))}>
 {offers.map(r=><option key={r.tier} value={r.tier}>{plans[r.tier-1].name} · {money(r.price)}</option>)}</select></label>
 <p className="muted mt-2">{plans[tier-1].detail}</p>
 <h2>2 · Informations publiques</h2><p className="muted mb-4">Les champs marqués * sont obligatoires. Utilisez uniquement des coordonnées professionnelles.</p>
 <div className="grid gap-4 sm:grid-cols-2">
 {fields.map(([key,label,max],i)=>{
 const url=i>=7&&key!=='offer'
 const props={name:key,value:draft[key],required:i<5,maxLength:max,onChange:(e:React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement>)=>set({...draft,[key]:e.target.value})}
 return <label key={key} className={i===4?'sm:col-span-2':''}>{label}{i<5?' *':''}
 {i===4?<textarea {...props} rows={4}/>:<input {...props} type={url?'url':key==='phone'||key==='whatsapp'?'tel':'text'}
 pattern={url?'https://.+':key==='whatsapp'?'[+]?[0-9]{8,15}':key==='phone'?'[+0-9 \\(\\)\\-]{7,25}':undefined}
 placeholder={url?'https://…':key==='whatsapp'?'+2250700000000':''}/>}</label>
 })}
 </div>
 <p className="muted my-4">Pour les images, collez un lien HTTPS public et direct. Vous pouvez aussi laisser ces champs vides.</p>
 <button type="button" className="btn" onClick={e=>{const form=e.currentTarget.form
 if(!form)return
 for(const key of ['website','social','logo','banner']){
  const input=form.elements.namedItem(key) as HTMLInputElement
  input.setCustomValidity('')
  if(input.value){
   try{const u=new URL(input.value)
    if(u.protocol!=='https:'||u.username||u.password)throw Error()
   }catch{input.setCustomValidity('Utilisez une adresse HTTPS valide sans identifiants.')}
  }
 }
 if(form.reportValidity()){show(true);window.scrollTo(0,0)}}}>Prévisualiser ma vitrine →</button>
 </section></div>
 {preview&&<>
 <h3>3 · Aperçu avant envoi</h3><Showcase p={draft} preview/>
 <section className="card stack"><strong>{plans[tier-1].name} · {money(rate.price)} pour un mois</strong>
 <label><input type="checkbox" required name="consent"/> J’autorise la publication de ces informations et confirme disposer des droits sur les visuels.</label>
 <p className="muted">Cette demande ne déclenche aucun débit. Attendez la validation avant tout règlement.</p>
 <div className="row"><button className="btn soft" type="button" onClick={()=>{show(false);window.scrollTo(0,0)}}>Modifier</button><Send/></div></section>
 </>}
 </form>
}