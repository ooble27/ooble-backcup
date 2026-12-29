import type { Lang } from "./i18n";
import { BUY } from "./articles/buy";
import { LEARN } from "./articles/learn";
import { NETWORKS } from "./articles/networks";
import { SAFETY } from "./articles/safety";
import { CHAIN } from "./articles/chain";
import { ETH } from "./articles/eth";
import { WEB3 } from "./articles/web3";
import { WALLETS } from "./articles/wallets";
import { LESSONS } from "./articles/lessons";
import type { ArticleCopy, ArticleDraft, ArticleTopic, Block } from "./articles/shared";

/**
 * Articles de la rubrique « Apprendre » (/apprendre/:slug), pensés pour le
 * référencement : chacun répond à une recherche précise. Le contenu est dans
 * src/lib/articles/ ; les faits communs sont dans shared.ts.
 */

export type { ArticleCopy, ArticleTopic, Block };

export interface Article extends ArticleDraft {
  /** Minutes de lecture, calculées sur la version la plus longue. */
  minutes: number;
}

export const ARTICLE_TOPICS: Record<ArticleTopic, Record<Lang, string>> = {
  buy: { fr: "Acheter et vendre", en: "Buy and sell" },
  learn: { fr: "Comprendre l'USDC", en: "Understand USDC" },
  chain: { fr: "Blockchain et crypto", en: "Blockchain and crypto" },
  wallets: { fr: "Wallets", en: "Wallets" },
  networks: { fr: "Réseaux", en: "Networks" },
  safety: { fr: "Sécurité", en: "Safety" },
};

const blockText = (b: Block): string[] =>
  "h2" in b ? [b.h2] : "h3" in b ? [b.h3] : "p" in b ? [b.p] : "note" in b ? [b.note] : "tip" in b ? [b.tip]
    : "ul" in b ? b.ul : "steps" in b ? b.steps : [...b.table.head, ...b.table.rows.flat()];

const words = (c: ArticleCopy) =>
  [c.lead, ...c.summary, ...c.body.flatMap(blockText), ...c.faq.flatMap((f) => [f.q, f.a])].join(" ").split(/\s+/).length;

const ORDER = [
  "acheter-usdc-canada", "acheter-crypto-interac", "acheter-usdc-quebec",
  "usdc-c-est-quoi", "usdc-ou-usdt",
  "quel-reseau-choisir-usdc", "acheter-usdc-solana", "acheter-usdc-polygon", "acheter-usdc-bnb-chain", "acheter-usdc-avalanche",
  "vendre-usdc-dollars-canadiens",
  "crypto-legal-canada", "arnaques-crypto", "adresse-wallet-erreurs",
];

/** Les articles qui ont une vidéo de 15 s (public/learn/video). */
const WITH_VIDEO = new Set(ORDER);

const MORE = [
  "blockchain-c-est-quoi", "bitcoin-c-est-quoi", "ethereum-c-est-quoi", "layer-1-layer-2",
  "proof-of-work-proof-of-stake", "halving-bitcoin", "frais-gas-blockchain", "smart-contracts",
  "rollups-optimistic-zk", "lightning-network", "lire-transaction-explorateur",
  "stablecoins-types", "defi-c-est-quoi", "nft-c-est-quoi", "tokenisation-actifs-reels", "stablecoins-paiements",
  "wallet-crypto-c-est-quoi", "hardware-wallet", "phrase-de-recuperation", "garde-autonome-ou-plateforme",
  "faillites-crypto-lecons", "phishing-drainer-empoisonnement-adresse",
];

const ALL = [...BUY, ...LEARN, ...NETWORKS, ...SAFETY, ...CHAIN, ...ETH, ...WEB3, ...WALLETS, ...LESSONS];

export const ARTICLES: Article[] = [...ORDER, ...MORE].map((slug) => {
  const a = ALL.find((x) => x.slug === slug)!;
  return { ...a, minutes: Math.max(2, Math.round(Math.max(words(a.copy.fr), words(a.copy.en)) / 200)) };
});

export const hasVideo = (slug: string) => WITH_VIDEO.has(slug);

export const articleBySlug = (slug: string) => ARTICLES.find((a) => a.slug === slug);

/** Le texte sans balisage (données structurées). */
export const plainText = (text: string) => text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1");

/** Ancre d'un intertitre (sommaire de l'article). */
export const anchor = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Image de couverture d'un article (public/learn), générée dans le style des miniatures Ooble. */
export const articleImage = (slug: string, lang: Lang, size: "full" | "card" | "og" = "full") =>
  `/learn/${slug}-${lang}${size === "card" ? "-800.webp" : size === "og" ? "-og.jpg" : ".webp"}`;

/** Vidéo de 15 s de l'article : "wide" (16:9, tablette et ordinateur) ou "tall" (9:16, téléphone). */
export const articleVideo = (slug: string, lang: Lang, format: "wide" | "tall") => {
  const base = `/learn/video/${slug}-${lang}-${format === "wide" ? "169" : "916"}`;
  return { src: `${base}.mp4`, poster: `${base}.jpg` };
};
