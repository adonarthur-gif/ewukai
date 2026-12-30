'use client'
import {useEffect,useRef} from 'react'
import Image from 'next/image'
import {ArrowUpRight} from 'lucide-react'
import type {Creative} from '@/lib/partners'

function report(ad:Creative, event:'view'|'click') {
  const url = '/api/partenariats?id='+encodeURIComponent(ad.id)+'&event='+event+(ad.destination.startsWith('/')?'&business=1':'')
  void fetch(url,{method:'POST',keepalive:true,credentials:'omit'}).catch(()=>{})
}

export default function PartnerCard({ad,en,preview=false}:{ad:Creative,en:boolean,preview?:boolean}) {
  const ref = useRef<HTMLAnchorElement>(null)
  useEffect(()=>{
    if (preview || !ref.current || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(entries=>{
      if (entries.some(e=>e.isIntersecting && e.intersectionRatio>=0.5)) {
        observer.disconnect()
        report(ad,'view')
      }
    },{threshold:0.5})
    observer.observe(ref.current)
    return ()=>observer.disconnect()
  },[ad,preview])
  return <a ref={ref} href={ad.destination} rel="sponsored noopener noreferrer" target="_blank"
    onClick={()=>{if(!preview) report(ad,'click')}}
    className="block overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:border-emerald-400 hover:shadow-md focus-visible:ring-2 focus-visible:ring-emerald-600">
    {ad.banner && <Image unoptimized src={ad.banner} alt="" width={720} height={240} referrerPolicy="no-referrer" className="aspect-[3/1] w-full object-contain"/>}
    <div className="flex items-center gap-3 p-4">
      {ad.logo && <Image unoptimized src={ad.logo} alt="" width={48} height={48} referrerPolicy="no-referrer" className="h-12 w-12 rounded-lg object-contain"/>}
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold text-emerald-700">{en?'Sponsored':'Sponsorisé'}</p>
        <p className="break-words font-bold text-slate-950">{ad.advertiser}</p>
      </div>
      <ArrowUpRight className="h-5 w-5 shrink-0 text-slate-500"/>
    </div>
  </a>
}
