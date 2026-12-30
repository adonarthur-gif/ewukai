import { QRCodeSVG } from 'qrcode.react'
import { waveMerchantId } from '@/lib/wave-merchant'

export default function WaveMerchant({link, beneficiary, amount, destination}: {
  link: string
  beneficiary: string
  destination: string
  amount?: string
}) {
  if (!waveMerchantId(link) || !beneficiary.trim()) return null
  return <div className="mt-3 rounded-2xl border border-sky-200 bg-sky-50 p-4 text-center text-sm text-slate-900">
    <p className="font-semibold">Bénéficiaire à vérifier dans Wave</p>
    <p className="break-words text-lg font-black">{beneficiary}</p>
    {amount && <p className="mt-3">Montant à saisir <strong className="block text-xl">{amount}</strong></p>}
    <QRCodeSVG value={link} size={222} marginSize={4} level="M"
      title="Scanner avec Wave pour régler EWUKAI" className="mx-auto my-3 h-auto max-w-full rounded-xl"/>
    <a href={link} target="_blank" rel="noopener noreferrer"
      className="block rounded-xl bg-sky-800 px-3 py-3 font-bold text-white">Ouvrir Wave ↗</a>
    {/^CI[0-9]{8}$/.test(destination) && (
      <details className="mt-3 rounded-xl bg-white p-3">
        <summary className="cursor-pointer font-bold">Virement entre entreprises</summary>
        <p className="mt-2">Compte Wave B2B</p>
        <strong className="select-all text-lg">{destination.match(/.{2}/g)?.join(' ')}</strong>
        <p>Utilisez le virement B2B uniquement si vous n’avez pas déjà payé par QR ou par lien.</p>
      </details>
    )}
    <p className="mt-3 leading-5">Scannez le QR ou ouvrez Wave. Si le nom diffère, annulez. Après règlement, conservez votre reçu. Pour faciliter la vérification, indiquez au support la facture, le nom du payeur et l’heure du versement. Aucune référence Wave à saisir. Ne payez pas une seconde fois.</p>
  </div>
}
