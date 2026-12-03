-- Programme de conformité : les obligations propres à Revenu Québec (entreprise de services monétaires).
-- Ajoutées à la liste existante (Conformité › Programme), sans toucher aux éléments CANAFE.
-- Idempotente. Appliquée en production le 2026-12-03.

insert into public.compliance_checklist (id, position, category, label, description, frequency, done)
values
  ('R01', 23, 'Permis Revenu Québec', 'Demande de permis ESM déposée', 'Formulaire SM-3 (change de devises et transfert de fonds), dossier EM0001. Copie dans Conformité › Revenu Québec › Documents transmis.', null, false),
  ('R02', 24, 'Permis Revenu Québec', 'Numéro de permis affiché sur le site et l''application', 'Dès la délivrance : inscrire le numéro dans lib/legal.ts (ESM_PERMIT_NUMBER). Avant : aucune mention de permis.', null, false),
  ('R03', 25, 'Permis Revenu Québec', 'Droits annuels payés avant le 31 mars', '826 $ par catégorie de permis. Joindre la preuve dans Documents transmis (type « Paiement des droits annuels »).', 'Annuel', false),
  ('R04', 26, 'Permis Revenu Québec', 'Avis de modification transmis à temps', 'Toute modification au personnel, aux dirigeants, institutions financières, prêteurs, mandataires, établissements ou plan d''affaires : avis écrit au plus tard le 15 du mois suivant. Suivi dans Revenu Québec › Modifications à déclarer.', 'Mensuel', false),
  ('R05', 27, 'Registres Revenu Québec', 'Dossier du personnel et des dirigeants à jour', 'Nom, adresse du domicile, téléphone et fonctions de chaque dirigeant, administrateur, associé, actionnaire et employé.', 'Continu', false),
  ('R06', 28, 'Registres Revenu Québec', 'Cocontractants et sources de liquidités vérifiés', 'Identité de chaque cocontractant vérifiée sans seuil (fournisseurs de liquidités, banque, prêteurs, prestataires), documents conservés 6 ans.', 'Continu', false),
  ('R07', 29, 'Registres Revenu Québec', 'Compte bancaire d''opération au nom d''Ooble', 'Compte déclaré comme cocontractant « Institution financière » et coché « Compte d''opération » ; relevés importés et rapprochés en Comptabilité.', 'Mensuel', false),
  ('R08', 30, 'Registres Revenu Québec', 'Dossier de contrôle produit et vérifié', 'Conformité › Registre › Dossier de contrôle : télécharger le classeur de l''année écoulée, le relire et le garder hors ligne au Québec.', 'Annuel', false),
  ('R09', 31, 'Registres Revenu Québec', 'Procédure de signalement à Revenu Québec (LESM art. 31)', 'Opération qui pourrait enfreindre la LESM : aviser Revenu Québec et garder la copie (Documents transmis, type « Signalement »), en plus d''une éventuelle déclaration au CANAFE.', null, false),
  ('R10', 32, 'Registres Revenu Québec', 'Données hébergées au Canada et accessibles depuis le Québec', 'Registres conservés au Québec et facilement accessibles (LESM art. 29) ; évaluation des facteurs relatifs à la vie privée pour tout hébergement hors Québec (Loi 25).', null, false)
on conflict (id) do nothing;
