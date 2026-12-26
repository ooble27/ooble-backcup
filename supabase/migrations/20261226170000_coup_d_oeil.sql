-- Coup d'œil (petite fenêtre Ooble à garder dans le Dock du Mac) : en un appel, ce qui est à traiter
-- et l'activité du jour. Lecture seule, réservée à l'équipe. Le stock vient de treasury_overview_assets().
-- Les commandes de test et masquées ne comptent pas.
create or replace function public.staff_glance()
returns jsonb language plpgsql stable security definer set search_path to '' as $$
declare
  day_start timestamptz := date_trunc('day', now() at time zone 'America/Toronto') at time zone 'America/Toronto';
  res jsonb;
begin
  if not public.has_any_role(auth.uid(), array['admin', 'operator', 'kyc_reviewer', 'support', 'compliance', 'accounting']::public.app_role[]) then
    raise exception 'Accès réservé à l''équipe.' using errcode = '42501';
  end if;
  select jsonb_build_object(
    'to_pay',   (select count(*) from public.orders o where o.status in ('created', 'awaiting_payment') and not o.is_test and not o.hidden),
    'to_settle',(select count(*) from public.orders o where o.status in ('payment_received', 'settling') and not o.is_test and not o.hidden),
    'kyc',      (select count(*) from public.profiles p where p.closed_at is null and not coalesce(p.test_account, false)
                   and (p.kyc_status = 'pending' or p.business_status = 'pending')),
    'otc',      (select count(*) from public.otc_requests r where r.status in ('submitted', 'client_paid', 'received')),
    'support',  (select count(*) from public.mail_threads t where t.support_state = 'todo' and t.removed_at is null and t.status <> 'archived'),
    'today', (select jsonb_build_object(
        'orders', count(*),
        'completed', count(*) filter (where o.status = 'completed'),
        'buy_cad', coalesce(sum(o.cad_amount) filter (where o.side = 'buy' and o.status not in ('cancelled', 'expired', 'refunded')), 0),
        'sell_cad', coalesce(sum(o.cad_amount) filter (where o.side = 'sell' and o.status not in ('cancelled', 'expired', 'refunded')), 0))
      from public.orders o where o.created_at >= day_start and not o.is_test and not o.hidden),
    'at', now()
  ) into res;
  return res;
end;
$$;
revoke all on function public.staff_glance() from public, anon;
grant execute on function public.staff_glance() to authenticated;
