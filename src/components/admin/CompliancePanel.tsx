import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchCached, peek, put } from "@/lib/adminCache";
import { Check, Clock, Download, FileText, Flag, RefreshCw, Shield } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { nfCad, type AdminOrder } from "@/lib/adminOrders";
import {
  ALERT_TYPE_META, ALERT_STATUS_META,
  DECL_TYPE_META, DECL_STATUS_META,
  RECORD_CATEGORIES, CHECKLIST_CATEGORIES,
  DOIMV_THRESHOLD, DOIMV_DEADLINE_BUSINESS_DAYS, RECORD_RETENTION_YEARS,
  addBusinessDays, daysUntil, declarationDeadlineText,
  DOT_INDICATORS, ID_TYPES, PROVINCES,
  initialDeclarationForm,
  type ComplianceAlert, type AlertType,
  type ComplianceDeclaration, type DeclarationType, type DeclarationStatus,
  type ChecklistItem, type DeclarationFormData, type RecordCategoryId,
} from "@/lib/compliance";
import {
  fetchAlerts, fetchDeclarations, fetchChecklist, fetchRegisterStats,
  runScan, takeAlert, classifyAlert, markAlertDeclared, createManualAlert, findClientByEmail,
  saveDeclaration, updateDeclarationStatus, setChecklistItem, downloadRegister, fetchSanctionStatus,
  type RegisterStats, type SanctionListStatus,
} from "@/lib/complianceLive";
import { logAdminAction } from "@/lib/audit";
import { fetchKycIdentity } from "@/lib/adminKyc";
import { C, FONT } from "./adminTheme";
import { Button, Field, Group, Notice, SidePanel, TextArea, TextInput, Workspace, fieldInput } from "./ui";
import { ComplianceHero, Hero, ProgramMatrix } from "./heroes";
import ComplianceAlertView from "./ComplianceAlertView";
import RevenuQuebecView from "./RevenuQuebecView";
import ExcelFeeds from "./ExcelFeeds";
import {
  FilterChips, KeyValues, Pill, Section, Tabs,
  type Tone,
} from "./layout";
import { coinNow, openAssets } from "@/lib/assets";
import { getAppSettingsNow } from "@/lib/settings";

/** Cryptomonnaies proposées dans une déclaration : celles ouvertes, plus celle déjà choisie. */
const chipAssets = (cur?: string) => [...new Set([...openAssets(getAppSettingsNow()).map((a) => a.symbol), ...(cur ? [cur] : [])])];

/*
 * Conformité CANAFE : alertes (analyse automatique toutes les 10 minutes et
 * signalements de l'équipe), déclarations (DOIMV, DOT, DBT), registre exportable
 * et programme de conformité. Rien ne se supprime : tout est conservé
 * RECORD_RETENTION_YEARS ans.
 */

// ──────────────── Libellés et tons ────────────────

const DECL_TONE: Record<DeclarationStatus, Tone> = { brouillon: "warn", soumise: "info", acceptee: "ok", rejetee: "danger" };

/** Type d'alerte ou de déclaration, en texte : corail quand il signale un soupçon. */
const TypePill = ({ type }: { type: AlertType | DeclarationType }) => {
  const meta = (ALERT_TYPE_META as Record<string, { label: string; critical: boolean }>)[type]
    ?? { label: (DECL_TYPE_META as Record<string, { label: string }>)[type]?.label ?? type, critical: type === "dot" || type === "dbt" };
  return <span style={{ fontSize: 13, color: meta.critical ? C.coral : C.t2, whiteSpace: "nowrap" }}>{meta.label}</span>;
};

/** Échéance d'une déclaration, en clair. */
const dueText = (type: DeclarationType, dueDate?: string) => {
  if (type === "dot") return "Dès que possible";
  if (type === "dbt") return "Immédiatement";
  if (!dueDate) return "5 jours ouvrables";
  const d = daysUntil(dueDate);
  return `${dueDate} (${d > 0 ? `${d} j` : d === 0 ? "aujourd'hui" : "dépassée"})`;
};

const alertDue = (a: ComplianceAlert) => {
  if (!a.dueDate) return null;
  const d = daysUntil(a.dueDate);
  return { text: `${a.dueDate} · ${d > 0 ? `${d} j` : d === 0 ? "aujourd'hui" : "dépassée"}`, urgent: d <= 1 };
};

const isOpen = (a: ComplianceAlert) => a.status === "nouveau" || a.status === "en_cours";

// ──────────────── Briques de formulaire à plat ────────────────

const selectStyle: React.CSSProperties = { ...fieldInput, appearance: "auto" };

/** Liste de choix unique : lignes séparées par des filets, pastille radio à droite. */
function RadioList<T extends string>({ options, value, onChange }: { options: { id: T; label: React.ReactNode; hint?: React.ReactNode }[]; value: T | ""; onChange: (v: T) => void }) {
  return (
    <div role="radiogroup" style={{ borderTop: `1px solid ${C.bds}` }}>
      {options.map((o) => {
        const on = value === o.id;
        return (
          <button key={o.id} type="button" role="radio" aria-checked={on} className="ui-row" onClick={() => onChange(o.id)}
            style={{ all: "unset", boxSizing: "border-box", width: "100%", display: "flex", alignItems: "flex-start", gap: 12, padding: "11px 4px", borderBottom: `1px solid ${C.bds}`, cursor: "pointer", fontFamily: FONT }}>
            <span aria-hidden style={{ width: 16, height: 16, marginTop: 2, borderRadius: 99, flexShrink: 0, boxSizing: "border-box", border: on ? `5px solid ${C.t1}` : `1.5px solid ${C.bd}` }} />
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ display: "block", fontSize: 13.5, lineHeight: 1.45, color: C.t1 }}>{o.label}</span>
              {o.hint && <span style={{ display: "block", marginTop: 2, fontSize: 12.5, color: C.t3, lineHeight: 1.5 }}>{o.hint}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** Liste de cases à cocher, même rythme que RadioList. */
function CheckList({ options, values, onToggle }: { options: readonly string[]; values: string[]; onToggle: (v: string) => void }) {
  return (
    <div style={{ borderTop: `1px solid ${C.bds}` }}>
      {options.map((o) => {
        const on = values.includes(o);
        return (
          <button key={o} type="button" role="checkbox" aria-checked={on} className="ui-row" onClick={() => onToggle(o)}
            style={{ all: "unset", boxSizing: "border-box", width: "100%", display: "flex", alignItems: "flex-start", gap: 12, padding: "11px 4px", borderBottom: `1px solid ${C.bds}`, cursor: "pointer", fontFamily: FONT }}>
            <span aria-hidden style={{
              width: 16, height: 16, marginTop: 2, borderRadius: 4, flexShrink: 0, boxSizing: "border-box", display: "inline-flex", alignItems: "center", justifyContent: "center",
              background: on ? C.t1 : "transparent", border: on ? "none" : `1.5px solid ${C.bd}`, color: C.bg,
            }}>{on && <Check style={{ width: 11, height: 11 }} strokeWidth={3} />}</span>
            <span style={{ fontSize: 13.5, lineHeight: 1.45, color: C.t1 }}>{o}</span>
          </button>
        );
      })}
    </div>
  );
}

const two: React.CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 };
const three: React.CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 14 };
const req = (label: string) => `${label} *`;

// ──────────────── Classer sans suite ────────────────

// ──────────────── Déclaration (plein écran, 4 étapes) ────────────────

const DECL_STEPS = [
  { id: "0", label: "Opération" },
  { id: "1", label: "Client" },
  { id: "2", label: "Justification" },
  { id: "3", label: "Récapitulatif" },
];

function DeclarationWorkspace({ sourceRef, dueDate, form, onChange, onSubmit, onClose, busy }: {
  sourceRef: string; dueDate?: string; form: DeclarationFormData; onChange: (f: DeclarationFormData) => void;
  onSubmit: (asBrouillon: boolean, canafeRef: string) => void; onClose: () => void; busy?: boolean;
}) {
  const [step, setStep] = useState(0);
  const [canafeRef, setCanafeRef] = useState("");
  const set = <K extends keyof DeclarationFormData>(k: K, v: DeclarationFormData[K]) => onChange({ ...form, [k]: v });

  const canAdvance = (s = step): boolean => {
    if (s === 0) return form.amountCad.length > 0 && form.operationDate.length > 0;
    if (s === 1) return form.clientName.length > 0 && form.clientEmail.length > 0
      && form.clientDob.length > 0 && form.clientIdType.length > 0 && form.clientIdNumber.length > 0
      && form.clientAddress.length > 0 && form.clientCity.length > 0 && form.clientProvince.length > 0
      && form.clientPostalCode.length > 0;
    if (s === 2 && form.type === "dot") return form.suspicionIndicators.length > 0 && form.observations.trim().length > 0;
    return true;
  };
  const reachable = (target: number) => target <= step || Array.from({ length: target }, (_, i) => i).every((i) => canAdvance(i));

  const toggleIndicator = (ind: string) => {
    const cur = form.suspicionIndicators;
    set("suspicionIndicators", cur.includes(ind) ? cur.filter((x) => x !== ind) : [...cur, ind]);
  };

  const input = (k: keyof DeclarationFormData, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <TextInput value={form[k] as string} onChange={(e) => set(k, e.target.value as never)} {...props} />
  );

  return (
    <Workspace
      title="Déclarer au CANAFE"
      subtitle={`${DECL_TYPE_META[form.type].full} · ${sourceRef}`}
      onClose={onClose}
      closeLabel="Fermer sans enregistrer"
      steps={DECL_STEPS}
      step={String(step)}
      onStep={(id) => { const n = Number(id); if (reachable(n)) setStep(n); }}
    >
      <div style={{ flex: 1, minHeight: 0, overflowY: "auto" }}>
        <div style={{ maxWidth: 760, margin: "0 auto", padding: "28px 24px 40px" }}>
          {step === 0 && (
            <>
              <Group first title="Type de déclaration" description={DECL_TYPE_META[form.type].full}>
                <FilterChips value={form.type} onChange={(t) => set("type", t)}
                  options={(["doimv", "dot", "dbt"] as DeclarationType[]).map((t) => ({ id: t, label: DECL_TYPE_META[t].label }))} />
              </Group>
              <Group title="Opération">
                <FilterChips value={form.operationType} onChange={(v) => set("operationType", v)}
                  options={[{ id: "buy", label: "Achat" }, { id: "sell", label: "Vente" }]} />
                {chipAssets(form.asset).length > 1 && <FilterChips value={form.asset ?? coinNow()} onChange={(v) => set("asset", v as "USDT" | "USDC")}
                  options={chipAssets(form.asset).map((a) => ({ id: a, label: a }))} />}
                <div style={two}>
                  <Field label={req("Montant CAD")}>{input("amountCad", { inputMode: "decimal" })}</Field>
                  <Field label={`Montant en ${form.asset ?? coinNow()}`} right={<span style={{ color: C.t3 }}>Facultatif</span>}>{input("amountUsdt", { inputMode: "decimal", placeholder: "0" })}</Field>
                </div>
                <div style={two}>
                  <Field label={req("Date de l'opération")} right={<span style={{ color: C.t3 }}>AAAA-MM-JJ</span>}>{input("operationDate", { placeholder: "2026-08-01" })}</Field>
                  <Field label="Mode de paiement">{input("paymentMethod")}</Field>
                </div>
              </Group>
              <Group title="Blockchain">
                <div style={two}>
                  <Field label="Réseau">{input("network", { placeholder: "Tron, Polygon…" })}</Field>
                  <Field label="Adresse du portefeuille">{input("walletAddress", { placeholder: "T…", style: { fontFamily: "ui-monospace, Menlo, monospace", fontSize: 13 } })}</Field>
                </div>
              </Group>
            </>
          )}

          {step === 1 && (
            <>
              <Group first title="Identité" description="Reprenez ces renseignements du dossier de vérification d'identité du client.">
                <div style={two}>
                  <Field label={req("Nom complet")}>{input("clientName")}</Field>
                  <Field label={req("Courriel")}>{input("clientEmail", { type: "email" })}</Field>
                </div>
                <div style={two}>
                  <Field label={req("Date de naissance")} right={<span style={{ color: C.t3 }}>AAAA-MM-JJ</span>}>{input("clientDob", { placeholder: "1990-01-15" })}</Field>
                  <Field label="Occupation">{input("clientOccupation", { placeholder: "Analyste, étudiant…" })}</Field>
                </div>
              </Group>
              <Group title="Pièce d'identité">
                <div style={two}>
                  <Field label={req("Type de pièce")}>
                    <select className="ui-input" style={selectStyle} value={form.clientIdType} onChange={(e) => set("clientIdType", e.target.value)}>
                      <option value="">Choisir…</option>
                      {ID_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </Field>
                  <Field label={req("Numéro")}>{input("clientIdNumber", { placeholder: "P1234567" })}</Field>
                </div>
              </Group>
              <Group title="Adresse">
                <Field label={req("Adresse")}>{input("clientAddress", { placeholder: "123 rue Principale" })}</Field>
                <div style={three}>
                  <Field label={req("Ville")}>{input("clientCity")}</Field>
                  <Field label={req("Province")}>
                    <select className="ui-input" style={selectStyle} value={form.clientProvince} onChange={(e) => set("clientProvince", e.target.value)}>
                      <option value="">Choisir…</option>
                      {PROVINCES.map((p) => <option key={p.code} value={p.code}>{p.code}</option>)}
                    </select>
                  </Field>
                  <Field label={req("Code postal")}>{input("clientPostalCode", { placeholder: "H2X 1Y1", style: { textTransform: "uppercase" } })}</Field>
                </div>
              </Group>
            </>
          )}

          {step === 2 && (
            <>
              {form.type === "doimv" && (
                <Group first title="Seuil DOIMV atteint">
                  <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.65, color: C.t2 }}>
                    La réception de {nfCad.format(Number(form.amountCad))} $ CA en monnaie virtuelle atteint le seuil de {nfCad.format(DOIMV_THRESHOLD)} $.
                    La DOIMV doit être soumise dans les {DOIMV_DEADLINE_BUSINESS_DAYS} jours ouvrables suivant la réception
                    {dueDate ? <>, au plus tard le <strong style={{ color: C.t1, fontWeight: 500 }}>{dueDate}</strong></> : null}.
                  </p>
                  <Field label="Observations" right={<span style={{ color: C.t3 }}>Facultatif</span>}>
                    <TextArea value={form.observations} onChange={(e) => set("observations", e.target.value)} rows={3} placeholder="Notes complémentaires…" />
                  </Field>
                </Group>
              )}
              {form.type === "dot" && (
                <>
                  <Notice tone="err">
                    À soumettre dès que possible une fois établis des motifs raisonnables de soupçonner. S'il s'agit de biens terroristes,
                    faites plutôt une DBT, immédiatement. Ne dites jamais au client qu'une déclaration est faite ou envisagée.
                  </Notice>
                  <Group title={req("Indicateurs de soupçon")} description="Cochez au moins un indicateur observé.">
                    <CheckList options={DOT_INDICATORS} values={form.suspicionIndicators} onToggle={toggleIndicator} />
                  </Group>
                  <Group title={req("Observations détaillées")}>
                    <TextArea value={form.observations} onChange={(e) => set("observations", e.target.value)} rows={5} placeholder="Dates, montants, comportements observés…" />
                  </Group>
                </>
              )}
              {form.type === "dbt" && (
                <>
                  <Notice tone="err">
                    Déclaration de biens terroristes : à soumettre immédiatement. Ne traitez pas l'opération, bloquez les fonds
                    et transmettez aussi les renseignements à la GRC et au SCRS.
                  </Notice>
                  <Group title={req("Observations détaillées")}>
                    <TextArea value={form.observations} onChange={(e) => set("observations", e.target.value)} rows={5} placeholder="Motifs de la déclaration…" />
                  </Group>
                </>
              )}
            </>
          )}

          {step === 3 && (
            <>
              <Group first title="Opération">
                <KeyValues items={[
                  ["Type", <TypePill key="t" type={form.type} />],
                  ["Opération", form.operationType === "buy" ? "Achat" : "Vente"],
                  ["Montant", `${nfCad.format(Number(form.amountCad))} $`],
                  ...(form.amountUsdt ? [[form.asset ?? coinNow(), form.amountUsdt] as [string, string]] : []),
                  ["Date", form.operationDate],
                  ["Paiement", form.paymentMethod || "N/D"],
                  ...(form.network ? [["Réseau", form.network] as [string, string]] : []),
                  ...(form.walletAddress ? [["Portefeuille", <span key="w" style={{ fontFamily: "ui-monospace, Menlo, monospace", fontSize: 12.5 }}>{form.walletAddress}</span>] as [string, React.ReactNode]] : []),
                ]} />
              </Group>
              <Group title="Client">
                <KeyValues items={[
                  ["Nom", form.clientName],
                  ["Courriel", form.clientEmail],
                  ["Naissance", form.clientDob],
                  ...(form.clientOccupation ? [["Occupation", form.clientOccupation] as [string, string]] : []),
                  ["Pièce d'identité", `${form.clientIdType} · ${form.clientIdNumber}`],
                  ["Adresse", `${form.clientAddress}, ${form.clientCity}, ${form.clientProvince} ${form.clientPostalCode}`],
                ]} />
              </Group>
              {form.type === "dot" && form.suspicionIndicators.length > 0 && (
                <Group title={`Indicateurs de soupçon · ${form.suspicionIndicators.length}`}>
                  <ul style={{ margin: 0, paddingLeft: 18, listStyle: "disc", display: "grid", gap: 4, fontSize: 13.5, color: C.t1 }}>
                    {form.suspicionIndicators.map((ind) => <li key={ind}>{ind}</li>)}
                  </ul>
                </Group>
              )}
              {form.observations && (
                <Group title="Observations">
                  <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.65, whiteSpace: "pre-wrap", color: C.t1 }}>{form.observations}</p>
                </Group>
              )}
              <Group title="Soumission">
                <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6, color: C.t2 }}>
                  Échéance : <strong style={{ color: C.t1, fontWeight: 500 }}>{dueText(form.type, form.type === "doimv" ? dueDate : undefined)}</strong> ({declarationDeadlineText(form.type)}).
                  Soumettez la déclaration sur le portail du CANAFE, puis notez ici le numéro qu'il vous donne.
                </p>
                <Field label="Référence CANAFE" right={<span style={{ color: C.t3 }}>Après soumission sur le portail</span>}>
                  <TextInput value={canafeRef} onChange={(e) => setCanafeRef(e.target.value)} placeholder="Numéro donné par le CANAFE" style={{ fontFamily: "ui-monospace, Menlo, monospace", fontSize: 13 }} />
                </Field>
              </Group>
            </>
          )}
        </div>
      </div>

      <div style={{ flexShrink: 0, margin: "0 8px 8px", borderRadius: 12, background: C.l2, padding: "10px 12px 10px 16px", display: "flex", gap: 8, alignItems: "center", justifyContent: "flex-end", flexWrap: "wrap" }}>
        <span style={{ flex: 1, minWidth: 160, fontSize: 12.5, color: C.t3 }}>Étape {step + 1} sur 4 · les champs marqués * sont requis</span>
        <Button variant="ghost" onClick={step > 0 ? () => setStep(step - 1) : onClose}>{step > 0 ? "Précédent" : "Annuler"}</Button>
        {step < 3 ? (
          <Button variant="primary" disabled={!canAdvance()} onClick={() => setStep(step + 1)}>Continuer</Button>
        ) : (
          <>
            <Button disabled={busy} onClick={() => onSubmit(true, canafeRef)}>Enregistrer le brouillon</Button>
            <Button variant="primary" disabled={busy} onClick={() => onSubmit(false, canafeRef)}>Soumise au CANAFE</Button>
          </>
        )}
      </div>
    </Workspace>
  );
}

// ──────────────── Détail d'une déclaration ────────────────

/** Les informations de la déclaration, dans l'ordre où le portail du CANAFE les demande. */
function portalFields(d: ComplianceDeclaration, f: DeclarationFormData): { label: string; value: string; required: boolean; mono?: boolean }[] {
  const doimv = d.type === "doimv";
  return [
    { label: "Nom complet du client", value: f.clientName, required: true },
    { label: "Date de naissance", value: f.clientDob, required: doimv },
    { label: "Adresse", value: f.clientAddress, required: doimv },
    { label: "Ville", value: f.clientCity, required: doimv },
    { label: "Province", value: f.clientProvince, required: doimv },
    { label: "Code postal", value: f.clientPostalCode, required: doimv },
    { label: "Profession ou activité", value: f.clientOccupation, required: doimv },
    { label: "Type de pièce d'identité", value: f.clientIdType, required: doimv },
    { label: "Numéro de la pièce", value: f.clientIdNumber, required: doimv, mono: true },
    { label: "Courriel", value: f.clientEmail, required: false },
    { label: "Date de l'opération", value: f.operationDate, required: true },
    { label: "Type d'opération", value: f.operationType === "sell" ? `Réception de monnaie virtuelle (le client vend des ${f.asset ?? "USDC"})` : `Envoi de monnaie virtuelle (le client achète des ${f.asset ?? "USDT"})`, required: true },
    { label: "Montant en dollars canadiens", value: f.amountCad, required: true, mono: true },
    { label: "Monnaie virtuelle", value: f.asset === "USDT" ? "USDT (Tether)" : "USDC (USD Coin, émis par Circle)", required: doimv },
    { label: "Montant en monnaie virtuelle", value: f.amountUsdt, required: doimv, mono: true },
    { label: "Réseau", value: f.network, required: doimv },
    { label: "Adresse de portefeuille", value: f.walletAddress, required: doimv, mono: true },
    { label: "Mode de paiement", value: f.paymentMethod, required: false },
    ...(d.type !== "doimv" ? [
      { label: "Indicateurs de soupçon", value: f.suspicionIndicators.join(" ; "), required: d.type === "dot" },
      { label: "Description (pourquoi vous soupçonnez)", value: f.observations, required: true },
    ] : [{ label: "Observations", value: f.observations, required: false }]),
  ].filter((x) => x.required || x.value);
}

function CopyRow({ label, value, required, mono }: { label: string; value: string; required: boolean; mono?: boolean }) {
  const [copied, setCopied] = useState(false);
  const missing = required && !value.trim();
  const copy = () => {
    void navigator.clipboard?.writeText(value).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 1500); });
  };
  return (
    <div style={{ display: "flex", alignItems: "baseline", gap: 12, padding: "8px 0" }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ margin: 0, fontSize: 12, color: C.t3 }}>{label}</p>
        <p style={{ margin: "2px 0 0", lineHeight: 1.45, color: missing ? C.coral : C.t1, overflowWrap: "anywhere", whiteSpace: "pre-wrap",
          fontFamily: mono && !missing ? "ui-monospace, Menlo, monospace" : FONT, fontSize: mono && !missing ? 13 : 14 }}>
          {missing ? "À compléter" : value}
        </p>
      </div>
      {!missing && (
        <button type="button" onClick={copy} style={{ all: "unset", cursor: "pointer", fontSize: 12.5, color: copied ? C.sage : C.t2, textDecoration: copied ? "none" : "underline", textUnderlineOffset: 3, flexShrink: 0 }}>
          {copied ? "Copié" : "Copier"}
        </button>
      )}
    </div>
  );
}

function DeclarationPanel({ decl, onClose, onResume, onStatus, busy }: {
  decl: ComplianceDeclaration; onClose: () => void; onResume: () => void;
  onStatus: (status: DeclarationStatus, canafeRef?: string) => void; busy?: boolean;
}) {
  const [ref, setRef] = useState(decl.canafRef ?? "");
  const days = decl.dueDate ? daysUntil(decl.dueDate) : null;
  const urgent = decl.status === "brouillon" && (decl.type !== "doimv" || (days !== null && days <= 2));
  const f = decl.formData;

  return (
    <SidePanel title={`Déclaration ${decl.ref}`} subtitle={DECL_TYPE_META[decl.type].full} onClose={onClose} width={580}>
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <TypePill type={decl.type} />
        <Pill tone={DECL_TONE[decl.status]}>{DECL_STATUS_META[decl.status].label}</Pill>
      </div>
      <KeyValues items={[
        ["Client", decl.clientName],
        ["Montant", `${nfCad.format(decl.amount)} $`],
        ["Créée le", decl.createdAt],
        ["Échéance", <span key="e" style={{ color: urgent ? C.dangerText : undefined }}>{decl.status === "brouillon" ? dueText(decl.type, decl.dueDate) : decl.dueDate ?? declarationDeadlineText(decl.type)}</span>],
        ...(decl.submittedAt ? [["Soumise le", decl.submittedAt] as [string, string]] : []),
        ...(decl.canafRef ? [["Réf. CANAFE", <span key="r" style={{ fontFamily: "ui-monospace, Menlo, monospace", fontSize: 12.5 }}>{decl.canafRef}</span>] as [string, React.ReactNode]] : []),
        ...(decl.alertRef ? [["Alerte source", decl.alertRef] as [string, string]] : []),
      ]} />

      {decl.status !== "acceptee" && (
        <Section title="Suivi" style={{ marginTop: 28 }}>
          <div style={{ display: "grid", gap: 14 }}>
            {decl.status === "brouillon" && (
              <div><Button size="sm" disabled={busy} onClick={onResume} icon={<FileText style={{ width: 14, height: 14 }} />}>Reprendre le brouillon</Button></div>
            )}
            <Field label="Référence CANAFE" hint="Donnée par le portail après la soumission.">
              <TextInput value={ref} onChange={(e) => setRef(e.target.value)} placeholder="Numéro de référence" style={{ fontFamily: "ui-monospace, Menlo, monospace", fontSize: 13 }} />
            </Field>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {decl.status === "brouillon" && <Button size="sm" variant="primary" disabled={busy} onClick={() => onStatus("soumise", ref)}>Marquer soumise au CANAFE</Button>}
              {decl.status !== "brouillon" && ref !== (decl.canafRef ?? "") && <Button size="sm" disabled={busy} onClick={() => onStatus(decl.status, ref)}>Enregistrer la référence</Button>}
              {(decl.status === "soumise" || decl.status === "rejetee") && <Button size="sm" variant="primary" disabled={busy} onClick={() => onStatus("acceptee", ref)}>Acceptée par le CANAFE</Button>}
              {decl.status === "soumise" && <Button size="sm" variant="ghost" disabled={busy} onClick={() => onStatus("rejetee", ref)}>Rejetée</Button>}
            </div>
          </div>
        </Section>
      )}

      {f && (() => {
        const fields = portalFields(decl, f);
        const missing = fields.filter((x) => x.required && !x.value.trim()).length;
        return (
          <Section title="Pour le portail du CANAFE" style={{ marginTop: 28 }}>
            {decl.status === "brouillon" && (
              <ol style={{ margin: "0 0 14px", padding: 0, listStyle: "none", display: "grid", gap: 8, fontSize: 13.5, lineHeight: 1.55, color: C.t2 }}>
                {[
                  "Connectez-vous au portail de déclaration du CANAFE (FWR).",
                  `Créez une nouvelle déclaration : ${DECL_TYPE_META[decl.type].full}.`,
                  "Copiez chaque information ci-dessous dans le champ du même nom.",
                  "Soumettez, puis saisissez plus haut le numéro de confirmation donné par le portail.",
                ].map((t, i) => (
                  <li key={i} style={{ display: "flex", gap: 12 }}><span style={{ width: 14, flexShrink: 0, fontWeight: 600, color: C.t3 }}>{i + 1}</span><span>{t}</span></li>
                ))}
              </ol>
            )}
            {missing > 0 && (
              <p style={{ margin: "0 0 10px", fontSize: 13.5, color: C.coral }}>
                {missing} information{missing > 1 ? "s manquent" : " manque"}. Reprenez le brouillon pour {missing > 1 ? "les" : "la"} compléter avant de soumettre.
              </p>
            )}
            <div style={{ display: "grid" }}>
              {fields.map((x) => <CopyRow key={x.label} {...x} />)}
            </div>
          </Section>
        );
      })()}
      <p style={{ margin: "28px 0 0", fontSize: 12, color: C.t3 }}>Conservée {RECORD_RETENTION_YEARS} ans (Revenu Québec ; CANAFE : 5 ans). Une déclaration ne peut pas être supprimée.</p>
    </SidePanel>
  );
}

// ──────────────── Signaler un client ────────────────

const MANUAL_TYPES: AlertType[] = ["dot", "ppv", "sanctions", "voyage", "doimv"];

function SignalerPanel({ orders, onSubmit, onClose, busy }: {
  orders: AdminOrder[];
  onSubmit: (input: { type: AlertType; email: string; orderRef: string; amount: number; reason: string }) => void;
  onClose: () => void; busy?: boolean;
}) {
  const [type, setType] = useState<AlertType>("dot");
  const [email, setEmail] = useState("");
  const [orderRef, setOrderRef] = useState("");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");

  // Commande saisie : client et montant remplis d'office.
  const order = useMemo(() => {
    const r = orderRef.trim().toUpperCase();
    return r ? orders.find((o) => o.ref === r) : undefined;
  }, [orderRef, orders]);
  useEffect(() => {
    if (!order) return;
    setEmail(order.clientEmail);
    setAmount(String(order.cad));
  }, [order]);

  const valid = email.trim().includes("@") && reason.trim().length > 10;

  return (
    <SidePanel title="Signaler un client" subtitle="Ouvrir une alerte à partir d'une observation de l'équipe" onClose={onClose} width={580}
      footer={<>
        <Button variant="ghost" onClick={onClose}>Annuler</Button>
        <Button variant="primary" disabled={!valid || busy} icon={<Flag style={{ width: 14, height: 14 }} />}
          onClick={() => onSubmit({ type, email, orderRef: order?.ref ?? "", amount: Number(amount.replace(/\s/g, "").replace(",", ".")) || 0, reason })}>
          Ouvrir l'alerte
        </Button>
      </>}>
      <p style={{ margin: "0 0 6px", fontSize: 12.5, color: C.t3 }}>Type d'alerte</p>
      <RadioList options={MANUAL_TYPES.map((t) => ({ id: t, label: ALERT_TYPE_META[t].label, hint: ALERT_TYPE_META[t].full }))} value={type} onChange={setType} />
      <div style={{ display: "grid", gap: 16, marginTop: 22 }}>
        <div style={two}>
          <Field label="Commande" right={<span style={{ color: C.t3 }}>Facultatif</span>}
            hint={orderRef.trim() && !order ? "Introuvable dans la liste chargée : l'alerte sera liée au client seulement." : undefined}>
            <TextInput value={orderRef} onChange={(e) => setOrderRef(e.target.value)} placeholder="OOB-XXXXXXXX" style={{ textTransform: "uppercase" }} />
          </Field>
          <Field label={req("Courriel du client")}>
            <TextInput type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="client@exemple.com" />
          </Field>
        </div>
        <Field label="Montant en cause (CAD)" right={<span style={{ color: C.t3 }}>Facultatif</span>}>
          <TextInput inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" />
        </Field>
        <Field label={req("Ce qui a été observé")}>
          <TextArea value={reason} onChange={(e) => setReason(e.target.value)} rows={5} placeholder="Faits, dates, montants, documents…" />
        </Field>
      </div>
    </SidePanel>
  );
}

// ──────────────── Détail d'une alerte ────────────────

// ──────────────── Onglet Alertes ────────────────

/** Initiales sur fond teinté (même rendu que le Desk OTC). */
const hueOf = (n: string) => [...n].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);
function Initials({ name, size = 36 }: { name: string; size?: number }) {
  const t = name.split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "?";
  return <span className="cc-av" style={{ width: size, height: size, fontSize: size * 0.36, ["--h" as string]: hueOf(name) }}>{t}</span>;
}

/** Choix segmenté (Actives / Les miennes / Traitées…). */
function Seg<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { id: T; label: string; count?: number }[] }) {
  return (
    <div className="cc-seg" role="group">
      {options.map((o) => (
        <button key={o.id} type="button" aria-pressed={value === o.id} onClick={() => onChange(o.id)}>
          {o.label}{o.count ? <span style={{ marginLeft: 6, opacity: 0.55, fontVariantNumeric: "tabular-nums" }}>{o.count}</span> : null}
        </button>
      ))}
    </div>
  );
}

function AlertesView({ alerts, onOpen, selectedId }: {
  alerts: ComplianceAlert[]; onOpen: (a: ComplianceAlert) => void; selectedId?: string | null;
}) {
  const [filter, setFilter] = useState<"actives" | "miennes" | "traitees">("actives");
  const actives = alerts.filter(isOpen);
  const miennes = actives.filter((a) => a.mine);
  const traitees = alerts.filter((a) => !isOpen(a));
  const list = (filter === "actives" ? actives : filter === "miennes" ? miennes : traitees)
    .slice().sort((x, y) => (x.dueDate ?? "9999").localeCompare(y.dueDate ?? "9999"));

  return (
    <>
      <div className="cc-bar">
        <Seg value={filter} onChange={setFilter} options={[
          { id: "actives", label: "Actives", count: actives.length },
          { id: "miennes", label: "Les miennes", count: miennes.length },
          { id: "traitees", label: "Traitées", count: traitees.length },
        ]} />
        <span style={{ marginLeft: "auto", fontSize: 12.5, color: C.t3 }}>Triées par échéance</span>
      </div>
      {list.length === 0 ? (
        <div className="cc-card" style={{ padding: "36px 24px", textAlign: "center" }}>
          <Shield style={{ width: 22, height: 22, color: C.t3 }} />
          <p style={{ margin: "10px 0 0", fontSize: 15, fontWeight: 500 }}>{filter === "traitees" ? "Aucune alerte traitée" : "Aucune alerte active"}</p>
          {filter !== "traitees" && <p style={{ margin: "4px auto 0", fontSize: 13, color: C.t3, maxWidth: 520 }}>Les opérations sont analysées toutes les 10 minutes : seuil DOIMV, règle des 24 heures, montants juste sous le seuil, fractionnement et paiements de tiers.</p>}
        </div>
      ) : (
        <div className="cc-grid">
          {list.map((a) => {
            const meta = ALERT_TYPE_META[a.type];
            const due = isOpen(a) ? alertDue(a) : null;
            const hot = isOpen(a) && (!!due?.urgent || a.status === "nouveau");
            return (
              <button key={a.id} type="button" className={`ch-tile cc-item${hot ? " hot" : ""}${selectedId === a.id ? " on" : ""}`} onClick={() => onOpen(a)}>
                <span style={{ display: "flex", alignItems: "center", gap: 10, width: "100%" }}>
                  <Initials name={a.clientName} />
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: "block", fontSize: 14.5, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.clientName}</span>
                    <span style={{ display: "block", fontSize: 12, color: C.t3 }}>{a.ref}{a.source === "manuel" ? " · signalée par l'équipe" : ""}</span>
                  </span>
                  <span style={{ fontSize: 16, fontWeight: 600, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{nfCad.format(a.amount)} $</span>
                </span>
                <span className={`cc-tag${meta.critical ? " crit" : ""}`} style={{ marginTop: 16 }}>{meta.label}</span>
                <span className="cc-clamp" style={{ marginTop: 10, fontSize: 13.5, lineHeight: 1.5, color: C.t2 }}>{a.reason}</span>
                <span className="cc-foot">
                  <span style={{ width: 7, height: 7, borderRadius: 9, marginRight: 8, background: hot ? C.coral : isOpen(a) ? C.t3 : C.brand }} />
                  <span style={{ color: hot ? C.coral : C.t2 }}>{isOpen(a) ? (due ? `Échéance ${due.text}` : ALERT_STATUS_META[a.status].label) : `${ALERT_STATUS_META[a.status].label}${a.closedAt ? ` · ${a.closedAt}` : ""}`}</span>
                  <span style={{ marginLeft: "auto", fontSize: 12, color: C.t3 }}>{isOpen(a) && a.assignedTo ? (a.mine ? "Vous" : a.assignedTo.split(/[\s@]/)[0]) : ""}</span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}

// ──────────────── Onglet Déclarations ────────────────

function DeclarationsView({ declarations, onOpen, selectedId }: { declarations: ComplianceDeclaration[]; onOpen: (id: string) => void; selectedId?: string | null }) {
  const [filter, setFilter] = useState<"en_cours" | "terminees">("en_cours");
  const enCours = declarations.filter((d) => d.status === "brouillon" || d.status === "soumise");
  const terminees = declarations.filter((d) => d.status === "acceptee" || d.status === "rejetee");
  const list = filter === "en_cours" ? enCours : terminees;

  return (
    <>
      <div className="cc-bar">
        <Seg value={filter} onChange={setFilter} options={[
          { id: "en_cours", label: "En cours", count: enCours.length },
          { id: "terminees", label: "Terminées", count: terminees.length },
        ]} />
        <span style={{ marginLeft: "auto", fontSize: 12.5, color: C.t3 }}>DOIMV : {DOIMV_DEADLINE_BUSINESS_DAYS} jours ouvrables · DOT : dès que possible · DBT : immédiatement</span>
      </div>
      {list.length === 0 ? (
        <div className="cc-card" style={{ padding: "36px 24px", textAlign: "center" }}>
          <FileText style={{ width: 22, height: 22, color: C.t3 }} />
          <p style={{ margin: "10px 0 0", fontSize: 15, fontWeight: 500 }}>Aucune déclaration ici</p>
          <p style={{ margin: "4px 0 0", fontSize: 13, color: C.t3 }}>Une déclaration se prépare depuis une alerte (« Déclarer au CANAFE »).</p>
        </div>
      ) : (
        <div className="cc-grid">
          {list.map((d) => {
            const days = d.dueDate ? daysUntil(d.dueDate) : null;
            const draft = d.status === "brouillon";
            const urgent = draft && (d.type !== "doimv" || (days !== null && days <= 2));
            // DOIMV : 5 jours ouvrables, soit environ 7 jours de calendrier.
            const left = draft && d.type === "doimv" && days !== null ? Math.max(0, Math.min(1, days / 7)) : null;
            return (
              <button key={d.id} type="button" className={`ch-tile cc-item${urgent ? " hot" : ""}${selectedId === d.id ? " on" : ""}`} onClick={() => onOpen(d.id)}>
                <span style={{ display: "flex", alignItems: "center", gap: 12, width: "100%" }}>
                  <span className="cc-badge">{DECL_TYPE_META[d.type].label}</span>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: "block", fontSize: 14.5, fontWeight: 500 }}>{d.ref}</span>
                    <span style={{ display: "block", fontSize: 12, color: C.t3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{d.clientName}</span>
                  </span>
                  <span style={{ fontSize: 16, fontWeight: 600, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{nfCad.format(d.amount)} $</span>
                </span>
                {left !== null && (
                  <span style={{ display: "block", width: "100%", marginTop: 18 }}>
                    <span style={{ display: "block", height: 6, borderRadius: 9, background: C.l3, overflow: "hidden" }}>
                      <span style={{ display: "block", width: `${(1 - left) * 100}%`, height: "100%", borderRadius: 9, background: urgent ? C.coral : "#ffc94d" }} />
                    </span>
                    <span style={{ display: "block", marginTop: 6, fontSize: 12, color: urgent ? C.coral : C.t3 }}>{days! < 0 ? "Délai dépassé" : days === 0 ? "À soumettre aujourd'hui" : `Encore ${days} j pour la soumettre`}</span>
                  </span>
                )}
                {d.canafRef && <span style={{ marginTop: 14, fontSize: 12, color: C.t3 }}>Réf. CANAFE <span style={{ fontFamily: "ui-monospace, Menlo, monospace", color: C.t2 }}>{d.canafRef}</span></span>}
                <span className="cc-foot">
                  <span style={{ width: 7, height: 7, borderRadius: 9, marginRight: 8, background: d.status === "acceptee" ? C.brand : d.status === "rejetee" || urgent ? C.coral : C.t3 }} />
                  <span style={{ color: urgent ? C.coral : C.t2 }}>{DECL_STATUS_META[d.status].label}</span>
                  <span style={{ marginLeft: "auto", fontSize: 12, color: C.t3 }}>{draft ? dueText(d.type, d.dueDate) : d.submittedAt ? `Soumise le ${d.submittedAt}` : ""}</span>
                </span>
              </button>
            );
          })}
        </div>
      )}
      <p style={{ margin: "16px 0 0", fontSize: 12.5, color: C.t3 }}>Conservation : {RECORD_RETENTION_YEARS} ans. Une déclaration soumise ne se supprime pas.</p>
    </>
  );
}

// ──────────────── Onglet Registre ────────────────

type PeriodId = "tout" | "30j" | "annee" | "anneePrec" | "dates";
const PERIODS: { id: PeriodId; label: string }[] = [
  { id: "tout", label: "Tout" },
  { id: "30j", label: "30 derniers jours" },
  { id: "annee", label: "Cette année" },
  { id: "anneePrec", label: "L'année dernière" },
  { id: "dates", label: "Dates…" },
];

const monthFr = (iso: string) => new Date(iso).toLocaleDateString("fr-CA", { month: "long", year: "numeric" });

function RegistreView({ stats, onExport, busyKind }: {
  stats: RegisterStats | null;
  onExport: (kind: RecordCategoryId, from?: string, to?: string, format?: "pdf" | "detail" | "csv") => void;
  busyKind: RecordCategoryId | null;
}) {
  const [period, setPeriod] = useState<PeriodId>("tout");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const range = (): [string | undefined, string | undefined] => {
    const today = new Date().toISOString().slice(0, 10);
    if (period === "30j") return [new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10), today];
    if (period === "annee") return [`${today.slice(0, 4)}-01-01`, today];
    if (period === "anneePrec") { const y = Number(today.slice(0, 4)) - 1; return [`${y}-01-01`, `${y}-12-31`]; }
    if (period === "dates") return [from || undefined, to || undefined];
    return [undefined, undefined];
  };
  const count = (id: RecordCategoryId): string => {
    if (!stats) return "…";
    const n: Record<RecordCategoryId, number> = {
      operations: stats.operations, identites: stats.identites, entreprises: stats.entreprises_dossiers ?? 0, interac: stats.interac,
      envois: stats.envois, declarations: stats.declarations, alertes: stats.alertes,
    };
    return n[id] == null ? "…" : String(n[id]);
  };
  const detail = (id: RecordCategoryId): string | null => {
    if (!stats) return null;
    if (id === "operations" && stats.operations_1000 != null) return `dont ${stats.operations_1000} de 1 000 $ et plus`;
    if (id === "identites" && stats.identites_ok != null) return `${stats.identites_ok} approuvées`;
    if (id === "entreprises") return `${stats.entreprises_ok ?? 0} approuvées · ${stats.entreprises ?? 0} comptes entreprise`;
    return null;
  };
  const oldest = stats?.plus_ancien ?? null;
  const purge = oldest ? new Date(new Date(oldest).setFullYear(new Date(oldest).getFullYear() + RECORD_RETENTION_YEARS)).toISOString() : null;
  // Dossier de contrôle : tous les registres et la comptabilité de la période dans un seul classeur Excel.
  const [ctlBusy, setCtlBusy] = useState(false);
  const [ctlMsg, setCtlMsg] = useState<string | null>(null);
  const exportControl = async () => {
    const [f, t] = range();
    const fromIso = new Date(`${f ?? "2020-01-01"}T00:00:00`).toISOString();
    const toIso = new Date(new Date(`${t ?? new Date().toISOString().slice(0, 10)}T00:00:00`).getTime() + 86400000).toISOString();
    const label = period === "tout" ? "depuis le début" : period === "anneePrec" ? `année ${f?.slice(0, 4)}` : `du ${f ?? "début"} au ${t ?? "aujourd'hui"}`;
    setCtlBusy(true); setCtlMsg(null);
    try {
      const { downloadControlFile } = await import("@/lib/controlFile");
      const n = await downloadControlFile(fromIso, toIso, label, period === "anneePrec" ? String(f?.slice(0, 4)) : `${f ?? "debut"}_${t ?? "aujourdhui"}`);
      setCtlMsg(`Classeur téléchargé : ${n} opération${n > 1 ? "s" : ""} et tous les registres de la période.`);
      void logAdminAction({ action: "compliance.control_file_export", entityKind: "register", entityId: null, metadata: { from: f ?? null, to: t ?? null, operations: n } });
    } catch (e) {
      setCtlMsg(`Export impossible : ${e instanceof Error ? e.message : "erreur"}`);
    } finally { setCtlBusy(false); }
  };
  const dateInput: React.CSSProperties = { height: 34, padding: "0 10px", borderRadius: 9, border: `1px solid ${C.bds}`, background: "var(--a-inputBg)", color: C.t1, fontSize: 13 };

  return (
    <>
      <div className="cc-bar">
        <span style={{ fontSize: 12.5, color: C.t3 }}>Période exportée</span>
        <Seg value={period} onChange={setPeriod} options={PERIODS} />
        {period === "dates" && (
          <span style={{ display: "inline-flex", gap: 8, alignItems: "center", fontSize: 12.5, color: C.t3 }}>
            <input type="date" aria-label="Du" value={from} onChange={(e) => setFrom(e.target.value)} className="ui-input" style={dateInput} />
            au
            <input type="date" aria-label="Au" value={to} onChange={(e) => setTo(e.target.value)} className="ui-input" style={dateInput} />
          </span>
        )}
      </div>

      {/* Le dossier de contrôle : ce qu'on remet en premier à un vérificateur. */}
      <div className="cc-card" style={{ display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap" }}>
        <span className="cc-badge" style={{ width: 52, height: 52 }}><Download style={{ width: 20, height: 20 }} /></span>
        <div style={{ flex: "1 1 320px", minWidth: 0 }}>
          <p style={{ margin: 0, fontSize: 16, fontWeight: 600, letterSpacing: "-0.01em" }}>Dossier de contrôle (Excel)</p>
          <p style={{ margin: "4px 0 0", fontSize: 12.5, lineHeight: 1.55, color: C.t3, maxWidth: 760 }}>
            Un seul classeur pour la période choisie : opérations, clients, entreprises, Interac, envois, opérations de 10 000 $ et plus,
            alertes, déclarations, journal de l'équipe et comptabilité. À remettre à Revenu Québec, au CANAFE ou au comptable, par un canal sûr.
          </p>
          {ctlMsg && <p style={{ margin: "6px 0 0", fontSize: 12.5, color: C.t2 }}>{ctlMsg}</p>}
        </div>
        <Button variant="primary" disabled={ctlBusy} onClick={() => void exportControl()} icon={<Download style={{ width: 14, height: 14 }} />}>
          {ctlBusy ? "Préparation…" : "Télécharger le classeur"}
        </Button>
      </div>

      <div className="cc-card cc-ex" style={{ marginTop: 14 }}><ExcelFeeds /></div>

      <div style={{ display: "flex", alignItems: "baseline", margin: "28px 0 12px" }}>
        <span style={{ fontSize: 18, fontWeight: 600, letterSpacing: "-0.02em" }}>Chaque registre séparément</span>
        <span style={{ marginLeft: 12, fontSize: 12.5, color: C.t3 }}>{oldest ? `Plus ancienne entrée : ${monthFr(oldest)}${purge ? ` · gardée jusqu'en ${monthFr(purge)}` : ""}` : ""}</span>
      </div>
      <div className="cc-grid">
        {RECORD_CATEGORIES.map((cat) => (
          <div key={cat.id} className="cc-card" style={{ display: "flex", flexDirection: "column" }}>
            <span className="ch-k">{cat.label}</span>
            <span className="ch-big" style={{ marginTop: 10 }}>{count(cat.id)}</span>
            <span style={{ fontSize: 12.5, lineHeight: 1.5, color: C.t3, marginTop: 4 }}>{cat.description}{detail(cat.id) ? ` · ${detail(cat.id)}` : ""}</span>
            <span style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: "auto", paddingTop: 16 }}>
              <Button size="sm" disabled={busyKind !== null} onClick={() => { const [f, t] = range(); onExport(cat.id, f, t, "pdf"); }}
                icon={<Download style={{ width: 14, height: 14 }} />}>{busyKind === cat.id ? "Export…" : "Registre PDF"}</Button>
              <Button size="sm" variant="ghost" disabled={busyKind !== null} title="Une fiche complète par entrée, document à part"
                onClick={() => { const [f, t] = range(); onExport(cat.id, f, t, "detail"); }}>Détail</Button>
              <Button size="sm" variant="ghost" disabled={busyKind !== null} onClick={() => { const [f, t] = range(); onExport(cat.id, f, t, "csv"); }}>CSV</Button>
            </span>
          </div>
        ))}
      </div>
      <p style={{ margin: "16px 0 0", fontSize: 12.5, lineHeight: 1.6, color: C.t3, maxWidth: 760 }}>
        Les données restent en base {RECORD_RETENTION_YEARS} ans au minimum (Revenu Québec ; CANAFE : 5 ans) : une commande payée, une alerte ou une déclaration ne peut pas être supprimée.
        Les photos des pièces d'identité et les documents des entreprises sont gardés avec la fiche du client.
      </p>
    </>
  );
}

// ──────────────── Onglet Programme ────────────────

function ProgrammeView({ checklist, onToggle, onEvidence, busy }: {
  checklist: ChecklistItem[]; onToggle: (id: string) => void; onEvidence: (id: string, evidence: string) => void; busy?: boolean;
}) {
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const total = checklist.length;
  const done = checklist.filter((c) => c.done).length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <>
      <div className="cc-card" style={{ display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap", marginTop: 22 }}>
        <span className="ch-big" style={{ fontSize: 40 }}>{pct} %</span>
        <div style={{ flex: "1 1 280px" }}>
          <div style={{ height: 10, borderRadius: 99, background: C.l3, overflow: "hidden" }}>
            <div style={{ width: `${pct}%`, height: "100%", borderRadius: 99, background: C.brand, transition: "width .3s" }} />
          </div>
          <div style={{ marginTop: 8, fontSize: 12.5, color: C.t3 }}>{done} points prouvés sur {total} · examen indépendant au moins tous les deux ans (LRPCFAT / RRPCFAT)</div>
        </div>
      </div>

      <div className="cc-grid cc-wide" style={{ marginTop: 14 }}>
        {CHECKLIST_CATEGORIES.map((category) => {
          const items = checklist.filter((c) => c.category === category);
          if (!items.length) return null;
          const d = items.filter((i) => i.done).length;
          return (
            <section key={category} className="cc-card">
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <HomeRing value={d / items.length} color={C.brand} size={40} />
                <span style={{ flex: 1, fontSize: 15.5, fontWeight: 600, letterSpacing: "-0.01em" }}>{category}</span>
                <span style={{ fontSize: 13, color: d === items.length ? C.brand : C.t3, fontVariantNumeric: "tabular-nums" }}>{d} / {items.length}</span>
              </div>
              <div style={{ marginTop: 10 }}>
                {items.map((item) => (
                  <div key={item.id} style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "12px 0", borderTop: `1px solid ${C.bds}` }}>
                    <button type="button" role="checkbox" aria-checked={item.done} aria-label={item.done ? "Décocher" : "Cocher"} disabled={busy} onClick={() => onToggle(item.id)} className="ui-btn"
                      style={{
                        width: 20, height: 20, marginTop: 1, borderRadius: 6, flexShrink: 0, cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", padding: 0,
                        background: item.done ? C.brand : "transparent", border: item.done ? "none" : `1.5px solid ${C.bd}`, color: "#fff",
                      }}>{item.done && <Check style={{ width: 12, height: 12 }} strokeWidth={3} />}</button>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ margin: 0, fontSize: 13.5, color: item.done ? C.t3 : C.t1, fontWeight: 500 }}>{item.label}</p>
                      <p style={{ margin: "3px 0 0", fontSize: 12.5, lineHeight: 1.55, color: C.t3 }}>{item.description}</p>
                      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 14, marginTop: 6, fontSize: 12, color: C.t3 }}>
                        {item.frequency && <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><Clock style={{ width: 12, height: 12 }} /> {item.frequency}</span>}
                        {item.dueDate && <span style={{ color: !item.done && daysUntil(item.dueDate) <= 60 ? C.coral : C.t3 }}>Échéance : {item.dueDate}</span>}
                        {item.done && item.doneAt && <span>Fait le {item.doneAt}</span>}
                        {editing !== item.id && (
                          <button type="button" onClick={() => { setEditing(item.id); setDraft(item.evidence ?? ""); }}
                            style={{ all: "unset", cursor: "pointer", color: C.t2, textDecoration: "underline", textUnderlineOffset: 3 }}>
                            {item.evidence ? "Modifier la preuve" : "Ajouter une preuve"}
                          </button>
                        )}
                      </div>
                      {item.evidence && editing !== item.id && (
                        <p style={{ margin: "8px 0 0", padding: "8px 12px", borderRadius: 10, background: C.l2, fontSize: 12.5, lineHeight: 1.55, color: C.t2, whiteSpace: "pre-wrap" }}>{item.evidence}</p>
                      )}
                      {editing === item.id && (
                        <div style={{ display: "grid", gap: 8, marginTop: 10 }}>
                          <TextArea value={draft} onChange={(e) => setDraft(e.target.value)} rows={2} placeholder="Document, date, lien vers le fichier…" autoFocus />
                          <div style={{ display: "flex", gap: 6 }}>
                            <Button size="sm" variant="primary" disabled={busy} onClick={() => { onEvidence(item.id, draft); setEditing(null); }}>Enregistrer</Button>
                            <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>Annuler</Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}

// ──────────────── Onglet À faire ────────────────

interface Todo { key: string; date?: string; title: string; sub: string; who?: string; onClick: () => void }
const monthShort = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString("fr-CA", { month: "short" }).replace(".", "");

/** Tout ce qui attend le responsable conformité, de l'échéance la plus proche à la plus lointaine. */
function buildTodos(alerts: ComplianceAlert[], declarations: ComplianceDeclaration[], checklist: ChecklistItem[],
  open: { alert: (a: ComplianceAlert) => void; decl: (id: string) => void; programme: () => void }): Todo[] {
  const todos: Todo[] = [
    ...alerts.filter(isOpen).map((a) => ({
      key: a.id, date: a.dueDate,
      title: `${ALERT_TYPE_META[a.type].label} · ${a.clientName}`,
      sub: `${nfCad.format(a.amount)} $ · ${a.dueDate ? "déclaration à soumettre" : "alerte à examiner"} · ${a.ref}`,
      who: a.assignedTo ? (a.mine ? "Vous" : a.assignedTo.split(/[\s@]/)[0]) : undefined,
      onClick: () => open.alert(a),
    })),
    ...declarations.filter((d) => d.status === "brouillon").map((d) => ({
      key: d.id, date: d.dueDate,
      title: `Brouillon ${DECL_TYPE_META[d.type].label} · ${d.clientName}`,
      sub: `${nfCad.format(d.amount)} $ · à soumettre au CANAFE · ${d.ref}`,
      onClick: () => open.decl(d.id),
    })),
    // Programme : seulement ce qui tombe dans les 4 prochains mois (ou en retard).
    ...checklist.filter((c) => !c.done && c.dueDate && daysUntil(c.dueDate) <= 120).map((c) => ({
      key: c.id, date: c.dueDate,
      title: c.label,
      sub: `Programme de conformité${c.frequency ? ` · ${c.frequency.toLowerCase()}` : ""}`,
      onClick: open.programme,
    })),
  ];
  return todos.sort((a, b) => (a.date ?? "9999").localeCompare(b.date ?? "9999"));
}

const SANCTION_SOURCE: Record<SanctionListStatus["source"], string> = { canada: "Canada", onu: "ONU", ofac_wallets: "adresses de portefeuille" };
const nf0 = new Intl.NumberFormat("fr-CA");

/** Ce que les contrôles automatiques vérifient, et quand les listes de sanctions ont été lues. */
function Watch({ lists }: { lists: SanctionListStatus[] | null }) {
  const failed = (lists ?? []).filter((l) => !l.ok);
  const last = (lists ?? []).map((l) => l.checkedAt).sort().pop();
  return (
    <p style={{ margin: "20px 0 0", fontSize: 13.5, lineHeight: 1.6, color: C.t2, maxWidth: 880 }}>
      Toutes les 10 minutes, Ooble vérifie les seuils du CANAFE, la règle des 24 heures, le fractionnement, les paiements de tiers, les comptes récents et les hausses brusques
      {lists?.length ? <>, et compare chaque client et chaque portefeuille aux listes de sanctions lues le <b style={{ color: C.t1, fontWeight: 500 }}>{new Date(last!).toLocaleDateString("fr-CA", { day: "numeric", month: "short" })}</b> ({lists.filter((l) => l.ok).map((l) => `${SANCTION_SOURCE[l.source]} ${nf0.format(l.entries)}`).join(", ")})</> : null}.
      {failed.length > 0 && <span style={{ color: C.coral }}> La liste {failed.map((l) => SANCTION_SOURCE[l.source]).join(", ")} n'a pas pu être téléchargée : la version précédente reste utilisée.</span>}
    </p>
  );
}

/** Les 4 prochains mois : une frise avec un point par échéance (la plus proche en corail). */
function TodoTimeline({ todos }: { todos: Todo[] }) {
  const span = 120;
  const items = todos.filter((t) => t.date && daysUntil(t.date) <= span).slice(0, 8);
  const now = new Date();
  const months = Array.from({ length: 5 }, (_, i) => new Date(now.getFullYear(), now.getMonth() + i, 1));
  const pos = (d: number) => Math.max(0, Math.min(1, d / span));
  const monthPos = (m: Date) => pos((m.getTime() - now.getTime()) / 86400000);
  return (
    <div className="cc-card">
      <div style={{ display: "flex", alignItems: "center" }}>
        <span className="ch-k">Les 4 prochains mois</span>
        <span style={{ marginLeft: "auto", fontSize: 12, color: C.t3 }}>{items.length} échéance{items.length > 1 ? "s" : ""}</span>
      </div>
      <div style={{ position: "relative", height: 132, marginTop: 10 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 64, height: 2, background: C.l3 }} />
        {months.map((m, i) => {
          const x = monthPos(m);
          if (i > 0 && x >= 1) return null;
          return (
            <span key={i} style={{ position: "absolute", left: `${i === 0 ? 0 : x * 100}%`, top: 76, fontSize: 11.5, color: C.t3, textTransform: "capitalize" }}>
              {i === 0 ? "Aujourd'hui" : m.toLocaleDateString("fr-CA", { month: "short" }).replace(".", "")}
            </span>
          );
        })}
        {items.map((t, i) => {
          const d = daysUntil(t.date!);
          const x = pos(Math.max(0, d));
          const right = x > 0.7;
          const up = i % 2 === 0;
          const col = d < 0 ? C.coral : d <= 7 ? "#ffc94d" : C.t3;
          return (
            <button key={t.key} type="button" onClick={t.onClick} title={t.title}
              style={{ all: "unset", cursor: "pointer", position: "absolute", left: `${x * 100}%`, top: 0, height: "100%" }}>
              <span style={{ position: "absolute", left: -7, top: 58, width: 14, height: 14, borderRadius: 99, background: col, boxShadow: `0 0 0 4px ${C.l1}` }} />
              <span style={{ position: "absolute", top: up ? 6 : 96, ...(right ? { right: -10 } : { left: -10 }), whiteSpace: "nowrap", padding: "6px 10px", borderRadius: 10,
                background: d < 0 ? C.coral : C.l2, color: d < 0 ? "#fff" : C.t1, fontSize: 12, fontFamily: FONT, maxWidth: 280, overflow: "hidden", textOverflow: "ellipsis" }}>
                <b style={{ fontWeight: 600 }}>{t.title.split(" · ")[0]}</b> · {d < 0 ? `${-d} j de retard` : d === 0 ? "aujourd'hui" : `dans ${d} j`}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function TodoView({ todos }: { todos: Todo[] }) {
  const groups: { id: string; label: string; color: string; items: Todo[] }[] = [
    { id: "late", label: "En retard", color: C.coral, items: todos.filter((t) => t.date && daysUntil(t.date) < 0) },
    { id: "week", label: "Cette semaine", color: "#ffc94d", items: todos.filter((t) => t.date && daysUntil(t.date) >= 0 && daysUntil(t.date) <= 7) },
    { id: "later", label: "Plus tard", color: C.t3, items: todos.filter((t) => t.date && daysUntil(t.date) > 7) },
    { id: "none", label: "Sans échéance légale", color: C.t3, items: todos.filter((t) => !t.date) },
  ];
  if (!todos.length) {
    return (
      <div className="cc-card" style={{ padding: "36px 24px", textAlign: "center", marginTop: 4 }}>
        <Shield style={{ width: 22, height: 22, color: C.t3 }} />
        <p style={{ margin: "10px 0 0", fontSize: 15, fontWeight: 500 }}>Rien à faire</p>
        <p style={{ margin: "4px 0 0", fontSize: 13, color: C.t3 }}>Aucune alerte ouverte, aucun brouillon, aucune échéance du programme dans les quatre prochains mois.</p>
      </div>
    );
  }
  return (
    <>
      <TodoTimeline todos={todos} />
      <div className="cc-cols">
        {groups.filter((g) => g.items.length).map((g) => (
          <section key={g.id}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "0 0 10px", fontSize: 14, fontWeight: 500 }}>
              <span style={{ width: 8, height: 8, borderRadius: 9, background: g.color }} />{g.label}
              <span style={{ color: C.t3, fontWeight: 400, fontVariantNumeric: "tabular-nums" }}>{g.items.length}</span>
            </div>
            <div style={{ display: "grid", gap: 10 }}>
              {g.items.map((t) => {
                const d = t.date ? daysUntil(t.date) : null;
                return (
                  <button key={t.key} type="button" className="ch-tile" onClick={t.onClick} style={{ minHeight: 0, padding: "14px 16px" }}>
                    <span style={{ display: "flex", gap: 12, alignItems: "baseline", width: "100%" }}>
                      <span style={{ flex: 1, minWidth: 0, fontSize: 14, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.title}</span>
                      {t.date && <span style={{ fontSize: 12, color: g.id === "late" ? C.coral : C.t3, whiteSpace: "nowrap" }}>{Number(t.date.slice(8, 10))} {monthShort(t.date)}</span>}
                    </span>
                    <span style={{ display: "block", marginTop: 4, fontSize: 12.5, color: C.t3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", width: "100%" }}>
                      {t.sub}{d !== null && <span style={{ color: g.id === "late" ? C.coral : C.t3 }}> · {d < 0 ? `${-d} j de retard` : d === 0 ? "aujourd'hui" : `dans ${d} j`}</span>}
                    </span>
                    {t.who && <span style={{ marginTop: 8, fontSize: 12, color: C.t2 }}>Suivi : {t.who}</span>}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}

// ──────────────── Panneau principal ────────────────

type ComplianceTab = "accueil" | "afaire" | "alertes" | "declarations" | "dossiers" | "programme" | "rq";

// ──────────────── Accueil : la liste dans l'ordre et une tuile par section ────────────────

const HOME_CSS = `
.ch-tiles { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 14px; margin-top: 4px; }
.ch-tile { all: unset; box-sizing: border-box; cursor: pointer; background: ${C.l1}; border-radius: 22px; padding: 18px 20px; min-height: 150px; display: flex; flex-direction: column; font-family: ${FONT}; color: ${C.t1};
  transition: transform .3s cubic-bezier(.22,1,.36,1), box-shadow .3s; }
.ch-tile:hover { transform: translateY(-3px); box-shadow: ${C.shadowHeavy}; }
.ch-tile:focus-visible { outline: 2px solid ${C.accent}; outline-offset: 3px; }
.dark .ch-tile.hot { box-shadow: inset 0 0 0 1.5px color-mix(in srgb, ${C.coral} 45%, transparent); }
.ch-k { font-size: 11px; letter-spacing: .14em; text-transform: uppercase; font-weight: 500; color: ${C.t3}; }
.ch-big { font-size: 34px; font-weight: 600; letter-spacing: -0.04em; font-variant-numeric: tabular-nums; line-height: 1.1; }
.ch-row { all: unset; box-sizing: border-box; cursor: pointer; width: 100%; display: flex; align-items: center; gap: 14px; padding: 11px 0; font-family: ${FONT}; }
.ch-row + .ch-row { border-top: 1px solid ${C.bds}; }
@media (prefers-reduced-motion: reduce) { .ch-tile { transition: none; } }
.cc-card { background: ${C.l1}; border-radius: 22px; padding: 18px 20px; min-width: 0; }
.cc-bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin: 22px 0 14px; }
.cc-seg { display: flex; gap: 4px; padding: 4px; border-radius: 13px; background: ${C.l2}; flex-wrap: wrap; }
.cc-seg button { height: 32px; padding: 0 14px; border-radius: 10px; border: none; background: none; font: inherit; font-family: ${FONT}; font-size: 13px; color: ${C.t2}; cursor: pointer; }
.cc-seg button[aria-pressed="true"] { background: ${C.l1}; color: ${C.t1}; box-shadow: ${C.shadowSoft}; }
.cc-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 14px; }
.cc-grid.cc-wide { grid-template-columns: repeat(auto-fill, minmax(420px, 1fr)); }
@media (max-width: 520px) { .cc-grid.cc-wide { grid-template-columns: minmax(0, 1fr); } }
.cc-cols { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 14px; margin-top: 18px; align-items: start; }
.cc-item { min-height: 0; align-items: flex-start; }
.cc-ex > *, .cc-ex > * > :first-child { margin-top: 0 !important; padding-top: 0 !important; border-top: none !important; }
.cc-item.on { box-shadow: inset 0 0 0 1.5px ${C.accent}; }
.cc-av { border-radius: 99px; flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center; font-weight: 600; background: hsl(var(--h) 55% 92%); color: hsl(var(--h) 45% 30%); }
.dark .cc-av { background: hsl(var(--h) 30% 24%); color: hsl(var(--h) 45% 80%); }
.cc-tag { display: inline-flex; align-items: center; height: 24px; padding: 0 10px; border-radius: 8px; font-size: 11.5px; font-weight: 600; letter-spacing: .02em; text-transform: uppercase; background: ${C.l2}; color: ${C.t2}; }
.cc-tag.crit { background: color-mix(in srgb, ${C.coral} 16%, transparent); color: ${C.coral}; }
.cc-badge { width: 48px; height: 48px; border-radius: 15px; flex-shrink: 0; background: #ffc94d; color: #14110f; display: inline-flex; align-items: center; justify-content: center; font-size: 11.5px; font-weight: 700; letter-spacing: .02em; text-transform: uppercase; }
.cc-clamp { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.cc-foot { display: flex; align-items: center; width: 100%; margin-top: 16px; padding-top: 13px; border-top: 1px solid ${C.bds}; font-size: 13px; }
.hz-stat { display: grid; grid-template-columns: 1fr auto; gap: 4px 12px; align-items: baseline; }
.hz-stat b { font-size: 24px; font-weight: 600; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; text-align: right; }
.hz-stat span { font-size: 13px; color: ${C.t2}; }
`;

/** Chiffres empilés dans la carte à côté du bandeau jaune. */
function HeroStats({ title, rows }: { title: string; rows: [string, React.ReactNode, string?][] }) {
  return (
    <div>
      <span className="ch-k">{title}</span>
      <div className="hz-stat" style={{ marginTop: 12 }}>
        {rows.map(([k, v, col]) => <span key={k} style={{ display: "contents" }}><span>{k}</span><b style={{ color: col ?? C.t1 }}>{v}</b></span>)}
      </div>
    </div>
  );
}

/** Anneau de progression (programme, score). */
function HomeRing({ value, color, size = 52, label }: { value: number; color: string; size?: number; label?: string }) {
  const r = size / 2 - 5, c = 2 * Math.PI * r;
  return (
    <span style={{ position: "relative", width: size, height: size, flexShrink: 0, display: "inline-block" }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)", display: "block" }} aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={C.l3} strokeWidth={5} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" strokeDasharray={`${c * Math.max(0, Math.min(1, value))} ${c}`} />
      </svg>
      {label && <span style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{label}</span>}
    </span>
  );
}

/** Les 4 premières choses à faire, numérotées, dans la carte à côté du bandeau jaune. */
function HomeTodo({ todos, onAll }: { todos: Todo[]; onAll: () => void }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <div style={{ display: "flex", alignItems: "center", marginBottom: 4 }}>
        <span className="ch-k">À faire, dans l'ordre</span>
        <span style={{ marginLeft: "auto", fontSize: 12, color: C.t3 }}>Oli propose, l'équipe décide</span>
      </div>
      {todos.length === 0 ? (
        <p style={{ margin: "18px 0 0", fontSize: 14, color: C.t2 }}>Rien à faire : aucune alerte ouverte, aucun brouillon, aucune échéance proche.</p>
      ) : todos.slice(0, 4).map((t, i) => {
        const d = t.date ? daysUntil(t.date) : null;
        return (
          <button key={t.key} type="button" className="ch-row" onClick={t.onClick}>
            <span style={{ width: 26, height: 26, borderRadius: 99, flexShrink: 0, border: `1.5px solid ${C.l3}`, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 12, color: C.t2 }}>{i + 1}</span>
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ display: "block", fontSize: 14, fontWeight: 500, color: C.t1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.title}</span>
              <span style={{ display: "block", fontSize: 12, color: C.t3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.sub}</span>
            </span>
            {d !== null && <span style={{ fontSize: 12.5, fontWeight: 500, flexShrink: 0, color: d < 0 ? C.coral : d <= 7 ? C.t1 : C.t3 }}>{d < 0 ? `En retard · ${-d} j` : d === 0 ? "Aujourd'hui" : `Dans ${d} j`}</span>}
          </button>
        );
      })}
      {todos.length > 4 && <button type="button" onClick={onAll} style={{ all: "unset", cursor: "pointer", marginTop: "auto", paddingTop: 10, fontSize: 13, color: C.t2, textDecoration: "underline", textUnderlineOffset: 3 }}>Voir les {todos.length} choses à faire</button>}
    </div>
  );
}

/** Une tuile par section, avec son petit visuel. */
function HomeTiles({ todos, alerts, declarations, checklist, stats, onTab }: {
  todos: Todo[]; alerts: ComplianceAlert[]; declarations: ComplianceDeclaration[]; checklist: ChecklistItem[]; stats: RegisterStats | null; onTab: (t: ComplianceTab) => void;
}) {
  const late = todos.filter((t) => t.date && daysUntil(t.date) < 0).length;
  const open = alerts.filter(isOpen);
  const drafts = declarations.filter((d) => d.status === "brouillon");
  const next = drafts.map((d) => d.dueDate).filter(Boolean).sort()[0] as string | undefined;
  const nextDays = next ? daysUntil(next) : null;
  const done = checklist.filter((c) => c.done).length;
  const pct = checklist.length ? done / checklist.length : 0;
  const weeks = Array.from({ length: 7 }, (_, i) => todos.filter((t) => t.date && Math.floor(Math.max(0, daysUntil(t.date)) / 7) === i).length);
  const peak = Math.max(1, ...weeks);
  const entries = stats ? [stats.operations, stats.identites, stats.entreprises_dossiers, stats.declarations, stats.alertes].reduce((t, v) => t + (Number(v) || 0), 0) : null;
  const tile = (id: ComplianceTab, label: string, body: React.ReactNode, viz: React.ReactNode, hot = false) => (
    <button key={id} type="button" className={`ch-tile${hot ? " hot" : ""}`} onClick={() => onTab(id)}>
      <span style={{ display: "flex", alignItems: "center" }}><span className="ch-k">{label}</span><span style={{ marginLeft: "auto", color: C.t3 }}>→</span></span>
      <span style={{ display: "flex", alignItems: "flex-end", gap: 12, marginTop: "auto", paddingTop: 18 }}>
        <span style={{ flex: 1, minWidth: 0 }}>{body}</span>{viz}
      </span>
    </button>
  );
  return (
    <div className="ch-tiles">
      {tile("afaire", "À faire",
        <><span className="ch-big">{todos.length}</span><span style={{ display: "block", fontSize: 12.5, color: late ? C.coral : C.t3 }}>{late ? `${late} en retard` : "rien en retard"}</span></>,
        <span style={{ display: "flex", gap: 4, alignItems: "flex-end", height: 40 }} aria-hidden>{weeks.map((v, i) => <span key={i} style={{ width: 9, height: 5 + (v / peak) * 34, borderRadius: 3, background: i === 0 && v ? C.coral : C.l3 }} />)}</span>, late > 0)}
      {tile("alertes", "Alertes",
        <><span className="ch-big">{open.length} <span style={{ fontSize: 15, color: C.t3, fontWeight: 500 }}>ouverte{open.length > 1 ? "s" : ""}</span></span><span style={{ display: "block", fontSize: 12.5, color: C.t3 }}>{open.filter((a) => a.mine).length} prise{open.filter((a) => a.mine).length > 1 ? "s" : ""} en charge par vous</span></>,
        <HomeRing value={open.length ? Math.min(1, open.length / 5) : 0} color={open.length ? C.coral : C.brand} label={String(open.length)} />)}
      {tile("declarations", "Déclarations",
        <><span className="ch-big">{drafts.length} <span style={{ fontSize: 15, color: C.t3, fontWeight: 500 }}>à envoyer</span></span><span style={{ display: "block", fontSize: 12.5, color: C.t3 }}>{declarations.filter((d) => d.status === "soumise" || d.status === "acceptee").length} soumise{declarations.length > 1 ? "s" : ""} au CANAFE</span></>,
        nextDays !== null ? <span style={{ width: 52, height: 52, borderRadius: 16, background: "#ffc94d", color: "#14110f", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 13 }}>{nextDays < 0 ? "retard" : `${nextDays} j`}</span> : null)}
      {tile("dossiers", "Registre",
        <><span className="ch-big">{entries === null ? "…" : nf0.format(entries)}</span><span style={{ display: "block", fontSize: 12.5, color: C.t3 }}>entrées · conservées 6 ans</span></>,
        <span style={{ display: "grid", gridTemplateColumns: "repeat(6, 8px)", gap: 3 }} aria-hidden>{Array.from({ length: 24 }, (_, i) => <span key={i} style={{ width: 8, height: 8, borderRadius: 2, background: C.brand, opacity: 0.25 + (i / 24) * 0.75 }} />)}</span>)}
      {tile("rq", "Revenu Québec",
        <><span style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.03em" }}>Registres ESM</span><span style={{ display: "block", fontSize: 12.5, color: C.t3 }}>personnel, cocontractants, documents transmis</span></>,
        <span style={{ fontSize: 12, fontWeight: 600, color: C.brand }}>● Permis</span>)}
      {tile("programme", "Programme",
        <><span className="ch-big">{Math.round(pct * 100)} %</span><span style={{ display: "block", fontSize: 12.5, color: C.t3 }}>{done} point{done > 1 ? "s" : ""} prouvé{done > 1 ? "s" : ""} sur {checklist.length}</span></>,
        <HomeRing value={pct} color={C.brand} />)}
    </div>
  );
}
type Overlay = null | "alert" | "declarer" | "decl-detail" | "signaler";

const CompliancePanel = ({ orders, onOpenOrder, onShowClient }: { orders: AdminOrder[]; onOpenOrder?: (id: string) => void; onShowClient?: (id: string) => void }) => {
  const { user } = useAuth();
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [tab, setTab] = useState<ComplianceTab>("accueil");
  // Dernier état connu affiché tout de suite (mémoire de la session), mis à jour ensuite.
  type Lists = { a: ComplianceAlert[]; d: ComplianceDeclaration[]; c: ChecklistItem[] };
  const cached = peek<Lists>("cmp")?.value;
  const [alerts, setAlerts] = useState<ComplianceAlert[]>(cached?.a ?? []);
  const [declarations, setDeclarations] = useState<ComplianceDeclaration[]>(cached?.d ?? []);
  const [checklist, setChecklist] = useState<ChecklistItem[]>(cached?.c ?? []);
  const [stats, setStats] = useState<RegisterStats | null>(peek<RegisterStats>("cmp.stats")?.value ?? null);
  const [sanctionLists, setSanctionLists] = useState<SanctionListStatus[] | null>(peek<SanctionListStatus[]>("cmp.sanctions")?.value ?? null);
  const [loaded, setLoaded] = useState(!!cached);
  const [busy, setBusy] = useState(false);
  const [exporting, setExporting] = useState<RecordCategoryId | null>(null);
  const [selectedAlertId, setSelectedAlertId] = useState<string | null>(null);
  const [selectedDeclId, setSelectedDeclId] = useState<string | null>(null);
  /** Brouillon repris : on met à jour la même déclaration. */
  const [editingDeclId, setEditingDeclId] = useState<string | null>(null);
  const [declForm, setDeclForm] = useState<DeclarationFormData | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!successMsg) return;
    const t = setTimeout(() => setSuccessMsg(null), 4000);
    return () => clearTimeout(t);
  }, [successMsg]);

  const load = useCallback(async () => {
    try {
      const { a, d, c } = await fetchCached<Lists>("cmp", async () => {
        const [a, d, c] = await Promise.all([fetchAlerts(), fetchDeclarations(), fetchChecklist()]);
        return { a, d, c };
      });
      setAlerts(a); setDeclarations(d); setChecklist(c);
    } catch (e) {
      setErrorMsg(`Chargement impossible : ${(e as Error).message}`);
    } finally {
      setLoaded(true);
    }
    fetchCached("cmp.stats", fetchRegisterStats).then(setStats).catch(() => setStats(null));
    fetchCached("cmp.sanctions", fetchSanctionStatus).then(setSanctionLists).catch(() => setSanctionLists([]));
  }, []);
  useEffect(() => { if (loaded) put<Lists>("cmp", { a: alerts, d: declarations, c: checklist }); }, [alerts, declarations, checklist, loaded]);

  useEffect(() => { void load(); }, [load]);
  // En direct : une nouvelle alerte de l'analyse, une alerte prise ou fermée par un collègue.
  useEffect(() => {
    let timer: number | undefined;
    const ch = supabase.channel("admin-compliance")
      .on("postgres_changes", { event: "*", schema: "public", table: "compliance_alerts" }, () => {
        window.clearTimeout(timer);
        timer = window.setTimeout(() => { fetchAlerts().then(setAlerts).catch(() => undefined); }, 400);
      })
      .subscribe();
    return () => { window.clearTimeout(timer); void supabase.removeChannel(ch); };
  }, []);

  /** Exécute une action en base, avec message d'erreur clair. */
  const act = async (fn: () => Promise<void>) => {
    setBusy(true); setErrorMsg(null);
    try { await fn(); } catch (e) { setErrorMsg((e as Error).message); } finally { setBusy(false); }
  };

  const activeAlerts = alerts.filter(isOpen).length;
  const pendingDecl = declarations.filter((d) => d.status === "brouillon" || d.status === "soumise").length;

  // Prochaine échéance DOIMV : alerte ouverte ou brouillon.
  const nextDeadline = useMemo(() => {
    const dates = [
      ...alerts.filter((a) => isOpen(a) && a.dueDate).map((a) => a.dueDate!),
      ...declarations.filter((d) => d.status === "brouillon" && d.dueDate).map((d) => d.dueDate!),
    ].sort();
    return dates[0] ?? null;
  }, [alerts, declarations]);

  const closeAll = () => {
    setOverlay(null); setSelectedAlertId(null); setSelectedDeclId(null); setEditingDeclId(null); setDeclForm(null);
  };

  const prendreEnCharge = (id: string) => act(async () => {
    const previous = alerts.find((a) => a.id === id) ?? null;
    await takeAlert(id);
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, status: "en_cours", assignedTo: user?.name || user?.email || "Vous", mine: true } : a)));
    setSuccessMsg("Alerte prise en charge. Vous en êtes responsable.");
    void logAdminAction({
      action: "compliance.take_charge",
      entityKind: "compliance_case",
      entityId: id,
      before: previous ? { status: previous.status } : null,
      after: { status: "en_cours" },
      metadata: { alert_ref: previous?.ref ?? null, alert_type: previous?.type ?? null, client_email: previous?.clientEmail ?? null },
    });
  });

  const submitClasser = (reason: string, notes: string) => {
    const id = selectedAlertId;
    if (!id) return;
    return act(async () => {
      const previous = alerts.find((a) => a.id === id) ?? null;
      await classifyAlert(id, reason, notes);
      setAlerts((prev) => prev.map((a) => (a.id === id
        ? { ...a, status: "classe", classification: reason, notes, closedAt: new Date().toISOString().slice(0, 10) } : a)));
      void logAdminAction({
        action: "compliance.classify",
        entityKind: "compliance_case",
        entityId: id,
        before: previous ? { status: previous.status } : null,
        after: { status: "classe" },
        metadata: { alert_ref: previous?.ref ?? null, reason, notes: notes || null, alert_type: previous?.type ?? null },
      });
      closeAll(); setTab("alertes");
      setSuccessMsg("Alerte classée sans suite.");
    });
  };

  const openDeclarer = (id: string) => {
    const a = alerts.find((x) => x.id === id);
    if (!a) return;
    const order = a.orderId ? orders.find((o) => o.id === a.orderId) : undefined;
    setSelectedAlertId(id); setEditingDeclId(null);
    setDeclForm(initialDeclarationForm(a, order)); setOverlay("declarer");
    // Ce que le client a déclaré à sa vérification d'identité complète le formulaire (sans écraser une saisie).
    if (a.userId) {
      void fetchKycIdentity(a.userId).then((k) => {
        if (!k) return;
        const provinceCode = PROVINCES.find((p) => p.code === k.province)?.code ?? k.province;
        setDeclForm((f) => f && ({
          ...f,
          clientDob: f.clientDob || k.birthDate,
          clientAddress: f.clientAddress || k.addressLine,
          clientCity: f.clientCity || k.city,
          clientProvince: f.clientProvince || provinceCode,
          clientPostalCode: f.clientPostalCode || k.postalCode,
          clientOccupation: f.clientOccupation || k.occupation,
          clientIdType: f.clientIdType || ((ID_TYPES as readonly string[]).includes(k.docType) ? k.docType : ""),
        }));
      });
    }
  };

  const resumeDraft = () => {
    const d = declarations.find((x) => x.id === selectedDeclId);
    if (!d?.formData) return;
    setEditingDeclId(d.id); setSelectedAlertId(d.alertId ?? null);
    setDeclForm(d.formData); setOverlay("declarer");
  };

  const submitDeclaration = (asBrouillon: boolean, canafeRef: string) => {
    if (!declForm) return;
    const alert = selectedAlertId ? alerts.find((a) => a.id === selectedAlertId) : undefined;
    const existing = editingDeclId ? declarations.find((d) => d.id === editingDeclId) : undefined;
    // Échéance légale : DOIMV = 5 jours ouvrables après la réception ; DBT = aujourd'hui ; DOT = dès que possible.
    const dueDate = declForm.type === "doimv"
      ? alert?.dueDate ?? addBusinessDays(declForm.operationDate || new Date().toISOString(), DOIMV_DEADLINE_BUSINESS_DAYS)
      : declForm.type === "dbt" ? new Date().toISOString().slice(0, 10) : undefined;
    const status: DeclarationStatus = asBrouillon ? "brouillon" : "soumise";

    return act(async () => {
      const saved = await saveDeclaration({
        id: existing?.id, alertId: alert?.id, userId: alert?.userId,
        form: declForm, status, dueDate, canafeRef,
      });
      setDeclarations((prev) => [saved, ...prev.filter((d) => d.id !== saved.id)]);
      if (!asBrouillon && alert && alert.status !== "declare") {
        await markAlertDeclared(alert.id);
        setAlerts((prev) => prev.map((a) => (a.id === alert.id ? { ...a, status: "declare" } : a)));
      }
      void logAdminAction({
        action: asBrouillon ? "compliance.declaration_draft" : "compliance.declaration_submit",
        entityKind: "compliance_declaration",
        entityId: saved.id,
        after: { ref: saved.ref, type: saved.type, amount: saved.amount, dueDate: saved.dueDate ?? null, status: saved.status, canafe_ref: saved.canafRef ?? null },
        metadata: { alert_ref: alert?.ref ?? null, client_name: saved.clientName },
      });
      closeAll(); setTab("declarations");
      setSuccessMsg(asBrouillon ? `Brouillon ${saved.ref} enregistré.` : `Déclaration ${saved.ref} marquée comme soumise au CANAFE.`);
    });
  };

  const changeDeclStatus = (status: DeclarationStatus, canafeRef?: string) => {
    const d = declarations.find((x) => x.id === selectedDeclId);
    if (!d) return;
    return act(async () => {
      const saved = await updateDeclarationStatus(d.id, status, canafeRef);
      setDeclarations((prev) => prev.map((x) => (x.id === saved.id ? saved : x)));
      if (status === "soumise" && d.alertId) {
        const alert = alerts.find((a) => a.id === d.alertId);
        if (alert && alert.status !== "declare") {
          await markAlertDeclared(alert.id);
          setAlerts((prev) => prev.map((a) => (a.id === alert.id ? { ...a, status: "declare" } : a)));
        }
      }
      void logAdminAction({
        action: "compliance.declaration_status",
        entityKind: "compliance_declaration",
        entityId: d.id,
        before: { status: d.status, canafe_ref: d.canafRef ?? null },
        after: { status: saved.status, canafe_ref: saved.canafRef ?? null },
        metadata: { ref: d.ref },
      });
      setSuccessMsg(`Déclaration ${d.ref} : ${DECL_STATUS_META[saved.status].label.toLowerCase()}.`);
    });
  };

  const scan = () => act(async () => {
    const n = await runScan();
    await load();
    setSuccessMsg(n > 0 ? `${n} nouvelle${n > 1 ? "s" : ""} alerte${n > 1 ? "s" : ""}.` : "Analyse terminée : aucune nouvelle alerte.");
  });

  const submitSignaler = (input: { type: AlertType; email: string; orderRef: string; amount: number; reason: string }) =>
    act(async () => {
      const client = await findClientByEmail(input.email);
      if (!client) throw new Error(`Aucun client avec le courriel ${input.email}.`);
      const order = input.orderRef ? orders.find((o) => o.ref === input.orderRef) : undefined;
      const created = await createManualAlert({
        type: input.type, userId: client.id, orderId: order?.id ?? null, amount: input.amount, reason: input.reason.trim(),
      });
      setAlerts((prev) => [created, ...prev]);
      void logAdminAction({
        action: "compliance.alert_create",
        entityKind: "compliance_case",
        entityId: created.id,
        after: { ref: created.ref, type: created.type, amount: created.amount },
        metadata: { client_email: client.email, order_ref: order?.ref ?? null },
      });
      closeAll(); setTab("alertes");
      setSuccessMsg(`Alerte ${created.ref} ouverte et prise en charge.`);
    });

  const exportRegister = async (kind: RecordCategoryId, from?: string, to?: string, format: "pdf" | "detail" | "csv" = "pdf") => {
    setExporting(kind); setErrorMsg(null);
    try {
      const n = await downloadRegister(kind, from, to, format);
      setSuccessMsg(n > 0 ? `${n} ligne${n > 1 ? "s" : ""} exportée${n > 1 ? "s" : ""}.` : "Aucune donnée sur cette période.");
      void logAdminAction({ action: "compliance.register_export", entityKind: "compliance_register", metadata: { kind, format, from: from ?? null, to: to ?? null, rows: n } });
    } catch (e) {
      setErrorMsg(`Export impossible : ${(e as Error).message}`);
    } finally {
      setExporting(null);
    }
  };

  const toggleChecklist = (id: string) => act(async () => {
    const item = checklist.find((c) => c.id === id);
    if (!item) return;
    await setChecklistItem(id, { done: !item.done });
    setChecklist((prev) => prev.map((c) => (c.id === id
      ? { ...c, done: !c.done, doneAt: !c.done ? new Date().toISOString().slice(0, 10) : undefined } : c)));
    void logAdminAction({ action: "compliance.program_toggle", entityKind: "compliance_program", metadata: { item: id, done: !item.done } });
  });

  const saveEvidence = (id: string, evidence: string) => act(async () => {
    await setChecklistItem(id, { evidence });
    setChecklist((prev) => prev.map((c) => (c.id === id ? { ...c, evidence: evidence.trim() || undefined } : c)));
  });

  const todos = buildTodos(alerts, declarations, checklist, {
    alert: (a) => { setSelectedAlertId(a.id); setOverlay("alert"); },
    decl: (id) => { setSelectedDeclId(id); setOverlay("decl-detail"); },
    programme: () => setTab("programme"),
  });
  const selectedAlert = selectedAlertId ? alerts.find((a) => a.id === selectedAlertId) : null;

  // Bandeau jaune propre à chaque sous-page : sa phrase du jour et ses chiffres.
  const day = new Date().toLocaleDateString("fr-CA", { weekday: "long", day: "numeric", month: "long" });
  const late = todos.filter((t) => t.date && daysUntil(t.date) < 0).length;
  const week = todos.filter((t) => t.date && daysUntil(t.date) >= 0 && daysUntil(t.date) <= 7).length;
  const openList = alerts.filter(isOpen);
  const mineN = openList.filter((a) => a.mine).length;
  const drafts = declarations.filter((d) => d.status === "brouillon");
  const nextDays = nextDeadline ? daysUntil(nextDeadline) : null;
  const doneN = checklist.filter((c) => c.done).length;
  const pctN = checklist.length ? Math.round((doneN / checklist.length) * 100) : 0;
  const entries = stats ? [stats.operations, stats.identites, stats.entreprises_dossiers, stats.declarations, stats.alertes].reduce((t, v) => t + (Number(v) || 0), 0) : null;
  const pl = (n: number, one: string, many = `${one}s`) => (n > 1 ? many : one);
  const byType = Object.entries(openList.reduce<Record<string, number>>((m, a) => ({ ...m, [ALERT_TYPE_META[a.type].label]: (m[ALERT_TYPE_META[a.type].label] ?? 0) + 1 }), {}));
  const tabHero = tab === "afaire" ? (
    <Hero boxed eyebrow={`Conformité · À faire · ${day}`}
      title={todos.length ? <>{todos.length} {pl(todos.length, "chose")} à faire{late ? <>, <span style={{ color: C.coral }}>{late} en retard</span></> : null}<span className="mute">.</span></> : <>Rien à faire<span className="mute"> pour l'instant.</span></>}
      sub="Alertes à examiner, brouillons à soumettre au CANAFE et points du programme qui tombent dans les quatre prochains mois.">
      <HeroStats title="Échéances" rows={[["En retard", late, late ? C.coral : undefined], ["Cette semaine", week], ["Plus tard", todos.length - late - week]]} />
    </Hero>
  ) : tab === "alertes" ? (
    <Hero boxed eyebrow={`Conformité · Alertes · ${day}`}
      title={openList.length ? <>{openList.length} {pl(openList.length, "alerte ouverte", "alertes ouvertes")}<span className="mute">, {mineN} {pl(mineN, "prise")} en charge par vous.</span></> : <>Aucune alerte ouverte<span className="mute">.</span></>}
      sub="Ooble analyse les opérations toutes les 10 minutes. Une alerte se prend en charge, puis se classe sans suite ou se déclare au CANAFE."
      action={<>
        <Button size="sm" variant="primary" onClick={() => setOverlay("signaler")} icon={<Flag style={{ width: 14, height: 14 }} />}>Signaler un client</Button>
        <Button size="sm" variant="ghost" disabled={busy} onClick={scan} icon={<RefreshCw style={{ width: 14, height: 14, animation: busy ? "spin 1s linear infinite" : undefined }} />}>Analyser maintenant</Button>
      </>}>
      {byType.length ? <HeroStats title="Par type" rows={byType.map(([k, v]) => [k, v])} /> : <HeroStats title="Analyse automatique" rows={[["Seuils CANAFE", "✓"], ["Fractionnement", "✓"], ["Listes de sanctions", "✓"]]} />}
    </Hero>
  ) : tab === "declarations" ? (
    <Hero boxed eyebrow={`Conformité · Déclarations · ${day}`}
      title={drafts.length ? <>{drafts.length} {pl(drafts.length, "déclaration")} à envoyer{nextDays !== null ? <span className="mute">, la prochaine {nextDays < 0 ? "est en retard" : nextDays === 0 ? "aujourd'hui" : `dans ${nextDays} j`}.</span> : <span className="mute">.</span>}</> : <>Aucune déclaration à envoyer<span className="mute">.</span></>}
      sub="DOIMV : 10 000 $ reçus en monnaie virtuelle, à déclarer dans les 5 jours ouvrables. DOT : dès que possible. DBT : immédiatement.">
      <HeroStats title="Toutes les déclarations" rows={[
        ["Brouillons", drafts.length, drafts.length ? C.coral : undefined],
        ["Soumises", declarations.filter((d) => d.status === "soumise").length],
        ["Acceptées", declarations.filter((d) => d.status === "acceptee").length, C.brand],
        ["Rejetées", declarations.filter((d) => d.status === "rejetee").length],
      ]} />
    </Hero>
  ) : tab === "dossiers" ? (
    <Hero boxed eyebrow={`Conformité · Registre · ${day}`}
      title={<>{entries === null ? "…" : nf0.format(entries)} entrées au registre<span className="mute">, conservées {RECORD_RETENTION_YEARS} ans.</span></>}
      sub="Tout ce qu'un vérificateur peut demander, prêt à exporter : un classeur complet ou chaque registre séparément.">
      <HeroStats title="Ce que contient le registre" rows={[
        ["Opérations", stats ? nf0.format(Number(stats.operations) || 0) : "…"],
        ["Identités", stats ? nf0.format(Number(stats.identites) || 0) : "…"],
        ["Déclarations", stats ? nf0.format(Number(stats.declarations) || 0) : "…"],
        ["Journal de l'équipe", stats ? nf0.format(Number(stats.journal) || 0) : "…"],
      ]} />
    </Hero>
  ) : tab === "rq" ? (
    <Hero eyebrow={`Conformité · Revenu Québec · ${day}`}
      title={<>Revenu Québec<span className="mute"> : les registres de l'entreprise de services monétaires.</span></>}
      sub="Personnel et dirigeants, cocontractants et sources de liquidités, documents transmis, changements à déclarer et fiche de l'entreprise." />
  ) : (
    <Hero eyebrow={`Conformité · Programme · ${day}`}
      title={<>Programme à {pctN} %<span className="mute">, {checklist.length - doneN} {pl(checklist.length - doneN, "point")} à prouver.</span></>}
      sub="Chaque point coché garde sa preuve (document, date, lien). Examen indépendant au moins tous les deux ans.">
      {checklist.length > 0 ? <ProgramMatrix items={checklist.map((c) => ({ label: c.label, done: c.done, category: c.category }))} /> : null}
    </Hero>
  );
  const selectedDecl = selectedDeclId ? declarations.find((d) => d.id === selectedDeclId) : null;
  const editingDecl = editingDeclId ? declarations.find((d) => d.id === editingDeclId) : null;

  return (
    <div>
      {(successMsg || errorMsg) && (
        <div style={{ display: "grid", gap: 8, marginBottom: 16 }}>
          {successMsg && <Notice tone="ok">{successMsg}</Notice>}
          {errorMsg && <Notice tone="err"><span style={{ display: "flex", gap: 12 }}><span style={{ flex: 1 }}>{errorMsg}</span><button type="button" onClick={() => setErrorMsg(null)} style={{ all: "unset", cursor: "pointer", textDecoration: "underline" }}>Fermer</button></span></Notice>}
        </div>
      )}

      <style>{HOME_CSS}</style>
      {tab === "accueil" ? (
        <ComplianceHero loaded={loaded} alerts={activeAlerts} pendingDecl={pendingDecl} nextDeadline={nextDeadline}
          checklist={checklist.map((c) => ({ label: c.label, done: c.done, category: c.category }))}
          side={<HomeTodo todos={todos} onAll={() => setTab("afaire")} />} />
      ) : tabHero}

      <Tabs value={tab} onChange={setTab} items={[
        { id: "accueil", label: "Accueil" },
        { id: "afaire", label: "À faire", count: todos.length || undefined, tone: todos.some((t) => t.date && daysUntil(t.date) < 0) ? "danger" : "warn" },
        { id: "alertes", label: "Alertes", count: activeAlerts || undefined, tone: "warn" },
        { id: "declarations", label: "Déclarations", count: pendingDecl || undefined },
        { id: "dossiers", label: "Registre" },
        { id: "rq", label: "Revenu Québec" },
        { id: "programme", label: "Programme" },
      ]} />

      {tab === "accueil" && <><div style={{ height: 18 }} /><HomeTiles todos={todos} alerts={alerts} declarations={declarations} checklist={checklist} stats={stats} onTab={setTab} /><Watch lists={sanctionLists} /></>}
      {tab === "afaire" && <><div style={{ height: 18 }} /><TodoView todos={todos} /><Watch lists={sanctionLists} /></>}
      {tab === "alertes" && (
        <AlertesView alerts={alerts} selectedId={overlay === "alert" ? selectedAlertId : null}
          onOpen={(a) => { setSelectedAlertId(a.id); setOverlay("alert"); }} />
      )}
      {tab === "declarations" && (
        <DeclarationsView declarations={declarations} selectedId={overlay === "decl-detail" ? selectedDeclId : null}
          onOpen={(id) => { setSelectedDeclId(id); setOverlay("decl-detail"); }} />
      )}
      {tab === "dossiers" && <RegistreView stats={stats} onExport={exportRegister} busyKind={exporting} />}
      {tab === "rq" && <RevenuQuebecView />}
      {tab === "programme" && <ProgrammeView checklist={checklist} onToggle={toggleChecklist} onEvidence={saveEvidence} busy={busy} />}

      {overlay === "alert" && selectedAlert && (
        <ComplianceAlertView alert={selectedAlert} alerts={alerts} orders={orders} busy={busy} onClose={closeAll}
          onTake={() => prendreEnCharge(selectedAlert.id)}
          onClassify={submitClasser}
          onDeclare={() => openDeclarer(selectedAlert.id)}
          onOpenAlert={(a) => setSelectedAlertId(a.id)}
          onOpenOrder={onOpenOrder && ((id) => { closeAll(); onOpenOrder(id); })}
          onShowClient={onShowClient && ((id) => { closeAll(); onShowClient(id); })} />
      )}
      {overlay === "declarer" && declForm && (
        <DeclarationWorkspace
          sourceRef={selectedAlert?.ref ?? editingDecl?.ref ?? "Déclaration"}
          dueDate={selectedAlert?.dueDate ?? editingDecl?.dueDate}
          form={declForm} onChange={setDeclForm} onSubmit={submitDeclaration} busy={busy}
          onClose={() => { if (confirm("Fermer sans enregistrer ? Les informations saisies seront perdues.")) closeAll(); }}
        />
      )}
      {overlay === "decl-detail" && selectedDecl && (
        <DeclarationPanel key={selectedDecl.id + selectedDecl.status} decl={selectedDecl} onClose={closeAll}
          onResume={resumeDraft} onStatus={changeDeclStatus} busy={busy} />
      )}
      {overlay === "signaler" && (
        <SignalerPanel orders={orders} onSubmit={submitSignaler} onClose={closeAll} busy={busy} />
      )}
    </div>
  );
};

export default CompliancePanel;
