-- Sécurité avant le lancement.
-- 1. Un client ne peut plus modifier closed_at sur son profil (il pourrait rouvrir un compte fermé par l'équipe).
create or replace function public.protect_profile_fields()
returns trigger
language plpgsql
set search_path to ''
as $function$
begin
  if public.is_trusted_writer() then
    return new;
  end if;
  if not (public.has_role(auth.uid(), 'admin') or public.has_any_role(auth.uid(), array['kyc_reviewer','compliance']::public.app_role[])) then
    new.kyc_status := old.kyc_status;
    new.business_status := old.business_status;
    if old.kyc_status = 'approved' then
      new.full_name := old.full_name;
    end if;
  end if;
  if not public.has_role(auth.uid(), 'admin') then
    new.daily_limit_cad := old.daily_limit_cad;
    new.email := old.email;
    new.sell_ref := old.sell_ref;
    new.account_type := old.account_type;
    new.business_name := old.business_name;
    new.business_number := old.business_number;
    new.business_address := old.business_address;
    new.business_phone := old.business_phone;
    new.test_account := old.test_account;
    new.business_owner_id := old.business_owner_id;
    new.closed_at := old.closed_at;
  end if;
  new.id := old.id;
  new.created_at := old.created_at;
  return new;
end;
$function$;

-- 2. Un compte fermé ne peut plus passer d'ordre, même si sa session est encore ouverte.
create or replace function public.reject_closed_account_order()
returns trigger
language plpgsql
set search_path to ''
as $function$
begin
  if public.is_trusted_writer() then
    return new;
  end if;
  if exists (select 1 from public.profiles p where p.id = new.user_id and p.closed_at is not null) then
    raise exception 'Ce compte est fermé.' using errcode = '42501';
  end if;
  return new;
end;
$function$;

create or replace trigger trg_reject_closed_account_order
  before insert on public.orders
  for each row execute function public.reject_closed_account_order();

revoke execute on function public.reject_closed_account_order() from public, anon, authenticated;

-- 3. Les fonctions de déclencheur n'ont pas à être appelées depuis l'API.
revoke execute on function public.accounting_entry_guard() from public, anon, authenticated;
revoke execute on function public.team_push_on_comment() from public, anon, authenticated;
revoke execute on function public.team_push_on_note() from public, anon, authenticated;
revoke execute on function public.team_push_on_task() from public, anon, authenticated;
revoke execute on function public.oli_kyc_check_queue() from public, anon, authenticated;

-- 4. Un visiteur non connecté n'a pas à savoir si un mois comptable est clôturé.
revoke execute on function public.accounting_month_closed(timestamp with time zone) from public, anon;

-- 5. Chemin de recherche fixe.
alter function public.asset_on_network set search_path to 'public';
