'use client'
import {useState} from 'react'
import {Copy,CheckCircle2,Clock3} from 'lucide-react'
import {reportWave} from '@/app/actions/report-wave'

export function CopyAmount({value}:{value:number}){
  const [result,set]=useState('')
  async function copy(){
    try{
      await navigator.clipboard.writeText(String(value))
      set('Montant copié · '+value)
    }catch{set('Sélectionnez le montant ci-dessus pour le copier.')}
  }
  return <div className="mt-2">
    <button type="button" onClick={copy} className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-sky-200 bg-white px-4 py-3 font-bold text-sky-900">
      <Copy size={16}/> Copier le montant
    </button>
    <p role="status" className="mt-1 text-xs">{result}</p>
  </div>
}

export function ReportBox({kind,id,reported,enabled=true,children}:{kind:'business'|'subscription',id:string,reported:boolean,enabled?:boolean,children:React.ReactNode}){
  const [state,set]=useState('ready')
  async function send(){
    if(state==='pending')return
    set('pending')
    try{set(await reportWave(kind,id)?'sent':'error')}catch{set('error')}
  }
  const progress=(sent:boolean)=><ol aria-label="Étapes du règlement" className="mb-4 flex items-start justify-between gap-1 text-center text-xs font-semibold">
    {['Facture','Paiement','Vérification'].map((label,i)=>{
      const step=sent?2:1
      return <li key={label} aria-current={i===step?'step':undefined} className="relative flex min-w-0 flex-1 flex-col items-center gap-1.5">
        {i>0&&<span aria-hidden="true" className={'absolute right-[calc(50%+18px)] top-3.5 h-0.5 w-[calc(100%-32px)] '+(i<=step?'bg-emerald-500':'bg-slate-200')}/>}
        <span className={'grid h-7 w-7 place-items-center rounded-full '+(i<step?'bg-emerald-100 text-emerald-800':i===step?'bg-sky-800 text-white':'bg-slate-100 text-slate-600')}>
          {i<step?<CheckCircle2 size={16} aria-label="Terminé"/>:i+1}
        </span>
        <span className={i===step?'text-sky-900':'text-slate-600'}>{label}</span>
      </li>
    })}
  </ol>
  if(reported||state==='sent')return <>{progress(true)}<div role="status" className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">
    <Clock3 className="mb-2" size={22}/>
    <strong>Paiement signalé · Vérification en attente</strong>
    <p className="mt-2">EWUKAI a reçu votre déclaration. Conservez le reçu Wave et ne payez pas une deuxième fois. Si vous avez signalé un paiement par erreur, contactez le support.</p>
  </div></>
  if(!enabled)return <>{children}</>
  return <>{progress(false)}{children}
    <div className="mt-4 text-center text-sm">
      <p className="mb-2 text-slate-600">Transfert confirmé dans Wave ? Prévenez EWUKAI sans saisir de référence.</p>
      <button type="button" disabled={state==='pending'} onClick={send}
        className="w-full cursor-pointer rounded-xl border border-emerald-700 bg-emerald-50 px-3 py-3 font-bold text-emerald-900 hover:bg-emerald-100 disabled:opacity-60">
        {state==='pending'?'Envoi…':'J’ai effectué le paiement'}
      </button>
      {state==='error'&&<p role="alert" className="mt-2 text-red-800">Envoi non confirmé. Actualisez la page ou contactez le support. Ne renvoyez pas d’argent.</p>}
    </div>
  </>
}