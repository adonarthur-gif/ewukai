alter table public.business_orders add column wave_reported_at timestamptz;
alter table public.subscription_invoices add column wave_reported_at timestamptz;
create function public.report_ewukai_wave(p_kind text,p_id uuid) returns timestamptz
language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); reported timestamptz;
begin
 if actor is null or not exists (select 1 from public.platform_collection_accounts where provider='wave' and active and payment_url like 'https://pay.wave.com/m/%')
 then raise exception 'Unavailable' using errcode='42501';end if;
 if p_kind='business' then
  select wave_reported_at into reported from public.business_orders
   where id=p_id and owner_id=actor and status='approved' and paid_at is null and price>0 for update;
  if not found then raise exception 'Unavailable' using errcode='42501';end if;
  if reported is null then
   update public.business_orders set wave_reported_at=now() where id=p_id returning wave_reported_at into reported;
  end if;
 elsif p_kind='subscription' then
  select i.wave_reported_at into reported from public.subscription_invoices i
   join public.organization_subscriptions s on s.id=i.subscription_id and s.organization_id=i.organization_id and s.plan_id=i.plan_id and s.billing_cycle=i.billing_cycle
   where i.id=p_id and i.status='open' and i.currency='XOF' and i.total_xof>0 and i.amount_paid_xof=0
   and i.plan_code in ('standard','pro') and s.status='pending_payment'
   and exists(select 1 from public.organization_users u where u.user_id=actor and u.organization_id=i.organization_id and u.is_active and u.role::text in ('owner','president','treasurer'))
   and not exists(select 1 from public.subscription_payment_attempts a where a.invoice_id=i.id and a.status in ('created','checkout_ready','pending','confirmed','anomaly')) for update of i;
  if not found then raise exception 'Unavailable' using errcode='42501';end if;
  if reported is null then
   update public.subscription_invoices set wave_reported_at=now() where id=p_id returning wave_reported_at into reported;
  end if;
 else raise exception 'Invalid type';end if;
 return reported;
end $$;
revoke all on function public.report_ewukai_wave(text,uuid) from public,anon,authenticated;
grant execute on function public.report_ewukai_wave(text,uuid) to authenticated;
notify pgrst,'reload schema';