import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { logAdminAction } from "@/lib/audit";
import { saveAppSettings, useAppSettings } from "@/lib/settings";
import { useCan } from "@/lib/roles";
import type { BankDetails } from "@/lib/otcDesk";
import { C } from "./adminTheme";
import { Field, TextInput } from "./ui";
import { SaveBar, Stepper } from "./settingsUi";

/**
 * Desk OTC dans Réglages › Taux : la marge des achats OTC (ajoutée au cours du marché quand le virement est reçu)
 * et le compte bancaire donné aux clients. Le compte est en base seulement (table bank_accounts), jamais dans le code.
 */

const pct = new Intl.NumberFormat("fr-CA", { maximumFractionDigits: 2 });
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const bankTable = () => (supabase.from as any)("bank_accounts");
const FIELDS: { k: keyof BankDetails; label: string; mono?: boolean }[] = [
  { k: "beneficiary", label: "Bénéficiaire" },
  { k: "beneficiary_address", label: "Adresse du bénéficiaire" },
  { k: "bank_name", label: "Institution financière" },
  { k: "bank_address", label: "Adresse de la succursale" },
  { k: "bank_phone", label: "Téléphone de la succursale" },
  { k: "institution", label: "Numéro d'institution", mono: true },
  { k: "transit", label: "Numéro de transit", mono: true },
  { k: "account", label: "Numéro de compte", mono: true },
];

export default function SettingsOtc() {
  const s = useAppSettings();
  const can = useCan();
  const admin = can("settlement.configure");
  const [margin, setMargin] = useState(s.otcMarginPct);
  const [sellMargin, setSellMargin] = useState(s.otcSellMarginPct);
  const [bank, setBank] = useState<BankDetails | null>(null);
  const [draft, setDraft] = useState<BankDetails | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => { setMargin(s.otcMarginPct); setSellMargin(s.otcSellMarginPct); }, [s.otcMarginPct, s.otcSellMarginPct]);
  useEffect(() => {
    bankTable().select("beneficiary, beneficiary_address, bank_name, bank_address, bank_phone, institution, transit, account").eq("id", 1).maybeSingle()
      .then(({ data }: { data: BankDetails | null }) => { if (data) { setBank(data); setDraft(data); } });
  }, []);

  const bankDirty = !!bank && !!draft && FIELDS.some(({ k }) => (bank[k] ?? "") !== (draft[k] ?? ""));
  const marginDirty = margin !== s.otcMarginPct || sellMargin !== s.otcSellMarginPct;
  const dirty = marginDirty || bankDirty;
  const digitsOk = !draft || (/^\d{3}$/.test(draft.institution ?? "") && /^\d{5}$/.test(draft.transit ?? "") && /^[\d-]{5,14}$/.test(draft.account ?? ""));

  const save = async () => {
    setBusy(true); setMsg(null);
    if (marginDirty) {
      const res = await saveAppSettings({ otcMarginPct: margin, otcSellMarginPct: sellMargin });
      if (res.error) { setBusy(false); setMsg({ ok: false, text: res.error.includes("check") ? "La marge OTC doit rester entre 0 et 20 %." : res.error }); return; }
      void logAdminAction({ action: "settings.update", entityKind: "app_settings", metadata: { otcMarginPct: margin, otcSellMarginPct: sellMargin, what: "Marges OTC" } });
    }
    if (bankDirty && draft) {
      const clean = Object.fromEntries(FIELDS.map(({ k }) => [k, (draft[k] ?? "").trim()])) as unknown as BankDetails;
      const { error } = await bankTable().update({ ...clean, updated_at: new Date().toISOString() }).eq("id", 1);
      if (error) { setBusy(false); setMsg({ ok: false, text: error.message }); return; }
      void logAdminAction({ action: "settings.update", entityKind: "bank_accounts", metadata: { what: "Compte bancaire OTC" } });
      setBank(clean); setDraft(clean);
    }
    setBusy(false);
    setMsg({ ok: true, text: "Enregistré. Les prochains documents et les prochains virements reçus en tiennent compte." });
  };

  return (
    <section>
      <h3 className="st-h3">Desk OTC : achat</h3>
      <p className="st-hint">Ajoutée au cours du marché au moment où le virement du client est reçu. Le taux fixé est envoyé au client avec le montant d'USDC.</p>
      <div style={{ marginTop: 18 }}>
        <Stepper value={margin} onChange={setMargin} step={0.1} min={0} max={10} unit="%" label="la marge OTC" format={(n) => pct.format(n)} />
      </div>
      <p className="st-desc" style={{ marginTop: 16 }}>
        Pour un virement de 50&nbsp;000&nbsp;$, Ooble garde environ <span style={{ color: C.sage }}>{(50000 - 50000 / (1 + margin / 100)).toLocaleString("fr-CA", { maximumFractionDigits: 0 })}&nbsp;$</span>.
      </p>

      <h3 className="st-h3" style={{ marginTop: 34 }}>Desk OTC : vente</h3>
      <p className="st-hint">Retirée du cours du marché au moment où les USDC du client sont reçus. Ooble lui vire ensuite le montant en dollars.</p>
      <div style={{ marginTop: 18 }}>
        <Stepper value={sellMargin} onChange={setSellMargin} step={0.1} min={0} max={10} unit="%" label="la marge de vente OTC" format={(n) => pct.format(n)} />
      </div>
      <p className="st-desc" style={{ marginTop: 16 }}>
        Pour 50&nbsp;000 USDC vendus, Ooble garde environ <span style={{ color: C.sage }}>{(50000 * sellMargin / 100).toLocaleString("fr-CA", { maximumFractionDigits: 0 })}&nbsp;USDC</span> de marge.
      </p>

      <h3 className="st-h3" style={{ marginTop: 34 }}>Compte où les clients envoient leur virement</h3>
      <p className="st-hint">Affiché au client une fois sa demande validée, et repris dans le document « Coordonnées bancaires ». {admin ? "" : "Seul un administrateur peut le modifier."}</p>
      {draft ? (
        <div style={{ marginTop: 18, display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
          {FIELDS.map(({ k, label, mono }) => (
            <Field key={k} label={label}>
              <TextInput value={draft[k] ?? ""} disabled={!admin} onChange={(e) => setDraft({ ...draft, [k]: e.target.value })}
                style={mono ? { fontFamily: "ui-monospace, monospace", fontVariantNumeric: "tabular-nums" } : undefined} />
            </Field>
          ))}
        </div>
      ) : <p className="st-hint" style={{ marginTop: 18 }}>Lecture du compte…</p>}

      {(dirty || msg) && (
        <div style={{ display: "grid", gap: 12, marginTop: 22 }}>
          <SaveBar show={dirty} ok={digitsOk} busy={busy} onSave={save} onCancel={() => { setMargin(s.otcMarginPct); setSellMargin(s.otcSellMarginPct); setDraft(bank); }}
            note={!digitsOk ? "Institution : 3 chiffres · transit : 5 chiffres · compte : chiffres seulement" : [margin !== s.otcMarginPct && `achat ${pct.format(s.otcMarginPct)} % → ${pct.format(margin)} %`, sellMargin !== s.otcSellMarginPct && `vente ${pct.format(s.otcSellMarginPct)} % → ${pct.format(sellMargin)} %`, bankDirty && "compte bancaire modifié"].filter(Boolean).join(" · ")} />
          {msg && <p style={{ margin: 0, fontSize: 13.5, color: msg.ok ? C.sage : C.coral }}>{msg.text}</p>}
        </div>
      )}
    </section>
  );
}
