create table public.platform_collection_accounts (
 provider text primary key check(provider in ('wave','orange_money','mtn_momo','moov_money','bank_transfer')),
 beneficiary text not null check(length(btrim(beneficiary)) between 2 and 100),
 destination text not null check(length(btrim(destination)) between 4 and 100),
 qr_url text not null default '' check(qr_url='' or (qr_url like 'https://%' and length(qr_url)<=1000)),
 payment_url text not null default '' check(payment_url='' or (payment_url like 'https://%' and length(payment_url)<=1000)),
 active boolean not null default false,
 preferred boolean not null default false check(not preferred or active),
 updated_by uuid not null,
 updated_at timestamptz not null default now()
);
create unique index platform_collection_preferred on public.platform_collection_accounts(preferred) where preferred;
alter table public.platform_collection_accounts enable row level security;
revoke all on public.platform_collection_accounts from public,anon,authenticated;
grant select,insert,update on public.platform_collection_accounts to service_role;

create function public.save_collection_account(
 p_provider text,p_beneficiary text,p_destination text,p_qr text,p_link text,p_active boolean,p_preferred boolean,p_actor uuid,p_version timestamptz
) returns void language plpgsql security invoker set search_path='' as $$
declare v_old timestamptz;
begin
 if not exists(select 1 from public.platform_admins where user_id=p_actor and is_active and role='super_admin') then
  raise exception 'Forbidden' using errcode='42501';
 end if;
 lock table public.platform_collection_accounts in share row exclusive mode;
 select updated_at into v_old from public.platform_collection_accounts where provider=p_provider;
 if v_old is distinct from p_version then raise exception 'Stale account' using errcode='40001'; end if;
 if p_preferred then
  update public.platform_collection_accounts set preferred=false,updated_by=p_actor,updated_at=clock_timestamp() where preferred and provider<>p_provider;
 end if;
 insert into public.platform_collection_accounts(provider,beneficiary,destination,qr_url,payment_url,active,preferred,updated_by,updated_at)
 values(p_provider,p_beneficiary,p_destination,p_qr,p_link,p_active,p_preferred,p_actor,clock_timestamp())
 on conflict(provider) do update set beneficiary=excluded.beneficiary,destination=excluded.destination,
 qr_url=excluded.qr_url,payment_url=excluded.payment_url,active=excluded.active,preferred=excluded.preferred,
 updated_by=excluded.updated_by,updated_at=excluded.updated_at;
end $$;
revoke all on function public.save_collection_account(text,text,text,text,text,boolean,boolean,uuid,timestamptz) from public,anon,authenticated;
grant execute on function public.save_collection_account(text,text,text,text,text,boolean,boolean,uuid,timestamptz) to service_role;
notify pgrst,'reload schema';