-- Achat automatique (plans d'achat récurrents d'USDC)
--
-- Le client crée un plan : montant en dollars canadiens, fréquence, réseau et wallet.
-- Ooble lui donne une référence AUTO-XXXXXXXX. Il programme dans sa banque un virement
-- Interac récurrent du même montant avec cette référence. À chaque virement reçu
-- (fonction interac-ingest), autobuy_open_order crée l'achat au taux du moment ; le
-- rapprochement habituel (montant, nom de l'expéditeur) et l'envoi automatique suivent.
--
-- Quand c'est le serveur qui écrit une commande, les déclencheurs de la table orders
-- laissent passer sans contrôle : autobuy_open_order refait donc ici les contrôles
-- d'un achat normal (achats ouverts, identité ou entreprise vérifiée, compte ouvert,
-- réseau ouvert, minimum, maximum, limite sur 24 heures, taux récent).
--
-- Rien n'est jamais effacé : un plan arrêté reste visible, avec ses achats.

create table if not exists public.autobuy_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id),
  ref text not null unique,
  amount_cad numeric(12, 2) not null check (amount_cad > 0),
  frequency text not null check (frequency in ('weekly', 'biweekly', 'monthly')),
  asset public.crypto_asset not null default 'usdc',
  network public.usdt_network not null,
  wallet_address text not null,
  status text not null default 'active' check (status in ('active', 'paused', 'stopped')),
  runs_count integer not null default 0,
  last_order_id uuid,
  last_run_at timestamptz,
  stopped_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists autobuy_plans_user_idx on public.autobuy_plans (user_id, created_at desc);

create table if not exists public.autobuy_runs (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.autobuy_plans (id),
  user_id uuid not null references auth.users (id),
  order_id uuid references public.orders (id),
  amount_cad numeric(12, 2) not null,
  status text not null check (status in ('opened', 'refused')),
  reason text,
  created_at timestamptz not null default now()
);
create index if not exists autobuy_runs_plan_idx on public.autobuy_runs (plan_id, created_at desc);

alter table public.autobuy_plans enable row level security;
alter table public.autobuy_runs enable row level security;

create policy "autobuy_plans: le client voit ses plans" on public.autobuy_plans
  for select to authenticated using (user_id = auth.uid());
create policy "autobuy_plans: l'équipe voit les plans" on public.autobuy_plans
  for select to authenticated using (public.is_staff(auth.uid()));
create policy "autobuy_runs: le client voit ses achats programmés" on public.autobuy_runs
  for select to authenticated using (user_id = auth.uid());
create policy "autobuy_runs: l'équipe voit les achats programmés" on public.autobuy_runs
  for select to authenticated using (public.is_staff(auth.uid()));

-- Lecture par l'app (avec RLS) ; les écritures passent par les fonctions ci-dessous.
grant select on public.autobuy_plans to authenticated;
grant select on public.autobuy_runs to authenticated;
grant select, insert, update on public.autobuy_plans to service_role;
grant select, insert, update on public.autobuy_runs to service_role;

-- Adresse plausible pour le réseau (le reste est vérifié à l'envoi).
create or replace function public.autobuy_address_ok(_network public.usdt_network, _address text)
returns boolean language sql immutable set search_path = '' as $$
  select case
    when _network in ('bep20', 'polygon', 'avalanche', 'erc20') then _address ~ '^0x[0-9a-fA-F]{40}$'
    when _network = 'spl' then _address ~ '^[1-9A-HJ-NP-Za-km-z]{32,44}$'
    else false
  end;
$$;

-- Le titulaire peut-il acheter ? (mêmes règles qu'un achat passé dans l'app)
create or replace function public.autobuy_holder_error(_user uuid)
returns text language plpgsql stable security definer set search_path = '' as $$
declare
  p record;
  o record;
begin
  select pr.kyc_status, pr.account_type, pr.business_status, pr.business_owner_id, pr.closed_at, pr.test_account
    into p from public.profiles pr where pr.id = _user;
  if not found then return 'Compte introuvable.'; end if;
  if p.closed_at is not null then return 'Ce compte est fermé.'; end if;
  if coalesce(p.test_account, false) or public.is_staff(_user) then return null; end if;
  if p.account_type = 'business' then
    if p.business_status is distinct from 'approved' then return 'Votre entreprise doit être vérifiée avant de programmer un achat.'; end if;
    if p.business_owner_id is null then return 'Ce compte entreprise doit être relié au compte vérifié de son responsable.'; end if;
    select pr.kyc_status into o from public.profiles pr where pr.id = p.business_owner_id;
    if o.kyc_status is distinct from 'approved' then return 'L''identité du responsable de l''entreprise doit être vérifiée.'; end if;
  elsif p.kyc_status is distinct from 'approved' then
    return 'Votre identité doit être vérifiée avant de programmer un achat.';
  end if;
  return null;
end;
$$;

-- Créer ou modifier un plan (par le client). La référence ne change jamais.
create or replace function public.autobuy_save(
  _id uuid, _amount numeric, _frequency text, _network text, _address text
) returns public.autobuy_plans
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  s record;
  net public.usdt_network;
  minimum numeric;
  nomin boolean;
  test boolean;
  err text;
  plan public.autobuy_plans;
  r text;
begin
  if uid is null then raise exception 'Vous devez être connecté.' using errcode = '42501'; end if;
  err := public.autobuy_holder_error(uid);
  if err is not null then raise exception '%', err using errcode = '42501'; end if;

  if _frequency not in ('weekly', 'biweekly', 'monthly') then raise exception 'Fréquence invalide.' using errcode = '22023'; end if;
  begin net := _network::public.usdt_network; exception when others then raise exception 'Réseau invalide.' using errcode = '22023'; end;
  select a.trade_min_cad, a.trade_daily_max_cad, a.networks into s from public.app_settings a where a.id = 1;
  if not coalesce((s.networks -> (net::text) ->> 'buy')::boolean, false) then
    raise exception 'Ce réseau n''est pas proposé pour le moment. Choisissez-en un autre.' using errcode = '22023';
  end if;
  if not public.autobuy_address_ok(net, trim(coalesce(_address, ''))) then
    raise exception 'Adresse de wallet invalide pour ce réseau.' using errcode = '22023';
  end if;

  select coalesce(p.no_min_order, false), coalesce(p.test_account, false) into nomin, test from public.profiles p where p.id = uid;
  minimum := case when nomin or test then 2 else coalesce(s.trade_min_cad, 100) end;
  if _amount is null or round(_amount, 2) < minimum then
    raise exception 'Le montant minimum d''un achat est de % $.', round(minimum) using errcode = '22023';
  end if;
  if round(_amount, 2) > coalesce(s.trade_daily_max_cad, 9999) then
    raise exception 'Le montant maximum d''un achat est de % $.', round(coalesce(s.trade_daily_max_cad, 9999)) using errcode = '22023';
  end if;

  if _id is null then
    if (select count(*) from public.autobuy_plans x where x.user_id = uid and x.status <> 'stopped') >= 3 then
      raise exception 'Vous avez déjà 3 plans en cours : arrêtez-en un pour en créer un autre.' using errcode = '22023';
    end if;
    loop
      r := 'AUTO-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
      exit when not exists (select 1 from public.autobuy_plans x where x.ref = r);
    end loop;
    insert into public.autobuy_plans (user_id, ref, amount_cad, frequency, network, wallet_address)
      values (uid, r, round(_amount, 2), _frequency, net, trim(_address))
      returning * into plan;
  else
    update public.autobuy_plans x
       set amount_cad = round(_amount, 2), frequency = _frequency, network = net,
           wallet_address = trim(_address), updated_at = now()
     where x.id = _id and x.user_id = uid and x.status <> 'stopped'
     returning * into plan;
    if not found then raise exception 'Plan introuvable ou arrêté.' using errcode = '22023'; end if;
  end if;
  return plan;
end;
$$;

-- Mettre en pause, reprendre ou arrêter (définitif) un plan.
create or replace function public.autobuy_set_status(_id uuid, _status text)
returns public.autobuy_plans
language plpgsql security definer set search_path = '' as $$
declare
  plan public.autobuy_plans;
begin
  if auth.uid() is null then raise exception 'Vous devez être connecté.' using errcode = '42501'; end if;
  if _status not in ('active', 'paused', 'stopped') then raise exception 'Statut invalide.' using errcode = '22023'; end if;
  update public.autobuy_plans x
     set status = _status, updated_at = now(),
         stopped_at = case when _status = 'stopped' then now() else null end
   where x.id = _id and x.user_id = auth.uid() and x.status <> 'stopped'
   returning * into plan;
  if not found then raise exception 'Plan introuvable ou déjà arrêté.' using errcode = '22023'; end if;
  return plan;
end;
$$;

-- Un virement Interac portant la référence d'un plan vient d'arriver : ouvrir l'achat.
-- Appelée par la fonction serveur interac-ingest seulement (clé service_role).
create or replace function public.autobuy_open_order(_ref text, _amount numeric)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  plan public.autobuy_plans;
  s record;
  rt record;
  err text;
  minimum numeric;
  nomin boolean;
  test boolean;
  lim numeric;
  used numeric;
  new_order uuid;
  refuse text;
begin
  -- session_user, pas current_user : dans une fonction security definer, current_user est le propriétaire.
  if coalesce(auth.role(), '') <> 'service_role' and session_user not in ('postgres', 'supabase_admin') then
    raise exception 'Réservé au serveur.' using errcode = '42501';
  end if;

  select * into plan from public.autobuy_plans x where x.ref = upper(trim(_ref)) for update;
  if not found then return jsonb_build_object('ok', false, 'error', format('Aucun plan %s.', upper(trim(_ref)))); end if;

  perform pg_advisory_xact_lock(hashtext('ooble-buy:' || plan.user_id::text));

  refuse := case
    when plan.status = 'paused' then format('Plan %s en pause : le client a mis ses achats automatiques en pause.', plan.ref)
    when plan.status = 'stopped' then format('Plan %s arrêté par le client.', plan.ref)
    when abs(plan.amount_cad - coalesce(_amount, 0)) > 0.004 then format('Montant reçu %s $ ≠ montant du plan %s $.', _amount, plan.amount_cad)
  end;

  if refuse is null then
    refuse := public.autobuy_holder_error(plan.user_id);
  end if;

  if refuse is null then
    select a.trading_enabled, a.trade_min_cad, a.trade_daily_max_cad, a.networks, a.rate_lock_minutes into s from public.app_settings a where a.id = 1;
    select coalesce(p.no_min_order, false), coalesce(p.test_account, false) into nomin, test from public.profiles p where p.id = plan.user_id;
    minimum := case when nomin or test then 2 else coalesce(s.trade_min_cad, 100) end;
    if not coalesce(s.trading_enabled, false) and not test and not public.is_staff(plan.user_id) then
      refuse := 'Les achats sont fermés en ce moment.';
    elsif not coalesce((s.networks -> (plan.network::text) ->> 'buy')::boolean, false) then
      refuse := format('Le réseau %s n''est plus proposé à l''achat.', plan.network);
    elsif plan.amount_cad < minimum then
      refuse := format('Montant sous le minimum de %s $.', round(minimum));
    elsif plan.amount_cad > coalesce(s.trade_daily_max_cad, 9999) then
      refuse := format('Montant au-dessus du maximum de %s $.', round(coalesce(s.trade_daily_max_cad, 9999)));
    end if;
  end if;

  if refuse is null then
    if test then lim := 200;
    else
      select least(coalesce(p.daily_limit_cad, s.trade_daily_max_cad, 9999), coalesce(s.trade_daily_max_cad, 9999)) into lim
        from public.profiles p where p.id = plan.user_id;
    end if;
    select coalesce(sum(o.cad_amount), 0) into used from public.orders o
     where o.user_id = plan.user_id and o.side = 'buy'
       and o.status not in ('cancelled', 'expired', 'refunded')
       and o.created_at > now() - interval '24 hours';
    if used + plan.amount_cad > coalesce(lim, 9999) then
      refuse := format('Limite de %s $ sur 24 heures dépassée (déjà %s $).', round(coalesce(lim, 9999)), round(used));
    end if;
  end if;

  if refuse is null then
    select e.buy_rate, e.fetched_at into rt from public.exchange_rates e where e.asset = plan.asset order by e.fetched_at desc limit 1;
    if not found or rt.buy_rate is null or rt.buy_rate <= 0 or rt.fetched_at < now() - interval '1 hour' then
      refuse := 'Aucun taux récent : achat à ouvrir à la main.';
    end if;
  end if;

  if refuse is not null then
    insert into public.autobuy_runs (plan_id, user_id, amount_cad, status, reason)
      values (plan.id, plan.user_id, coalesce(_amount, 0), 'refused', refuse);
    return jsonb_build_object('ok', false, 'error', refuse, 'plan_id', plan.id, 'user_id', plan.user_id);
  end if;

  insert into public.orders (user_id, side, status, cad_amount, usdt_amount, locked_rate, rate_locked_until,
                             network, asset, wallet_address, fee_cad)
    values (plan.user_id, 'buy', 'created', plan.amount_cad, round(plan.amount_cad / rt.buy_rate, 6), round(rt.buy_rate, 6),
            now() + make_interval(mins => coalesce(s.rate_lock_minutes, 15)),
            plan.network, plan.asset, plan.wallet_address, 0)
    returning id into new_order;

  insert into public.order_events (order_id, previous_status, new_status, actor, note)
    values (new_order, null, 'created', 'system', format('Achat automatique %s (%s $ %s)', plan.ref, plan.amount_cad,
      case plan.frequency when 'weekly' then 'chaque semaine' when 'biweekly' then 'toutes les deux semaines' else 'chaque mois' end));

  insert into public.autobuy_runs (plan_id, user_id, order_id, amount_cad, status)
    values (plan.id, plan.user_id, new_order, plan.amount_cad, 'opened');
  update public.autobuy_plans x set runs_count = x.runs_count + 1, last_order_id = new_order, last_run_at = now(), updated_at = now()
   where x.id = plan.id;

  return jsonb_build_object('ok', true, 'order_id', new_order, 'plan_id', plan.id, 'user_id', plan.user_id);
end;
$$;

revoke all on function public.autobuy_save(uuid, numeric, text, text, text) from public, anon;
revoke all on function public.autobuy_set_status(uuid, text) from public, anon;
revoke all on function public.autobuy_open_order(text, numeric) from public, anon, authenticated;
revoke all on function public.autobuy_holder_error(uuid) from public, anon, authenticated;
grant execute on function public.autobuy_save(uuid, numeric, text, text, text) to authenticated;
grant execute on function public.autobuy_set_status(uuid, text) to authenticated;
grant execute on function public.autobuy_open_order(text, numeric) to service_role;
grant execute on function public.autobuy_holder_error(uuid) to service_role;
grant execute on function public.autobuy_address_ok(public.usdt_network, text) to authenticated, service_role;
