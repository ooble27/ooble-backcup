-- Offre de bienvenue, correctif : enforce_order_insert s'exécute avec les droits du client, qui ne lit
-- pas promo_codes (RLS). Le code retenu y était donc lu comme vide, l'utilisation n'était pas comptée
-- et l'offre se répétait sans limite. Une fonction protégée renvoie seulement le texte du code.

create or replace function public.promo_code_text(_id uuid)
 returns text
 language sql
 stable security definer
 set search_path to ''
as $function$
  select p.code from public.promo_codes p where p.id = _id;
$function$;

revoke all on function public.promo_code_text(uuid) from public, anon;
grant execute on function public.promo_code_text(uuid) to authenticated, service_role;

do $$
declare
  def text := pg_get_functiondef('public.enforce_order_insert'::regproc);
  old_line text := 'new.promo_code := case when b.reason = ''promo'' then (select pc.code from public.promo_codes pc where pc.id = b.code_id) else null end;';
  new_line text := 'new.promo_code := case when b.reason = ''promo'' then public.promo_code_text(b.code_id) else null end;';
begin
  if position(old_line in def) = 0 then
    if position(new_line in def) > 0 then return; end if;
    raise exception 'enforce_order_insert : ligne du code promo introuvable';
  end if;
  execute replace(def, old_line, new_line);
end;
$$;
