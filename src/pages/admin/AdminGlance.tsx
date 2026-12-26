import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { C, FONT, ADMIN_THEME_CSS, ADMIN_BG } from "@/components/admin/adminTheme";
import { HERO_CSS } from "@/components/admin/heroes";
import { NET_LOGO, NET_NAME } from "@/lib/accounting";
import { loadTreasury, type StockRow } from "@/lib/ledger";
import { useAppSettings } from "@/lib/settings";
import { networkLive, openAssets } from "@/lib/assets";

/**
 * Coup d'œil : une petite fenêtre à garder dans le Dock du Mac (Safari › Fichier › Ajouter au Dock).
 * Ce qui est à traiter, le stock et le gaz de chaque réseau, l'activité du jour. Lecture seule ;
 * chaque ligne ouvre la page du back-office concernée. Se met à jour chaque minute et au retour sur la fenêtre.
 */

type Glance = {
  to_pay: number; to_settle: number; kyc: number; otc: number; support: number;
  today: { orders: number; completed: number; buy_cad: number; sell_cad: number };
  at: string;
};

const nf0 = new Intl.NumberFormat("fr-CA", { maximumFractionDigits: 0 });
const nf2 = new Intl.NumberFormat("fr-CA", { maximumFractionDigits: 2 });
const nfCad2 = new Intl.NumberFormat("fr-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const money = (n: number) => `${nfCad2.format(n)}\u00a0$`;
const SYM = { usdt: "USDT", usdc: "USDC" } as const;

const CSS = `
.gl { max-width: 520px; margin: 0 auto; padding: calc(18px + env(safe-area-inset-top, 0px)) 18px 28px; }
.gl-top { display: flex; align-items: center; gap: 10px; margin-bottom: 16px; }
.gl-card { background: ${C.l1}; border-radius: 22px; padding: 6px 18px; margin-top: 12px; }
.gl-h { margin: 18px 4px 0; font-size: 11px; letter-spacing: .14em; text-transform: uppercase; color: ${C.t3}; }
.gl-row { display: flex; align-items: center; gap: 12px; padding: 13px 0; text-decoration: none; color: ${C.t1}; font-size: 14.5px; }
.gl-row + .gl-row { border-top: 1px solid var(--a-bds, rgba(127,127,127,.15)); }
a.gl-row:hover .gl-l { text-decoration: underline; text-underline-offset: 3px; }
.gl-l { flex: 1; min-width: 0; }
.gl-n { font-variant-numeric: tabular-nums; font-weight: 600; font-size: 16px; }
.gl-sub { display: block; font-size: 12.5px; color: ${C.t3}; margin-top: 2px; }
.gl-btn { all: unset; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; color: ${C.t2}; padding: 6px 10px; border-radius: 99px; }
.gl-btn:hover { background: var(--a-hover3, rgba(127,127,127,.12)); }
.gl-btn:focus-visible, a.gl-row:focus-visible { outline: 2px solid ${C.t2}; outline-offset: 2px; border-radius: 8px; }
.gl .hz { margin-bottom: 0; }
.gl .hz-title { font-size: 30px; }
@media (prefers-reduced-motion: reduce) { .gl-spin { animation: none !important; } }
`;

/** Lien vers une page du back-office : il s'ouvre dans le navigateur, la petite fenêtre reste à sa place. */
const go = (tab: string) => `/admin?tab=${tab}`;

function Row({ href, label, sub, value, tone }: { href?: string; label: string; sub?: string; value: React.ReactNode; tone?: "todo" | "low" | "quiet" }) {
  const color = tone === "low" ? C.coral : tone === "quiet" ? C.t3 : C.t1;
  const body = (
    <>
      <span className="gl-l">{label}{sub && <span className="gl-sub">{sub}</span>}</span>
      <span className="gl-n" style={{ color }}>{value}</span>
    </>
  );
  return href
    ? <a className="gl-row" href={href} target="_blank" rel="noopener">{body}</a>
    : <div className="gl-row">{body}</div>;
}

const AdminGlance = () => {
  const settings = useAppSettings();
  const [g, setG] = useState<Glance | null>(null);
  const [stock, setStock] = useState<StockRow[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Fond et couleur de barre du thème du back-office, comme les autres pages autonomes.
  useLayoutEffect(() => {
    const html = document.documentElement, body = document.body;
    const style = document.createElement("style");
    style.textContent = ADMIN_THEME_CSS;
    document.head.appendChild(style);
    const prevTitle = document.title;
    document.title = "Ooble · Coup d'œil";
    const sync = () => { const bg = html.classList.contains("dark") ? ADMIN_BG.dark : ADMIN_BG.light; html.style.backgroundColor = bg; body.style.backgroundColor = bg; };
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(html, { attributes: true, attributeFilter: ["class"] });
    return () => { obs.disconnect(); document.head.removeChild(style); document.title = prevTitle; html.style.backgroundColor = ""; body.style.backgroundColor = ""; };
  }, []);

  const refresh = useCallback(async () => {
    setBusy(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [a, b] = await Promise.allSettled([(supabase.rpc as any)("staff_glance"), loadTreasury()]);
    if (a.status === "fulfilled" && !a.value.error) { setG(a.value.data as Glance); setErr(null); }
    else setErr("Les chiffres n'ont pas pu être relus. Nouvel essai dans une minute.");
    if (b.status === "fulfilled") setStock(b.value);
    setBusy(false);
  }, []);

  useEffect(() => {
    void refresh();
    const t = window.setInterval(refresh, 60_000);
    const onFocus = () => { if (document.visibilityState === "visible") void refresh(); };
    document.addEventListener("visibilitychange", onFocus);
    window.addEventListener("focus", onFocus);
    return () => { window.clearInterval(t); document.removeEventListener("visibilitychange", onFocus); window.removeEventListener("focus", onFocus); };
  }, [refresh]);

  const asset = openAssets(settings)[0]?.id ?? "usdc";
  const rows = (stock ?? []).filter((r) => r.asset === asset && networkLive(settings, r.network) && r.usdt != null);
  const gasLow = (r: StockRow) => r.gas != null && r.minGas != null && r.gas < r.minGas * 2;
  const stockLow = (r: StockRow) => r.alertEnabled && (r.available ?? 0) < r.threshold;
  const toRefill = rows.filter((r) => gasLow(r) || stockLow(r));
  const available = rows.reduce((s, r) => s + (r.available ?? 0), 0);

  const todo = g ? g.to_settle + g.kyc + g.otc + g.support : 0;
  const actions = todo + toRefill.length;
  const time = g ? new Date(g.at).toLocaleTimeString("fr-CA", { hour: "2-digit", minute: "2-digit" }) : "";

  const headline = !g
    ? "Lecture…"
    : actions === 0
      ? <>Rien à traiter. <span className="mute">{nf0.format(available)} {SYM[asset]} disponibles.</span></>
      : <>{actions} chose{actions > 1 ? "s" : ""} à faire. <span className="mute">{[
          g.to_settle && `${g.to_settle} à régler`, g.kyc && `${g.kyc} vérification${g.kyc > 1 ? "s" : ""}`,
          g.otc && `${g.otc} OTC`, g.support && `${g.support} message${g.support > 1 ? "s" : ""}`,
          toRefill.length && `${toRefill.length} réseau${toRefill.length > 1 ? "x" : ""} à recharger`,
        ].filter(Boolean).join(", ")}.</span></>;

  return (
    <div className="admin-scope" style={{ minHeight: "100dvh", background: C.bg, color: C.t1, fontFamily: FONT }}>
      <style>{HERO_CSS + CSS}</style>
      <div className="gl">
        <div className="gl-top">
          <img src="/icons/apple-touch-icon.png" alt="" width={26} height={26} style={{ borderRadius: 8 }} />
          <span style={{ fontSize: 15, fontWeight: 600, flex: 1 }}>Ooble</span>
          <button type="button" className="gl-btn" onClick={() => void refresh()} disabled={busy} aria-label="Relire maintenant">
            <RefreshCw className={busy ? "gl-spin" : undefined} style={{ width: 13, height: 13, animation: busy ? "spin 1s linear infinite" : undefined }} />
            {time ? `à ${time}` : "Relire"}
          </button>
        </div>

        {actions > 0 ? (
          <div className="hz"><div className="hz-y">
            <p className="hz-eye">À traiter maintenant</p>
            <h1 className="hz-title">{headline}</h1>
          </div></div>
        ) : (
          <h1 style={{ margin: "4px 4px 0", fontSize: 24, lineHeight: 1.2, fontWeight: 600, letterSpacing: "-0.03em", textWrap: "balance" }}>
            {headline}
          </h1>
        )}

        {err && <p style={{ margin: "12px 4px 0", fontSize: 13, color: C.t2 }}>{err}</p>}

        <p className="gl-h">À traiter</p>
        <div className="gl-card">
          <Row href={go("queue")} label="Commandes à régler" sub="Paiement reçu, cryptomonnaie ou virement à envoyer" value={g ? g.to_settle : "–"} tone={g?.to_settle ? "todo" : "quiet"} />
          <Row href={go("queue")} label="En attente du client" sub="Commandes ouvertes, paiement pas encore reçu" value={g ? g.to_pay : "–"} tone="quiet" />
          <Row href={go("kyc")} label="Vérifications d'identité" value={g ? g.kyc : "–"} tone={g?.kyc ? "todo" : "quiet"} />
          <Row href={go("otc")} label="Desk OTC" value={g ? g.otc : "–"} tone={g?.otc ? "todo" : "quiet"} />
          <Row href={go("mailbox")} label="Messages à répondre" value={g ? g.support : "–"} tone={g?.support ? "todo" : "quiet"} />
        </div>

        <p className="gl-h">Stock et gaz · {SYM[asset]}</p>
        <div className="gl-card">
          {stock === null && <Row label="Lecture du stock…" value="" />}
          {stock !== null && rows.length === 0 && <Row label="Aucun relevé pour l'instant" value="" tone="quiet" />}
          {rows.map((r) => (
            <a key={r.network} className="gl-row" href={go("treasury")} target="_blank" rel="noopener">
              {NET_LOGO[r.network] && <img src={`/coins/${NET_LOGO[r.network]}.svg`} alt="" width={20} height={20} style={{ borderRadius: 99 }} />}
              <span className="gl-l">{NET_NAME[r.network] ?? r.network}
                <span className="gl-sub" style={{ color: gasLow(r) ? C.coral : C.t3 }}>
                  Gaz {r.gas == null ? "–" : r.gas.toLocaleString("fr-CA", { maximumFractionDigits: 4 })} {r.gasSymbol ?? ""}{gasLow(r) ? " · à recharger" : ""}
                </span>
              </span>
              <span className="gl-n" style={{ color: stockLow(r) ? C.coral : C.t1 }}>{nf2.format(r.available ?? 0)}</span>
            </a>
          ))}
        </div>

        <p className="gl-h">Aujourd'hui</p>
        <div className="gl-card">
          <Row href={go("orders")} label="Commandes" sub={g ? `${g.today.completed} terminée${g.today.completed > 1 ? "s" : ""}` : undefined} value={g ? g.today.orders : "–"} />
          <Row href={go("orders")} label="Achats" value={g ? money(g.today.buy_cad) : "–"} />
          <Row href={go("orders")} label="Ventes" value={g ? money(g.today.sell_cad) : "–"} />
        </div>

        <p style={{ margin: "18px 4px 0", fontSize: 12, lineHeight: 1.6, color: C.t3 }}>
          Mise à jour chaque minute. Les commandes de test ne comptent pas. Chaque ligne ouvre la page dans le navigateur.
        </p>
      </div>
    </div>
  );
};

export default AdminGlance;
