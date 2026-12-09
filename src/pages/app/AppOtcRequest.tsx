import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Check, ChevronRight, Download, Landmark } from "lucide-react";
import InfoSheet from "@/components/app/InfoSheet";
import AppShell from "@/components/app/AppShell";
import CopyRow from "@/components/app/CopyRow";
import { Action, Actions, Facts, StepHeader } from "@/components/app/Flat";
import { useLang } from "@/lib/i18n";
import { downloadBankPdf, fetchBank, fetchOtc, otcCall, OTC_EXPLORER, OTC_NET_NAME, type BankDetails, type CompanyIds, type OtcRequest } from "@/lib/otcDesk";

/**
 * Suivi d'une demande OTC (achat payé par virement bancaire) :
 * en attente de validation → coordonnées bancaires à utiliser → virement reçu (taux et montant d'USDC)
 * → USDC envoyés. Rafraîchi toutes les 20 secondes tant que la demande est en cours.
 */

const nfCad = new Intl.NumberFormat("fr-CA", { style: "currency", currency: "CAD" });
const nfUsdc = new Intl.NumberFormat("fr-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const short = (a: string) => (a.length > 18 ? `${a.slice(0, 8)}…${a.slice(-6)}` : a);

const AppOtcRequest = () => {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const [lang] = useLang();
  const en = lang === "en";
  const [r, setR] = useState<OtcRequest | null | undefined>(undefined);
  const [bank, setBank] = useState<{ bank: BankDetails; company: CompanyIds | null } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [sheet, setSheet] = useState(false);
  const [copied, setCopied] = useState(false);
  const dt = (s: string) => new Intl.DateTimeFormat(en ? "en-CA" : "fr-CA", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(s));

  const load = useCallback(async () => {
    try { setR(await fetchOtc(id)); } catch (e) { setErr((e as Error).message); setR(null); }
  }, [id]);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (!r || ["completed", "refused", "cancelled"].includes(r.status)) return;
    const t = setInterval(() => void load(), 20_000);
    return () => clearInterval(t);
  }, [r, load]);
  const needsBank = !!r && r.side === "buy" && ["approved", "client_paid"].includes(r.status);
  useEffect(() => {
    if (!needsBank || bank) return;
    fetchBank(id).then(setBank).catch((e: Error) => setErr(e.message));
  }, [needsBank, bank, id]);

  const act = async (action: string, extra: Record<string, unknown> = {}) => {
    if (busy) return;
    setBusy(true); setErr(null);
    try { await otcCall(action, { id, ...extra }); await load(); } catch (e) { setErr((e as Error).message); }
    setBusy(false);
  };
  const pdf = async () => {
    if (!bank || !r) return;
    setBusy(true);
    try { await downloadBankPdf(r.ref, bank.bank, bank.company); } catch { setErr(en ? "The document could not be created. Try again." : "Le document n'a pas pu être créé. Réessayez."); }
    setBusy(false);
  };

  const copyAll = async () => {
    if (!bank || !r) return;
    const b = bank.bank;
    const text = en
      ? `Beneficiary: ${bank.company?.legal_name || b.beneficiary}\nInstitution: ${b.institution}\nTransit: ${b.transit}\nAccount: ${b.account}\nReference: ${r.ref}`
      : `Bénéficiaire : ${bank.company?.legal_name || b.beneficiary}\nInstitution : ${b.institution}\nTransit : ${b.transit}\nCompte : ${b.account}\nRéférence : ${r.ref}`;
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { /* presse-papiers indisponible */ }
  };

  if (r === undefined) return <AppShell center>{null}</AppShell>;
  if (!r) {
    return (
      <AppShell center>
        <StepHeader title={en ? "OTC desk" : "Desk OTC"} sub={en ? "Request not found" : "Demande introuvable"} onBack={() => navigate("/app/activite")} />
        <Actions><Action to="/app/activite">{en ? "My activity" : "Mon activité"}</Action></Actions>
      </AppShell>
    );
  }

  if (r.side === "sell") return <SellView r={r} en={en} dt={dt} busy={busy} err={err} act={act} onBack={() => navigate("/app/activite")} />;

  const steps: { label: string; at: string | null; done: boolean }[] = [
    { label: en ? "Request received" : "Demande reçue", at: r.createdAt, done: true },
    { label: en ? "Request approved" : "Demande validée", at: r.approvedAt, done: !!r.approvedAt },
    { label: en ? "Transfer received" : "Virement reçu", at: r.receivedAt, done: !!r.receivedAt },
    { label: en ? "USDC sent" : "USDC envoyés", at: r.completedAt, done: r.status === "completed" },
  ];
  const sub: Record<OtcRequest["status"], string> = {
    submitted: en ? "Waiting for the desk to approve" : "En attente de validation par le desk",
    approved: en ? "Send your bank transfer" : "Faites votre virement bancaire",
    client_paid: en ? "Transfer announced, waiting for it to arrive" : "Virement annoncé, en attente de réception",
    received: en ? "Transfer received, USDC on the way" : "Virement reçu, envoi des USDC en cours",
    sending: en ? "Transfer received, USDC on the way" : "Virement reçu, envoi des USDC en cours",
    completed: en ? "USDC sent" : "USDC envoyés",
    refused: en ? "Request not accepted" : "Demande non retenue",
    cancelled: en ? "Request cancelled" : "Demande annulée",
  };

  return (
    <AppShell center>
      <StepHeader title={en ? "OTC desk" : "Desk OTC"} sub={`${r.ref} · ${sub[r.status]}`} onBack={() => navigate("/app/activite")} />

      {/* Étapes */}
      {!["refused", "cancelled"].includes(r.status) && (
        <ol className="mb-8 grid gap-2.5" aria-label={en ? "Steps" : "Étapes"}>
          {steps.map((s) => (
            <li key={s.label} className="flex items-center gap-3 text-[14px]">
              <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${s.done ? "bg-foreground text-background" : "border border-border"}`}>
                {s.done && <Check className="h-3 w-3" strokeWidth={3} />}
              </span>
              <span className={s.done ? "text-foreground" : "text-muted-foreground"}>{s.label}</span>
              {s.done && s.at && <span className="ml-auto text-[12.5px] tabular-nums text-muted-foreground">{dt(s.at)}</span>}
            </li>
          ))}
        </ol>
      )}

      {r.status === "submitted" && (
        <>
          <Facts rows={[
            { label: en ? "Amount" : "Montant", value: nfCad.format(r.cadAmount) },
            { label: en ? "Network" : "Réseau", value: OTC_NET_NAME[r.network] },
            { label: en ? "Receiving address" : "Adresse de réception", value: short(r.walletAddress), mono: true },
            { label: en ? "Payment" : "Paiement", value: en ? "Bank transfer" : "Virement bancaire" },
          ]} />
          <p className="ac-help">{en
            ? "The desk checks your request and your identity. You will then receive Ooble's banking details here and by email."
            : "Le desk vérifie votre demande et votre identité. Vous recevrez ensuite les coordonnées bancaires d'Ooble ici et par courriel."}</p>
          {err && <p className="ac-note">{err}</p>}
          <Actions><Action quiet disabled={busy} onClick={() => act("cancel")}>{en ? "Cancel the request" : "Annuler la demande"}</Action></Actions>
        </>
      )}

      {needsBank && (
        <>
          <p className="ac-help" style={{ marginTop: 0 }}>{en
            ? "From an account in your name, send a bank transfer to Ooble's account with your reference. The rate is the market rate when your transfer arrives (1 to 3 business days)."
            : "Depuis un compte à votre nom, faites un virement bancaire vers le compte d'Ooble avec votre référence. Le taux est celui du marché à l'arrivée de votre virement (1 à 3 jours ouvrables)."}</p>
          {/* Sur la page : ce qui est propre à ce client. Le compte d'Ooble s'ouvre dans une fenêtre courte. */}
          <div className="ac-lines mt-4">
            <CopyRow label={en ? "Amount" : "Montant"} value={nfCad.format(r.cadAmount)} />
            <CopyRow label={en ? "Reference to include" : "Référence à indiquer"} value={r.ref} mono />
            <button type="button" className="ac-row" onClick={() => setSheet(true)} disabled={!bank}>
              <Landmark className="ac-ico" strokeWidth={1.8} />
              <span className="ac-txt">
                <span className="ac-n">{en ? "Ooble's bank account" : "Compte bancaire d'Ooble"}</span>
                <span className="ac-d">{bank ? `${bank.bank.institution} · ${bank.bank.transit} · ${bank.bank.account}` : (en ? "Loading…" : "Chargement…")}</span>
              </span>
              <ChevronRight className="ac-go" strokeWidth={1.9} />
            </button>
          </div>
          {sheet && bank && (
            <InfoSheet title={en ? "Ooble's bank account" : "Compte bancaire d'Ooble"}
              sub={en ? `Add the reference ${r.ref} to your transfer.` : `Indiquez la référence ${r.ref} dans votre virement.`}
              onClose={() => setSheet(false)}>
              <div className="ac-lines">
                <CopyRow label={en ? "Beneficiary" : "Bénéficiaire"} value={bank.company?.legal_name || bank.bank.beneficiary} />
                <CopyRow label="Institution" value={bank.bank.institution} mono />
                <CopyRow label="Transit" value={bank.bank.transit} mono />
                <CopyRow label={en ? "Account" : "Compte"} value={bank.bank.account} mono />
              </div>
              <Actions>
                <Action onClick={copyAll}>{copied ? (en ? "Copied" : "Copié") : (en ? "Copy everything" : "Tout copier")}</Action>
                <Action quiet disabled={busy} onClick={pdf}><Download className="h-4 w-4" />{en ? "Download the PDF" : "Télécharger le PDF"}</Action>
              </Actions>
            </InfoSheet>
          )}
          {err && <p className="ac-note">{err}</p>}
          <Actions>
            {r.status === "approved" && <Action disabled={busy} onClick={() => act("client_paid")}>{en ? "I sent the transfer" : "J'ai fait le virement"}</Action>}
          </Actions>
          {r.status === "client_paid" && (
            <p className="ac-help">{en ? "Thanks. We will write to you as soon as the transfer arrives." : "Merci. Nous vous écrivons dès que le virement arrive."}</p>
          )}
        </>
      )}

      {(r.status === "received" || r.status === "sending" || r.status === "completed") && r.receivedCad != null && r.rate != null && r.usdcAmount != null && (
        <>
          <div className="rounded-[20px] bg-foreground px-5 py-4 text-background">
            <p className="text-[12px] opacity-70">{r.status === "completed" ? (en ? "Sent" : "Envoyés") : (en ? "To be sent" : "À envoyer")}</p>
            <p className="mt-1 text-[28px] font-medium tabular-nums">{nfUsdc.format(r.usdcAmount)} USDC</p>
            <p className="text-[13px] tabular-nums opacity-70">{en ? "for" : "pour"} {nfCad.format(r.receivedCad)} · 1 USDC = {r.rate.toFixed(4)} $</p>
          </div>
          <div className="mt-4">
            <Facts rows={[
              { label: en ? "Network" : "Réseau", value: OTC_NET_NAME[r.network] },
              { label: en ? "Receiving address" : "Adresse de réception", value: short(r.walletAddress), mono: true },
              ...(r.txHash ? [{ label: "Transaction", value: short(r.txHash), mono: true }] : []),
            ]} />
          </div>
          {r.txHash
            ? <Actions><Action onClick={() => window.open(OTC_EXPLORER[r.network] + r.txHash, "_blank", "noopener")}>{en ? "View the transaction" : "Voir la transaction"}</Action></Actions>
            : <p className="ac-help">{en ? "The desk is sending your USDC. You will get a notification as soon as they leave." : "Le desk envoie vos USDC. Vous recevez une notification dès leur départ."}</p>}
        </>
      )}

      {(r.status === "refused" || r.status === "cancelled") && (
        <>
          <p className="ac-help" style={{ marginTop: 0 }}>{r.closedReason || (en ? "Any question? Write to otc@ooble.ca." : "Une question ? Écrivez à otc@ooble.ca.")}</p>
          <Actions><Action to="/app/otc">{en ? "New request" : "Nouvelle demande"}</Action></Actions>
        </>
      )}
    </AppShell>
  );
};

/** Étapes de la demande, cochées au fur et à mesure. */
function Steps({ steps, en, dt }: { steps: { label: string; at: string | null; done: boolean }[]; en: boolean; dt: (s: string) => string }) {
  return (
    <ol className="mb-8 grid gap-2.5" aria-label={en ? "Steps" : "Étapes"}>
      {steps.map((s) => (
        <li key={s.label} className="flex items-center gap-3 text-[14px]">
          <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${s.done ? "bg-foreground text-background" : "border border-border"}`}>
            {s.done && <Check className="h-3 w-3" strokeWidth={3} />}
          </span>
          <span className={s.done ? "text-foreground" : "text-muted-foreground"}>{s.label}</span>
          {s.done && s.at && <span className="ml-auto text-[12.5px] tabular-nums text-muted-foreground">{dt(s.at)}</span>}
        </li>
      ))}
    </ol>
  );
}

/**
 * Vente OTC : le client envoie ses USDC à l'adresse d'Ooble (donnée une fois la demande validée),
 * puis Ooble le paie par virement à son compte au taux du moment où les USDC arrivent.
 */
function SellView({ r, en, dt, busy, err, act, onBack }: {
  r: OtcRequest; en: boolean; dt: (s: string) => string; busy: boolean; err: string | null;
  act: (action: string, extra?: Record<string, unknown>) => Promise<void>; onBack: () => void;
}) {
  const [hash, setHash] = useState("");
  const usdcAsked = r.usdcRequested ?? 0;
  const acct = r.payoutAccount ? `${r.payoutHolder ?? ""} · ${r.payoutInstitution}-${r.payoutTransit}-•••${r.payoutAccount.slice(-4)}` : "–";
  const steps = [
    { label: en ? "Request received" : "Demande reçue", at: r.createdAt, done: true },
    { label: en ? "Request approved" : "Demande validée", at: r.approvedAt, done: !!r.approvedAt },
    { label: en ? "USDC received" : "USDC reçus", at: r.receivedAt, done: !!r.receivedAt },
    { label: en ? "Transfer sent" : "Virement envoyé", at: r.completedAt, done: r.status === "completed" },
  ];
  const sub: Record<OtcRequest["status"], string> = {
    submitted: en ? "Waiting for the desk to approve" : "En attente de validation par le desk",
    approved: en ? "Send your USDC" : "Envoyez vos USDC",
    client_paid: r.txHash ? (en ? "Deposit found, being confirmed" : "Dépôt trouvé, en cours de confirmation") : (en ? "Waiting for your USDC to arrive" : "En attente de l'arrivée de vos USDC"),
    received: en ? "USDC received, transfer being prepared" : "USDC reçus, virement en préparation",
    sending: en ? "USDC received, transfer being prepared" : "USDC reçus, virement en préparation",
    completed: en ? "Transfer sent" : "Virement envoyé",
    refused: en ? "Request not accepted" : "Demande non retenue",
    cancelled: en ? "Request cancelled" : "Demande annulée",
  };
  return (
    <AppShell center>
      <StepHeader title={en ? "OTC desk · Sale" : "Desk OTC · Vente"} sub={`${r.ref} · ${sub[r.status]}`} onBack={onBack} />
      {!["refused", "cancelled"].includes(r.status) && <Steps steps={steps} en={en} dt={dt} />}

      {r.status === "submitted" && (
        <>
          <Facts rows={[
            { label: en ? "You send" : "Vous envoyez", value: `${nfUsdc.format(usdcAsked)} USDC` },
            { label: en ? "Estimate" : "Estimation", value: `≈ ${nfCad.format(r.cadAmount)}` },
            { label: en ? "Network" : "Réseau", value: OTC_NET_NAME[r.network] },
            { label: en ? "Sent from" : "Envoyés depuis", value: short(r.walletAddress), mono: true },
            { label: en ? "Paid to" : "Payé au compte", value: acct },
          ]} />
          <p className="ac-help">{en
            ? "The desk checks your request, your identity and your bank account. You will then receive Ooble's deposit address here and by email. Don't send anything before."
            : "Le desk vérifie votre demande, votre identité et votre compte bancaire. Vous recevrez ensuite l'adresse de dépôt d'Ooble ici et par courriel. N'envoyez rien avant."}</p>
          {err && <p className="ac-note">{err}</p>}
          <Actions><Action quiet disabled={busy} onClick={() => act("cancel")}>{en ? "Cancel the request" : "Annuler la demande"}</Action></Actions>
        </>
      )}

      {(r.status === "approved" || r.status === "client_paid") && r.depositAddress && (
        <>
          <p className="ac-help" style={{ marginTop: 0 }}>{en
            ? `Send exactly this amount on ${OTC_NET_NAME[r.network]}, from ${short(r.walletAddress)}. The rate is the market rate when your USDC arrives.`
            : `Envoyez exactement ce montant sur ${OTC_NET_NAME[r.network]}, depuis ${short(r.walletAddress)}. Le taux est celui du marché à l'arrivée de vos USDC.`}</p>
          <div className="ac-lines mt-4">
            <CopyRow label={en ? "Ooble's deposit address" : "Adresse de dépôt d'Ooble"} value={r.depositAddress} mono />
            <CopyRow label={en ? "Exact amount" : "Montant exact"} value={`${nfUsdc.format(usdcAsked)} USDC`} />
          </div>
          <p className="ac-note">{en
            ? `${OTC_NET_NAME[r.network]} network only. USDC sent on another network is lost.`
            : `Réseau ${OTC_NET_NAME[r.network]} seulement. Des USDC envoyés sur un autre réseau sont perdus.`}</p>
          {r.status === "approved" && (
            <label className="mt-6 block">
              <span className="ac-k">{en ? "Transaction hash (optional)" : "Hash de la transaction (facultatif)"}</span>
              <input className="ac-in mono mt-1" spellCheck={false} autoCapitalize="none" value={hash} onChange={(e) => setHash(e.target.value.trim())}
                placeholder={r.network === "spl" ? "5h3K…" : "0x…"} />
            </label>
          )}
          {err && <p className="ac-note">{err}</p>}
          {r.status === "approved"
            ? <Actions><Action disabled={busy} onClick={() => act("client_paid", hash ? { hash } : {})}>{en ? "I sent the USDC" : "J'ai envoyé les USDC"}</Action></Actions>
            : <p className="ac-help">{en ? "Thanks. We will write to you as soon as your USDC arrives, with the exact amount in dollars." : "Merci. Nous vous écrivons dès que vos USDC arrivent, avec le montant exact en dollars."}</p>}
        </>
      )}

      {(r.status === "received" || r.status === "sending" || r.status === "completed") && r.receivedCad != null && r.rate != null && r.usdcAmount != null && (
        <>
          <div className="rounded-[20px] bg-foreground px-5 py-4 text-background">
            <p className="text-[12px] opacity-70">{r.status === "completed" ? (en ? "Transferred" : "Viré") : (en ? "To be transferred" : "À virer")}</p>
            <p className="mt-1 text-[28px] font-medium tabular-nums">{nfCad.format(r.receivedCad)}</p>
            <p className="text-[13px] tabular-nums opacity-70">{en ? "for" : "pour"} {nfUsdc.format(r.usdcAmount)} USDC · 1 USDC = {r.rate.toFixed(4)} $</p>
          </div>
          <div className="mt-4">
            <Facts rows={[
              { label: en ? "Paid to" : "Payé au compte", value: acct },
              ...(r.txHash ? [{ label: en ? "Your deposit" : "Votre dépôt", value: short(r.txHash), mono: true }] : []),
            ]} />
          </div>
          <p className="ac-help">{r.status === "completed"
            ? (en ? "Depending on your bank, the transfer shows up within 1 to 3 business days." : "Selon votre banque, le virement apparaît d'ici 1 à 3 jours ouvrables.")
            : (en ? "The desk is preparing your transfer. You will get a notification as soon as it's sent." : "Le desk prépare votre virement. Vous recevez une notification dès son envoi.")}</p>
          {r.txHash && <Actions><Action quiet onClick={() => window.open(OTC_EXPLORER[r.network] + r.txHash, "_blank", "noopener")}>{en ? "View my deposit" : "Voir mon dépôt"}</Action></Actions>}
        </>
      )}

      {(r.status === "refused" || r.status === "cancelled") && (
        <>
          <p className="ac-help" style={{ marginTop: 0 }}>{r.closedReason || (en ? "Any question? Write to otc@ooble.ca." : "Une question ? Écrivez à otc@ooble.ca.")}</p>
          <Actions><Action to="/app/otc">{en ? "New request" : "Nouvelle demande"}</Action></Actions>
        </>
      )}
    </AppShell>
  );
}

export default AppOtcRequest;
