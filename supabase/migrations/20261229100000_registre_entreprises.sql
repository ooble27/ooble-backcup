-- Registre des vérifications d'entreprise : chaque dossier d'entreprise (raison sociale, immatriculation,
-- administrateurs et propriétaires à 25 % et plus, provenance des fonds, tiers, décision), comme le registre
-- des vérifications d'identité pour les particuliers. Lecture seule ; rien n'est modifié.

create or replace function public.compliance_register_business(_from timestamptz default null, _to timestamptz default null, _user uuid default null)
 returns setof jsonb
 language plpgsql
 stable security definer
 set search_path to ''
as $function$
declare
  f timestamptz := coalesce(_from, '-infinity'::timestamptz);
  t timestamptz := coalesce(_to, 'infinity'::timestamptz);
begin
  if not (public.is_trusted_writer() or public.has_any_role(auth.uid(), array['admin','compliance']::public.app_role[])) then
    raise exception 'Réservé aux administrateurs.' using errcode = '42501';
  end if;
  return query
  select jsonb_build_object(
    'date', b.created_at,
    'verifie_le', b.reviewed_at,
    'entreprise', b.legal_name,
    'courriel', p.email,
    'type_entite', b.details->>'entityType',
    'lieu_immatriculation', b.jurisdiction,
    'numero_immatriculation', b.business_number,
    'ne_arc', b.details->>'bn',
    'siege', b.address,
    'telephone', b.phone,
    'site_web', b.website,
    'activite', b.activity,
    'administrateurs_proprietaires', (
      select string_agg(concat_ws(', ',
          nullif(o->>'name', ''),
          case when o->>'role' = 'director' then 'administrateur' else coalesce(o->>'ownership', '0') || ' %' end,
          case when coalesce(o->>'birthDate', '') <> '' then 'né(e) le ' || (o->>'birthDate') end,
          nullif(o->>'address', ''), nullif(o->>'country', ''),
          case when o->>'pep' = 'yes' then 'PPE ou proche' end), ' | ')
        from jsonb_array_elements(case when jsonb_typeof(b.owners) = 'array' then b.owners else '[]'::jsonb end) o),
    'aucun_proprietaire_25', case when (b.details->>'noMajorOwner')::boolean then 'Oui : dirigeant principal vérifié' else 'Non' end,
    'volume_mensuel', b.details->>'volume',
    'provenance_fonds', nullif(concat_ws(' : ', b.details->>'funds', nullif(b.details->>'fundsDetail', '')), ''),
    'pour_un_tiers', case b.details->>'thirdParty'
        when 'yes' then 'Oui : ' || coalesce(b.details->>'thirdPartyName', '') || coalesce(' (' || nullif(b.details->>'thirdPartyRelation', '') || ')', '')
        when 'no' then 'Non' end,
    'documents', case when jsonb_typeof(b.documents) = 'array' then jsonb_array_length(b.documents)
                      when jsonb_typeof(b.documents) = 'object' then (select count(*) from jsonb_object_keys(b.documents))::int end,
    'attestation', b.attestation,
    'statut', b.status,
    'note', b.review_note,
    'decide_par', nullif(split_part(trim(coalesce(b.reviewed_by_name, '')), ' ', 1), '')
  )
    from public.business_verifications b
    left join public.profiles p on p.id = b.user_id
   where b.created_at >= f and b.created_at < t
     and (_user is null or b.user_id = _user)
   order by b.created_at;
end;
$function$;

create or replace function public.compliance_register_stats()
 returns jsonb
 language plpgsql
 stable security definer
 set search_path to ''
as $function$
begin
  if not public.has_any_role(auth.uid(), array['admin','compliance']::public.app_role[]) then
    raise exception 'Réservé aux administrateurs.' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'operations', (select count(*) from public.orders where not is_test and not hidden and status in ('payment_received', 'settling', 'completed', 'refunded')),
    'operations_1000', (select count(*) from public.orders where not is_test and not hidden and status in ('payment_received', 'settling', 'completed', 'refunded') and cad_amount >= 1000),
    'identites', (select count(*) from public.kyc_verifications),
    'identites_ok', (select count(*) from public.kyc_verifications where status = 'approved'),
    'entreprises', (select count(*) from public.profiles where account_type = 'business'),
    'entreprises_dossiers', (select count(*) from public.business_verifications),
    'entreprises_ok', (select count(*) from public.business_verifications where status = 'approved'),
    'interac', (select count(*) from public.interac_receipts),
    'envois', (select count(*) from public.usdt_payouts),
    'declarations', (select count(*) from public.compliance_declarations),
    'alertes', (select count(*) from public.compliance_alerts),
    'journal', (select count(*) from public.admin_audit_log),
    'plus_ancien', (select min(created_at) from public.orders where not is_test and not hidden and status in ('payment_received', 'settling', 'completed', 'refunded'))
  );
end;
$function$;

revoke all on function public.compliance_register_business(timestamptz, timestamptz, uuid) from public, anon;
grant execute on function public.compliance_register_business(timestamptz, timestamptz, uuid) to authenticated, service_role;
