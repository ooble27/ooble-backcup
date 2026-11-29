-- Dossier entreprise : informations complémentaires demandées par la conformité.
--
--   details (jsonb) : type d'entité, numéro d'entreprise de l'ARC (NE, facultatif), tiers pour le compte duquel
--   l'entreprise agit, volume mensuel prévu, provenance des fonds, « aucune personne ne détient 25 % ou plus ».
--   Le numéro d'immatriculation (NEQ au Québec, numéro de société fédéral, numéro provincial) reste dans
--   business_number. Les adresses des personnes et leur statut de personne politiquement exposée sont dans owners.
--
-- Les droits de la table s'appliquent à la nouvelle colonne (table existante). Idempotente.
-- Appliquée en production le 2026-11-29.

alter table public.business_verifications
  add column if not exists details jsonb not null default '{}'::jsonb;

comment on column public.business_verifications.details is 'Type d''entité, NE de l''ARC, tiers, volume mensuel prévu, provenance des fonds, absence de propriétaire à 25 % (rempli par le client).';
