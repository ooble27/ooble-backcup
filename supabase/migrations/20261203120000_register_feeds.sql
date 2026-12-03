-- Branchement Excel : accès en lecture seule aux registres, pour actualiser un classeur depuis la plateforme.
--
--   register_feeds   un accès par personne (nom, clé secrète gardée chiffrée en empreinte SHA-256, date de
--                    création, dernière lecture, nombre de lectures). L'accès se coupe en le révoquant ; il
--                    ne s'efface pas (trace pour un contrôle).
--   create_register_feed(_label)  crée un accès et renvoie la clé UNE seule fois (administration, conformité).
--   compliance_register           lisible aussi par le serveur (fonction registres-excel, clé service).
--
-- La fonction registres-excel vérifie la clé, renvoie le registre demandé en CSV (lecture seule) et inscrit
-- chaque lecture au journal. Nouvelle table : GRANT explicites, RLS activée.
-- Idempotente. Appliquée en production le 2026-12-03.

create table if not exists public.register_feeds (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  token_hash text not null unique,
  token_hint text not null,
  created_by uuid references auth.users(id),
  created_by_name text,
  created_at timestamptz not null default now(),
  revoked_at timestamptz,
  revoked_by uuid references auth.users(id),
  last_used_at timestamptz,
  uses integer not null default 0
);

comment on table public.register_feeds is 'Accès en lecture seule aux registres (branchement Excel). Clé gardée en empreinte SHA-256 ; un accès se révoque, il ne s''efface pas.';

alter table public.register_feeds enable row level security;

do $do$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'register_feeds' and policyname = 'register_feeds_read') then
    create policy register_feeds_read on public.register_feeds for select to authenticated
      using (public.has_any_role(auth.uid(), array['admin','compliance']::public.app_role[]));
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'register_feeds' and policyname = 'register_feeds_revoke') then
    create policy register_feeds_revoke on public.register_feeds for update to authenticated
      using (public.has_any_role(auth.uid(), array['admin','compliance']::public.app_role[]))
      with check (public.has_any_role(auth.uid(), array['admin','compliance']::public.app_role[]));
  end if;
end
$do$;

grant select, update on public.register_feeds to authenticated;
grant select, insert, update on public.register_feeds to service_role;

-- Crée un accès et renvoie la clé (affichée une seule fois).
create or replace function public.create_register_feed(_label text)
returns text
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_token text;
  v_name text;
begin
  if not public.has_any_role(auth.uid(), array['admin','compliance']::public.app_role[]) then
    raise exception 'Réservé à l''administration et à la conformité.' using errcode = '42501';
  end if;
  if length(trim(coalesce(_label, ''))) < 2 then
    raise exception 'Indiquez à qui est destiné cet accès.' using errcode = '22023';
  end if;
  v_token := 'oob_' || encode(extensions.gen_random_bytes(24), 'hex');
  select nullif(split_part(trim(coalesce(p.full_name, '')), ' ', 1), '') into v_name from public.profiles p where p.id = auth.uid();
  insert into public.register_feeds (label, token_hash, token_hint, created_by, created_by_name)
  values (trim(_label), encode(extensions.digest(v_token, 'sha256'), 'hex'), right(v_token, 4), auth.uid(), v_name);
  return v_token;
end;
$function$;

revoke execute on function public.create_register_feed(text) from anon, public;
grant execute on function public.create_register_feed(text) to authenticated;

-- Le serveur (clé service) peut lire les registres ; l'équipe garde la même règle qu'avant.
do $do$
declare d text;
begin
  d := pg_get_functiondef('public.compliance_register(text,timestamptz,timestamptz)'::regprocedure);
  if position('is_trusted_writer' in d) = 0 then
    d := replace(d, $s$if not public.has_any_role(auth.uid(), array['admin','compliance']::public.app_role[]) then$s$,
                    $s$if not (public.is_trusted_writer() or public.has_any_role(auth.uid(), array['admin','compliance']::public.app_role[])) then$s$);
    execute d;
  end if;
end
$do$;
