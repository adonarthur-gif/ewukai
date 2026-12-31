create function private.correct_wave_invoice(p_invoice uuid,p_before text,p_after text,p_reason text,p_actor uuid)
returns void language plpgsql security invoker set search_path='' as $$
declare
 ref text:=upper(btrim(p_after));
 bill public.subscription_invoices%rowtype;
 pay public.subscription_invoice_payments%rowtype;
begin
 if ref is null or ref !~ '^[A-Z0-9_-]{5,100}$' or ref=upper(btrim(p_before))
 or p_reason is null or length(btrim(p_reason)) not between 5 and 350 then
 raise exception 'Invalid correction' using errcode='22023';end if;
 select * into strict bill from public.subscription_invoices where id=p_invoice and status='paid' and currency='XOF' and amount_paid_xof=total_xof for update;
 select * into strict pay from public.subscription_invoice_payments where invoice_id=bill.id and provider='wave' and status='confirmed' and provider_transaction_ref=p_before and amount_xof=bill.total_xof for update;
 if exists(select 1 from public.subscription_invoice_payments where provider='wave' and upper(btrim(provider_transaction_ref))=ref)
 or exists(select 1 from private.ewukai_wave_receipts where upper(btrim(reference))=ref) then raise exception 'Duplicate' using errcode='23505';end if;
 update private.ewukai_wave_receipts set reference=ref where kind='subscription' and target=bill.id and amount=bill.total_xof and reference=p_before;
 if not found then raise exception 'Receipt changed';end if;
 update public.subscription_invoice_payments set provider_transaction_ref=ref,updated_at=now() where id=pay.id;
 if not found then raise exception 'Payment changed';end if;
 perform private.write_platform_audit_event('billing.wave_reference_corrected',case when p_actor is null then 'system' else 'platform_admin' end,p_actor,bill.organization_id,bill.subscription_id,bill.id,'wave',ref,jsonb_build_object('previous_reference',p_before,'new_reference',ref,'reason',btrim(p_reason),'payment_id',pay.id));
end $$;
revoke all on function private.correct_wave_invoice(uuid,text,text,text,uuid) from public,anon,authenticated,service_role;
create function public.correct_wave_reference(p_invoice uuid,p_before text,p_after text,p_reason text)
returns void language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid();
begin
 if actor is null or not exists(select 1 from public.platform_admins where user_id=actor and role='super_admin' and is_active)
 then raise exception 'Forbidden' using errcode='42501'; end if;
 perform private.correct_wave_invoice(p_invoice,p_before,p_after,p_reason,actor);
end $$;
revoke all on function public.correct_wave_reference(uuid,text,text,text) from public,anon,authenticated;
grant execute on function public.correct_wave_reference(uuid,text,text,text) to authenticated;
notify pgrst,'reload schema';