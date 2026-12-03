/**
 * Conformité › Revenu Québec : les registres propres à l'entreprise de services monétaires (LESM).
 *
 *   À déclarer      les modifications à transmettre (15 du mois suivant ; sans délai si le permis est touché)
 *   Personnel       dirigeants, administrateurs, associés, actionnaires, employés, répondant
 *   Cocontractants  sources de liquidités, institutions financières, prêteurs, prestataires (identité vérifiée)
 *   Documents       tout ce qui a été transmis à Revenu Québec (et au CANAFE), avec le fichier
 *
 * Rien ne s'efface : un départ ou une fin de relation se marque par une date. Style plat du back-office.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { FileText, Plus, Upload } from "lucide-react";
import { logAdminAction } from "@/lib/audit";
import {
  AUTHORITIES, CP_CATEGORIES, DOC_KINDS, PERSON_ROLES, addChange, authorityLabel, cpLabel, docKindLabel, loadRq, openRqFile, roleLabel,
  saveCounterparty, saveDocument, savePerson, setChangeStatus, uploadRqFile,
  type Authority, type CpCategory, type DocKind, type PersonRole, type RqChange, type RqCounterparty, type RqDocument, type RqPerson,
} from "@/lib/rqRegisters";
import { C, FONT } from "./adminTheme";
import { Button, Field, SidePanel, TextArea, TextInput, fieldInput } from "./ui";

const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Toronto" });
const dayFr = (d: string | null) => (d ? new Date(`${d.slice(0, 10)}T12:00:00`).toLocaleDateString("fr-CA", { day: "numeric", month: "long", year: "numeric" }) : "—");
const daysTo = (d: string) => Math.round((new Date(`${d}T12:00:00`).getTime() - new Date(`${today()}T12:00:00`).getTime()) / 86400000);

type Panel =
  | { kind: "person"; row: Partial<RqPerson> }
  | { kind: "cp"; row: Partial<RqCounterparty> }
  | { kind: "doc"; changeId?: string }
  | { kind: "change" }
  | { kind: "close"; change: RqChange };

const sel: React.CSSProperties = { ...fieldInput, appearance: "auto" };
const h2: React.CSSProperties = { margin: 0, fontSize: 15, fontWeight: 600, color: C.t1 };
const sub: React.CSSProperties = { margin: "3px 0 0", fontSize: 12.5, lineHeight: 1.55, color: C.t3, maxWidth: 760 };
const row: React.CSSProperties = { display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", padding: "12px 4px", borderBottom: `1px solid ${C.bds}` };
const link: React.CSSProperties = { all: "unset", cursor: "pointer", fontSize: 13, color: C.t1, textDecoration: "underline", textUnderlineOffset: 4 };

function Section({ title, text, action, children }: { title: string; text: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section style={{ marginTop: 34 }}>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 14, flexWrap: "wrap", paddingBottom: 12, borderBottom: `1px solid ${C.bds}` }}>
        <div style={{ flex: "1 1 320px", minWidth: 0 }}><h2 style={h2}>{title}</h2><p style={sub}>{text}</p></div>
        {action}
      </div>
      {children}
    </section>
  );
}

const Empty = ({ text }: { text: string }) => <p style={{ margin: 0, padding: "14px 4px", fontSize: 13, color: C.t3 }}>{text}</p>;

export default function RevenuQuebecView() {
  const [data, setData] = useState<{ people: RqPerson[]; cps: RqCounterparty[]; docs: RqDocument[]; changes: RqChange[] } | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [showEnded, setShowEnded] = useState(false);

  const reload = useCallback(async () => {
    try { setData(await loadRq()); setErr(null); } catch (e) { setErr(e instanceof Error ? e.message : "Lecture impossible."); }
  }, []);
  useEffect(() => { void reload(); }, [reload]);

  const open = useMemo(() => (data?.changes ?? []).filter((c) => c.status === "a_declarer"), [data]);
  const closed = useMemo(() => (data?.changes ?? []).filter((c) => c.status !== "a_declarer").slice(-8).reverse(), [data]);
  const people = (data?.people ?? []).filter((p) => showEnded || !p.ended_on);
  const cps = (data?.cps ?? []).filter((c) => showEnded || !c.relation_ended_on);
  const next = open[0];
  const docName = (id: string | null) => data?.docs.find((d) => d.id === id)?.title ?? null;

  return (
    <div style={{ fontFamily: FONT }}>
      <p style={{ margin: "22px 0 0", fontSize: "clamp(18px, 1.8vw, 22px)", lineHeight: 1.4, letterSpacing: "-0.02em", color: C.t2, maxWidth: 880 }}>
        {data === null ? "…" : open.length === 0
          ? <>Aucune modification à déclarer à Revenu Québec.</>
          : <><b style={{ color: C.coral, fontWeight: 600 }}>{open.length}</b> modification{open.length > 1 ? "s" : ""} à déclarer, la prochaine avant le <b style={{ color: C.t1, fontWeight: 600 }}>{dayFr(next.due_on)}</b>.</>}
        {" "}<span style={{ color: C.t3 }}>Ces registres sont tenus à jour en continu et inclus dans le dossier de contrôle.</span>
      </p>
      {err && <p style={{ margin: "10px 0 0", fontSize: 13, color: C.t2 }}>{err}</p>}

      {/* À déclarer */}
      <Section title="Modifications à déclarer" text="Chaque arrivée, départ ou changement au personnel et aux dirigeants, et chaque nouvelle institution financière, prêteur ou mandataire. Avis écrit au plus tard le 15 du mois suivant ; sans délai si le changement touche la validité du permis (accusation, faillite, révocation par un autre organisme)."
        action={<Button size="sm" onClick={() => setPanel({ kind: "change" })} icon={<Plus style={{ width: 14, height: 14 }} />}>Ajouter un changement</Button>}>
        {open.length === 0 ? <Empty text="Rien à déclarer." /> : open.map((c) => {
          const left = daysTo(c.due_on);
          return (
            <div key={c.id} style={row}>
              <div style={{ flex: "1 1 320px", minWidth: 0 }}>
                <p style={{ margin: 0, fontSize: 13.5, color: C.t1 }}>{c.subject}</p>
                <p style={{ margin: "2px 0 0", fontSize: 12.5, color: C.t3 }}>
                  {c.detail ? `${c.detail} · ` : ""}le {dayFr(c.happened_on)} · {c.affects_validity ? "à déclarer sans délai" : `avant le ${dayFr(c.due_on)}`}
                  {left < 0 ? ` · en retard de ${-left} jour${-left > 1 ? "s" : ""}` : left <= 5 ? ` · dans ${left} jour${left > 1 ? "s" : ""}` : ""}
                </p>
              </div>
              <span style={{ display: "flex", gap: 14 }}>
                <button type="button" style={link} onClick={() => setPanel({ kind: "doc", changeId: c.id })}>Marquer déclarée</button>
                <button type="button" style={{ ...link, color: C.t3 }} onClick={() => setPanel({ kind: "close", change: c })}>Sans objet</button>
              </span>
            </div>
          );
        })}
        {closed.length > 0 && (
          <p style={{ margin: "10px 0 0", fontSize: 12.5, color: C.t3, lineHeight: 1.7 }}>
            Récemment : {closed.map((c) => `${c.subject} (${c.status === "declaree" ? `déclarée${docName(c.document_id) ? ` : ${docName(c.document_id)}` : ""}` : "sans objet"})`).join(" · ")}
          </p>
        )}
      </Section>

      <div style={{ marginTop: 18 }}>
        <label style={{ display: "inline-flex", gap: 8, alignItems: "center", fontSize: 12.5, color: C.t3, cursor: "pointer" }}>
          <input type="checkbox" checked={showEnded} onChange={(e) => setShowEnded(e.target.checked)} /> Afficher aussi les personnes parties et les relations terminées
        </label>
      </div>

      {/* Personnel et dirigeants */}
      <Section title="Personnel et dirigeants" text="Nom, adresse du domicile, téléphone et fonctions de chaque dirigeant, administrateur, associé, actionnaire (propriété ou contrôle) et employé. Un départ se marque par une date : rien ne s'efface."
        action={<Button size="sm" onClick={() => setPanel({ kind: "person", row: { role: "employe", started_on: today() } })} icon={<Plus style={{ width: 14, height: 14 }} />}>Ajouter une personne</Button>}>
        {people.length === 0 ? <Empty text="Aucune personne au dossier. Ajoutez au moins le répondant, les dirigeants et les administrateurs." /> : people.map((p) => (
          <div key={p.id} style={{ ...row, opacity: p.ended_on ? 0.55 : 1 }}>
            <div style={{ flex: "1 1 320px", minWidth: 0 }}>
              <p style={{ margin: 0, fontSize: 13.5, color: C.t1 }}>{p.full_name} <span style={{ color: C.t3 }}>· {roleLabel(p.role)}{p.ownership_pct != null ? ` · ${p.ownership_pct} %` : ""}</span></p>
              <p style={{ margin: "2px 0 0", fontSize: 12.5, color: C.t3 }}>
                {[p.functions, p.phone, p.address].filter(Boolean).join(" · ") || "Coordonnées à compléter"} · {p.ended_on ? `parti le ${dayFr(p.ended_on)}` : `depuis le ${dayFr(p.started_on)}`}
              </p>
            </div>
            <button type="button" style={link} onClick={() => setPanel({ kind: "person", row: p })}>Modifier</button>
          </div>
        ))}
      </Section>

      {/* Cocontractants */}
      <Section title="Cocontractants et sources de liquidités" text="Toute personne ou entreprise avec qui Ooble fait affaire, sans égard au montant : fournisseurs de crypto, institutions financières (dont le compte d'opération au nom d'Ooble), prêteurs, prestataires. Identité vérifiée comme pour un client et conservée 6 ans."
        action={<Button size="sm" onClick={() => setPanel({ kind: "cp", row: { category: "fournisseur_liquidites", kind: "entreprise", liquidity_source: true, relation_started_on: today() } })} icon={<Plus style={{ width: 14, height: 14 }} />}>Ajouter un cocontractant</Button>}>
        {cps.length === 0 ? <Empty text="Aucun cocontractant. Ajoutez au moins la banque du compte d'opération et chaque fournisseur de liquidités." /> : cps.map((c) => (
          <div key={c.id} style={{ ...row, opacity: c.relation_ended_on ? 0.55 : 1 }}>
            <div style={{ flex: "1 1 320px", minWidth: 0 }}>
              <p style={{ margin: 0, fontSize: 13.5, color: C.t1 }}>
                {c.name} <span style={{ color: C.t3 }}>· {cpLabel(c.category)}{c.liquidity_source ? " · source de liquidités" : ""}{c.operating_account ? " · compte d'opération" : ""}</span>
              </p>
              <p style={{ margin: "2px 0 0", fontSize: 12.5, color: C.t3 }}>
                {c.identity_verified_on ? `Identité vérifiée le ${dayFr(c.identity_verified_on)}${c.identity_method ? ` (${c.identity_method})` : ""}` : "Identité à vérifier"}
                {c.documents.length ? ` · ${c.documents.length} document${c.documents.length > 1 ? "s" : ""}` : ""}
                {c.relation_ended_on ? ` · relation terminée le ${dayFr(c.relation_ended_on)}` : ""}
              </p>
            </div>
            <button type="button" style={link} onClick={() => setPanel({ kind: "cp", row: c })}>Ouvrir</button>
          </div>
        ))}
      </Section>

      {/* Documents transmis */}
      <Section title="Documents transmis" text="L'original de chaque document envoyé à Revenu Québec (et au CANAFE) : demande de permis, avis de modification, réponses aux demandes, paiement des droits annuels (avant le 31 mars)."
        action={<Button size="sm" onClick={() => setPanel({ kind: "doc" })} icon={<Upload style={{ width: 14, height: 14 }} />}>Ajouter un document</Button>}>
        {(data?.docs ?? []).length === 0 ? <Empty text="Aucun document. Commencez par la demande de permis déposée." /> : data!.docs.map((d) => (
          <div key={d.id} style={row}>
            <FileText style={{ width: 16, height: 16, color: C.t3, flex: "none" }} />
            <div style={{ flex: "1 1 300px", minWidth: 0 }}>
              <p style={{ margin: 0, fontSize: 13.5, color: C.t1 }}>{d.title}</p>
              <p style={{ margin: "2px 0 0", fontSize: 12.5, color: C.t3 }}>{dayFr(d.sent_on)} · {authorityLabel(d.authority)} · {docKindLabel(d.kind)}{d.reference ? ` · réf. ${d.reference}` : ""}</p>
            </div>
            {d.file_path && <button type="button" style={link} onClick={() => void openRqFile(d.file_path!).catch((e) => setErr(e.message))}>Voir le fichier</button>}
          </div>
        ))}
      </Section>

      {panel?.kind === "person" && <PersonPanel row={panel.row} onClose={() => setPanel(null)} onSaved={() => { setPanel(null); void reload(); }} />}
      {panel?.kind === "cp" && <CounterpartyPanel row={panel.row} onClose={() => setPanel(null)} onSaved={() => { setPanel(null); void reload(); }} />}
      {panel?.kind === "doc" && <DocumentPanel changeId={panel.changeId} onClose={() => setPanel(null)} onSaved={() => { setPanel(null); void reload(); }} />}
      {panel?.kind === "change" && <ChangePanel onClose={() => setPanel(null)} onSaved={() => { setPanel(null); void reload(); }} />}
      {panel?.kind === "close" && <ClosePanel change={panel.change} onClose={() => setPanel(null)} onSaved={() => { setPanel(null); void reload(); }} />}
    </div>
  );
}

/* ─── Panneaux ─── */

function useSave(onSaved: () => void) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const run = async (fn: () => Promise<void>) => {
    setBusy(true); setMsg(null);
    try { await fn(); onSaved(); } catch (e) { setMsg(e instanceof Error ? e.message : "Enregistrement impossible."); } finally { setBusy(false); }
  };
  return { busy, msg, run, setMsg };
}

const Grid = ({ children }: { children: React.ReactNode }) => <div style={{ display: "grid", gap: 14 }}>{children}</div>;
const Msg = ({ msg }: { msg: string | null }) => (msg ? <p role="alert" style={{ margin: 0, fontSize: 13, color: C.t1 }}>{msg}</p> : null);

function PersonPanel({ row, onClose, onSaved }: { row: Partial<RqPerson>; onClose: () => void; onSaved: () => void }) {
  const [p, setP] = useState<Partial<RqPerson>>(row);
  const { busy, msg, run, setMsg } = useSave(onSaved);
  const set = (k: keyof RqPerson) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setP((x) => ({ ...x, [k]: e.target.value }));
  const save = () => {
    if (!p.full_name?.trim()) { setMsg("Indiquez le nom complet."); return; }
    if (!p.address?.trim() || !p.phone?.trim()) { setMsg("L'adresse du domicile et le téléphone sont exigés par Revenu Québec."); return; }
    void run(async () => {
      await savePerson({ ...p, full_name: p.full_name!, role: (p.role ?? "employe") as PersonRole, ownership_pct: p.ownership_pct === null || (p.ownership_pct as unknown) === "" ? null : Number(p.ownership_pct) });
      void logAdminAction({ action: row.id ? "rq.person_update" : "rq.person_add", entityKind: "rq_people", entityId: row.id ?? null, metadata: { role: p.role } });
    });
  };
  return (
    <SidePanel title={row.id ? row.full_name : "Ajouter une personne"} subtitle="Dossier du personnel et des dirigeants" onClose={onClose}
      footer={<div style={{ display: "flex", gap: 10 }}><Button variant="primary" disabled={busy} onClick={save}>{busy ? "…" : "Enregistrer"}</Button><Button variant="ghost" onClick={onClose}>Annuler</Button></div>}>
      <Grid>
        <Field label="Nom complet"><TextInput value={p.full_name ?? ""} onChange={set("full_name")} /></Field>
        <Field label="Rôle"><select style={sel} value={p.role ?? "employe"} onChange={set("role")}>{PERSON_ROLES.map((r) => <option key={r.v} value={r.v}>{r.label}</option>)}</select></Field>
        <Field label="Fonctions" hint="Ex. président, responsable de la conformité, opérateur."><TextInput value={p.functions ?? ""} onChange={set("functions")} /></Field>
        <Field label="Adresse du domicile"><TextInput value={p.address ?? ""} onChange={set("address")} /></Field>
        <Field label="Téléphone"><TextInput type="tel" value={p.phone ?? ""} onChange={set("phone")} /></Field>
        <Field label="Date de naissance"><TextInput type="date" value={p.birth_date ?? ""} onChange={set("birth_date")} /></Field>
        {(p.role === "actionnaire" || p.role === "associe") && (
          <Field label="Part détenue (%)"><TextInput type="number" min={0} max={100} step="0.01" value={p.ownership_pct ?? ""} onChange={set("ownership_pct")} /></Field>
        )}
        <Field label="Depuis le"><TextInput type="date" value={p.started_on ?? ""} onChange={set("started_on")} /></Field>
        {row.id && <Field label="Parti le" hint="Remplir seulement au départ : la personne reste au dossier."><TextInput type="date" value={p.ended_on ?? ""} onChange={set("ended_on")} /></Field>}
        <Field label="Notes"><TextArea rows={3} value={p.notes ?? ""} onChange={set("notes")} /></Field>
        <p style={{ margin: 0, fontSize: 12.5, color: C.t3, lineHeight: 1.55 }}>Un ajout, une modification ou un départ crée automatiquement une modification à déclarer à Revenu Québec.</p>
        <Msg msg={msg} />
      </Grid>
    </SidePanel>
  );
}

function CounterpartyPanel({ row, onClose, onSaved }: { row: Partial<RqCounterparty>; onClose: () => void; onSaved: () => void }) {
  const [c, setC] = useState<Partial<RqCounterparty>>(row);
  const [files, setFiles] = useState<File[]>([]);
  const { busy, msg, run, setMsg } = useSave(onSaved);
  const set = (k: keyof RqCounterparty) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setC((x) => ({ ...x, [k]: e.target.value }));
  const flag = (k: "liquidity_source" | "operating_account") => (e: React.ChangeEvent<HTMLInputElement>) => setC((x) => ({ ...x, [k]: e.target.checked }));
  const save = () => {
    if (!c.name?.trim()) { setMsg("Indiquez le nom."); return; }
    void run(async () => {
      const id = await saveCounterparty({ ...c, name: c.name!, category: (c.category ?? "autre") as CpCategory, documents: c.documents ?? [] });
      if (files.length) {
        const added = [];
        for (const f of files) added.push({ path: await uploadRqFile(`cocontractants/${id}`, f), name: f.name, at: new Date().toISOString() });
        await saveCounterparty({ id, name: c.name!, category: (c.category ?? "autre") as CpCategory, documents: [...(c.documents ?? []), ...added] });
      }
      void logAdminAction({ action: row.id ? "rq.counterparty_update" : "rq.counterparty_add", entityKind: "rq_counterparties", entityId: id, metadata: { category: c.category } });
    });
  };
  return (
    <SidePanel title={row.id ? row.name : "Ajouter un cocontractant"} subtitle="Cocontractants et sources de liquidités" onClose={onClose} width={520}
      footer={<div style={{ display: "flex", gap: 10 }}><Button variant="primary" disabled={busy} onClick={save}>{busy ? "…" : "Enregistrer"}</Button><Button variant="ghost" onClick={onClose}>Annuler</Button></div>}>
      <Grid>
        <Field label="Nom (ou raison sociale)"><TextInput value={c.name ?? ""} onChange={set("name")} /></Field>
        <Field label="Catégorie"><select style={sel} value={c.category ?? "autre"} onChange={set("category")}>{CP_CATEGORIES.map((x) => <option key={x.v} value={x.v}>{x.label}</option>)}</select></Field>
        <Field label="Personne ou entreprise"><select style={sel} value={c.kind ?? "entreprise"} onChange={set("kind")}><option value="entreprise">Entreprise</option><option value="personne">Personne</option></select></Field>
        <label style={{ display: "flex", gap: 8, fontSize: 13, color: C.t2 }}><input type="checkbox" checked={!!c.liquidity_source} onChange={flag("liquidity_source")} /> Source de liquidités d'Ooble</label>
        {c.category === "banque" && <label style={{ display: "flex", gap: 8, fontSize: 13, color: C.t2 }}><input type="checkbox" checked={!!c.operating_account} onChange={flag("operating_account")} /> Compte d'opération au nom d'Ooble (LESM art. 28.1)</label>}
        <Field label="Numéro d'immatriculation (NEQ ou autre)"><TextInput value={c.registration_number ?? ""} onChange={set("registration_number")} /></Field>
        <Field label="Adresse"><TextInput value={c.address ?? ""} onChange={set("address")} /></Field>
        <Field label="Pays"><TextInput value={c.country ?? ""} onChange={set("country")} /></Field>
        <Field label="Téléphone"><TextInput type="tel" value={c.phone ?? ""} onChange={set("phone")} /></Field>
        <Field label="Courriel"><TextInput type="email" value={c.email ?? ""} onChange={set("email")} /></Field>
        <Field label="Personne-ressource"><TextInput value={c.contact_name ?? ""} onChange={set("contact_name")} /></Field>
        <Field label="Identité vérifiée le"><TextInput type="date" value={c.identity_verified_on ?? ""} onChange={set("identity_verified_on")} /></Field>
        <Field label="Méthode de vérification" hint="Ex. registre des entreprises du Québec consulté, pièce d'identité du représentant."><TextInput value={c.identity_method ?? ""} onChange={set("identity_method")} /></Field>
        <Field label="Détails de la vérification"><TextArea rows={2} value={c.identity_details ?? ""} onChange={set("identity_details")} /></Field>
        <Field label="Début de la relation"><TextInput type="date" value={c.relation_started_on ?? ""} onChange={set("relation_started_on")} /></Field>
        {row.id && <Field label="Fin de la relation" hint="Le dossier reste conservé."><TextInput type="date" value={c.relation_ended_on ?? ""} onChange={set("relation_ended_on")} /></Field>}
        <Field label="Documents" hint="Certificat d'immatriculation, contrat, pièce du représentant…">
          <input type="file" multiple onChange={(e) => setFiles([...(e.target.files ?? [])])} style={{ fontSize: 13 }} />
        </Field>
        {(c.documents ?? []).length > 0 && (
          <div style={{ display: "grid", gap: 6 }}>
            {(c.documents ?? []).map((d) => <button key={d.path} type="button" style={link} onClick={() => void openRqFile(d.path).catch((e) => setMsg(e.message))}>{d.name}</button>)}
          </div>
        )}
        <Field label="Notes"><TextArea rows={2} value={c.notes ?? ""} onChange={set("notes")} /></Field>
        <Msg msg={msg} />
      </Grid>
    </SidePanel>
  );
}

function DocumentPanel({ changeId, onClose, onSaved }: { changeId?: string; onClose: () => void; onSaved: () => void }) {
  const [d, setD] = useState({ sent_on: today(), authority: "revenu_quebec" as Authority, kind: (changeId ? "avis_modification" : "autre") as DocKind, title: changeId ? "Avis de modification" : "", reference: "", notes: "" });
  const [file, setFile] = useState<File | null>(null);
  const { busy, msg, run, setMsg } = useSave(onSaved);
  const set = (k: keyof typeof d) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setD((x) => ({ ...x, [k]: e.target.value }));
  const save = () => {
    if (!d.title.trim()) { setMsg("Donnez un titre au document."); return; }
    void run(async () => {
      const path = file ? await uploadRqFile(`documents/${d.sent_on}`, file) : null;
      const id = await saveDocument({ ...d, file_path: path, reference: d.reference || null, notes: d.notes || null });
      if (changeId) await setChangeStatus(changeId, "declaree", id, null);
      void logAdminAction({ action: "rq.document_add", entityKind: "rq_documents", entityId: id, metadata: { kind: d.kind, change: changeId ?? null } });
    });
  };
  return (
    <SidePanel title={changeId ? "Marquer la modification déclarée" : "Ajouter un document transmis"} subtitle="Documents transmis à Revenu Québec" onClose={onClose}
      footer={<div style={{ display: "flex", gap: 10 }}><Button variant="primary" disabled={busy} onClick={save}>{busy ? "…" : "Enregistrer"}</Button><Button variant="ghost" onClick={onClose}>Annuler</Button></div>}>
      <Grid>
        <Field label="Envoyé le"><TextInput type="date" value={d.sent_on} onChange={set("sent_on")} /></Field>
        <Field label="Organisme"><select style={sel} value={d.authority} onChange={set("authority")}>{AUTHORITIES.map((a) => <option key={a.v} value={a.v}>{a.label}</option>)}</select></Field>
        <Field label="Type"><select style={sel} value={d.kind} onChange={set("kind")}>{DOC_KINDS.map((k) => <option key={k.v} value={k.v}>{k.label}</option>)}</select></Field>
        <Field label="Titre"><TextInput value={d.title} onChange={set("title")} placeholder="Ex. Formulaire SM-3, demande de permis" /></Field>
        <Field label="Référence" hint="Numéro de dossier ou de confirmation (ex. EM0001)."><TextInput value={d.reference} onChange={set("reference")} /></Field>
        <Field label="Fichier (copie de ce qui a été envoyé)"><input type="file" onChange={(e) => setFile(e.target.files?.[0] ?? null)} style={{ fontSize: 13 }} /></Field>
        <Field label="Notes"><TextArea rows={3} value={d.notes} onChange={set("notes")} /></Field>
        <Msg msg={msg} />
      </Grid>
    </SidePanel>
  );
}

function ChangePanel({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [c, setC] = useState({ subject: "", detail: "", happened_on: today(), validity: false });
  const { busy, msg, run, setMsg } = useSave(onSaved);
  const save = () => {
    if (!c.subject.trim()) { setMsg("Décrivez le changement."); return; }
    void run(async () => {
      await addChange(c.subject, c.detail, c.happened_on, c.validity);
      void logAdminAction({ action: "rq.change_add", entityKind: "rq_changes", entityId: null, metadata: { validity: c.validity } });
    });
  };
  return (
    <SidePanel title="Ajouter un changement à déclarer" subtitle="Ex. nouvel établissement, plan d'affaires, institution financière, accusation d'un dirigeant" onClose={onClose}
      footer={<div style={{ display: "flex", gap: 10 }}><Button variant="primary" disabled={busy} onClick={save}>{busy ? "…" : "Enregistrer"}</Button><Button variant="ghost" onClick={onClose}>Annuler</Button></div>}>
      <Grid>
        <Field label="Changement"><TextInput value={c.subject} onChange={(e) => setC({ ...c, subject: e.target.value })} /></Field>
        <Field label="Détails"><TextArea rows={3} value={c.detail} onChange={(e) => setC({ ...c, detail: e.target.value })} /></Field>
        <Field label="Survenu le"><TextInput type="date" value={c.happened_on} onChange={(e) => setC({ ...c, happened_on: e.target.value })} /></Field>
        <label style={{ display: "flex", gap: 8, fontSize: 13, color: C.t2, lineHeight: 1.5 }}>
          <input type="checkbox" checked={c.validity} onChange={(e) => setC({ ...c, validity: e.target.checked })} />
          Ce changement peut toucher la validité du permis (accusation ou condamnation d'un dirigeant, faillite, révocation par un autre organisme) : à déclarer sans délai.
        </label>
        <Msg msg={msg} />
      </Grid>
    </SidePanel>
  );
}

function ClosePanel({ change, onClose, onSaved }: { change: RqChange; onClose: () => void; onSaved: () => void }) {
  const [note, setNote] = useState("");
  const { busy, msg, run, setMsg } = useSave(onSaved);
  const save = () => {
    if (note.trim().length < 5) { setMsg("Expliquez pourquoi ce changement n'a pas à être déclaré."); return; }
    void run(async () => {
      await setChangeStatus(change.id, "sans_objet", null, note);
      void logAdminAction({ action: "rq.change_not_applicable", entityKind: "rq_changes", entityId: change.id, metadata: { note } });
    });
  };
  return (
    <SidePanel title="Sans objet" subtitle={change.subject} onClose={onClose}
      footer={<div style={{ display: "flex", gap: 10 }}><Button variant="primary" disabled={busy} onClick={save}>{busy ? "…" : "Enregistrer"}</Button><Button variant="ghost" onClick={onClose}>Annuler</Button></div>}>
      <Grid>
        <Field label="Pourquoi il n'y a rien à déclarer" hint="Ce motif reste au dossier et sera lu lors d'une inspection."><TextArea rows={4} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
        <Msg msg={msg} />
      </Grid>
    </SidePanel>
  );
}
