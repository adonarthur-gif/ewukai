import {waveMerchantId} from '@/lib/wave-merchant'
import {collectionAccounts,methods} from '@/lib/collection-accounts'
import {saveCollection} from './collection-actions'
import CollectionOptions from '@/components/collection-options'

const messages:Record<string,string>={
  saved:'Compte enregistré. Vérifiez son statut ci-dessous.',
  stale:'Ce compte a changé depuis votre dernière consultation. Vérifiez les informations et recommencez.',
  url:'Utilisez des liens HTTPS publics sans identifiants.',
  invalid:'Vérifiez le bénéficiaire, le compte et le statut.',
  waveLink:'Ce lien ne correspond pas au QR Wave enregistré pour EWUKAI. Copiez le lien complet du PDF.',
  wave:'Ajoutez le lien du QR ou utilisez le numéro Wave du marchand ou le numéro B2B ivoirien (CI suivi de 8 chiffres). L’ancien identifiant B2B est remplacé.',
  number:'Indiquez un numéro ou un code marchand numérique de 4 à 20 chiffres.',
  check:'Vérifiez les coordonnées et cochez la confirmation avant de les publier.',
  error:'Enregistrement impossible. Aucune modification confirmée.'
}
export default async function Collections({notice}:{notice?:string}){
  const rows=await collectionAccounts(false)
  const live=rows?.filter(a=>a.active)??[]
  return <section id="encaissements" className="scroll-mt-48 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
    <div className="bg-gradient-to-br from-slate-950 to-teal-900 p-6 text-white">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-black uppercase tracking-widest text-emerald-300">Revenus EWUKAI</p>
        {rows&&<span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold">{live.length} / 5 actifs</span>}
      </div>
      <h2 className="mt-3 text-xl font-black">Comptes d’encaissement</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-200">Les annonceurs approuvés voient les comptes actifs dans leur espace privé, pour toutes les formules Business. La réception des fonds reste à confirmer manuellement.</p>
    </div>
    <div className="space-y-4 p-4 sm:p-6">
      {notice&&Object.hasOwn(messages,notice)&&<p role="status" className={'rounded-xl p-4 text-sm font-bold '+(notice==='saved'?'bg-emerald-50 text-emerald-900':'bg-amber-50 text-amber-900')}>{messages[notice]}</p>}
      {!rows?<p role="alert">Comptes indisponibles. Rechargez la page.</p>:<>
      {!live.length&&<p className="text-sm text-slate-600">Aucun compte publié. Ouvrez Wave Business ou Orange Money pour renseigner vos coordonnées.</p>}
      {methods.map(m=>{
        const row=rows.find(a=>a.provider===m.code)
        return <details key={m.code} className="group rounded-2xl border border-slate-200 open:border-emerald-500">
          <summary className="flex cursor-pointer list-none flex-wrap items-center gap-3 p-4">
            <span className={'grid h-10 w-10 place-items-center rounded-xl font-black '+m.color}>{m.name[0]}</span>
            <span className="flex-1 font-bold text-slate-900">{m.name}
              {row&&<span className="block text-xs font-medium text-slate-500">•••• {row.destination.slice(-4)}</span>}
            </span>
            <span className={'rounded-full px-3 py-1 text-xs font-bold '+(row?.active?'bg-emerald-100 text-emerald-900':'bg-slate-100 text-slate-600')}>
              {row?.preferred?'Principal':row?.active?'Actif':row?'Inactif':'À configurer'}
            </span>
            <span aria-hidden="true" className="text-xl group-open:rotate-45">+</span>
          </summary>
          <form action={saveCollection} className="grid gap-4 border-t border-slate-100 p-4 text-sm font-semibold sm:grid-cols-2">
            <input type="hidden" name="provider" value={m.code}/>
            <input type="hidden" name="version" value={row?.updated_at??''}/>
            <label>Bénéficiaire ou nom marchand<input required minLength={2} maxLength={100} name="beneficiary" defaultValue={row?.beneficiary} className="input-style mt-2"/></label>
            <label>{m.code==='bank_transfer'?'Banque et compte de réception':m.code==='wave'?'Numéro marchand ou compte B2B (CI)':'Numéro ou code marchand'}
              <input required={m.code!=='wave'} minLength={4} maxLength={100} name="destination" placeholder={m.code==='wave'?'CI XX XX XX XX ou numéro marchand':undefined} defaultValue={row && waveMerchantId(row.payment_url)===row.destination?'':row?.destination} className="input-style mt-2"/>
            </label>
            {m.code==='wave'&&<p className="rounded-xl bg-sky-50 p-3 text-xs leading-5 text-sky-900 sm:col-span-2">
              <strong>Wave Business · Côte d’Ivoire</strong><br/>
              Collez le lien du QR Wave dans « Lien marchand ». Le numéro devient facultatif et le QR est généré à partir du lien. Vérifiez le nom dans Wave avant publication. Un lien Wave actif sera aussi visible sur les factures ouvertes des abonnements Standard et Pro.
            </p>}
            {!(m.code==='wave' && row?.payment_url)&&<label>Image du QR code (facultatif)<input type="url" name="qr" maxLength={1000} placeholder="https://…" defaultValue={row?.qr_url} className="input-style mt-2"/></label>}
            <label>Lien marchand (facultatif)<input type="url" name="link" maxLength={1000} placeholder="https://…" defaultValue={row?.payment_url} className="input-style mt-2"/></label>
            <label className="sm:col-span-2">Visibilité
              <select className="input-style mt-2" name="mode" defaultValue={row?.preferred?'main':row?.active?'active':'off'}>
                <option value="off">Inactif · rester privé</option>
                <option value="active">Actif · afficher aux annonceurs approuvés</option>
                <option value="main">Principal · afficher en premier</option>
              </select>
            </label>
            <label className="sm:col-span-2"><input type="checkbox" name="checked"/> Pour publier, je confirme avoir vérifié le bénéficiaire, le compte et les liens.</label>
            <p className="text-xs font-normal leading-5 text-slate-600 sm:col-span-2">Utilisez les coordonnées de réception du marchand et une image HTTPS publique pour le QR code. Ne saisissez aucun code PIN, mot de passe ou secret API. Le précédent compte principal restera actif si vous en choisissez un autre.</p>
            <button className="rounded-xl bg-emerald-700 px-4 py-3 font-bold text-white hover:bg-emerald-800">Enregistrer · {m.name}</button>
          </form>
        </details>
      })}
      {live.length>0&&<details><summary className="mb-3 cursor-pointer text-sm font-bold text-emerald-800">Aperçu côté annonceur</summary><CollectionOptions accounts={live}/></details>}
      </>}
      <p className="rounded-xl bg-slate-50 p-4 text-xs leading-5 text-slate-600">Les cotisations et les comptes de reversement des organisations sont gérés séparément.</p>
    </div>
  </section>
}