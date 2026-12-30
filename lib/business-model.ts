export const plans = [
  {name:'Découverte', detail:'Fiche publique, services et contacts dans l’annuaire.'},
  {name:'Visibilité', detail:'Votre vitrine et une bannière en rotation sur l’accueil.'},
  {name:'Premium', detail:'Rotation prioritaire sur l’accueil et mise en avant dans l’annuaire.'},
  {name:'Sponsor officiel', detail:'Un emplacement réservé sur l’accueil, selon disponibilité, et une vitrine prioritaire.'}
]
export type Rate={tier:number,price:number,instructions:string}
export const money=(n:number)=>n.toLocaleString('fr-FR')+' FCFA'
export const fields=[
 ['name','Nom commercial',80],['sector','Activité',65],['city','Ville',65],['phone','Téléphone professionnel',25],
 ['description','Présentation et services',900],['address','Adresse',150],['whatsapp','WhatsApp avec indicatif',18],
 ['website','Site internet',500],['social','Réseau social',500],['offer','Offre du moment',200],
 ['logo','Logo carré',500],['banner','Bannière 3:1',500]
] as const
export type Profile=Record<typeof fields[number][0],string>
export type Listing={id:string,profile:Profile,tier:number}
export type Order=Listing & {email:string,price:number,status:string,note:string,starts:string|null,ends:string|null,created_at:string,paid_at:string|null,clicks:number,impressions:number}
export function state(o:Order,day:string){
 if(o.ends && o.ends<day)return 'Expirée'
 if(o.status==='live')return o.starts && o.starts>day?'Programmée':'En ligne'
 return ({pending:'En examen',approved:'En attente de règlement',paused:'Suspendue',rejected:'À corriger'} as Record<string,string>)[o.status]
}
export const dateFR=(s:string)=>s.slice(0,10).split('-').reverse().join('/')
