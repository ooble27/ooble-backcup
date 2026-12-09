/**
 * Tableau de bord : ce qu'il faut faire maintenant, les chiffres de la
 * période, le volume jour par jour, les commandes par statut, l'entonnoir
 * client et l'origine des inscriptions. Surfaces plates, aucun encadré.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronRight, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { fetchCached, peek } from "@/lib/adminCache";
import { nfCad, nfUsdt, type AdminOrder } from "@/lib/adminOrders";
import {
  getVolumeMetrics, getMarginMetrics, getOrderStatusCounts, getDailyVolume,
  getCustomerFunnel, getComplianceAlertsCount, getPendingActionsCount,
  type VolumeMetrics, type MarginMetrics, type OrderStatusCounts,
  type CustomerFunnel, type ComplianceAlertsCount, type DailyVolumePoint,
} from "@/lib/kpi";
import { C, FONT } from "./adminTheme";
import OriginsCard from "./OriginsCard";
import { HundredSignups } from "./viz";
import { coinNow } from "@/lib/assets";

interface KpiDashboardProps {
  orders: AdminOrder[];
  onNavigate?: (target: "queue" | "orders" | "compliance") => void;
}

type Period = "1" | "7" | "30";
const PERIODS: { id: Period; label: string }[] = [{ id: "1", label: "24 h" }, { id: "7", label: "7 jours" }, { id: "30", label: "30 jours" }];

const money = (n: number) => (
  n >= 1_000_000 ? `${(n / 1_000_000).toLocaleString("fr-CA", { maximumFractionDigits: 1 })} M $`
    : n >= 10_000 ? `${(n / 1000).toLocaleString("fr-CA", { maximumFractionDigits: 1 })} k $`
      : `${nfCad.format(n)} $`
).replace(/\s/g, "\u00a0"); // le montant et son symbole restent sur la même ligne

const pct = (p: number | null) => (p === null || !Number.isFinite(p) ? null : `${p >= 0 ? "+" : ""}${p.toFixed(1)} %`);

type Snapshot = {
  v: VolumeMetrics; m: MarginMetrics; s: OrderStatusCounts; p: number; f: CustomerFunnel; c: ComplianceAlertsCount; d: DailyVolumePoint[];
};

/** Chiffres agrégés seulement (aucune donnée client) : gardés aussi pour la prochaine ouverture. */
export const fetchSnapshot = async (days: number): Promise<Snapshot> => {
  const [v, m, s, p, f, c, d] = await Promise.all([
    getVolumeMetrics({ periodDays: days }),
    getMarginMetrics({ periodDays: days }),
    getOrderStatusCounts(),
    getPendingActionsCount(),
    getCustomerFunnel(),
    getComplianceAlertsCount(),
    getDailyVolume({ days: Math.max(14, days) }),
  ]);
  return { v, m, s, p, f, c, d };
};

const KpiDashboard = ({ onNavigate }: KpiDashboardProps) => {
  const [period, setPeriod] = useState<Period>("1");
  const days = Number(period);
  // Le dernier état connu s'affiche tout de suite ; la mise à jour arrive en arrière-plan.
  const [snap, setSnap] = useState<Snapshot | undefined>(() => peek<Snapshot>(`kpi.${days}`)?.value);
  useEffect(() => { setSnap((cur) => peek<Snapshot>(`kpi.${days}`)?.value ?? cur); }, [days]);
  const load = useCallback(async () => {
    setSnap(await fetchCached(`kpi.${days}`, () => fetchSnapshot(days), { persist: true }));
  }, [days]);
  const loading = !snap;
  const volume = snap?.v ?? null, margin = snap?.m ?? null, statuses = snap?.s ?? null, pending = snap?.p ?? 0;
  const funnel = snap?.f ?? null, daily = snap?.d ?? [], compliance = snap?.c ?? { open: 0, critical: 0 };

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    const channel = supabase
      .channel("kpi-dashboard")
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, () => load())
      .on("postgres_changes", { event: "*", schema: "public", table: "profiles" }, () => load())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [load]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Bonjour" : hour < 18 ? "Bon après-midi" : "Bonsoir";
  const today = new Date().toLocaleDateString("fr-CA", { weekday: "long", day: "numeric", month: "long" });
  const label = PERIODS.find((p) => p.id === period)!.label;

  const todo = [
    pending > 0 && { n: pending, text: `commande${pending > 1 ? "s" : ""} payée${pending > 1 ? "s" : ""} à traiter`, sub: "dans la file d'attente", go: "queue" as const, tone: "danger" },
    compliance.open > 0 && { n: compliance.open, text: `alerte${compliance.open > 1 ? "s" : ""} de conformité ouverte${compliance.open > 1 ? "s" : ""}`, sub: compliance.critical ? `dont ${compliance.critical} critique${compliance.critical > 1 ? "s" : ""}` : "à examiner", go: "compliance" as const, tone: "warn" },
  ].filter(Boolean) as { n: number; text: string; sub: string; go: "queue" | "compliance"; tone: string }[];

  const stats = [
    { label: "Achats", color: C.sage, value: loading || !volume ? "…" : money(volume.period.buyCad), hint: volume ? `${volume.period.buyCount} commande${volume.period.buyCount > 1 ? "s" : ""}${pct(volume.changePct) ? ` · volume ${pct(volume.changePct)}` : ""}` : "" },
    { label: "Ventes", color: C.coral, value: loading || !volume ? "…" : money(volume.period.sellCad), hint: volume ? `${volume.period.sellCount} commande${volume.period.sellCount > 1 ? "s" : ""}` : "" },
    { label: "Marge brute", color: C.t1, value: loading || !margin ? "…" : money(margin.marginCad), hint: margin ? `${margin.completedCount} terminée${margin.completedCount > 1 ? "s" : ""}${pct(margin.changePct) ? ` · ${pct(margin.changePct)}` : ""}` : "" },
    { label: `${coinNow()} échangés`, color: C.t1, value: loading || !volume ? "…" : nfUsdt.format(volume.totalUsdt), hint: label },
  ];

  return (
    <div style={{ fontFamily: FONT, color: C.t1 }}>
      <style>{KD_CSS}</style>
      {/* La carte jaune : le volume de la période ; à côté, ce qui demande une action. */}
      <section className="hz viz">
        <div className="hz-y">
          <p className="hz-eye">{today.charAt(0).toUpperCase() + today.slice(1)} · en direct</p>
          <h1 className="hz-title">
            {greeting}.<br />
            {loading || !volume ? "…" : money(volume.totalCad)}{" "}
            <span className="mute">échangés{period === "1" ? " en 24 h" : period === "7" ? " cette semaine" : " ce mois-ci"}.</span>
          </h1>
          <div className="kd-per" role="group" aria-label="Période">
            {PERIODS.map((p) => <button key={p.id} type="button" aria-pressed={period === p.id} onClick={() => setPeriod(p.id)}>{p.label}</button>)}
          </div>
        </div>
        <div className="hz-v bare" style={{ justifyContent: "flex-start" }}>
          <span className="kd-k">À faire</span>
          {todo.length === 0 ? (
            <p style={{ margin: "14px 0 0", display: "flex", alignItems: "flex-start", gap: 10, fontSize: 14.5, lineHeight: 1.5, color: C.t2 }}>
              <ShieldCheck style={{ width: 18, height: 18, color: C.sage, flexShrink: 0, marginTop: 2 }} />
              Rien d'urgent : aucune commande payée en attente, aucune alerte ouverte.
            </p>
          ) : todo.map((t) => (
            <button key={t.go} type="button" className="kd-todo" onClick={() => onNavigate?.(t.go)}>
              <span className="kd-n" style={{ color: t.tone === "danger" ? C.coral : C.t1 }}>{t.n}</span>
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: "block", fontSize: 15, color: C.t1 }}>{t.text}</span>
                <span style={{ display: "block", fontSize: 12.5, color: C.t3, marginTop: 2 }}>{t.sub}</span>
              </span>
              <ChevronRight className="kd-go" style={{ width: 18, height: 18 }} />
            </button>
          ))}
        </div>
      </section>

      <div className="kd-stats">
        {stats.map((x) => (
          <div key={x.label} className="kd-card">
            <span className="kd-k">{x.label}</span>
            <p style={{ margin: "10px 0 0", fontSize: 28, fontWeight: 600, letterSpacing: "-0.04em", color: x.color, fontVariantNumeric: "tabular-nums" }}>{x.value}</p>
            <p style={{ margin: "4px 0 0", fontSize: 12.5, color: C.t3 }}>{x.hint || "\u00a0"}</p>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 40 }}>
        <div className="kd-h"><span><b>Volume par jour</b><small>Les {daily.length} derniers jours, en dollars canadiens.</small></span></div>
        <VolumeChart data={daily} />
      </div>

      <div className="kd-two">
        <div className="kd-card">
          <div className="kd-h"><span><b>Où en sont les commandes</b></span><LinkButton onClick={() => onNavigate?.("orders")}>Toutes les commandes</LinkButton></div>
          {statuses && <StatusNumbers s={statuses} />}
        </div>
        <div className="kd-card">
          <div className="kd-h"><span><b>Parcours des inscrits</b></span></div>
          {funnel && <HundredSignups f={funnel} />}
        </div>
      </div>

      <div className="kd-card" style={{ marginTop: 40 }}>
        <div className="kd-h"><span><b>Origine des inscriptions</b></span></div>
        <OriginsCard />
      </div>
    </div>
  );
};

const KD_CSS = `
.kd-per { display: inline-flex; gap: 4px; margin-top: 20px; padding: 4px; border-radius: 12px; background: rgba(20,17,15,.08); }
.kd-per button { height: 30px; padding: 0 13px; border: none; border-radius: 9px; background: none; font: inherit; font-size: 13px; color: rgba(20,17,15,.72); cursor: pointer; }
.kd-per button[aria-pressed="true"] { background: #14110f; color: #fff; }
.kd-per button:focus-visible { outline: 2px solid #14110f; outline-offset: 2px; }
.kd-k { font-size: 11px; letter-spacing: .14em; text-transform: uppercase; font-weight: 500; color: var(--a-t3); }
.kd-todo { all: unset; box-sizing: border-box; cursor: pointer; display: flex; align-items: center; gap: 14px; width: 100%; padding: 13px 0; }
.kd-todo + .kd-todo { border-top: 1px solid var(--a-bds); }
.kd-n { font-size: 30px; font-weight: 600; letter-spacing: -0.04em; font-variant-numeric: tabular-nums; min-width: 34px; }
.kd-todo .kd-go { color: var(--a-t3); transition: transform .25s cubic-bezier(.22,1,.36,1), color .2s; }
.kd-todo:hover .kd-go { transform: translateX(4px); color: var(--a-t1); }
.kd-todo:focus-visible { outline: 2px solid var(--a-accent); outline-offset: 4px; border-radius: 6px; }
.kd-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 22px 24px; margin-top: 8px; }
.kd-card { min-width: 0; padding: 4px 0; }
.kd-stats .kd-card + .kd-card { border-left: 1px solid var(--a-bds); padding-left: 24px; }
@media (max-width: 860px) { .kd-stats .kd-card + .kd-card { border-left: none; padding-left: 0; } }
.kd-two { display: grid; grid-template-columns: repeat(auto-fit, minmax(380px, 1fr)); gap: 30px 64px; margin-top: 40px; align-items: start; }
@media (max-width: 520px) { .kd-two { grid-template-columns: minmax(0, 1fr); } }
.kd-h { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 16px; }
.kd-h b { display: block; font-size: 15px; font-weight: 600; color: var(--a-t1); }
.kd-h small { display: block; margin-top: 3px; font-size: 12.5px; color: var(--a-t3); }
@media (prefers-reduced-motion: reduce) { .kd-todo .kd-go { transition: none; } }
`;

export default KpiDashboard;

function LinkButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" className="ui-btn ui-btn-ghost" onClick={onClick}
      style={{ display: "inline-flex", alignItems: "center", gap: 4, height: 30, padding: "0 8px", borderRadius: 8, border: "none", background: "transparent", color: C.t2, fontFamily: FONT, fontSize: 13, cursor: "pointer" }}>
      {children}<ChevronRight style={{ width: 14, height: 14 }} />
    </button>
  );
}

/* ─── Volume quotidien : barres empilées achats / ventes ─── */

function VolumeChart({ data }: { data: DailyVolumePoint[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((d) => d.totalCad));
  const nice = useMemo(() => {
    const p = Math.pow(10, Math.floor(Math.log10(max)));
    const step = [1, 2, 2.5, 5, 10].map((m) => m * p).find((s) => max / s <= 4) ?? p * 10;
    return { top: Math.ceil(max / step) * step, step };
  }, [max]);
  const W = 1000; const H = 220; const padL = 0; const padB = 22;
  // (le haut de l'échelle est écrit en haut à gauche, sur la première ligne)
  const bw = data.length ? (W - padL) / data.length : 0;
  const y = (v: number) => (H - padB) * (1 - v / nice.top);
  const ticks: number[] = [];
  for (let v = 0; v <= nice.top + 1e-9; v += nice.step) ticks.push(v);
  const total = data.reduce((s, d) => s + d.totalCad, 0);
  const h = hover !== null ? data[hover] : null;
  const dayLabel = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString("fr-CA", { day: "numeric", month: "short" });

  if (!data.length) return <p style={{ fontSize: 13, color: C.t3 }}>Chargement…</p>;

  return (
    <div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 18, flexWrap: "wrap", marginBottom: 14, fontSize: 12.5, color: C.t2 }}>
        <span style={{ color: C.sage, fontWeight: 500 }}>Achats</span>
        <span style={{ color: C.coral, fontWeight: 500 }}>Ventes</span>
        <span style={{ flex: 1 }} />
        <span style={{ fontVariantNumeric: "tabular-nums", color: h ? C.t1 : C.t3 }}>
          {h ? <>{dayLabel(h.date)} · {money(h.totalCad)} <span style={{ color: C.t3 }}>({money(h.buyCad)} achats, {money(h.sellCad)} ventes)</span></> : <>Total {money(total)} · survolez une barre</>}
        </span>
      </div>
      <div style={{ position: "relative" }} onMouseLeave={() => setHover(null)}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ width: "100%", height: 220, display: "block", overflow: "visible" }} role="img"
          aria-label={`Volume quotidien, total ${money(total)}`}>
          {ticks.map((t) => (
            <line key={t} x1={0} x2={W} y1={y(t)} y2={y(t)} stroke="var(--a-bds)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
          ))}
          {data.map((d, i) => {
            const x = padL + i * bw + bw * 0.18;
            const w = bw * 0.64;
            const buyH = (H - padB) - y(d.buyCad);
            const sellH = (H - padB) - y(d.sellCad);
            const base = H - padB;
            const dim = hover !== null && hover !== i;
            return (
              <g key={d.date} opacity={dim ? 0.45 : 1} style={{ transition: "opacity .15s" }}>
                {d.buyCad > 0 && <rect x={x} y={base - buyH} width={w} height={Math.max(1, buyH)} rx={3} fill="var(--a-sage)" />}
                {d.sellCad > 0 && <rect x={x} y={base - buyH - sellH - (d.buyCad > 0 ? 2 : 0)} width={w} height={Math.max(1, sellH)} rx={3} fill="var(--a-coral)" />}
                <rect x={padL + i * bw} y={0} width={bw} height={H} fill="transparent" onMouseEnter={() => setHover(i)} onClick={() => setHover(i)} />
              </g>
            );
          })}
        </svg>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, color: C.t3, marginTop: 6, fontVariantNumeric: "tabular-nums" }}>
          <span>{dayLabel(data[0].date)}</span>
          <span>{dayLabel(data[Math.floor(data.length / 2)].date)}</span>
          <span>Aujourd'hui</span>
        </div>
        <span style={{ position: "absolute", top: 4, left: 0, fontSize: 11.5, color: C.t3, fontVariantNumeric: "tabular-nums", background: C.bg, paddingRight: 6 }}>{money(nice.top)}</span>
      </div>
    </div>
  );
}

/* ─── Où en sont les commandes : un chiffre par état, simple à lire ─── */

function StatusNumbers({ s }: { s: OrderStatusCounts }) {
  const g = (k: string) => Number((s as Record<string, number | undefined>)[k] ?? 0) || 0;
  const items = [
    { label: "Payées, à traiter", n: g("payment_received"), color: C.coral },
    { label: "En cours d'envoi", n: g("settling"), color: C.t1 },
    { label: "En attente de paiement", n: g("awaiting_payment") + g("created"), color: C.t1 },
    { label: "Terminées", n: g("completed"), color: C.sage },
    { label: "Annulées ou expirées", n: g("cancelled") + g("expired"), color: C.t3 },
    { label: "Remboursées", n: g("refunded"), color: C.t3 },
  ];
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: "22px 24px", paddingTop: 6 }}>
      {items.map((it) => (
        <div key={it.label} style={{ minWidth: 0 }}>
          <div style={{ fontSize: 34, fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 1, color: it.n ? it.color : C.t3, fontVariantNumeric: "tabular-nums" }}>{it.n}</div>
          <div style={{ marginTop: 6, fontSize: 13, color: C.t2 }}>{it.label}</div>
        </div>
      ))}
    </div>
  );
}
