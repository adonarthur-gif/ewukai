CREATE OR REPLACE FUNCTION private.generate_subscription_invoice_number()
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$

declare

  sequence_value bigint;

begin

  sequence_value :=
    nextval(
      'public.subscription_invoice_number_seq'::regclass
    );


  return
    'EWK-' ||
    to_char(
      now(),
      'YYYY'
    ) ||
    '-' ||
    lpad(
      sequence_value::text,
      6,
      '0'
    );

end;

$function$;