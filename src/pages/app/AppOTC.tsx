import { useMemo, useState } from "react";
import { useAppSettings } from "@/lib/settings";
import { Paperclip } from "lucide-react";
import { useNavigate } from "react-router-dom";
import AppShell from "@/components/app/AppShell";
import { VerifyFirst } from "@/components/app/VerifyFirst";
import RecipientBook from "@/components/app/RecipientBook";
import { NET_DB, NETWORKS, openNetworks, type NetId } from "@/components/app/networks";
import { Action, Actions, AmountField, ClosedPage, Facts, NetworkPick, StepHeader } from "@/components/app/Flat";
import { useUsdtRate } from "@/hooks/useUsdtRate";
import { useAuth } from "@/lib/auth";
import { T, useLang, useT } from "@/lib/i18n";
import { parseAmount, type Unit } from "@/lib/tradeAmounts";
import { t as tr, type TKey } from "@/lib/translations";
import { fileToBase64, otcCall } from "@/lib/otcDesk";

/* Desk OTC : achat ou vente de 10 000 $ et plus.
   Même parcours qu'Acheter / Vendre : montant → réseau → origine des fonds → récapitulatif.
   Achat : une vraie demande suivie (fonction otc-desk) ; payée par virement bancaire, au taux du
   moment où le virement est reçu (marge OTC des Réglages). Le suivi est sur /app/otc/:id.
   Vente : une demande suivie aussi ; le client donne l'adresse d'envoi et son compte bancaire (preuve jointe),
   Ooble le paie par virement au taux du moment où ses USDC arrivent (marge de vente OTC).
   Réservé à l'équipe Ooble tant que le bureau OTC n'est pas ouvert dans Réglages. */

type Side = "buy" | "sell";
type Step = "amount" | "network" | "bank" | "funds" | "recap";

/** En dessous, l'application suffit (limite de 9 999 $ sur 24 heures). */
const OTC_MIN_CAD = 10_000;

const USAGE_KEYS: TKey[] = ["otcApp.usage1", "otcApp.usage2", "otcApp.usage3", "otcApp.usage4", "otcApp.usage5"];
const SOURCE_KEYS: TKey[] = ["otcApp.source1", "otcApp.source2", "otcApp.source3", "otcApp.source4", "otcApp.source5"];

const nfCad = new Intl.NumberFormat("fr-CA", { maximumFractionDigits: 2, minimumFractionDigits: 2 });
const nfUsdt = new Intl.NumberFormat("fr-CA", { maximumFractionDigits: 2 });
const short = (a: string) => (a.length > 16 ? `${a.slice(0, 8)}…${a.slice(-6)}` : a);

/** Choix en mots soulignés (usage, provenance des fonds). */
const Pills = ({ options, value, onChange }: { options: TKey[]; value: TKey | null; onChange: (k: TKey) => void }) => {
  const t = useT();
  return (
    <div className="ac-opts flex-wrap" style={{ gap: "6px 20px" }}>
      {options.map((k) => (
        <button key={k} type="button" onClick={() => onChange(k)} aria-pressed={value === k} style={{ fontSize: 15 }}>{t(k)}</button>
      ))}
    </div>
  );
};

/** Accès : équipe Ooble seulement tant que le desk n'est pas ouvert. */
const AppOTC = () => {
  const { isStaff, rolesLoading } = useAuth();
  const { otcEnabled } = useAppSettings();
  const t = useT();
  const [lang] = useLang();
  if (otcEnabled || isStaff) return <VerifyFirst title={t("otcApp.title")}><OtcFlow /></VerifyFirst>;
  if (rolesLoading) return <AppShell center>{null}</AppShell>;
  return <ClosedPage title={t("otcApp.title")} message={lang === "en" ? "The OTC desk will be available soon." : "Le desk OTC sera bientôt disponible."} />;
};

function OtcFlow() {
  const t = useT();
  const navigate = useNavigate();
  // Ouvert depuis Mon compte, Acheter ou Vendre : on revient d'où l'on vient (sinon, à l'accueil).
  const goBack = () => (window.history.length > 1 ? navigate(-1) : navigate("/app"));
  const { networks, otcMarginPct, otcSellMarginPct } = useAppSettings();
  const [lang] = useLang();
  const en = lang === "en";
  const { user } = useAuth();
  const rate = useUsdtRate({ asset: "usdc" });

  const [step, setStep] = useState<Step>("amount");
  const [side, setSide] = useState<Side>("buy");
  const [amount, setAmount] = useState("");
  const [net, setNet] = useState<NetId | null>(null);
  const [address, setAddress] = useState("");
  const [holder, setHolder] = useState(user?.name ?? "");
  const [inst, setInst] = useState("");
  const [transit, setTransit] = useState("");
  const [account, setAccount] = useState("");
  const [proof, setProof] = useState<File | null>(null);
  const [usage, setUsage] = useState<TKey | null>(null);
  const [source, setSource] = useState<TKey | null>(null);
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const value = parseAmount(amount);
  // Achat : montant en dollars. Vente : montant en USDC, estimé en dollars au cours du marché moins la marge de vente OTC.
  const sellRate = rate.base * (1 - otcSellMarginPct / 100);
  const cad = side === "buy" ? value : value * sellRate;
  const usdc = side === "sell" ? value : 0;
  const belowMin = value > 0 && cad < OTC_MIN_CAD;
  const network = NETWORKS.find((n) => n.id === net) ?? null;
  const sideLabel = side === "buy" ? t("otcApp.buyOf") : t("otcApp.sellOf");
  const bankOk = holder.trim().length >= 3 && /^\d{3}$/.test(inst) && /^\d{5}$/.test(transit) && /^\d{5,12}$/.test(account) && !!proof && proof.size <= 4 * 1024 * 1024;

  const recap: { label: string; value: string; mono?: boolean; usdt?: boolean }[] = useMemo(
    () => side === "buy"
      ? [
        { label: t("otcApp.sideLabel"), value: sideLabel },
        { label: en ? "Amount" : "Montant", value: `${nfCad.format(cad)} CAD` },
        { label: en ? "Payment" : "Paiement", value: en ? "Bank transfer" : "Virement bancaire" },
        { label: t("buy.network"), value: network ? `${network.name} · ${network.tag}` : "N/D" },
        { label: t("buy.address"), value: short(address), mono: true },
        { label: t("otcApp.usage"), value: usage ? t(usage) : "N/D" },
        { label: t("otcApp.source"), value: source ? t(source) : "N/D" },
      ]
      : [
        { label: t("otcApp.sideLabel"), value: sideLabel },
        { label: en ? "You send" : "Vous envoyez", value: `${nfUsdt.format(usdc)} USDC` },
        { label: en ? "Estimate" : "Estimation", value: `≈ ${nfCad.format(cad)} CAD` },
        { label: t("buy.network"), value: network ? `${network.name} · ${network.tag}` : "N/D" },
        { label: en ? "Sent from" : "Envoyés depuis", value: short(address), mono: true },
        { label: en ? "Paid to" : "Payé au compte", value: `${holder.trim()} · ${inst}-${transit}-•••${account.slice(-4)}` },
        { label: t("otcApp.source"), value: source ? t(source) : "N/D" },
      ],
    [t, en, side, sideLabel, cad, usdc, network, address, holder, inst, transit, account, usage, source],
  );

  const submit = async () => {
    if (sending || !usage || !source || !net) return;
    setSending(true);
    setErr(null);
    try {
      const common = { network: NET_DB[net], address, usage: tr(usage, "fr"), source: tr(source, "fr"), note: note.trim() || null };
      const res = side === "buy"
        ? await otcCall<{ id: string; ref: string }>("submit", { ...common, cadAmount: cad })
        : await otcCall<{ id: string; ref: string }>("submit", {
          ...common, side: "sell", usdcAmount: usdc, holder: holder.trim(), institution: inst, transit, account,
          proof: { type: proof!.type || "application/pdf", data: await fileToBase64(proof!) },
        });
      navigate(`/app/otc/${res.id}`, { replace: true });
    } catch (e) {
      setErr((e as Error).message);
      setSending(false);
    }
  };

  const next = (go: () => void, disabled: boolean) => (
    <Actions><Action disabled={disabled} onClick={go}>{t("buy.continue")}</Action></Actions>
  );
  const digits = (v: string, n: number) => v.replace(/\D/g, "").slice(0, n);

  if (step === "amount") {
    return (
      <AppShell center>
        <StepHeader title={t("otcApp.title")} sub={en ? "From $10,000, by bank transfer" : "À partir de 10 000 $, par virement bancaire"} onBack={goBack} />

        <div className="ac-opts mb-8" role="group" aria-label={t("otcApp.sideLabel")} style={{ gap: 24 }}>
          {(["buy", "sell"] as Side[]).map((sd) => (
            <button key={sd} type="button" aria-pressed={side === sd} onClick={() => { if (sd !== side) { setSide(sd); setNet(null); setAddress(""); setAmount(""); } }} style={{ fontSize: 18, fontWeight: 600 }}>
              {sd === "buy" ? t("otcApp.buyLabel") : t("otcApp.sellLabel")}
            </button>
          ))}
        </div>

        <AmountField label={t("buy.amount")} units={(side === "buy" ? ["CAD"] : ["USDT"]) as Unit[]} unit={side === "buy" ? "CAD" : "USDT"} coin="USDC" onUnit={() => undefined}
          value={amount} onChange={(v) => setAmount(v.replace(/[^\d.,]/g, ""))}>
          {belowMin && (
            <p className="ac-note">
              <T en="Minimum $10,000. For less, use Buy or Sell.">Minimum 10 000 $. En dessous, utilisez Acheter ou Vendre.</T>
            </p>
          )}
        </AmountField>

        <div className="mt-6">
          {side === "buy" ? (
            <p className="ac-help">
              {en
                ? `Paid by bank transfer. The rate is the market rate at the moment your transfer reaches Ooble (1 to 3 business days), ${nfCad.format(otcMarginPct)} % margin included. We then send you the exact USDC amount.`
                : `Payé par virement bancaire. Le taux est celui du marché au moment où votre virement arrive chez Ooble (1 à 3 jours ouvrables), marge de ${nfCad.format(otcMarginPct)} % comprise. Nous vous envoyons alors le montant exact d'USDC.`}
            </p>
          ) : (
            <>
              {value > 0 && <Facts rows={[{ label: en ? "Estimate today" : "Estimation aujourd'hui", value: `≈ ${nfCad.format(cad)} CAD` }]} />}
              <p className="ac-help">
                {en
                  ? `Paid by bank transfer to an account in your name. The rate is the market rate when your USDC reaches Ooble, ${nfCad.format(otcSellMarginPct)} % margin included. We then send you the exact amount.`
                  : `Payé par virement bancaire à un compte à votre nom. Le taux est celui du marché quand vos USDC arrivent chez Ooble, marge de ${nfCad.format(otcSellMarginPct)} % comprise. Nous vous envoyons alors le montant exact.`}
              </p>
            </>
          )}
        </div>

        {next(() => setStep("network"), value <= 0 || belowMin)}
      </AppShell>
    );
  }

  if (step === "network") {
    const label = side === "buy" ? t("otcApp.usdtAddress") : (en ? "Address you'll send from" : "Adresse d'où vous enverrez les USDC");
    return (
      <AppShell center>
        <StepHeader
          title={t("buy.network")}
          sub={side === "buy"
            ? (en ? "Where to receive your USDC" : "Où recevoir vos USDC")
            : (en ? "The network and the address you'll send the USDC from" : "Le réseau et l'adresse d'où vous enverrez les USDC")}
          onBack={() => setStep("amount")}
        />
        <NetworkPick list={openNetworks(networks, undefined, "usdc")} value={net} onPick={(id) => { if (id !== net) setAddress(""); setNet(id); }} />

        {network && (
          <div className="mt-10">
            <div className="flex items-center gap-2.5">
              <img src={`/coins/${network.id}.svg`} alt="" className="h-6 w-6 rounded-full" draggable={false} />
              <span className="ac-k">{label}</span>
              <span className="ml-auto text-[12px] text-muted-foreground">{network.tag}</span>
            </div>
            <input
              type="text"
              spellCheck={false}
              autoCapitalize="none"
              aria-label={label}
              placeholder={`${t("buy.yourAddr")} ${network.tag}`}
              value={address}
              onChange={(e) => setAddress(e.target.value.trim())}
              className="ac-in mono mt-2"
            />
            <RecipientBook kind={side === "buy" ? "wallet" : "sender"} network={net} value={address} onPick={setAddress} />
            {side === "sell" && (
              <p className="ac-help">{en ? "Send only from this address: it's how we recognise your USDC." : "Envoyez seulement depuis cette adresse : c'est elle qui nous permet de reconnaître vos USDC."}</p>
            )}
          </div>
        )}

        {next(() => setStep(side === "sell" ? "bank" : "funds"), !net || address.length < 12)}
      </AppShell>
    );
  }

  if (step === "bank") {
    return (
      <AppShell center>
        <StepHeader
          title={en ? "Your bank account" : "Votre compte bancaire"}
          sub={en ? "Where we send the transfer. It must be in your name." : "Où nous envoyons le virement. Il doit être à votre nom."}
          onBack={() => setStep("network")}
        />
        <div className="grid gap-6">
          <label className="block">
            <span className="ac-k">{en ? "Account holder" : "Titulaire du compte"}</span>
            <input className="ac-in mt-1" value={holder} onChange={(e) => setHolder(e.target.value)} autoComplete="name" />
          </label>
          <div className="grid grid-cols-[1fr_1.4fr] gap-4">
            <label className="block">
              <span className="ac-k">Institution</span>
              <input className="ac-in mono mt-1" inputMode="numeric" placeholder="815" value={inst} onChange={(e) => setInst(digits(e.target.value, 3))} />
            </label>
            <label className="block">
              <span className="ac-k">Transit</span>
              <input className="ac-in mono mt-1" inputMode="numeric" placeholder="12345" value={transit} onChange={(e) => setTransit(digits(e.target.value, 5))} />
            </label>
          </div>
          <label className="block">
            <span className="ac-k">{en ? "Account number" : "Numéro de compte"}</span>
            <input className="ac-in mono mt-1" inputMode="numeric" value={account} onChange={(e) => setAccount(digits(e.target.value, 12))} />
          </label>
          <div>
            <span className="ac-k">{en ? "Proof of account" : "Preuve du compte"}</span>
            <p className="ac-help" style={{ marginTop: 4 }}>{en ? "A void cheque or a bank statement showing your name and these numbers (PDF or photo, 4 MB max)." : "Un spécimen de chèque ou un relevé bancaire où figurent votre nom et ces numéros (PDF ou photo, 4 Mo au plus)."}</p>
            <label className="ac-row mt-1" style={{ cursor: "pointer" }}>
              <Paperclip className="ac-ico" strokeWidth={1.8} />
              <span className="ac-txt">
                <span className="ac-n">{proof ? proof.name : (en ? "Choose a file" : "Choisir un fichier")}</span>
                {proof && <span className="ac-d">{(proof.size / 1024 / 1024).toLocaleString(en ? "en-CA" : "fr-CA", { maximumFractionDigits: 1 })} Mo</span>}
              </span>
              <input type="file" accept="application/pdf,image/jpeg,image/png,image/webp,image/heic" className="sr-only"
                onChange={(e) => setProof(e.target.files?.[0] ?? null)} />
            </label>
            {proof && proof.size > 4 * 1024 * 1024 && <p className="ac-note">{en ? "This file is larger than 4 MB." : "Ce fichier dépasse 4 Mo."}</p>}
          </div>
        </div>
        {next(() => setStep("funds"), !bankOk)}
      </AppShell>
    );
  }

  if (step === "funds") {
    return (
      <AppShell center>
        <StepHeader
          title={t("otcApp.source")}
          sub={en ? "Required by law for large amounts" : "Exigé par la loi pour les gros montants"}
          onBack={() => setStep(side === "sell" ? "bank" : "network")}
        />
        <div className="grid gap-9">
          <div>
            <p className="ac-k mb-3">{t("otcApp.usage")}</p>
            <Pills options={USAGE_KEYS} value={usage} onChange={setUsage} />
          </div>
          <div>
            <p className="ac-k mb-3">{t("otcApp.source")}</p>
            <Pills options={SOURCE_KEYS} value={source} onChange={setSource} />
          </div>
          <div>
            <p className="ac-k"><T en="Details (optional)">Précisions (facultatif)</T></p>
            <textarea
              rows={3}
              maxLength={1000}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              aria-label={en ? "Details" : "Précisions"}
              placeholder={en ? "Timing, recurring trades, questions for the desk…" : "Délai souhaité, opérations régulières, questions pour le desk…"}
              className="ac-in mt-1 resize-none leading-relaxed"
            />
          </div>
        </div>

        {next(() => setStep("recap"), !usage || !source)}
      </AppShell>
    );
  }

  return (
    <AppShell center>
      <StepHeader
        title={t("buy.recap")}
        sub={en ? "Check your request before sending it" : "Vérifiez votre demande avant de l'envoyer"}
        onBack={() => setStep("funds")}
      />
      <Facts rows={recap} />
      <p className="ac-help">
        {side === "buy"
          ? (en ? "Once the desk approves your request, you will get Ooble's banking details in the app and by email." : "Dès que le desk valide votre demande, vous recevez les coordonnées bancaires d'Ooble dans l'app et par courriel.")
          : (en ? "Once the desk approves your request, you will get Ooble's deposit address in the app and by email. Don't send anything before." : "Dès que le desk valide votre demande, vous recevez l'adresse de dépôt d'Ooble dans l'app et par courriel. N'envoyez rien avant.")}
      </p>

      {err && <p className="ac-note">{err}</p>}

      <Actions>
        <Action disabled={sending} onClick={submit}><T en="Send request">Envoyer la demande</T></Action>
      </Actions>
    </AppShell>
  );
}

export default AppOTC;
