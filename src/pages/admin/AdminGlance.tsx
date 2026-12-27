import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { ADMIN_THEME_CSS, ADMIN_BG } from "@/components/admin/adminTheme";
import { NET_LOGO, NET_NAME } from "@/lib/accounting";
import { loadTreasury, type StockRow } from "@/lib/ledger";
import { useAppSettings } from "@/lib/settings";
import { networkLive, openAssets } from "@/lib/assets";

/**
 * Ooble Widget (ancien « Coup d'œil ») : le tableau Ooble à garder dans le Dock du Mac (Safari › Fichier › Ajouter au Dock), en tuiles.
 * Ce qui est à traiter, le stock et le gaz de chaque réseau, la journée, un résumé et l'état de la plateforme.
 * Lecture seule ; chaque tuile ouvre la page du back-office concernée dans le navigateur.
 * Se met à jour chaque minute et au retour sur la fenêtre. Dans une fenêtre étroite, les tuiles s'empilent.
 */

type Glance = {
  to_pay: number; to_settle: number; kyc: number; otc: number; support: number;
  today: { orders: number; completed: number; buy_cad: number; sell_cad: number };
  platform: { trading: boolean; verification: boolean; otc: boolean } | null;
  auto_payout: boolean | null;
  last_order: { side: string; cad: number; at: string } | null;
  last_message: { name: string | null; at: string } | null;
  at: string;
};

const nfCad = new Intl.NumberFormat("fr-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const money = (n: number) => `${nfCad.format(n)}\u00a0$`;
const SYM = { usdt: "USDT", usdc: "USDC" } as const;
const go = (tab: string) => `/admin?tab=${tab}`;
const ago = (iso: string) => {
  const m = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (m < 60) return `il y a ${m} min`;
  if (m < 1440) return `il y a ${Math.round(m / 60)} h`;
  const d = Math.round(m / 1440);
  return `il y a ${d} jour${d > 1 ? "s" : ""}`;
};

const CSS = `
.gb{--tile:#f4f4f3;--well:#e8e8e6;--chip:#fff;--ink:#111;--mute:#6b6b6b;--soft:#9b9b9b;--line:rgba(0,0,0,.07);
  --sun:#ffc94d;--sunink:#14110f;--coral:#e0442a;--coralbg:#fde3dd;--ok:#11865f;--okbg:#e3f4ec;
  min-height:100dvh;background:linear-gradient(180deg,#5e5e5e 0%,#8d8d8d 55%,#a9a9a9 100%);color:var(--ink);
  font-family:Poppins,system-ui,sans-serif;padding:calc(18px + env(safe-area-inset-top,0px)) 16px 28px}
.dark .gb{--tile:#1f1e1c;--well:#2a2927;--chip:#33322f;--ink:#f3f1ec;--mute:#a3a09a;--soft:#77746e;--line:rgba(255,255,255,.07);
  --coral:#ff7a5c;--coralbg:rgba(255,122,92,.16);--ok:#5fd3a6;--okbg:rgba(95,211,166,.14);
  background:linear-gradient(180deg,#0c0c0c 0%,#1b1a19 60%,#252422 100%)}
.gb *{box-sizing:border-box;min-width:0}
.gb-board{max-width:1240px;margin:0 auto;display:grid;gap:16px;grid-template-columns:minmax(0,1fr)}
@media(min-width:720px){.gb-board{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(min-width:1080px){.gb-board{grid-template-columns:1.2fr 1fr 1fr;grid-template-areas:"hero todo nets" "hero stock nets" "day sum refill" "day sum plat"}
  .gb-hero{grid-area:hero}.gb-todo{grid-area:todo}.gb-stock{grid-area:stock}.gb-nets{grid-area:nets}.gb-day{grid-area:day}.gb-sum{grid-area:sum}.gb-refill{grid-area:refill}.gb-plat{grid-area:plat}}
.gb-t{background:var(--tile);border-radius:30px;padding:22px 24px;display:flex;flex-direction:column;gap:16px;box-shadow:0 30px 60px -40px rgba(0,0,0,.5);color:var(--ink);text-decoration:none}
a.gb-t:focus-visible,.gb a:focus-visible,.gb button:focus-visible{outline:2px solid var(--ink);outline-offset:3px}
.gb h2{margin:0;font-weight:400;font-size:27px;line-height:1.1;letter-spacing:-.03em}
.gb-sub{margin:2px 0 0;font-size:15px;color:var(--mute)}
.gb-row{display:flex;align-items:center;gap:12px}
.gb-sb{justify-content:space-between}
.gb-k{font-size:13.5px;color:var(--mute)}
.gb-num{font-variant-numeric:tabular-nums;letter-spacing:-.035em}
.gb-huge{font-size:clamp(36px,4vw,48px);font-weight:300;line-height:1;white-space:nowrap}
.gb-big{font-size:27px;font-weight:300;line-height:1.05;white-space:nowrap}
.gb-live{display:inline-flex;align-items:center;gap:8px;height:32px;padding:0 13px 0 9px;border-radius:99px;background:var(--ink);color:var(--tile);font-size:13px;font-weight:500;flex:none}
.gb-live i{width:13px;height:13px;border-radius:99px;background:var(--sun);box-shadow:0 0 0 4px rgba(255,201,77,.25)}
.gb-live.off i{background:var(--soft);box-shadow:none}
.gb-art{flex:1;display:grid;place-items:center;min-height:230px;position:relative}
.gb-disc{position:absolute;width:min(230px,62%);aspect-ratio:1;border-radius:999px;background:var(--sun);overflow:hidden}
.gb-disc::after{content:"";position:absolute;inset:0;background-image:repeating-linear-gradient(135deg,rgba(20,17,15,.12) 0 1.5px,transparent 1.5px 9px);-webkit-mask:linear-gradient(225deg,#000 0 35%,transparent 70%);mask:linear-gradient(225deg,#000 0 35%,transparent 70%)}
.gb-masc{position:relative;width:min(190px,52%);height:auto;animation:gb-float 4.5s ease-in-out infinite;filter:drop-shadow(0 18px 14px rgba(0,0,0,.18))}
@keyframes gb-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
.gb-dots{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;text-align:center}
.gb-dots a{color:var(--ink);text-decoration:none;display:grid;justify-items:center;gap:8px;font-size:12.5px;white-space:nowrap;border-radius:16px;padding:2px 0}
.gb-c{width:60px;height:60px;border-radius:99px;background:var(--chip);display:grid;place-items:center;font-size:21px;font-weight:500}
.gb-c.on{background:var(--sun);color:var(--sunink)}
.gb-c.zero{color:var(--soft);font-weight:400}
.gb-pill{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 11px 0 7px;border-radius:99px;background:var(--coralbg);color:var(--coral);font-size:13px;font-weight:500;align-self:flex-start}
.gb-pill b{display:inline-grid;place-items:center;width:16px;height:16px;border-radius:99px;background:var(--coral);color:#fff;font-size:10px}
.gb-pill.ok{background:var(--okbg);color:var(--ok)}.gb-pill.ok b{background:var(--ok)}
.gb-pill:not(.ok){background:none;padding:0;height:auto}
.gb-net{display:flex;align-items:center;gap:13px;padding:12px 14px;border-radius:20px;background:var(--well);color:var(--ink);text-decoration:none}
.gb-net img{width:32px;height:32px;border-radius:99px;flex:none;background:#fff;padding:3px}
.gb-net .n{flex:1;font-size:15px}
.gb-net .n span{display:block;font-size:12px;color:var(--mute)}
.gb-net.low .n span{color:var(--coral)}
.gb-net .v{font-size:19px;font-weight:400}
.gb-net .v.low{color:var(--coral)}
.gb-list{display:grid;gap:9px}
.gb-split{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.gb-well{background:var(--well);border-radius:20px;padding:14px 16px}
.gb-item{display:flex;align-items:center;gap:13px;background:var(--well);border-radius:20px;padding:12px 14px}
.gb-ico{width:42px;height:42px;border-radius:99px;background:var(--chip);display:grid;place-items:center;flex:none}
.gb-ico svg{width:19px;height:19px;stroke:var(--ink);fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.gb-item .v{font-size:15.5px}
.gb-refill p{margin:0;font-size:20px;font-weight:400;letter-spacing:-.02em;line-height:1.35}
.gb-refill p span{color:var(--soft)}
.gb-state{display:flex;align-items:center;justify-content:space-between;padding:8px 0;font-size:15px}
.gb-state + .gb-state{border-top:1px solid var(--line)}
.gb-st{display:inline-flex;align-items:center;gap:8px;font-size:13.5px;color:var(--mute)}
.gb-st i{width:9px;height:9px;border-radius:99px;background:var(--soft)}
.gb-st.on i{background:var(--ok)}
.gb-btn{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:6px;font-size:13px;color:var(--mute);padding:4px 8px;border-radius:99px}
.gb-btn:hover{color:var(--ink)}
.gb-err{max-width:1240px;margin:0 auto 12px;color:#fff;font-size:13.5px;opacity:.85}
@media(max-width:560px){.gb-t{border-radius:26px;padding:20px}.gb-c{width:52px;height:52px;font-size:18px}.gb-art{min-height:200px}}
@media(prefers-reduced-motion:reduce){.gb-masc{animation:none}.gb-spin{animation:none!important}}
`;

const BODY = "M64 26C104 4 160 22 172 74C184 126 152 176 98 176C44 176 14 142 20 94C24 60 38 40 64 26Z";

/** La mascotte Ooble (la même que l'écran d'ouverture), souriante. */
function Mascot() {
  return (
    <svg className="gb-masc" viewBox="0 0 200 200" aria-hidden>
      <defs>
        <pattern id="gb-dots" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.15" fill="#111" /></pattern>
        <clipPath id="gb-clip"><path d={BODY} /></clipPath>
      </defs>
      <path d={BODY} fill="#fff" />
      <g clipPath="url(#gb-clip)"><path d="M150 40C190 90 170 170 90 185L190 200 200 40Z" fill="url(#gb-dots)" /></g>
      <path d={BODY} fill="none" stroke="#111" strokeWidth="4" strokeLinejoin="round" />
      <path d="M44 52c4-8 10-14 18-18" fill="none" stroke="#111" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="76" cy="92" rx="10" ry="12" fill="#fff" stroke="#111" strokeWidth="3" />
      <circle cx="77" cy="94" r="5.5" fill="#111" /><circle cx="79" cy="91.5" r="1.7" fill="#fff" />
      <ellipse cx="120" cy="92" rx="10" ry="12" fill="#fff" stroke="#111" strokeWidth="3" />
      <circle cx="121" cy="94" r="5.5" fill="#111" /><circle cx="123" cy="91.5" r="1.7" fill="#fff" />
      <circle cx="60" cy="116" r="5" fill="#ff6a3d" opacity=".55" /><circle cx="138" cy="116" r="5" fill="#ff6a3d" opacity=".55" />
      <path d="M84 118q14 13 28 0" fill="none" stroke="#111" strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
}

const Ico = ({ d }: { d: React.ReactNode }) => <span className="gb-ico"><svg viewBox="0 0 24 24">{d}</svg></span>;

const AdminGlance = () => {
  const settings = useAppSettings();
  const [g, setG] = useState<Glance | null>(null);
  const [stock, setStock] = useState<StockRow[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useLayoutEffect(() => {
    const html = document.documentElement, body = document.body;
    const style = document.createElement("style");
    style.textContent = ADMIN_THEME_CSS;
    document.head.appendChild(style);
    const prevTitle = document.title;
    document.title = "Ooble Widget";
    // Sa propre fiche d'application (aussi posée par index.html au chargement direct) : le Dock ouvre ce tableau.
    const mf = document.querySelector('link[rel="manifest"]'), appTitle = document.querySelector('meta[name="apple-mobile-web-app-title"]');
    const prevMf = mf?.getAttribute("href") ?? "/manifest.json", prevAppTitle = appTitle?.getAttribute("content") ?? "Ooble";
    mf?.setAttribute("href", "/manifest-coup-d-oeil.json");
    appTitle?.setAttribute("content", "Ooble Widget");
    // Ooble Widget est toujours en mode sombre, quel que soit le thème de l'appareil ou du back-office.
    const hadDark = html.classList.contains("dark");
    const sync = () => {
      if (!html.classList.contains("dark")) { html.classList.add("dark"); html.classList.remove("light"); }
      html.style.backgroundColor = ADMIN_BG.dark; body.style.backgroundColor = ADMIN_BG.dark; html.style.colorScheme = "dark";
    };
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(html, { attributes: true, attributeFilter: ["class"] });
    return () => { obs.disconnect(); document.head.removeChild(style); document.title = prevTitle; mf?.setAttribute("href", prevMf); appTitle?.setAttribute("content", prevAppTitle); html.style.backgroundColor = ""; body.style.backgroundColor = ""; html.style.colorScheme = ""; if (!hadDark) html.classList.remove("dark"); };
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
  const open = !!g?.platform?.trading;
  const time = g ? new Date(g.at).toLocaleTimeString("fr-CA", { hour: "2-digit", minute: "2-digit" }) : "";
  const date = new Date().toLocaleDateString("fr-CA", { weekday: "short", day: "numeric", month: "short" });
  const v = (n: number | undefined) => (g ? n ?? 0 : "–");
  const refillText = (r: StockRow) => `${NET_NAME[r.network] ?? r.network}${gasLow(r) ? " (gaz)" : ""}`;

  return (
    <div className="gb">
      <style>{CSS}</style>
      {err && <p className="gb-err">{err}</p>}
      <main className="gb-board">
        <section className="gb-t gb-hero">
          <div className="gb-row gb-sb" style={{ alignItems: "flex-start" }}>
            <div><h2>Ooble</h2><p className="gb-sub">Plateforme USDC · Canada</p></div>
            <span className={`gb-live${open ? "" : " off"}`}><i />{g ? (open ? "Ouverte" : "Fermée") : "…"}</span>
          </div>
          <div className="gb-art"><span className="gb-disc" /><Mascot /></div>
          <div className="gb-row gb-sb">
            <button type="button" className="gb-btn" onClick={() => void refresh()} disabled={busy} aria-label="Relire maintenant">
              <RefreshCw className="gb-spin" style={{ width: 13, height: 13, animation: busy ? "spin 1s linear infinite" : undefined }} />
              {time ? `Relevé à ${time}` : "Lecture…"}
            </button>
            <span className="gb-k">{date}</span>
          </div>
        </section>

        <section className="gb-t gb-todo">
          <div className="gb-row gb-sb"><h2>À traiter</h2><span className="gb-k">{g ? (todo ? `${todo} au total` : "Rien en attente") : ""}</span></div>
          <div className="gb-dots">
            {([["À régler", g?.to_settle, "queue"], ["Identités", g?.kyc, "kyc"], ["Messages", g?.support, "mailbox"], ["OTC", g?.otc, "otc"]] as const).map(([label, n, tab], i) => (
              <a key={tab + i} href={go(tab)} target="_blank" rel="noopener">
                <span className={`gb-c${n ? (i === 0 ? " on" : "") : " zero"}`}>{v(n)}</span>{label}
              </a>
            ))}
          </div>
        </section>

        <a className="gb-t gb-stock" href={go("treasury")} target="_blank" rel="noopener">
          <h2>Stock</h2>
          <div><span className="gb-huge gb-num">{stock ? nfCad.format(available) : "–"}</span><div className="gb-k" style={{ marginTop: 8 }}>{SYM[asset]} disponibles</div></div>
          {toRefill.length > 0
            ? <span className="gb-pill"><b>!</b>{toRefill.map(refillText).join(", ")} à recharger</span>
            : stock && <span className="gb-pill ok"><b>✓</b>Tous les réseaux sont prêts</span>}
        </a>

        <section className="gb-t gb-nets">
          <h2>Réseaux</h2>
          <div className="gb-list">
            {stock === null && <span className="gb-k">Lecture du stock…</span>}
            {stock !== null && rows.length === 0 && <span className="gb-k">Aucun relevé pour l'instant.</span>}
            {rows.map((r) => (
              <a key={r.network} className={`gb-net${gasLow(r) ? " low" : ""}`} href={go("treasury")} target="_blank" rel="noopener">
                {NET_LOGO[r.network] && <img src={`/coins/${NET_LOGO[r.network]}.svg`} alt="" />}
                <span className="n">{NET_NAME[r.network] ?? r.network}
                  <span>Gaz {r.gas == null ? "–" : r.gas.toLocaleString("fr-CA", { maximumFractionDigits: 4 })} {r.gasSymbol ?? ""}{gasLow(r) ? " · à recharger" : ""}</span>
                </span>
                <span className={`v gb-num${stockLow(r) ? " low" : ""}`}>{nfCad.format(r.available ?? 0)}</span>
              </a>
            ))}
          </div>
        </section>

        <a className="gb-t gb-day" href={go("orders")} target="_blank" rel="noopener">
          <div className="gb-row gb-sb"><h2>Aujourd'hui</h2><span className="gb-k">{g ? `${g.today.orders} commande${g.today.orders > 1 ? "s" : ""}` : ""}</span></div>
          <div><span className="gb-huge gb-num">{g ? money(g.today.buy_cad + g.today.sell_cad) : "–"}</span><div className="gb-k" style={{ marginTop: 8 }}>de volume</div></div>
          <div className="gb-split">
            <div className="gb-well"><span className="gb-k">Achats</span><div className="gb-big gb-num">{g ? money(g.today.buy_cad) : "–"}</div></div>
            <div className="gb-well"><span className="gb-k">Ventes</span><div className="gb-big gb-num">{g ? money(g.today.sell_cad) : "–"}</div></div>
          </div>
          {g && g.today.completed > 0 && <span className="gb-pill ok"><b>✓</b>{g.today.completed} terminée{g.today.completed > 1 ? "s" : ""}</span>}
        </a>

        <section className="gb-t gb-sum">
          <h2>Résumé</h2>
          <div className="gb-item"><Ico d={<path d="M13 2 3 14h8l-1 8 10-12h-8z" />} />
            <div><div className="gb-k">Envoi automatique</div><div className="v">{g ? (g.auto_payout ? `Actif sur ${rows.length} réseau${rows.length > 1 ? "x" : ""}` : "Désactivé") : "–"}</div></div></div>
          <div className="gb-item"><Ico d={<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>} />
            <div><div className="gb-k">Dernière commande</div><div className="v">{g?.last_order ? `${g.last_order.side === "sell" ? "Vente" : "Achat"} ${money(Number(g.last_order.cad))} · ${ago(g.last_order.at)}` : g ? "Aucune pour l'instant" : "–"}</div></div></div>
          <div className="gb-item"><Ico d={<><path d="M4 6h16v12H4z" /><path d="m4 7 8 6 8-6" /></>} />
            <div><div className="gb-k">Dernier message</div><div className="v">{g?.last_message ? `${g.last_message.name ?? "Un client"} · ${ago(g.last_message.at)}` : g ? "Aucun pour l'instant" : "–"}</div></div></div>
        </section>

        <a className="gb-t gb-refill" href={go("treasury")} target="_blank" rel="noopener">
          <h2>Recharger</h2>
          <p>{toRefill.length
            ? <>{toRefill.map(refillText).join(", ")} à recharger. <span>Ouvrir la Trésorerie</span></>
            : <>Rien à recharger pour l'instant. <span>Ouvrir la Trésorerie</span></>}</p>
        </a>

        <a className="gb-t gb-plat" href={go("platform")} target="_blank" rel="noopener">
          <h2>Plateforme</h2>
          <div>
            {([["Achats et ventes", g?.platform?.trading, "Ouverts", "Fermés"], ["Vérification d'identité", g?.platform?.verification, "Ouverte", "Fermée"], ["Desk OTC", g?.platform?.otc, "Ouvert", "Fermé"]] as const).map(([label, on, yes, no]) => (
              <div key={label} className="gb-state">{label}<span className={`gb-st${on ? " on" : ""}`}><i />{g ? (on ? yes : no) : "–"}</span></div>
            ))}
          </div>
        </a>
      </main>
    </div>
  );
};

export default AdminGlance;
