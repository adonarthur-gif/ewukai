create table public.business_rates(
 tier int primary key check(tier between 1 and 4),
 price integer not null check(price between 1 and 100000000),
 instructions text not null default '' check(length(instructions)<=500)
);
insert into public.business_rates(tier,price) values (1,5000),(2,15000),(3,30000),(4,75000);
create table public.business_orders(
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id),
 email text not null,
 profile jsonb not null,
 tier int not null references public.business_rates,
 price integer not null check(price>0),
 created_at timestamptz not null default now(),
 status text not null default 'pending' check(status in ('pending','approved','rejected','live','paused')),
 note text not null default '',
 reviewed_by uuid, paid_by uuid, paid_at timestamptz,
 starts date, ends date, slot int check(slot between 1 and 3),
 impressions bigint not null default 0, clicks bigint not null default 0,
 check ((status in ('live','paused')) = (paid_at is not null)),
 check (paid_at is null or (paid_by is not null and reviewed_by is not null and starts is not null and ends>=starts and ends is not null and (tier<>4 or slot is not null)))
);
create unique index business_pending on public.business_orders(owner_id) where status in ('pending','approved');
create index business_owner on public.business_orders(owner_id,created_at desc);
create index business_active on public.business_orders(status,ends);
create table public.business_bookings(
 id uuid primary key, slot integer not null, starts date not null, ends date not null,
 exclude using gist(int4range(slot,slot,'[]') with &&, daterange(starts,ends,'[]') with &&)
);
insert into public.business_bookings select id,slot,starts,ends from public.partner_campaigns where enabled;
create function public.business_book() returns trigger language plpgsql set search_path='' as $$
declare booked boolean;
begin
 if tg_op <> 'INSERT' then delete from public.business_bookings where id=old.id; end if;
 if tg_op='DELETE' then return old; end if;
 if tg_table_name='partner_campaigns' then booked:=new.enabled;
 else booked:=new.tier=4 and new.status='live'; end if;
 if booked then insert into public.business_bookings values(new.id,new.slot,new.starts,new.ends); end if;
 return new;
end $$;
create trigger sync_partner_booking after insert or update of enabled,slot,starts,ends or delete on public.partner_campaigns for each row execute function public.business_book();
create trigger sync_business_booking after insert or update of status,slot,starts,ends or delete on public.business_orders for each row execute function public.business_book();
alter table public.business_orders enable row level security;
alter table public.business_rates enable row level security;
alter table public.business_bookings enable row level security;
revoke all on public.business_orders,public.business_rates,public.business_bookings from public,anon,authenticated;
grant select,insert,update on public.business_orders,public.business_rates to service_role;
grant select,insert,delete on public.business_bookings to service_role;
create function public.business_activate(target uuid,actor uuid,position_id int) returns void language plpgsql set search_path='' as $$
declare first_day date; person uuid;
begin
 select owner_id into strict person from public.business_orders where id=target and status='approved' for update;
 select greatest((now() at time zone 'Africa/Abidjan')::date,max(ends)+1) into first_day from public.business_orders where owner_id=person and paid_at is not null;
 update public.business_orders set status='live',paid_at=now(),paid_by=actor,starts=first_day,ends=(first_day+interval '1 month')::date-1,slot=case when tier=4 then position_id end where id=target;
end $$;
create function public.business_hit(target uuid,kind text) returns void language sql set search_path='' as $$
 update public.business_orders set impressions=impressions+(kind='view')::int, clicks=clicks+(kind='click')::int
 where id=target and status='live' and kind in ('view','click') and (now() at time zone 'Africa/Abidjan')::date between starts and ends;
$$;
revoke all on function public.business_activate(uuid,uuid,int),public.business_hit(uuid,text),public.business_book() from public,anon,authenticated;
grant execute on function public.business_activate(uuid,uuid,int),public.business_hit(uuid,text),public.business_book() to service_role;
notify pgrst,'reload schema';