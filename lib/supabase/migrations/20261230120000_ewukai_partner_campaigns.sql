create table public.partner_campaigns (
 id uuid primary key default gen_random_uuid(),
 advertiser text not null check (length(btrim(advertiser)) between 1 and 100),
 slot integer not null check(slot between 1 and 3),
 destination text not null check(destination like 'https://%' and length(destination)<=2048),
 logo text check(logo like 'https://%' and length(logo)<=2048),
 banner text check(banner like 'https://%' and length(banner)<=2048),
 starts date not null, ends date not null check(ends>=starts),
 enabled boolean not null default false,
 income_xof bigint not null default 0 check(income_xof between 0 and 999999999999),
 impressions bigint not null default 0, clicks bigint not null default 0,
 updated_by uuid not null,
 created_at timestamptz not null default now(),
 exclude using gist (int4range(slot,slot,'[]') with &&, daterange(starts,ends,'[]') with &&) where (enabled)
);
alter table public.partner_campaigns enable row level security;
revoke all on public.partner_campaigns from public, anon, authenticated;
grant select,insert,update on public.partner_campaigns to service_role;
create function public.record_partner_metric(campaign uuid, metric text)
returns void language sql security invoker set search_path='' as $$
 update public.partner_campaigns
 set impressions=impressions+(metric='view')::int, clicks=clicks+(metric='click')::int
 where id=campaign and enabled and metric in ('view','click')
 and (now() at time zone 'Africa/Abidjan')::date between starts and ends;
$$;
revoke all on function public.record_partner_metric(uuid,text) from public, anon, authenticated;
grant execute on function public.record_partner_metric(uuid,text) to service_role;
notify pgrst, 'reload schema';