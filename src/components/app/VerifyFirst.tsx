/**
 * Achats, ventes et desk OTC réservés aux clients vérifiés.
 * La base refuse déjà toute commande d'un client non vérifié (enforce_order_insert, otc-desk) ;
 * ce garde l'arrête avant le formulaire et l'envoie vers la vérification.
 */
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Clock, Gift, ShieldCheck } from "lucide-react";
import AppShell from "@/components/app/AppShell";
import { Action, Actions } from "@/components/app/Flat";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useLang } from "@/lib/i18n";
import { bpsText, previewBonus, type Bonus } from "@/lib/growth";

type Gate = "ok" | "verify" | "pending" | "business" | "businessPending";

const memo = new Map<string, Gate>();

async function readGate(uid: string): Promise<Gate> {
  const { data } = await supabase
    .from("profiles")
    .select("kyc_status, account_type, business_status, test_account")
    .eq("id", uid)
    .maybeSingle();
  if (!data) return "verify";
  if (data.test_account) return "ok";
  if (data.account_type === "business") {
    if (data.business_status === "approved") return "ok";
    return data.business_status === "pending" ? "businessPending" : "business";
  }
  if (data.kyc_status === "approved") return "ok";
  return data.kyc_status === "pending" ? "pending" : "verify";
}

/** État d'accès aux commandes du client connecté (undefined : en cours de lecture). */
export function useTradeGate(): Gate | undefined {
  const { user, isStaff, rolesLoading } = useAuth();
  const uid = user?.id;
  const [gate, setGate] = useState<Gate | undefined>(() => (uid ? memo.get(uid) : undefined));
  useEffect(() => {
    if (!uid) return;
    let live = true;
    readGate(uid).then((g) => { memo.set(uid, g); if (live) setGate(g); }, () => { if (live) setGate((p) => p ?? "verify"); });
    return () => { live = false; };
  }, [uid]);
  if (isStaff) return "ok";
  if (rolesLoading) return undefined;
  return gate;
}

/** Affiche la page tant que le client n'est pas vérifié, sinon ses enfants. */
export const VerifyFirst = ({ title, children }: { title: string; children: React.ReactNode }) => {
  const gate = useTradeGate();
  const [lang] = useLang();
  const en = lang === "en";
  // Offre de bienvenue en cours : rappelée ici, c'est la raison de terminer la vérification.
  const [welcome, setWelcome] = useState<Bonus | null>(null);
  const blocked = gate !== undefined && gate !== "ok";
  useEffect(() => {
    if (!blocked) return;
    let on = true;
    previewBonus("buy").then((b) => { if (on) setWelcome(b.auto && b.bps > 0 && (b.usesLeft ?? 0) > 0 ? b : null); }).catch(() => undefined);
    return () => { on = false; };
  }, [blocked]);
  if (gate === undefined) return <AppShell center>{null}</AppShell>;
  if (gate === "ok") return <>{children}</>;

  const waiting = gate === "pending" || gate === "businessPending";
  const biz = gate === "business" || gate === "businessPending";
  const msg = waiting
    ? biz
      ? en ? "Your business verification is being reviewed. You'll be able to place orders as soon as it's approved; we'll let you know by email."
           : "La vérification de votre entreprise est en cours d'examen. Vous pourrez passer des commandes dès qu'elle sera approuvée ; nous vous préviendrons par courriel."
      : en ? "Your identity verification is being reviewed. You'll be able to buy and sell as soon as it's approved; we'll let you know by email."
           : "Votre vérification d'identité est en cours d'examen. Vous pourrez acheter et vendre dès qu'elle sera approuvée ; nous vous préviendrons par courriel."
    : biz
      ? en ? "Before your first order, your business must be verified. It only takes a few minutes."
           : "Avant votre première commande, votre entreprise doit être vérifiée. Cela ne prend que quelques minutes."
      : en ? "Before your first order, verify your identity: a photo ID, a selfie and a proof of address. You only do it once."
           : "Avant votre première commande, vérifiez votre identité : une pièce d'identité, un selfie et une preuve d'adresse. C'est fait une seule fois.";

  return (
    <AppShell center>
      <div className="py-16">
        {waiting
          ? <Clock className="h-7 w-7 text-muted-foreground" strokeWidth={1.5} />
          : <ShieldCheck className="h-7 w-7 text-muted-foreground" strokeWidth={1.5} />}
        <p className="ac-k mt-5">{title}</p>
        <h1 className="ac-title mt-2">
          {waiting
            ? en ? "Verification in progress" : "Vérification en cours"
            : biz
              ? en ? "Verify your business first" : "Vérifiez d'abord votre entreprise"
              : en ? "Verify your identity first" : "Vérifiez d'abord votre identité"}
        </h1>
        <p className="ac-sub">{msg}</p>
        {welcome && (
          <p className="ac-help mt-4 flex items-start gap-2" style={{ color: "var(--ink)" }}>
            <Gift className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.9} />
            <span>{(en
              ? welcome.usesLeft === 1 ? "Welcome offer: 1 purchase left with only {fee} in fees." : "Welcome offer: your first {n} purchases with only {fee} in fees."
              : welcome.usesLeft === 1 ? "Offre de bienvenue : il vous reste 1 achat à {fee} de frais seulement." : "Offre de bienvenue : vos {n} premiers achats à {fee} de frais seulement.")
              .replace("{n}", String(welcome.usesLeft ?? 2)).replace("{fee}", bpsText(Math.round((welcome.feePct ?? 0) * 100), lang))}</span>
          </p>
        )}
        {waiting ? (
          <Link to="/app" className="ac-link mt-6"><ArrowLeft className="h-4 w-4" /> {en ? "Back to home" : "Retour à l'accueil"}</Link>
        ) : (
          <Actions>
            <Action to={biz ? "/app/entreprise" : "/app/verification"}>
              {biz ? (en ? "Verify my business" : "Vérifier mon entreprise") : (en ? "Verify my identity" : "Vérifier mon identité")}
            </Action>
            <Action to="/app" quiet>{en ? "Later" : "Plus tard"}</Action>
          </Actions>
        )}
      </div>
    </AppShell>
  );
};
