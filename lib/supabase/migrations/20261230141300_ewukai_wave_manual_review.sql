create table private.ewukai_wave_receipts (
 reference text primary key, kind text not null check(kind in ('business','subscription')),
 target uuid not null, amount bigint not null check(amount>0), confirmed_by uuid not null,
 confirmed_at timestamptz not null default now(), unique(kind,target)
);
revoke all on private.ewukai_wave_receipts from public,anon,authenticated;
create function public.review_ewukai_wave(p_kind text,p_target uuid,p_amount bigint,p_reference text,p_slot integer default null)
returns void language plpgsql security definer set search_path='' as $$
declare
 actor uuid:=auth.uid();
 ref text:=upper(btrim(p_reference));
 inv public.subscription_invoices%rowtype;
begin
 if actor is null or not exists(select 1 from public.platform_admins where user_id=actor and role='super_admin' and is_active)
 then raise exception 'Forbidden' using errcode='42501'; end if;
 if ref is null or ref !~ '^[A-Z0-9_-]{5,100}$' or p_amount is null or p_amount<=0 then raise exception 'Invalid receipt'; end if;
 if exists(select 1 from public.subscription_invoice_payments where provider='wave' and upper(btrim(provider_transaction_ref))=ref)
 then raise exception 'Used receipt' using errcode='23505';end if;
 insert into private.ewukai_wave_receipts(reference,kind,target,amount,confirmed_by) values(ref,p_kind,p_target,p_amount,actor);
 if p_kind='business' then
  perform 1 from public.business_orders where id=p_target and price=p_amount and status='approved' for update;
  if not found then raise exception 'Invalid order'; end if;
  perform public.business_activate(p_target,actor,p_slot);
  return;
 end if;
 select * into strict inv from public.subscription_invoices where id=p_target and status='open' and currency='XOF'
 and amount_paid_xof=0 and total_xof=p_amount and plan_code in ('standard','pro') and billing_cycle in ('monthly','yearly') for update;
 perform 1 from public.organization_subscriptions s where s.id=inv.subscription_id and s.organization_id=inv.organization_id
 and s.status='pending_payment' and s.billing_cycle=inv.billing_cycle and s.plan_id=inv.plan_id for update;
 if not found or exists(select 1 from public.subscription_payment_attempts where invoice_id=p_target and status in ('created','checkout_ready','pending','confirmed','anomaly'))
 then raise exception 'Subscription not eligible'; end if;
 perform public.register_platform_invoice_payment(p_target,p_amount,'wave',ref,'Encaissement Wave vérifié par le Super Admin');
 update public.subscription_invoices set period_start=now(),period_end=private.subscription_period_end(inv.billing_cycle,now())
 where id=p_target and status='paid' and amount_paid_xof=p_amount;
 if not found then raise exception 'Invoice not paid'; end if;
 perform private.activate_paid_subscription(inv.subscription_id,now());
 perform private.write_platform_audit_event('billing.wave_verified','platform_admin',actor,inv.organization_id,inv.subscription_id,inv.id,'wave',ref,jsonb_build_object('amount_xof',p_amount));
end $$;
revoke all on function public.review_ewukai_wave(text,uuid,bigint,text,integer) from public,anon,authenticated;
grant execute on function public.review_ewukai_wave(text,uuid,bigint,text,integer) to authenticated;