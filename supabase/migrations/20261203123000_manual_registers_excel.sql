-- Manuel « Registres et contrôles » : ajout du classeur Excel branché. Texte identique à docs/REGISTRES-ET-CONTROLES.md.
-- Idempotente. Appliquée en production le 2026-12-03.

update public.kb_articles set body = $guide$Ooble garde tout ce que Revenu Québec et le CANAFE peuvent demander, au même endroit, pendant au moins 6 ans. Ce chapitre explique où se trouve chaque chose, quoi faire chaque mois, et quoi faire le jour d'un contrôle.

## L'essentiel en une minute

- **Rien ne s'efface.** Une commande payée, une vérification d'identité, une alerte, une déclaration, un document transmis : la base refuse de les supprimer. Un départ ou une fin de relation se marque par une date.
- **Conservation : 6 ans au minimum** (Revenu Québec : 6 ans ; CANAFE : 5 ans). La sauvegarde du 1er janvier est gardée 7 ans.
- **Un seul fichier à remettre** : le dossier de contrôle (Excel), dans Conformité › Registre.
- **Un classeur Excel branché** pour suivre au quotidien : il s'actualise d'un clic (voir plus bas).
- **Les fichiers** (pièces d'identité, documents d'entreprise, documents transmis) restent dans la plateforme, avec la fiche concernée.

## Où se trouve quoi

| Ce qu'on peut vous demander | Où le trouver |
| --- | --- |
| Registre des opérations (chaque achat et vente) | Conformité › Registre › Opérations, ou l'onglet « Opérations » du dossier de contrôle |
| Identité des clients (nom, date de naissance, adresse, profession, pièce, méthode) | Conformité › Registre › Vérifications d'identité ; fiche du client pour les photos |
| Dossiers des entreprises clientes (immatriculation, propriétaires de 25 % et plus) | KYC › Entreprises ; onglet « Entreprises » du dossier de contrôle |
| Virements Interac reçus et envois de crypto | Conformité › Registre › Interac et Envois |
| Alertes et déclarations au CANAFE | Conformité › Alertes et Déclarations |
| Personnel et dirigeants | Conformité › Revenu Québec › Personnel et dirigeants |
| Cocontractants et sources de liquidités (fournisseurs, banque, prêteurs) | Conformité › Revenu Québec › Cocontractants |
| Documents envoyés à Revenu Québec ou au CANAFE | Conformité › Revenu Québec › Documents transmis |
| Comptabilité : bilan, état des résultats, journal, conciliation bancaire | Comptabilité ; onglets « Compta · … » et « Conciliation bancaire » du dossier de contrôle |
| Qui a fait quoi dans le back-office | Onglet « Journal de l'équipe » du dossier de contrôle |

## Le classeur Excel branché

Pour suivre les registres au quotidien sans rien télécharger, on branche un classeur Excel sur la plateforme, en lecture seule.

1. Un administrateur ouvre **Conformité › Registre › Branchement Excel** et clique **Créer un accès**, au nom de la personne (ex. « Awa, ordinateur du bureau »).
2. La fenêtre affiche un lien par registre. Ces liens contiennent une clé secrète : ils ne s'affichent qu'une fois. On les copie directement dans Excel, sur l'ordinateur de la personne.
3. Dans Excel (Microsoft 365) : **Données › À partir du Web**, coller le lien d'un registre, **OK › Charger**. Le registre arrive dans son onglet. Recommencer pour chaque registre utile.
4. Pour mettre à jour : **Données › Actualiser tout**.
5. Pour choisir une période : la flèche de la colonne « Date » permet de filtrer par année, par mois ou par jour.
6. Personne ne peut rien modifier par ce chemin. Chaque lecture est inscrite au journal. Si un ordinateur est perdu ou qu'une personne part : **Révoquer** l'accès, le classeur ne s'actualise plus.

## Chaque mois

1. Ouvrir **Conformité › Revenu Québec**. La phrase du haut dit combien de modifications sont à déclarer et avant quelle date.
2. Pour chaque modification (arrivée ou départ d'un employé, nouveau dirigeant, nouvelle banque ou nouveau prêteur…) : envoyer l'avis à Revenu Québec **au plus tard le 15 du mois suivant**, puis cliquer **Marquer déclarée** et joindre la copie envoyée.
3. Un changement qui peut toucher la validité du permis (accusation ou condamnation d'un dirigeant, faillite, révocation par un autre organisme) se déclare **sans délai**.
4. En Comptabilité : importer le relevé du compte d'opération et rapprocher les lignes.

## Chaque année

- **Avant le 31 mars** : payer les droits annuels du permis et ajouter la preuve dans Documents transmis.
- **En janvier** : télécharger le dossier de contrôle de l'année écoulée (période « L'année dernière »), le relire, et en garder une copie hors ligne au Québec (clé chiffrée ou coffre).
- Cocher les éléments du **Programme** (Conformité › Programme) avec la preuve.

## Le jour d'un contrôle

Une inspectrice ou un inspecteur de Revenu Québec peut se présenter **sans rendez-vous**. Le CANAFE, lui, laisse en général 30 jours pour remettre les registres.

1. Rester courtois, ne jamais refuser l'accès ni entraver le travail : c'est une infraction.
2. Ouvrir **Conformité › Registre**, choisir la période demandée, cliquer **Télécharger le classeur**. Le premier onglet (« Lisez-moi ») explique chaque onglet.
3. Si l'on demande un dossier précis : ouvrir la fiche du client (bouton « Registre du client » pour un PDF), ou le cocontractant, ou le document transmis.
4. Montrer au besoin le permis, l'inscription au CANAFE (N300001729) et le compte bancaire d'opération.
5. Noter dans Documents transmis ce qui a été remis (type « Réponse à une demande »), avec la date.
6. Le classeur contient des renseignements personnels : le remettre en main propre ou par un canal sûr, jamais par courriel non chiffré.

## Règles à ne jamais oublier

- Ooble est **inscrite auprès du CANAFE** : toujours cette formulation.
- Avant la délivrance du permis de Revenu Québec, **aucune mention de permis** nulle part. Après : le numéro s'affiche sur le site et dans l'application, sans jamais le présenter comme une approbation.
- Un cocontractant (fournisseur, banque, prêteur, prestataire) se vérifie **comme un client**, quel que soit le montant.
- Une personne de l'équipe s'affiche par son **prénom**.
$guide$, updated_at = now() where slug = 'manuel-registres-controles';
