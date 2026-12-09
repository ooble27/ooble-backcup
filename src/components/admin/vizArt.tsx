/**
 * Visualisations « dessinées » du back-office : pas de barres ni de courbes,
 * des formes qui se lisent d'un coup d'œil.
 * - Rings : un anneau par élément (le stock de chaque réseau), un repère pour le seuil ;
 * - Bubbles : des cercles dont la surface suit la valeur (volume par réseau) ;
 * - SplitRing : un anneau en deux parts (achats / ventes) ;
 * - UnitColumns : un point par élément, empilés par groupe (tailles de commandes) ;
 * - DayDots : un cercle par jour, sa taille suit la valeur (stock sur 30 jours).
 * Couleurs de données : tokens vz* ; toujours une légende en texte.
 */
import { useMemo, useState } from "react";
import { C, FONT } from "./adminTheme";

const nf = new Intl.NumberFormat("fr-CA", { maximumFractionDigits: 0 });
const k: React.CSSProperties = { fontSize: 11, letterSpacing: ".14em", textTransform: "uppercase", fontWeight: 500, color: C.t3 };

export function VizTitle({ children }: { children: React.ReactNode }) {
  return <span style={k}>{children}</span>;
}

/* ─── Anneaux concentriques ─── */

export interface RingItem { id: string; label: string; value: number; max: number; mark?: number; color: string; note?: string }

export function Rings({ items, center, centerSub, size = 220 }: { items: RingItem[]; center: React.ReactNode; centerSub?: React.ReactNode; size?: number }) {
  const [hover, setHover] = useState<string | null>(null);
  const stroke = Math.max(10, Math.min(16, 64 / Math.max(1, items.length)));
  const gap = 5;
  const c = size / 2;
  const h = items.find((i) => i.id === hover);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 26, flexWrap: "wrap", fontFamily: FONT }} onMouseLeave={() => setHover(null)}>
      <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img"
          aria-label={items.map((i) => `${i.label} ${nf.format(i.value)}`).join(", ")}>
          {items.map((it, n) => {
            const r = c - stroke / 2 - n * (stroke + gap);
            if (r <= stroke) return null;
            const L = 2 * Math.PI * r;
            const f = Math.max(0, Math.min(1, it.value / Math.max(1, it.max)));
            const m = it.mark != null ? Math.max(0, Math.min(1, it.mark / Math.max(1, it.max))) : null;
            const a = m != null ? -Math.PI / 2 + m * 2 * Math.PI : 0;
            const dim = hover && hover !== it.id;
            return (
              <g key={it.id} onMouseEnter={() => setHover(it.id)} style={{ cursor: "default", opacity: dim ? 0.35 : 1, transition: "opacity .2s" }}>
                <circle cx={c} cy={c} r={r} fill="none" stroke={C.l2} strokeWidth={stroke} />
                <circle cx={c} cy={c} r={r} fill="none" stroke={it.color} strokeWidth={stroke} strokeLinecap="round"
                  strokeDasharray={`${Math.max(0.001, f * L)} ${L}`} transform={`rotate(-90 ${c} ${c})`} style={{ transition: "stroke-dasharray .6s cubic-bezier(.22,1,.36,1)" }} />
                {m != null && (
                  <line x1={c + Math.cos(a) * (r - stroke / 2 - 2)} y1={c + Math.sin(a) * (r - stroke / 2 - 2)}
                    x2={c + Math.cos(a) * (r + stroke / 2 + 2)} y2={c + Math.sin(a) * (r + stroke / 2 + 2)}
                    stroke={C.t1} strokeWidth={2.2} strokeLinecap="round" />
                )}
              </g>
            );
          })}
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", pointerEvents: "none" }}>
          <span style={{ fontSize: 24, fontWeight: 600, letterSpacing: "-0.04em", color: C.t1, fontVariantNumeric: "tabular-nums" }}>{h ? nf.format(h.value) : center}</span>
          <span style={{ fontSize: 11.5, color: C.t3, marginTop: 2, maxWidth: size * 0.45 }}>{h ? h.label : centerSub}</span>
        </div>
      </div>
      <div style={{ display: "grid", gap: 12, minWidth: 150, flex: 1 }}>
        {items.map((it) => (
          <button key={it.id} type="button" onMouseEnter={() => setHover(it.id)} onFocus={() => setHover(it.id)}
            style={{ all: "unset", cursor: "default", display: "grid", gap: 2, opacity: hover && hover !== it.id ? 0.45 : 1, transition: "opacity .2s" }}>
            <span style={{ fontSize: 13, color: it.color, fontWeight: 600 }}>{it.label}</span>
            <span style={{ fontSize: 18, fontWeight: 600, letterSpacing: "-0.03em", color: C.t1, fontVariantNumeric: "tabular-nums" }}>{nf.format(it.value)}</span>
            {it.note && <span style={{ fontSize: 12, color: C.t3 }}>{it.note}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ─── Bulles (surface ∝ valeur), posées sans se chevaucher ─── */

export interface BubbleItem { id: string; label: string; value: number; color: string; sub?: string }

export function Bubbles({ items, height = 230 }: { items: BubbleItem[]; height?: number }) {
  const [hover, setHover] = useState<string | null>(null);
  const placed = useMemo(() => {
    // Les bulles côte à côte, de la plus grosse à la plus petite, alignées sur leur base ;
    // l'échelle est choisie pour que la rangée tienne dans la largeur.
    const W = 360, GAP = 10, LABEL = 34;
    const sorted = [...items].filter((i) => i.value > 0).sort((a, b) => b.value - a.value);
    const max = Math.max(1, ...sorted.map((i) => i.value));
    const unit = sorted.map((i) => Math.sqrt(i.value / max));
    const sumD = unit.reduce((n, u) => n + 2 * Math.max(u, 0.12), 0);
    const rMax = Math.min(height * 0.42, (W - GAP * Math.max(0, sorted.length - 1)) / Math.max(1, sumD));
    let x = 0;
    const out = sorted.map((it, i) => {
      const r = Math.max(rMax * 0.12, unit[i] * rMax);
      const p = { it, x: x + r, y: 2 * rMax - r, r };
      x += 2 * r + GAP;
      return p;
    });
    const used = Math.max(0, x - GAP);
    const off = (W - used) / 2;
    for (const p of out) p.x += off;
    return { W, H: 2 * rMax + LABEL, out, base: 2 * rMax };
  }, [items, height]);
  const h = placed.out.find((p) => p.it.id === hover);
  return (
    <div style={{ fontFamily: FONT }} onMouseLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${placed.W} ${placed.H}`} style={{ width: "100%", maxWidth: 380, height: "auto", display: "block", overflow: "visible" }} role="img"
        aria-label={items.map((i) => `${i.label} ${nf.format(i.value)}`).join(", ")}>
        {placed.out.map(({ it, x, y, r }) => (
          <g key={it.id} onMouseEnter={() => setHover(it.id)} style={{ cursor: "default" }}>
            <circle cx={x} cy={y} r={r} fill={it.color} opacity={hover && hover !== it.id ? 0.3 : 0.92} style={{ transition: "opacity .2s" }} />
            {r > 30 ? (
              <>
                <text x={x} y={y - 2} textAnchor="middle" fontSize={Math.min(15, r / 3)} fontWeight={600} fill="#fff">{it.label}</text>
                <text x={x} y={y + Math.min(15, r / 3)} textAnchor="middle" fontSize={Math.min(12, r / 3.6)} fill="rgba(255,255,255,.85)">{it.sub}</text>
              </>
            ) : (
              <text x={x} y={placed.base + 18} textAnchor="middle" fontSize={11.5} fill={C.t2}>{it.label}</text>
            )}
          </g>
        ))}
      </svg>
      <div className="hz-cap" style={{ marginTop: 6, minHeight: 20, color: h ? C.t1 : undefined }}>
        {h ? `${h.it.label} : ${h.it.sub ?? nf.format(h.it.value)}` : "La surface de chaque bulle suit le volume."}
      </div>
    </div>
  );
}

/* ─── Anneau en deux parts ─── */

export function SplitRing({ a, b, size = 170 }: {
  a: { label: string; value: number; color: string; sub: string }; b: { label: string; value: number; color: string; sub: string }; size?: number;
}) {
  const total = Math.max(1, a.value + b.value);
  const sw = 18, r = size / 2 - sw / 2, L = 2 * Math.PI * r, c = size / 2;
  const fa = a.value / total;
  const gapLen = a.value && b.value ? 6 : 0;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 22, flexWrap: "wrap", fontFamily: FONT }}>
      <div style={{ position: "relative", width: size, height: size }}>
        <svg width={size} height={size} role="img" aria-label={`${a.label} ${Math.round(fa * 100)} %, ${b.label} ${100 - Math.round(fa * 100)} %`}>
          <g transform={`rotate(-90 ${c} ${c})`}>
            <circle cx={c} cy={c} r={r} fill="none" stroke={b.color} strokeWidth={sw} strokeDasharray={`${Math.max(0, (1 - fa) * L - gapLen)} ${L}`} strokeDashoffset={-(fa * L)} strokeLinecap="butt" />
            <circle cx={c} cy={c} r={r} fill="none" stroke={a.color} strokeWidth={sw} strokeDasharray={`${Math.max(0, fa * L - gapLen)} ${L}`} strokeLinecap="butt" />
          </g>
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontSize: 30, fontWeight: 600, letterSpacing: "-0.04em", color: C.t1, fontVariantNumeric: "tabular-nums" }}>{Math.round(fa * 100)} %</span>
          <span style={{ fontSize: 11.5, color: C.t3 }}>en {a.label.toLowerCase()}</span>
        </div>
      </div>
      <div style={{ display: "grid", gap: 12 }}>
        {[a, b].map((x) => (
          <div key={x.label} style={{ display: "grid", gap: 2 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: x.color }}>{x.label}</span>
            <span style={{ fontSize: 13, color: C.t2, fontVariantNumeric: "tabular-nums" }}>{x.sub}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Un point par élément, empilés par groupe ─── */

export function UnitColumns({ groups, perRow = 4 }: { groups: { label: string; n: number; hot?: boolean }[]; perRow?: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const D = 9, G = 3;
  const maxN = Math.max(1, ...groups.map((g) => g.n));
  const rows = Math.ceil(maxN / perRow);
  const H = Math.max(rows * (D + G), D);
  return (
    <div style={{ fontFamily: FONT }} onMouseLeave={() => setHover(null)}>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 14 }}>
        {groups.map((g, gi) => (
          <div key={g.label} onMouseEnter={() => setHover(gi)} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, opacity: hover !== null && hover !== gi ? 0.4 : 1, transition: "opacity .2s" }}>
            <span style={{ fontSize: 12, color: g.hot && g.n ? C.coral : C.t2, fontVariantNumeric: "tabular-nums", fontWeight: 600 }}>{g.n}</span>
            <svg width={perRow * (D + G)} height={H} aria-hidden style={{ display: "block" }}>
              {Array.from({ length: g.n }, (_, i) => {
                const row = Math.floor(i / perRow), col = i % perRow;
                return <circle key={i} cx={col * (D + G) + D / 2} cy={H - row * (D + G) - D / 2} r={D / 2} fill={g.hot ? C.vzCoral : C.vzIndigo} />;
              })}
              {g.n === 0 && <circle cx={(perRow * (D + G)) / 2} cy={H - D / 2} r={D / 2 - 1} fill="none" stroke={C.bd} strokeDasharray="2 2" />}
            </svg>
            <span style={{ fontSize: 10.5, color: C.t3, whiteSpace: "nowrap" }}>{g.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Un cercle par jour ─── */

export function DayDots({ points, unit, color = C.vzGreen }: { points: { day: string; value: number }[]; unit: string; color?: string }) {
  const [hover, setHover] = useState<number | null>(null);
  if (points.length < 2) return null;
  const max = Math.max(1, ...points.map((p) => p.value));
  const min = Math.min(...points.map((p) => p.value));
  const R = 13;
  const fmt = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("fr-CA", { weekday: "short", day: "numeric", month: "short" });
  return (
    <div style={{ fontFamily: FONT }} onMouseLeave={() => setHover(null)}>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(points.length, 15)}, minmax(0, 1fr))`, gap: "10px 6px", justifyItems: "center", maxWidth: 15 * 40 }}>
        {points.map((p, i) => {
          const f = (p.value - min) / Math.max(1, max - min);
          const r = 4 + f * (R - 4);
          const last = i === points.length - 1;
          return (
            <svg key={p.day} width={R * 2} height={R * 2} onMouseEnter={() => setHover(i)} style={{ cursor: "default", overflow: "visible" }}
              aria-label={`${fmt(p.day)} : ${nf.format(p.value)} ${unit}`}>
              <circle cx={R} cy={R} r={R} fill={C.l2} opacity={hover === i ? 1 : 0.5} />
              <circle cx={R} cy={R} r={r} fill={color} opacity={hover === null || hover === i ? 1 : 0.45} />
              {last && <circle cx={R} cy={R} r={R + 2} fill="none" stroke={C.t1} strokeWidth={1.2} opacity={0.5} />}
            </svg>
          );
        })}
      </div>
      <div className="hz-cap" style={{ marginTop: 10, color: hover !== null ? C.t1 : undefined }}>
        {hover !== null ? `${fmt(points[hover].day)} : ${nf.format(points[hover].value)} ${unit}` : `Un cercle par jour : plus il est grand, plus le stock était haut (de ${nf.format(min)} à ${nf.format(max)} ${unit}). Le cercle entouré, c'est aujourd'hui.`}
      </div>
    </div>
  );
}
