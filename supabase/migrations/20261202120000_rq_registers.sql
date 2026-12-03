-- Registres exigés par Revenu Québec (Loi sur les entreprises de services monétaires, art. 26, 28 et 29).
--
--   rq_people          dossier du personnel et des dirigeants : nom, adresse, téléphone, fonctions
--                      (dirigeants, administrateurs, associés, actionnaires, employés, répondant).
--   rq_counterparties  dossier des cocontractants et des sources de liquidités : identité vérifiée
--                      sans seuil, méthode, documents ; banques, prêteurs, fournisseurs, prestataires.
--   rq_documents       dossier des documents transmis à Revenu Québec (et aux autres autorités).
--   rq_changes         modifications à déclarer : tout ajout ou changement au personnel, aux dirigeants,
--                      aux institutions financières, prêteurs et mandataires crée une ligne « à déclarer »,
--                      échéance le 15 du mois suivant (Règlement art. 6) ; un changement qui touche la
--                      validité du permis se déclare sans délai (LESM art. 25).
--
-- Rien ne s'efface : une personne qui part reçoit une date de fin, un document reste au dossier.
-- Accès : administration et conformité. Conservation : 6 ans au minimum.
-- Nouvelles tables : GRANT explicites (règle du 30 octobre 2026), RLS activée.
-- Idempotente. Appliquée en production le 2026-12-02.

create table if not exists public.rq_people (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  role text not null check (role in ('dirigeant','administrateur','associe','actionnaire','employe','repondant','autre')),
  functions text,
  address text,
  phone text,
  birth_date date,
  ownership_pct numeric(5,2),
  started_on date,
  ended_on date,
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  updated_at timestamptz not null default now()
);

create table if not exists public.rq_counterparties (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  kind text not null default 'entreprise' check (kind in ('personne','entreprise')),
  category text not null check (category in ('fournisseur_liquidites','banque','preteur','mandataire','prestataire','partenaire','autre')),
  liquidity_source boolean not null default false,
  operating_account boolean not null default false,
  address text,
  phone text,
  email text,
  country text,
  registration_number text,
  contact_name text,
  identity_verified_on date,
  identity_method text,
  identity_details text,
  documents jsonb not null default '[]'::jsonb,
  relation_started_on date,
  relation_ended_on date,
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  updated_at timestamptz not null default now()
);

create table if not exists public.rq_documents (
  id uuid primary key default gen_random_uuid(),
  sent_on date not null,
  authority text not null default 'revenu_quebec' check (authority in ('revenu_quebec','canafe','autre')),
  kind text not null check (kind in ('demande_permis','avis_modification','avis_changement','signalement_art31','reponse_demande','rapport','paiement_droits','autre')),
  title text not null,
  reference text,
  file_path text,
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id)
);

create table if not exists public.rq_changes (
  id uuid primary key default gen_random_uuid(),
  happened_on date not null default current_date,
  subject text not null,
  detail text,
  source_table text,
  source_id uuid,
  due_on date not null,
  affects_validity boolean not null default false,
  status text not null default 'a_declarer' check (status in ('a_declarer','declaree','sans_objet')),
  document_id uuid references public.rq_documents(id),
  status_note text,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  updated_at timestamptz not null default now()
);

create index if not exists rq_changes_status_idx on public.rq_changes (status, due_on);
create index if not exists rq_documents_sent_idx on public.rq_documents (sent_on desc);

comment on table public.rq_people is 'Dossier du personnel et des dirigeants (LESM art. 29). Jamais effacé : une date de fin marque un départ.';
comment on table public.rq_counterparties is 'Cocontractants et sources de liquidités, identité vérifiée sans seuil (LESM art. 28-29, Règlement art. 16).';
comment on table public.rq_documents is 'Documents transmis à Revenu Québec et aux autres autorités (LESM art. 29).';
comment on table public.rq_changes is 'Modifications à déclarer à Revenu Québec : échéance le 15 du mois suivant (Règlement art. 6), sans délai si la validité du permis est touchée (LESM art. 25).';

-- Échéance d'un avis de modification : le 15 du mois suivant celui du changement.
create or replace function public.rq_due_date(_d date)
returns date language sql immutable set search_path to '' as $$
  select (date_trunc('month', _d) + interval '1 month' + interval '14 days')::date;
$$;

-- Toute arrivée, modification ou départ au dossier du personnel crée une modification à déclarer ;
-- de même pour une banque, un prêteur ou un mandataire.
create or replace function public.rq_log_change()
returns trigger language plpgsql security definer set search_path to '' as $$
declare
  v_subject text;
  v_detail text;
  v_day date := current_date;
  v_label text;
begin
  if tg_table_name = 'rq_people' then
    v_label := new.full_name || ' (' || case new.role when 'dirigeant' then 'dirigeant' when 'administrateur' then 'administrateur' when 'associe' then 'associé'
      when 'actionnaire' then 'actionnaire' when 'employe' then 'employé' when 'repondant' then 'répondant' else 'autre' end || ')';
    if tg_op = 'INSERT' then
      v_subject := 'Arrivée : ' || v_label;
      v_day := coalesce(new.started_on, current_date);
    elsif new.ended_on is not null and old.ended_on is null then
      v_subject := 'Départ : ' || v_label;
      v_day := new.ended_on;
    elsif (new.full_name, new.role, coalesce(new.functions,''), coalesce(new.address,''), coalesce(new.phone,''), coalesce(new.ownership_pct, -1))
          is distinct from (old.full_name, old.role, coalesce(old.functions,''), coalesce(old.address,''), coalesce(old.phone,''), coalesce(old.ownership_pct, -1)) then
      v_subject := 'Modification : ' || v_label;
    else
      return new;
    end if;
    v_detail := concat_ws(' · ', new.functions, new.address, new.phone, case when new.ownership_pct is not null then new.ownership_pct || ' %' end);
  else
    if new.category not in ('banque','preteur','mandataire') then
      return new;
    end if;
    v_label := new.name || ' (' || case new.category when 'banque' then 'institution financière' when 'preteur' then 'prêteur' else 'mandataire' end || ')';
    if tg_op = 'INSERT' then
      v_subject := 'Nouvelle relation : ' || v_label;
      v_day := coalesce(new.relation_started_on, current_date);
    elsif new.relation_ended_on is not null and old.relation_ended_on is null then
      v_subject := 'Fin de relation : ' || v_label;
      v_day := new.relation_ended_on;
    elsif (new.name, coalesce(new.address,''), coalesce(new.registration_number,''), new.category)
          is distinct from (old.name, coalesce(old.address,''), coalesce(old.registration_number,''), old.category) then
      v_subject := 'Modification : ' || v_label;
    else
      return new;
    end if;
    v_detail := concat_ws(' · ', new.address, new.registration_number);
  end if;

  insert into public.rq_changes (happened_on, subject, detail, source_table, source_id, due_on, created_by)
  values (v_day, v_subject, nullif(v_detail, ''), tg_table_name, new.id, public.rq_due_date(v_day), auth.uid());
  return new;
end;
$$;

-- Déclencheurs (créés une seule fois).
do $do$
begin
  if not exists (select 1 from pg_trigger where tgname = 'rq_people_change') then
    create trigger rq_people_change after insert or update on public.rq_people for each row execute function public.rq_log_change();
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'rq_counterparties_change') then
    create trigger rq_counterparties_change after insert or update on public.rq_counterparties for each row execute function public.rq_log_change();
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'rq_people_touch') then
    create trigger rq_people_touch before update on public.rq_people for each row execute function public.touch_updated_at();
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'rq_counterparties_touch') then
    create trigger rq_counterparties_touch before update on public.rq_counterparties for each row execute function public.touch_updated_at();
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'rq_changes_touch') then
    create trigger rq_changes_touch before update on public.rq_changes for each row execute function public.touch_updated_at();
  end if;
end
$do$;

revoke execute on function public.rq_log_change() from anon, authenticated, public;

-- Sécurité : administration et conformité seulement.
alter table public.rq_people enable row level security;
alter table public.rq_counterparties enable row level security;
alter table public.rq_documents enable row level security;
alter table public.rq_changes enable row level security;

do $do$
declare t text;
begin
  foreach t in array array['rq_people','rq_counterparties','rq_documents','rq_changes'] loop
    if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = t and policyname = t || '_read') then
      execute format('create policy %I on public.%I for select to authenticated using (public.has_any_role(auth.uid(), array[''admin'',''compliance'']::public.app_role[]))', t || '_read', t);
    end if;
    if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = t and policyname = t || '_insert') then
      execute format('create policy %I on public.%I for insert to authenticated with check (public.has_any_role(auth.uid(), array[''admin'',''compliance'']::public.app_role[]))', t || '_insert', t);
    end if;
    if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = t and policyname = t || '_update') then
      execute format('create policy %I on public.%I for update to authenticated using (public.has_any_role(auth.uid(), array[''admin'',''compliance'']::public.app_role[])) with check (public.has_any_role(auth.uid(), array[''admin'',''compliance'']::public.app_role[]))', t || '_update', t);
    end if;
  end loop;
end
$do$;

grant select, insert, update on public.rq_people, public.rq_counterparties, public.rq_documents, public.rq_changes to authenticated;
grant select, insert, update on public.rq_people, public.rq_counterparties, public.rq_documents, public.rq_changes to service_role;

-- Fichiers des registres (documents transmis, pièces des cocontractants) : espace privé.
insert into storage.buckets (id, name, public) values ('registres', 'registres', false) on conflict (id) do nothing;

do $do$
begin
  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'registres_read') then
    create policy registres_read on storage.objects for select to authenticated
      using (bucket_id = 'registres' and public.has_any_role(auth.uid(), array['admin','compliance']::public.app_role[]));
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'registres_insert') then
    create policy registres_insert on storage.objects for insert to authenticated
      with check (bucket_id = 'registres' and public.has_any_role(auth.uid(), array['admin','compliance']::public.app_role[]));
  end if;
end
$do$;
