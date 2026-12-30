import Link from 'next/link'
import EwukaiBrand from '@/components/branding/ewukai-brand'

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12">
      <div className="mx-auto max-w-6xl">

        <div className="text-center">
          <EwukaiBrand variant="compact" href="/" showTagline />

          <h1 className="mt-3 text-3xl font-black text-slate-950 sm:text-4xl">
            Connexion
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-600">
            Choisissez l’espace auquel
            vous souhaitez accéder.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">

          {/* MEMBRE */}

          <Link
            href="/login/membre"
            className="group rounded-3xl border border-slate-200 bg-white p-8 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-2xl">
              👤
            </div>

            <h2 className="mt-6 text-2xl font-black text-slate-950">
              Espace membre
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-600">
              Consultez vos
              cotisations, vos
              paiements, vos reçus et
              votre situation
              personnelle.
            </p>

            <div className="mt-7 font-black text-emerald-700">
              Se connecter comme membre
              →
            </div>
          </Link>

          {/* DIRIGEANT */}

          <Link
            href="/login/dirigeant"
            className="group rounded-3xl border border-slate-200 bg-slate-950 p-8 text-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-2xl">
              🏛️
            </div>

            <h2 className="mt-6 text-2xl font-black">
              Espace dirigeants
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-300">
              Gérez les membres, les
              adhésions, les
              cotisations, la
              trésorerie et les
              paramètres de votre
              mutuelle.
            </p>

            <div className="mt-7 font-black text-emerald-300">
              Accéder à la gestion →
            </div>
          </Link>
          <Link href="/business" className="rounded-3xl bg-gradient-to-br from-emerald-700 to-teal-950 p-8 text-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <div aria-hidden="true" className="grid h-14 w-14 place-items-center rounded-2xl bg-white/15 text-2xl">📢</div>
            <h2 className="mt-6 text-2xl font-black">Espace annonceur</h2>
            <p className="mt-3 text-sm leading-6 text-emerald-50">Présentez votre entreprise, choisissez votre formule et suivez vos campagnes.</p>
            <div className="mt-7 font-black text-emerald-200">EWUKAI Business →</div>
          </Link>
        </div>
      </div>
    </main>
  )
}