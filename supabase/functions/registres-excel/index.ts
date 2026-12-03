// Branchement Excel : les registres d'Ooble en lecture seule, pour un classeur qui s'actualise.
//
// GET /functions/v1/registres-excel?cle=oob_…&registre=operations[&du=AAAA-MM-JJ&au=AAAA-MM-JJ]
//   → le registre en CSV (UTF-8, en-têtes en français, dates à l'heure de Montréal).
// GET /functions/v1/registres-excel?cle=oob_…
//   → la liste des registres disponibles, avec le lien de chacun.
//
// La clé est créée dans le back-office (Conformité › Registre › Branchement Excel) ; seule son empreinte
// SHA-256 est gardée. Un accès révoqué ne lit plus rien. Rien ne peut être modifié par ce chemin.
// Chaque séance de lecture est inscrite au journal de l'équipe. Les données sont des renseignements
// personnels : le classeur se garde sur un poste protégé.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const URL_ = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const TZ = "America/Toronto";

type Row = Record<string, unknown>;
interface Col { key: string; header: string; kind?: "date" | "day" | "num" }

const text = (body: string, status = 200, type = "text/plain; charset=utf-8") =>
  new Response(body, { status, headers: { "Content-Type": type, "Cache-Control": "no-store", "Access-Control-Allow-Origin": "*" } });

async function sha256(s: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

const fmtDate = new Intl.DateTimeFormat("sv-SE", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
const WORDS: Record<string, string> = {
  payment_received: "Paiement reçu", settling: "En règlement", completed: "Terminée", refunded: "Remboursée",
  approved: "Approuvée", pending: "En vérification", rejected: "Refusée", not_started: "Non commencée",
  individual: "Particulier", business: "Entreprise", matched: "Rapproché", mismatch: "À vérifier", duplicate: "Doublon", unmatched: "Non rapproché",
  broadcast: "Envoyé", confirmed: "Confirmé", failed: "Échec",
  bsc: "BNB Chain", polygon: "Polygon", solana: "Solana", avalanche: "Avalanche", tron: "Tron", ethereum: "Ethereum",
  nouveau: "Nouvelle", en_cours: "En cours", declare: "Déclarée", classe: "Classée",
  passport: "Passeport", drivers_license: "Permis de conduire", id_card: "Carte d'identité", pr_card: "Carte de résident permanent",
  corporation: "Société par actions", partnership: "Société de personnes", sole: "Entreprise individuelle", nonprofit: "OBNL",
  lt10k: "Moins de 10 000 $", "10to50k": "10 000 à 50 000 $", "50to250k": "50 000 à 250 000 $", gt250k: "Plus de 250 000 $",
  operations: "Revenus de l'entreprise", investment: "Capital ou investissement", loan: "Prêt ou financement",
  internal: "Équipe Ooble", sumsub: "Fournisseur externe",
  dirigeant: "Dirigeant", administrateur: "Administrateur", associe: "Associé", actionnaire: "Actionnaire", employe: "Employé", repondant: "Répondant",
  fournisseur_liquidites: "Fournisseur de liquidités", banque: "Institution financière", preteur: "Prêteur", mandataire: "Mandataire",
  prestataire: "Prestataire", partenaire: "Partenaire", revenu_quebec: "Revenu Québec", canafe: "CANAFE",
  a_declarer: "À déclarer", declaree: "Déclarée", sans_objet: "Sans objet", autre: "Autre",
};

// Excel en français (Québec) : décimales avec une virgule, colonnes séparées par un point-virgule.
// « &nombres=point » donne le format anglais (point décimal, virgule entre les colonnes).
let FR = true;

function cell(v: unknown, kind?: Col["kind"]): string {
  if (v === null || v === undefined || v === "") return "";
  if (kind === "date" && typeof v === "string") { const d = new Date(v); return Number.isNaN(d.getTime()) ? v : fmtDate.format(d); }
  if (kind === "day" && typeof v === "string") return v.slice(0, 10);
  if (kind === "num") return FR ? String(v).replace(".", ",") : String(v);
  if (typeof v === "boolean") return v ? "Oui" : "Non";
  if (typeof v === "object") return JSON.stringify(v);
  return WORDS[String(v)] ?? String(v);
}
const esc = (s: string) => (/[",;\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
const csv = (cols: Col[], rows: Row[]) => {
  const sep = FR ? ";" : ",";
  return "\ufeff" + [cols.map((c) => esc(c.header)).join(sep), ...rows.map((r) => cols.map((c) => esc(cell(r[c.key], c.kind))).join(sep))].join("\r\n");
};

const OPERATIONS: Col[] = [
  { key: "date", header: "Date", kind: "date" }, { key: "reference", header: "Référence" }, { key: "type", header: "Opération" }, { key: "statut", header: "Statut" },
  { key: "client", header: "Client" }, { key: "courriel", header: "Courriel" }, { key: "type_compte", header: "Type de compte" }, { key: "identite", header: "Identité" },
  { key: "montant_cad", header: "Montant CAD", kind: "num" }, { key: "montant_usdt", header: "Montant crypto", kind: "num" }, { key: "actif", header: "Actif" },
  { key: "taux", header: "Taux appliqué", kind: "num" }, { key: "frais_cad", header: "Frais CAD", kind: "num" }, { key: "reseau", header: "Réseau" },
  { key: "adresse_portefeuille", header: "Portefeuille du client" }, { key: "adresse_ooble", header: "Portefeuille Ooble" }, { key: "courriel_interac", header: "Courriel Interac" },
  { key: "expediteur_interac", header: "Titulaire du compte Interac" }, { key: "reference_interac", header: "Référence Interac" }, { key: "hash_transaction", header: "Transaction (blockchain)" },
  { key: "paiement_recu_le", header: "Paiement reçu le", kind: "date" }, { key: "termine_le", header: "Terminée le", kind: "date" },
];

interface Reg { label: string; text: string; load: (db: ReturnType<typeof createClient>, from: string, to: string) => Promise<{ cols: Col[]; rows: Row[] }> }

const fromRegister = (kind: string, cols: Col[], filter?: (r: Row) => boolean): Reg["load"] => async (db, from, to) => {
  const { data, error } = await db.rpc("compliance_register", { _kind: kind, _from: from, _to: to });
  if (error) throw new Error(error.message);
  const rows = ((data ?? []) as Row[]);
  return { cols, rows: filter ? rows.filter(filter) : rows };
};

const REGISTERS: Record<string, Reg> = {
  operations: { label: "Opérations", text: "Chaque achat et vente payé", load: fromRegister("operations", OPERATIONS) },
  grosses: { label: "Opérations de 10 000 $ et plus", text: "Les opérations de 10 000 $ ou plus prises une à une", load: fromRegister("operations", OPERATIONS, (r) => Number(r.montant_cad) >= 10000) },
  clients: { label: "Clients", text: "Chaque vérification d'identité", load: async (db, from, to) => {
    const r = await fromRegister("identites", [
      { key: "date", header: "Demande le", kind: "date" }, { key: "verifie_le", header: "Vérifiée le", kind: "date" }, { key: "client", header: "Nom" },
      { key: "courriel", header: "Courriel" }, { key: "type_compte", header: "Type de compte" }, { key: "date_naissance", header: "Date de naissance", kind: "day" },
      { key: "adresse", header: "Adresse" }, { key: "profession", header: "Profession" }, { key: "type_document", header: "Pièce" },
      { key: "numero_document", header: "Numéro de la pièce" }, { key: "emetteur_document", header: "Émetteur" }, { key: "expiration_document", header: "Expiration", kind: "day" },
      { key: "methode", header: "Méthode de vérification" }, { key: "statut", header: "Décision" }, { key: "decide_par", header: "Décidée par" }, { key: "note", header: "Note" },
      { key: "conserver", header: "À conserver jusqu'au", kind: "day" },
    ])(db, from, to);
    for (const x of r.rows) { const d = new Date(String(x.date)); if (!Number.isNaN(d.getTime())) { d.setFullYear(d.getFullYear() + 6); x.conserver = d.toISOString(); } }
    return r;
  } },
  entreprises: { label: "Entreprises", text: "Chaque dossier d'entreprise et ses propriétaires", load: async (db, from, to) => {
    const { data } = await db.from("business_verifications").select("*").gte("created_at", from).lt("created_at", to).order("created_at");
    const rows = ((data ?? []) as Row[]).map((r) => {
      const d = (r.details ?? {}) as Row;
      return {
        ...r, ...d,
        proprietaires: ((r.owners ?? []) as Row[]).map((o) => [o.name, o.role === "director" ? "administrateur" : `${o.ownership ?? 0} %`, o.birthDate ? `né(e) le ${o.birthDate}` : null, o.address, o.country, o.pep === "yes" ? "PPE ou proche" : null].filter(Boolean).join(", ")).join(" | "),
        tiers: d.thirdParty === "yes" ? `Oui : ${d.thirdPartyName ?? ""} (${d.thirdPartyRelation ?? ""})` : d.thirdParty === "no" ? "Non" : "",
        fonds: d.funds ? `${WORDS[String(d.funds)] ?? d.funds}${d.fundsDetail ? ` : ${d.fundsDetail}` : ""}` : "",
      };
    });
    return { rows, cols: [
      { key: "created_at", header: "Dossier reçu le", kind: "date" }, { key: "legal_name", header: "Raison sociale" }, { key: "entityType", header: "Type" },
      { key: "jurisdiction", header: "Lieu d'immatriculation" }, { key: "business_number", header: "Numéro d'immatriculation" }, { key: "bn", header: "NE de l'ARC" },
      { key: "address", header: "Siège" }, { key: "activity", header: "Activité" }, { key: "proprietaires", header: "Administrateurs et propriétaires" },
      { key: "noMajorOwner", header: "Aucun propriétaire à 25 %" }, { key: "volume", header: "Volume mensuel prévu" }, { key: "fonds", header: "Provenance des fonds" },
      { key: "tiers", header: "Pour un tiers" }, { key: "status", header: "Décision" }, { key: "reviewed_at", header: "Décidée le", kind: "date" }, { key: "review_note", header: "Note" },
    ] };
  } },
  interac: { label: "Interac reçus", text: "Chaque avis de virement Interac reçu", load: fromRegister("interac", [
    { key: "recu_le", header: "Reçu le", kind: "date" }, { key: "reference_interac", header: "Référence Interac" }, { key: "expediteur", header: "Expéditeur" },
    { key: "courriel_expediteur", header: "Courriel de l'avis" }, { key: "montant_cad", header: "Montant CAD", kind: "num" }, { key: "commande", header: "Commande" },
    { key: "authentifie", header: "Avis authentique" }, { key: "statut", header: "Statut" }, { key: "motif", header: "Motif" },
  ]) },
  envois: { label: "Envois de crypto", text: "Chaque envoi au client", load: fromRegister("envois", [
    { key: "date", header: "Date", kind: "date" }, { key: "commande", header: "Commande" }, { key: "reseau", header: "Réseau" },
    { key: "adresse_emettrice", header: "Portefeuille Ooble" }, { key: "adresse_beneficiaire", header: "Portefeuille du client" }, { key: "montant_usdt", header: "Montant crypto", kind: "num" },
    { key: "statut", header: "Statut" }, { key: "hash_transaction", header: "Transaction (blockchain)" },
  ]) },
  alertes: { label: "Alertes", text: "Ce que la surveillance a signalé et la décision prise", load: fromRegister("alertes", [
    { key: "creee_le", header: "Créée le", kind: "date" }, { key: "reference", header: "Référence" }, { key: "type", header: "Type" }, { key: "client", header: "Client" },
    { key: "montant_cad", header: "Montant CAD", kind: "num" }, { key: "motif", header: "Motif" }, { key: "statut", header: "Statut" }, { key: "classement", header: "Décision" },
    { key: "notes", header: "Notes" }, { key: "cloturee_le", header: "Close le", kind: "date" },
  ]) },
  declarations: { label: "Déclarations au CANAFE", text: "Les déclarations faites et leur numéro", load: fromRegister("declarations", [
    { key: "creee_le", header: "Créée le", kind: "date" }, { key: "reference", header: "Référence" }, { key: "type", header: "Type" }, { key: "client", header: "Client" },
    { key: "montant_cad", header: "Montant CAD", kind: "num" }, { key: "statut", header: "Statut" }, { key: "echeance", header: "Échéance", kind: "day" },
    { key: "soumise_le", header: "Soumise le", kind: "date" }, { key: "reference_canafe", header: "Numéro CANAFE" },
  ]) },
  personnel: { label: "Personnel et dirigeants", text: "Dossier du personnel (Revenu Québec)", load: async (db) => {
    const { data } = await db.from("rq_people").select("*").order("full_name");
    return { rows: (data ?? []) as Row[], cols: [
      { key: "full_name", header: "Nom" }, { key: "role", header: "Rôle" }, { key: "functions", header: "Fonctions" }, { key: "address", header: "Adresse du domicile" },
      { key: "phone", header: "Téléphone" }, { key: "birth_date", header: "Date de naissance", kind: "day" }, { key: "ownership_pct", header: "Part (%)", kind: "num" },
      { key: "started_on", header: "Depuis le", kind: "day" }, { key: "ended_on", header: "Parti le", kind: "day" },
    ] };
  } },
  cocontractants: { label: "Cocontractants et sources de liquidités", text: "Fournisseurs, banque, prêteurs (Revenu Québec)", load: async (db) => {
    const { data } = await db.from("rq_counterparties").select("*").order("name");
    return { rows: ((data ?? []) as Row[]).map((r) => ({ ...r, docs: ((r.documents ?? []) as { name: string }[]).map((x) => x.name).join(", ") })), cols: [
      { key: "name", header: "Nom" }, { key: "category", header: "Catégorie" }, { key: "liquidity_source", header: "Source de liquidités" }, { key: "operating_account", header: "Compte d'opération" },
      { key: "registration_number", header: "Immatriculation" }, { key: "address", header: "Adresse" }, { key: "country", header: "Pays" }, { key: "phone", header: "Téléphone" },
      { key: "identity_verified_on", header: "Identité vérifiée le", kind: "day" }, { key: "identity_method", header: "Méthode" }, { key: "docs", header: "Documents" },
      { key: "relation_started_on", header: "Début", kind: "day" }, { key: "relation_ended_on", header: "Fin", kind: "day" },
    ] };
  } },
  documents: { label: "Documents transmis", text: "Ce qui a été envoyé à Revenu Québec et au CANAFE", load: async (db) => {
    const { data } = await db.from("rq_documents").select("*").order("sent_on");
    return { rows: ((data ?? []) as Row[]).map((r) => ({ ...r, fichier: !!r.file_path })), cols: [
      { key: "sent_on", header: "Envoyé le", kind: "day" }, { key: "authority", header: "Organisme" }, { key: "kind", header: "Type" }, { key: "title", header: "Titre" },
      { key: "reference", header: "Référence" }, { key: "fichier", header: "Fichier au dossier" },
    ] };
  } },
  modifications: { label: "Modifications à déclarer", text: "Les changements à déclarer à Revenu Québec et leur suivi", load: async (db) => {
    const { data } = await db.from("rq_changes").select("*").order("happened_on");
    return { rows: (data ?? []) as Row[], cols: [
      { key: "happened_on", header: "Survenue le", kind: "day" }, { key: "subject", header: "Modification" }, { key: "detail", header: "Détails" },
      { key: "due_on", header: "Échéance", kind: "day" }, { key: "affects_validity", header: "Touche le permis" }, { key: "status", header: "Statut" }, { key: "status_note", header: "Motif" },
    ] };
  } },
  banque: { label: "Conciliation bancaire", text: "Le relevé du compte d'opération et son rapprochement", load: async (db, from, to) => {
    const { data } = await db.from("bank_lines").select("posted_on, description, amount, balance, status, match_piece, matched_at, note")
      .gte("posted_on", from.slice(0, 10)).lt("posted_on", to.slice(0, 10)).order("posted_on").limit(50000);
    return { rows: (data ?? []) as Row[], cols: [
      { key: "posted_on", header: "Date", kind: "day" }, { key: "description", header: "Libellé du relevé" }, { key: "amount", header: "Montant CAD", kind: "num" },
      { key: "balance", header: "Solde", kind: "num" }, { key: "status", header: "Rapprochement" }, { key: "match_piece", header: "Pièce" }, { key: "matched_at", header: "Rapprochée le", kind: "date" }, { key: "note", header: "Note" },
    ] };
  } },
  journal: { label: "Journal de l'équipe", text: "Qui a fait quoi dans le back-office", load: async (db, from, to) => {
    const { data } = await db.from("admin_audit_log").select("created_at, actor_user_id, action, entity_kind, entity_id")
      .gte("created_at", from).lt("created_at", to).order("created_at").limit(50000);
    const rows = (data ?? []) as Row[];
    const ids = [...new Set(rows.map((r) => r.actor_user_id).filter(Boolean))] as string[];
    const names = new Map<string, string>();
    if (ids.length) {
      const { data: ps } = await db.from("profiles").select("id, full_name").in("id", ids);
      for (const p of (ps ?? []) as { id: string; full_name: string | null }[]) names.set(p.id, (p.full_name ?? "").trim().split(/\s+/)[0] || "Équipe");
    }
    return { rows: rows.map((r) => ({ ...r, membre: r.actor_user_id ? names.get(String(r.actor_user_id)) ?? "Équipe" : "Plateforme (automatique)" })), cols: [
      { key: "created_at", header: "Date", kind: "date" }, { key: "membre", header: "Membre" }, { key: "action", header: "Action" }, { key: "entity_kind", header: "Sur" }, { key: "entity_id", header: "Identifiant" },
    ] };
  } },
};

const isDay = (s: string | null) => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return text("ok");
  if (req.method !== "GET") return text("Lecture seulement.", 405);
  if (!URL_ || !SERVICE) return text("Configuration serveur incomplète.", 500);

  const u = new URL(req.url);
  const key = (u.searchParams.get("cle") ?? "").trim();
  if (!/^oob_[0-9a-f]{48}$/.test(key)) return text("Clé d'accès manquante ou invalide. Créez un accès dans le back-office : Conformité › Registre › Branchement Excel.", 401);

  const db = createClient(URL_, SERVICE);
  const { data: feed } = await db.from("register_feeds").select("id, label, revoked_at, last_used_at, uses").eq("token_hash", await sha256(key)).maybeSingle();
  const f = feed as { id: string; label: string; revoked_at: string | null; last_used_at: string | null; uses: number } | null;
  if (!f || f.revoked_at) return text("Cet accès n'existe pas ou a été révoqué.", 403);

  FR = u.searchParams.get("nombres") !== "point";
  const reg = u.searchParams.get("registre");
  const du = u.searchParams.get("du"), au = u.searchParams.get("au");
  const from = isDay(du) ? new Date(`${du}T00:00:00-05:00`).toISOString() : "2020-01-01T00:00:00Z";
  const to = isDay(au) ? new Date(new Date(`${au}T00:00:00-05:00`).getTime() + 86400000).toISOString() : new Date(Date.now() + 86400000).toISOString();

  // Une ligne au journal par séance de lecture (pas à chaque registre d'une même actualisation).
  const quiet = f.last_used_at && Date.now() - new Date(f.last_used_at).getTime() < 10 * 60 * 1000;
  await db.from("register_feeds").update({ last_used_at: new Date().toISOString(), uses: (f.uses ?? 0) + 1 }).eq("id", f.id);
  if (!quiet) {
    await db.from("admin_audit_log").insert({ action: "registres.excel_read", entity_kind: "register", entity_id: f.id, metadata: { acces: f.label, registre: reg ?? "liste" } });
  }

  if (!reg) {
    const base = `${URL_}/functions/v1/registres-excel?cle=${key}`;
    const rows = Object.entries(REGISTERS).map(([id, r]) => ({ registre: r.label, contenu: r.text, lien: `${base}&registre=${id}` }));
    return text(csv([{ key: "registre", header: "Registre" }, { key: "contenu", header: "Contenu" }, { key: "lien", header: "Lien à coller dans Excel" }], rows), 200, "text/csv; charset=utf-8");
  }
  const r = REGISTERS[reg];
  if (!r) return text(`Registre inconnu : ${reg}. Registres : ${Object.keys(REGISTERS).join(", ")}.`, 404);
  try {
    const { cols, rows } = await r.load(db, from, to);
    return text(csv(cols, rows), 200, "text/csv; charset=utf-8");
  } catch (e) {
    console.error("registres-excel", reg, e);
    return text("Lecture impossible pour le moment. Réessayez dans quelques minutes.", 500);
  }
});
