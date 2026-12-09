import { useEffect, useState } from "react";
import { ChevronRight, Download, Loader2, Lock } from "lucide-react";
import { nfCad, nfUsdt } from "@/lib/adminOrders";
import { NET_LOGO, NET_NAME, PERIODS, exportAccountingCsv, exportAccountingXlsx, exportJournalCsv, loadClosures, loadSummary, monthLabel, peekClosures, peekSummary, periodRange, type AcctMonth, type AcctNetwork, type AcctSummary, type Closure, type Period } from "@/lib/accounting";
import { loadPnl, peekPnl, type Pnl } from "@/lib/ledger";
import { C, FONT } from "./adminTheme";
import { Button, Notice } from "./ui";
import { DataTable, Section, Tabs, type Column } from "./layout";
import { ExpensesView, ProfitStatement, PurchasesView } from "./LedgerViews";
import { JournalView, StatementsView } from "./JournalViews";
import { BankReconView } from "./BankReconView";
import { AccountingTodoList, useAccountingTodo } from "./AccountingTodo";
import { Hero } from "./heroes";
import AccountingMonth from "./AccountingMonth";
import { replayRise } from "@/lib/pageMotion";
import { coinNow } from "@/lib/assets";

/**
 * Comptabilité réelle : marge calculée commande par commande à partir du taux du marché au moment
 * de la commande (et non plus 2 % estimés), bénéfice net au coût moyen pondéré (recharges, dépenses).
 * Une période au choix, le détail mois par mois sur sa propre page, un classeur Excel pour le comptable.
 */

type View = "overview" | "journal" | "statements" | "bank" | "purchases" | "expenses";

const money = (n: number) => `${nfCad.format(n)} $`;
const pct = (m: number, v: number) => (v > 0 ? `${((m / v) * 100).toLocaleString("fr-CA", { maximumFractionDigits: 2, minimumFractionDigits: 2 })} %` : "–");

const CSS = `
.ac-root .hz-y { display: flex; flex-direction: column; }
.ac-root .hz-y > div:last-child { margin-top: auto !important; padding-top: 22px; }
.ac-per { display: inline-flex; gap: 4px; padding: 4px; border-radius: 12px; background: rgba(20,17,15,.08); flex-wrap: wrap; }
.ac-per button { height: 30px; padding: 0 12px; border: none; border-radius: 9px; background: none; font: inherit; font-family: ${FONT}; font-size: 13px; color: rgba(20,17,15,.72); cursor: pointer; }
.ac-per button[aria-pressed="true"] { background: #14110f; color: #fff; }
.ac-per button:focus-visible { outline: 2px solid #14110f; outline-offset: 2px; }
.ac-bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin: 4px 0 6px; }
.ac-seg { display: inline-flex; gap: 4px; padding: 4px; border-radius: 13px; background: var(--a-l2); flex-wrap: wrap; }
.ac-seg button { height: 32px; padding: 0 14px; border-radius: 10px; border: none; background: none; font: inherit; font-family: ${FONT}; font-size: 13px; color: var(--a-t2); cursor: pointer; }
.ac-seg button[aria-pressed="true"] { background: var(--a-l1); color: var(--a-t1); box-shadow: var(--a-shadowSoft); }
.ac-seg button:focus-visible { outline: 2px solid var(--a-accent); outline-offset: 2px; }
.ac-h { margin: 40px 0 16px; }
.ac-h b { display: block; font-size: 16px; font-weight: 600; color: var(--a-t1); letter-spacing: -0.01em; }
.ac-h small { display: block; margin-top: 4px; font-size: 13px; color: var(--a-t3); line-height: 1.5; max-width: 760px; }
.ac-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 22px 0; margin-top: 30px; }
.ac-kpi { padding: 2px 24px; min-width: 0; }
.ac-kpi:first-child { padding-left: 0; }
.ac-kpi + .ac-kpi { border-left: 1px solid var(--a-bds); }
@media (max-width: 860px) { .ac-kpi + .ac-kpi { border-left: none; } .ac-kpi { padding-left: 0; } }
.ac-k { font-size: 11px; letter-spacing: .14em; text-transform: uppercase; font-weight: 500; color: var(--a-t3); }
.ac-v { margin: 10px 0 0; font-size: 28px; font-weight: 600; letter-spacing: -0.04em; font-variant-numeric: tabular-nums; color: var(--a-t1); }
.ac-n { margin: 4px 0 0; font-size: 12.5px; color: var(--a-t3); }
`;

const AccountingPanel = ({ onOpenOrder }: { onOpenOrder?: (id: string) => void }) => {
  const [period, setPeriod] = useState<Period>("month");
  const { from, to } = periodRange(period);
  const [data, setData] = useState<AcctSummary | null>(() => peekSummary(from, to));
  const [err, setErr] = useState<string | null>(null);
  const [month, setMonth] = useState<{ key: string; check: boolean } | null>(null);
  const [closures, setClosures] = useState<Map<string, Closure> | null>(() => peekClosures());
  const [tick, setTick] = useState(0);
  const [exporting, setExporting] = useState(false);
  const [view, setView] = useState<View>("overview");
  const [pnl, setPnl] = useState<Pnl | null>(() => peekPnl(from, to));

  useEffect(() => {
    let on = true;
    setData(peekSummary(from, to));
    loadSummary(from, to).then((d) => { if (on) { setData(d); setErr(null); } }).catch((e: Error) => { if (on) setErr(e.message); });
    return () => { on = false; };
  }, [from, to, tick]);
  useEffect(() => { loadClosures().then(setClosures).catch(() => undefined); }, [tick]);
  useEffect(() => {
    let on = true;
    setPnl(peekPnl(from, to));
    loadPnl(from, to).then((d) => { if (on) setPnl(d); }).catch((e: Error) => { if (on) setErr(e.message); });
    return () => { on = false; };
  }, [from, to, tick]);
  const openMonth = (key: string, check = false) => setMonth({ key, check });
  const todo = useAccountingTodo({ tick, toCheck: data?.totals.to_check ?? 0, onGo: setView, onOpenMonth: (m) => openMonth(m),
    onCheck: () => { const first = data?.months.find((m) => m.to_check > 0); if (first) openMonth(first.month, true); } });

  const t = data?.totals;
  const periodLabel = PERIODS.find((p) => p.id === period)!.label;
  const fileName = periodLabel.toLowerCase().replace(/\s+/g, "-");
  const exportAll = async (csv: false | "orders" | "journal" = false) => {
    setExporting(true);
    try {
      if (csv === "orders") await exportAccountingCsv(from, to, fileName);
      else if (csv === "journal") await exportJournalCsv(from, to, fileName);
      else await exportAccountingXlsx(from, to, fileName, periodLabel);
    }
    catch (e) { setErr((e as Error).message); }
    finally { setExporting(false); }
  };

  const maxVol = Math.max(1, ...(data?.months ?? []).map((m) => m.vol_buy + m.vol_sell));
  const monthCols: Column<AcctMonth>[] = [
    { key: "m", header: "Mois", render: (r) => <span style={{ color: C.t1 }}>{monthLabel(r.month)}</span> },
    { key: "n", header: "Commandes", align: "right", hideBelow: 700, render: (r) => <span>{r.n} <span style={{ color: C.t3 }}>({r.n_buy} achats, {r.n_sell} ventes)</span></span> },
    { key: "v", header: "Volume", align: "right", render: (r) => money(r.vol_buy + r.vol_sell) },
    { key: "mg", header: "Marge réelle", align: "right", render: (r) => <span style={{ color: C.successText }}>{money(r.margin)}</span> },
    { key: "p", header: "Marge", align: "right", hideBelow: 560, render: (r) => <span style={{ color: C.t2 }}>{pct(r.margin, r.vol_buy + r.vol_sell)}</span> },
    // Rapprochement et clôture : ce que le comptable regarde en premier.
    { key: "k", header: "État", align: "right", hideBelow: 760, render: (r) => (
      <span style={{ display: "inline-flex", alignItems: "center", gap: 10, justifyContent: "flex-end" }}>
        {r.to_check ? <span style={{ color: C.warnText }}>{r.to_check} à vérifier</span> : <span style={{ color: C.t3 }}>Rapproché</span>}
        {closures?.get(r.month)?.action === "close" && <span title="Mois clôturé" style={{ display: "inline-flex", alignItems: "center", gap: 4, color: C.sage }}><Lock style={{ width: 13, height: 13 }} strokeWidth={2} />Clôturé</span>}
      </span>
    ) },
    { key: "go", header: "", align: "right", render: () => <ChevronRight style={{ width: 16, height: 16, color: C.t3, verticalAlign: "middle" }} /> },
  ];
  const netCols: Column<AcctNetwork>[] = [
    { key: "n", header: "Réseau", render: (r) => (
      <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
        {NET_LOGO[r.network] && <img src={`/coins/${NET_LOGO[r.network]}.svg`} alt="" width={18} height={18} style={{ borderRadius: 99 }} />}
        {NET_NAME[r.network] ?? r.network}
      </span>
    ) },
    { key: "c", header: "Commandes", align: "right", render: (r) => r.n },
    { key: "u", header: "Crypto", align: "right", hideBelow: 560, render: (r) => nfUsdt.format(r.usdt) },
    { key: "v", header: "Volume", align: "right", render: (r) => money(r.volume) },
    { key: "mg", header: "Marge réelle", align: "right", render: (r) => <span style={{ color: C.successText }}>{money(r.margin)}</span> },
  ];

  const nTodo = todo.items.length;
  return (
    <div className="ac-root" style={{ fontFamily: FONT }}>
      <style>{CSS}</style>
      {/* La bande jaune : ce qui demande une action ; à côté, la liste « À faire ». */}
      <Hero boxed eyebrow={`Comptabilité · ${periodLabel} · ${new Date().toLocaleDateString("fr-CA", { weekday: "long", day: "numeric", month: "long" })}`}
        title={!todo.t ? <span className="mute">…</span> : nTodo > 0
          ? <>{nTodo} chose{nTodo > 1 ? "s" : ""} à faire. <span className="mute">Bénéfice net {pnl ? money(pnl.net) : "…"} sur la période.</span></>
          : <>Comptes en ordre. <span className="mute">Bénéfice net {pnl ? money(pnl.net) : "…"} sur la période.</span></>}
        action={<>
          <div className="ac-per" role="group" aria-label="Période">
            {PERIODS.map((p) => <button key={p.id} type="button" aria-pressed={period === p.id} onClick={() => setPeriod(p.id)}>{p.label}</button>)}
          </div>
          <Button size="sm" onClick={() => exportAll()} disabled={exporting}
            icon={exporting ? <Loader2 style={{ width: 14, height: 14, animation: "spin 1s linear infinite" }} /> : <Download style={{ width: 14, height: 14 }} />}>
            {exporting ? "Préparation…" : "Excel pour le comptable"}
          </Button>
        </>}
        sub={t ? <>{money(t.margin)} de marge réelle sur {money(t.volume)} échangés ({pct(t.margin, t.volume)}), {t.n} commande{t.n > 1 ? "s" : ""} terminée{t.n > 1 ? "s" : ""}.</> : "Calcul en cours."}>
        <AccountingTodoList t={todo.t} items={todo.items} />
      </Hero>

      {/* Les onglets dans l'ordre du travail : le suivi, les saisies, puis les rapports. */}
      <Tabs<View> style={{ marginTop: 6 }} value={view} onChange={setView}
        items={[{ id: "overview", label: "Vue d'ensemble" }, { id: "bank", label: "Rapprochement bancaire" }, { id: "purchases", label: "Recharges" }, { id: "expenses", label: "Dépenses" }, { id: "journal", label: "Journal" }, { id: "statements", label: "États financiers" }]} />

      {err && <div style={{ marginTop: 16 }}><Notice tone="err">{err}</Notice></div>}
      {view === "journal" && <div style={{ marginTop: 24 }}><JournalView from={from} to={to} onChanged={() => setTick((n) => n + 1)} /></div>}
      {view === "statements" && <div style={{ marginTop: 24 }}><StatementsView key={tick} from={from} to={to} toLabel={new Date(new Date(to).getTime() - 1).toLocaleDateString("fr-CA", { day: "numeric", month: "long", year: "numeric" })} /></div>}
      {view === "bank" && <div style={{ marginTop: 24 }}><BankReconView from={from} to={to} onChanged={() => setTick((n) => n + 1)} /></div>}
      {view === "purchases" && <div style={{ marginTop: 24 }}><PurchasesView from={from} to={to} onChanged={() => setTick((n) => n + 1)} /></div>}
      {view === "expenses" && <div style={{ marginTop: 24 }}><ExpensesView from={from} to={to} onChanged={() => setTick((n) => n + 1)} /></div>}

      {view === "overview" && <>
        {/* 1. Les chiffres clés de la période. */}
        <div className="ac-kpis">
          <div className="ac-kpi">
            <span className="ac-k">Volume échangé</span>
            <p className="ac-v">{money(t?.volume ?? 0)}</p>
            <p className="ac-n">{t?.n_buy ?? 0} achat{(t?.n_buy ?? 0) > 1 ? "s" : ""} · {t?.n_sell ?? 0} vente{(t?.n_sell ?? 0) > 1 ? "s" : ""} · {nfUsdt.format(t?.usdt ?? 0)} {coinNow()}</p>
          </div>
          <div className="ac-kpi">
            <span className="ac-k">Marge réelle</span>
            <p className="ac-v" style={{ color: C.sage }}>{money(t?.margin ?? 0)}</p>
            <p className="ac-n">{pct(t?.margin ?? 0, t?.volume ?? 0)} du volume{t?.n ? ` · panier moyen ${money(t.volume / t.n)}` : ""}</p>
          </div>
          <div className="ac-kpi">
            <span className="ac-k">Bénéfice net</span>
            <p className="ac-v" style={{ color: (pnl?.net ?? 0) >= 0 ? C.t1 : C.coral }}>{pnl ? money(pnl.net) : "…"}</p>
            <p className="ac-n">après le coût des {coinNow()} et les dépenses</p>
          </div>
          <div className="ac-kpi">
            <span className="ac-k">À vérifier</span>
            <p className="ac-v" style={{ color: (t?.to_check ?? 0) ? C.coral : C.t1 }}>{t?.to_check ?? 0}</p>
            {(() => {
              const first = data?.months.find((m) => m.to_check > 0);
              return first
                ? <button type="button" onClick={() => openMonth(first.month, true)} style={{ all: "unset", cursor: "pointer", marginTop: 4, fontSize: 12.5, color: C.t2, textDecoration: "underline", textUnderlineOffset: 3 }}>Voir {(t?.to_check ?? 0) > 1 ? "les commandes" : "la commande"}</button>
                : <p className="ac-n">tout est rapproché</p>;
            })()}
          </div>
        </div>

        {/* 2. Le compte de résultat. */}
        <div className="ac-h"><b>Compte de résultat</b><small>Au coût moyen pondéré : chaque unité vendue sort au coût moyen du stock (recharges et {coinNow()} rachetés aux clients), puis les dépenses sont déduites.</small></div>
        <ProfitStatement pnl={pnl} />

        {/* 3. Mois par mois. */}
        <div className="ac-h"><b>Mois par mois</b><small>Commandes terminées. Ouvrez un mois pour voir chaque commande, son taux, sa marge, et le clôturer.</small></div>
        <DataTable rows={data?.months ?? []} columns={monthCols} rowKey={(r) => r.month} onRowClick={(r) => openMonth(r.month)}
          empty={<p style={{ margin: 0, padding: "24px 0", fontSize: 13, color: C.t3, textAlign: "center" }}>Aucune commande terminée sur cette période.</p>}
          mobile={(r) => (
            <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, color: C.t1 }}>{monthLabel(r.month)}</div>
                <div style={{ fontSize: 12.5, color: C.t3, marginTop: 2 }}>{r.n} commandes · {money(r.vol_buy + r.vol_sell)}</div>
              </div>
              <span style={{ fontSize: 14, color: C.successText, fontVariantNumeric: "tabular-nums" }}>{money(r.margin)}</span>
            </div>
          )} />

        {/* 4. Réseau par réseau. */}
        <div className="ac-h"><b>Réseau par réseau</b><small>Volume et marge de chaque réseau sur la période.</small></div>
        <DataTable rows={data?.networks ?? []} columns={netCols} rowKey={(r) => r.network}
          empty={<p style={{ margin: 0, padding: "24px 0", fontSize: 13, color: C.t3, textAlign: "center" }}>Rien sur cette période.</p>} />

        {/* 5. Définitions et exports. */}
        <div className="ac-h"><b>Définitions et exports</b></div>
        <p style={{ margin: 0, fontSize: 13, lineHeight: 1.65, color: C.t3, maxWidth: 760 }}>
          Marge réelle : pour un achat, le montant payé par le client moins la valeur de la cryptomonnaie au taux du marché du moment ; pour une vente, l'inverse.
          Le gaz de réseau (BNB, SOL, POL… acheté pour les envois) se saisit comme une dépense, catégorie « Gaz de réseau ».
          {t?.unpriced ? ` ${t.unpriced} commande${t.unpriced > 1 ? "s" : ""} sans taux du marché connu ne compte${t.unpriced > 1 ? "nt" : ""} pas dans la marge.` : ""}
        </p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 14 }}>
          <Button size="sm" variant="ghost" onClick={() => exportAll("orders")} disabled={exporting} icon={<Download style={{ width: 14, height: 14 }} />}>Commandes en CSV</Button>
          <Button size="sm" variant="ghost" onClick={() => exportAll("journal")} disabled={exporting} icon={<Download style={{ width: 14, height: 14 }} />}>Journal général en CSV (QuickBooks, Sage)</Button>
        </div>
      </>}

      {month && <AccountingMonth key={`${month.key}:${month.check}`} month={month.key} initialCheck={month.check} summary={data?.months.find((m) => m.month === month.key) ?? null}
        onClose={() => setMonth(null)} onOpenOrder={onOpenOrder} onChanged={() => setTick((n) => n + 1)} />}
    </div>
  );
};

export default AccountingPanel;
