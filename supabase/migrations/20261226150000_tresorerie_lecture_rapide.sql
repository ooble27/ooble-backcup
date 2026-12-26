-- Trésorerie : la lecture du stock dépassait le délai de la base (plus de 200 000 relevés).
-- Index par réseau et cryptomonnaie, et lecture du seul dernier relevé de chaque paire
-- (plus un relevé par jour pour la courbe de 30 jours). Aucun relevé n'est effacé.
create index if not exists treasury_stock_snapshots_pair_idx
  on public.treasury_stock_snapshots (network, asset, taken_at desc);

create or replace function public.treasury_overview_assets()
returns jsonb language plpgsql stable security definer set search_path to '' as $$
declare res jsonb;
begin
  if not public.has_any_role(auth.uid(), array['admin', 'accounting', 'operator']::public.app_role[]) then
    raise exception 'Accès réservé à l''équipe.' using errcode = '42501';
  end if;
  with pairs as (
    select n as network, a as asset
    from unnest(enum_range(null::public.usdt_network)) n, unnest(enum_range(null::public.crypto_asset)) a
    where public.asset_on_network(a, n)
  ),
  last as (
    select p.network, p.asset, s.address, s.usdt, s.gas, s.gas_symbol, s.min_gas, s.taken_at
    from pairs p
    cross join lateral (
      select t.address, t.usdt, t.gas, t.gas_symbol, t.min_gas, t.taken_at
      from public.treasury_stock_snapshots t
      where t.network = p.network and t.asset = p.asset
      order by t.taken_at desc limit 1
    ) s
  ),
  reserved as (
    select network, asset, sum(usdt_amount) as amount, count(*) as n from public.orders
    where side = 'buy' and status in ('created', 'awaiting_payment', 'payment_received', 'settling')
      and not is_test and not hidden
    group by network, asset
  ),
  days as (
    select (d::date) as day, ((d::date + 1)::timestamp at time zone 'America/Toronto') as day_end
    from generate_series((now() at time zone 'America/Toronto')::date - 29, (now() at time zone 'America/Toronto')::date, interval '1 day') d
  ),
  hist as (
    select p.network, p.asset, jsonb_agg(jsonb_build_object('day', to_char(d.day, 'YYYY-MM-DD'), 'usdt', s.usdt) order by d.day) as points
    from pairs p
    cross join days d
    cross join lateral (
      select t.usdt from public.treasury_stock_snapshots t
      where t.network = p.network and t.asset = p.asset
        and t.taken_at < d.day_end and t.taken_at >= d.day_end - interval '1 day'
      order by t.taken_at desc limit 1
    ) s
    group by p.network, p.asset
  )
  select jsonb_agg(jsonb_build_object(
    'network', p.network::text, 'asset', p.asset::text,
    'address', l.address, 'usdt', l.usdt, 'gas', l.gas, 'gas_symbol', l.gas_symbol, 'min_gas', l.min_gas, 'taken_at', l.taken_at,
    'reserved', coalesce(r.amount, 0), 'reserved_n', coalesce(r.n, 0),
    'available', case when l.usdt is null then null else l.usdt - coalesce(r.amount, 0) end,
    'threshold', coalesce(c.threshold, 0), 'alert_enabled', coalesce(c.alert_enabled, false), 'last_alert_at', c.last_alert_at,
    'history', coalesce(h.points, '[]'::jsonb)
  ) order by p.asset, p.network) into res
  from pairs p
  left join last l on l.network = p.network and l.asset = p.asset
  left join reserved r on r.network = p.network and r.asset = p.asset
  left join public.treasury_asset_alerts c on c.network = p.network and c.asset = p.asset
  left join hist h on h.network = p.network and h.asset = p.asset;
  return coalesce(res, '[]'::jsonb);
end;
$$;
revoke all on function public.treasury_overview_assets() from public, anon;
grant execute on function public.treasury_overview_assets() to authenticated;
