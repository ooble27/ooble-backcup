/**
 * Visualisations du back-office, une forme différente par page :
 * - HundredSignups : « sur 100 inscrits » (graphique en gaufre), tableau de bord ;
 * - ClientsPopulation : la population des inscrits (barre de proportions + courbe des inscriptions), Clients ;
 * - OrdersCalendar : l'activité jour par jour (calendrier en chaleur), Commandes ;
 * - QueueWait : l'attente de chaque commande active (points sur un axe du temps), File d'attente.
 *
 * Couleurs de données : tokens vz* (validés pour le daltonisme et le contraste, en clair et en sombre),
 * toujours accompagnés d'étiquettes. Les grands chiffres des phrases d'accroche sont en corail / jaune Ooble.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { nfCad, type AdminOrder } from "@/lib/adminOrders";
import type { CustomerFunnel } from "@/lib/kpi";
import { C, FONT } from "./adminTheme";
import { NETWORKS } from "@/components/app/networks";

export const VIZ_CSS = `
.vz-head { margin: 0; font-size: clamp(34px, 4.4vw, 56px); line-height: 1.05; font-weight: 600; letter-spacing: -0.045em; color: var(--a-t1); text-wrap: balance; }
.vz-head .mute { color: var(--a-t3); }
.vz-sub { margin: 8px 0 0; font-size: 14px; color: var(--a-t2); line-height: 1.5; }
.vz-cap { min-height: 36px; font-size: 12.5px; color: var(--a-t3); font-variant-numeric: tabular-nums; }
.vz-lbl { paint-order: stroke; stroke: var(--a-bg); stroke-width: 4px; stroke-linejoin: round; }
.vz-hit { cursor: pointer; }
.vz-waffle { display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); gap: 4px; max-width: 340px; }
@media (min-width: 640px) { .vz-waffle { grid-template-columns: repeat(20, minmax(0, 1fr)); max-width: 600px; } }
.vz-cell { transition: opacity .15s, transform .15s; }
.vz-key { all: unset; cursor: default; display: flex; align-items: baseline; gap: 8px; padding: 6px 8px; margin: 0 -8px; border-radius: 10px; }
.vz-key:hover { color: var(--a-t1); }
@media (prefers-reduced-motion: reduce) { .vz-cell { transition: none; } }
`;

// Aucune pastille devant les légendes (choix de design) : la couleur passe dans le texte.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const Dot = (_: { color: string; square?: boolean }) => null;
/** Largeur réelle du conteneur : les graphiques se dessinent à l'échelle 1, le texte reste lisible. */
function useBoxWidth(fallback: number): [React.RefObject<HTMLDivElement>, number] {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width) || fallback));
    ro.observe(el);
    return () => ro.disconnect();
  }, [fallback]);
  return [ref, w];
}

const plural = (n: number, one: string, many = `${one}s`) => (n > 1 ? many : one);
/** Surtitre de la carte jaune : la page et la date du jour. */
const eyebrow = (page: string) => `${page} · ${new Date().toLocaleDateString("fr-CA", { weekday: "long", day: "numeric", month: "long" })}`;
const nf = new Intl.NumberFormat("fr-CA");

/* ─── Sur 100 inscrits (gaufre) ───────────────────────────── */

export function HundredSignups({ f }: { f: CustomerFunnel }) {
  const [focus, setFocus] = useState<string | null>(null);
  const repeat = Math.max(0, f.repeat);
  const firstOnly = Math.max(0, f.firstOrder - f.repeat);
  const verifiedOnly = Math.max(0, f.verified - f.firstOrder);
  const signedOnly = Math.max(0, f.total - Math.max(f.verified, f.firstOrder));
  const parts = [
    { id: "repeat", label: "reviennent commander", n: repeat, color: C.vzGreen },
    { id: "first", label: "ont commandé une fois", n: firstOnly, color: C.vzIndigo },
    { id: "verified", label: "vérifiés, sans commande", n: verifiedOnly, color: C.vzCoral },
    { id: "signed", label: "inscrits seulement", n: signedOnly, color: C.vzGray },
  ];
  const total = parts.reduce((a, p) => a + p.n, 0);
  // 100 cases, arrondi au plus fort reste : la somme fait toujours 100.
  const cells = useMemo(() => {
    if (!total) return [] as string[];
    const raw = parts.map((p) => (p.n / total) * 100);
    const base = raw.map(Math.floor);
    let left = 100 - base.reduce((a, b) => a + b, 0);
    raw.map((r, i) => ({ i, rest: r - Math.floor(r) })).sort((a, b) => b.rest - a.rest).forEach(({ i }) => { if (left > 0) { base[i] += 1; left -= 1; } });
    return parts.flatMap((p, i) => Array.from({ length: base[i] }, () => p.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [repeat, firstOnly, verifiedOnly, signedOnly]);
  const per100 = (n: number) => (total ? Math.round((n / total) * 100) : 0);
  const color = Object.fromEntries(parts.map((p) => [p.id, p.color]));

  if (!total) return <p className="vz-sub" style={{ marginTop: 0 }}>Aucun inscrit pour l'instant.</p>;

  const ordered = per100(repeat + firstOnly);
  return (
    <div style={{ fontFamily: FONT }}>
      <p className="vz-head">
        Sur 100 inscrits, <span style={{ color: C.sun }}>{ordered}</span> passent commande <span className="mute">et {per100(repeat)} {plural(per100(repeat), "revient", "reviennent")}.</span>
      </p>
      <p className="vz-sub">Chaque case représente 1 % des {nf.format(total)} inscrits.</p>
      <div role="img" aria-label={parts.map((p) => `${per100(p.n)} sur 100 ${p.label}`).join(", ")}
        className="vz-waffle" style={{ marginTop: 18 }}>
        {cells.map((id, i) => (
          <span key={i} className="vz-cell" style={{
            aspectRatio: "1", borderRadius: 4, background: color[id],
            opacity: focus && focus !== id ? 0.18 : 1,
          }} />
        ))}
      </div>
      <div style={{ marginTop: 16, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", columnGap: 20 }}>
        {parts.map((p) => (
          <button key={p.id} type="button" className="vz-key" onMouseEnter={() => setFocus(p.id)} onMouseLeave={() => setFocus(null)}
            onFocus={() => setFocus(p.id)} onBlur={() => setFocus(null)}>
            <Dot color={p.color} square />
            <span style={{ fontSize: 20, fontWeight: 600, letterSpacing: "-0.03em", color: C.t1, fontVariantNumeric: "tabular-nums" }}>{per100(p.n)}</span>
            <span style={{ fontSize: 13, color: C.t2 }}>{p.label} <span style={{ color: C.t3 }}>· {nf.format(p.n)}</span></span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ─── Clients : la population des inscrits ─────────────────── */

export interface PopClient { created_at: string; status: "approved" | "pending" | "other"; orders: number; business: boolean }

export function ClientsPopulation({ clients }: { clients: PopClient[] | null }) {
  const [hover, setHover] = useState<number | null>(null);
  const days = 30;
  const series = useMemo(() => {
    const out = Array.from({ length: days }, () => 0);
    if (!clients) return out;
    const start = new Date(); start.setHours(0, 0, 0, 0);
    const t0 = start.getTime() - (days - 1) * 86400000;
    for (const c of clients) {
      const i = Math.floor((new Date(c.created_at).getTime() - t0) / 86400000);
      if (i >= 0 && i < days) out[i] += 1;
    }
    return out;
  }, [clients]);

  if (!clients) return <section className="hz"><div className="hz-y"><p className="hz-eye">{eyebrow("Clients")}</p><h2 className="hz-title"><span className="mute">…</span></h2></div></section>;

  const n = clients.length;
  const ok = clients.filter((c) => c.status === "approved").length;
  const pending = clients.filter((c) => c.status === "pending").length;
  const other = n - ok - pending;
  const ordered = clients.filter((c) => c.orders > 0).length;
  const biz = clients.filter((c) => c.business).length;
  const week = series.slice(-7).reduce((a, b) => a + b, 0);
  const month = series.reduce((a, b) => a + b, 0);
  const segs = [
    { label: "vérifiés", n: ok, color: C.vzGreen },
    { label: "en attente de vérification", n: pending, color: C.vzIndigo },
    { label: "pas encore vérifiés", n: other, color: C.vzGray },
  ];

  // Courbe des inscriptions sur 30 jours (aire douce, dernier point marqué).
  const W = 300, H = 72, max = Math.max(1, ...series);
  const px = (i: number) => (i / (days - 1)) * W;
  const py = (v: number) => H - 4 - (v / max) * (H - 12);
  const line = series.map((v, i) => `${i ? "L" : "M"}${px(i).toFixed(1)},${py(v).toFixed(1)}`).join(" ");
  const area = `${line} L${W},${H} L0,${H} Z`;
  const dayLabel = (i: number) => new Date(Date.now() - (days - 1 - i) * 86400000).toLocaleDateString("fr-CA", { day: "numeric", month: "short" });

  return (
    <section className="hz viz" style={{ fontFamily: FONT, marginBottom: 0 }}>
      <div className="hz-y">
        <p className="hz-eye">{eyebrow("Clients")}</p>
        <h2 className="hz-title">
          {nf.format(n)} {plural(n, "personne")} <span className="mute">{plural(n, "a", "ont")} rejoint Ooble.</span>
        </h2>
        <p className="hz-sub">
          {nf.format(ordered)} {plural(ordered, "a", "ont")} déjà commandé{biz ? <>, {nf.format(biz)} {plural(biz, "entreprise")}</> : null}.
        </p>
        {n > 0 && (
          <>
            <div aria-hidden style={{ display: "flex", gap: 2, height: 12, marginTop: 18, borderRadius: 99, overflow: "hidden", maxWidth: 620, background: "rgba(20,17,15,.1)" }}>
              {segs.filter((s) => s.n).map((s) => <span key={s.label} style={{ flex: `${s.n} 0 0`, minWidth: 4, background: s.color }} />)}
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 20px", marginTop: 10 }}>
              {segs.map((s) => (
                <span key={s.label} style={{ display: "inline-flex", alignItems: "baseline", gap: 7, fontSize: 13, color: C.t2 }}>
                  <Dot color={s.color} />
                  <b style={{ fontSize: 15, fontWeight: 600, color: C.t1, fontVariantNumeric: "tabular-nums" }}>{nf.format(s.n)}</b>
                  {s.label}
                </span>
              ))}
            </div>
          </>
        )}
      </div>
      <div className="hz-v bare" onMouseLeave={() => setHover(null)}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 6 }}>
          <span style={{ fontSize: 30, fontWeight: 600, letterSpacing: "-0.04em", color: C.t1, fontVariantNumeric: "tabular-nums" }}>+{nf.format(week)}</span>
          <span style={{ fontSize: 13, color: C.t3 }}>cette semaine · {nf.format(month)} en 30 jours</span>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ width: "100%", height: H, display: "block", overflow: "visible" }}
          role="img" aria-label={`Inscriptions par jour sur 30 jours : ${month} au total, ${week} cette semaine.`}>
          <path d={area} fill={C.vzGreen} opacity={0.14} />
          <path d={line} fill="none" stroke={C.vzGreen} strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          {hover !== null && <line x1={px(hover)} x2={px(hover)} y1={0} y2={H} stroke={C.t3} strokeWidth={1} vectorEffect="non-scaling-stroke" strokeDasharray="3 3" />}
          {series.map((_, i) => (
            <rect key={i} x={px(i) - W / days / 2} y={0} width={W / days} height={H} fill="transparent" onMouseEnter={() => setHover(i)} onClick={() => setHover(i)} />
          ))}
        </svg>
        <div className="vz-cap" style={{ marginTop: 6 }}>
          {hover !== null ? `${dayLabel(hover)} : ${series[hover]} ${plural(series[hover], "inscription")}` : "Inscriptions par jour, 30 derniers jours"}
        </div>
      </div>
    </section>
  );
}

/* ─── Commandes : calendrier d'activité ───────────────────── */

const WEEKDAYS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];

export function OrdersCalendar({ orders }: { orders: AdminOrder[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const weeks = 18;
  const data = useMemo(() => {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const dow = (today.getDay() + 6) % 7; // lundi = 0
    const start = today.getTime() - (dow + (weeks - 1) * 7) * 86400000;
    const n = weeks * 7;
    const count = Array.from({ length: n }, () => 0);
    const cad = Array.from({ length: n }, () => 0);
    const byDow = Array.from({ length: 7 }, () => 0);
    let inRange = 0, vol = 0;
    for (const o of orders) {
      const t = Date.now() - o.createdMinsAgo * 60000;
      const i = Math.floor((t - start) / 86400000);
      if (i < 0 || i >= n) continue;
      count[i] += 1; cad[i] += o.cad; byDow[i % 7] += 1; inRange += 1; vol += o.cad;
    }
    // Quatre paliers d'intensité, d'après la répartition des jours actifs.
    const active = count.filter((c) => c > 0).sort((a, b) => a - b);
    const q = (p: number) => active.length ? active[Math.min(active.length - 1, Math.floor(p * active.length))] : 1;
    const cuts = [q(0.25), q(0.5), q(0.75)];
    return { start, n, count, cad, byDow, inRange, vol, cuts, todayIndex: dow + (weeks - 1) * 7 };
  }, [orders]);

  const level = (c: number) => (c === 0 ? 0 : c <= data.cuts[0] ? 1 : c <= data.cuts[1] ? 2 : c <= data.cuts[2] ? 3 : 4);
  const OPACITY = [0, 0.28, 0.5, 0.74, 1];
  const best = data.byDow.indexOf(Math.max(...data.byDow));
  const dateOf = (i: number) => new Date(data.start + i * 86400000);
  const months: { col: number; label: string }[] = [];
  for (let w = 0; w < weeks; w++) {
    const d = dateOf(w * 7);
    const label = d.toLocaleDateString("fr-CA", { month: "short" }).replace(".", "");
    if (!months.length || months[months.length - 1].label !== label) months.push({ col: w, label });
  }
  const CELL = 14, G = 4, LEFT = 22, TOP = 18;
  const W = LEFT + weeks * (CELL + G), H = TOP + 7 * (CELL + G);

  return (
    <section className="hz viz" style={{ fontFamily: FONT, marginBottom: 0 }}>
      <div className="hz-y">
        <p className="hz-eye">{eyebrow("Commandes")}</p>
        <h2 className="hz-title">
          {nf.format(data.inRange)} {plural(data.inRange, "commande")} <span className="mute">en {weeks} semaines,</span>{" "}
          <span style={{ whiteSpace: "nowrap" }}>{nfCad.format(data.vol)} $</span> <span className="mute">échangés.</span>
        </h2>
        <p className="hz-sub">
          {data.inRange ? <>Le <b style={{ color: C.t1, fontWeight: 500 }}>{WEEKDAYS[best]}</b> est le jour le plus actif ({data.byDow[best]} {plural(data.byDow[best], "commande")}).</> : "Le calendrier se remplira avec les premières commandes."}
        </p>
      </div>
      {/* Largeur fixe : la légende qui change au survol ne fait plus bouger la phrase à gauche. */}
      <div className="hz-v bare" style={{ alignItems: "flex-end" }}>
      <div style={{ width: W, maxWidth: "100%", overflowX: "auto", scrollbarWidth: "none" }}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: W, maxWidth: "100%", height: "auto", display: "block" }} role="img"
          aria-label={`Commandes par jour sur ${weeks} semaines : ${data.inRange} au total.`} onMouseLeave={() => setHover(null)}>
          {months.map((m) => <text key={m.col} x={LEFT + m.col * (CELL + G)} y={11} fontSize={10.5} fill={C.t3}>{m.label}</text>)}
          {["L", "", "M", "", "V", "", "D"].map((d, i) => d && <text key={i} x={0} y={TOP + i * (CELL + G) + CELL - 3} fontSize={10.5} fill={C.t3}>{d}</text>)}
          {data.count.map((c, i) => {
            const w = Math.floor(i / 7), r = i % 7;
            if (i > data.todayIndex) return null;
            const lv = level(c);
            return (
              <g key={i} onMouseEnter={() => setHover(i)} onClick={() => setHover(i)}>
                <rect x={LEFT + w * (CELL + G)} y={TOP + r * (CELL + G)} width={CELL} height={CELL} rx={4} fill={C.hover3} />
                {lv > 0 && <rect x={LEFT + w * (CELL + G)} y={TOP + r * (CELL + G)} width={CELL} height={CELL} rx={4} fill={C.vzGreen} opacity={OPACITY[lv]} />}
                {(hover === i || i === data.todayIndex) && <rect x={LEFT + w * (CELL + G) - 1.5} y={TOP + r * (CELL + G) - 1.5} width={CELL + 3} height={CELL + 3} rx={5} fill="none" stroke={C.t1} strokeWidth={1.2} opacity={hover === i ? 1 : 0.35} />}
              </g>
            );
          })}
        </svg>
        <div className="vz-cap" style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <span style={{ flex: 1, minWidth: 180 }}>
            {hover !== null
              ? `${dateOf(hover).toLocaleDateString("fr-CA", { weekday: "long", day: "numeric", month: "long" })} : ${data.count[hover]} ${plural(data.count[hover], "commande")}${data.count[hover] ? ` · ${nfCad.format(data.cad[hover])} $` : ""}`
              : "Une case par jour, plus foncée quand il y a plus de commandes."}
          </span>
          <span aria-hidden style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
            Moins {OPACITY.map((o, i) => <span key={i} style={{ width: 10, height: 10, borderRadius: 3, background: i ? C.vzGreen : C.hover3, opacity: i ? o : 1 }} />)} Plus
          </span>
        </div>
      </div>
      </div>
    </section>
  );
}

/* ─── File d'attente : l'attente de chaque commande ───────── */

const ageText = (m: number) => (m < 60 ? `${Math.max(1, Math.round(m))} min` : m < 1440 ? `${Math.floor(m / 60)} h ${String(Math.round(m % 60)).padStart(2, "0")}` : `${Math.floor(m / 1440)} j`);

export function QueueWait({ orders, onOpen, mine, unassigned }: { orders: AdminOrder[]; onOpen: (o: AdminOrder) => void; mine: number; unassigned: number }) {
  const [hover, setHover] = useState<AdminOrder | null>(null);
  const [box, boxW] = useBoxWidth(640);
  const paid = orders.filter((o) => o.status === "recu" && !o.autoSending);
  const sending = orders.filter((o) => o.status === "cours" || o.autoSending).length;
  const waiting = orders.filter((o) => o.status === "attente").length;
  const oldest = paid.reduce((m, o) => Math.max(m, o.createdMinsAgo), 0);
  const maxMin = Math.max(240, ...orders.map((o) => o.createdMinsAgo));
  const W = Math.max(300, boxW), H = 96, PAD = 24, AX = H - 22;
  const x = (m: number) => PAD + (Math.sqrt(Math.min(m, maxMin)) / Math.sqrt(maxMin)) * (W - PAD * 2);
  const colorOf = (o: AdminOrder) => (o.status === "recu" ? C.vzCoral : o.status === "cours" ? C.vzIndigo : C.vzGray);

  // Points posés sans se chevaucher : on empile vers le haut quand deux commandes ont la même attente.
  const dots = useMemo(() => {
    const placed: { o: AdminOrder; cx: number; cy: number }[] = [];
    const sorted = [...orders].sort((a, b) => a.createdMinsAgo - b.createdMinsAgo);
    for (const o of sorted) {
      const cx = PAD + (Math.sqrt(Math.min(o.createdMinsAgo, maxMin)) / Math.sqrt(maxMin)) * (W - PAD * 2);
      let lane = 0;
      while (placed.some((p) => Math.abs(p.cx - cx) < 14 && p.cy === AX - 12 - lane * 15)) lane++;
      placed.push({ o, cx, cy: AX - 12 - Math.min(lane, 3) * 15 });
    }
    return placed;
  }, [orders, maxMin, AX, W]);
  const ticks = (W < 520 ? [0, 60, 240, 1440] : [0, 60, 240, 720, 1440, 4320, 10080]).filter((t) => t <= maxMin)
    // Les graduations trop proches (échelle en racine carrée) ne s'affichent pas.
    .filter((t, i, a) => i === 0 || x(t) - x(a[i - 1]) >= 34);

  return (
    <section className={`hz${orders.length ? " viz" : ""}`} style={{ fontFamily: FONT, marginBottom: 0 }}>
      <div className="hz-y">
        <p className="hz-eye">{eyebrow("File d'attente")}</p>
        <h2 className="hz-title">
          {paid.length ? (
            <>{paid.length} {plural(paid.length, "commande payée vous attend", "commandes payées vous attendent")}.</>
          ) : sending ? (
            <>{sending} {plural(sending, "envoi d'Oli en cours", "envois d'Oli en cours")}. <span className="mute">Rien à faire.</span></>
          ) : waiting ? (
            <>{waiting} {plural(waiting, "commande attend", "commandes attendent")} <span className="mute">le paiement du client.</span></>
          ) : (
            <>File à jour. <span className="mute">Rien à traiter.</span></>
          )}
        </h2>
        <p className="hz-sub">
          {paid.length ? <>La plus ancienne attend depuis <b style={{ fontWeight: 600, color: "var(--a-t1)" }}>{ageText(oldest)}</b>. </> : null}
          {unassigned} à prendre · {mine} en charge par vous · {orders.length} {plural(orders.length, "commande active", "commandes actives")}.
        </p>
      </div>

      {orders.length > 0 && (
        <div className="hz-v bare" ref={box} onMouseLeave={() => setHover(null)}>
          <span className="ch-k" style={{ fontSize: 11, letterSpacing: ".14em", textTransform: "uppercase", color: C.t3, marginBottom: 10 }}>Attente de chaque commande active</span>
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ maxWidth: "100%", height: "auto", display: "block", overflow: "visible" }} role="img"
            aria-label={`Attente des ${orders.length} commandes actives : ${paid.length} payées, la plus ancienne depuis ${ageText(oldest)}.`}>
            <line x1={PAD} x2={W - PAD} y1={AX} y2={AX} stroke={C.bd} strokeWidth={1} />
            {ticks.map((t) => (
              <g key={t}>
                <line x1={x(t)} x2={x(t)} y1={AX} y2={AX + 4} stroke={C.bd} />
                <text x={x(t)} y={AX + 16} fontSize={10.5} fill={C.t3} textAnchor="middle">{t === 0 ? "0" : ageText(t).replace(" 00", "")}</text>
              </g>
            ))}
            {/* Repère : au-delà de 30 minutes, un client payé attend trop. */}
            <line x1={x(30)} x2={x(30)} y1={6} y2={AX} stroke={C.vzCoral} strokeDasharray="3 4" opacity={0.6} />
            <text x={x(30) + 6} y={12} fontSize={10.5} fill={C.t3}>objectif 30 min</text>
            {dots.map(({ o, cx, cy }) => (
              <circle key={o.id} cx={cx} cy={cy} r={hover?.id === o.id ? 8 : 6.5} fill={colorOf(o)} stroke={C.bg} strokeWidth={2}
                className="vz-hit" style={{ transition: "r .15s" }}
                onMouseEnter={() => setHover(o)} onFocus={() => setHover(o)} onClick={() => onOpen(o)} tabIndex={0} role="button"
                aria-label={`${o.clientName}, ${nfCad.format(o.cad)} $, attend depuis ${ageText(o.createdMinsAgo)}`} />
            ))}
          </svg>
          <div className="vz-cap" style={{ marginTop: 8, display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center" }}>
            <span style={{ flex: "1 1 100%", minWidth: 0, color: hover ? C.t1 : undefined }}>
              {hover ? `${hover.clientName} · ${nfCad.format(hover.cad)} $ · attend depuis ${ageText(hover.createdMinsAgo)} · touchez pour ouvrir` : "Chaque point est une commande active, placée selon son temps d'attente."}
            </span>
            <span style={{ color: C.vzCoral }}>Payée, à traiter</span>
            <span style={{ color: C.vzIndigo }}>Envoi en cours</span>
            <span>Attend le paiement</span>
          </div>
        </div>
      )}
    </section>
  );
}

/* ─── Commandes : la composition (réseaux, achats/ventes, tailles) ─── */

const BUCKETS = [
  { max: 500, label: "Moins de 500 $" },
  { max: 1000, label: "500 à 1 000 $" },
  { max: 3000, label: "1 000 à 3 000 $" },
  { max: 10000, label: "3 000 à 10 000 $" },
  { max: Infinity, label: "10 000 $ et plus" },
];

/** Trois lectures de la même liste, posées sur le fond de la page : où, dans quel sens, de quelle taille. */
export function OrdersMix({ orders }: { orders: AdminOrder[] }) {
  const done = orders.filter((o) => o.status !== "annule" && !o.isTest);
  if (done.length === 0) return null;
  const vol = done.reduce((n, o) => n + o.cad, 0) || 1;
  const byNet = new Map<string, { n: number; cad: number }>();
  for (const o of done) {
    if (o.type !== "buy" || !o.network) continue;
    const k = o.network; const c = byNet.get(k) ?? { n: 0, cad: 0 }; c.n += 1; c.cad += o.cad; byNet.set(k, c);
  }
  const nets = [...byNet.entries()].sort((a, b) => b[1].cad - a[1].cad);
  const netMax = Math.max(1, ...nets.map(([, v]) => v.cad));
  const buy = done.filter((o) => o.type === "buy"), sell = done.filter((o) => o.type === "sell");
  const buyCad = buy.reduce((n, o) => n + o.cad, 0), sellCad = sell.reduce((n, o) => n + o.cad, 0);
  const sizes = BUCKETS.map((b, i) => done.filter((o) => o.cad < b.max && o.cad >= (i ? BUCKETS[i - 1].max : 0)).length);
  const sizeMax = Math.max(1, ...sizes);
  const big = sizes[4];
  const k: React.CSSProperties = { fontSize: 11, letterSpacing: ".14em", textTransform: "uppercase", fontWeight: 500, color: C.t3 };
  const name = (id: string) => NETWORKS.find((n) => n.id === id)?.name ?? id;

  return (
    <section style={{ fontFamily: FONT, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "30px 56px", margin: "34px 0 38px" }}>
      <div>
        <span style={k}>Achats par réseau</span>
        <div style={{ display: "grid", gap: 12, marginTop: 14 }}>
          {nets.length === 0 ? <span style={{ fontSize: 13, color: C.t3 }}>Aucun achat.</span> : nets.map(([id, v]) => (
            <div key={id}>
              <div style={{ display: "flex", fontSize: 13, color: C.t1 }}>
                <span>{name(id)}</span>
                <span style={{ marginLeft: "auto", color: C.t2, fontVariantNumeric: "tabular-nums" }}>{nfCad.format(v.cad)} $ · {v.n}</span>
              </div>
              <div style={{ height: 8, borderRadius: 99, background: C.l2, marginTop: 6 }}>
                <div style={{ width: `${(v.cad / netMax) * 100}%`, height: "100%", borderRadius: 99, background: C.vzGreen }} />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div>
        <span style={k}>Achats et ventes</span>
        <p style={{ margin: "14px 0 0", fontSize: 30, fontWeight: 600, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums", color: C.t1 }}>
          {Math.round((buyCad / vol) * 100)} %<span style={{ fontSize: 14, fontWeight: 400, letterSpacing: 0, color: C.t3 }}> du volume en achats</span>
        </p>
        <div aria-hidden style={{ display: "flex", gap: 3, height: 14, borderRadius: 99, overflow: "hidden", marginTop: 14 }}>
          <span style={{ flex: `${buyCad || 0.0001} 0 0`, background: C.vzGreen }} />
          <span style={{ flex: `${sellCad || 0.0001} 0 0`, background: C.vzCoral }} />
        </div>
        <div style={{ display: "flex", gap: 18, marginTop: 10, fontSize: 13, color: C.t2, flexWrap: "wrap" }}>
          <span><b style={{ color: C.vzGreen, fontWeight: 600 }}>Achats</b> {nfCad.format(buyCad)} $ · {buy.length}</span>
          <span><b style={{ color: C.vzCoral, fontWeight: 600 }}>Ventes</b> {nfCad.format(sellCad)} $ · {sell.length}</span>
        </div>
      </div>
      <div>
        <span style={k}>Taille des commandes</span>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 96, marginTop: 14 }} role="img"
          aria-label={`Répartition des commandes par montant : ${BUCKETS.map((b, i) => `${b.label} ${sizes[i]}`).join(", ")}.`}>
          {sizes.map((n, i) => (
            <div key={i} title={`${BUCKETS[i].label} : ${n}`} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, height: "100%", justifyContent: "flex-end" }}>
              <span style={{ fontSize: 11.5, color: C.t2, fontVariantNumeric: "tabular-nums" }}>{n}</span>
              <span style={{ width: "100%", height: `${Math.max(3, (n / sizeMax) * 70)}px`, borderRadius: 6, background: i === 4 ? C.vzCoral : C.vzIndigo, opacity: n ? 1 : 0.25 }} />
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 6, fontSize: 10.5, color: C.t3 }}>
          {["< 500", "500–1k", "1–3k", "3–10k", "10k +"].map((l) => <span key={l} style={{ flex: 1, textAlign: "center" }}>{l}</span>)}
        </div>
        <p style={{ margin: "10px 0 0", fontSize: 12.5, color: C.t3, lineHeight: 1.5 }}>
          {big ? <><span style={{ color: C.coral }}>{big} commande{big > 1 ? "s" : ""}</span> à 10 000 $ ou plus : vérifier la déclaration au CANAFE (seuil DOIMV).</> : "Aucune commande à 10 000 $ ou plus (seuil de déclaration DOIMV)."}
        </p>
      </div>
    </section>
  );
}
