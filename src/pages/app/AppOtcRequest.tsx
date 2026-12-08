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
  const needsBank = !!r && ["approved", "client_paid"].includes(r.status);
  useEffect(() => {
    if (!needsBank || bank) return;
    fetchBank(id).then(setBank).catch((e: Error) => setErr(e.message));
  }, [needsBank, bank, id]);

  const act = async (action: string) => {
    if (busy) return;
    setBusy(true); setErr(null);
    try { await otcCall(action, { id }); await load(); } catch (e) { setErr((e as Error).message); }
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

export default AppOtcRequest;
