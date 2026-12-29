import type { Lang } from "../i18n";

/**
 * Types et faits communs des articles « Apprendre ».
 * Les faits sur Ooble viennent du centre d'aide (src/lib/faq.ts) et du code
 * (contrats USDC : supabase/functions/usdt-payout/chains.ts). Si un fait
 * change là-bas, le changer ici aussi.
 *
 * Texte : [libellé](/chemin) fait un lien interne, **mot** met en gras.
 */

export type Block =
  | { h2: string }
  | { h3: string }
  | { p: string }
  | { ul: string[] }
  | { steps: string[] }
  | { note: string }
  | { tip: string }
  | { table: { head: string[]; rows: string[][] } };

export interface ArticleCopy {
  title: string;
  /** Titre de l'onglet et de Google (60 caractères environ, sans la marque). */
  seoTitle: string;
  description: string;
  lead: string;
  /** « L'essentiel » : 3 à 5 phrases à retenir, affichées en tête. */
  summary: string[];
  body: Block[];
  faq: { q: string; a: string }[];
}

export type ArticleTopic = "buy" | "learn" | "chain" | "wallets" | "networks" | "safety";

export interface ArticleDraft {
  slug: string;
  topic: ArticleTopic;
  published: string;
  updated: string;
  related: string[];
  copy: Record<Lang, ArticleCopy>;
}

export const D = "2026-12-29";

/** Contrats des USDC envoyés par Ooble (ceux de chains.ts). */
export const USDC_CONTRACT = {
  bnb: "0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d",
  polygon: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359",
  solana: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
  avalanche: "0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E",
};

export const F = {
  fr: {
    fees: "Le prix affiché comprend tout : le cours du marché plus une marge de 2 %. Il n'y a ni frais caché ni abonnement, et le montant d'USDC affiché avant de valider est celui que vous recevez.",
    limits: "Chaque ordre est de 100 $ minimum, et les achats sont limités à 9 999 $ sur 24 heures (les ventes sont comptées à part). Au-delà, le [bureau OTC](/otc) prend le relais à partir de 10 000 $, par virement bancaire.",
    kyc: "Avant la première commande, la loi canadienne impose de vérifier votre identité. Préparez une pièce d'identité avec photo, un selfie pris sur le moment et une preuve d'adresse de moins de 3 mois. C'est fait une seule fois, et notre équipe examine chaque dossier.",
    canafe: "Ooble est inscrite auprès du CANAFE comme entreprise de services monétaires (numéro N300001729) et détient au Québec le permis d'entreprise de services monétaires n° 23187 de Revenu Québec.",
    networks: "Ooble envoie des USDC sur quatre réseaux : BNB Chain (BEP20), Polygon, Solana et Avalanche (C-Chain).",
    custody: "Ooble ne garde aucun solde : chaque ordre est réglé puis clos, et vos USDC partent directement vers votre wallet.",
  },
  en: {
    fees: "The price you see includes everything: the market rate plus a 2% margin. There are no hidden fees and no subscription, and the USDC amount shown before you confirm is what you receive.",
    limits: "Each order is at least $100, and purchases are capped at $9,999 per 24 hours (sales are counted separately). Above that, the [OTC desk](/otc) takes over from $10,000, by bank transfer.",
    kyc: "Before your first order, Canadian law requires us to verify your identity. Have a photo ID, a live selfie and a proof of address less than 3 months old ready. You only do it once, and our team reviews every file.",
    canafe: "Ooble is registered with FINTRAC as a money services business (number N300001729) and, in Quebec, holds money services business licence no. 23187 from Revenu Québec.",
    networks: "Ooble sends USDC on four networks: BNB Chain (BEP20), Polygon, Solana and Avalanche (C-Chain).",
    custody: "Ooble never holds a balance: each order is settled and closed, and your USDC goes straight to your wallet.",
  },
};

/** Étapes d'un achat, reprises dans plusieurs articles. */
export const BUY_STEPS = {
  fr: [
    "Créez votre compte gratuit sur [ooble.ca](/inscription) et faites vérifier votre identité.",
    "Entrez le montant en dollars canadiens : le nombre d'USDC reçus s'affiche avant de valider, et le taux est garanti 15 minutes.",
    "Choisissez le réseau et collez l'adresse de votre wallet.",
    "Envoyez un virement Interac à interac@ooble.ca, du montant exact, avec la référence de l'ordre (par exemple OOB-3C62CEB6) dans le champ « Message ».",
    "Vos USDC partent dès que le paiement est reçu, en général en quelques minutes. Un courriel vous donne le lien de la transaction sur la blockchain.",
  ],
  en: [
    "Create your free account at [ooble.ca](/inscription) and get your identity verified.",
    "Enter the amount in Canadian dollars: the USDC you will receive is shown before you confirm, and the rate is locked for 15 minutes.",
    "Pick the network and paste your wallet address.",
    "Send an Interac e-Transfer to interac@ooble.ca for the exact amount, with the order reference (for example OOB-3C62CEB6) in the “Message” field.",
    "Your USDC goes out as soon as the payment arrives, usually within minutes. An email gives you the link to the transaction on the blockchain.",
  ],
};
