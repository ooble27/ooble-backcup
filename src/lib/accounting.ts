import { supabase } from "@/integrations/supabase/client";
import { fetchCached, peek } from "@/lib/adminCache";
import { orderRef } from "@/lib/orders";
import { ACCOUNT_TYPE_LABEL, SOURCE_LABEL, catLabel, listExpenses, listPurchases, loadJournal, loadPnl, loadStatements } from "@/lib/ledger";
import { downloadXlsx, type Sheet } from "@/lib/xlsx";
import { coinNow } from "@/lib/assets";

/**
 * Comptabilité réelle, calculée par la base (admin_accounting_summary / admin_accounting_orders) :
 * la marge de chaque commande terminée est l'écart entre le taux appliqué au client et le taux du
 * marché au moment de la commande (milieu entre prix d'achat et de vente relevés).
 * Les frais de réseau payés à l'envoi des USDT ne sont pas encore enregistrés : ils n'y figurent pas.
 */

export interface AcctTotals { n: number; n_buy: number; n_sell: number; volume: number; vol_buy: number; vol_sell: number; usdt: number; margin: number; fees: number; unpriced: number; to_check: number }
export interface AcctMonth { month: string; n: number; n_buy: number; n_sell: number; vol_buy: number; vol_sell: number; usdt: number; margin: number; fees: number; to_check: number }
export interface AcctNetwork { network: string; n: number; usdt: number; volume: number; margin: number }
export interface AcctSummary { totals: AcctTotals; months: AcctMonth[]; networks: AcctNetwork[] }
/** Rapprochement d'une commande : ok = l'argent reçu et envoyé correspond ; gap = écart de montant ; manual = terminée sans preuve. */
export type ReconState = "ok" | "gap" | "manual";
export interface Recon { state: ReconState; in_cad: number | null; out_usdt: number | null; in_usdt: number | null; tx: string | null }
export interface AcctOrder { id: string; side: "buy" | "sell"; network: string; cad: number; usdt: number; rate: number; mid: number | null; fee: number; margin: number | null; created_at: string; client: string | null; recon: Recon }
export const RECON_LABEL: Record<ReconState, string> = { ok: "Rapprochée", gap: "Écart de montant", manual: "Sans preuve" };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const rpc = (fn: string, args: Record<string, unknown>) => (supabase.rpc as any)(fn, args) as Promise<{ data: unknown; error: { message: string } | null }>;

export type Period = "month" | "last" | "quarter" | "year" | "all";
export const PERIODS: { id: Period; label: string }[] = [
  { id: "month", label: "Ce mois" }, { id: "last", label: "Mois dernier" }, { id: "quarter", label: "3 derniers mois" },
  { id: "year", label: "Cette année" }, { id: "all", label: "Depuis le début" },
];

export function periodRange(p: Period, now = new Date()): { from: string; to: string } {
  const y = now.getFullYear(), m = now.getMonth();
  const d = (yy: number, mm: number) => new Date(yy, mm, 1).toISOString();
  const end = d(y, m + 1);
  if (p === "month") return { from: d(y, m), to: end };
  if (p === "last") return { from: d(y, m - 1), to: d(y, m) };
  if (p === "quarter") return { from: d(y, m - 2), to: end };
  if (p === "year") return { from: d(y, 0), to: end };
  return { from: "2020-01-01T00:00:00Z", to: end };
}

/** Bornes d'un mois « AAAA-MM » (heure locale). */
export function monthRange(key: string): { from: string; to: string } {
  const [y, m] = key.split("-").map(Number);
  return { from: new Date(y, m - 1, 1).toISOString(), to: new Date(y, m, 1).toISOString() };
}

const num = (v: unknown) => Number(v ?? 0);
function normSummary(raw: unknown): AcctSummary {
  const r = (raw ?? {}) as { totals?: Record<string, unknown>; months?: Record<string, unknown>[]; networks?: Record<string, unknown>[] };
  const t = r.totals ?? {};
  return {
    totals: { n: num(t.n), n_buy: num(t.n_buy), n_sell: num(t.n_sell), volume: num(t.volume), vol_buy: num(t.vol_buy), vol_sell: num(t.vol_sell), usdt: num(t.usdt), margin: num(t.margin), fees: num(t.fees), unpriced: num(t.unpriced), to_check: num(t.to_check) },
    months: (r.months ?? []).map((m) => ({ month: String(m.month), n: num(m.n), n_buy: num(m.n_buy), n_sell: num(m.n_sell), vol_buy: num(m.vol_buy), vol_sell: num(m.vol_sell), usdt: num(m.usdt), margin: num(m.margin), fees: num(m.fees), to_check: num(m.to_check) })),
    networks: (r.networks ?? []).map((n) => ({ network: String(n.network), n: num(n.n), usdt: num(n.usdt), volume: num(n.volume), margin: num(n.margin) })),
  };
}

const sKey = (from: string, to: string) => `acct.summary.${from}.${to}`;
/** Résumé d'une période : affiché tout de suite s'il est connu, puis rafraîchi. Sans données personnelles. */
export const peekSummary = (from: string, to: string) => peek<AcctSummary>(sKey(from, to))?.value ?? null;
export const loadSummary = (from: string, to: string) => fetchCached(sKey(from, to), async () => {
  const { data, error } = await rpc("admin_accounting_summary", { _from: from, _to: to });
  if (error) throw new Error(error.message);
  return normSummary(data);
}, { persist: true });

const toOrder = (o: Record<string, unknown>): AcctOrder => {
  const rc = (o.recon ?? {}) as Record<string, unknown>;
  const n = (v: unknown) => (v == null ? null : Number(v));
  return {
    id: String(o.id), side: o.side as "buy" | "sell", network: String(o.network), cad: num(o.cad), usdt: num(o.usdt), rate: num(o.rate),
    mid: n(o.mid), fee: num(o.fee), margin: n(o.margin), created_at: String(o.created_at), client: (o.client as string | null) ?? null,
    recon: { state: (rc.state as ReconState) ?? "manual", in_cad: n(rc.in_cad), out_usdt: n(rc.out_usdt), in_usdt: n(rc.in_usdt), tx: (rc.tx as string | null) ?? null },
  };
};

const oKey = (from: string, to: string, page: number, onlyCheck: boolean) => `acct.ledger.${from}.${to}.${page}.${onlyCheck ? 1 : 0}`;
export const peekOrders = (from: string, to: string, page: number, onlyCheck = false) => peek<{ total: number; rows: AcctOrder[] }>(oKey(from, to, page, onlyCheck))?.value ?? null;
/** Une page du grand livre (20 commandes), avec le rapprochement. En mémoire seulement : contient des noms de clients. */
export const loadOrders = (from: string, to: string, page: number, size = 20, onlyCheck = false) => fetchCached(oKey(from, to, page, onlyCheck), async () => {
  const { data, error } = await rpc("admin_accounting_ledger", { _from: from, _to: to, _limit: size, _offset: page * size, _only_check: onlyCheck });
  if (error) throw new Error(error.message);
  const d = (data ?? {}) as { total?: number; rows?: Record<string, unknown>[] };
  return { total: num(d.total), rows: (d.rows ?? []).map(toOrder) };
});

/** Toutes les commandes terminées de la période, avec le rapprochement. */
async function allOrders(from: string, to: string): Promise<AcctOrder[]> {
  const all: AcctOrder[] = [];
  for (let page = 0; page < 100; page++) {
    const { data, error } = await rpc("admin_accounting_ledger", { _from: from, _to: to, _limit: 2000, _offset: page * 2000, _only_check: false });
    if (error) throw new Error(error.message);
    const rows = ((data as { rows?: Record<string, unknown>[] })?.rows ?? []);
    all.push(...rows.map(toOrder));
    if (rows.length < 2000) break;
  }
  return all;
}

/**
 * Classeur Excel pour le comptable : Résumé (bénéfice net), Commandes, Recharges, Dépenses et Mois.
 * Les écritures annulées y figurent, marquées comme telles, pour la piste d'audit.
 */
export async function exportAccountingXlsx(from: string, to: string, name: string, periodLabel: string) {
  const { sheets, count } = await accountingSheets(from, to, periodLabel);
  downloadXlsx(`ooble-comptabilite-${name}`, sheets);
  return count;
}

/** Les onglets comptables d'une période (réutilisés par le dossier de contrôle). */
export async function accountingSheets(from: string, to: string, periodLabel: string): Promise<{ sheets: Sheet[]; count: number }> {
  const [orders, pnl, purchases, expenses, journal, st] = await Promise.all([allOrders(from, to), loadPnl(from, to), listPurchases(from, to), listExpenses(from, to), loadJournal(from, to, 100000), loadStatements(from, to)]);
  const dayAt = new Date(new Date(to).getTime() - 1).toLocaleDateString("fr-CA", { timeZone: "America/Toronto" });
  const day = (iso: string) => new Date(iso).toLocaleDateString("fr-CA", { timeZone: "America/Toronto" });
  const margin = orders.reduce((s, o) => s + (o.margin ?? 0), 0);
  const sheets: Sheet[] = [
    { name: "Résumé", columns: [{ header: "Rubrique", width: 46 }, { header: "Montant (CAD)", fmt: "money", width: 18 }], rows: [
      ["Période", periodLabel], ["Du", day(from)], ["Au (exclu)", day(to)], ["", null],
      [`Ventes de ${coinNow()} aux clients (achats clients)`, pnl.revenue],
      [`Coût des ${coinNow()} vendus (coût moyen pondéré)`, -pnl.cogs],
      ["Bénéfice brut", pnl.gross],
      ...Object.entries(pnl.expensesBy).map(([k, v]) => [`Dépenses · ${catLabel(k)}`, -v] as [string, number]),
      ["Total des dépenses", -pnl.expenses],
      ["Bénéfice net", pnl.net], ["", null],
      ["Marge réelle (écart avec le taux du marché)", margin],
      ["Recharges chez les fournisseurs (CAD, frais compris)", pnl.purchasesCad],
      [`${coinNow()} rachetés aux clients (ventes clients, CAD versés)`, pnl.sellsCad],
      [`Stock d'${coinNow()} en fin de période (${coinNow()})`, pnl.stock.usdt],
      ["Valeur du stock au coût moyen", pnl.stock.cost],
      ["Valeur du stock au cours du marché", pnl.stock.market ?? null],
      ["Achats clients sans stock enregistré (évalués au cours du marché)", pnl.uncovered],
    ] },
    { name: "Commandes", columns: [
      { header: "Date", width: 20 }, { header: "Référence", width: 14 }, { header: "Client", width: 26 }, { header: "Opération" }, { header: "Réseau" },
      { header: "Montant CAD", fmt: "money" }, { header: `${coinNow()}`, fmt: "usdt" }, { header: "Taux appliqué", fmt: "rate" }, { header: "Taux du marché", fmt: "rate" },
      { header: "Marge CAD", fmt: "money" }, { header: "Frais facturés CAD", fmt: "money" }, { header: "Rapprochement", width: 18 },
      { header: "Interac reçu CAD", fmt: "money" }, { header: `${coinNow()} envoyés`, fmt: "usdt" }, { header: `${coinNow()} reçus`, fmt: "usdt" }, { header: "Transaction", width: 40 },
    ], rows: orders.map((o) => [
      new Date(o.created_at).toLocaleString("fr-CA"), orderRef(o.id), o.client ?? "", o.side === "buy" ? "Achat" : "Vente", NET_NAME[o.network] ?? o.network,
      o.cad, o.usdt, o.rate, o.mid, o.margin, o.fee, RECON_LABEL[o.recon.state], o.recon.in_cad, o.recon.out_usdt, o.recon.in_usdt, o.recon.tx ?? "",
    ]) },
    { name: "Recharges", columns: [
      { header: "Date", width: 14 }, { header: "Type" }, { header: "Fournisseur", width: 24 }, { header: "Réseau" }, { header: `${coinNow()}`, fmt: "usdt" },
      { header: "CAD payés", fmt: "money" }, { header: "Frais CAD", fmt: "money" }, { header: `Coût par ${coinNow()}`, fmt: "rate" }, { header: "Transaction", width: 40 },
      { header: "Justificatif" }, { header: "Saisi par", width: 20 }, { header: "Annulée", width: 30 },
    ], rows: purchases.map((p) => [
      day(p.at), p.kind === "opening" ? "Stock d'ouverture" : "Recharge", p.supplier, NET_NAME[p.network] ?? p.network, p.usdt, p.cad, p.fee,
      p.usdt ? (p.cad + p.fee) / p.usdt : null, p.tx ?? "", p.receipt ? "Oui" : "Non", p.by ?? "", p.voided ? `Oui : ${p.voidReason ?? ""}` : "",
    ]) },
    { name: "Dépenses", columns: [
      { header: "Date", width: 12 }, { header: "Catégorie", width: 18 }, { header: "Libellé", width: 34 }, { header: "Montant CAD", fmt: "money" },
      { header: "Taxes payées CAD", fmt: "money" }, { header: "Récurrente" }, { header: "Justificatif" }, { header: "Saisie par", width: 20 }, { header: "Annulée", width: 30 },
    ], rows: expenses.map((e) => [
      e.on, catLabel(e.category), e.label, e.amount, e.tax, e.recurring ? "Chaque mois" : e.auto ? "Copie mensuelle" : "", e.receipt ? "Oui" : "Non", e.by ?? "", e.voided ? `Oui : ${e.voidReason ?? ""}` : "",
    ]) },
    { name: "Mois", columns: [
      { header: "Mois", width: 16 }, { header: "Achats clients", fmt: "int" }, { header: "Ventes CAD", fmt: "money" }, { header: `Coût des ${coinNow()}`, fmt: "money" },
      { header: "Bénéfice brut", fmt: "money" }, { header: "Dépenses", fmt: "money" }, { header: "Bénéfice net", fmt: "money" },
    ], rows: pnl.months.map((m) => [monthLabel(m.month), m.n, m.revenue, m.cogs, m.gross, m.expenses, m.net]) },
    { name: "Journal", columns: [
      { header: "Date", width: 12 }, { header: "Pièce", width: 14 }, { header: "Origine", width: 16 }, { header: "Compte", width: 8 }, { header: "Nom du compte", width: 30 },
      { header: "Libellé", width: 36 }, { header: "Débit", fmt: "money" }, { header: "Crédit", fmt: "money" },
    ], rows: [...journal.entries].reverse().flatMap((e) => e.lines.map((l) => [day(e.at), e.piece, SOURCE_LABEL[e.source], l.account, l.name ?? "", l.label ?? e.memo, l.debit || null, l.credit || null])) },
    { name: "Balance", columns: [
      { header: "Compte", width: 8 }, { header: "Nom", width: 32 }, { header: "Type", width: 16 }, { header: "Débits", fmt: "money" }, { header: "Crédits", fmt: "money" }, { header: "Solde", fmt: "money" },
    ], rows: [...st.trial.map((t) => [t.code, t.name, ACCOUNT_TYPE_LABEL[t.type], t.debit, t.credit, t.balance]), ["", "Total", "", st.trialDebit, st.trialCredit, null]] },
    { name: "Résultats", columns: [{ header: "Rubrique", width: 40 }, { header: "Montant (CAD)", fmt: "money", width: 18 }], rows: [
      ["Période", periodLabel], ["", null], ["Revenus", null],
      ...st.income.revenue.map((l) => [`${l.code} · ${l.name}`, l.amount]), ["Total des revenus", st.income.totalRevenue], ["", null], ["Charges", null],
      ...st.income.expense.map((l) => [`${l.code} · ${l.name}`, l.amount]), ["Total des charges", st.income.totalExpense], ["", null],
      ["Résultat net de la période", st.income.net],
    ] },
    { name: "Bilan", columns: [{ header: `Au ${dayAt}`, width: 40 }, { header: "Montant (CAD)", fmt: "money", width: 18 }], rows: [
      ["Actif", null], ...st.balance.assets.map((l) => [`${l.code} · ${l.name}`, l.amount]), ["Total de l'actif", st.balance.totalAssets], ["", null],
      ["Passif", null], ...st.balance.liabilities.map((l) => [`${l.code} · ${l.name}`, l.amount]), ["Total du passif", st.balance.totalLiabilities], ["", null],
      ["Capitaux propres", null], ...st.balance.equity.map((l) => [`${l.code} · ${l.name}`, l.amount]), ["Résultat cumulé", st.balance.earnings],
      ["Total des capitaux propres", st.balance.totalEquity], ["", null], ["Total du passif et des capitaux propres", st.balance.totalLiabilities + st.balance.totalEquity],
    ] },
  ];
  return { sheets, count: orders.length };
}

/** Journal général en CSV, une ligne par ligne d'écriture : le format qu'importent QuickBooks, Sage et la plupart des logiciels. */
export async function exportJournalCsv(from: string, to: string, name: string) {
  const j = await loadJournal(from, to, 100000);
  const cell = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  const iso = (s: string) => new Date(s).toLocaleDateString("en-CA", { timeZone: "America/Toronto" });
  const head = ["Date", "JournalNo", "Account", "AccountName", "Description", "Debit", "Credit"];
  const lines = [...j.entries].reverse().flatMap((e) => e.lines.map((l) =>
    [iso(e.at), e.piece, l.account, l.name ?? "", l.label ?? e.memo, l.debit ? l.debit.toFixed(2) : "", l.credit ? l.credit.toFixed(2) : ""].map((v) => cell(String(v))).join(",")));
  const url = URL.createObjectURL(new Blob(["\uFEFF" + [head.join(","), ...lines].join("\r\n")], { type: "text/csv;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: `ooble-journal-general-${name}.csv` });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Export CSV (une ligne par commande terminée), conservé pour les outils qui n'ouvrent que le CSV. */
export async function exportAccountingCsv(from: string, to: string, name: string) {
  const all = await allOrders(from, to);
  const head = ["Date", "Référence", "Client", "Opération", "Réseau", "Montant CAD", `${coinNow()}`, "Taux appliqué", "Taux du marché", "Marge CAD", "Frais facturés CAD",
    "Rapprochement", "Interac reçu CAD", `${coinNow()} envoyés`, `${coinNow()} reçus`, "Transaction"];
  const cell = (v: string) => (/[";\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  const f = (v: number | null, d: number) => (v == null ? "" : v.toFixed(d));
  const lines = all.map((o) => [
    new Date(o.created_at).toLocaleString("fr-CA"), orderRef(o.id), o.client ?? "", o.side === "buy" ? "Achat" : "Vente", NET_NAME[o.network] ?? o.network,
    o.cad.toFixed(2), o.usdt.toFixed(6), o.rate.toFixed(4), f(o.mid, 4), f(o.margin, 2), o.fee.toFixed(2),
    RECON_LABEL[o.recon.state], f(o.recon.in_cad, 2), f(o.recon.out_usdt, 6), f(o.recon.in_usdt, 6), o.recon.tx ?? "",
  ].map((v) => cell(String(v))).join(";"));
  const url = URL.createObjectURL(new Blob(["\uFEFF" + [head.join(";"), ...lines].join("\r\n")], { type: "text/csv;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: `ooble-comptabilite-${name}.csv` });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return all.length;
}

/* ─── Clôture des mois ─── */
export interface Closure { month: string; action: "close" | "reopen"; totals: AcctTotals | null; note: string | null; by: string | null; at: string }
/** État de chaque mois (sa dernière ligne) : clôturé ou rouvert, par qui, quand, avec les totaux figés. */
export const loadClosures = () => fetchCached("acct.closures", async () => {
  const { data, error } = await supabase.from("accounting_closures").select("month, action, totals, note, by_name, at").order("at", { ascending: false }).limit(500);
  if (error) throw new Error(error.message);
  const map = new Map<string, Closure>();
  for (const c of (data ?? []) as Record<string, unknown>[]) {
    const m = String(c.month);
    if (!map.has(m)) map.set(m, { month: m, action: c.action as "close" | "reopen", totals: (c.totals as AcctTotals | null) ?? null, note: (c.note as string | null) ?? null, by: (c.by_name as string | null) ?? null, at: String(c.at) });
  }
  return map;
});
export const peekClosures = () => peek<Map<string, Closure>>("acct.closures")?.value ?? null;
export async function closeMonth(month: string, note: string) {
  const { error } = await rpc("accounting_close_month", { _month: month, _note: note });
  return error ? { error: error.message } : {};
}
export async function reopenMonth(month: string, note: string) {
  const { error } = await rpc("accounting_reopen_month", { _month: month, _note: note });
  return error ? { error: error.message } : {};
}
/** Un mois est fini (il peut être clôturé) quand on est au mois suivant. */
export const monthEnded = (key: string) => new Date(monthRange(key).to) <= new Date();

export const NET_NAME: Record<string, string> = { trc20: "Tron", bep20: "BNB Chain", polygon: "Polygon", spl: "Solana", erc20: "Ethereum", avalanche: "Avalanche" };
export const NET_LOGO: Record<string, string> = { trc20: "trx", bep20: "bnb", polygon: "matic", spl: "sol", erc20: "eth", avalanche: "avax" };
export const monthLabel = (key: string) => {
  const [y, m] = key.split("-").map(Number);
  const s = new Date(y, m - 1, 1).toLocaleDateString("fr-CA", { month: "long", year: "numeric" });
  return s.charAt(0).toUpperCase() + s.slice(1);
};
