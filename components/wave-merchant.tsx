import Image from 'next/image'
import {ArrowUpRight} from 'lucide-react'
import {CopyAmount} from './wave-controls'
import {QRCodeSVG} from 'qrcode.react'
import {waveMerchantId} from '@/lib/wave-merchant'

export default function WaveMerchant({link, beneficiary, amount, destination}: {
  link: string
  beneficiary: string
  destination: string
  amount?: string
}) {
  if (!waveMerchantId(link) || !beneficiary.trim()) return null
  const value=Number(amount?.replace(/\s|FCFA|XOF/g,''))
  return <div className="@container rounded-2xl border border-sky-100 bg-sky-50 p-4 text-center text-sm text-slate-900">
    <div className="grid items-center gap-4 @[460px]:grid-cols-[1fr_244px]">
      <div className="min-w-0">
        <div className="flex items-center justify-center gap-2">
          <Image src="/payment-logos/wave.png" alt="Wave" width={48} height={48} className="h-12 w-12 rounded-xl bg-white object-contain"/>
          <div className="text-left">
            <p className="text-xs font-medium text-slate-600">Bénéficiaire</p>
            <p className="break-all text-lg font-black">{beneficiary}</p>
          </div>
        </div>
        {amount && <div className="mt-4">
          <p className="text-xs font-semibold text-slate-600">Montant à saisir dans Wave</p>
          <strong className="mt-1 block select-all text-3xl font-black tracking-tight">{amount}</strong>
          {Number.isSafeInteger(value)&&value>0&&<CopyAmount value={value}/>}
        </div>}
        <a href={link} target="_blank" rel="noopener noreferrer"
          className="mt-3 flex min-h-12 items-center justify-center gap-1 rounded-xl bg-sky-800 px-3 py-3 font-bold text-white hover:bg-sky-900">
          Payer avec Wave <ArrowUpRight size={18} aria-hidden="true"/>
        </a>
      </div>
      <div className="min-w-0">
        <QRCodeSVG value={link} size={244} marginSize={4} level="M"
          title="Scanner avec Wave pour régler EWUKAI" className="mx-auto h-auto max-w-full rounded-xl"/>
        <p className="mt-2 text-xs font-medium text-slate-600">Ou scannez ce QR avec Wave</p>
      </div>
    </div>
    <p className="mt-4 text-xs leading-5 text-slate-700">Vérifiez le bénéficiaire et le montant dans Wave avant de confirmer. Conservez votre reçu.</p>
    {/^CI[0-9]{8}$/.test(destination) && (
      <details className="mt-3 rounded-xl bg-white p-3">
        <summary className="cursor-pointer font-semibold">Virement entre entreprises</summary>
        <p className="mt-2">Compte Wave B2B</p>
        <strong className="select-all text-lg">{destination.match(/.{2}/g)?.join(' ')}</strong>
        <p>Utilisez ce compte uniquement si vous n’avez pas déjà payé par QR ou par lien.</p>
      </details>
    )}
  </div>
}
