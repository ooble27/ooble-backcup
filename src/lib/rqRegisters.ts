/**
 * Registres exigés par Revenu Québec (entreprise de services monétaires) : personnel et dirigeants,
 * cocontractants et sources de liquidités, documents transmis, modifications à déclarer.
 * Tables rq_* (voir supabase/migrations/20261202120000_rq_registers.sql). Rien ne s'efface : un départ
 * ou une fin de relation se marque par une date. Les fichiers vont dans l'espace privé « registres ».
 */
import { supabase } from "@/integrations/supabase/client";

// Tables récentes : types générés pas encore à jour.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any;

export type PersonRole = "dirigeant" | "administrateur" | "associe" | "actionnaire" | "employe" | "repondant" | "autre";
export const PERSON_ROLES: { v: PersonRole; label: string }[] = [
  { v: "dirigeant", label: "Dirigeant" }, { v: "administrateur", label: "Administrateur" }, { v: "associe", label: "Associé" },
  { v: "actionnaire", label: "Actionnaire (propriété ou contrôle)" }, { v: "employe", label: "Employé" }, { v: "repondant", label: "Répondant de l'ESM" }, { v: "autre", label: "Autre" },
];
export const roleLabel = (r: string) => PERSON_ROLES.find((x) => x.v === r)?.label ?? r;

export interface RqPerson {
  id: string; full_name: string; role: PersonRole; functions: string | null; address: string | null; phone: string | null;
  birth_date: string | null; ownership_pct: number | null; started_on: string | null; ended_on: string | null; notes: string | null;
  created_at: string; updated_at: string;
}

export type CpCategory = "fournisseur_liquidites" | "banque" | "preteur" | "mandataire" | "prestataire" | "partenaire" | "autre";
export const CP_CATEGORIES: { v: CpCategory; label: string }[] = [
  { v: "fournisseur_liquidites", label: "Fournisseur de liquidités (crypto)" }, { v: "banque", label: "Institution financière" },
  { v: "preteur", label: "Prêteur" }, { v: "mandataire", label: "Mandataire" }, { v: "prestataire", label: "Prestataire de services" },
  { v: "partenaire", label: "Partenaire" }, { v: "autre", label: "Autre" },
];
export const cpLabel = (c: string) => CP_CATEGORIES.find((x) => x.v === c)?.label ?? c;

export interface RqDocRef { path: string; name: string; at: string }
export interface RqCounterparty {
  id: string; name: string; kind: "personne" | "entreprise"; category: CpCategory; liquidity_source: boolean; operating_account: boolean;
  address: string | null; phone: string | null; email: string | null; country: string | null; registration_number: string | null;
  contact_name: string | null; identity_verified_on: string | null; identity_method: string | null; identity_details: string | null;
  documents: RqDocRef[]; relation_started_on: string | null; relation_ended_on: string | null; notes: string | null;
  created_at: string; updated_at: string;
}

export type DocKind = "demande_permis" | "avis_modification" | "avis_changement" | "signalement_art31" | "reponse_demande" | "rapport" | "paiement_droits" | "autre";
export const DOC_KINDS: { v: DocKind; label: string }[] = [
  { v: "demande_permis", label: "Demande de permis" }, { v: "avis_modification", label: "Avis de modification (15 du mois suivant)" },
  { v: "avis_changement", label: "Avis de changement touchant le permis (sans délai)" }, { v: "signalement_art31", label: "Signalement d'opération (LESM art. 31)" },
  { v: "reponse_demande", label: "Réponse à une demande" }, { v: "rapport", label: "Rapport ou déclaration" },
  { v: "paiement_droits", label: "Paiement des droits annuels" }, { v: "autre", label: "Autre" },
];
export const docKindLabel = (k: string) => DOC_KINDS.find((x) => x.v === k)?.label ?? k;
export type Authority = "revenu_quebec" | "canafe" | "autre";
export const AUTHORITIES: { v: Authority; label: string }[] = [{ v: "revenu_quebec", label: "Revenu Québec" }, { v: "canafe", label: "CANAFE" }, { v: "autre", label: "Autre" }];
export const authorityLabel = (a: string) => AUTHORITIES.find((x) => x.v === a)?.label ?? a;

export interface RqDocument {
  id: string; sent_on: string; authority: Authority; kind: DocKind; title: string; reference: string | null; file_path: string | null; notes: string | null; created_at: string;
}

export interface RqChange {
  id: string; happened_on: string; subject: string; detail: string | null; source_table: string | null; due_on: string; affects_validity: boolean;
  status: "a_declarer" | "declaree" | "sans_objet"; document_id: string | null; status_note: string | null; created_at: string;
}

const must = <T,>(r: { data: T | null; error: { message: string } | null }): T => {
  if (r.error) throw new Error(r.error.message);
  return r.data as T;
};

export async function loadRq(): Promise<{ people: RqPerson[]; cps: RqCounterparty[]; docs: RqDocument[]; changes: RqChange[] }> {
  const [p, c, d, ch] = await Promise.all([
    db.from("rq_people").select("*").order("ended_on", { ascending: true, nullsFirst: true }).order("full_name"),
    db.from("rq_counterparties").select("*").order("relation_ended_on", { ascending: true, nullsFirst: true }).order("name"),
    db.from("rq_documents").select("*").order("sent_on", { ascending: false }),
    db.from("rq_changes").select("*").order("due_on", { ascending: true }),
  ]);
  return { people: must(p) ?? [], cps: must(c) ?? [], docs: must(d) ?? [], changes: must(ch) ?? [] };
}

/** Les horodatages sont tenus par la base. */
const omitStamps = (o: object): Record<string, unknown> =>
  Object.fromEntries(Object.entries(o).filter(([k]) => k !== "created_at" && k !== "updated_at"));

const clean = <T extends Record<string, unknown>>(o: T): T =>
  Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === "string" ? (v.trim() || null) : v])) as T;

export async function savePerson(p: Partial<RqPerson> & { full_name: string; role: PersonRole }): Promise<void> {
  const { id, ...rest } = p;
  const row = clean(omitStamps(rest));
  if (id) must(await db.from("rq_people").update(row).eq("id", id));
  else must(await db.from("rq_people").insert(row));
}

export async function saveCounterparty(c: Partial<RqCounterparty> & { name: string; category: CpCategory }): Promise<string> {
  const { id, ...rest } = c;
  const row = clean(omitStamps(rest));
  if (id) { must(await db.from("rq_counterparties").update(row).eq("id", id)); return id; }
  const r = must<{ id: string }>(await db.from("rq_counterparties").insert(row).select("id").single());
  return r.id;
}

export async function saveDocument(d: Omit<RqDocument, "id" | "created_at">): Promise<string> {
  const r = must<{ id: string }>(await db.from("rq_documents").insert(clean(d as unknown as Record<string, unknown>)).select("id").single());
  return r.id;
}

export async function setChangeStatus(id: string, status: RqChange["status"], documentId: string | null, note: string | null): Promise<void> {
  must(await db.from("rq_changes").update({ status, document_id: documentId, status_note: note?.trim() || null }).eq("id", id));
}

export async function addChange(subject: string, detail: string | null, happenedOn: string, affectsValidity: boolean): Promise<void> {
  const { data: due } = await db.rpc("rq_due_date", { _d: happenedOn });
  must(await db.from("rq_changes").insert({
    subject: subject.trim(), detail: detail?.trim() || null, happened_on: happenedOn, affects_validity: affectsValidity,
    due_on: affectsValidity ? happenedOn : (due ?? happenedOn),
  }));
}

/** Dépose un fichier dans l'espace privé des registres et renvoie son chemin. */
export async function uploadRqFile(folder: string, file: File): Promise<string> {
  const safe = file.name.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zA-Z0-9._-]+/g, "_").slice(-80);
  const path = `${folder}/${Date.now()}_${safe}`;
  const { error } = await supabase.storage.from("registres").upload(path, file, { upsert: false });
  if (error) throw new Error(error.message);
  return path;
}

export async function openRqFile(path: string): Promise<void> {
  const { data, error } = await supabase.storage.from("registres").createSignedUrl(path, 300);
  if (error || !data?.signedUrl) throw new Error(error?.message ?? "Fichier introuvable.");
  window.open(data.signedUrl, "_blank", "noopener");
}

/* ─── Dossier de l'entreprise : fiche et pièces ─── */

export interface CompanyProfile {
  legal_name: string | null; trade_name: string | null; neq: string | null; legal_form: string | null; incorporation_law: string | null;
  incorporated_on: string | null; head_office: string | null; phone: string | null; email: string | null; fiscal_year_end: string | null;
  directors_count: number | null; share_capital: string | null; subsidiaries: string | null; parent_company: string | null; employees: string | null;
  msb_categories: string | null; rq_file_number: string | null; rq_application_date: string | null; rq_permit_number: string | null;
  rq_permit_issued_on: string | null; fintrac_number: string | null; fintrac_registered_on: string | null; respondent_name: string | null;
  compliance_officer: string | null; liquidity_provider: string | null; notes: string | null; updated_at: string;
}

export interface CompanyDocument { id: string; slot: string; title: string; doc_date: string | null; file_path: string; file_name: string | null; notes: string | null; created_at: string; created_by_name: string | null }

/** Les pièces attendues au dossier de l'entreprise, dans l'ordre où un inspecteur les demande. */
export const COMPANY_SLOTS: { key: string; title: string; why: string }[] = [
  { key: "constitution", title: "Certificat et statuts de constitution", why: "Structure juridique (demandée avec le permis). Registraire des entreprises." },
  { key: "req", title: "Déclarations au Registraire des entreprises", why: "Déclaration initiale, puis mise à jour annuelle et changements (30 jours)." },
  { key: "resolution_repondant", title: "Résolution de nomination du répondant", why: "Document officiel exigé avec la demande de permis." },
  { key: "plan_affaires", title: "Plan d'affaires", why: "Exigé avec la demande de permis ; à garder à jour." },
  { key: "organigramme", title: "Organigramme", why: "Structure de l'entreprise, filiales et société mère." },
  { key: "etats_financiers", title: "États financiers", why: "Ceux du dernier exercice, puis chaque année." },
  { key: "canafe", title: "Inscription au CANAFE", why: "Confirmation d'inscription N300001729 et renouvellements (tous les 2 ans)." },
  { key: "permis_esm", title: "Permis ESM de Revenu Québec", why: "Dès sa délivrance ; à afficher sur le site et l'application." },
  { key: "pieces_identite", title: "Pièces d'identité des personnes liées", why: "Copie de la pièce avec photo de chaque personne liée (SM-3.A)." },
  { key: "politiques", title: "Politiques et procédures de conformité", why: "Programme de conformité écrit (CANAFE et LESM)." },
  { key: "risques", title: "Évaluation des risques", why: "Évaluation initiale, puis mise à jour chaque année." },
  { key: "formation", title: "Formation et examen indépendant", why: "Registre de formation ; examen indépendant tous les 2 ans." },
  { key: "contrats", title: "Contrats avec les cocontractants", why: "Fournisseur de liquidité, banque, prestataires." },
  { key: "autre", title: "Autres documents", why: "Tout autre document utile au dossier." },
];

export async function loadCompany(): Promise<{ profile: CompanyProfile | null; docs: CompanyDocument[] }> {
  const [p, d] = await Promise.all([
    db.from("company_profile").select("*").eq("id", 1).maybeSingle(),
    db.from("company_documents").select("id, slot, title, doc_date, file_path, file_name, notes, created_at, created_by_name").order("created_at", { ascending: false }),
  ]);
  return { profile: must(p) ?? null, docs: must(d) ?? [] };
}

export async function saveCompanyProfile(p: Partial<CompanyProfile>): Promise<void> {
  const row = clean(omitStamps(p));
  const { data: u } = await supabase.auth.getUser();
  must(await db.from("company_profile").upsert({ id: 1, ...row, updated_by: u.user?.id ?? null }));
}

/** Ajoute une pièce (nouvelle version si le type en a déjà une : l'ancienne reste au dossier). */
export async function addCompanyDocument(slot: string, title: string, docDate: string | null, file: File, notes: string | null): Promise<void> {
  const path = await uploadRqFile(`entreprise/${slot}`, file);
  const { data: u } = await supabase.auth.getUser();
  let name: string | null = null;
  if (u.user) {
    const { data: p } = await db.from("profiles").select("full_name").eq("id", u.user.id).maybeSingle();
    name = ((p?.full_name as string | undefined) ?? "").trim().split(/\s+/)[0] || null;
  }
  must(await db.from("company_documents").insert({
    slot, title: title.trim(), doc_date: docDate || null, file_path: path, file_name: file.name, notes: notes?.trim() || null,
    created_by: u.user?.id ?? null, created_by_name: name,
  }));
}

/** Joint le fichier à un document transmis déjà inscrit (sans fichier). */
export async function attachDocumentFile(id: string, file: File, sentOn: string): Promise<void> {
  const path = await uploadRqFile(`documents/${sentOn}`, file);
  must(await db.from("rq_documents").update({ file_path: path }).eq("id", id));
}
