-- Mon espace › « À traiter maintenant » : ajoute les vérifications d'identité en attente
-- (particuliers et entreprises) et les demandes OTC qui attendent l'équipe.
create or replace function public.team_attention()
 returns jsonb
 language plpgsql
 stable security definer
 set search_path to ''
as $function$
begin
  if not public.is_staff(auth.uid()) then raise exception 'Réservé à l''équipe.' using errcode = '42501'; end if;
  return jsonb_build_object(
    'sells', coalesce((select jsonb_agg(jsonb_build_object('id', o.id, 'cad', o.cad_amount, 'status', o.status, 'at', o.updated_at,
        'name', coalesce(nullif(p.business_name, ''), p.full_name), 'assigned', o.assigned_to is not null) order by o.updated_at)
      from public.orders o left join public.profiles p on p.id = o.user_id
      where o.side = 'sell' and o.status in ('payment_received', 'settling') and not o.hidden), '[]'::jsonb),
    'buys', coalesce((select jsonb_agg(jsonb_build_object('id', o.id, 'cad', o.cad_amount, 'status', o.status, 'at', o.updated_at,
        'name', coalesce(nullif(p.business_name, ''), p.full_name)) order by o.updated_at)
      from public.orders o left join public.profiles p on p.id = o.user_id
      where o.side = 'buy' and o.status = 'payment_received' and not o.hidden and o.updated_at < now() - interval '5 minutes'), '[]'::jsonb),
    'receipts', coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'amount', r.amount_cad, 'sender', r.sender_name, 'reason', r.reason,
        'status', r.status, 'at', r.received_at, 'order_id', r.order_id,
        'suggest', (select jsonb_build_object('id', o.id, 'name', coalesce(nullif(p.business_name, ''), p.full_name), 'cad', o.cad_amount, 'at', o.created_at)
          from public.orders o left join public.profiles p on p.id = o.user_id
          where r.order_id is null and o.side = 'buy' and not o.hidden and o.status in ('created', 'awaiting_payment')
            and r.amount_cad is not null and abs(o.cad_amount - r.amount_cad) < 0.01
            and o.created_at between r.received_at - interval '48 hours' and r.received_at
          order by o.created_at desc limit 1)) order by r.received_at desc)
      from public.interac_receipts r
      where r.status in ('unmatched', 'mismatch') and r.handled_at is null and r.received_at > now() - interval '14 days'
        and not exists (select 1 from public.orders o where o.id = r.order_id and o.status not in ('created', 'awaiting_payment'))), '[]'::jsonb),
    'kyc', coalesce((select jsonb_agg(jsonb_build_object('id', k.id, 'at', k.created_at, 'name', coalesce(nullif(p.full_name, ''), p.email),
        'assigned', k.assigned_name) order by k.created_at)
      from public.kyc_verifications k left join public.profiles p on p.id = k.user_id
      where k.status = 'pending'), '[]'::jsonb),
    'kyb', coalesce((select jsonb_agg(jsonb_build_object('id', b.id, 'at', b.created_at, 'name', coalesce(nullif(b.legal_name, ''), nullif(p.business_name, ''), p.full_name),
        'assigned', b.assigned_name) order by b.created_at)
      from public.business_verifications b left join public.profiles p on p.id = b.user_id
      where b.status = 'pending'), '[]'::jsonb),
    'otc', coalesce((select jsonb_agg(jsonb_build_object('id', q.id, 'ref', q.ref, 'at', q.updated_at, 'side', q.side, 'status', q.status, 'cad', q.cad_amount,
        'name', coalesce(nullif(p.business_name, ''), p.full_name)) order by q.updated_at)
      from public.otc_requests q left join public.profiles p on p.id = q.user_id
      where q.status in ('submitted', 'client_paid', 'received', 'sending')
         or (q.side = 'sell' and q.status = 'approved' and q.tx_hash is not null)), '[]'::jsonb)
  );
end;
$function$;
