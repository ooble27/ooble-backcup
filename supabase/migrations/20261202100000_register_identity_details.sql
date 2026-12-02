-- Registre des vérifications d'identité : tous les renseignements exigés en cas d'examen.
--
-- Le registre « identites » ajoute, pour chaque vérification : date de naissance, adresse, profession,
-- type, numéro, émetteur et date d'expiration de la pièce (lus par Oli, confirmés par l'équipe),
-- méthode de vérification et personne de l'équipe qui a décidé (prénom). Les autres registres sont
-- inchangés. Conservation : 6 ans (Revenu Québec ; CANAFE : 5 ans), rien ne s'efface.
--
-- Idempotente. Appliquée en production le 2026-12-02.

create or replace function public.compliance_register(_kind text, _from timestamp with time zone default null::timestamp with time zone, _to timestamp with time zone default null::timestamp with time zone)
 returns setof jsonb
 language plpgsql
 stable security definer
 set search_path to ''
as $function$
declare
  f timestamptz := coalesce(_from, '-infinity'::timestamptz);
  t timestamptz := coalesce(_to, 'infinity'::timestamptz);
begin
  if not public.has_any_role(auth.uid(), array['admin','compliance']::public.app_role[]) then
    raise exception 'Réservé aux administrateurs.' using errcode = '42501';
  end if;

  if _kind = 'operations' then
    return query
    select jsonb_build_object(
      'date', o.created_at,
      'reference', 'OOB-' || upper(left(o.id::text, 8)),
      'type', case when o.side = 'buy' then 'Achat' else 'Vente' end,
      'statut', o.status,
      'client', coalesce(nullif(p.business_name, ''), p.full_name),
      'courriel', p.email,
      'type_compte', p.account_type,
      'identite', p.kyc_status,
      'montant_cad', o.cad_amount,
      'montant_usdt', o.usdt_amount,
      'actif', upper(o.asset::text),
      'taux', o.locked_rate,
      'frais_cad', o.fee_cad,
      'reseau', o.network,
      'adresse_portefeuille', case when o.side = 'buy' then o.wallet_address
        else coalesce((select d.from_address from public.chain_deposits d where d.order_id = o.id and d.status = 'matched' order by d.block_time limit 1), o.sender_address) end,
      'adresse_ooble', case when o.side = 'buy'
        then (select u.from_address from public.usdt_payouts u where u.order_id = o.id and u.status in ('broadcast', 'confirmed') order by u.created_at desc limit 1)
        else o.wallet_address end,
      'courriel_interac', o.interac_email,
      'expediteur_interac', (select r.sender_name from public.interac_receipts r where r.order_id = o.id and r.status = 'matched' order by r.received_at limit 1),
      'reference_interac', (select r.interac_ref from public.interac_receipts r where r.order_id = o.id and r.status = 'matched' order by r.received_at limit 1),
      'hash_transaction', case when o.side = 'buy'
        then (select u.tx_hash from public.usdt_payouts u where u.order_id = o.id and u.status in ('broadcast', 'confirmed') order by u.created_at desc limit 1)
        else coalesce((select d.tx_hash from public.chain_deposits d where d.order_id = o.id and d.status = 'matched' order by d.block_time limit 1), o.client_tx_hash) end,
      'paiement_recu_le', (select min(e.created_at) from public.order_events e where e.order_id = o.id and e.new_status = 'payment_received'),
      'termine_le', (select min(e.created_at) from public.order_events e where e.order_id = o.id and e.new_status = 'completed')
    )
      from (select * from public.orders where not is_test and not hidden) o
      left join public.profiles p on p.id = o.user_id
     where o.created_at >= f and o.created_at < t
       and o.status in ('payment_received', 'settling', 'completed', 'refunded')
     order by o.created_at;

  elsif _kind = 'identites' then
    return query
    select jsonb_build_object(
      'date', k.created_at,
      'verifie_le', coalesce(k.reviewed_at, k.updated_at),
      'client', coalesce(nullif(p.business_name, ''), p.full_name),
      'courriel', p.email,
      'type_compte', p.account_type,
      'fournisseur', k.provider,
      'reference_fournisseur', k.external_reference,
      'type_document', k.doc_type,
      'statut', k.status,
      'note', k.review_note,
      'date_naissance', k.birth_date,
      'adresse', nullif(concat_ws(', ', k.address_line, k.city, k.province, k.postal_code), ''),
      'profession', k.occupation,
      'numero_document', c.extracted->'id_document'->>'document_number',
      'emetteur_document', nullif(concat_ws(' ', c.extracted->'id_document'->>'issuing_region', c.extracted->'id_document'->>'issuing_country'), ''),
      'expiration_document', c.extracted->'id_document'->>'expiry_date',
      'methode', case when k.provider = 'sumsub' then 'Vérification par un fournisseur externe'
                      else 'À distance : pièce d''identité avec photo délivrée par un gouvernement, examinée par l''équipe ; compte bancaire au nom du client confirmé par le virement Interac rapproché' end,
      'decide_par', nullif(split_part(trim(coalesce(k.reviewed_by_name, '')), ' ', 1), '')
    )
      from public.kyc_verifications k
      left join public.profiles p on p.id = k.user_id
      left join public.kyc_checks c on c.kyc_id = k.id
     where k.created_at >= f and k.created_at < t
     order by k.created_at;

  elsif _kind = 'interac' then
    return query
    select jsonb_build_object(
      'recu_le', r.received_at,
      'reference_interac', r.interac_ref,
      'expediteur', r.sender_name,
      'courriel_expediteur', r.from_email,
      'montant_cad', r.amount_cad,
      'commande', case when r.order_id is null then null else 'OOB-' || upper(left(r.order_id::text, 8)) end,
      'authentifie', r.authenticated,
      'statut', r.status,
      'motif', r.reason
    )
      from public.interac_receipts r
     where r.received_at >= f and r.received_at < t
     order by r.received_at;

  elsif _kind = 'envois' then
    return query
    select jsonb_build_object(
      'date', u.created_at,
      'commande', 'OOB-' || upper(left(u.order_id::text, 8)),
      'reseau', u.network,
      'adresse_emettrice', u.from_address,
      'adresse_beneficiaire', u.to_address,
      'montant_usdt', u.usdt_amount,
      'statut', u.status,
      'hash_transaction', u.tx_hash,
      'declenchement', u.trigger,
      'erreur', u.error
    )
      from public.usdt_payouts u
     where u.created_at >= f and u.created_at < t
     order by u.created_at;

  elsif _kind = 'declarations' then
    return query
    select jsonb_build_object(
      'creee_le', d.created_at,
      'reference', d.ref,
      'type', upper(d.type),
      'client', d.client_name,
      'montant_cad', d.amount_cad,
      'statut', d.status,
      'echeance', d.due_date,
      'soumise_le', d.submitted_at,
      'reference_canafe', d.canafe_ref,
      'alerte', (select a.ref from public.compliance_alerts a where a.id = d.alert_id)
    )
      from public.compliance_declarations d
     where d.created_at >= f and d.created_at < t
     order by d.created_at;

  elsif _kind = 'alertes' then
    return query
    select jsonb_build_object(
      'creee_le', a.created_at,
      'reference', a.ref,
      'type', a.type,
      'origine', a.source,
      'client', coalesce(nullif(p.business_name, ''), p.full_name),
      'courriel', p.email,
      'montant_cad', a.amount_cad,
      'motif', a.reason,
      'statut', a.status,
      'classement', a.classification,
      'notes', a.notes,
      'cloturee_le', a.closed_at
    )
      from public.compliance_alerts a
      left join public.profiles p on p.id = a.user_id
     where a.created_at >= f and a.created_at < t and not a.hidden
     order by a.created_at;

  else
    raise exception 'Registre inconnu : %', _kind using errcode = '22023';
  end if;
end;
$function$;
