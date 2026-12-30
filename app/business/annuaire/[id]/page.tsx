import {notFound} from 'next/navigation'
import Link from 'next/link'
import {directory} from '@/lib/business'
import {Showcase} from '../../showcase'
export default async function Page({params}:{params:Promise<{id:string}>}){
 const [listing]=await directory((await params).id)
 if(!listing)notFound()
 return <><Link href="/business/annuaire" className="link mb-4 inline-block">← Annuaire</Link>
 <Showcase p={listing.profile}/></>
}