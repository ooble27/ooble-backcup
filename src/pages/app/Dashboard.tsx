import { useEffect, useState } from "react";
import { useAppSettings } from "@/lib/settings";
import { Link, useNavigate } from "react-router-dom";
import { ArrowDown, ArrowRight, ArrowUp, Clock, ChevronRight, Gift } from "lucide-react";
import AppShell from "@/components/app/AppShell";
import { useUsdtRate } from "@/hooks/useUsdtRate";
import { listMyOrders, peekMyOrders, type OrderRow } from "@/lib/orders";
import { ActivityRow } from "@/components/app/ActivityList";
import { fetchMyOtc, OTC_NET_NAME, otcLabel, type OtcRequest } from "@/lib/otcDesk";
import { useLang } from "@/lib/i18n";
import { warmAutobuy } from "@/lib/autobuy";
import { bpsText, peekBonus, previewBonus, withBonus, type Bonus } from "@/lib/growth";
import { useAuth } from "@/lib/auth";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { getMyProfile, peekMyProfile, type MyProfile } from "@/lib/profile";
import { getMyKyc, peekMyKyc } from "@/lib/kyc";
import { businessBlocked } from "@/components/app/BusinessGate";
import InAppMessage from "@/components/app/InAppMessage";
import { openAssets, primaryAsset } from "@/lib/assets";
import { openNetworks } from "@/components/app/networks";
import NetworkGlyph from "@/components/app/NetworkGlyph";
import { PeekMascot } from "@/components/launch/PlayLogin";

/** Le taux d'achat (cours du marché + marge d'achat), à 4 décimales. */
const nfRate = new Intl.NumberFormat("fr-CA", { maximumFractionDigits: 4, minimumFractionDigits: 4 });

const RecentActivity = () => {
  const t = useT();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [orders, setOrders] = useState<OrderRow[] | null>(() => peekMyOrders(user?.id, 4));
  // Demandes OTC en cours : en tête, tant qu'elles ne sont pas livrées (une demande livrée devient une commande).
  const [otc, setOtc] = useState<OtcRequest[]>([]);
  const [lang] = useLang();
  const en = lang === "en";

  useEffect(() => {
    let active = true;
    listMyOrders(4).then((rows) => {
      if (active) setOrders(rows);
    });
    fetchMyOtc().then((rows) => { if (active) setOtc(rows.filter((r) => !["completed", "refused", "cancelled"].includes(r.status))); }).catch(() => undefined);
    return () => { active = false; };
  }, [user]);
  const cad = new Intl.NumberFormat("fr-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 });
  const empty = orders && orders.length === 0 && otc.length === 0;

  return (
    <section>
      <div className="flex items-baseline justify-between gap-4">
        <p className="ac-k">{t("dash.recent")}</p>
        {((orders && orders.length > 0) || otc.length > 0) && (
          <Link to="/app/activite" className="ac-link">{t("dash.viewAll")} <ChevronRight className="h-3.5 w-3.5" /></Link>
        )}
      </div>
      {otc.length > 0 && (
        <div className="ac-lines mt-2">
          {otc.slice(0, 2).map((r) => (
            <button key={r.id} type="button" onClick={() => navigate(`/app/otc/${r.id}`)} className="ac-kv w-full text-left">
              <span className="min-w-0">
                <span className="block text-[15px] text-foreground">{en ? "OTC" : "Desk OTC"} · {r.ref} · {OTC_NET_NAME[r.network]}</span>
                <span className="block text-[13px] text-muted-foreground">{otcLabel(r.status, en, r.side === "sell")}</span>
              </span>
              <span className="text-[15px] tabular-nums text-foreground">{r.side === "sell" && r.receivedCad == null ? "≈ " : ""}{cad.format(r.receivedCad ?? r.cadAmount)}</span>
            </button>
          ))}
        </div>
      )}
      {empty && (
        <div className="mt-4">
          <p className="text-[15px] font-medium text-foreground">{t("dash.noTx")}</p>
          <p className="mt-1 text-[13.5px] text-muted-foreground">{t("dash.noTxSub")}</p>
        </div>
      )}
      {orders && orders.length > 0 && (
        <div className="ac-lines mt-2">
          {/* Téléphone : la dernière opération ; tablette : trois ; ordinateur : quatre. « Voir tout » mène à l'Activité. */}
          {orders.map((o, i) => (
            <div key={o.id} className={i === 0 ? undefined : i < 3 ? "hidden md:block" : "hidden lg:block"}>
              <ActivityRow
                o={o}
                onClick={() => navigate(`/app/activite/${o.id}`, { state: { order: o } })}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

/** Acheter ou vendre : un bouton rond dans la carte noire (plein ou au trait) ; grisé quand les échanges sont fermés. */
const Trade = ({ to, icon: Icon, name, open, solid }: { to: string; icon: React.ElementType; name: string; open: boolean; solid?: boolean }) => (
  <Link
    to={to}
    className={cn("dash-btn", solid && "solid", !open && "pointer-events-none opacity-40")}
    aria-disabled={!open}
    tabIndex={open ? undefined : -1}
  >
    <Icon className="h-[19px] w-[19px]" strokeWidth={2.4} />{name}
  </Link>
);

const DASH_CSS = `
.dash-welcome { display: flex; align-items: center; gap: 10px; margin-top: 12px; padding: 4px 2px; font-size: 14px; color: var(--ink); text-decoration: none; }
.dash-welcome span { flex: 1; min-width: 0; }
.dash-welcome:focus-visible { outline: 2px solid var(--ink); outline-offset: 3px; border-radius: 6px; }
.dash-card { position: relative; margin-top: 64px; padding: 22px 18px 18px; border-radius: 30px; background: var(--ink); color: var(--paper); }
.dash-peek { position: absolute; right: 16px; top: -78px; width: 124px; height: 80px; }
.dash-peek .pl-mascot { margin: 0; width: 124px; height: 80px; }
.dash-peek .pl-mascot svg { width: 124px; height: 80px; }
.dash-k { margin: 0; font-size: 11.5px; font-weight: 500; letter-spacing: .14em; text-transform: uppercase; color: var(--soft); }
.dash-rate { margin-top: 8px; font-size: clamp(54px, 16vw, 72px); font-weight: 500; letter-spacing: -0.05em; line-height: 1; font-variant-numeric: tabular-nums; }
.dash-rate small { font-size: 20px; letter-spacing: 0; }
.dash-cap { margin: 8px 0 0; font-size: 14px; color: var(--soft); font-variant-numeric: tabular-nums; }
.dash-btns { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 20px; }
.dash-btn { display: flex; align-items: center; justify-content: center; gap: 8px; height: 54px; border-radius: 999px; border: 2.5px solid var(--paper); color: var(--paper); font-size: 16px; font-weight: 500; text-decoration: none; -webkit-tap-highlight-color: transparent; transition: transform .15s; }
.dash-btn.solid { background: var(--paper); color: var(--ink); }
.dash-btn:active { transform: scale(.97); }
@media (hover: hover) { .dash-btn:hover { transform: translateY(-1px); } }
.dash-btn:focus-visible { outline: 2.5px solid var(--paper); outline-offset: 3px; }
.dash-act { margin-top: 12px; padding: 14px 18px 8px; }
@media (min-width: 768px) {
  .dash-card { padding: 28px 26px 24px; border-radius: 34px; }
  .dash-rate { font-size: 96px; }
  .dash-btns { margin-top: 28px; }
  .dash-btn { height: 60px; font-size: 17px; }
  .dash-act, .dash-nets { padding: 18px 22px 12px; }
}
@media (min-width: 1024px) {
  .dash-grid { display: grid; grid-template-columns: minmax(0, 1.12fr) minmax(0, 1fr); gap: 0 40px; align-items: start; }
  .dash-rate { font-size: 104px; }
  .dash-side > .ap-card:first-child { margin-top: 64px; }
}
.dash-nets { margin-top: 12px; padding: 14px 16px 16px; }
.dash-nets-row { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; margin-top: 12px; }
.dash-net { display: flex; flex-direction: column; align-items: center; gap: 6px; font-size: 11.5px; font-weight: 500; color: var(--ink); text-align: center; }
`;

const Dashboard = () => {
  const t = useT();
  const [lang] = useLang();
  // Relu toutes les 5 secondes : le serveur le recalcule toutes les 10 secondes.
  const settings = useAppSettings();
  const { tradingEnabled, networks } = settings;
  // Taux de la cryptomonnaie principale (la seule ouverte, sinon l'USDC).
  const coin = primaryAsset(settings);
  const rate = useUsdtRate({ live: true, asset: coin.id });
  // Blockchains où la cryptomonnaie principale est ouverte.
  const nets = openNetworks(networks, undefined, openAssets(settings).length === 1 ? coin.id : undefined);

  const { user, isStaff } = useAuth();
  // Achat automatique lu en avance : sa page s'ouvre déjà remplie.
  useEffect(() => { warmAutobuy(user?.id); }, [user?.id]);
  const [profile, setProfile] = useState<MyProfile | null>(() => peekMyProfile(user?.id) ?? null);
  useEffect(() => { getMyProfile().then(setProfile); }, []);
  const kybPending = profile?.businessStatus === "pending";
  // Offre de bienvenue (frais réduits sur les premiers achats) : une ligne sous le taux, tant qu'il en reste.
  const isWelcome = (b: Bonus | undefined) => !!b && !!b.auto && b.bps > 0 && (b.usesLeft ?? 0) > 0;
  const [welcome, setWelcome] = useState<Bonus | null>(() => { const b = peekBonus("buy"); return isWelcome(b) ? b! : null; });
  useEffect(() => {
    if (!user || isStaff) return;
    let on = true;
    previewBonus("buy").then((b) => { if (on) setWelcome(isWelcome(b) ? b : null); }).catch(() => undefined);
    return () => { on = false; };
  }, [user, isStaff]);

  // Un client qui n'a pas encore vérifié son identité arrive directement sur la vérification
  // (une fois par visite : en revenant à l'accueil, il peut regarder l'app).
  const go = useNavigate();
  const verificationOpen = settings.verificationEnabled;
  useEffect(() => {
    if (isStaff || !user || !verificationOpen || !profile || profile.accountType === "business") return;
    const key = `ooble.kyc.sent:${user.id}`;
    try { if (sessionStorage.getItem(key)) return; } catch { /* stockage indisponible */ }
    const check = (status: string | undefined) => {
      if (status && status !== "not_started") return;
      try { sessionStorage.setItem(key, "1"); } catch { /* stockage indisponible */ }
      go("/app/verification");
    };
    const cached = peekMyKyc(user.id);
    if (cached !== undefined) return check(cached?.status);
    let on = true;
    getMyKyc().then((k) => { if (on) check(k?.status); }).catch(() => undefined);
    return () => { on = false; };
  }, [isStaff, user, verificationOpen, profile, go]);
  const firstName = user?.name?.trim().split(/\s+/)[0] ?? "";

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 5) return t("dash.gn");
    if (h < 12) return t("dash.gm");
    if (h < 18) return t("dash.ga");
    return t("dash.ge");
  })();

  return (
    <AppShell
      wide
      wider
      bare
      header={
        firstName ? (
          <div className="min-w-0">
            <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              {greeting}
            </p>
            <h1 className="mt-0.5 truncate font-display text-[26px] font-semibold leading-tight tracking-tight">
              {firstName}
            </h1>
          </div>
        ) : (
          <h1 className="font-display text-[22px] font-semibold leading-tight tracking-tight">
            {greeting}
          </h1>
        )
      }
    >
      <style>{DASH_CSS}</style>
      <InAppMessage />

      {!isStaff && businessBlocked(profile) && (
        <Link to="/app/entreprise" className="ac-todo" style={{ marginTop: 0, marginBottom: 24 }}>
          <span className="ac-todo-t flex items-center gap-2">{kybPending && <Clock className="h-4 w-4 text-muted-foreground" />}{kybPending ? t("kyb.stPending") : t("kyb.gateTitle")}</span>
          <span className="ac-todo-s">{kybPending ? t("kyb.gatePending") : t("kyb.gateSub")}</span>
          <span className="ac-todo-c">{kybPending ? t("kyb.gateView") : t("kyb.gateCta")} <ArrowRight className="h-4 w-4" strokeWidth={1.9} /></span>
        </Link>
      )}

      {/* Ordinateur : deux colonnes (le taux et les tuiles à gauche, les blockchains et l'activité à droite).
          Téléphone et tablette : les blocs se suivent, en pleine largeur. */}
      <div className="dash-grid">
        <div>
        {/* Variante C : le taux dans une grande carte noire, Acheter et Vendre dedans, la mascotte qui dépasse en haut */}
        <section className="dash-card" aria-label={t("dash.rate").replace("USDT", coin.symbol)}>
          <span className="dash-peek"><PeekMascot look={0} typing={false} hide={false} peek={false} /></span>
          <p className="dash-k">{coin.symbol} → CAD</p>
          {/* Offre de bienvenue en cours : le taux du client (celui de la page Acheter), le taux normal barré. */}
          <div className="dash-rate">{nfRate.format(welcome ? withBonus(rate.buy, "buy", welcome.bps) : rate.buy)}<small> $</small></div>
          <p className="dash-cap">
            {welcome && <><s>{nfRate.format(rate.buy)} $</s> · </>}
            {t("dash.sellRate").replace("{r}", nfRate.format(rate.sell))}
          </p>
          <div className="dash-btns">
            <Trade to="/app/acheter" icon={ArrowDown} name={t("dash.buy")} solid open={tradingEnabled || isStaff || !!profile?.testAccount} />
            <Trade to="/app/vendre" icon={ArrowUp} name={t("dash.sell")} open={tradingEnabled || isStaff || !!profile?.testAccount} />
          </div>
        </section>
        {!tradingEnabled && !isStaff && !profile?.testAccount && (
          <p className="mt-3 text-[13px] text-[var(--ink)]">{t("dash.tradingSuspended")}</p>
        )}
        {welcome && (tradingEnabled || !!profile?.testAccount) && (
          <Link to="/app/acheter" className="dash-welcome">
            <Gift className="h-4 w-4 shrink-0" strokeWidth={1.9} />
            <span>{(welcome.usesLeft === 1 ? t("promo.welcomeDashOne") : t("promo.welcomeDash"))
              .replace("{n}", String(welcome.usesLeft ?? 2)).replace("{fee}", bpsText(Math.round((welcome.feePct ?? 0) * 100), lang))}</span>
            <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.9} />
          </Link>
        )}
        </div>

        <div className="dash-side">
        {/* Les blockchains ouvertes (Réglages › Réseaux), avec leurs vrais logos */}
        {nets.length > 0 && (
          <div className="ap-card dash-nets">
            <p className="ac-k">{nets.length === 1 ? t("dash.networksOne") : t("dash.networks").replace("{n}", String(nets.length))}</p>
            <div className="dash-nets-row" style={{ gridTemplateColumns: `repeat(${Math.min(4, nets.length)}, minmax(0, 1fr))` }}>
              {nets.map((n) => (
                <span key={n.id} className="dash-net"><NetworkGlyph id={n.id} size={50} />{n.name}</span>
              ))}
            </div>
          </div>
        )}

        {/* La dernière opération, dans une carte blanche */}
        <div className="ap-card dash-act">
          <RecentActivity />
        </div>
        </div>
      </div>
    </AppShell>
  );
};

export default Dashboard;
