-- Offre de bienvenue : frais réduits sur les premiers achats, sans code à saisir.
--
-- Un code promo peut maintenant :
--   * s'appliquer tout seul (auto_apply), sans que le client le tape ;
--   * servir plusieurs fois au même client (uses_per_user, 1 par défaut comme avant) ;
--   * viser des frais (fee_pct) plutôt qu'un rabais fixe : l'avantage est recalculé à partir de la
--     marge du moment (Réglages), pour que le client paie bien ces frais même si la marge change.
-- La commande garde bonus_reason = 'promo' et le code dans promo_code : les statistiques des codes
-- (utilisations, volume terminé) comptent l'offre comme les autres codes.
-- L'équipe n'a jamais d'avantage (inchangé). Le plafond des avantages s'applique toujours.

alter table public.promo_codes
  add column if not exists auto_apply boolean not null default false,
  add column if not exists uses_per_user integer not null default 1,
  add column if not exists fee_pct numeric(5,2);

alter table public.promo_codes
  add constraint promo_codes_uses_per_user_check check (uses_per_user between 1 and 20),
  add constraint promo_codes_fee_pct_check check (fee_pct is null or (fee_pct >= 0 and fee_pct <= 10));

-- Avantage d'un code pour un côté : rabais fixe, ou écart entre la marge et les frais visés.
create or replace function public.promo_code_bps(_fee numeric, _fixed int, _side text)
 returns int
 language plpgsql
 stable security definer
 set search_path to ''
as $function$
declare
  m numeric;
begin
  if _fee is null then return coalesce(_fixed, 0); end if;
  select case when _side = 'buy' then a.buy_margin_pct else a.sell_margin_pct end into m
    from public.app_settings a where a.id = 1;
  if m is null or m <= _fee then return 0; end if;
  if _side = 'buy' then
    return greatest(0, floor((1 - (1 + _fee / 100.0) / (1 + m / 100.0)) * 10000))::int;
  end if;
  return greatest(0, floor(((1 - _fee / 100.0) / (1 - m / 100.0) - 1) * 10000))::int;
end;
$function$;

revoke all on function public.promo_code_bps(numeric, int, text) from public, anon, authenticated;

create or replace function public.order_bonus(_uid uuid, _side text, _code text, _strict boolean)
 returns table(bps int, reason text, code_id uuid, problem text)
 language plpgsql
 stable security definer
 set search_path to ''
as $function$
declare
  g record;
  pc record;
  c text := upper(nullif(trim(coalesce(_code, '')), ''));
  best int := 0;
  why text := null;
  cid uuid := null;
  err text := null;
  has_orders boolean;
  v int;
begin
  if _uid is distinct from auth.uid() and not public.is_trusted_writer() then
    return query select 0, null::text, null::uuid, null::text;
    return;
  end if;
  -- Comptes de l'équipe : aucun avantage (comme dans enforce_order_insert).
  if public.is_staff(_uid) then
    return query select 0, null::text, null::uuid,
      case when c is not null then 'Les comptes de l''équipe n''ont pas d''avantage sur le taux.' end;
    return;
  end if;
  select * into g from public.growth_settings where id = 1;
  has_orders := exists (select 1 from public.orders o where o.user_id = _uid and o.status not in ('cancelled', 'expired'));

  if c is not null then
    select * into pc from public.promo_codes p where p.code = c;
    if not found or not pc.active or (pc.ends_at is not null and pc.ends_at < now()) then
      err := 'Ce code promo n''est pas valable.';
    elsif pc.side <> 'both' and pc.side <> _side then
      err := case when pc.side = 'buy' then 'Ce code promo est réservé aux achats.' else 'Ce code promo est réservé aux ventes.' end;
    elsif pc.first_order_only and has_orders then
      err := 'Ce code promo est réservé à une première commande.';
    elsif (select count(*) from public.promo_redemptions r join public.orders o on o.id = r.order_id
            where r.code_id = pc.id and r.user_id = _uid and o.status not in ('cancelled', 'expired')) >= pc.uses_per_user then
      err := 'Vous avez déjà utilisé ce code promo.';
    elsif pc.max_uses is not null and (select count(*) from public.promo_redemptions r join public.orders o on o.id = r.order_id
                                        where r.code_id = pc.id and o.status not in ('cancelled', 'expired')) >= pc.max_uses then
      err := 'Ce code promo n''est plus disponible.';
    else
      best := public.promo_code_bps(pc.fee_pct, pc.bonus_bps, _side); why := 'promo'; cid := pc.id;
    end if;
    if err is not null and _strict then
      raise exception '%', err using errcode = '22023';
    end if;
  end if;

  -- Offres automatiques (sans code) : la meilleure qui s'applique encore à ce client.
  for pc in select * from public.promo_codes p
             where p.auto_apply and p.active and (p.ends_at is null or p.ends_at > now())
               and (p.side = 'both' or p.side = _side)
             order by p.created_at loop
    continue when pc.first_order_only and has_orders;
    continue when (select count(*) from public.promo_redemptions r join public.orders o on o.id = r.order_id
                    where r.code_id = pc.id and r.user_id = _uid and o.status not in ('cancelled', 'expired')) >= pc.uses_per_user;
    continue when pc.max_uses is not null and (select count(*) from public.promo_redemptions r join public.orders o on o.id = r.order_id
                                                where r.code_id = pc.id and o.status not in ('cancelled', 'expired')) >= pc.max_uses;
    v := public.promo_code_bps(pc.fee_pct, pc.bonus_bps, _side);
    if v > best then best := v; why := 'promo'; cid := pc.id; end if;
  end loop;

  if coalesce(g.referral_enabled, false) and coalesce(g.referral_bonus_bps, 0) > best then
    if not has_orders and exists (select 1 from public.referrals r where r.referred_id = _uid and r.referred_order_id is null) then
      best := g.referral_bonus_bps; why := 'referral_new'; cid := null;
    elsif exists (select 1 from public.referrals r where r.referrer_id = _uid and r.qualified_at is not null and r.sponsor_order_id is null) then
      best := g.referral_bonus_bps; why := 'referral_sponsor'; cid := null;
    end if;
  end if;

  if best <= 0 then why := null; cid := null; end if;
  return query select least(best, coalesce(g.max_bonus_bps, 150)), why, cid, err;
end;
$function$;

-- Aperçu : ajoute le code retenu, s'il s'applique tout seul, les frais visés et les utilisations restantes.
create or replace function public.preview_bonus(_side text, _code text default null)
 returns jsonb
 language plpgsql
 stable security definer
 set search_path to ''
as $function$
declare
  b record;
  k text := null;
  is_auto boolean := false;
  fee numeric := null;
  per_user int := null;
  left_uses int := null;
begin
  if auth.uid() is null or _side not in ('buy', 'sell') then return null; end if;
  select * into b from public.order_bonus(auth.uid(), _side, _code, false);
  if b.code_id is not null then
    select p.code, p.auto_apply, p.fee_pct, p.uses_per_user into k, is_auto, fee, per_user
      from public.promo_codes p where p.id = b.code_id;
    left_uses := per_user - (select count(*)::int from public.promo_redemptions r join public.orders o on o.id = r.order_id
                              where r.code_id = b.code_id and r.user_id = auth.uid() and o.status not in ('cancelled', 'expired'));
  end if;
  return jsonb_build_object('bps', b.bps, 'reason', b.reason, 'problem', b.problem,
    'code', k, 'auto', coalesce(is_auto, false), 'fee_pct', fee, 'uses_left', left_uses, 'uses_per_user', per_user);
end;
$function$;

-- Offre de bienvenue, réglable dans Marketing › Codes promo (actif / en pause).
insert into public.promo_codes (code, bonus_bps, side, first_order_only, max_uses, ends_at, active, note, auto_apply, uses_per_user, fee_pct)
values ('BIENVENUE', 98, 'buy', false, null, null, true, 'Offre de bienvenue : 1 % de frais sur les 2 premiers achats', true, 2, 1.00)
on conflict (code) do nothing;

-- Contrôle des commandes : le code gardé sur la commande est celui que la base a retenu
-- (le code tapé, ou l'offre automatique), pour que l'utilisation soit bien comptée.
-- Seule cette ligne change dans enforce_order_insert ; le reste de la fonction est repris tel quel.
do $$
declare
  def text := pg_get_functiondef('public.enforce_order_insert'::regproc);
  old_line text := 'new.promo_code := case when b.reason = ''promo'' then upper(trim(new.promo_code)) else null end;';
  new_line text := 'new.promo_code := case when b.reason = ''promo'' then (select pc.code from public.promo_codes pc where pc.id = b.code_id) else null end;';
begin
  if position(old_line in def) = 0 then
    if position(new_line in def) > 0 then return; end if;
    raise exception 'enforce_order_insert : ligne du code promo introuvable';
  end if;
  execute replace(def, old_line, new_line);
end;
$$;
