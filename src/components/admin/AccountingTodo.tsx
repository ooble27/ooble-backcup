import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { nfCad } from "@/lib/adminOrders";
import { monthLabel } from "@/lib/accounting";
import { loadTodo, type AcctTodo } from "@/lib/ledger";
import { C, FONT } from "./adminTheme";

/**
 * « À faire » : en haut de la comptabilité, ce qu'il reste à faire, en phrases simples, chacune avec
 * son action. Quand tout est fait, une seule ligne le dit.
 */

export type Go = "bank" | "purchases" | "expenses";
interface Item { text: string; action: string; onClick: () => void }

const CSS = `
.td-go { all: unset; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; font-weight: 600; color: var(--a-t1); white-space: nowrap; text-decoration: underline; text-underline-offset: 4px; }
.td-go:focus-visible { outline: 2px solid var(--a-accent); outline-offset: 3px; }
.td-go svg { transition: transform .15s; }
@media (hover: hover) { .td-go:hover svg { transform: translateX(3px); } }
`;

const daysSince = (iso: string) => Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);

/** Ce qu'il reste à faire en comptabilité, en phrases simples, chacune avec son action. */
export function useAccountingTodo({ tick, toCheck, onGo, onOpenMonth, onCheck }: {
  tick: number; toCheck: number; onGo: (v: Go) => void; onOpenMonth: (month: string) => void; onCheck: () => void;
}): { t: AcctTodo | null; items: Item[] } {
  const [t, setT] = useState<AcctTodo | null>(null);
  useEffect(() => { loadTodo().then(setT).catch(() => undefined); }, [tick]);
  const items: Item[] = [];
  if (!t) return { t, items };
  if (!t.lastImportAt) items.push({ text: "Aucun relevé bancaire importé : téléchargez le relevé Desjardins en CSV depuis AccèsD.", action: "Importer", onClick: () => onGo("bank") });
  else if (daysSince(t.lastImportAt) >= 8) items.push({ text: `Dernier relevé importé il y a ${daysSince(t.lastImportAt)} jours : importez le nouveau.`, action: "Importer", onClick: () => onGo("bank") });
  if (t.openLines > 0) items.push({ text: `${t.openLines} ligne${t.openLines > 1 ? "s" : ""} du relevé à traiter.`, action: "Traiter", onClick: () => onGo("bank") });
  else if (t.unexplained != null && Math.abs(t.unexplained) >= 0.01) items.push({ text: `Écart de ${nfCad.format(t.unexplained)} $ entre la banque et les comptes.`, action: "Voir", onClick: () => onGo("bank") });
  if (t.hasOrders && t.purchases === 0) items.push({ text: "Aucune recharge saisie : ajoutez le stock de départ et les recharges, sinon le bénéfice est estimé.", action: "Saisir", onClick: () => onGo("purchases") });
  if (toCheck > 0) items.push({ text: `${toCheck} commande${toCheck > 1 ? "s" : ""} à vérifier : montant différent ou preuve manquante.`, action: "Vérifier", onClick: onCheck });
  if (t.expensesWithoutReceipt > 0) items.push({ text: `${t.expensesWithoutReceipt} dépense${t.expensesWithoutReceipt > 1 ? "s" : ""} sans facture (3 derniers mois).`, action: "Joindre", onClick: () => onGo("expenses") });
  if (t.prevMonthHasOrders && !t.prevMonthClosed && new Date().getDate() >= 5) items.push({ text: `${monthLabel(t.prevMonth)} n'est pas clôturé : une fois vérifié, verrouillez-le.`, action: "Clôturer", onClick: () => onOpenMonth(t.prevMonth) });
  return { t, items };
}

/** La liste « À faire », dans la carte à côté de la bande jaune. */
export function AccountingTodoList({ t, items }: { t: AcctTodo | null; items: Item[] }) {
  return (
    <div style={{ fontFamily: FONT }}>
      <style>{CSS}</style>
      <span style={{ fontSize: 11, letterSpacing: ".14em", textTransform: "uppercase", fontWeight: 500, color: C.t3 }}>À faire</span>
      {!t ? <p style={{ margin: "12px 0 0", fontSize: 13.5, color: C.t3 }}>…</p> : items.length === 0 ? (
        <p style={{ margin: "12px 0 0", fontSize: 14.5, lineHeight: 1.5, color: C.t1 }}>
          Tout est en ordre.{t.lastStatementOn ? <span style={{ display: "block", color: C.t3, fontSize: 13 }}>Relevé à jour au {new Date(`${t.lastStatementOn}T12:00:00`).toLocaleDateString("fr-CA", { day: "numeric", month: "long" })}.</span> : null}
        </p>
      ) : items.map((it, i) => (
        <div key={i} style={{ display: "flex", alignItems: "baseline", gap: 14, padding: "11px 0", borderTop: i ? `1px solid ${C.bds}` : undefined }}>
          <span style={{ flex: 1, fontSize: 13.5, lineHeight: 1.5, color: C.t1 }}>{it.text}</span>
          <button type="button" className="td-go" onClick={it.onClick}>{it.action} <ArrowRight style={{ width: 14, height: 14 }} /></button>
        </div>
      ))}
    </div>
  );
}
