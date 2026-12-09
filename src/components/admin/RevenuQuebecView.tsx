/**
 * Conformité › Revenu Québec : tout ce que l'entreprise de services monétaires doit tenir (LESM), rangé en
 * sections simples. Chaque section dit à quoi elle sert et ce qu'il faut faire.
 *
 *   Vue d'ensemble   où en est le permis, l'inscription CANAFE, les pièces, ce qui est à déclarer, les échéances
 *   L'entreprise     la fiche : identité, structure, autorisations, responsables
 *   Pièces           les documents de l'entreprise (statuts, résolutions, plan, organigramme…), par version
 *   Personnel        dirigeants, administrateurs, actionnaires, employés, répondant
 *   Cocontractants   sources de liquidités, institution financière, prêteurs, prestataires
 *   Documents        tout ce qui a été transmis à Revenu Québec et au CANAFE
 *   À déclarer       les modifications à transmettre (15 du mois suivant ; sans délai si le permis est touché)
 *
 * Rien ne s'efface : un départ, une fin de relation ou une nouvelle version se marquent par une date.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronRight, Plus, Upload } from "lucide-react";
import { logAdminAction } from "@/lib/audit";
import {
  AUTHORITIES, COMPANY_SLOTS, CP_CATEGORIES, DOC_KINDS, PERSON_ROLES, addChange, addCompanyDocument, attachDocumentFile, authorityLabel, cpLabel,
  docKindLabel, loadCompany, loadRq, openRqFile, roleLabel, saveCompanyProfile, saveCounterparty, saveDocument, savePerson, setChangeStatus, uploadRqFile,
  type Authority, type CompanyDocument, type CompanyProfile, type CpCategory, type DocKind, type PersonRole, type RqChange, type RqCounterparty,
  type RqDocument, type RqPerson,
} from "@/lib/rqRegisters";
import { C, FONT } from "./adminTheme";
import { Button, Field, SidePanel, TextArea, TextInput, fieldInput } from "./ui";
import { DataTable, type Column } from "./layout";

const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Toronto" });
const dayFr = (d: string | null) => (d ? new Date(`${d.slice(0, 10)}T12:00:00`).toLocaleDateString("fr-CA", { day: "numeric", month: "long", year: "numeric" }) : "—");
const daysTo = (d: string) => Math.round((new Date(`${d}T12:00:00`).getTime() - new Date(`${today()}T12:00:00`).getTime()) / 86400000);
const addYears = (d: string, n: number) => { const x = new Date(`${d}T12:00:00`); x.setFullYear(x.getFullYear() + n); return x.toISOString().slice(0, 10); };

type Panel =
  | { kind: "person"; row: Partial<RqPerson> }
  | { kind: "cp"; row: Partial<RqCounterparty> }
  | { kind: "doc"; changeId?: string }
  | { kind: "change" }
  | { kind: "close"; change: RqChange }
  | { kind: "profile" }
  | { kind: "piece"; slot: string };

type Sec = "apercu" | "entreprise" | "pieces" | "personnel" | "cocontractants" | "documents" | "declarer";

const sel: React.CSSProperties = { ...fieldInput, appearance: "auto" };
const link: React.CSSProperties = { all: "unset", cursor: "pointer", fontSize: 13, color: C.t1, textDecoration: "underline", textUnderlineOffset: 4 };
const quiet: React.CSSProperties = { ...link, color: C.t3 };
const k: React.CSSProperties = { fontSize: 12.5, color: C.t3 };
const v: React.CSSProperties = { fontSize: 14, color: C.t1, lineHeight: 1.5 };

/** En-tête d'une section : titre, à quoi elle sert, action principale. */
function Head({ title, text, action }: { title: string; text: string; action?: React.ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 16, flexWrap: "wrap", margin: "24px 0 14px" }}>
      <div style={{ flex: "1 1 360px", minWidth: 0 }}>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600, letterSpacing: "-0.02em", color: C.t1 }}>{title}</h2>
        <p style={{ margin: "6px 0 0", fontSize: 13.5, lineHeight: 1.6, color: C.t2, maxWidth: 820 }}>{text}</p>
      </div>
      {action}
    </div>
  );
}

/** Une ligne libellé / valeur (fiche de l'entreprise, vue d'ensemble). */
function Line({ label, children, onClick }: { label: string; children: React.ReactNode; onClick?: () => void }) {
  const inner = (
    <>
      <span style={{ ...k, flex: "0 0 220px", maxWidth: "40%" }}>{label}</span>
      <span style={{ ...v, flex: 1, minWidth: 0, overflowWrap: "anywhere" }}>{children}</span>
      {onClick && <ChevronRight style={{ width: 16, height: 16, color: C.t3, flex: "none" }} />}
    </>
  );
  const st: React.CSSProperties = { display: "flex", alignItems: "baseline", gap: 16, padding: "13px 0", width: "100%", boxSizing: "border-box" };
  return onClick
    ? <button type="button" className="rq-line" onClick={onClick} style={{ all: "unset", cursor: "pointer", ...st }}>{inner}</button>
    : <div className="rq-line" style={st}>{inner}</div>;
}

const Group = ({ title, children, style }: { title: string; children: React.ReactNode; style?: React.CSSProperties }) => (
  <section className="cc-card" style={style}>
    <span className="ch-k">{title}</span>
    <div style={{ marginTop: 6 }}>{children}</div>
  </section>
);

const Empty = ({ text }: { text: string }) => <p style={{ margin: 0, padding: "12px 0", fontSize: 13.5, color: C.t3 }}>{text}</p>;

const RQ_CSS = `
.rq-line + .rq-line { border-top: 1px solid ${C.bds} !important; }
.rq-line:focus-visible { outline: 2px solid ${C.accent}; outline-offset: 2px; border-radius: 8px; }
.rq-tile { border: none; text-align: left; font: inherit; box-sizing: border-box; cursor: pointer; display: flex; flex-direction: column; gap: 6px; min-height: 128px; font-family: ${FONT}; color: ${C.t1};
  transition: transform .3s cubic-bezier(.22,1,.36,1), box-shadow .3s; }
.rq-tile:hover { transform: translateY(-3px); box-shadow: ${C.shadowHeavy}; }
.rq-tile:focus-visible { outline: 2px solid ${C.accent}; outline-offset: 3px; }
.dark .rq-hot { box-shadow: inset 0 0 0 1.5px color-mix(in srgb, ${C.coral} 45%, transparent); }
.rq-meter { height: 6px; border-radius: 99px; background: ${C.l3}; overflow: hidden; margin-top: auto; }
.rq-meter i { display: block; height: 100%; border-radius: 99px; background: ${C.sage}; }
.cc-card .cc-tag { white-space: nowrap; flex-shrink: 0; }
.rq-table > * { margin-top: 0 !important; border-top: none !important; }
@media (prefers-reduced-motion: reduce) { .rq-tile { transition: none; } }
`;

function RqSeg({ value, onChange, options }: { value: Sec; onChange: (v: Sec) => void; options: { id: Sec; label: string; count?: number; alert?: boolean }[] }) {
  return (
    <div className="cc-seg" role="group" aria-label="Sections Revenu Québec">
      {options.map((o) => (
        <button key={o.id} type="button" aria-pressed={value === o.id} onClick={() => onChange(o.id)}>
          {o.label}
          {o.count ? <span style={{ marginLeft: 6, fontVariantNumeric: "tabular-nums", ...(o.alert ? { color: C.coral, fontWeight: 600 } : { opacity: 0.55 }) }}>{o.count}</span> : null}
        </button>
      ))}
    </div>
  );
}

/** Tuile de la vue d'ensemble : un chiffre, une phrase, mène à la section. */
function Tile({ k: label, big, note, onClick, hot, meter }: { k: string; big: React.ReactNode; note: React.ReactNode; onClick: () => void; hot?: boolean; meter?: number }) {
  return (
    <button type="button" className={`cc-card rq-tile${hot ? " rq-hot" : ""}`} onClick={onClick}>
      <span className="ch-k">{label}</span>
      <span className="ch-big" style={{ fontSize: 28 }}>{big}</span>
      <span style={{ fontSize: 13, color: C.t2, lineHeight: 1.5 }}>{note}</span>
      {meter != null && <span className="rq-meter"><i style={{ width: `${Math.round(Math.max(0, Math.min(1, meter)) * 100)}%` }} /></span>}
    </button>
  );
}

export default function RevenuQuebecView() {
  const [data, setData] = useState<{ people: RqPerson[]; cps: RqCounterparty[]; docs: RqDocument[]; changes: RqChange[] } | null>(null);
  const [company, setCompany] = useState<{ profile: CompanyProfile | null; docs: CompanyDocument[] } | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [sec, setSec] = useState<Sec>("apercu");
  const [showEnded, setShowEnded] = useState(false);

  const reload = useCallback(async () => {
    try {
      const [r, c] = await Promise.all([loadRq(), loadCompany()]);
      setData(r); setCompany(c); setErr(null);
    } catch (e) { setErr(e instanceof Error ? e.message : "Lecture impossible."); }
  }, []);
  useEffect(() => { void reload(); }, [reload]);
  const saved = () => { setPanel(null); void reload(); };

  const open = useMemo(() => (data?.changes ?? []).filter((c) => c.status === "a_declarer"), [data]);
  const history = useMemo(() => (data?.changes ?? []).filter((c) => c.status !== "a_declarer").reverse(), [data]);
  const people = (data?.people ?? []).filter((p) => showEnded || !p.ended_on);
  const cps = (data?.cps ?? []).filter((c) => showEnded || !c.relation_ended_on);
  const toVerify = (data?.cps ?? []).filter((c) => !c.relation_ended_on && !c.identity_verified_on).length;
  const latest = useMemo(() => {
    const m = new Map<string, CompanyDocument[]>();
    for (const d of company?.docs ?? []) m.set(d.slot, [...(m.get(d.slot) ?? []), d]);
    return m;
  }, [company]);
  const filled = COMPANY_SLOTS.filter((s) => s.key !== "autre" && latest.has(s.key)).length;
  const expected = COMPANY_SLOTS.filter((s) => s.key !== "autre").length;
  const pf = company?.profile ?? null;
  const docName = (id: string | null) => data?.docs.find((d) => d.id === id)?.title ?? null;
  const loading = data === null || company === null;

  const go = (s: Sec) => { setSec(s); window.scrollTo({ top: 0 }); };

  /* ─── Échéances ─── */
  const year = Number(today().slice(0, 4));
  const deadlines: { label: string; when: string; note: string; to: Sec }[] = [];
  if (pf?.rq_permit_number) deadlines.push({ label: "Droits annuels du permis ESM", when: `${today() <= `${year}-03-31` ? year : year + 1}-03-31`, note: "826 $ par catégorie ; preuve dans Documents transmis.", to: "documents" });
  if (open[0]) deadlines.push({ label: "Prochaine modification à déclarer", when: open[0].due_on, note: open[0].subject, to: "declarer" });
  if (pf?.fintrac_registered_on) deadlines.push({ label: "Renouvellement de l'inscription au CANAFE", when: addYears(pf.fintrac_registered_on, 2), note: "Tous les 2 ans.", to: "pieces" });
  if (pf?.incorporated_on) deadlines.push({ label: "Mise à jour annuelle au Registraire des entreprises", when: `${year + (today() > `${year}-12-04` ? 1 : 0)}-${pf.incorporated_on.slice(5, 10)}`, note: "Période fixée par le Registraire ; changement à déclarer dans les 30 jours.", to: "pieces" });
  deadlines.sort((a, b) => a.when.localeCompare(b.when));

  const nav: { id: Sec; label: string; count?: number; alert?: boolean }[] = [
    { id: "apercu", label: "Vue d'ensemble" },
    { id: "entreprise", label: "L'entreprise" },
    { id: "pieces", label: "Pièces", count: loading ? undefined : expected - filled, alert: true },
    { id: "personnel", label: "Personnel", count: data?.people.filter((p) => !p.ended_on).length },
    { id: "cocontractants", label: "Cocontractants", count: data?.cps.filter((c) => !c.relation_ended_on).length },
    { id: "documents", label: "Documents transmis", count: data?.docs.length },
    { id: "declarer", label: "À déclarer", count: loading ? undefined : open.length, alert: true },
  ];

  const personCols: Column<RqPerson>[] = [
    { key: "n", header: "Nom", render: (p) => <span style={{ color: C.t1 }}>{p.full_name}</span>, sort: (p) => p.full_name },
    { key: "r", header: "Rôle", render: (p) => roleLabel(p.role) + (p.ownership_pct != null ? ` · ${p.ownership_pct} %` : ""), hideBelow: 700 },
    { key: "f", header: "Fonctions", render: (p) => <span style={{ color: C.t2 }}>{p.functions ?? "—"}</span>, hideBelow: 1100 },
    { key: "c", header: "Coordonnées", render: (p) => <span style={{ color: C.t2 }}>{[p.phone, p.address].filter(Boolean).join(" · ") || "À compléter"}</span>, hideBelow: 900 },
    { key: "d", header: "Depuis", render: (p) => (p.ended_on ? `Parti le ${dayFr(p.ended_on)}` : dayFr(p.started_on)), sort: (p) => p.started_on ?? "" },
  ];
  const cpCols: Column<RqCounterparty>[] = [
    { key: "n", header: "Nom", render: (c) => <span style={{ color: C.t1 }}>{c.name}</span>, sort: (c) => c.name },
    { key: "c", header: "Catégorie", render: (c) => cpLabel(c.category) + (c.operating_account ? " · compte d'opération" : c.liquidity_source ? " · liquidités" : ""), hideBelow: 700 },
    { key: "i", header: "Identité", render: (c) => (c.identity_verified_on ? `Vérifiée le ${dayFr(c.identity_verified_on)}` : <span style={{ color: C.coral }}>À vérifier</span>) },
    { key: "d", header: "Documents", render: (c) => (c.documents.length ? String(c.documents.length) : "—"), hideBelow: 900 },
  ];
  const docCols: Column<RqDocument>[] = [
    { key: "d", header: "Envoyé le", render: (d) => dayFr(d.sent_on), sort: (d) => d.sent_on },
    { key: "t", header: "Document", render: (d) => <span><span style={{ color: C.t1 }}>{d.title}</span><span style={{ display: "block", fontSize: 12, color: C.t3 }}>{docKindLabel(d.kind)}</span></span> },
    { key: "o", header: "Organisme", render: (d) => authorityLabel(d.authority), hideBelow: 900 },
    { key: "r", header: "Référence", render: (d) => d.reference ?? "—", hideBelow: 700 },
    { key: "f", header: "Fichier", render: (d) => (d.file_path
      ? <button type="button" style={link} onClick={(e) => { e.stopPropagation(); void openRqFile(d.file_path!).catch((x) => setErr(x.message)); }}>Voir</button>
      : <AttachFile doc={d} onDone={() => void reload()} onError={setErr} />) },
  ];

  return (
    <div style={{ fontFamily: FONT, marginTop: 22 }}>
      <style>{RQ_CSS}</style>
      <RqSeg value={sec} onChange={go} options={nav} />
      {err && <p style={{ margin: "12px 0 0", fontSize: 13, color: C.t2 }}>{err}</p>}
      {loading && <p style={{ margin: "24px 0", fontSize: 13, color: C.t3 }}>…</p>}

      {!loading && sec === "apercu" && (
        <>
          <Head title="Vue d'ensemble" text="Où en est Ooble face à Revenu Québec et au CANAFE. Chaque carte mène à la section concernée." />
          <div className="cc-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
            <Tile k="Permis ESM" big={pf?.rq_permit_number ? "Délivré" : "En attente"} onClick={() => go("entreprise")}
              note={pf?.rq_permit_number ? `N° ${pf.rq_permit_number}` : pf?.rq_application_date ? `Demande du ${dayFr(pf.rq_application_date)}` : "Demande à suivre"} />
            <Tile k="Pièces" big={`${filled} / ${expected}`} onClick={() => go("pieces")} hot={filled < expected} meter={expected ? filled / expected : 0}
              note={filled < expected ? `${expected - filled} à déposer` : "Dossier complet"} />
            <Tile k="À déclarer" big={open.length} onClick={() => go("declarer")} hot={open.length > 0}
              note={open.length ? `La prochaine avant le ${dayFr(open[0].due_on)}` : "Rien en attente"} />
            <Tile k="Cocontractants" big={(data?.cps ?? []).filter((c) => !c.relation_ended_on).length} onClick={() => go("cocontractants")} hot={toVerify > 0}
              note={toVerify ? `${toVerify} identité${toVerify > 1 ? "s" : ""} à vérifier` : "Identités vérifiées"} />
          </div>
          <div className="cc-cols">
          <Group title="Autorisations">
            <Line label="Permis ESM (Revenu Québec)" onClick={() => go("entreprise")}>
              {pf?.rq_permit_number
                ? <>Permis n° {pf.rq_permit_number}{pf.rq_permit_issued_on ? `, délivré le ${dayFr(pf.rq_permit_issued_on)}` : ""}</>
                : <>Demande déposée{pf?.rq_application_date ? ` le ${dayFr(pf.rq_application_date)}` : ""}{pf?.rq_file_number ? ` · dossier ${pf.rq_file_number}` : ""} · en attente de décision</>}
            </Line>
            <Line label="Inscription au CANAFE" onClick={() => go("entreprise")}>{pf?.fintrac_number ? `Inscrite sous le numéro ${pf.fintrac_number}${pf.fintrac_registered_on ? ` depuis le ${dayFr(pf.fintrac_registered_on)}` : ""}` : "À compléter"}</Line>
            <Line label="Catégorie de services" onClick={() => go("entreprise")}>{pf?.msb_categories ?? "—"}</Line>
            <Line label="Répondant et agent de conformité" onClick={() => go("personnel")}>{pf?.respondent_name ?? "—"}{pf?.compliance_officer && pf.compliance_officer !== pf.respondent_name ? ` · agent de conformité : ${pf.compliance_officer}` : ""}</Line>
          </Group>
          <Group title="Registres">
            <Line label="Pièces de l'entreprise" onClick={() => go("pieces")}>{filled} sur {expected} déposées{filled < expected ? " : déposer les autres" : ""}</Line>
            <Line label="Modifications à déclarer" onClick={() => go("declarer")}>{open.length === 0 ? "Aucune" : `${open.length}, la prochaine avant le ${dayFr(open[0].due_on)}`}</Line>
            <Line label="Cocontractants" onClick={() => go("cocontractants")}>{(data?.cps ?? []).filter((c) => !c.relation_ended_on).length} au dossier{toVerify ? ` · ${toVerify} identité${toVerify > 1 ? "s" : ""} à vérifier` : ""}</Line>
            <Line label="Personnel et dirigeants" onClick={() => go("personnel")}>{(data?.people ?? []).filter((p) => !p.ended_on).length} personne{(data?.people ?? []).filter((p) => !p.ended_on).length > 1 ? "s" : ""}</Line>
            <Line label="Documents transmis" onClick={() => go("documents")}>{(data?.docs ?? []).length} document{(data?.docs ?? []).length > 1 ? "s" : ""}{(data?.docs ?? []).some((d) => !d.file_path) ? " · fichiers à joindre" : ""}</Line>
          </Group>
          </div>
          <Group title="Prochaines échéances" style={{ marginTop: 14 }}>
            {deadlines.length === 0 ? <Empty text="Aucune échéance." /> : deadlines.map((d) => {
              const left = daysTo(d.when);
              return <Line key={d.label} label={dayFr(d.when)} onClick={() => go(d.to)}>{d.label}<span style={{ display: "block", ...k }}>{d.note}{left < 0 ? <span style={{ color: C.coral }}>{` · dépassée de ${-left} jours`}</span> : left <= 30 ? ` · dans ${left} jours` : ""}</span></Line>;
            })}
          </Group>
        </>
      )}

      {!loading && sec === "entreprise" && (
        <>
          <Head title="L'entreprise" text="La fiche d'Ooble Technologies inc., reprise de ses documents officiels. C'est ce qu'un inspecteur vérifie en premier."
            action={<Button size="sm" onClick={() => setPanel({ kind: "profile" })}>Modifier la fiche</Button>} />
          <div className="cc-cols" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(380px, 1fr))", marginTop: 0 }}>
          <Group title="Identité">
            <Line label="Dénomination sociale">{pf?.legal_name ?? "—"}</Line>
            <Line label="Nom commercial">{pf?.trade_name ?? "—"}</Line>
            <Line label="NEQ">{pf?.neq ?? "—"}</Line>
            <Line label="Forme juridique">{pf?.legal_form ?? "—"}{pf?.incorporation_law ? ` · ${pf.incorporation_law}` : ""}</Line>
            <Line label="Constituée le">{dayFr(pf?.incorporated_on ?? null)}</Line>
            <Line label="Siège social">{pf?.head_office ?? "—"}</Line>
            <Line label="Téléphone · courriel">{[pf?.phone, pf?.email].filter(Boolean).join(" · ") || "—"}</Line>
            <Line label="Fin d'exercice financier">{pf?.fiscal_year_end ?? "—"}</Line>
          </Group>
          <Group title="Structure">
            <Line label="Administrateurs">{pf?.directors_count ?? "—"}</Line>
            <Line label="Capital-actions">{pf?.share_capital ?? "—"}</Line>
            <Line label="Filiales · société mère">{[pf?.subsidiaries, pf?.parent_company].map((x) => x ?? "—").join(" · ")}</Line>
            <Line label="Employés">{pf?.employees ?? "—"}</Line>
          </Group>
          <Group title="Autorisations">
            <Line label="Catégorie de services monétaires">{pf?.msb_categories ?? "—"}</Line>
            <Line label="Dossier Revenu Québec">{pf?.rq_file_number ?? "—"}{pf?.rq_application_date ? ` · demande du ${dayFr(pf.rq_application_date)}` : ""}</Line>
            <Line label="Permis ESM">{pf?.rq_permit_number ? `N° ${pf.rq_permit_number}${pf.rq_permit_issued_on ? `, délivré le ${dayFr(pf.rq_permit_issued_on)}` : ""}` : "En attente de décision"}</Line>
            <Line label="Inscription au CANAFE">{pf?.fintrac_number ?? "—"}{pf?.fintrac_registered_on ? ` · depuis le ${dayFr(pf.fintrac_registered_on)}` : ""}</Line>
          </Group>
          <Group title="Responsables et partenaires">
            <Line label="Répondant (Revenu Québec)">{pf?.respondent_name ?? "—"}</Line>
            <Line label="Agent de conformité (CANAFE)">{pf?.compliance_officer ?? "—"}</Line>
            <Line label="Fournisseur de liquidité">{pf?.liquidity_provider ?? "—"}</Line>
          </Group>
          </div>
          {pf?.updated_at && <p style={{ ...k, margin: "12px 0 0" }}>Fiche mise à jour le {new Date(pf.updated_at).toLocaleString("fr-CA", { dateStyle: "long", timeStyle: "short" })}.</p>}
        </>
      )}

      {!loading && sec === "pieces" && (
        <>
          <Head title="Pièces de l'entreprise" text={`Les documents officiels d'Ooble : ${filled} sur ${expected} déposés. Déposer une nouvelle version garde l'ancienne au dossier.`} />
          <div className="cc-grid">
            {COMPANY_SLOTS.map((s) => {
              const list = latest.get(s.key) ?? [];
              const cur = list[0];
              const missing = !cur && s.key !== "autre";
              return (
                <div key={s.key} className={`cc-card${missing ? " rq-hot" : ""}`} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10 }}>
                      <p style={{ margin: 0, fontSize: 14.5, fontWeight: 600, color: C.t1, lineHeight: 1.35 }}>{s.title}</p>
                      {s.key !== "autre" && <span className={`cc-tag${missing ? " crit" : ""}`}>{cur ? "Déposé" : "À déposer"}</span>}
                    </div>
                    <p style={{ margin: "3px 0 0", fontSize: 12.5, color: C.t3, lineHeight: 1.5 }}>
                      {cur ? `${cur.title}${cur.doc_date ? ` · ${dayFr(cur.doc_date)}` : ""} · déposé le ${dayFr(cur.created_at)}${cur.created_by_name ? ` par ${cur.created_by_name}` : ""}${list.length > 1 ? ` · ${list.length} versions` : ""}` : s.why}
                    </p>
                    {list.length > 1 && (
                      <p style={{ margin: "4px 0 0", fontSize: 12.5, color: C.t3 }}>
                        Versions précédentes : {list.slice(1).map((d, i) => (
                          <span key={d.id}>{i ? " · " : ""}<button type="button" style={{ ...quiet, fontSize: 12.5 }} onClick={() => void openRqFile(d.file_path).catch((x) => setErr(x.message))}>{dayFr(d.created_at)}</button></span>
                        ))}
                      </p>
                    )}
                  </div>
                  <span className="cc-foot" style={{ gap: 16, marginTop: 4 }}>
                    {cur && <button type="button" style={link} onClick={() => void openRqFile(cur.file_path).catch((x) => setErr(x.message))}>Voir</button>}
                    <button type="button" style={cur ? quiet : link} onClick={() => setPanel({ kind: "piece", slot: s.key })}>{cur ? "Nouvelle version" : "Déposer"}</button>
                  </span>
                </div>
              );
            })}
          </div>
        </>
      )}

      {!loading && sec === "personnel" && (
        <>
          <Head title="Personnel et dirigeants" text="Nom, adresse du domicile, téléphone et fonctions de chaque dirigeant, administrateur, actionnaire, associé et employé. Une arrivée, un départ ou un changement crée une modification à déclarer."
            action={<Button size="sm" onClick={() => setPanel({ kind: "person", row: { role: "employe", started_on: today() } })} icon={<Plus style={{ width: 14, height: 14 }} />}>Ajouter une personne</Button>} />
          <ShowEnded value={showEnded} onChange={setShowEnded} label="Afficher aussi les personnes parties" />
          <div className="cc-card rq-table">
            <DataTable rows={people} columns={personCols} rowKey={(p) => p.id} onRowClick={(p) => setPanel({ kind: "person", row: p })}
            empty={<Empty text="Aucune personne. Ajoutez le répondant, les dirigeants et chaque employé." />} />
          </div>
        </>
      )}

      {!loading && sec === "cocontractants" && (
        <>
          <Head title="Cocontractants et sources de liquidités" text="Toute personne ou entreprise avec qui Ooble fait affaire, quel que soit le montant : fournisseur de liquidité, institution financière, prêteurs, prestataires. Leur identité se vérifie comme celle d'un client."
            action={<Button size="sm" onClick={() => setPanel({ kind: "cp", row: { category: "fournisseur_liquidites", kind: "entreprise", liquidity_source: true, relation_started_on: today() } })} icon={<Plus style={{ width: 14, height: 14 }} />}>Ajouter un cocontractant</Button>} />
          <ShowEnded value={showEnded} onChange={setShowEnded} label="Afficher aussi les relations terminées" />
          <div className="cc-card rq-table">
            <DataTable rows={cps} columns={cpCols} rowKey={(c) => c.id} onRowClick={(c) => setPanel({ kind: "cp", row: c })}
            empty={<Empty text="Aucun cocontractant." />} />
          </div>
        </>
      )}

      {!loading && sec === "documents" && (
        <>
          <Head title="Documents transmis" text="L'original de chaque document envoyé à Revenu Québec ou au CANAFE : demande de permis, avis de modification, réponses, paiement des droits. Un document sans fichier attend sa copie."
            action={<Button size="sm" onClick={() => setPanel({ kind: "doc" })} icon={<Upload style={{ width: 14, height: 14 }} />}>Ajouter un document</Button>} />
          <div className="cc-card rq-table">
            <DataTable rows={data?.docs ?? []} columns={docCols} rowKey={(d) => d.id} empty={<Empty text="Aucun document transmis." />} />
          </div>
        </>
      )}

      {!loading && sec === "declarer" && (
        <>
          <Head title="Modifications à déclarer" text="Avis écrit à Revenu Québec au plus tard le 15 du mois suivant le changement ; sans délai si le changement peut toucher le permis (accusation, faillite, révocation par un autre organisme)."
            action={<Button size="sm" onClick={() => setPanel({ kind: "change" })} icon={<Plus style={{ width: 14, height: 14 }} />}>Ajouter un changement</Button>} />
          {open.length === 0 ? <div className="cc-card"><Empty text="Rien à déclarer pour le moment." /></div> : (
            <div className="cc-grid cc-wide">
              {open.map((c) => {
                const left = daysTo(c.due_on);
                return (
                  <div key={c.id} className="cc-card rq-hot" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10 }}>
                        <p style={{ margin: 0, fontSize: 14.5, fontWeight: 600, color: C.t1, lineHeight: 1.35 }}>{c.subject}</p>
                        <span className={`cc-tag${c.affects_validity || left < 0 ? " crit" : ""}`}>{c.affects_validity ? "Sans délai" : left < 0 ? "En retard" : `J−${left}`}</span>
                      </div>
                      <p style={{ margin: "3px 0 0", fontSize: 12.5, color: C.t3 }}>
                        {c.detail ? `${c.detail} · ` : ""}survenu le {dayFr(c.happened_on)} · {c.affects_validity ? "à déclarer sans délai" : `avant le ${dayFr(c.due_on)}`}
                        {left < 0 ? <span style={{ color: C.coral }}>{` · en retard de ${-left} jour${-left > 1 ? "s" : ""}`}</span> : left <= 5 ? ` · dans ${left} jour${left > 1 ? "s" : ""}` : ""}
                      </p>
                    </div>
                    <span className="cc-foot" style={{ gap: 16, marginTop: 4 }}>
                      <button type="button" style={link} onClick={() => setPanel({ kind: "doc", changeId: c.id })}>Marquer déclarée</button>
                      <button type="button" style={quiet} onClick={() => setPanel({ kind: "close", change: c })}>Sans objet</button>
                    </span>
                  </div>
                );
              })}
            </div>
          )}
          {history.length > 0 && (
            <Group title="Déjà traitées" style={{ marginTop: 14 }}>
              {history.map((c) => (
                <Line key={c.id} label={dayFr(c.happened_on)}>
                  {c.subject}
                  <span style={{ display: "block", ...k }}>{c.status === "declaree" ? `Déclarée${docName(c.document_id) ? ` : ${docName(c.document_id)}` : ""}` : "Sans objet"}{c.status_note ? ` · ${c.status_note}` : ""}</span>
                </Line>
              ))}
            </Group>
          )}
        </>
      )}

      {panel?.kind === "person" && <PersonPanel row={panel.row} onClose={() => setPanel(null)} onSaved={saved} />}
      {panel?.kind === "cp" && <CounterpartyPanel row={panel.row} onClose={() => setPanel(null)} onSaved={saved} />}
      {panel?.kind === "doc" && <DocumentPanel changeId={panel.changeId} onClose={() => setPanel(null)} onSaved={saved} />}
      {panel?.kind === "change" && <ChangePanel onClose={() => setPanel(null)} onSaved={saved} />}
      {panel?.kind === "close" && <ClosePanel change={panel.change} onClose={() => setPanel(null)} onSaved={saved} />}
      {panel?.kind === "profile" && <ProfilePanel profile={pf} onClose={() => setPanel(null)} onSaved={saved} />}
      {panel?.kind === "piece" && <PiecePanel slot={panel.slot} onClose={() => setPanel(null)} onSaved={saved} />}
    </div>
  );
}

const ShowEnded = ({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) => (
  <label style={{ display: "inline-flex", gap: 8, alignItems: "center", fontSize: 12.5, color: C.t3, cursor: "pointer", margin: "8px 0 10px" }}>
    <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} /> {label}
  </label>
);

/** Joindre la copie à un document transmis inscrit sans fichier. */
function AttachFile({ doc, onDone, onError }: { doc: RqDocument; onDone: () => void; onError: (m: string) => void }) {
  const [busy, setBusy] = useState(false);
  return (
    <label style={{ ...link, color: C.coral, cursor: busy ? "default" : "pointer" }} onClick={(e) => e.stopPropagation()}>
      {busy ? "Envoi…" : "Joindre le fichier"}
      <input type="file" hidden disabled={busy} onChange={(e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        setBusy(true);
        void attachDocumentFile(doc.id, f, doc.sent_on).then(() => {
          void logAdminAction({ action: "rq.document_attach", entityKind: "rq_documents", entityId: doc.id });
          onDone();
        }).catch((x) => onError(x instanceof Error ? x.message : "Envoi impossible.")).finally(() => setBusy(false));
      }} />
    </label>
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

const PROFILE_FIELDS: { key: keyof CompanyProfile; label: string; type?: "date" | "number"; hint?: string }[] = [
  { key: "legal_name", label: "Dénomination sociale" }, { key: "trade_name", label: "Nom commercial" }, { key: "neq", label: "NEQ" },
  { key: "legal_form", label: "Forme juridique" }, { key: "incorporation_law", label: "Loi constitutive" }, { key: "incorporated_on", label: "Date de constitution", type: "date" },
  { key: "head_office", label: "Siège social" }, { key: "phone", label: "Téléphone" }, { key: "email", label: "Courriel" }, { key: "fiscal_year_end", label: "Fin d'exercice financier" },
  { key: "directors_count", label: "Nombre d'administrateurs", type: "number" }, { key: "share_capital", label: "Capital-actions" }, { key: "subsidiaries", label: "Filiales" },
  { key: "parent_company", label: "Société mère" }, { key: "employees", label: "Employés" }, { key: "msb_categories", label: "Catégorie de services monétaires" },
  { key: "rq_file_number", label: "Dossier Revenu Québec", hint: "Ex. EM0001" }, { key: "rq_application_date", label: "Demande de permis déposée le", type: "date" },
  { key: "rq_permit_number", label: "Numéro du permis ESM", hint: "À remplir dès la délivrance. Pour l'afficher sur le site et l'application, demandez la mise à jour du site." },
  { key: "rq_permit_issued_on", label: "Permis délivré le", type: "date" }, { key: "fintrac_number", label: "Numéro d'inscription au CANAFE" },
  { key: "fintrac_registered_on", label: "Inscrite au CANAFE le", type: "date" }, { key: "respondent_name", label: "Répondant (Revenu Québec)" },
  { key: "compliance_officer", label: "Agent de conformité (CANAFE)" }, { key: "liquidity_provider", label: "Fournisseur de liquidité" }, { key: "notes", label: "Notes" },
];

function ProfilePanel({ profile, onClose, onSaved }: { profile: CompanyProfile | null; onClose: () => void; onSaved: () => void }) {
  const [p, setP] = useState<Partial<CompanyProfile>>(profile ?? {});
  const { busy, msg, run } = useSave(onSaved);
  const save = () => void run(async () => {
    await saveCompanyProfile({ ...p, directors_count: p.directors_count == null || (p.directors_count as unknown) === "" ? null : Number(p.directors_count) });
    void logAdminAction({ action: "rq.company_profile_update", entityKind: "company_profile", entityId: null });
  });
  return (
    <SidePanel title="Modifier la fiche de l'entreprise" subtitle="Reprise des documents officiels" onClose={onClose} width={560}
      footer={<div style={{ display: "flex", gap: 10 }}><Button variant="primary" disabled={busy} onClick={save}>{busy ? "…" : "Enregistrer"}</Button><Button variant="ghost" onClick={onClose}>Annuler</Button></div>}>
      <Grid>
        {PROFILE_FIELDS.map((f) => (
          <Field key={f.key} label={f.label} hint={f.hint}>
            {f.key === "notes"
              ? <TextArea rows={3} value={(p[f.key] as string | null) ?? ""} onChange={(e) => setP((x) => ({ ...x, [f.key]: e.target.value }))} />
              : <TextInput type={f.type ?? "text"} value={(p[f.key] as string | number | null) ?? ""} onChange={(e) => setP((x) => ({ ...x, [f.key]: e.target.value }))} />}
          </Field>
        ))}
        <Msg msg={msg} />
      </Grid>
    </SidePanel>
  );
}

function PiecePanel({ slot, onClose, onSaved }: { slot: string; onClose: () => void; onSaved: () => void }) {
  const def = COMPANY_SLOTS.find((s) => s.key === slot);
  const [title, setTitle] = useState(def?.key === "autre" ? "" : def?.title ?? "");
  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const { busy, msg, run, setMsg } = useSave(onSaved);
  const save = () => {
    if (!file) { setMsg("Choisissez le fichier."); return; }
    if (!title.trim()) { setMsg("Donnez un titre au document."); return; }
    void run(async () => {
      await addCompanyDocument(slot, title, date || null, file, notes || null);
      void logAdminAction({ action: "rq.company_document_add", entityKind: "company_documents", entityId: null, metadata: { slot } });
    });
  };
  return (
    <SidePanel title={def?.title ?? "Déposer une pièce"} subtitle={def?.why} onClose={onClose}
      footer={<div style={{ display: "flex", gap: 10 }}><Button variant="primary" disabled={busy} onClick={save}>{busy ? "Envoi…" : "Déposer"}</Button><Button variant="ghost" onClick={onClose}>Annuler</Button></div>}>
      <Grid>
        <Field label="Fichier" hint="PDF de préférence. Une version déjà déposée reste au dossier."><input type="file" onChange={(e) => setFile(e.target.files?.[0] ?? null)} style={{ fontSize: 13 }} /></Field>
        <Field label="Titre"><TextInput value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex. Statuts de constitution" /></Field>
        <Field label="Date du document" hint="Ex. date de signature ou de délivrance."><TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
        <Field label="Notes"><TextArea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} /></Field>
        <Msg msg={msg} />
      </Grid>
    </SidePanel>
  );
}
