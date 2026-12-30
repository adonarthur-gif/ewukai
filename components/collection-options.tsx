import WaveMerchant from './wave-merchant'
import {waveMerchantId} from '@/lib/wave-merchant'
import Image from 'next/image'
import {methods,isWaveB2B,type CollectionAccount} from '@/lib/collection-accounts'

export default function CollectionOptions({accounts,amount}:{accounts:CollectionAccount[],amount?:string}){
  return <section className="grid min-w-0 gap-3 rounded-2xl bg-emerald-50 p-4 text-sm text-slate-900">
    <h3 className="font-bold">Règlement auprès d’EWUKAI</h3>
    <p>Choisissez un seul moyen de règlement. Vérifiez le nom du bénéficiaire et le montant avant de payer. EWUKAI confirmera la réception manuellement.</p>
    {accounts.map(a=><details key={a.provider} open={a.preferred||accounts.length===1}
      className="min-w-0 rounded-xl border border-emerald-100 bg-white p-4">
      <summary className="cursor-pointer font-bold">{methods.find(m=>m.code===a.provider)?.name}{a.preferred?' · Principal':''}</summary>
      {a.provider==='wave' && waveMerchantId(a.payment_url)
        ? <WaveMerchant link={a.payment_url} destination={a.destination} beneficiary={a.beneficiary} amount={amount}/>
        : <>
      {isWaveB2B(a.provider,a.destination)&&<p className="mt-3 rounded-lg bg-sky-50 p-3 text-sky-900"><strong>Compte Wave Business · B2B</strong><br/>Ce numéro sert aux virements entre entreprises. Si vous payez avec un compte personnel, demandez à EWUKAI un moyen de paiement marchand adapté.</p>}
      <p className="mt-3 break-words">{a.beneficiary}</p>
      <p className="select-all break-all text-lg font-bold">{a.destination}</p>
      {a.qr_url&&<Image src={a.qr_url} alt="QR code marchand" unoptimized width={176} height={176} referrerPolicy="no-referrer" className="my-3 max-w-full object-contain"/>}
      {a.provider!=='wave'&&a.payment_url&&<a href={a.payment_url} target="_blank" rel="noopener noreferrer" className="mt-2 block break-all font-bold text-emerald-800 underline">Ouvrir le lien marchand · {new URL(a.payment_url).hostname} ↗</a>}
        </>}
    </details>)}
    <p>Si vous avez déjà réglé, attendez la confirmation avant tout nouvel envoi.</p>
  </section>
}