import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, Check, Copy, ExternalLink, FileText, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { fetchAllOtc, otcCall, OTC_EXPLORER, OTC_NET_NAME, type OtcNet, type OtcRequest } from "@/lib/otcDesk";
import { useAppSettings } from "@/lib/settings";
import { C, FONT } from "./adminTheme";

/**
 * Desk OTC : achats et ventes d'USDC de 10 000 $ et plus, par virement bancaire. Tout est fait à la main.
 * Achat : valider (identité vérifiée) → le client fait son virement → saisir le montant reçu (taux = marché + marge)
 *   → envoyer les USDC → coller le hash (ou Oli le retrouve).
 * Vente : valider (identité et compte bancaire du client) → le client envoie ses USDC à l'adresse de dépôt
 *   → Oli retrouve le dépôt → « USDC reçus » (taux = marché − marge de vente) → virement → « Virement envoyé ».
 *
 * Design « Nuit » : la carte jaune hachurée en tête, une carte par dossier avec son anneau de progression,
 * et la fiche au centre de l'écran en forme de reçu (bords prédécoupés). Suit le thème clair ou sombre.
 */

const INK = "#14110f";
const SUN = "#ffc94d";
const HATCH = (a: number) => `repeating-linear-gradient(135deg, rgba(20,17,15,${a}) 0 1.5px, transparent 1.5px 9px)`;
const COIN: Record<OtcNet, string> = { bep20: "bnb", polygon: "matic", avalanche: "avax", spl: "sol" };

type View = "todo" | "wait" | "done" | "closed";
type Side = "all" | "buy" | "sell";
interface Client { name: string; email: string; kyc: string | null; type: string | null; biz: string | null; staff: boolean }

/** Ce qui attend une action de l'équipe. */
const needsDesk = (r: OtcRequest) =>
  r.status === "submitted" || r.status === "received" || r.status === "sending" || r.status === "client_paid" || (r.side === "sell" && r.status === "approved" && !!r.txHash);
const viewOf = (r: OtcRequest): View =>
  r.status === "completed" ? "done" : r.status === "refused" || r.status === "cancelled" ? "closed" : needsDesk(r) ? "todo" : "wait";
/** Étapes franchies sur 4. */
const stepOf = (r: OtcRequest) => (r.status === "completed" ? 4 : r.receivedAt ? 2 : r.approvedAt ? 1 : 0);

function label(r: OtcRequest): string {
  if (r.side === "sell") {
    return ({ submitted: "Nouvelle", approved: r.txHash ? "Dépôt trouvé" : "USDC attendus", client_paid: r.txHash ? "Dépôt trouvé" : "USDC annoncés",
      received: "Virement à faire", sending: "Virement à faire", completed: "Terminée", refused: "Refusée", cancelled: "Annulée" } as const)[r.status];
  }
  return ({ submitted: "Nouvelle", approved: "Virement attendu", client_paid: "Virement annoncé", received: "USDC à envoyer",
    sending: "Hash à confirmer", completed: "Terminée", refused: "Refusée", cancelled: "Annulée" } as const)[r.status];
}

const nf2 = new Intl.NumberFormat("fr-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const nf0 = new Intl.NumberFormat("fr-CA", { maximumFractionDigits: 0 });
const day = (s: string | null) => (s ? new Date(s).toLocaleString("fr-CA", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "");
const short = (a: string) => (a.length > 18 ? `${a.slice(0, 8)}…${a.slice(-6)}` : a);
function since(s: string): string {
  const m = Math.max(0, Math.round((Date.now() - new Date(s).getTime()) / 60000));
  if (m < 60) return `${m} min`;
  if (m < 60 * 24) return `${Math.round(m / 60)} h`;
  if (m < 60 * 24 * 7) return `${Math.round(m / 1440)} j`;
  return new Date(s).toLocaleDateString("fr-CA", { day: "numeric", month: "short" });
}
const initials = (n: string) => n.split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "?";
const hue = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);

/** Montant : partie entière en gras, décimales et devise plus discrètes. */
function Money({ v, cur, size = 24, approx }: { v: number; cur: string; size?: number; approx?: boolean }) {
  const [a, b] = nf2.format(v).split(",");
  return (
    <span className="num" style={{ whiteSpace: "nowrap", letterSpacing: "-0.02em" }}>
      {approx && <span style={{ fontSize: size * 0.7, opacity: 0.5, marginRight: 4 }}>≈</span>}
      <span style={{ fontSize: size, fontWeight: 600 }}>{a}</span>
      <span style={{ fontSize: size * 0.68, opacity: 0.45, fontWeight: 500 }}>,{b}</span>
      <span style={{ fontSize: size * 0.68, fontWeight: 500, opacity: 0.8, marginLeft: 5 }}>{cur}</span>
    </span>
  );
}

function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  return (
    <span className="od-av" style={{ width: size, height: size, fontSize: size * 0.36, ["--h" as string]: hue(name) }}>
      {initials(name)}
    </span>
  );
}

/** Icône USDC avec le logo du réseau posé dessus. */
function Coin({ net, size = 32, ring = C.l1 }: { net: OtcNet; size?: number; ring?: string }) {
  return (
    <span style={{ position: "relative", width: size, height: size, flexShrink: 0, display: "inline-block" }}>
      <img src="/coins/usdc.svg" alt="" width={size} height={size} style={{ display: "block", borderRadius: 99 }} />
      <img src={`/coins/${COIN[net]}.svg`} alt="" width={size * 0.5} height={size * 0.5}
        style={{ position: "absolute", right: -4, bottom: -3, borderRadius: 99, boxShadow: `0 0 0 2px ${ring}` }} />
    </span>
  );
}

/** Anneau en 4 segments : étapes franchies, étape en cours (corail si l'équipe doit agir). */
function Ring({ step, hot, size = 40 }: { step: number; hot: boolean; size?: number }) {
  const r = size / 2 - 3, c = 2 * Math.PI * r, seg = c / 4;
  return (
    <span style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)", display: "block" }} aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <circle key={i} cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={3} strokeLinecap="round"
            stroke={i < step ? C.brand : i === step && step < 4 ? (hot ? C.coral : C.t3) : C.l3}
            strokeDasharray={`${seg - 5} ${c - seg + 5}`} strokeDashoffset={-i * seg - 2.5} />
        ))}
      </svg>
      <span className="num" style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: C.t2 }}>{step}/4</span>
    </span>
  );
}

const CSS = `
.od { font-family: ${FONT}; color: ${C.t1}; }
.od .num, .od-pop .num { font-variant-numeric: tabular-nums; }
.od-av { border-radius: 99px; flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center; font-weight: 600;
  background: hsl(var(--h) 55% 92%); color: hsl(var(--h) 45% 30%); }
.dark .od-av { background: hsl(var(--h) 30% 24%); color: hsl(var(--h) 45% 80%); }
.od-k { font-size: 11px; letter-spacing: .14em; text-transform: uppercase; color: ${C.t3}; font-weight: 500; }
.od-top { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); gap: 14px; }
@media (max-width: 900px) { .od-top { grid-template-columns: minmax(0, 1fr); } }
.od-hero { position: relative; overflow: hidden; border-radius: 26px; background: ${SUN}; color: ${INK}; padding: 26px 28px 24px; min-height: 230px; }
.od-hero::after { content: ""; position: absolute; right: -60px; top: -70px; width: 300px; height: 300px; border-radius: 999px; background-image: ${HATCH(0.14)}; pointer-events: none; }
.od-hero h2 { position: relative; margin: 12px 0 0; font-size: clamp(30px, 3.6vw, 46px); line-height: 1.04; font-weight: 600; letter-spacing: -0.045em; max-width: 560px; text-wrap: balance; }
.od-chip { display: inline-flex; align-items: center; gap: 8px; height: 38px; padding: 0 14px 0 5px; border-radius: 99px; background: ${INK}; color: #fff; font-size: 13px; border: none; font-family: inherit; cursor: pointer; transition: transform .25s cubic-bezier(.22,1,.36,1); }
.od-chip:hover { transform: translateY(-2px); }
.od-kpis { display: grid; gap: 14px; grid-template-rows: 1fr 1fr; }
@media (max-width: 900px) { .od-kpis { grid-template-columns: 1fr 1fr; grid-template-rows: none; } }
.od-card { background: ${C.l1}; border-radius: 22px; }
.od-kpi { padding: 18px 20px; position: relative; overflow: hidden; }
.od-bar { display: flex; align-items: center; gap: 22px; margin: 30px 0 16px; flex-wrap: wrap; }
.od-tab { border: none; background: none; padding: 0 0 7px; font: inherit; font-size: 15px; color: ${C.t3}; cursor: pointer; border-bottom: 2.5px solid transparent; }
.od-tab[aria-selected="true"] { color: ${C.t1}; font-weight: 600; border-bottom-color: ${C.t1}; }
.od-seg { margin-left: auto; display: flex; gap: 4px; padding: 4px; border-radius: 13px; background: ${C.l2}; }
.od-seg button { height: 32px; padding: 0 14px; border-radius: 10px; border: none; background: none; font: inherit; font-size: 13px; color: ${C.t2}; cursor: pointer; }
.od-seg button[aria-pressed="true"] { background: ${C.l1}; color: ${C.t1}; box-shadow: ${C.shadowSoft}; }
.od-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 14px; }
.od-item { padding: 18px; border: none; text-align: left; font: inherit; color: inherit; cursor: pointer; width: 100%; transition: transform .3s cubic-bezier(.22,1,.36,1), box-shadow .3s; }
.od-item:hover { transform: translateY(-3px); box-shadow: ${C.shadowHeavy}; }
.od-item:focus-visible { outline: 2px solid ${C.accent}; outline-offset: 3px; }
/* Liseré corail des dossiers à traiter : en mode sombre seulement. */
.dark .od-item.hot { box-shadow: inset 0 0 0 1.5px color-mix(in srgb, ${C.coral} 45%, transparent); }
.dark .od-item.hot:hover { box-shadow: inset 0 0 0 1.5px color-mix(in srgb, ${C.coral} 60%, transparent), ${C.shadowHeavy}; }
.od-foot { display: flex; align-items: center; margin-top: 16px; padding-top: 13px; border-top: 1px solid ${C.bds}; font-size: 13px; }

/* Fiche au centre : un reçu prédécoupé */
.od-veil { position: fixed; inset: 0; z-index: 2147482400; background: ${C.overlay}; backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px); animation: od-fade .18s ease; }
.od-pop { position: fixed; z-index: 2147482401; left: 50%; top: 50%; transform: translate(-50%, -50%); width: min(860px, calc(100vw - 24px)); max-height: calc(100dvh - 32px);
  display: flex; flex-direction: column; filter: drop-shadow(0 40px 60px rgba(0,0,0,.35)); animation: od-pop .28s cubic-bezier(.22,1,.36,1); font-family: ${FONT}; color: ${C.t1}; }
.od-pt { flex-shrink: 0; background: ${C.l1}; border-radius: 26px 26px 0 0; padding: 24px 28px 18px;
  -webkit-mask: radial-gradient(circle 13px at 0 100%, transparent 98%, #000) left / 51% 100% no-repeat, radial-gradient(circle 13px at 100% 100%, transparent 98%, #000) right / 51% 100% no-repeat;
          mask: radial-gradient(circle 13px at 0 100%, transparent 98%, #000) left / 51% 100% no-repeat, radial-gradient(circle 13px at 100% 100%, transparent 98%, #000) right / 51% 100% no-repeat; }
.od-perf { height: 0; position: relative; flex-shrink: 0; }
.od-perf::before { content: ""; position: absolute; left: 22px; right: 22px; top: -1px; border-top: 2px dashed ${C.bd}; z-index: 1; }
.od-pb { flex: 1; background: ${C.l1}; border-radius: 0 0 26px 26px; padding: 18px 28px 24px; overflow-y: auto; min-height: 0; align-content: start;
  -webkit-mask: radial-gradient(circle 13px at 0 0, transparent 98%, #000) left / 51% 100% no-repeat, radial-gradient(circle 13px at 100% 0, transparent 98%, #000) right / 51% 100% no-repeat;
          mask: radial-gradient(circle 13px at 0 0, transparent 98%, #000) left / 51% 100% no-repeat, radial-gradient(circle 13px at 100% 0, transparent 98%, #000) right / 51% 100% no-repeat; }
.od-facts { min-width: 0; }
.od-act { min-width: 0; }
.od-act { margin-top: 6px; padding-top: 4px; }
.od-act:empty { display: none; }
/* Ordinateur : grande fiche presque carrée, détail à gauche, action à droite (bouton calé en bas). */
@media (min-width: 900px) {
  .od-pop { height: min(840px, calc(100dvh - 32px)); }
  .od-pt { padding: 30px 36px 22px; }
  .od-pb { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-content: stretch; gap: 0 30px; padding: 24px 36px 32px; }
  .od-act { margin-top: 0; padding: 0 0 0 30px; border-left: 1px solid ${C.bds}; display: flex; flex-direction: column; }
  .od-act > :first-child { margin-top: 0 !important; }
  .od-act > .od-end { margin-top: auto !important; padding-top: 20px; }
  .od-pb:has(.od-act:empty) { grid-template-columns: minmax(0, 1fr); }
}
.od-sum { position: relative; overflow: hidden; margin-top: 18px; border-radius: 20px; background: ${SUN}; color: ${INK}; padding: 16px 18px; }
.od-sum::before { content: ""; position: absolute; inset: 0; background-image: ${HATCH(0.08)}; }
.od-row { display: flex; justify-content: space-between; gap: 16px; padding: 9px 0; font-size: 13.5px; }
.od-row > span:first-child { color: ${C.t3}; flex-shrink: 0; }
.od-row > span:last-child { text-align: right; min-width: 0; overflow-wrap: anywhere; display: inline-flex; align-items: center; gap: 6px; justify-content: flex-end; }
.od-in { width: 100%; height: 46px; border-radius: 14px; border: 1px solid ${C.bd}; background: ${C.l2}; color: ${C.t1}; padding: 0 14px; font: inherit; font-size: 14.5px; outline: none; box-sizing: border-box; }
.od-in:focus { border-color: ${C.t1}; }
.od-lab { display: block; font-size: 12px; color: ${C.t3}; margin-bottom: 5px; }
.od-go { flex: 1; height: 50px; border-radius: 16px; border: none; background: ${C.accent}; color: ${C.btnText}; font: inherit; font-size: 15px; font-weight: 500; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 10px; }
.od-go:disabled { opacity: .4; cursor: default; }
.od-link { border: none; background: none; padding: 0; font: inherit; font-size: 13px; color: ${C.t2}; cursor: pointer; text-decoration: underline; text-underline-offset: 3px; }
.od-ico { width: 50px; height: 50px; flex-shrink: 0; border-radius: 16px; border: 1px solid ${C.bd}; background: none; color: ${C.t2}; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; }
.od-kbd { display: inline-flex; align-items: center; justify-content: center; min-width: 22px; height: 22px; padding: 0 6px; border-radius: 6px; font-size: 11px; border: 1px solid currentColor; opacity: .45; }
@media (max-width: 560px) { .od-kbd { display: none; } .od-pt, .od-pb { padding-left: 20px; padding-right: 20px; } .od-go { font-size: 14px; } }
@keyframes od-fade { from { opacity: 0 } }
@keyframes od-pop { from { opacity: 0; transform: translate(-50%, -46%) scale(.98) } }
@media (prefers-reduced-motion: reduce) { .od-pop, .od-veil { animation: none; } .od-item, .od-chip { transition: none; } }
`;

const OtcDeskPanel = () => {
  const [rows, setRows] = useState<OtcRequest[] | null>(null);
  const [clients, setClients] = useState<Map<string, Client>>(new Map());
  const [view, setView] = useState<View>("todo");
  const [side, setSide] = useState<Side>("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const list = await fetchAllOtc();
      setRows(list);
      const ids = [...new Set(list.map((r) => r.userId))];
      if (ids.length) {
        const [{ data }, { data: rr }] = await Promise.all([
          supabase.from("profiles").select("id, full_name, email, kyc_status, account_type, business_status" as never).in("id", ids),
          supabase.from("user_roles").select("user_id").in("user_id", ids),
        ]);
        const staffIds = new Set(((rr ?? []) as { user_id: string }[]).map((x) => x.user_id));
        const m = new Map<string, Client>();
        for (const p of (data ?? []) as unknown as { id: string; full_name: string | null; email: string | null; kyc_status: string | null; account_type: string | null; business_status: string | null }[]) {
          m.set(p.id, { name: p.full_name || p.email || "Client", email: p.email ?? "", kyc: p.kyc_status, type: p.account_type, biz: p.business_status, staff: staffIds.has(p.id) });
        }
        setClients(m);
      }
      setErr(null);
    } catch (e) { setErr((e as Error).message); }
  }, []);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    const ch = supabase.channel("otc-desk").on("postgres_changes", { event: "*", schema: "public", table: "otc_requests" }, () => void load()).subscribe();
    const t = window.setInterval(() => void load(), 60_000);
    return () => { void supabase.removeChannel(ch); window.clearInterval(t); };
  }, [load]);

  const all = useMemo(() => rows ?? [], [rows]);
  const bySide = all.filter((r) => side === "all" || r.side === side);
  const shown = bySide.filter((r) => viewOf(r) === view).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const count = (v: View) => bySide.filter((r) => viewOf(r) === v).length;
  const todo = all.filter((r) => viewOf(r) === "todo");
  const stake = todo.reduce((s, r) => s + (r.receivedCad ?? r.cadAmount), 0);
  const who = (r: OtcRequest) => clients.get(r.userId);
  const open = all.find((r) => r.id === openId) ?? null;

  // Mois en cours : volume et marge des demandes terminées.
  const month = new Date().toISOString().slice(0, 7);
  const doneMonth = all.filter((r) => r.status === "completed" && (r.completedAt ?? "").startsWith(month));
  const volume = doneMonth.reduce((s, r) => s + (r.receivedCad ?? 0), 0);
  const margin = doneMonth.reduce((s, r) => {
    if (r.receivedCad == null || r.usdcAmount == null || r.marketRate == null) return s;
    const atMarket = r.usdcAmount * r.marketRate;
    return s + (r.side === "buy" ? r.receivedCad - atMarket : atMarket - r.receivedCad);
  }, 0);
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(Date.now() - (13 - i) * 86400000).toISOString().slice(0, 10);
    return all.filter((r) => r.status === "completed" && (r.completedAt ?? "").startsWith(d)).reduce((s, r) => s + (r.receivedCad ?? 0), 0);
  });
  const peak = Math.max(1, ...days);
  const today = new Date().toLocaleDateString("fr-CA", { weekday: "long", day: "numeric", month: "long" });

  return (
    <div className="od">
      <style>{CSS}</style>

      <div style={{ display: "flex", alignItems: "flex-end", gap: 16, marginBottom: 22, flexWrap: "wrap" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 38, fontWeight: 600, letterSpacing: "-0.04em" }}>Desk OTC</h1>
        </div>
        <div style={{ marginLeft: "auto", fontSize: 13, color: C.t3 }}>Oli surveille les dépôts et les envois toutes les 2 minutes</div>
      </div>

      <div className="od-top">
        <div className="od-hero">
          <div className="od-k" style={{ color: "#7a5a00", position: "relative" }}>Desk OTC · {today}</div>
          <h2>{rows === null ? "Lecture des dossiers…" : todo.length
            ? <>{todo.length} dossier{todo.length > 1 ? "s" : ""} à traiter, <span style={{ whiteSpace: "nowrap" }}>{nf0.format(stake)} $</span> en jeu.</>
            : "Rien à traiter pour l'instant."}</h2>
          <div style={{ position: "relative", display: "flex", gap: 8, flexWrap: "wrap", marginTop: 20 }}>
            {todo.slice(0, 4).map((r) => (
              <button key={r.id} type="button" className="od-chip" onClick={() => setOpenId(r.id)}>
                <Avatar name={who(r)?.name ?? "?"} size={28} /> {label(r)}
              </button>
            ))}
            {todo.length === 0 && rows !== null && <span style={{ fontSize: 14, color: "#5c4a14" }}>Les nouvelles demandes de l'app arrivent ici, et l'équipe reçoit un courriel.</span>}
          </div>
        </div>

        <div className="od-kpis">
          <div className="od-card od-kpi">
            <div className="od-k">En attente du client</div>
            <div className="num" style={{ fontSize: 30, fontWeight: 600, letterSpacing: "-0.035em", marginTop: 6 }}>{all.filter((r) => viewOf(r) === "wait").length}</div>
            <div style={{ fontSize: 12, color: C.t3 }}>virement ou USDC à venir</div>
          </div>
          <div className="od-card od-kpi">
            <div className="od-k">Volume · ce mois</div>
            <div className="num" style={{ fontSize: 30, fontWeight: 600, letterSpacing: "-0.035em", marginTop: 6, color: C.brand }}>{nf0.format(volume)} $</div>
            <div style={{ fontSize: 12, color: C.t3 }}>marge {nf0.format(Math.max(0, margin))} $ · {doneMonth.length} opération{doneMonth.length > 1 ? "s" : ""}</div>
            <svg width="96" height="34" style={{ position: "absolute", right: 16, bottom: 16 }} aria-hidden>
              {days.map((v, i) => v > 0
                ? <rect key={i} x={i * 7} y={34 - Math.max(3, (v / peak) * 34)} width={5} height={Math.max(3, (v / peak) * 34)} rx={1.5} fill={C.brand} />
                : <circle key={i} cx={i * 7 + 2.5} cy={32} r={1.5} fill={C.l3} />)}
            </svg>
          </div>
        </div>
      </div>

      <div className="od-bar">
        <div role="tablist" style={{ display: "flex", gap: 22 }}>
          {([["todo", "À traiter"], ["wait", "En attente"], ["done", "Terminées"], ["closed", "Refusées"]] as [View, string][]).map(([v, t]) => (
            <button key={v} type="button" role="tab" className="od-tab" aria-selected={view === v} onClick={() => setView(v)}>
              {t}{count(v) ? <span className="num" style={{ marginLeft: 6, fontWeight: 400, color: C.t3 }}>{count(v)}</span> : null}
            </button>
          ))}
        </div>
        <div className="od-seg" role="group" aria-label="Sens">
          {([["all", "Tout"], ["buy", "Achats"], ["sell", "Ventes"]] as [Side, string][]).map(([v, t]) => (
            <button key={v} type="button" aria-pressed={side === v} onClick={() => setSide(v)}>{t}</button>
          ))}
        </div>
      </div>

      {err && <p style={{ margin: "0 0 14px", fontSize: 13.5, color: C.coral }}>{err}</p>}

      {rows !== null && shown.length === 0 ? (
        <div style={{ padding: "48px 0", textAlign: "center", color: C.t3, fontSize: 14 }}>
          {({ todo: "Rien à traiter. Les dossiers qui attendent l'équipe apparaissent ici.", wait: "Aucun dossier en attente du client.", done: "Aucune opération terminée.", closed: "Aucune demande refusée ou annulée." } as const)[view]}
        </div>
      ) : (
        <div className="od-grid">
          {shown.map((r) => {
            const c = who(r);
            const hot = viewOf(r) === "todo";
            const sell = r.side === "sell";
            const main = sell ? (r.usdcAmount ?? r.usdcRequested ?? 0) : (r.receivedCad ?? r.cadAmount);
            const sub = sell
              ? (r.receivedCad != null ? `${nf2.format(r.receivedCad)} $` : `≈ ${nf0.format(r.cadAmount)} $`)
              : (r.usdcAmount != null ? `${nf2.format(r.usdcAmount)} USDC` : OTC_NET_NAME[r.network]);
            return (
              <button key={r.id} type="button" className={`od-card od-item${hot ? " hot" : ""}`} onClick={() => setOpenId(r.id)}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Avatar name={c?.name ?? "?"} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14.5, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c?.name ?? "…"}</div>
                    <div style={{ fontSize: 12, color: C.t3 }}>{sell ? "Vente" : "Achat"} · {r.ref}{c?.staff ? " · équipe" : ""}</div>
                  </div>
                  <Ring step={stepOf(r)} hot={hot} />
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 18 }}>
                  <Coin net={r.network} size={34} />
                  <div style={{ minWidth: 0 }}>
                    <Money v={main} cur={sell ? "USDC" : "$"} size={24} />
                    <div style={{ fontSize: 12, color: C.t3 }}>{sub}</div>
                  </div>
                </div>
                <div className="od-foot">
                  <span style={{ width: 7, height: 7, borderRadius: 9, marginRight: 8, background: hot ? C.coral : r.status === "completed" ? C.brand : C.t3 }} />
                  <span style={{ color: hot ? C.coral : C.t2 }}>{label(r)}</span>
                  <span style={{ marginLeft: "auto", fontSize: 12, color: C.t3 }}>{since(r.status === "completed" ? (r.completedAt ?? r.createdAt) : r.createdAt)}</span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {open && <Ticket r={open} client={who(open)} onClose={() => setOpenId(null)} onChanged={load} />}
    </div>
  );
};

/** Cours USDC du marché (dernier relevé), rafraîchi toutes les 30 secondes tant que `on`. */
function useMarket(on: boolean) {
  const [market, setMarket] = useState<number | null>(null);
  useEffect(() => {
    if (!on) return;
    let live = true;
    const get = () => supabase.from("exchange_rates").select("market_rate").eq("asset" as never, "usdc" as never).not("market_rate", "is", null)
      .order("fetched_at", { ascending: false }).limit(1).maybeSingle()
      .then(({ data }) => { if (live) setMarket(Number((data as { market_rate?: number } | null)?.market_rate ?? 0) || null); });
    void get();
    const t = window.setInterval(get, 30_000);
    return () => { live = false; window.clearInterval(t); };
  }, [on]);
  return market;
}

function CopyBtn({ value }: { value: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button type="button" aria-label="Copier" onClick={() => { void navigator.clipboard.writeText(value).then(() => { setOk(true); setTimeout(() => setOk(false), 1400); }); }}
      style={{ border: "none", background: "none", padding: 2, cursor: "pointer", color: C.t3, display: "inline-flex" }}>
      {ok ? <Check style={{ width: 14, height: 14 }} /> : <Copy style={{ width: 14, height: 14 }} />}
    </button>
  );
}

/** Fiche d'un dossier, au centre de l'écran, en forme de reçu. */
function Ticket({ r, client, onClose, onChanged }: { r: OtcRequest; client?: Client; onClose: () => void; onChanged: () => Promise<void> }) {
  const settings = useAppSettings();
  const sell = r.side === "sell";
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [refusing, setRefusing] = useState(false);
  const [reason, setReason] = useState("");
  const [amount, setAmount] = useState(String(sell ? (r.usdcFound ?? r.usdcRequested ?? "") : r.cadAmount));
  const [rateIn, setRateIn] = useState("");
  const [hash, setHash] = useState(sell ? (r.txHash ?? r.clientTxHash ?? "") : "");
  const [payRef, setPayRef] = useState("");
  const waiting = r.status === "approved" || r.status === "client_paid";
  const market = useMarket(waiting);
  const verified = client ? (client.staff || (client.type === "business" ? client.biz === "approved" : client.kyc === "approved")) : false;

  const amt = Number(amount.replace(/\s/g, "").replace(",", "."));
  const manual = Number(rateIn.replace(",", "."));
  const marginPct = sell ? settings.otcSellMarginPct : settings.otcMarginPct;
  const rate = manual > 0 ? Math.round(manual * 10000) / 10000 : market ? Math.round(market * (1 + (sell ? -1 : 1) * marginPct / 100) * 10000) / 10000 : null;
  const preview = rate && amt > 0 ? (sell ? Math.floor(amt * rate * 100) / 100 : Math.floor((amt / rate) * 100) / 100) : null;

  const run = useCallback(async (action: string, body: Record<string, unknown> = {}) => {
    setBusy(true); setErr(null);
    try { await otcCall(action, { id: r.id, ...body }); setRefusing(false); await onChanged(); } catch (e) { setErr((e as Error).message); }
    setBusy(false);
  }, [r.id, onChanged]);
  const openProof = async () => {
    setErr(null);
    try { const { url } = await otcCall<{ url: string }>("proof", { id: r.id }); window.open(url, "_blank", "noopener"); } catch (e) { setErr((e as Error).message); }
  };

  // Action principale selon l'étape (aussi au clavier : ⌘/Ctrl + Entrée).
  let primary: { label: string; go: () => void; ok: boolean } | null = null;
  if (refusing) primary = { label: "Refuser la demande", go: () => void run("refuse", { reason }), ok: true };
  else if (r.status === "submitted") primary = { label: sell ? "Valider et envoyer l'adresse de dépôt" : "Valider et envoyer les coordonnées", go: () => void run("approve"), ok: verified };
  else if (waiting && sell) primary = { label: "Confirmer les USDC reçus", go: () => void run("received", { usdc: amt, hash: hash.trim() || undefined, ...(manual > 0 ? { rate: manual } : {}) }), ok: amt > 0 && !!rate && !!hash.trim() };
  else if (waiting) primary = { label: "Virement reçu", go: () => void run("received", { amount: amt, ...(manual > 0 ? { rate: manual } : {}) }), ok: amt > 0 && !!rate };
  else if (sell && (r.status === "received" || r.status === "sending")) primary = { label: "Virement envoyé", go: () => void run("paid_out", { ref: payRef.trim() || undefined }), ok: true };
  else if (r.status === "received") primary = { label: "USDC envoyés", go: () => void run("sent"), ok: true };
  else if (r.status === "sending") primary = { label: "Confirmer avec ce hash", go: () => void run("set_hash", { hash }), ok: !!hash.trim() };
  const canRefuse = !refusing && ["submitted", "approved", "client_paid"].includes(r.status);

  const primaryRef = useRef(primary);
  primaryRef.current = primary;
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && primaryRef.current?.ok && !busy) primaryRef.current.go();
    };
    window.addEventListener("keydown", k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = prev; };
  }, [onClose, busy]);

  // Ce que le client envoie et reçoit.
  const name = client?.name ?? "Client";
  const first = name.split(/\s+/)[0];
  const sends = sell ? { v: r.usdcAmount ?? r.usdcRequested ?? 0, cur: "USDC" } : { v: r.receivedCad ?? r.cadAmount, cur: "$" };
  const gets = sell
    ? (r.receivedCad != null ? { v: r.receivedCad, cur: "$", approx: false } : preview != null && waiting ? { v: preview, cur: "$", approx: true } : { v: r.cadAmount, cur: "$", approx: true })
    : (r.usdcAmount != null ? { v: r.usdcAmount, cur: "USDC", approx: false } : preview != null && waiting ? { v: preview, cur: "USDC", approx: true } : null);
  const steps = sell ? ["Demande", "Validée", "USDC reçus", "Virement envoyé"] : ["Demande", "Validée", "Virement reçu", "USDC envoyés"];
  const step = stepOf(r);
  const mono = { fontFamily: "ui-monospace, Menlo, monospace", fontSize: 12.5 } as const;

  const rows: [string, React.ReactNode][] = [
    ["Réseau", <><img src={`/coins/${COIN[r.network]}.svg`} alt="" width={15} height={15} style={{ borderRadius: 99 }} />{OTC_NET_NAME[r.network]}</>],
    [sell ? "Envoyés depuis" : "Adresse de réception", <><span style={mono}>{short(r.walletAddress)}</span><CopyBtn value={r.walletAddress} /></>],
    ...(sell && r.depositAddress ? [["Adresse de dépôt", <><span style={mono}>{short(r.depositAddress)}</span><CopyBtn value={r.depositAddress} /></>] as [string, React.ReactNode]] : []),
    ...(sell && r.payoutAccount ? [["Compte à payer", <><span style={mono}>{r.payoutInstitution}-{r.payoutTransit}-{r.payoutAccount}</span><CopyBtn value={`${r.payoutInstitution} ${r.payoutTransit} ${r.payoutAccount}`} /></>] as [string, React.ReactNode]] : []),
    ...(sell && r.payoutHolder ? [["Titulaire", r.payoutHolder] as [string, React.ReactNode]] : []),
    ...(r.txHash ? [[sell ? (r.txFoundBy === "oli" && !r.receivedAt ? "Dépôt · trouvé par Oli" : "Dépôt") : "Transaction",
      <a key="t" href={OTC_EXPLORER[r.network] + r.txHash} target="_blank" rel="noopener noreferrer" style={{ color: C.t1, display: "inline-flex", alignItems: "center", gap: 5 }}><span style={mono}>{short(r.txHash)}</span><ExternalLink style={{ width: 13, height: 13 }} /></a>] as [string, React.ReactNode]] : []),
    ...(sell && r.usdcFound != null && !r.receivedAt ? [["Montant trouvé", `${nf2.format(r.usdcFound)} USDC`] as [string, React.ReactNode]] : []),
    ...(r.rate != null ? [["Taux fixé", <span key="r" className="num">{r.rate.toFixed(4)} ${r.marketRate ? <span style={{ color: C.t3 }}> ({r.marketRate.toFixed(4)} {sell ? "−" : "+"} {r.marginPct ?? marginPct} %)</span> : null}</span>] as [string, React.ReactNode]] : []),
    ["Usage · fonds", `${r.usage ?? "–"} · ${r.fundsSource ?? "–"}`],
    ...(r.note ? [["Note du client", r.note] as [string, React.ReactNode]] : []),
    ...(r.payoutRef ? [["Référence du virement", r.payoutRef] as [string, React.ReactNode]] : []),
    ...(r.closedReason ? [["Motif", r.closedReason] as [string, React.ReactNode]] : []),
  ];

  return createPortal(
    <div className="admin-scope">
      <style>{CSS}</style>
      <div className="od-veil" onClick={onClose} />
      <div className="od-pop" role="dialog" aria-modal="true" aria-label={`${r.ref} · ${name}`}>
        <div className="od-pt">
          <div style={{ display: "flex", alignItems: "center" }}>
            <span className="od-k">{sell ? "Reçu de vente" : "Reçu d'achat"} · {r.ref}</span>
            <button type="button" onClick={onClose} aria-label="Fermer" style={{ marginLeft: "auto", border: "none", background: C.l2, width: 34, height: 34, borderRadius: 99, display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: C.t2 }}>
              <X style={{ width: 16, height: 16 }} />
            </button>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 14 }}>
            <Avatar name={name} size={44} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 17, fontWeight: 600, letterSpacing: "-0.02em" }}>{name}</div>
              <div style={{ fontSize: 12.5, color: client?.staff || verified ? C.brand : C.coral }}>
                ● {client?.staff ? "Membre de l'équipe · vérification non requise" : verified ? "Identité vérifiée" : client?.type === "business" ? "Entreprise non vérifiée" : "Identité non vérifiée"}
                <span style={{ color: C.t3 }}> · reçue le {day(r.createdAt)}</span>
              </div>
            </div>
          </div>
          <div className="od-sum">
            <div style={{ position: "relative", display: "flex", alignItems: "flex-end", gap: 10, justifyContent: "space-between", flexWrap: "wrap" }}>
              <div>
                <div className="od-k" style={{ color: "#7a5a00" }}>{first} envoie</div>
                <Money v={sends.v} cur={sends.cur} size={28} />
              </div>
              <ArrowRight style={{ width: 22, height: 22, marginBottom: 6 }} />
              <div style={{ textAlign: "right" }}>
                <div className="od-k" style={{ color: "#7a5a00" }}>{first} reçoit</div>
                {gets ? <Money v={gets.v} cur={gets.cur} size={28} approx={gets.approx} /> : <span style={{ fontSize: 15, fontWeight: 500 }}>au taux du virement reçu</span>}
              </div>
            </div>
          </div>
          {r.status !== "refused" && r.status !== "cancelled" && (
            <div style={{ display: "flex", gap: 5, marginTop: 16 }}>
              {steps.map((s, i) => (
                <div key={s} style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ height: 5, borderRadius: 9, background: i < step ? C.brand : i === step && step < 4 ? C.coral : C.l3 }} />
                  <div style={{ fontSize: 11.5, marginTop: 6, color: i <= step ? C.t1 : C.t3, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s}</div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="od-perf" />
        <div className="od-pb">
          <div className="od-facts">
          {rows.map(([k, v]) => <div key={k} className="od-row"><span>{k}</span><span>{v}</span></div>)}

          {r.status === "submitted" && !verified && client && !refusing && (
            <p style={{ margin: "12px 0 0", fontSize: 13, color: C.t2 }}>L'identité doit être vérifiée (Clients › Vérifications) avant de valider.</p>
          )}
          {r.status === "submitted" && sell && !refusing && (
            <p style={{ margin: "12px 0 0", fontSize: 13, color: C.t2 }}>Vérifiez que le nom sur la preuve du compte est celui du client{client?.type === "business" ? " (ou de son entreprise)" : ""}.</p>
          )}

          </div>
          <div className="od-act">
          {refusing && (
            <div style={{ marginTop: 16 }}>
              <label className="od-lab" htmlFor="od-reason">Motif envoyé au client (facultatif)</label>
              <textarea id="od-reason" className="od-in" style={{ height: 84, padding: "10px 14px", resize: "vertical" }} value={reason} onChange={(e) => setReason(e.target.value)}
                placeholder={sell ? "Ex. : le compte bancaire doit être à votre nom." : "Ex. : le virement doit venir d'un compte à votre nom."} />
              {sell && waiting && <p style={{ margin: "6px 0 0", fontSize: 12, color: C.t3 }}>Si des USDC sont déjà arrivés, renvoyez-les au client depuis le portefeuille d'Ooble.</p>}
            </div>
          )}

          {waiting && !refusing && (
            <div style={{ display: "grid", gap: 12, marginTop: 16 }}>
              {/* Achat : le bouton du client n'est qu'un signal. Ce qui compte, c'est le relevé du compte d'Ooble. */}
              {!sell && (
                <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6, color: C.t2 }}>
                  {r.status === "client_paid"
                    ? <>Le client indique avoir fait son virement{r.clientPaidAt ? ` le ${new Date(r.clientPaidAt).toLocaleString("fr-CA", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}` : ""}. Vérifiez-le sur le relevé du compte avant de confirmer.</>
                    : <>Le client n'a pas encore signalé son virement. S'il est déjà arrivé sur le compte d'Ooble, saisissez-le quand même : la demande avance et le client est prévenu.</>}
                  {" "}Le virement doit venir d'un compte au nom de <b style={{ color: C.t1, fontWeight: 600 }}>{name}</b> : sinon, refusez-le et retournez les fonds.
                </p>
              )}
              {sell && (
                <div>
                  <label className="od-lab" htmlFor="od-hash">Hash du dépôt {r.txHash ? "· trouvé par Oli" : "(ou lien de l'explorateur)"}</label>
                  <input id="od-hash" className="od-in" style={mono} value={hash} onChange={(e) => setHash(e.target.value)} placeholder={r.network === "spl" ? "5h3K…" : "0x…"} />
                </div>
              )}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label className="od-lab" htmlFor="od-amt">{sell ? "USDC reçus" : "Montant reçu (CAD)"}</label>
                  <input id="od-amt" className="od-in num" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d.,\s]/g, ""))} />
                </div>
                <div>
                  <label className="od-lab" htmlFor="od-rate">Taux (facultatif)</label>
                  <input id="od-rate" className="od-in num" inputMode="decimal" value={rateIn} onChange={(e) => setRateIn(e.target.value.replace(/[^\d.,]/g, ""))} placeholder={rate && !(manual > 0) ? rate.toFixed(4) : ""} />
                </div>
              </div>
              <div style={{ fontSize: 12.5, color: C.t3 }}>
                {market ? `Marché ${market.toFixed(4)} $ ${sell ? "−" : "+"} marge ${marginPct} %.` : "Lecture du cours du marché…"}
                {preview != null && rate ? <> Le client reçoit <b style={{ color: C.t1, fontWeight: 600 }}>{nf2.format(preview)} {sell ? "$" : "USDC"}</b> et il est prévenu par courriel.</> : null}
              </div>
            </div>
          )}

          {sell && (r.status === "received" || r.status === "sending") && r.receivedCad != null && (
            <div style={{ marginTop: 16 }}>
              <p style={{ margin: "0 0 12px", fontSize: 13.5, color: C.t2, lineHeight: 1.6 }}>
                Faites un virement de <b style={{ color: C.t1 }}>{nf2.format(r.receivedCad)} $</b> à {r.payoutHolder}, puis confirmez : la vente va au registre et le client est prévenu.
              </p>
              <label className="od-lab" htmlFor="od-ref">Référence du virement (facultatif)</label>
              <input id="od-ref" className="od-in" value={payRef} onChange={(e) => setPayRef(e.target.value)} placeholder="Numéro de confirmation de la caisse" />
            </div>
          )}
          {!sell && (r.status === "received" || r.status === "sending") && r.usdcAmount != null && (
            <div style={{ marginTop: 16 }}>
              <p style={{ margin: "0 0 12px", fontSize: 13.5, color: C.t2, lineHeight: 1.6 }}>
                Envoyez <b style={{ color: C.t1 }}>{nf2.format(r.usdcAmount)} USDC</b> sur {OTC_NET_NAME[r.network]} à l'adresse ci-dessus.{" "}
                {r.status === "sending" ? "Oli cherche la transaction toutes les 2 minutes ; vous pouvez coller le hash." : "Puis cliquez « USDC envoyés » : Oli retrouvera la transaction."}
              </p>
              <label className="od-lab" htmlFor="od-h2">Hash de la transaction (facultatif)</label>
              <input id="od-h2" className="od-in" style={mono} value={hash} onChange={(e) => setHash(e.target.value)} placeholder={r.network === "spl" ? "5h3K…" : "0x…"} />
              {r.status === "received" && hash.trim() && (
                <button type="button" className="od-link" style={{ marginTop: 8 }} disabled={busy} onClick={() => void run("set_hash", { hash })}>Confirmer directement avec ce hash</button>
              )}
            </div>
          )}

          {err && <p style={{ margin: "14px 0 0", fontSize: 13.5, color: C.coral }}>{err}</p>}

          <div className="od-end">
          {(primary || r.hasProof) && (
            <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
              {primary && (
                <button type="button" className="od-go" disabled={busy || !primary.ok} onClick={primary.go}>
                  {busy ? "Un instant…" : primary.label} {!busy && <span className="od-kbd">⌘↵</span>}
                </button>
              )}
              {r.hasProof && (
                <button type="button" className="od-ico" onClick={openProof} aria-label="Voir la preuve du compte" title="Preuve du compte">
                  <FileText style={{ width: 18, height: 18 }} />
                </button>
              )}
            </div>
          )}
          {(canRefuse || refusing) && (
            <div style={{ textAlign: "center", marginTop: 12 }}>
              <button type="button" className="od-link" onClick={() => setRefusing(!refusing)}>{refusing ? "Retour" : "Refuser la demande"}</button>
            </div>
          )}
          </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default OtcDeskPanel;
