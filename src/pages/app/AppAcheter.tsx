import { useEffect, useState } from "react";
import { useAppSettings } from "@/lib/settings";
import { Link } from "react-router-dom";
import { ArrowRight, Repeat } from "lucide-react";
import AppShell from "@/components/app/AppShell";
import { VerifyFirst } from "@/components/app/VerifyFirst";
import RecipientBook from "@/components/app/RecipientBook";
import { Action, Actions, AmountField, AssetPick, ClosedPage, Countdown, Facts, NetworkPick, NumberedCopy, StepHeader } from "@/components/app/Flat";
import { ASSET_BY_ID, openAssets, type AssetId } from "@/lib/assets";
import { NETWORKS, openNetworks, type NetId } from "@/components/app/networks";
import { useUsdtRate } from "@/hooks/useUsdtRate";
import { PromoField, useBonus } from "@/components/app/Promo";
import { withBonus } from "@/lib/growth";
import { createOrder, getAllowance, orderRef, peekAllowance, type TradeAllowance } from "@/lib/orders";
import { amountText, parseAmount, toCad, toUsdt, type Unit } from "@/lib/tradeAmounts";
import { sendEmail, notifyStaffOfNewOrder } from "@/lib/email";
import { useAuth } from "@/lib/auth";
import { useNoMinOrder, useTestAccount } from "@/lib/profile";
import { getLang, useT } from "@/lib/i18n";
import { STAFF_TEST_MIN_CAD } from "@/lib/config";
import { useOtcVisible } from "@/lib/otc";

type Step = "amount" | "network" | "address" | "recap" | "done";
const nfCad = new Intl.NumberFormat("fr-CA", { maximumFractionDigits: 2, minimumFractionDigits: 2 });
const nfUsdt = new Intl.NumberFormat("fr-CA", { maximumFractionDigits: 2 });
const nfRate = new Intl.NumberFormat("fr-CA", { maximumFractionDigits: 4, minimumFractionDigits: 4 });
const short = (a: string) => (a.length > 16 ? `${a.slice(0, 8)}…${a.slice(-6)}` : a);

/* Commandes fermées aux clients : la page d'attente. Composant à part, pour que les rôles de
   l'équipe, chargés après le premier affichage, ne changent jamais le nombre de hooks du formulaire. */
const AppAcheter = () => {
  const { user, isStaff, rolesLoading } = useAuth();
  const { tradingEnabled } = useAppSettings();
  const t = useT();
  // Compte de test (activé par un admin) : ouvert même quand les commandes sont fermées.
  const test = useTestAccount(user?.id);
  if (!tradingEnabled && !isStaff && !test) {
    if (rolesLoading || test === null) return null;
    return <ClosedPage title={t("buy.title")} message={t("buy.comingSoonMsg")} />;
  }
  return <VerifyFirst title={t("buy.title")}><AppAcheterForm /></VerifyFirst>;
};

const AppAcheterForm = () => {
  const settings = useAppSettings();
  const { tradeMinCad, tradeDailyMaxCad, networks, interacEmail, buyExpiryMinutes } = settings;
  // Cryptomonnaie de l'achat : la seule ouverte, ou au choix du client (USDC d'abord).
  const assets = openAssets(settings);
  const [assetChoice, setAsset] = useState<AssetId | null>(null);
  const asset: AssetId = assetChoice && assets.some((a) => a.id === assetChoice) ? assetChoice : assets[0].id;
  const coin = ASSET_BY_ID[asset].symbol;
  const rate = useUsdtRate({ asset });
  const { user, isStaff } = useAuth();
  const t = useT();
  const otc = useOtcVisible();


  const [step, setStep] = useState<Step>("amount");
  const [unit, setUnit] = useState<Unit>("CAD");
  const [amount, setAmount] = useState("");
  const [net, setNet] = useState<NetId | null>(null);
  const [address, setAddress] = useState("");
  const [savedRef, setSavedRef] = useState("");
  // Heure limite de paiement : sans virement reçu d'ici là, l'achat est annulé automatiquement.
  const [payBy, setPayBy] = useState<Date | null>(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  // Limites : 100 $ minimum, 9 999 $ au total sur 24 heures (même règle
  // en base). Même taux quel que soit le montant.
  const [allowance, setAllowance] = useState<TradeAllowance | null>(() => peekAllowance(user?.id, "buy") ?? null);
  useEffect(() => { getAllowance("buy").then(setAllowance); }, []);
  // Compte de test : de 2 $ à 200 $ par jour (même règle en base).
  const test = !!useTestAccount(user?.id);
  const maxCad = Math.floor(Math.min(test ? 200 : tradeDailyMaxCad, allowance?.remaining ?? tradeDailyMaxCad));
  // L'équipe peut faire de petits achats de test (dès 2 $).
  const noMin = useNoMinOrder(user?.id);
  const minCad = isStaff || test || noMin ? STAFF_TEST_MIN_CAD : tradeMinCad;
  const blocked = allowance !== null && maxCad < minCad;

  // Avantage (parrainage ou code promo) : le taux affiché en tient compte ; la base l'applique.
  const bonusState = useBonus("buy");
  const baseRate = rate.buy;
  const buyRate = withBonus(baseRate, "buy", bonusState.bonus.bps);
  const value = parseAmount(amount);
  const cad = toCad(value, unit, buyRate);
  const usdt = toUsdt(value, unit, buyRate);
  const belowMin = value > 0 && cad < minCad;
  const network = NETWORKS.find((n) => n.id === net) ?? null;

  const maxText = (u: Unit) => amountText(maxCad, u, buyRate, "max");
  const minText = (u: Unit) => amountText(minCad, u, buyRate, "min");

  // Au-delà du maximum permis, la saisie est ramenée au maximum.
  const onAmount = (raw: string) => {
    const clean = raw.replace(/[^\d.,]/g, "");
    if (toCad(parseAmount(clean), unit, buyRate) > maxCad) setAmount(maxText(unit));
    else setAmount(clean);
  };

  const setPreset = (kind: "min" | "max") => setAmount(kind === "min" ? minText(unit) : maxText(unit));

  const nextAtText = allowance?.nextAt
    ? allowance.nextAt.toLocaleString("fr-CA", {
        hour: "2-digit", minute: "2-digit",
        ...(allowance.nextAt.toDateString() !== new Date().toDateString() ? { day: "numeric", month: "long" } : {}),
      })
    : "";

  const submit = async () => {
    if (saving) return;
    setSaving(true);
    setErr(null);
    const res = await createOrder({
      side: "buy",
      cad,
      usdt,
      rate: baseRate,
      network: net ?? undefined,
      address,
      promoCode: bonusState.codeForOrder,
      asset,
    });
    setSaving(false);
    if ("error" in res) {
      setErr(res.error);
      return;
    }
    const ref = orderRef(res.id);
    setSavedRef(ref);
    setPayBy(new Date(Date.now() + buyExpiryMinutes * 60_000));
    setStep("done");

    if (user?.email) {
      void sendEmail({
        to: user.email,
        template: "order-buy",
        vars: {
          ref,
          cadAmount: nfCad.format(cad),
          usdtAmount: nfUsdt.format(usdt),
          asset: coin,
          network: network ? `${network.name} · ${network.tag}` : "N/D",
          receptionAddress: address,
          orderUrl: `${window.location.origin}/app`,
        },
      });
    }
    // Prévient le staff (best-effort, silencieux si la config manque).
    void notifyStaffOfNewOrder({
      ref,
      side: "buy",
      cadAmount: nfCad.format(cad),
      usdtAmount: nfUsdt.format(usdt),
      asset: coin,
      network: network ? `${network.name} · ${network.tag}` : "N/D",
      address,
      clientEmail: user?.email ?? "",
      clientName: user?.name ?? "",
      adminUrl: `${window.location.origin}/admin`,
    });
  };

  const next = (go: () => void, disabled: boolean) => (
    <Actions><Action disabled={disabled} onClick={go}>{t("buy.continue")}</Action></Actions>
  );

  if (step === "amount") {
    return (
      <AppShell center lead={<StepHeader title={t("buy.amountQ")} step={1} total={5} />}>
        <AssetPick list={assets} value={asset} label={getLang() === "en" ? "Cryptocurrency" : "Cryptomonnaie"}
          onPick={(a) => { if (a !== asset) { setAsset(a); setNet(null); setAddress(""); } }} />
        <AmountField label={t("buy.amount")} units={["CAD", "USDT"] as Unit[]} unit={unit} coin={coin} onUnit={(u) => { setUnit(u); setAmount(""); }}
          value={amount} onChange={onAmount} disabled={blocked} onMin={() => setPreset("min")} onMax={() => setPreset("max")}
          result={unit === "CAD"
            ? { label: t("buy.youReceive"), value: `${nfUsdt.format(usdt)} ${coin}`, coin, rate: `1 ${coin} = ${nfRate.format(buyRate)} $` }
            : { label: t("buy.youPay"), value: `${nfCad.format(cad)} $`, rate: `1 ${coin} = ${nfRate.format(buyRate)} $` }}>
          {blocked ? (
            <p className="ac-note">{t("buy.limitReached").replace("{time}", nextAtText)}</p>
          ) : belowMin ? (
            <p className="ac-note">{t("buy.minHint")}</p>
          ) : null}
          {otc && (blocked || (value > 0 && cad >= maxCad)) && (
            <Link to="/app/otc" className="ac-link mt-3">{t("trade.otcHint")} <ArrowRight className="h-3.5 w-3.5" /></Link>
          )}
        </AmountField>

        <div className="mt-4">
          <PromoField state={bonusState} />
        </div>

        {/* Achat automatique : un simple lien, là où l'on achète. */}
        <Link to="/app/achat-auto" className="ac-link mt-4">
          <Repeat className="h-3.5 w-3.5" />{getLang() === "en" ? "Buy this every week or month, automatically" : "Acheter chaque semaine ou chaque mois, automatiquement"}
        </Link>

        {next(() => setStep("network"), value <= 0 || belowMin || blocked)}
      </AppShell>
    );
  }

  if (step === "network") {
    return (
      <AppShell center lead={<StepHeader title={t("buy.dest")} sub={t("buy.destSub")} onBack={() => setStep("amount")} step={2} total={5} />}>
        <NetworkPick list={openNetworks(networks, "buy", asset)} value={net} onPick={(id) => { if (id !== net) setAddress(""); setNet(id); }} />
        {next(() => setStep("address"), !net)}
      </AppShell>
    );
  }

  if (step === "address") {
    return (
      <AppShell center lead={<StepHeader title={t("buy.recvAddr")} sub={`${t("buy.yourAddr")} ${network?.tag}`} onBack={() => setStep("network")} step={3} total={5} />}>
        <div className="flex items-center gap-2.5">
          <img src={`/coins/${network?.id}.svg`} alt="" className="h-6 w-6 rounded-full" draggable={false} />
          <span className="ac-k">{network?.name}</span>
          <span className="ml-auto text-[12px] text-muted-foreground">{network?.tag}</span>
        </div>
        <input
          type="text"
          spellCheck={false}
          autoCapitalize="none"
          aria-label={`${t("buy.yourAddr")} ${network?.tag}`}
          placeholder={`${t("buy.yourAddr")} ${network?.tag}`}
          value={address}
          onChange={(e) => setAddress(e.target.value.trim())}
          className="ac-in mono mt-2"
        />

        <RecipientBook kind="wallet" network={net} value={address} onPick={setAddress} />

        {next(() => setStep("recap"), address.length < 12)}
      </AppShell>
    );
  }

  if (step === "recap") {
    return (
      <AppShell center lead={<StepHeader title={t("buy.recap")} sub={t("buy.recapSub")} onBack={() => setStep("address")} step={4} total={5} />}>
        <Facts rows={[
          { label: t("buy.youPay"), value: `${nfCad.format(cad)} CAD` },
          { label: t("buy.youReceive"), value: `${nfUsdt.format(usdt)} ${coin}`, usdt: true, coin },
          { label: t("buy.rate"), value: `1 ${coin} = ${nfCad.format(buyRate)} CAD` },
          { label: t("buy.network"), value: `${network?.name} · ${network?.tag}` },
          { label: t("buy.address"), value: short(address), mono: true },
        ]} />

        {err && <p className="ac-note">{err}</p>}

        <Actions><Action disabled={saving} onClick={submit}>{t("buy.validate")}</Action></Actions>
      </AppShell>
    );
  }

  // Payer : ce qu'on reçoit, puis les trois choses à copier dans le virement, numérotées, avec le temps qu'il reste.
  return (
    <AppShell lead={<StepHeader title={t("buy.payInterac")} sub={t("buy.created")} step={5} total={5} />}>
      <div className="flex items-center justify-between gap-3">
        <p className="ac-k">{t("buy.sendEtransfer")}</p>
        {payBy && <Countdown until={payBy} />}
      </div>
      <div className="mt-3">
        <NumberedCopy n={1} label={t("buy.recipient")} value={interacEmail} mono />
        <NumberedCopy n={2} label={t("buy.exactAmount")} value={`${nfCad.format(cad)} $`} />
        <NumberedCopy n={3} label={t("buy.reference")} value={savedRef} mono mark />
      </div>
      {payBy && (
        <p className="ac-note">
          {t("buy.payBy").replace("{time}", payBy.toLocaleTimeString(getLang() === "en" ? "en-CA" : "fr-CA", { hour: "2-digit", minute: "2-digit" }))}
        </p>
      )}
      <p className="ac-help">
        {t("buy.autoNote")}{" "}
        <Link to="/faq/payer-par-interac#regles-interac" className="font-medium text-foreground underline underline-offset-2">{t("buy.rulesLink")}</Link>
      </p>

      <div className="mt-6">
        <Facts rows={[
          { label: t("buy.youReceive"), value: `${nfUsdt.format(usdt)} ${coin}`, usdt: true, coin },
          { label: t("buy.network"), value: `${network?.name} · ${network?.tag}` },
          { label: t("buy.address"), value: short(address), mono: true },
        ]} />
      </div>

      <Actions>
        <Action to="/app">{t("buy.done")}</Action>
        <Action quiet onClick={() => { setStep("amount"); setAmount(""); setNet(null); setAddress(""); setSavedRef(""); setErr(null); }}>{t("buy.newOrder")}</Action>
      </Actions>
    </AppShell>
  );
};

export default AppAcheter;
