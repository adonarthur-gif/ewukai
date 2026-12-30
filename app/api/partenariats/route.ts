import { createAdminClient } from '@/lib/supabase/admin'
export async function POST(request:Request) {
  const url = new URL(request.url)
  const campaign = url.searchParams.get('id')
  const metric = url.searchParams.get('event')
  if (request.headers.get('sec-fetch-site') !== 'same-origin' || !campaign ||
    !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(campaign) ||
    (metric!=='view' && metric!=='click')) return new Response(null,{status:400})
  const {error} = url.searchParams.get('business')==='1'
    ? await createAdminClient().rpc('business_hit',{target:campaign,kind:metric})
    : await createAdminClient().rpc('record_partner_metric',{campaign,metric})
  return new Response(null,{status:error?503:204})
}
