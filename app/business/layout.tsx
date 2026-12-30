import Link from 'next/link'
import {Store} from 'lucide-react'
import './business.css'
export const metadata={title:'EWUKAI Business'}
export const dynamic='force-dynamic'
export default function Layout({children}:{children:React.ReactNode}){
 return <div className="eb"><div className="wrap">
 <nav aria-label="Espace annonceur">
  <Link className="brand" href="/">EWUKAI <span>Business</span></Link>
  <div className="row"><Link href="/business">Offres</Link><Link href="/business/annuaire">Annuaire</Link>
  <Link className="btn" href="/business/espace"><Store size={17}/>Mon espace</Link></div>
 </nav>
 <main>{children}</main>
 </div></div>
}