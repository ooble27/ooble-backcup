import { useEffect, useState } from "react";
import { Check, Copy, Loader2, RefreshCw } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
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
  const [topUp, setTopUp] = useState<StockRow | null>(null);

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
    { key: "x", header: "", align: "right", render: (r) => r.address
      ? <Button size="sm" onClick={(e) => { e.stopPropagation(); setTopUp(r); }}>Recharger</Button>
      : null },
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
        </Button>} />

      <p style={{ margin: "18px 0 0", fontSize: 15, lineHeight: 1.9, color: C.t2 }}>
        Stock en {open.length > 1 ? <Opts value={asset} options={open.map((a) => ({ v: a.id, label: a.symbol }))} onChange={(v) => setAsset(v as StockRow["asset"])} /> : <b style={{ color: C.t1, fontWeight: 600 }}>{SYM[asset]}</b>}
      </p>
      {err && <div style={{ marginTop: 16 }}><Notice tone="warn">{rows?.length
        ? `Le stock n'a pas pu être relu pour l'instant : les chiffres affichés datent du relevé ${ago(lastAt)}. Nouvel essai dans une minute.`
        : "Le stock n'a pas pu être lu pour l'instant. Nouvel essai dans une minute."}</Notice></div>}
      {low.length > 0 && (
        <p style={{ margin: "18px 0 0", fontSize: 14, color: C.t2 }}>
          <span style={{ color: C.coral }}>À recharger :</span> {low.map((r) => `${NET_NAME[r.network] ?? r.network} (${nfUsdt.format(r.available ?? 0)} ${SYM[asset]})`).join(", ")}.
        </p>
      )}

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
              {r.address && <Button size="sm" onClick={(e) => { e.stopPropagation(); setTopUp(r); }}>Recharger</Button>}
            </div>
          )} />
      </Section>

      <p style={{ margin: "22px 0 0", fontSize: 12.5, lineHeight: 1.6, color: C.t3, maxWidth: 760 }}>
        Le stock sert à savoir quand recharger : il n'empêche jamais un client de commander. « Recharger » donne l'adresse du portefeuille d'envoi : elle permet seulement d'y déposer, jamais d'en retirer. Les retraits se font uniquement depuis MetaMask ou Solflare. Les recharges se saisissent ensuite dans Comptabilité › Recharges.
      </p>

      {topUp && <TopUpPanel row={topUp} onClose={() => setTopUp(null)} />}
      {edit && <ThresholdPanel row={edit} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); setTick((n) => n + 1); }} />}
    </div>
  );
};

/** Jeton de frais (gaz) de chaque réseau : à déposer sur la même adresse que les USDC. */
const GAS_NAME: Record<string, string> = { bep20: "BNB", polygon: "POL", avalanche: "AVAX", spl: "SOL", erc20: "ETH", trc20: "TRX" };

/**
 * Recharger un portefeuille d'envoi : l'adresse (relevée par le serveur à partir de sa propre clé, jamais saisie à la main),
 * un code QR et les consignes. Aucune action de retrait n'existe ici : une adresse ne permet que de recevoir.
 */
function TopUpPanel({ row, onClose }: { row: StockRow; onClose: () => void }) {
  const [copied, setCopied] = useState<"a" | "m" | null>(null);
  const net = NET_NAME[row.network] ?? row.network;
  const sym = SYM[row.asset];
  const gas = row.gasSymbol ?? GAS_NAME[row.network] ?? "le jeton du réseau";
  const address = row.address ?? "";
  const copy = async (text: string, k: "a" | "m") => {
    try { await navigator.clipboard.writeText(text); setCopied(k); window.setTimeout(() => setCopied(null), 1800); } catch { /* presse-papiers refusé */ }
  };
  const message = `Recharge Ooble · ${sym} sur ${net}\nAdresse : ${address}\nEnvoyer uniquement des ${sym} (ou du ${gas} pour les frais) sur le réseau ${net}. Tout autre réseau ou jeton serait perdu.`;
  return (
    <SidePanel title={`Recharger · ${net}`} subtitle={`Portefeuille d'envoi de la plateforme · ${sym}`} onClose={onClose}
      footer={<>
        <Button variant="ghost" onClick={() => copy(message, "m")} icon={copied === "m" ? <Check style={{ width: 14, height: 14 }} /> : undefined}>{copied === "m" ? "Consignes copiées" : "Copier les consignes"}</Button>
        <Button variant="primary" onClick={() => copy(address, "a")} icon={copied === "a" ? <Check style={{ width: 14, height: 14 }} /> : <Copy style={{ width: 14, height: 14 }} />}>{copied === "a" ? "Adresse copiée" : "Copier l'adresse"}</Button>
      </>}>
      <div style={{ display: "flex", justifyContent: "center", padding: "6px 0 4px" }}>
        <div style={{ background: "#fff", padding: 14, borderRadius: 18, lineHeight: 0 }}>
          <QRCodeSVG value={address} size={176} level="M" />
        </div>
      </div>
      <div style={{ marginTop: 18, fontSize: 12.5, color: C.t3 }}>Adresse {net}</div>
      <div style={{ marginTop: 6, padding: "12px 14px", borderRadius: 14, background: C.l2, fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: 13.5, lineHeight: 1.55, color: C.t1, wordBreak: "break-all", userSelect: "all" }}>
        {address}
      </div>
      <ul style={{ margin: "20px 0 0", padding: 0, listStyle: "none", display: "grid", gap: 12, fontSize: 14, lineHeight: 1.6, color: C.t2 }}>
        <li><b style={{ color: C.t1, fontWeight: 600 }}>Uniquement des {sym} sur {net}.</b> Un autre jeton, ou le bon jeton sur un autre réseau, serait perdu.</li>
        <li>Les frais d'envoi se paient en <b style={{ color: C.t1, fontWeight: 600 }}>{gas}</b> : on en dépose sur cette même adresse.</li>
        <li>Faites d'abord un petit envoi d'essai, puis le reste. Le solde se met à jour au prochain relevé (5 minutes au plus, ou « Relever maintenant »).</li>
        <li>Cette adresse permet seulement de <b style={{ color: C.t1, fontWeight: 600 }}>recevoir</b>. On peut la donner sans risque à la personne qui fait la recharge.</li>
      </ul>
    </SidePanel>
  );
}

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
