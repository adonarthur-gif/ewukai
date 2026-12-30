'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { requirePlatformSuperAdmin } from '@/lib/auth/platform-admin'
import { createAdminClient } from '@/lib/supabase/admin'
import { slots } from '@/lib/partners'

const path = '/admin/partenariats'
function finish(status:string):never {
  redirect(path + '?etat=' + status)
}
function checkUrl(value:string) {
  if (!value) return null
  try {
    const u = new URL(value)
    if (u.protocol === 'https:' && !u.username && !u.password && u.href.length <= 2048) return u.href
  } catch { return finish('url') }
  return finish('url')
}

export async function managePartner(form:FormData) {
  const {userId} = await requirePlatformSuperAdmin()
  const field = (key:string) => String(form.get(key) ?? '').trim()
  const id = field('id')
  const action = field('action')
  const db = createAdminClient().from('partner_campaigns')
  if (id && !/^[a-f0-9-]{36}$/i.test(id)) finish('invalid')
  let result
  if (id && (action==='on' || action==='off')) {
    result = await db.update({enabled:action==='on',updated_by:userId}).eq('id',id).select('id').single()
  } else {
    const advertiser = field('advertiser')
    const starts = field('starts'), ends = field('ends')
    const slot = Number(field('slot'))
    const destination = checkUrl(field('destination'))
    if (!destination || !advertiser || advertiser.length>100 || !Number.isInteger(slot) || slot<1 || slot>slots.length ||
        ![starts,ends].every(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)) || starts>ends || !/^\d{1,12}$/.test(field('income'))) finish('invalid')
    const values = {advertiser,starts,ends,slot,destination,logo:checkUrl(field('logo')),banner:checkUrl(field('banner')),
      income_xof:Number(field('income')),updated_by:userId}
    result = id ? await db.update(values).eq('id',id).select('id').single() : await db.insert(values).select('id').single()
  }
  if (result.error) finish(result.error.code==='23P01'?'overlap':'invalid')
  revalidatePath('/')
  revalidatePath(path)
  finish(id?'saved':'draft')
}
