-- Dossier de l'entreprise : la fiche d'Ooble Technologies inc. et ses pièces (constitution, résolutions,
-- plan d'affaires, organigramme, états financiers, inscription CANAFE, permis, politiques…).
--
--   company_profile    une seule ligne : identité, structure, permis et inscriptions, répondant.
--   company_documents  les pièces, rangées par type ; une nouvelle version s'ajoute, l'ancienne reste.
--
-- Pré-remplie avec les documents de la demande de permis (formulaires SM-3 et SM-3.A, statuts, résolution,
-- plan d'affaires, organigramme) : personnel, institution financière, fournisseur, documents transmis.
-- Accès : administration et conformité. Nouvelles tables : GRANT explicites, RLS activée. Rien ne s'efface.
-- Idempotente. Appliquée en production le 2026-12-04.

create table if not exists public.company_profile (
  id integer primary key default 1 check (id = 1),
  legal_name text, trade_name text, neq text, legal_form text, incorporation_law text, incorporated_on date,
  head_office text, phone text, email text, fiscal_year_end text, directors_count integer, share_capital text,
  subsidiaries text, parent_company text, employees text,
  msb_categories text, rq_file_number text, rq_application_date date, rq_permit_number text, rq_permit_issued_on date,
  fintrac_number text, fintrac_registered_on date, respondent_name text, compliance_officer text,
  liquidity_provider text, notes text,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

create table if not exists public.company_documents (
  id uuid primary key default gen_random_uuid(),
  slot text not null,
  title text not null,
  doc_date date,
  file_path text not null,
  file_name text,
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  created_by_name text
);
create index if not exists company_documents_slot_idx on public.company_documents (slot, created_at desc);

comment on table public.company_profile is 'Fiche de l''entreprise (une ligne) : identité, structure, permis ESM, inscription CANAFE, répondant.';
comment on table public.company_documents is 'Pièces de l''entreprise par type ; une nouvelle version s''ajoute, les anciennes restent (aucune suppression).';

alter table public.company_profile enable row level security;
alter table public.company_documents enable row level security;

do $do$
declare t text;
begin
  foreach t in array array['company_profile','company_documents'] loop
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
  if not exists (select 1 from pg_trigger where tgname = 'company_profile_touch') then
    create trigger company_profile_touch before update on public.company_profile for each row execute function public.touch_updated_at();
  end if;
end
$do$;

grant select, insert, update on public.company_profile, public.company_documents to authenticated;
grant select, insert, update on public.company_profile, public.company_documents to service_role;

-- ---- Pré-remplissage à partir des documents de la demande de permis ----------------------------------
insert into public.company_profile (id, legal_name, trade_name, neq, legal_form, incorporation_law, incorporated_on, head_office, phone, email,
  fiscal_year_end, directors_count, share_capital, subsidiaries, parent_company, employees, msb_categories, rq_file_number, rq_application_date,
  fintrac_number, fintrac_registered_on, respondent_name, compliance_officer, liquidity_provider)
values (1, 'Ooble Technologies inc.', 'Ooble', '1181566812', 'Société par actions', 'Loi sur les sociétés par actions (RLRQ, chapitre S-31.1)', '2025-12-04',
  '301-8580 avenue Lespérance, Québec (Québec) G2K 1M3', '418 261-2733', 'oobletechnologiesinc@gmail.com',
  '31 décembre', 1, 'Actions ordinaires avec droit de vote ; actionnaire unique : Mouhamadou Sow (100 %)', 'Aucune', 'Aucune',
  'Aucun employé : le dirigeant assume l''ensemble des fonctions.', 'Transfert de fonds', 'EM0001', '2026-11-13',
  'N300001729', '2026-10-06', 'Mouhamadou Sow', 'Mouhamadou Sow',
  'Paytrie AB Inc. (CANAFE M19690633, permis ESM Revenu Québec n° 11863)')
on conflict (id) do nothing;

-- Documents transmis à Revenu Québec (demande de permis du 13 novembre 2026). Les fichiers se joignent
-- depuis le back-office (Conformité › Revenu Québec › Documents transmis).
do $do$
declare
  v_sm3 uuid;
  v_people uuid;
  v_bank uuid;
begin
  if not exists (select 1 from public.rq_documents where title = 'Formulaire SM-3 : demande de permis d''exploitation') then
    insert into public.rq_documents (sent_on, authority, kind, title, reference, notes)
    values ('2026-11-13', 'revenu_quebec', 'demande_permis', 'Formulaire SM-3 : demande de permis d''exploitation', 'EM0001',
      'Catégorie demandée : transfert de fonds. Signé par le répondant le 13 novembre 2026. Accompagné des statuts, de la résolution de nomination du répondant, du plan d''affaires et de l''organigramme.')
    returning id into v_sm3;
    insert into public.rq_documents (sent_on, authority, kind, title, reference, notes)
    values ('2026-11-13', 'revenu_quebec', 'demande_permis', 'Formulaire SM-3.A : déclaration d''une personne liée (Mouhamadou Sow)', 'EM0001',
      'Administrateur, dirigeant, propriétaire (100 %) et répondant. Copie de la pièce d''identité avec photo jointe à l''envoi.');
  else
    select id into v_sm3 from public.rq_documents where title = 'Formulaire SM-3 : demande de permis d''exploitation';
  end if;

  if not exists (select 1 from public.rq_people where full_name = 'Mouhamadou Sow') then
    insert into public.rq_people (full_name, role, functions, address, phone, birth_date, ownership_pct, started_on, notes)
    values ('Mouhamadou Sow', 'repondant',
      'Président-directeur général, administrateur unique, actionnaire unique, répondant auprès de Revenu Québec et agent de conformité (CANAFE)',
      '301-8580 avenue Lespérance, Québec (Québec) G2K 1M3', '418 261-2733', '1989-11-16', 100, '2025-12-04',
      'Désigné répondant et agent de conformité par résolution de l''actionnaire unique du 13 novembre 2026.')
    returning id into v_people;
    update public.rq_changes set status = 'declaree', document_id = v_sm3,
      status_note = 'Déclaré dans la demande de permis (SM-3 et SM-3.A) du 13 novembre 2026.'
     where source_id = v_people and status = 'a_declarer';
  end if;

  if not exists (select 1 from public.rq_counterparties where name = 'Caisse Desjardins des Rivières de Québec') then
    insert into public.rq_counterparties (name, kind, category, liquidity_source, operating_account, address, country, identity_verified_on, identity_method, identity_details, relation_started_on, notes)
    values ('Caisse Desjardins des Rivières de Québec', 'entreprise', 'banque', false, true,
      '2287 avenue Chauveau, Québec (Québec) G2C 0G7', 'Canada', null, 'Institution financière réglementée',
      'Compte d''opération au nom d''Ooble Technologies inc. : 108620-6 (transit 20359, institution 815).', null,
      'Déclarée dans la demande de permis (SM-3, partie 6).')
    returning id into v_bank;
    update public.rq_changes set status = 'declaree', document_id = v_sm3,
      status_note = 'Déclarée dans la demande de permis (SM-3, partie 6) du 13 novembre 2026.'
     where source_id = v_bank and status = 'a_declarer';
  end if;

  if not exists (select 1 from public.rq_counterparties where name = 'Paytrie AB Inc.') then
    insert into public.rq_counterparties (name, kind, category, liquidity_source, operating_account, address, country, registration_number, identity_method, identity_details, notes)
    values ('Paytrie AB Inc.', 'entreprise', 'fournisseur_liquidites', true, false,
      '500 4th Avenue SW, Suite 2500, Calgary (Alberta) T2P 2V6', 'Canada', 'CANAFE M19690633 · permis ESM Revenu Québec n° 11863',
      null, 'À vérifier dans le registre public du CANAFE et le registre des ESM de Revenu Québec, puis inscrire la date de vérification.',
      'Fournisseur principal de liquidité et de conversion (plan d''affaires, section 2.4).');
  end if;
end
$do$;
