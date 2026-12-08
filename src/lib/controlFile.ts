/**
 * Dossier de contrôle : un seul classeur Excel avec tout ce qu'un vérificateur de Revenu Québec ou du
 * CANAFE peut demander pour une période. Chaque onglet a des en-têtes en français clair et le premier
 * onglet (« Lisez-moi ») explique ce que contient chaque autre onglet et à quelle obligation il répond.
 *
 *   Opérations, Clients, Entreprises, Interac reçus, Envois USDC, Opérations de 10 000 $ et plus,
 *   Alertes, Déclarations, Journal de l'équipe, puis les onglets comptables (Compta …).
 *
 * Les données viennent de la base (compliance_register, business_verifications, admin_audit_log et la
 * comptabilité). Rien n'est modifié. Le fichier contient des renseignements personnels : il se remet
 * par un canal sûr et ne se laisse pas traîner sur un poste partagé.
 */
import { supabase } from "@/integrations/supabase/client";
import { downloadXlsx, type Cell, type Fmt, type Sheet } from "@/lib/xlsx";
import { accountingSheets } from "@/lib/accounting";
import { RECORD_RETENTION_YEARS } from "@/lib/compliance";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any;

type Row = Record<string, unknown>;
interface Col { key: string; header: string; fmt?: Fmt; width?: number }

const TZ = "America/Toronto";
const when = (v: unknown): string => {
  if (typeof v !== "string" || !v) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? v : d.toLocaleString("fr-CA", { timeZone: TZ, dateStyle: "short", timeStyle: "short" });
};

// Libellés lisibles des valeurs techniques.
const WORDS: Record<string, string> = {
  payment_received: "Paiement reçu", settling: "En règlement", completed: "Terminée", refunded: "Remboursée",
  created: "Créée", awaiting_payment: "En attente du paiement", cancelled: "Annulée", expired: "Expirée",
  approved: "Approuvée", pending: "En vérification", rejected: "Refusée", not_started: "Non commencée",
  individual: "Particulier", business: "Entreprise",
  matched: "Rapproché", mismatch: "À vérifier", duplicate: "Doublon", unmatched: "Non rapproché",
  broadcast: "Envoyé", confirmed: "Confirmé", failed: "Échec",
  bsc: "BNB Chain", polygon: "Polygon", solana: "Solana", avalanche: "Avalanche", tron: "Tron", ethereum: "Ethereum",
  nouveau: "Nouvelle", en_cours: "En cours", declare: "Déclarée", classe: "Classée",
  passport: "Passeport", drivers_license: "Permis de conduire", id_card: "Carte d'identité", pr_card: "Carte de résident permanent",
  corporation: "Société par actions", partnership: "Société de personnes", sole: "Entreprise individuelle", nonprofit: "OBNL",
  lt10k: "Moins de 10 000 $", "10to50k": "10 000 à 50 000 $", "50to250k": "50 000 à 250 000 $", gt250k: "Plus de 250 000 $",
  operations: "Revenus de l'entreprise", investment: "Capital ou investissement", loan: "Prêt ou financement",
  internal: "Équipe Ooble", sumsub: "Fournisseur externe",
};
const word = (v: unknown): Cell => {
  if (v === null || v === undefined) return "";
  if (typeof v === "boolean") return v ? "Oui" : "Non";
  if (typeof v === "number") return v;
  if (typeof v === "object") return JSON.stringify(v);
  return WORDS[String(v)] ?? String(v);
};

/** Un onglet à partir de lignes et d'une liste de colonnes (clé → en-tête). */
function sheet(name: string, cols: Col[], rows: Row[]): Sheet {
  return {
    name,
    columns: cols.map((c) => ({ header: c.header, fmt: c.fmt, width: c.width })),
    rows: rows.map((r) => cols.map((c) => {
      const v = r[c.key];
      if (c.fmt === "date") return when(v);
      if (c.fmt === "money" || c.fmt === "usdt" || c.fmt === "rate" || c.fmt === "int") {
        const n = typeof v === "number" ? v : typeof v === "string" && v !== "" ? Number(v) : null;
        return n !== null && Number.isFinite(n) ? n : "";
      }
      return word(v);
    })),
  };
}

async function register(kind: string, from: string, to: string): Promise<Row[]> {
  const { data, error } = await db.rpc("compliance_register", { _kind: kind, _from: from, _to: to });
  if (error) throw new Error(error.message);
  return (data ?? []) as Row[];
}

const OPERATIONS: Col[] = [
  { key: "date", header: "Date", fmt: "date", width: 17 }, { key: "reference", header: "Référence", width: 14 },
  { key: "type", header: "Opération", width: 10 }, { key: "statut", header: "Statut", width: 14 },
  { key: "client", header: "Client", width: 26 }, { key: "courriel", header: "Courriel", width: 28 },
  { key: "type_compte", header: "Type de compte", width: 13 }, { key: "identite", header: "Identité", width: 13 },
  { key: "montant_cad", header: "Montant CAD", fmt: "money" }, { key: "montant_usdt", header: "Montant crypto", fmt: "usdt" },
  { key: "actif", header: "Actif", width: 8 }, { key: "taux", header: "Taux appliqué", fmt: "rate" }, { key: "frais_cad", header: "Frais CAD", fmt: "money" },
  { key: "reseau", header: "Réseau", width: 12 }, { key: "adresse_portefeuille", header: "Portefeuille du client", width: 44 },
  { key: "adresse_ooble", header: "Portefeuille Ooble", width: 44 }, { key: "courriel_interac", header: "Courriel Interac", width: 28 },
  { key: "expediteur_interac", header: "Titulaire du compte Interac", width: 28 }, { key: "reference_interac", header: "Référence Interac", width: 16 },
  { key: "hash_transaction", header: "Transaction (blockchain)", width: 66 },
  { key: "paiement_recu_le", header: "Paiement reçu le", fmt: "date", width: 17 }, { key: "termine_le", header: "Terminée le", fmt: "date", width: 17 },
];

const IDENTITIES: Col[] = [
  { key: "date", header: "Demande le", fmt: "date", width: 17 }, { key: "verifie_le", header: "Vérifiée le", fmt: "date", width: 17 },
  { key: "client", header: "Nom", width: 26 }, { key: "courriel", header: "Courriel", width: 28 }, { key: "type_compte", header: "Type de compte", width: 13 },
  { key: "date_naissance", header: "Date de naissance", width: 13 }, { key: "adresse", header: "Adresse", width: 40 }, { key: "profession", header: "Profession", width: 22 },
  { key: "type_document", header: "Pièce", width: 18 }, { key: "numero_document", header: "Numéro de la pièce", width: 18 },
  { key: "emetteur_document", header: "Émetteur", width: 12 }, { key: "expiration_document", header: "Expiration", width: 12 },
  { key: "methode", header: "Méthode de vérification", width: 44 }, { key: "statut", header: "Décision", width: 13 },
  { key: "decide_par", header: "Décidée par", width: 13 }, { key: "note", header: "Note", width: 36 },
  { key: "fournisseur", header: "Vérifiée par", width: 16 }, { key: "reference_fournisseur", header: "Référence", width: 20 },
  { key: "conserver_jusqu_au", header: "À conserver jusqu'au", width: 14 },
];

/** Date de collecte + 6 ans : avant, rien ne peut être détruit (LESM art. 30). */
const keepUntil = (v: unknown): string => {
  if (typeof v !== "string") return "";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "";
  d.setFullYear(d.getFullYear() + RECORD_RETENTION_YEARS);
  return d.toISOString().slice(0, 10);
};

const INTERAC: Col[] = [
  { key: "recu_le", header: "Reçu le", fmt: "date", width: 17 }, { key: "reference_interac", header: "Référence Interac", width: 16 },
  { key: "expediteur", header: "Expéditeur", width: 28 }, { key: "courriel_expediteur", header: "Courriel de l'avis", width: 26 },
  { key: "montant_cad", header: "Montant CAD", fmt: "money" }, { key: "commande", header: "Commande", width: 14 },
  { key: "authentifie", header: "Avis authentique", width: 10 }, { key: "statut", header: "Statut", width: 14 }, { key: "motif", header: "Motif", width: 50 },
];

const PAYOUTS: Col[] = [
  { key: "date", header: "Date", fmt: "date", width: 17 }, { key: "commande", header: "Commande", width: 14 }, { key: "reseau", header: "Réseau", width: 12 },
  { key: "adresse_emettrice", header: "Portefeuille Ooble", width: 44 }, { key: "adresse_beneficiaire", header: "Portefeuille du client", width: 44 },
  { key: "montant_usdt", header: "Montant crypto", fmt: "usdt" }, { key: "statut", header: "Statut", width: 12 },
  { key: "hash_transaction", header: "Transaction (blockchain)", width: 66 }, { key: "declenchement", header: "Déclenché par", width: 14 }, { key: "erreur", header: "Erreur", width: 30 },
];

const ALERTS: Col[] = [
  { key: "creee_le", header: "Créée le", fmt: "date", width: 17 }, { key: "reference", header: "Référence", width: 14 }, { key: "type", header: "Type", width: 12 },
  { key: "origine", header: "Origine", width: 12 }, { key: "client", header: "Client", width: 26 }, { key: "courriel", header: "Courriel", width: 28 },
  { key: "montant_cad", header: "Montant CAD", fmt: "money" }, { key: "motif", header: "Motif", width: 50 }, { key: "statut", header: "Statut", width: 12 },
  { key: "classement", header: "Décision", width: 30 }, { key: "notes", header: "Notes", width: 40 }, { key: "cloturee_le", header: "Close le", fmt: "date", width: 17 },
];

const DECLARATIONS: Col[] = [
  { key: "creee_le", header: "Créée le", fmt: "date", width: 17 }, { key: "reference", header: "Référence", width: 14 }, { key: "type", header: "Type", width: 8 },
  { key: "client", header: "Client", width: 26 }, { key: "montant_cad", header: "Montant CAD", fmt: "money" }, { key: "statut", header: "Statut", width: 12 },
  { key: "echeance", header: "Échéance", width: 12 }, { key: "soumise_le", header: "Soumise le", fmt: "date", width: 17 },
  { key: "reference_canafe", header: "Numéro CANAFE", width: 18 }, { key: "alerte", header: "Alerte", width: 14 },
];

async function businesses(from: string, to: string): Promise<Sheet> {
  const { data } = await db.from("business_verifications").select("*").gte("created_at", from).lt("created_at", to).order("created_at");
  const rows = ((data ?? []) as Row[]).map((r) => {
    const d = (r.details ?? {}) as Row;
    const owners = ((r.owners ?? []) as Row[]).map((o) =>
      [o.name, o.role === "director" ? "administrateur" : `${o.ownership ?? 0} %`, o.birthDate ? `né(e) le ${o.birthDate}` : null, o.address, o.country,
        o.pep === "yes" ? "PPE ou proche" : null].filter(Boolean).join(", ")).join(" | ");
    return {
      ...r, ...d, owners_text: owners,
      third: d.thirdParty === "yes" ? `Oui : ${d.thirdPartyName ?? ""} (${d.thirdPartyRelation ?? ""})` : d.thirdParty === "no" ? "Non" : "",
      funds_text: d.funds ? `${WORDS[String(d.funds)] ?? d.funds}${d.fundsDetail ? ` : ${d.fundsDetail}` : ""}` : "",
      no_major: d.noMajorOwner ? "Oui : vérifier le dirigeant principal" : "",
    } as Row;
  });
  return sheet("Entreprises", [
    { key: "created_at", header: "Dossier reçu le", fmt: "date", width: 17 }, { key: "legal_name", header: "Raison sociale", width: 28 },
    { key: "entityType", header: "Type", width: 18 }, { key: "jurisdiction", header: "Lieu d'immatriculation", width: 18 },
    { key: "business_number", header: "Numéro d'immatriculation (NEQ…)", width: 20 }, { key: "bn", header: "NE de l'ARC", width: 18 },
    { key: "address", header: "Siège", width: 36 }, { key: "phone", header: "Téléphone", width: 14 }, { key: "website", header: "Site web", width: 22 },
    { key: "activity", header: "Activité", width: 36 }, { key: "owners_text", header: "Administrateurs et propriétaires", width: 70 },
    { key: "no_major", header: "Aucun propriétaire à 25 %", width: 22 }, { key: "volume", header: "Volume mensuel prévu", width: 18 },
    { key: "funds_text", header: "Provenance des fonds", width: 26 }, { key: "third", header: "Pour un tiers", width: 26 },
    { key: "status", header: "Décision", width: 13 }, { key: "reviewed_at", header: "Décidée le", fmt: "date", width: 17 }, { key: "review_note", header: "Note", width: 36 },
  ], rows);
}

async function teamJournal(from: string, to: string): Promise<Sheet> {
  const { data } = await db.from("admin_audit_log").select("created_at, actor_user_id, action, entity_kind, entity_id, metadata")
    .gte("created_at", from).lt("created_at", to).order("created_at").limit(50000);
  const rows = (data ?? []) as Row[];
  // Un seul profil (« Équipe Ooble ») ; la colonne Accès dit quelle connexion a agi (traçabilité).
  const { data: st } = await db.from("oli_settings").select("team_name").eq("id", 1).maybeSingle();
  const team = ((st as { team_name?: string } | null)?.team_name ?? "").trim() || "Équipe Ooble";
  const ids = [...new Set(rows.map((r) => r.actor_user_id).filter(Boolean))] as string[];
  const access = new Map<string, string>();
  if (ids.length) {
    const { data: ps } = await db.from("profiles").select("id, email").in("id", ids);
    for (const p of (ps ?? []) as { id: string; email: string | null }[]) access.set(p.id, p.email ?? "");
  }
  return sheet("Journal de l'équipe", [
    { key: "created_at", header: "Date", fmt: "date", width: 17 }, { key: "who", header: "Par", width: 18 }, { key: "access", header: "Accès utilisé", width: 30 },
    { key: "action", header: "Action", width: 34 }, { key: "entity_kind", header: "Sur", width: 14 }, { key: "entity_id", header: "Identifiant", width: 38 },
    { key: "metadata", header: "Détails", width: 60 },
  ], rows.map((r) => ({ ...r, who: r.actor_user_id ? team : "Oli (automatique)", access: r.actor_user_id ? access.get(String(r.actor_user_id)) ?? "" : "" })));
}

/** Registres Revenu Québec (personnel, cocontractants, documents transmis, modifications) et conciliation bancaire. */
async function rqSheets(from: string, to: string): Promise<{ sheets: Sheet[]; counts: Record<string, number> }> {
  const [cp, cd, p, c, d, ch, bl] = await Promise.all([
    db.from("company_profile").select("*").eq("id", 1).maybeSingle(),
    db.from("company_documents").select("slot, title, doc_date, file_name, created_at, created_by_name, notes").order("slot").order("created_at", { ascending: false }),
    db.from("rq_people").select("*").order("full_name"),
    db.from("rq_counterparties").select("*").order("name"),
    db.from("rq_documents").select("*").order("sent_on"),
    db.from("rq_changes").select("*").order("happened_on"),
    db.from("bank_lines").select("posted_on, description, amount, balance, status, match_piece, note, matched_at").gte("posted_on", from.slice(0, 10)).lt("posted_on", to.slice(0, 10)).order("posted_on").limit(50000),
  ]);
  const people = (p.data ?? []) as Row[];
  const cps: Row[] = ((c.data ?? []) as Row[]).map((r) => ({ ...r, docs: ((r.documents ?? []) as { name: string }[]).map((x) => x.name).join(", ") }));
  const docs = (d.data ?? []) as Row[];
  const docTitle = new Map(docs.map((x) => [x.id, x.title]));
  const changes: Row[] = ((ch.data ?? []) as Row[]).map((r) => ({ ...r, doc: r.document_id ? docTitle.get(r.document_id) ?? "" : "" }));
  const bank = (bl.data ?? []) as Row[];
  const ROLE: Record<string, string> = { dirigeant: "Dirigeant", administrateur: "Administrateur", associe: "Associé", actionnaire: "Actionnaire", employe: "Employé", repondant: "Répondant", autre: "Autre" };
  const CAT: Record<string, string> = { fournisseur_liquidites: "Fournisseur de liquidités", banque: "Institution financière", preteur: "Prêteur", mandataire: "Mandataire", prestataire: "Prestataire", partenaire: "Partenaire", autre: "Autre" };
  const ST: Record<string, string> = { a_declarer: "À déclarer", declaree: "Déclarée", sans_objet: "Sans objet" };
  const pf = (cp.data ?? {}) as Row;
  const PF: [string, string][] = [
    ["legal_name", "Dénomination sociale"], ["trade_name", "Nom commercial"], ["neq", "NEQ"], ["legal_form", "Forme juridique"], ["incorporation_law", "Loi constitutive"],
    ["incorporated_on", "Constituée le"], ["head_office", "Siège social"], ["phone", "Téléphone"], ["email", "Courriel"], ["fiscal_year_end", "Fin d'exercice"],
    ["directors_count", "Administrateurs"], ["share_capital", "Capital-actions"], ["subsidiaries", "Filiales"], ["parent_company", "Société mère"], ["employees", "Employés"],
    ["msb_categories", "Catégorie de services monétaires"], ["rq_file_number", "Dossier Revenu Québec"], ["rq_application_date", "Demande de permis déposée le"],
    ["rq_permit_number", "Permis ESM"], ["rq_permit_issued_on", "Permis délivré le"], ["fintrac_number", "Inscription CANAFE"], ["fintrac_registered_on", "Inscrite le"],
    ["respondent_name", "Répondant"], ["compliance_officer", "Agent de conformité"], ["liquidity_provider", "Fournisseur de liquidité"],
  ];
  const companySheet = sheet("L'entreprise", [{ key: "k", header: "Rubrique", width: 32 }, { key: "v", header: "Valeur", width: 80 }],
    PF.map(([key, label]) => ({ k: label, v: pf[key] ?? "" })));
  const piecesSheet = sheet("Pièces de l'entreprise", [
    { key: "slot", header: "Type", width: 22 }, { key: "title", header: "Document", width: 40 }, { key: "doc_date", header: "Date du document", width: 14 },
    { key: "file_name", header: "Fichier", width: 34 }, { key: "created_at", header: "Déposé le", fmt: "date", width: 17 }, { key: "created_by_name", header: "Par", width: 12 }, { key: "notes", header: "Notes", width: 30 },
  ], (cd.data ?? []) as Row[]);
  return {
    counts: { pieces: ((cd.data ?? []) as Row[]).length, personnel: people.length, cocontractants: cps.length, documents: docs.length, modifications: changes.length, banque: bank.length },
    sheets: [
      companySheet,
      piecesSheet,
      sheet("Personnel et dirigeants", [
        { key: "full_name", header: "Nom", width: 26 }, { key: "role_l", header: "Rôle", width: 16 }, { key: "functions", header: "Fonctions", width: 26 },
        { key: "address", header: "Adresse du domicile", width: 36 }, { key: "phone", header: "Téléphone", width: 16 }, { key: "birth_date", header: "Date de naissance", width: 13 },
        { key: "ownership_pct", header: "Part (%)", fmt: "rate" }, { key: "started_on", header: "Depuis le", width: 12 }, { key: "ended_on", header: "Parti le", width: 12 }, { key: "notes", header: "Notes", width: 30 },
      ], people.map((r) => ({ ...r, role_l: ROLE[String(r.role)] ?? r.role }))),
      sheet("Cocontractants", [
        { key: "name", header: "Nom", width: 26 }, { key: "cat_l", header: "Catégorie", width: 22 }, { key: "liquidity_source", header: "Source de liquidités", width: 10 },
        { key: "operating_account", header: "Compte d'opération", width: 10 }, { key: "registration_number", header: "Immatriculation", width: 16 }, { key: "address", header: "Adresse", width: 32 },
        { key: "country", header: "Pays", width: 10 }, { key: "phone", header: "Téléphone", width: 14 }, { key: "email", header: "Courriel", width: 24 }, { key: "contact_name", header: "Personne-ressource", width: 20 },
        { key: "identity_verified_on", header: "Identité vérifiée le", width: 13 }, { key: "identity_method", header: "Méthode", width: 30 }, { key: "identity_details", header: "Détails", width: 30 },
        { key: "docs", header: "Documents", width: 30 }, { key: "relation_started_on", header: "Début", width: 12 }, { key: "relation_ended_on", header: "Fin", width: 12 }, { key: "notes", header: "Notes", width: 30 },
      ], cps.map((r) => ({ ...r, cat_l: CAT[String(r.category)] ?? r.category }))),
      sheet("Documents transmis", [
        { key: "sent_on", header: "Envoyé le", width: 12 }, { key: "authority_l", header: "Organisme", width: 14 }, { key: "kind", header: "Type", width: 20 },
        { key: "title", header: "Titre", width: 36 }, { key: "reference", header: "Référence", width: 16 }, { key: "has_file", header: "Fichier au dossier", width: 10 }, { key: "notes", header: "Notes", width: 30 },
      ], docs.map((r) => ({ ...r, authority_l: r.authority === "revenu_quebec" ? "Revenu Québec" : r.authority === "canafe" ? "CANAFE" : "Autre", has_file: !!r.file_path }))),
      sheet("Modifications à déclarer", [
        { key: "happened_on", header: "Survenue le", width: 12 }, { key: "subject", header: "Modification", width: 40 }, { key: "detail", header: "Détails", width: 36 },
        { key: "due_on", header: "Échéance", width: 12 }, { key: "affects_validity", header: "Touche le permis", width: 10 }, { key: "st", header: "Statut", width: 12 },
        { key: "doc", header: "Document", width: 30 }, { key: "status_note", header: "Motif", width: 30 },
      ], changes.map((r) => ({ ...r, st: ST[String(r.status)] ?? r.status }))),
      sheet("Conciliation bancaire", [
        { key: "posted_on", header: "Date", width: 12 }, { key: "description", header: "Libellé du relevé", width: 40 }, { key: "amount", header: "Montant CAD", fmt: "money" },
        { key: "balance", header: "Solde", fmt: "money" }, { key: "status", header: "Rapprochement", width: 14 }, { key: "match_piece", header: "Pièce", width: 16 },
        { key: "matched_at", header: "Rapprochée le", fmt: "date", width: 17 }, { key: "note", header: "Note", width: 30 },
      ], bank),
    ],
  };
}

/** Le guide en tête du classeur. */
function readme(periodLabel: string, counts: Record<string, number>): Sheet {
  const now = new Date().toLocaleString("fr-CA", { timeZone: TZ, dateStyle: "long", timeStyle: "short" });
  const line = (a: string, b = "", c = ""): Cell[] => [a, b, c];
  return {
    name: "Lisez-moi",
    columns: [{ header: "Onglet", width: 34 }, { header: "Ce qu'il contient", width: 80 }, { header: "Pourquoi on le garde", width: 46 }],
    rows: [
      line("Ooble · dossier de contrôle", `Période : ${periodLabel}`, `Produit le ${now}`),
      line("Ooble est inscrite auprès du CANAFE.", `Conservation : ${RECORD_RETENTION_YEARS} ans au minimum, rien ne s'efface (Revenu Québec : 6 ans ; CANAFE : 5 ans).`, "Renseignements personnels : à remettre par un canal sûr."),
      line(""),
      line("Opérations", `Chaque achat et vente payé : client, montants en dollars et en crypto, taux, réseau, portefeuilles, compte Interac, transaction sur la blockchain. (${counts.operations ?? 0})`, "Registre des opérations (CANAFE, Revenu Québec)"),
      line("Clients", `Chaque vérification d'identité : nom, date de naissance, adresse, profession, pièce (type, numéro, émetteur, expiration), méthode, décision. (${counts.identites ?? 0})`, "Dossier d'identification des clients"),
      line("Entreprises", `Chaque dossier d'entreprise : immatriculation, administrateurs et propriétaires de 25 % et plus, utilisation prévue, tiers. (${counts.entreprises ?? 0})`, "Identification des entités et bénéficiaires effectifs"),
      line("Interac reçus", `Chaque avis de virement Interac reçu et à quelle commande il a été rattaché. (${counts.interac ?? 0})`, "Preuve des paiements reçus"),
      line("Envois USDC", `Chaque envoi de crypto au client : portefeuilles, montant, transaction. (${counts.envois ?? 0})`, "Preuve des envois"),
      line("Opérations 10 000 $ et +", `Les opérations de 10 000 $ ou plus prises une à une. Les cumuls sur 24 heures sont dans Alertes. (${counts.grosses ?? 0})`, "Déclarations des opérations importantes (CANAFE)"),
      line("Alertes", `Ce que la surveillance a signalé et la décision prise, avec son motif. (${counts.alertes ?? 0})`, "Surveillance continue"),
      line("Déclarations", `Les déclarations faites au CANAFE et leur numéro. (${counts.declarations ?? 0})`, "Copie des déclarations"),
      line("Journal de l'équipe", `Ce qui a été fait dans le back-office (profil Équipe Ooble, avec l'accès utilisé), et ce que la plateforme a fait seule. (${counts.journal ?? 0})`, "Piste d'audit"),
      line("L'entreprise", "La fiche d'Ooble Technologies inc. : NEQ, forme juridique, siège, structure, permis ESM, inscription CANAFE, répondant.", "Renseignements du permis (Revenu Québec)"),
      line("Pièces de l'entreprise", `Les documents officiels déposés (statuts, résolutions, plan d'affaires, organigramme, états financiers…) ; les fichiers sont dans le back-office. (${counts.pieces ?? 0})`, "Dossier de l'entreprise (Revenu Québec)"),
      line("Personnel et dirigeants", `Nom, adresse, téléphone et fonctions des dirigeants, administrateurs, associés, actionnaires et employés. (${counts.personnel ?? 0})`, "Dossier du personnel (Revenu Québec)"),
      line("Cocontractants", `Sources de liquidités, institutions financières, prêteurs, prestataires : identité vérifiée et documents. (${counts.cocontractants ?? 0})`, "Dossier des cocontractants (Revenu Québec)"),
      line("Documents transmis", `Chaque document envoyé à Revenu Québec ou au CANAFE ; le fichier est dans le back-office. (${counts.documents ?? 0})`, "Dossier des documents transmis (Revenu Québec)"),
      line("Modifications à déclarer", `Les changements à déclarer à Revenu Québec, leur échéance et leur suivi. (${counts.modifications ?? 0})`, "Avis de modification (Revenu Québec)"),
      line("Conciliation bancaire", `Les lignes du relevé du compte d'opération et leur rapprochement. (${counts.banque ?? 0})`, "Registre de comptes et conciliation (Revenu Québec)"),
      line("Compta · …", "Résumé, commandes, recharges, dépenses, mois, journal comptable, balance, résultats et bilan de la période.", "Livres comptables (Revenu Québec)"),
      line(""),
      line("Comment lire", "Montants en dollars canadiens ; les montants crypto ont 6 décimales. Dates à l'heure de Montréal.", ""),
      line("Pièces justificatives", "Les photos des pièces d'identité et les documents des entreprises restent dans la plateforme (fiche du client) ; ils se téléchargent depuis le back-office.", ""),
    ],
  };
}

/** Construit et télécharge le dossier de contrôle de la période [from, to[ (dates ISO). */
export async function downloadControlFile(from: string, to: string, periodLabel: string, fileTag: string): Promise<number> {
  const [ops, ids, interac, envois, alertes, decl, biz, journal, acct, rq] = await Promise.all([
    register("operations", from, to), register("identites", from, to), register("interac", from, to), register("envois", from, to),
    register("alertes", from, to), register("declarations", from, to), businesses(from, to), teamJournal(from, to), accountingSheets(from, to, periodLabel), rqSheets(from, to),
  ]);
  const big = ops.filter((o) => Number(o.montant_cad) >= 10_000);
  const counts = {
    operations: ops.length, identites: ids.length, entreprises: biz.rows.length, interac: interac.length, envois: envois.length,
    grosses: big.length, alertes: alertes.length, declarations: decl.length, journal: journal.rows.length, ...rq.counts,
  };
  const sheets: Sheet[] = [
    readme(periodLabel, counts),
    sheet("Opérations", OPERATIONS, ops),
    sheet("Clients", IDENTITIES, ids.map((r) => ({ ...r, conserver_jusqu_au: keepUntil(r.date) }))),
    biz,
    sheet("Interac reçus", INTERAC, interac),
    sheet("Envois USDC", PAYOUTS, envois),
    sheet("Opérations 10 000 $ et +", OPERATIONS, big),
    sheet("Alertes", ALERTS, alertes),
    sheet("Déclarations", DECLARATIONS, decl),
    journal,
    ...rq.sheets,
    ...acct.sheets.map((s) => ({ ...s, name: `Compta · ${s.name}`.slice(0, 31) })),
  ];
  downloadXlsx(`ooble-dossier-de-controle-${fileTag}`, sheets);
  return ops.length;
}
