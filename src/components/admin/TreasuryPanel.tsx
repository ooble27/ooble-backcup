import { useEffect, useState } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { nfUsdt } from "@/lib/adminOrders";
import { NET_LOGO, NET_NAME } from "@/lib/accounting";
import { loadTreasury, peekTreasury, setThreshold, type StockRow } from "@/lib/ledger";
import { useCan } from "@/lib/roles";
import { useAppSettings } from "@/lib/settings";
import { C, FONT } from "./adminTheme";
import { Button, Notice, SidePanel } from "./ui";
import { DataTable, Section, type Column } from "./layout";
import { GR_CSS, Opts } from "./GrowthPanel";
import { Hero } from "./heroes";
import { DayDots, Rings, VizTitle, type RingItem } from "./vizArt";
import { ago } from "./settingsUi";
import { networkLive, openAssets } from "@/lib/assets";

/**
 * Trésorerie : le stock de cryptomonnaie de chaque réseau ouvert, relevé sur la blockchain toutes les 5 minutes,
 * ce que réservent les achats en cours, et le seuil sous lequel l'équipe est prévenue.
 * Lecture seule : le stock n'empêche jamais un client de commander.
 */

const SYM = { usdt: "USDT", usdc: "USDC" } as const;
const amt = (n: number | null, a: StockRow["asset"]) => (n == null ? "–" : `${nfUsdt.format(n)} ${SYM[a]}`);

/** Courbe des 30 derniers jours (un relevé par jour), sans axes. */
function Spark({ points }: { points: { day: string; usdt: number }[] }) {
  if (points.length < 2) return <span style={{ color: C.t3, fontSize: 12 }}>–</span>;
  const w = 120, h = 28, max = Math.max(...points.map((p) => p.usdt), 1), min = Math.min(...points.map((p) => p.usdt), 0);
  const x = (i: number) => (i / (points.length - 1)) * w, y = (v: number) => h - 2 - ((v - min) / Math.max(1, max - min)) * (h - 4);
  const d = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(p.usdt).toFixed(1)}`).join(" ");
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden style={{ display: "block", marginLeft: "auto" }}>
      <path d={d} fill="none" stroke={C.sage} strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

const RING_COLORS = [C.vzGreen, C.vzIndigo, C.sun, C.sage];

/** Un anneau par réseau : la part disponible du plus gros stock, et le seuil d'alerte en repère. */
function StockRings({ rows, sym, total }: { rows: StockRow[]; sym: string; total: number }) {
  if (!rows.length) return null;
  const max = Math.max(1, ...rows.map((r) => Math.max(r.usdt ?? 0, r.alertEnabled ? r.threshold : 0)));
  const items: RingItem[] = [...rows].sort((x, y) => (y.available ?? 0) - (x.available ?? 0)).map((r, i) => {
    const avail = Math.max(0, r.available ?? 0), low = r.alertEnabled && avail < r.threshold;
    return {
      id: r.network, label: NET_NAME[r.network] ?? r.network, value: avail, max, mark: r.alertEnabled ? r.threshold : undefined,
      color: low ? C.vzCoral : RING_COLORS[i % RING_COLORS.length],
      note: `${low ? "Sous le seuil · " : ""}${nfUsdt.format(r.reserved)} réservés`,
    };
  });
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <VizTitle>Disponible par réseau · trait : seuil d'alerte</VizTitle>
      <Rings items={items} center={nfUsdt.format(total)} centerSub={`${sym} disponibles`} />
    </div>
  );
}

/** Le stock total jour par jour (somme des réseaux), en cercles. */
function StockDays({ rows, sym }: { rows: StockRow[]; sym: string }) {
  const byDay = new Map<string, number>();
  for (const r of rows) for (const p of r.history) byDay.set(p.day, (byDay.get(p.day) ?? 0) + p.usdt);
  const pts = [...byDay.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([day, value]) => ({ day, value }));
  if (pts.length < 2) return null;
  const delta = pts[pts.length - 1].value - pts[0].value;
  return (
    <section style={{ marginTop: 34, display: "grid", gap: 14 }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
        <b style={{ fontSize: 15, fontWeight: 600, color: C.t1 }}>Le stock, jour par jour</b>
        <span style={{ fontSize: 13, color: delta >= 0 ? C.sage : C.coral, fontVariantNumeric: "tabular-nums" }}>{delta >= 0 ? "+" : "−"}{nfUsdt.format(Math.abs(delta))} {sym} en {pts.length} jours</span>
      </div>
      <DayDots points={pts} unit={sym} />
    </section>
  );
}

const TreasuryPanel = () => {
  const can = useCan();
  const [all, setRows] = useState<StockRow[] | null>(() => peekTreasury());
  // Une cryptomonnaie à la fois : la principale ouverte d'abord (USDC si ouvert).
  const settings = useAppSettings();
  const [assetPick, setAsset] = useState<StockRow["asset"] | null>(null);
  const open = openAssets(settings);
  const asset: StockRow["asset"] = assetPick && settings.assets[assetPick] ? assetPick : open[0].id;
  const rows = all ? all.filter((r) => r.asset === asset && networkLive(settings, r.network)) : null;
  const usdt = (n: number | null) => amt(n, asset);
  const [err, setErr] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const [busy, setBusy] = useState(false);
  const [edit, setEdit] = useState<StockRow | null>(null);

  useEffect(() => {
    let on = true;
    loadTreasury().then((r) => { if (on) { setRows(r); setErr(null); } }).catch((e: Error) => { if (on) setErr(e.message); });
    return () => { on = false; };
  }, [tick]);
  // Rafraîchi chaque minute tant que la page est ouverte.
  useEffect(() => { const id = window.setInterval(() => setTick((n) => n + 1), 60_000); return () => window.clearInterval(id); }, []);

  const refreshNow = async () => {
    setBusy(true);
    await supabase.functions.invoke("usdt-payout", { body: { action: "snapshot" } }).catch(() => undefined);
    setBusy(false);
    setTick((n) => n + 1);
  };

  const live = (rows ?? []).filter((r) => r.usdt != null);
  const total = live.reduce((s, r) => s + (r.usdt ?? 0), 0);
  const reserved = live.reduce((s, r) => s + r.reserved, 0);
  const available = live.reduce((s, r) => s + (r.available ?? 0), 0);
  const low = live.filter((r) => r.alertEnabled && (r.available ?? 0) < r.threshold);
  const lastAt = live.map((r) => r.takenAt).filter(Boolean).sort().pop() ?? null;

  const cols: Column<StockRow>[] = [
    { key: "n", header: "Réseau", render: (r) => (
      <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
        {NET_LOGO[r.network] && <img src={`/coins/${NET_LOGO[r.network]}.svg`} alt="" width={18} height={18} style={{ borderRadius: 99 }} />}
        <span style={{ color: C.t1 }}>{NET_NAME[r.network] ?? r.network}</span>
      </span>
    ) },
    { key: "s", header: "Solde", align: "right", sort: (r) => r.usdt ?? -1, render: (r) => r.usdt == null ? <span style={{ color: C.t3 }}>Pas de portefeuille d'envoi</span> : usdt(r.usdt) },
    { key: "r", header: "Réservé", align: "right", hideBelow: 700, render: (r) => r.usdt == null ? "" : (
      <span style={{ color: C.t2 }}>{usdt(r.reserved)}{r.reservedN ? <span style={{ color: C.t3 }}> · {r.reservedN} achat{r.reservedN > 1 ? "s" : ""}</span> : null}</span>
    ) },
    { key: "a", header: "Disponible", align: "right", sort: (r) => r.available ?? -1, render: (r) => r.usdt == null ? "" : (
      <span style={{ color: r.alertEnabled && (r.available ?? 0) < r.threshold ? C.coral : C.t1, fontWeight: 500 }}>{usdt(r.available)}</span>
    ) },
    { key: "g", header: "Gaz", align: "right", hideBelow: 820, render: (r) => r.gas == null ? "" : (
      <span style={{ color: r.minGas != null && r.gas < r.minGas * 2 ? C.coral : C.t2 }}>{r.gas.toLocaleString("fr-CA", { maximumFractionDigits: 4 })} {r.gasSymbol}</span>
    ) },
    { key: "t", header: "Alerte sous", align: "right", hideBelow: 560, render: (r) => (
      can("treasury.configure")
        ? <button type="button" onClick={(e) => { e.stopPropagation(); setEdit(r); }} style={{ all: "unset", cursor: "pointer", color: r.alertEnabled ? C.t2 : C.t3, textDecoration: "underline", textUnderlineOffset: 3 }}>{r.alertEnabled ? usdt(r.threshold) : "Désactivée"}</button>
        : <span style={{ color: C.t3 }}>{r.alertEnabled ? usdt(r.threshold) : "Désactivée"}</span>
    ) },
    { key: "h", header: "30 jours", align: "right", hideBelow: 960, render: (r) => <Spark points={r.history} /> },
  ];

  return (
    <div style={{ fontFamily: FONT }}>
      <style>{GR_CSS}</style>
      <Hero eyebrow={`Trésorerie · ${new Date().toLocaleDateString("fr-CA", { weekday: "long", day: "numeric", month: "long" })}`}
        title={low.length
          ? <>{low.length} réseau{low.length > 1 ? "x" : ""} à recharger. <span className="mute">{nfUsdt.format(available)} {SYM[asset]} disponibles sur {live.length} réseau{live.length > 1 ? "x" : ""}.</span></>
          : <>{nfUsdt.format(available)} {SYM[asset]} disponibles <span className="mute">sur {live.length} réseau{live.length > 1 ? "x" : ""}.</span></>}
        sub={rows === null ? "Lecture du stock…" : live.length === 0
          ? "Aucun relevé pour l'instant : le premier arrive dans les 5 minutes."
          : <>Solde total {nfUsdt.format(total)} {SYM[asset]}, dont <b style={{ color: C.t1, fontWeight: 600 }}>{nfUsdt.format(reserved)} {SYM[asset]}</b> réservés par les achats en cours. Relevé {ago(lastAt)}.</>}
        action={<Button size="sm" onClick={refreshNow} disabled={busy}
          icon={busy ? <Loader2 style={{ width: 14, height: 14, animation: "spin 1s linear infinite" }} /> : <RefreshCw style={{ width: 14, height: 14 }} />}>
          {busy ? "Relevé…" : "Relever maintenant"}
        </Button>}>
        {live.length > 0 ? <StockRings rows={live} sym={SYM[asset]} total={available} /> : null}
      </Hero>
      <StockDays rows={live} sym={SYM[asset]} />

      <p style={{ margin: "18px 0 0", fontSize: 15, lineHeight: 1.9, color: C.t2 }}>
        Stock en {open.length > 1 ? <Opts value={asset} options={open.map((a) => ({ v: a.id, label: a.symbol }))} onChange={(v) => setAsset(v as StockRow["asset"])} /> : <b style={{ color: C.t1, fontWeight: 600 }}>{SYM[asset]}</b>}
      </p>
      {err && <div style={{ marginTop: 16 }}><Notice tone="err">{err}</Notice></div>}

      <Section title="Par réseau" description={`Disponible = solde − ${SYM[asset]} réservés par les achats pas encore envoyés. Sous le seuil, l'équipe reçoit une alerte par courriel (au plus une fois toutes les 6 heures). Seuls les réseaux ouverts s'affichent.`}>
        <DataTable rows={rows ?? []} columns={cols} rowKey={(r) => `${r.network}:${r.asset}`}
          empty={<p style={{ margin: 0, padding: "24px 0", fontSize: 13, color: C.t3, textAlign: "center" }}>Lecture du stock…</p>}
          mobile={(r) => (
            <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, color: C.t1 }}>{NET_NAME[r.network] ?? r.network}</div>
                <div style={{ fontSize: 12.5, color: C.t3, marginTop: 2 }}>{r.usdt == null ? "Pas de portefeuille d'envoi" : `Réservé ${usdt(r.reserved)}`}</div>
              </div>
              <span style={{ fontSize: 14, color: r.alertEnabled && (r.available ?? 0) < r.threshold ? C.coral : C.t1, fontVariantNumeric: "tabular-nums" }}>{r.usdt == null ? "" : usdt(r.available)}</span>
            </div>
          )} />
      </Section>

      <p style={{ margin: "22px 0 0", fontSize: 12.5, lineHeight: 1.6, color: C.t3, maxWidth: 760 }}>
        Le stock sert à savoir quand recharger : il n'empêche jamais un client de commander. Les recharges se saisissent dans Comptabilité › Recharges.
      </p>

      {edit && <ThresholdPanel row={edit} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); setTick((n) => n + 1); }} />}
    </div>
  );
};

function ThresholdPanel({ row, onClose, onSaved }: { row: StockRow; onClose: () => void; onSaved: () => void }) {
  const [value, setValue] = useState(String(row.threshold));
  const [enabled, setEnabled] = useState(row.alertEnabled ? "on" : "off");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const n = Number(value.replace(",", "."));
  const save = async () => {
    setBusy(true);
    const r = await setThreshold(row.network, n, enabled === "on", row.asset);
    setBusy(false);
    if (r.error) setErr(r.error); else onSaved();
  };
  return (
    <SidePanel title={`Alerte · ${NET_NAME[row.network] ?? row.network} · ${SYM[row.asset]}`} subtitle="Prévenir l'équipe quand le disponible passe sous ce seuil" onClose={onClose}
      footer={<><Button variant="ghost" onClick={onClose}>Annuler</Button><Button variant="primary" onClick={save} disabled={busy || !Number.isFinite(n) || n < 0}>Enregistrer</Button></>}>
      <style>{GR_CSS}</style>
      <p style={{ margin: 0, fontSize: 15, lineHeight: 1.9, color: C.t2 }}>
        Alerte <Opts value={enabled} options={[{ v: "on", label: "activée" }, { v: "off", label: "désactivée" }]} onChange={setEnabled} />
      </p>
      <label style={{ display: "block", marginTop: 22 }}>
        <span style={{ fontSize: 12.5, color: C.t3 }}>Seuil en {SYM[row.asset]}</span>
        <input className="gr-in" inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value.replace(/[^\d.,]/g, ""))} disabled={enabled === "off"} />
      </label>
      {err && <div style={{ marginTop: 16 }}><Notice tone="err">{err}</Notice></div>}
    </SidePanel>
  );
}

export default TreasuryPanel;
