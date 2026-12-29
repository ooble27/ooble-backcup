import type { Lang } from "./i18n";

/**
 * Articles de la rubrique « Apprendre » (/apprendre/:slug), pensés pour le
 * référencement : chacun répond à une recherche précise (« acheter USDC
 * Canada », « USDC ou USDT »…). Tous les faits viennent du centre d'aide
 * (src/lib/faq.ts) : frais, limites, délais, réseaux, inscription CANAFE.
 * Si un fait change là-bas, le changer ici aussi.
 *
 * Texte : [libellé](/chemin) fait un lien interne, **mot** met en gras.
 */

export type Block =
  | { h2: string }
  | { p: string }
  | { ul: string[] }
  | { steps: string[] }
  | { note: string };

export interface ArticleCopy {
  title: string;
  /** Titre de l'onglet et de Google (60 caractères environ, sans la marque). */
  seoTitle: string;
  description: string;
  lead: string;
  body: Block[];
  faq: { q: string; a: string }[];
}

export type ArticleTopic = "buy" | "learn" | "networks" | "safety";

export interface Article {
  slug: string;
  topic: ArticleTopic;
  /** Minutes de lecture. */
  minutes: number;
  published: string;
  updated: string;
  related: string[];
  copy: Record<Lang, ArticleCopy>;
}

export const ARTICLE_TOPICS: Record<ArticleTopic, Record<Lang, string>> = {
  buy: { fr: "Acheter et vendre", en: "Buy and sell" },
  learn: { fr: "Comprendre", en: "Understand" },
  networks: { fr: "Réseaux", en: "Networks" },
  safety: { fr: "Sécurité", en: "Safety" },
};

const D = "2026-12-29";

/* Faits communs, écrits une seule fois. */
const F = {
  fr: {
    fees: "Le prix affiché comprend tout : le cours du marché plus une marge de 2 %. Il n'y a ni frais caché ni abonnement.",
    limits: "Chaque ordre est de 100 $ minimum, et les achats sont limités à 9 999 $ sur 24 heures (les ventes sont comptées à part). Au-delà, le [bureau OTC](/otc) prend le relais à partir de 10 000 $, par virement bancaire.",
    kyc: "Avant la première commande, la loi canadienne impose de vérifier votre identité. Préparez une pièce d'identité avec photo, un selfie pris sur le moment et une preuve d'adresse de moins de 3 mois. C'est fait une seule fois, et notre équipe examine chaque dossier.",
    canafe: "Ooble est inscrite auprès du CANAFE comme entreprise de services monétaires (numéro N300001729) et détient au Québec le permis d'entreprise de services monétaires n° 23187 de Revenu Québec.",
    networks: "Ooble envoie des USDC sur quatre réseaux : BNB Chain (BEP20), Polygon, Solana et Avalanche (C-Chain).",
    custody: "Ooble ne garde aucun solde : chaque ordre est réglé puis clos, et vos USDC partent directement vers votre wallet.",
  },
  en: {
    fees: "The price you see includes everything: the market rate plus a 2% margin. There are no hidden fees and no subscription.",
    limits: "Each order is at least $100, and purchases are capped at $9,999 per 24 hours (sales are counted separately). Above that, the [OTC desk](/otc) takes over from $10,000, by bank transfer.",
    kyc: "Before your first order, Canadian law requires us to verify your identity. Have a photo ID, a live selfie and a proof of address less than 3 months old ready. You only do it once, and our team reviews every file.",
    canafe: "Ooble is registered with FINTRAC as a money services business (number N300001729) and, in Quebec, holds money services business licence no. 23187 from Revenu Québec.",
    networks: "Ooble sends USDC on four networks: BNB Chain (BEP20), Polygon, Solana and Avalanche (C-Chain).",
    custody: "Ooble never holds a balance: each order is settled and closed, and your USDC goes straight to your wallet.",
  },
};

/** Étapes d'un achat, reprises dans plusieurs articles. */
const BUY_STEPS = {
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

const netArticle = (
  slug: string,
  name: string,
  fr: { intro: string; addr: string; wallets: string; why: string },
  en: { intro: string; addr: string; wallets: string; why: string },
): Article => ({
  slug,
  topic: "networks",
  minutes: 4,
  published: D,
  updated: D,
  related: ["quel-reseau-choisir-usdc", "acheter-usdc-canada", "adresse-wallet-erreurs"],
  copy: {
    fr: {
      title: `Acheter des USDC sur ${name} au Canada`,
      seoTitle: `Acheter des USDC sur ${name} au Canada, par Interac`,
      description: `Comment acheter des USDC sur le réseau ${name} en dollars canadiens par virement Interac : adresse, wallets compatibles, étapes et erreurs à éviter.`,
      lead: fr.intro,
      body: [
        { h2: `Pourquoi choisir ${name}` },
        { p: fr.why },
        { h2: "L'adresse à utiliser" },
        { p: fr.addr },
        { note: "Une transaction sur la blockchain ne s'annule pas. Collez l'adresse au lieu de la taper, puis vérifiez ses premiers et ses derniers caractères." },
        { h2: "Les wallets compatibles" },
        { p: fr.wallets },
        { h2: `Acheter des USDC sur ${name} avec Ooble` },
        { steps: BUY_STEPS.fr },
        { p: `${F.fr.fees} ${F.fr.limits}` },
        { h2: "Avant de commencer" },
        { p: F.fr.kyc },
      ],
      faq: [
        { q: `Ooble envoie-t-il des USDC sur ${name} ?`, a: `Oui. ${F.fr.networks} Les réseaux ouverts s'affichent au moment de passer l'ordre.` },
        { q: "Combien de temps faut-il pour recevoir mes USDC ?", a: "En général quelques minutes après votre virement Interac, à toute heure, quand le virement respecte les règles affichées (montant exact, référence, compte à votre nom)." },
        { q: "Que se passe-t-il si je me trompe de réseau ?", a: "Des USDC envoyés sur un autre réseau que celui de votre wallet peuvent être perdus définitivement. Choisissez dans Ooble le même réseau que celui de l'adresse que vous collez." },
      ],
    },
    en: {
      title: `Buy USDC on ${name} in Canada`,
      seoTitle: `Buy USDC on ${name} in Canada with Interac`,
      description: `How to buy USDC on the ${name} network with Canadian dollars by Interac e-Transfer: address format, compatible wallets, steps and mistakes to avoid.`,
      lead: en.intro,
      body: [
        { h2: `Why choose ${name}` },
        { p: en.why },
        { h2: "The address to use" },
        { p: en.addr },
        { note: "A blockchain transaction can't be reversed. Paste the address instead of typing it, then check its first and last characters." },
        { h2: "Compatible wallets" },
        { p: en.wallets },
        { h2: `Buying USDC on ${name} with Ooble` },
        { steps: BUY_STEPS.en },
        { p: `${F.en.fees} ${F.en.limits}` },
        { h2: "Before you start" },
        { p: F.en.kyc },
      ],
      faq: [
        { q: `Does Ooble send USDC on ${name}?`, a: `Yes. ${F.en.networks} Open networks are shown when you place your order.` },
        { q: "How long does it take to receive my USDC?", a: "Usually a few minutes after your Interac e-Transfer, at any hour, when the transfer follows the rules shown (exact amount, reference, account in your name)." },
        { q: "What if I pick the wrong network?", a: "USDC sent on a different network than your wallet's can be lost for good. In Ooble, choose the same network as the address you paste." },
      ],
    },
  },
});

export const ARTICLES: Article[] = [
  /* ------------------------------------------------------------------ */
  {
    slug: "acheter-usdc-canada",
    topic: "buy",
    minutes: 6,
    published: D,
    updated: D,
    related: ["acheter-crypto-interac", "usdc-c-est-quoi", "quel-reseau-choisir-usdc"],
    copy: {
      fr: {
        title: "Acheter des USDC au Canada : le guide complet",
        seoTitle: "Acheter des USDC au Canada : le guide complet (2026)",
        description: "Comment acheter des USDC au Canada en dollars canadiens : vérification d'identité, paiement Interac, choix du réseau, frais, limites et délais. Guide pas à pas.",
        lead: "L'USDC est une cryptomonnaie stable dont la valeur suit le dollar américain. Au Canada, on peut en acheter avec des dollars canadiens, par virement Interac, et les recevoir directement dans son propre wallet. Voici comment faire, étape par étape, et ce qu'il faut vérifier avant de payer.",
        body: [
          { h2: "Ce qu'il vous faut" },
          { ul: [
            "Un compte bancaire canadien à votre nom, qui permet les virements Interac.",
            "Un wallet (portefeuille crypto) qui vous appartient, compatible avec le réseau choisi.",
            "Une pièce d'identité avec photo, votre téléphone pour le selfie et une preuve d'adresse de moins de 3 mois.",
            "Avoir au moins 18 ans et vivre au Canada.",
          ] },
          { h2: "Étape 1 : faire vérifier son identité" },
          { p: F.fr.kyc },
          { p: "Cette vérification n'est pas propre à Ooble : toute entreprise qui échange des cryptomonnaies contre des dollars au Canada doit connaître ses clients. Le [guide vidéo](/guide/verifier-identite) montre chaque écran." },
          { h2: "Étape 2 : passer l'ordre et payer par Interac" },
          { steps: BUY_STEPS.fr },
          { p: "Le virement doit venir d'un compte bancaire à votre nom. Un paiement envoyé par une autre personne (conjoint, ami, employeur) est refusé et remboursé. Les règles du virement sont détaillées sur la page [Payer par Interac](/interac)." },
          { h2: "Combien ça coûte" },
          { p: F.fr.fees },
          { p: "Le montant d'USDC que vous recevez s'affiche avant de valider l'ordre : vous savez exactement ce que vous obtenez avant d'envoyer votre argent." },
          { h2: "Limites et gros montants" },
          { p: F.fr.limits },
          { p: "Votre banque fixe aussi son propre plafond d'envoi Interac par jour : vérifiez-le avant un gros achat." },
          { h2: "Quel réseau choisir" },
          { p: `${F.fr.networks} Le bon réseau est celui que votre wallet utilise : notre article [Quel réseau choisir pour ses USDC](/apprendre/quel-reseau-choisir-usdc) vous aide à décider.` },
          { h2: "Pourquoi acheter avec une plateforme inscrite" },
          { p: `${F.fr.canafe} ${F.fr.custody}` },
        ],
        faq: [
          { q: "Peut-on acheter des USDC avec des dollars canadiens ?", a: "Oui. Avec Ooble, vous payez en dollars canadiens par virement Interac et recevez des USDC dans votre wallet, sur BNB Chain, Polygon, Solana ou Avalanche." },
          { q: "Quel est le montant minimum pour acheter des USDC ?", a: "100 $ par ordre. Les achats sont limités à 9 999 $ sur 24 heures ; au-delà, le bureau OTC traite les montants à partir de 10 000 $." },
          { q: "Combien de temps pour recevoir ses USDC ?", a: "En général quelques minutes après le virement Interac, à toute heure, quand le virement respecte les règles affichées." },
          { q: "Faut-il un wallet pour acheter des USDC ?", a: "Oui. Ooble ne garde aucun solde : vos USDC sont envoyés directement à l'adresse de votre wallet." },
        ],
      },
      en: {
        title: "How to Buy USDC in Canada: the Complete Guide",
        seoTitle: "How to Buy USDC in Canada: Complete Guide (2026)",
        description: "How to buy USDC in Canada with Canadian dollars: identity check, Interac e-Transfer payment, choosing a network, fees, limits and timing. Step-by-step guide.",
        lead: "USDC is a stablecoin whose value tracks the US dollar. In Canada you can buy it with Canadian dollars by Interac e-Transfer and receive it straight in your own wallet. Here's how, step by step, and what to check before you pay.",
        body: [
          { h2: "What you need" },
          { ul: [
            "A Canadian bank account in your name that can send Interac e-Transfers.",
            "A crypto wallet you own, compatible with the network you choose.",
            "A photo ID, your phone for the selfie, and a proof of address less than 3 months old.",
            "To be at least 18 and live in Canada.",
          ] },
          { h2: "Step 1: verify your identity" },
          { p: F.en.kyc },
          { p: "This isn't specific to Ooble: every business that exchanges crypto for dollars in Canada must know its customers. The [video guide](/guide/verifier-identite) shows every screen." },
          { h2: "Step 2: place your order and pay by Interac" },
          { steps: BUY_STEPS.en },
          { p: "The transfer must come from a bank account in your name. A payment sent by someone else (spouse, friend, employer) is refused and refunded. The transfer rules are on the [Paying with Interac](/interac) page." },
          { h2: "What it costs" },
          { p: F.en.fees },
          { p: "The amount of USDC you'll receive is shown before you confirm the order: you know exactly what you get before you send your money." },
          { h2: "Limits and large amounts" },
          { p: F.en.limits },
          { p: "Your bank also sets its own daily Interac sending limit: check it before a large purchase." },
          { h2: "Which network to choose" },
          { p: `${F.en.networks} The right network is the one your wallet uses: our article [Which network to choose for USDC](/apprendre/quel-reseau-choisir-usdc) helps you decide.` },
          { h2: "Why buy from a registered platform" },
          { p: `${F.en.canafe} ${F.en.custody}` },
        ],
        faq: [
          { q: "Can you buy USDC with Canadian dollars?", a: "Yes. With Ooble you pay in Canadian dollars by Interac e-Transfer and receive USDC in your wallet, on BNB Chain, Polygon, Solana or Avalanche." },
          { q: "What is the minimum to buy USDC?", a: "$100 per order. Purchases are capped at $9,999 per 24 hours; above that, the OTC desk handles amounts from $10,000." },
          { q: "How long does it take to receive USDC?", a: "Usually a few minutes after the Interac e-Transfer, at any hour, when the transfer follows the rules shown." },
          { q: "Do I need a wallet to buy USDC?", a: "Yes. Ooble never holds a balance: your USDC is sent straight to your wallet address." },
        ],
      },
    },
  },
  /* ------------------------------------------------------------------ */
  {
    slug: "acheter-crypto-interac",
    topic: "buy",
    minutes: 5,
    published: D,
    updated: D,
    related: ["acheter-usdc-canada", "vendre-usdc-dollars-canadiens", "arnaques-crypto"],
    copy: {
      fr: {
        title: "Acheter de la crypto avec Interac : comment ça marche",
        seoTitle: "Acheter de la crypto avec Interac au Canada",
        description: "Payer un achat de crypto par virement Interac : les règles à respecter (montant exact, référence, compte à votre nom), les délais et les erreurs qui retardent un ordre.",
        lead: "Le virement Interac est le moyen le plus simple de payer de la crypto au Canada : pas de carte de crédit, pas de virement bancaire international, juste votre application bancaire. Encore faut-il respecter quelques règles pour que le paiement soit traité automatiquement.",
        body: [
          { h2: "Pourquoi payer par Interac" },
          { p: "Presque toutes les banques canadiennes permettent d'envoyer un virement Interac depuis leur application. L'argent arrive en quelques minutes, sans frais de carte. Chez Ooble, l'adresse interac@ooble.ca est en dépôt automatique : il n'y a ni question ni réponse de sécurité à inventer." },
          { h2: "Les quatre règles du virement" },
          { steps: [
            "**Le montant exact** de l'ordre, au cent près.",
            "**La référence de l'ordre** (par exemple OOB-3C62CEB6) dans le champ « Message », sans autre texte.",
            "**Un compte bancaire à votre nom**, le même que celui de votre compte vérifié. Un compte conjoint est accepté si votre nom y figure.",
            "**Un virement par ordre** : ne combinez pas plusieurs ordres et ne divisez pas un paiement.",
          ] },
          { p: "Quand ces règles sont respectées, vos USDC partent en général quelques minutes après le virement, à toute heure." },
          { h2: "Et si je me suis trompé ?" },
          { p: "Votre argent n'est pas perdu. Un virement qui ne respecte pas les règles est simplement rapproché à la main par notre équipe, aux heures d'ouverture. N'envoyez pas de second virement pour « corriger » : écrivez au support avec la référence de l'ordre." },
          { h2: "Le plafond de votre banque" },
          { p: "Chaque banque fixe un plafond d'envoi Interac par jour. Si le vôtre est trop bas, créez plusieurs ordres plus petits et payez chacun séparément, avec sa propre référence. Pour 10 000 $ et plus, le [bureau OTC](/otc) règle par virement bancaire." },
          { h2: "Quelles cryptos acheter par Interac chez Ooble" },
          { p: `Ooble propose l'USDC, une cryptomonnaie stable adossée au dollar américain. ${F.fr.networks} ${F.fr.fees}` },
          { h2: "Attention aux demandes de paiement suspectes" },
          { p: "Si quelqu'un vous demande d'acheter de la crypto pour « payer une amende », « débloquer un colis » ou « récupérer un placement », c'est une fraude. N'achetez que pour vous, vers un wallet qui vous appartient. Lisez notre article sur les [arnaques crypto](/apprendre/arnaques-crypto)." },
        ],
        faq: [
          { q: "Peut-on acheter de la crypto par virement Interac ?", a: "Oui. Chez Ooble, vous payez vos USDC par virement Interac à interac@ooble.ca, avec le montant exact et la référence de l'ordre." },
          { q: "Faut-il une question de sécurité pour le virement ?", a: "Non. interac@ooble.ca est en dépôt automatique. Si votre banque vous en demande une, l'adresse du destinataire est probablement mal écrite." },
          { q: "Quelqu'un d'autre peut-il payer pour moi ?", a: "Non. La loi nous oblige à savoir qui paie : le virement doit venir d'un compte bancaire à votre nom. Le paiement d'une autre personne est remboursé à son expéditeur." },
        ],
      },
      en: {
        title: "Buying Crypto with Interac e-Transfer: How It Works",
        seoTitle: "Buy Crypto with Interac e-Transfer in Canada",
        description: "Paying for crypto by Interac e-Transfer: the rules to follow (exact amount, reference, account in your name), timing, and the mistakes that delay an order.",
        lead: "Interac e-Transfer is the simplest way to pay for crypto in Canada: no credit card, no international wire, just your banking app. You do need to follow a few rules so the payment is processed automatically.",
        body: [
          { h2: "Why pay by Interac" },
          { p: "Almost every Canadian bank lets you send an Interac e-Transfer from its app. The money arrives within minutes, with no card fees. At Ooble, interac@ooble.ca uses Autodeposit: there's no security question or answer to make up." },
          { h2: "The four transfer rules" },
          { steps: [
            "**The exact amount** of the order, to the cent.",
            "**The order reference** (for example OOB-3C62CEB6) in the “Message” field, with no other text.",
            "**A bank account in your name**, the same name as your verified account. A joint account is fine if your name is on it.",
            "**One transfer per order**: don't combine orders and don't split a payment.",
          ] },
          { p: "When these rules are followed, your USDC usually goes out a few minutes after the transfer, at any hour." },
          { h2: "What if I made a mistake?" },
          { p: "Your money isn't lost. A transfer that doesn't follow the rules is matched by hand by our team during business hours. Don't send a second transfer to “fix” it: write to support with the order reference." },
          { h2: "Your bank's limit" },
          { p: "Every bank sets a daily Interac sending limit. If yours is too low, create several smaller orders and pay each one separately, with its own reference. For $10,000 and more, the [OTC desk](/otc) settles by bank transfer." },
          { h2: "Which crypto can you buy by Interac at Ooble" },
          { p: `Ooble offers USDC, a stablecoin backed by the US dollar. ${F.en.networks} ${F.en.fees}` },
          { h2: "Watch out for suspicious payment requests" },
          { p: "If someone asks you to buy crypto to “pay a fine”, “release a parcel” or “recover an investment”, it's a scam. Only buy for yourself, to a wallet you own. Read our article on [crypto scams](/apprendre/arnaques-crypto)." },
        ],
        faq: [
          { q: "Can you buy crypto with Interac e-Transfer?", a: "Yes. At Ooble you pay for USDC by Interac e-Transfer to interac@ooble.ca, with the exact amount and the order reference." },
          { q: "Do I need a security question for the transfer?", a: "No. interac@ooble.ca uses Autodeposit. If your bank asks for one, the recipient address is probably mistyped." },
          { q: "Can someone else pay for me?", a: "No. The law requires us to know who pays: the transfer must come from a bank account in your name. A payment from someone else is refunded to its sender." },
        ],
      },
    },
  },
  /* ------------------------------------------------------------------ */
  {
    slug: "acheter-usdc-quebec",
    topic: "buy",
    minutes: 4,
    published: D,
    updated: D,
    related: ["acheter-usdc-canada", "crypto-legal-canada", "acheter-crypto-interac"],
    copy: {
      fr: {
        title: "Acheter des USDC au Québec",
        seoTitle: "Acheter des USDC au Québec, en français, par Interac",
        description: "Acheter des USDC au Québec avec une entreprise québécoise inscrite au CANAFE et titulaire d'un permis de Revenu Québec : paiement Interac, service en français.",
        lead: "Au Québec, acheter de la crypto, c'est aussi se poser une question simple : à qui est-ce que j'envoie mon argent ? Ooble est une entreprise de Québec, qui sert ses clients en français et en anglais, et qui détient les autorisations exigées pour échanger des dollars contre des USDC.",
        body: [
          { h2: "Une entreprise d'ici, inscrite et autorisée" },
          { p: F.fr.canafe },
          { p: "Ces numéros sont publics : vous pouvez vérifier l'inscription d'Ooble dans le registre du CANAFE." },
          { h2: "Payer en dollars canadiens, par Interac" },
          { p: "Pas besoin de carte de crédit ni de virement international : vous payez depuis l'application de votre banque ou de votre caisse, par virement Interac." },
          { steps: BUY_STEPS.fr },
          { h2: "Frais et limites" },
          { p: `${F.fr.fees} ${F.fr.limits}` },
          { h2: "La vérification d'identité" },
          { p: F.fr.kyc },
          { h2: "Une équipe qui répond en français" },
          { p: "Une question sur un ordre, un virement ou votre compte ? Écrivez-nous dans l'application ou par la page [Nous joindre](/contact) : l'équipe répond en français et en anglais." },
        ],
        faq: [
          { q: "Ooble est-elle une entreprise québécoise ?", a: "Oui. Ooble Technologies inc. est établie à Québec, au 301-8580 avenue Lespérance." },
          { q: "Ooble a-t-elle un permis au Québec ?", a: "Oui. Ooble détient le permis d'entreprise de services monétaires n° 23187 délivré par Revenu Québec, en plus de son inscription auprès du CANAFE (N300001729)." },
          { q: "Peut-on payer depuis une caisse Desjardins ?", a: "Oui, comme depuis toute banque canadienne qui permet les virements Interac, à condition que le compte soit à votre nom." },
        ],
      },
      en: {
        title: "Buying USDC in Quebec",
        seoTitle: "Buy USDC in Quebec with Interac e-Transfer",
        description: "Buy USDC in Quebec from a Quebec company registered with FINTRAC and licensed by Revenu Québec: Interac e-Transfer payments, service in English and French.",
        lead: "In Quebec, buying crypto also means asking a simple question: who am I sending my money to? Ooble is a Quebec City company that serves its customers in English and French, and holds the authorizations required to exchange dollars for USDC.",
        body: [
          { h2: "A local business, registered and licensed" },
          { p: F.en.canafe },
          { p: "These numbers are public: you can check Ooble's registration in FINTRAC's registry." },
          { h2: "Pay in Canadian dollars, by Interac" },
          { p: "No credit card or international wire needed: you pay from your bank or credit union app by Interac e-Transfer." },
          { steps: BUY_STEPS.en },
          { h2: "Fees and limits" },
          { p: `${F.en.fees} ${F.en.limits}` },
          { h2: "Identity verification" },
          { p: F.en.kyc },
          { h2: "A team that answers" },
          { p: "A question about an order, a transfer or your account? Message us in the app or through the [Contact](/contact) page: the team answers in English and French." },
        ],
        faq: [
          { q: "Is Ooble a Quebec company?", a: "Yes. Ooble Technologies Inc. is based in Quebec City, at 301-8580 avenue Lespérance." },
          { q: "Does Ooble hold a licence in Quebec?", a: "Yes. Ooble holds money services business licence no. 23187 from Revenu Québec, in addition to its FINTRAC registration (N300001729)." },
          { q: "Can I pay from a Desjardins account?", a: "Yes, like from any Canadian bank that supports Interac e-Transfer, as long as the account is in your name." },
        ],
      },
    },
  },
  /* ------------------------------------------------------------------ */
  {
    slug: "usdc-c-est-quoi",
    topic: "learn",
    minutes: 5,
    published: D,
    updated: D,
    related: ["usdc-ou-usdt", "acheter-usdc-canada", "quel-reseau-choisir-usdc"],
    copy: {
      fr: {
        title: "C'est quoi l'USDC ? La cryptomonnaie stable expliquée simplement",
        seoTitle: "C'est quoi l'USDC ? La crypto stable expliquée",
        description: "L'USDC (USD Coin) est une cryptomonnaie stable dont la valeur suit le dollar américain. À quoi elle sert, comment elle garde sa valeur et comment en acheter au Canada.",
        lead: "La plupart des cryptomonnaies montent et descendent sans arrêt. L'USDC est conçue pour faire l'inverse : rester à environ 1 dollar américain. C'est ce qui en fait un outil pratique pour envoyer, recevoir ou garder de l'argent sur la blockchain.",
        body: [
          { h2: "Une « cryptomonnaie stable »" },
          { p: "L'USDC (USD Coin) fait partie des cryptomonnaies stables, ou stablecoins. Un USDC vaut environ un dollar américain. Elle est émise par la société Circle, qui indique détenir des réserves en dollars et en actifs à court terme équivalentes aux USDC en circulation, et en publie régulièrement le détail." },
          { h2: "À quoi sert l'USDC" },
          { ul: [
            "**Envoyer de l'argent** n'importe où dans le monde, à toute heure, en quelques secondes ou minutes selon le réseau.",
            "**Garder une valeur en dollars américains** sur la blockchain, sans la volatilité des autres cryptomonnaies.",
            "**Payer ou être payé** par des personnes ou des entreprises qui acceptent l'USDC.",
            "**Passer d'une application crypto à une autre** sans revenir aux dollars canadiens.",
          ] },
          { h2: "Sur quelles blockchains existe l'USDC" },
          { p: `L'USDC existe sur plusieurs blockchains. ${F.fr.networks} Chaque réseau a ses propres adresses : un USDC sur Solana n'est pas au même endroit qu'un USDC sur Polygon. Notre article [Quel réseau choisir](/apprendre/quel-reseau-choisir-usdc) explique comment choisir.` },
          { h2: "Les risques à connaître" },
          { p: "Stable ne veut pas dire sans risque. La valeur de l'USDC dépend de la confiance dans son émetteur et dans ses réserves. Une transaction sur la blockchain ne s'annule pas, et une erreur d'adresse ou de réseau peut faire perdre les fonds. Enfin, l'USDC suit le dollar américain : par rapport au dollar canadien, sa valeur varie avec le taux de change." },
          { h2: "Comment acheter des USDC au Canada" },
          { p: "Avec Ooble, vous payez en dollars canadiens par virement Interac et recevez vos USDC directement dans votre wallet. Tout est expliqué dans notre guide [Acheter des USDC au Canada](/apprendre/acheter-usdc-canada)." },
        ],
        faq: [
          { q: "Combien vaut un USDC ?", a: "Environ un dollar américain. En dollars canadiens, sa valeur suit donc le taux de change entre le dollar américain et le dollar canadien." },
          { q: "Qui émet l'USDC ?", a: "La société Circle, qui indique détenir des réserves équivalentes aux USDC en circulation et en publie régulièrement le détail." },
          { q: "L'USDC est-elle un placement ?", a: "L'USDC est conçue pour garder une valeur stable en dollars américains, pas pour prendre de la valeur. Ce n'est pas un placement qui rapporte." },
        ],
      },
      en: {
        title: "What Is USDC? The Stablecoin Explained Simply",
        seoTitle: "What Is USDC? The Stablecoin Explained Simply",
        description: "USDC (USD Coin) is a stablecoin whose value tracks the US dollar. What it's for, how it holds its value, and how to buy it in Canada.",
        lead: "Most cryptocurrencies go up and down all the time. USDC is designed to do the opposite: stay at about one US dollar. That makes it a practical tool to send, receive or hold money on the blockchain.",
        body: [
          { h2: "A “stablecoin”" },
          { p: "USDC (USD Coin) is a stablecoin. One USDC is worth about one US dollar. It's issued by Circle, which states that it holds reserves in dollars and short-term assets equal to the USDC in circulation, and publishes the details regularly." },
          { h2: "What USDC is for" },
          { ul: [
            "**Sending money** anywhere in the world, at any hour, in seconds or minutes depending on the network.",
            "**Holding value in US dollars** on the blockchain, without the volatility of other cryptocurrencies.",
            "**Paying or getting paid** by people or businesses that accept USDC.",
            "**Moving between crypto apps** without going back to Canadian dollars.",
          ] },
          { h2: "Which blockchains USDC lives on" },
          { p: `USDC exists on several blockchains. ${F.en.networks} Each network has its own addresses: USDC on Solana isn't in the same place as USDC on Polygon. Our article [Which network to choose](/apprendre/quel-reseau-choisir-usdc) explains how to pick.` },
          { h2: "Risks to know" },
          { p: "Stable doesn't mean risk-free. USDC's value depends on trust in its issuer and its reserves. A blockchain transaction can't be reversed, and a wrong address or network can lose the funds. Finally, USDC tracks the US dollar: against the Canadian dollar, its value moves with the exchange rate." },
          { h2: "How to buy USDC in Canada" },
          { p: "With Ooble you pay in Canadian dollars by Interac e-Transfer and receive USDC straight in your wallet. It's all in our guide [How to buy USDC in Canada](/apprendre/acheter-usdc-canada)." },
        ],
        faq: [
          { q: "How much is one USDC worth?", a: "About one US dollar. In Canadian dollars, its value follows the USD/CAD exchange rate." },
          { q: "Who issues USDC?", a: "Circle, which states that it holds reserves equal to the USDC in circulation and publishes the details regularly." },
          { q: "Is USDC an investment?", a: "USDC is designed to keep a stable value in US dollars, not to grow. It isn't an investment that earns a return." },
        ],
      },
    },
  },
  /* ------------------------------------------------------------------ */
  {
    slug: "usdc-ou-usdt",
    topic: "learn",
    minutes: 4,
    published: D,
    updated: D,
    related: ["usdc-c-est-quoi", "acheter-usdc-canada", "crypto-legal-canada"],
    copy: {
      fr: {
        title: "USDC ou USDT : quelle différence ?",
        seoTitle: "USDC ou USDT : quelle différence au Canada ?",
        description: "USDC et USDT sont deux cryptomonnaies stables adossées au dollar américain. Émetteur, réserves, disponibilité au Canada : ce qui les distingue.",
        lead: "L'USDC et l'USDT (Tether) ont le même objectif : valoir un dollar américain. Ce sont pourtant deux produits différents, émis par deux sociétés différentes, et ils n'ont pas le même statut au Canada.",
        body: [
          { h2: "Ce qu'elles ont en commun" },
          { p: "Les deux sont des cryptomonnaies stables : un jeton vaut environ un dollar américain, et l'émetteur dit détenir des réserves pour le garantir. Les deux existent sur plusieurs blockchains et servent surtout à envoyer de l'argent ou à garder une valeur en dollars américains." },
          { h2: "Ce qui les distingue" },
          { ul: [
            "**L'émetteur** : l'USDC est émise par Circle, une société américaine ; l'USDT par Tether.",
            "**La transparence des réserves** : Circle publie régulièrement le détail de ses réserves, vérifié par un cabinet externe.",
            "**Le cadre canadien** : en 2023, les Autorités canadiennes en valeurs mobilières ont encadré l'offre de cryptomonnaies stables par les plateformes, et plusieurs plateformes canadiennes ont alors retiré l'USDT.",
          ] },
          { h2: "Pourquoi Ooble propose l'USDC" },
          { p: `Ooble a choisi de proposer l'USDC. ${F.fr.networks} ${F.fr.custody}` },
          { h2: "J'ai des USDT : que faire ?" },
          { p: "Ooble n'achète pas d'USDT. Si vous voulez vendre contre des dollars canadiens, il faut des USDC, envoyés sur un des quatre réseaux ouverts. Voyez comment [convertir des USDC en dollars canadiens](/apprendre/vendre-usdc-dollars-canadiens)." },
        ],
        faq: [
          { q: "L'USDC et l'USDT valent-ils la même chose ?", a: "Les deux visent un dollar américain par jeton. Ce sont toutefois deux produits distincts, émis par deux sociétés différentes." },
          { q: "Ooble accepte-t-elle l'USDT ?", a: "Non. Ooble achète et vend uniquement des USDC, sur BNB Chain, Polygon, Solana et Avalanche." },
        ],
      },
      en: {
        title: "USDC vs USDT: What's the Difference?",
        seoTitle: "USDC vs USDT: What's the Difference in Canada?",
        description: "USDC and USDT are two stablecoins backed by the US dollar. Issuer, reserves, availability in Canada: what sets them apart.",
        lead: "USDC and USDT (Tether) share the same goal: to be worth one US dollar. They are still two different products, issued by two different companies, and they don't have the same status in Canada.",
        body: [
          { h2: "What they have in common" },
          { p: "Both are stablecoins: one token is worth about one US dollar, and the issuer says it holds reserves to back it. Both exist on several blockchains and are mostly used to send money or hold value in US dollars." },
          { h2: "What sets them apart" },
          { ul: [
            "**The issuer**: USDC is issued by Circle, a US company; USDT by Tether.",
            "**Reserve transparency**: Circle regularly publishes the details of its reserves, reviewed by an outside firm.",
            "**The Canadian framework**: in 2023, the Canadian Securities Administrators set rules for platforms offering stablecoins, and several Canadian platforms then removed USDT.",
          ] },
          { h2: "Why Ooble offers USDC" },
          { p: `Ooble chose to offer USDC. ${F.en.networks} ${F.en.custody}` },
          { h2: "I have USDT: what now?" },
          { p: "Ooble doesn't buy USDT. To sell for Canadian dollars you need USDC, sent on one of the four open networks. See how to [convert USDC to Canadian dollars](/apprendre/vendre-usdc-dollars-canadiens)." },
        ],
        faq: [
          { q: "Are USDC and USDT worth the same?", a: "Both aim for one US dollar per token. They are still two separate products, issued by two different companies." },
          { q: "Does Ooble accept USDT?", a: "No. Ooble buys and sells only USDC, on BNB Chain, Polygon, Solana and Avalanche." },
        ],
      },
    },
  },
  /* ------------------------------------------------------------------ */
  {
    slug: "quel-reseau-choisir-usdc",
    topic: "networks",
    minutes: 5,
    published: D,
    updated: D,
    related: ["acheter-usdc-solana", "acheter-usdc-polygon", "adresse-wallet-erreurs"],
    copy: {
      fr: {
        title: "Quel réseau choisir pour ses USDC ?",
        seoTitle: "Quel réseau choisir pour ses USDC : BNB, Polygon, Solana…",
        description: "BNB Chain, Polygon, Solana ou Avalanche : comment choisir le réseau pour recevoir vos USDC, reconnaître une adresse et éviter de perdre vos fonds.",
        lead: "Quand vous achetez des USDC, on vous demande un réseau. Ce n'est pas un détail : le réseau détermine où arrivent vos USDC. La règle tient en une phrase : choisissez le réseau de votre wallet.",
        body: [
          { h2: "La règle d'or" },
          { p: "Un USDC sur Solana et un USDC sur Polygon valent la même chose, mais ils ne vivent pas sur la même blockchain. Si vous envoyez sur un réseau que votre wallet ne surveille pas, les fonds peuvent être perdus définitivement. Avant de commander, regardez sur quel réseau votre wallet ou votre application attend des USDC." },
          { h2: "Les quatre réseaux d'Ooble" },
          { ul: [
            "**[BNB Chain](/apprendre/acheter-usdc-bnb-chain)** (BEP20) : adresse qui commence par 0x.",
            "**[Polygon](/apprendre/acheter-usdc-polygon)** : adresse qui commence par 0x.",
            "**[Solana](/apprendre/acheter-usdc-solana)** : adresse sans préfixe, une suite de lettres et de chiffres.",
            "**[Avalanche](/apprendre/acheter-usdc-avalanche)** (C-Chain) : adresse qui commence par 0x.",
          ] },
          { note: "Attention : une adresse en 0x fonctionne sur BNB Chain, Polygon et Avalanche. L'adresse seule ne dit donc pas le réseau. C'est à vous de choisir le bon dans Ooble." },
          { h2: "Comment décider" },
          { steps: [
            "Si quelqu'un vous demande des USDC, demandez-lui sur quel réseau il veut les recevoir.",
            "Si vous utilisez votre propre wallet, ouvrez-le et regardez quel réseau est affiché pour l'USDC.",
            "Si vous hésitez, faites d'abord un petit ordre, puis vérifiez la réception avant d'envoyer plus.",
          ] },
          { h2: "Et les autres réseaux ?" },
          { p: "Ooble n'envoie pas d'USDC sur Ethereum ni sur Tron. Les réseaux ouverts s'affichent toujours au moment de passer l'ordre." },
        ],
        faq: [
          { q: "Quel est le meilleur réseau pour les USDC ?", a: "Celui que votre wallet ou votre destinataire utilise. Les quatre réseaux d'Ooble transportent le même USDC ; ce qui compte, c'est que l'adresse et le réseau correspondent." },
          { q: "Peut-on récupérer des USDC envoyés sur le mauvais réseau ?", a: "Pas toujours. Une transaction blockchain ne s'annule pas. Selon le wallet, une récupération est parfois possible, mais rien n'est garanti." },
        ],
      },
      en: {
        title: "Which Network Should You Choose for USDC?",
        seoTitle: "Which Network for USDC: BNB Chain, Polygon, Solana…",
        description: "BNB Chain, Polygon, Solana or Avalanche: how to choose the network to receive your USDC, recognize an address and avoid losing your funds.",
        lead: "When you buy USDC, you're asked to pick a network. It's not a detail: the network decides where your USDC lands. The rule fits in one sentence: choose your wallet's network.",
        body: [
          { h2: "The golden rule" },
          { p: "USDC on Solana and USDC on Polygon are worth the same, but they don't live on the same blockchain. If you send on a network your wallet doesn't watch, the funds can be lost for good. Before ordering, check which network your wallet or app expects USDC on." },
          { h2: "Ooble's four networks" },
          { ul: [
            "**[BNB Chain](/apprendre/acheter-usdc-bnb-chain)** (BEP20): address starting with 0x.",
            "**[Polygon](/apprendre/acheter-usdc-polygon)**: address starting with 0x.",
            "**[Solana](/apprendre/acheter-usdc-solana)**: no prefix, a string of letters and digits.",
            "**[Avalanche](/apprendre/acheter-usdc-avalanche)** (C-Chain): address starting with 0x.",
          ] },
          { note: "Careful: a 0x address works on BNB Chain, Polygon and Avalanche. The address alone doesn't tell you the network. You have to pick the right one in Ooble." },
          { h2: "How to decide" },
          { steps: [
            "If someone is asking you for USDC, ask them which network they want to receive it on.",
            "If you use your own wallet, open it and check which network is shown for USDC.",
            "If in doubt, place a small order first, check that it arrived, then send more.",
          ] },
          { h2: "What about other networks?" },
          { p: "Ooble doesn't send USDC on Ethereum or Tron. Open networks are always shown when you place an order." },
        ],
        faq: [
          { q: "What's the best network for USDC?", a: "The one your wallet or recipient uses. Ooble's four networks carry the same USDC; what matters is that the address and network match." },
          { q: "Can USDC sent on the wrong network be recovered?", a: "Not always. A blockchain transaction can't be reversed. Depending on the wallet, recovery is sometimes possible, but nothing is guaranteed." },
        ],
      },
    },
  },
  /* ------------------------------------------------------------------ */
  netArticle(
    "acheter-usdc-solana",
    "Solana",
    {
      intro: "Solana est une blockchain rapide, aux frais de transaction très bas, très utilisée pour l'USDC. Voici comment y recevoir des USDC achetés en dollars canadiens.",
      why: "Les transactions sur Solana se confirment en quelques secondes et coûtent généralement une fraction de cent. C'est un bon choix si votre wallet ou la personne à qui vous envoyez utilise déjà Solana.",
      addr: "Une adresse Solana n'a pas de préfixe : c'est une suite d'environ 32 à 44 lettres et chiffres. Elle ne commence jamais par 0x. Si votre adresse commence par 0x, ce n'est pas une adresse Solana.",
      wallets: "Les wallets qui gèrent Solana, comme Phantom ou Solflare, affichent votre adresse Solana dans leur écran « Recevoir ». Copiez-la depuis cet écran, en vérifiant que le réseau indiqué est bien Solana.",
    },
    {
      intro: "Solana is a fast blockchain with very low transaction fees, widely used for USDC. Here's how to receive USDC there, bought with Canadian dollars.",
      why: "Solana transactions confirm in seconds and usually cost a fraction of a cent. It's a good choice if your wallet, or the person you're sending to, already uses Solana.",
      addr: "A Solana address has no prefix: it's a string of about 32 to 44 letters and digits. It never starts with 0x. If your address starts with 0x, it isn't a Solana address.",
      wallets: "Wallets that support Solana, such as Phantom or Solflare, show your Solana address on their “Receive” screen. Copy it from there, checking that the network shown is Solana.",
    },
  ),
  netArticle(
    "acheter-usdc-polygon",
    "Polygon",
    {
      intro: "Polygon est un réseau compatible avec Ethereum, aux frais bas, qui accueille l'USDC. Voici comment y recevoir des USDC achetés en dollars canadiens.",
      why: "Polygon utilise les mêmes adresses et les mêmes wallets qu'Ethereum, avec des frais bien plus faibles. Beaucoup d'applications et de wallets le proposent par défaut.",
      addr: "Une adresse Polygon commence par 0x, suivi de 40 caractères (chiffres et lettres de a à f). La même adresse en 0x existe aussi sur BNB Chain et Avalanche : c'est le réseau choisi dans Ooble qui décide où arrivent vos USDC.",
      wallets: "Les wallets compatibles Ethereum, comme MetaMask, Rabby ou Trust Wallet, gèrent Polygon. Vérifiez que le réseau Polygon est bien ajouté et sélectionné avant de copier votre adresse.",
    },
    {
      intro: "Polygon is an Ethereum-compatible network with low fees that supports USDC. Here's how to receive USDC there, bought with Canadian dollars.",
      why: "Polygon uses the same addresses and wallets as Ethereum, with much lower fees. Many apps and wallets offer it by default.",
      addr: "A Polygon address starts with 0x followed by 40 characters (digits and the letters a to f). The same 0x address also exists on BNB Chain and Avalanche: the network you pick in Ooble decides where your USDC arrives.",
      wallets: "Ethereum-compatible wallets such as MetaMask, Rabby or Trust Wallet support Polygon. Make sure the Polygon network is added and selected before copying your address.",
    },
  ),
  netArticle(
    "acheter-usdc-bnb-chain",
    "BNB Chain",
    {
      intro: "BNB Chain (jetons BEP20) est un réseau compatible avec Ethereum, aux frais bas, sur lequel circule l'USDC. Voici comment y recevoir des USDC achetés en dollars canadiens.",
      why: "BNB Chain est rapide et peu coûteux, et beaucoup d'applications l'utilisent. Si votre destinataire demande des USDC « BEP20 », c'est ce réseau qu'il faut choisir.",
      addr: "Une adresse BNB Chain commence par 0x, suivi de 40 caractères. La même adresse existe aussi sur Polygon et Avalanche : choisissez bien BNB Chain dans Ooble si c'est ce réseau que votre wallet attend.",
      wallets: "Les wallets compatibles Ethereum, comme MetaMask ou Trust Wallet, gèrent BNB Chain. Sélectionnez le réseau BNB Chain avant de copier votre adresse.",
    },
    {
      intro: "BNB Chain (BEP20 tokens) is an Ethereum-compatible network with low fees that carries USDC. Here's how to receive USDC there, bought with Canadian dollars.",
      why: "BNB Chain is fast and cheap, and many apps use it. If your recipient asks for “BEP20” USDC, this is the network to pick.",
      addr: "A BNB Chain address starts with 0x followed by 40 characters. The same address also exists on Polygon and Avalanche: pick BNB Chain in Ooble if that's the network your wallet expects.",
      wallets: "Ethereum-compatible wallets such as MetaMask or Trust Wallet support BNB Chain. Select the BNB Chain network before copying your address.",
    },
  ),
  netArticle(
    "acheter-usdc-avalanche",
    "Avalanche",
    {
      intro: "Avalanche (C-Chain) est une blockchain rapide, compatible avec Ethereum, qui accueille l'USDC. Voici comment y recevoir des USDC achetés en dollars canadiens.",
      why: "Les transactions sur la C-Chain d'Avalanche se confirment en quelques secondes, avec des frais faibles. Choisissez ce réseau si votre wallet ou votre application utilise Avalanche.",
      addr: "Une adresse Avalanche C-Chain commence par 0x, suivi de 40 caractères. Attention : Avalanche a aussi d'autres chaînes (X-Chain, P-Chain) dont les adresses ne commencent pas par 0x. Ooble envoie uniquement sur la C-Chain.",
      wallets: "Core, le wallet d'Avalanche, ainsi que les wallets compatibles Ethereum comme MetaMask, gèrent la C-Chain. Vérifiez que le réseau Avalanche C-Chain est sélectionné avant de copier l'adresse.",
    },
    {
      intro: "Avalanche (C-Chain) is a fast, Ethereum-compatible blockchain that supports USDC. Here's how to receive USDC there, bought with Canadian dollars.",
      why: "Transactions on Avalanche's C-Chain confirm in seconds, with low fees. Pick this network if your wallet or app uses Avalanche.",
      addr: "An Avalanche C-Chain address starts with 0x followed by 40 characters. Careful: Avalanche also has other chains (X-Chain, P-Chain) whose addresses don't start with 0x. Ooble only sends on the C-Chain.",
      wallets: "Core, Avalanche's wallet, and Ethereum-compatible wallets such as MetaMask support the C-Chain. Make sure Avalanche C-Chain is selected before copying the address.",
    },
  ),
  /* ------------------------------------------------------------------ */
  {
    slug: "vendre-usdc-dollars-canadiens",
    topic: "buy",
    minutes: 5,
    published: D,
    updated: D,
    related: ["acheter-usdc-canada", "quel-reseau-choisir-usdc", "acheter-crypto-interac"],
    copy: {
      fr: {
        title: "Convertir des USDC en dollars canadiens",
        seoTitle: "Convertir des USDC en dollars canadiens, par Interac",
        description: "Vendre vos USDC contre des dollars canadiens reçus par virement Interac : les étapes, le réseau, le montant exact à envoyer et les délais.",
        lead: "Vous avez des USDC et voulez des dollars canadiens dans votre compte bancaire ? Avec Ooble, vous envoyez vos USDC et recevez un virement Interac au courriel de votre compte.",
        body: [
          { h2: "Les étapes" },
          { steps: [
            "Connectez-vous et choisissez « Vendre ». Entrez le montant : les dollars que vous recevrez s'affichent avant de valider.",
            "Vérifiez le courriel Interac où partiront vos dollars : c'est celui de votre compte, à votre nom.",
            "Choisissez le réseau, puis connectez le wallet d'où partent vos USDC, ou collez son adresse.",
            "Envoyez le montant exact d'USDC à l'adresse de dépôt affichée, sur le réseau choisi, puis cliquez sur « J'ai envoyé mes USDC ».",
            "Dès que la blockchain confirme la réception, nous vous versons les dollars par virement Interac.",
          ] },
          { h2: "Envoyer depuis une autre plateforme" },
          { p: "C'est possible. Une plateforme envoie depuis sa propre adresse, pas depuis la vôtre : votre vente est alors vérifiée par notre équipe avant le virement, aux heures d'ouverture. Les plateformes retirent souvent des frais de retrait : le montant qui arrive à notre adresse doit être le montant exact de l'ordre." },
          { note: "Envoyez sur le même réseau que celui de l'ordre. Un envoi sur un autre réseau peut être perdu définitivement." },
          { h2: "Frais et limites" },
          { p: `${F.fr.fees} Chaque ordre est de 100 $ minimum ; les ventes sont comptées à part des achats. Pour 10 000 $ et plus, le [bureau OTC](/otc) règle par virement bancaire.` },
          { h2: "Où arrive l'argent" },
          { p: "Par virement Interac, au courriel de votre compte Ooble, au nom de votre compte vérifié. Pour votre sécurité, ce courriel ne se change pas d'une vente à l'autre." },
        ],
        faq: [
          { q: "Peut-on vendre des USDC contre des dollars canadiens ?", a: "Oui. Avec Ooble, vous envoyez vos USDC sur BNB Chain, Polygon, Solana ou Avalanche et recevez des dollars canadiens par virement Interac." },
          { q: "Combien de temps pour recevoir les dollars ?", a: "Le virement Interac part dès que la blockchain confirme la réception de vos USDC. Une vente envoyée depuis une autre plateforme est d'abord vérifiée par l'équipe, aux heures d'ouverture." },
        ],
      },
      en: {
        title: "Convert USDC to Canadian Dollars",
        seoTitle: "Convert USDC to Canadian Dollars by Interac e-Transfer",
        description: "Sell your USDC for Canadian dollars received by Interac e-Transfer: the steps, the network, the exact amount to send, and timing.",
        lead: "You have USDC and want Canadian dollars in your bank account? With Ooble, you send your USDC and receive an Interac e-Transfer at your account email.",
        body: [
          { h2: "The steps" },
          { steps: [
            "Sign in and choose “Sell”. Enter the amount: the dollars you'll receive are shown before you confirm.",
            "Check the Interac email your dollars will go to: it's your account's, in your name.",
            "Pick the network, then connect the wallet your USDC leaves from, or paste its address.",
            "Send the exact amount of USDC to the deposit address shown, on the chosen network, then click “I've sent my USDC”.",
            "As soon as the blockchain confirms receipt, we send your dollars by Interac e-Transfer.",
          ] },
          { h2: "Sending from another platform" },
          { p: "You can. A platform sends from its own address, not yours: your sale is then reviewed by our team before the transfer, during business hours. Platforms often deduct withdrawal fees: the amount that reaches our address must be the exact order amount." },
          { note: "Send on the same network as the order. Sending on another network can lose the funds for good." },
          { h2: "Fees and limits" },
          { p: `${F.en.fees} Each order is at least $100; sales are counted separately from purchases. For $10,000 and more, the [OTC desk](/otc) settles by bank transfer.` },
          { h2: "Where the money goes" },
          { p: "By Interac e-Transfer, to your Ooble account email, in the name of your verified account. For your security, this email doesn't change from one sale to the next." },
        ],
        faq: [
          { q: "Can you sell USDC for Canadian dollars?", a: "Yes. With Ooble, you send your USDC on BNB Chain, Polygon, Solana or Avalanche and receive Canadian dollars by Interac e-Transfer." },
          { q: "How long until I get the dollars?", a: "The Interac e-Transfer goes out as soon as the blockchain confirms your USDC arrived. A sale sent from another platform is first reviewed by the team, during business hours." },
        ],
      },
    },
  },
  /* ------------------------------------------------------------------ */
  {
    slug: "crypto-legal-canada",
    topic: "safety",
    minutes: 4,
    published: D,
    updated: D,
    related: ["acheter-usdc-quebec", "arnaques-crypto", "acheter-usdc-canada"],
    copy: {
      fr: {
        title: "Acheter de la crypto au Canada : est-ce légal ?",
        seoTitle: "Acheter de la crypto au Canada : est-ce légal ?",
        description: "Oui, acheter de la crypto est légal au Canada. Ce que la loi exige des plateformes (inscription au CANAFE, vérification d'identité) et comment vérifier une plateforme.",
        lead: "Oui : au Canada, il est légal d'acheter, de détenir et de vendre des cryptomonnaies. En revanche, les entreprises qui les échangent contre des dollars doivent respecter des règles précises. Les connaître aide à choisir une plateforme sérieuse.",
        body: [
          { h2: "Ce que la loi exige des plateformes" },
          { p: "Les entreprises qui échangent des cryptomonnaies contre des dollars sont des entreprises de services monétaires. Elles doivent s'inscrire auprès du CANAFE (Centre d'analyse des opérations et déclarations financières du Canada), vérifier l'identité de leurs clients, conserver des dossiers et déclarer certaines opérations." },
          { p: "C'est pour cela que toute plateforme sérieuse vous demande une pièce d'identité avant votre premier achat. Une plateforme qui ne demande rien doit vous mettre en garde." },
          { h2: "Au Québec" },
          { p: "Au Québec, les entreprises de services monétaires doivent aussi détenir un permis de Revenu Québec." },
          { h2: "Comment vérifier une plateforme" },
          { steps: [
            "Cherchez son numéro d'inscription au CANAFE sur son site.",
            "Vérifiez ce numéro dans le registre public des entreprises de services monétaires du CANAFE.",
            "Au Québec, vérifiez aussi son permis auprès de Revenu Québec.",
          ] },
          { h2: "Ooble" },
          { p: `${F.fr.canafe} ${F.fr.custody}` },
          { h2: "Et les impôts ?" },
          { p: "Au Canada, les gains réalisés sur les cryptomonnaies peuvent être imposables. Les règles dépendent de votre situation : gardez une trace de vos achats et de vos ventes, et parlez-en à un fiscaliste au besoin." },
        ],
        faq: [
          { q: "Est-il légal d'acheter de la crypto au Canada ?", a: "Oui. Acheter, détenir et vendre des cryptomonnaies est légal au Canada. Les plateformes qui les échangent contre des dollars doivent être inscrites auprès du CANAFE." },
          { q: "Pourquoi faut-il vérifier son identité ?", a: "Parce que la loi oblige les entreprises de services monétaires à connaître leurs clients avant toute opération." },
          { q: "Ooble est-elle inscrite au CANAFE ?", a: "Oui, sous le numéro N300001729. Au Québec, Ooble détient aussi le permis d'entreprise de services monétaires n° 23187 de Revenu Québec." },
        ],
      },
      en: {
        title: "Is It Legal to Buy Crypto in Canada?",
        seoTitle: "Is It Legal to Buy Crypto in Canada?",
        description: "Yes, buying crypto is legal in Canada. What the law requires from platforms (FINTRAC registration, identity checks) and how to check a platform.",
        lead: "Yes: in Canada it's legal to buy, hold and sell cryptocurrencies. Businesses that exchange them for dollars, however, must follow specific rules. Knowing them helps you pick a trustworthy platform.",
        body: [
          { h2: "What the law requires from platforms" },
          { p: "Businesses that exchange cryptocurrencies for dollars are money services businesses. They must register with FINTRAC (the Financial Transactions and Reports Analysis Centre of Canada), verify their customers' identity, keep records and report certain transactions." },
          { p: "That's why every serious platform asks for ID before your first purchase. A platform that asks for nothing should make you wary." },
          { h2: "In Quebec" },
          { p: "In Quebec, money services businesses must also hold a licence from Revenu Québec." },
          { h2: "How to check a platform" },
          { steps: [
            "Look for its FINTRAC registration number on its website.",
            "Check that number in FINTRAC's public registry of money services businesses.",
            "In Quebec, also check its licence with Revenu Québec.",
          ] },
          { h2: "Ooble" },
          { p: `${F.en.canafe} ${F.en.custody}` },
          { h2: "What about taxes?" },
          { p: "In Canada, gains on cryptocurrencies can be taxable. The rules depend on your situation: keep a record of your purchases and sales, and talk to a tax professional if needed." },
        ],
        faq: [
          { q: "Is it legal to buy crypto in Canada?", a: "Yes. Buying, holding and selling cryptocurrencies is legal in Canada. Platforms that exchange them for dollars must be registered with FINTRAC." },
          { q: "Why do I have to verify my identity?", a: "Because the law requires money services businesses to know their customers before any transaction." },
          { q: "Is Ooble registered with FINTRAC?", a: "Yes, under number N300001729. In Quebec, Ooble also holds money services business licence no. 23187 from Revenu Québec." },
        ],
      },
    },
  },
  /* ------------------------------------------------------------------ */
  {
    slug: "arnaques-crypto",
    topic: "safety",
    minutes: 5,
    published: D,
    updated: D,
    related: ["crypto-legal-canada", "adresse-wallet-erreurs", "acheter-crypto-interac"],
    copy: {
      fr: {
        title: "Arnaques crypto : comment les reconnaître",
        seoTitle: "Arnaques crypto au Canada : les signes à reconnaître",
        description: "Phrase secrète demandée, rendement garanti, urgence, faux agents : les signes d'une arnaque crypto et les bons réflexes pour protéger votre argent.",
        lead: "Les fraudeurs aiment la crypto parce qu'un envoi ne s'annule pas. Heureusement, les arnaques se ressemblent presque toutes. Voici les signes qui doivent vous arrêter.",
        body: [
          { h2: "Les signes qui ne trompent pas" },
          { ul: [
            "**On vous demande votre phrase secrète** (ou phrase de récupération, ou clé privée). Personne n'en a besoin pour vous aider. Celui qui l'a peut vider votre wallet.",
            "**On vous promet un rendement garanti**, sans risque, ou de « doubler » votre argent.",
            "**On vous presse** : « l'offre finit ce soir », « votre compte sera bloqué », « payez maintenant ».",
            "**On vous demande de payer en crypto** une amende, des impôts, un colis ou des frais de « déblocage ». Aucune administration ne se fait payer en crypto.",
            "**Un inconnu rencontré en ligne** (site de rencontre, réseau social, faux conseiller) vous guide pour acheter et envoyer de la crypto.",
          ] },
          { h2: "Les bons réflexes" },
          { steps: [
            "N'achetez que pour vous, vers un wallet qui vous appartient.",
            "Ne partagez jamais votre phrase secrète, ni un code reçu par courriel ou par texto.",
            "Prenez le temps : une vraie offre ne disparaît pas en dix minutes.",
            "En cas de doute, arrêtez tout et parlez-en à quelqu'un de confiance, ou écrivez-nous.",
          ] },
          { h2: "Ce qu'Ooble ne vous demandera jamais" },
          { p: "Personne chez Ooble ne vous demandera votre mot de passe, un code reçu par courriel, votre phrase de récupération ou la clé privée de votre wallet. Nos courriels viennent uniquement d'adresses @ooble.ca." },
          { h2: "Si vous pensez être victime" },
          { p: "Arrêtez tout envoi. Contactez votre banque, signalez la fraude au Centre antifraude du Canada et à la police, et écrivez-nous si un ordre Ooble est en cause, avec sa référence." },
        ],
        faq: [
          { q: "Quelqu'un me demande ma phrase secrète pour m'aider : est-ce normal ?", a: "Non, jamais. Votre phrase secrète donne accès à tout votre wallet. Refusez et coupez le contact." },
          { q: "Peut-on payer une amende ou des impôts en crypto ?", a: "Non. Aucune administration canadienne ne se fait payer en cryptomonnaie. Une telle demande est une fraude." },
          { q: "Ooble peut-elle me contacter pour un code ?", a: "Non. Ooble ne vous demandera jamais un mot de passe, un code reçu par courriel ou votre phrase de récupération." },
        ],
      },
      en: {
        title: "Crypto Scams: How to Spot Them",
        seoTitle: "Crypto Scams in Canada: the Signs to Spot",
        description: "Secret phrase requests, guaranteed returns, urgency, fake agents: the signs of a crypto scam and the right reflexes to protect your money.",
        lead: "Scammers love crypto because a transfer can't be reversed. Fortunately, scams almost all look alike. Here are the signs that should stop you.",
        body: [
          { h2: "The telltale signs" },
          { ul: [
            "**You're asked for your secret phrase** (recovery phrase, seed or private key). Nobody needs it to help you. Whoever has it can empty your wallet.",
            "**You're promised guaranteed returns**, no risk, or to “double” your money.",
            "**You're rushed**: “offer ends tonight”, “your account will be locked”, “pay now”.",
            "**You're asked to pay in crypto** for a fine, taxes, a parcel or “release” fees. No government agency takes payment in crypto.",
            "**A stranger you met online** (dating site, social media, fake advisor) walks you through buying and sending crypto.",
          ] },
          { h2: "The right reflexes" },
          { steps: [
            "Only buy for yourself, to a wallet you own.",
            "Never share your secret phrase, or a code received by email or text.",
            "Take your time: a real offer doesn't vanish in ten minutes.",
            "When in doubt, stop and talk to someone you trust, or write to us.",
          ] },
          { h2: "What Ooble will never ask you" },
          { p: "No one at Ooble will ever ask for your password, a code received by email, your recovery phrase or your wallet's private key. Our emails only come from @ooble.ca addresses." },
          { h2: "If you think you've been scammed" },
          { p: "Stop sending anything. Contact your bank, report the fraud to the Canadian Anti-Fraud Centre and the police, and write to us if an Ooble order is involved, with its reference." },
        ],
        faq: [
          { q: "Someone is asking for my secret phrase to help me: is that normal?", a: "No, never. Your secret phrase gives access to your whole wallet. Refuse and cut contact." },
          { q: "Can a fine or taxes be paid in crypto?", a: "No. No Canadian government agency takes payment in cryptocurrency. Such a request is a scam." },
          { q: "Can Ooble contact me for a code?", a: "No. Ooble will never ask for a password, a code received by email or your recovery phrase." },
        ],
      },
    },
  },
  /* ------------------------------------------------------------------ */
  {
    slug: "adresse-wallet-erreurs",
    topic: "safety",
    minutes: 4,
    published: D,
    updated: D,
    related: ["quel-reseau-choisir-usdc", "arnaques-crypto", "acheter-usdc-canada"],
    copy: {
      fr: {
        title: "Adresse de wallet : les 4 erreurs qui coûtent cher",
        seoTitle: "Adresse de wallet crypto : 4 erreurs à éviter",
        description: "Taper l'adresse, se tromper de réseau, copier une adresse modifiée, envoyer vers une plateforme : les erreurs d'adresse crypto les plus courantes et comment les éviter.",
        lead: "Une transaction sur la blockchain ne s'annule pas. Une seule erreur d'adresse, et les fonds peuvent être perdus. La bonne nouvelle : quelques réflexes suffisent à l'éviter.",
        body: [
          { h2: "1. Taper l'adresse à la main" },
          { p: "Une adresse fait des dizaines de caractères : une faute de frappe est vite arrivée. Copiez-la toujours depuis l'écran « Recevoir » de votre wallet, puis collez-la." },
          { h2: "2. Se tromper de réseau" },
          { p: "Une adresse en 0x existe sur BNB Chain, Polygon et Avalanche. Si vous choisissez le mauvais réseau, vos USDC n'arrivent pas là où votre wallet regarde. Lisez [Quel réseau choisir](/apprendre/quel-reseau-choisir-usdc)." },
          { h2: "3. Ne pas vérifier l'adresse collée" },
          { p: "Certains logiciels malveillants remplacent l'adresse copiée par celle d'un fraudeur. Après avoir collé, comparez les 4 premiers et les 4 derniers caractères avec ceux affichés dans votre wallet." },
          { h2: "4. Envoyer vers une adresse qui ne vous appartient pas" },
          { p: "Chez Ooble, vous achetez pour vous, vers un wallet qui vous appartient. N'utilisez pas une adresse fournie par un inconnu qui « vous aide » : c'est le scénario classique des [arnaques crypto](/apprendre/arnaques-crypto)." },
          { h2: "Le réflexe du petit montant" },
          { p: "La première fois que vous utilisez une adresse, faites d'abord un petit ordre (100 $ minimum chez Ooble), vérifiez la réception dans votre wallet, puis envoyez le reste." },
        ],
        faq: [
          { q: "Peut-on annuler un envoi vers la mauvaise adresse ?", a: "Non. Une transaction blockchain confirmée ne s'annule pas. C'est pour cela qu'il faut vérifier l'adresse et le réseau avant de valider." },
          { q: "Comment vérifier une adresse rapidement ?", a: "Comparez les 4 premiers et les 4 derniers caractères de l'adresse collée avec ceux affichés dans votre wallet." },
        ],
      },
      en: {
        title: "Wallet Addresses: 4 Costly Mistakes",
        seoTitle: "Crypto Wallet Address: 4 Mistakes to Avoid",
        description: "Typing the address, picking the wrong network, pasting a swapped address, sending to someone else's wallet: the most common crypto address mistakes and how to avoid them.",
        lead: "A blockchain transaction can't be reversed. A single address mistake and the funds can be lost. The good news: a few reflexes are enough to avoid it.",
        body: [
          { h2: "1. Typing the address by hand" },
          { p: "An address is dozens of characters long: a typo happens fast. Always copy it from your wallet's “Receive” screen, then paste it." },
          { h2: "2. Picking the wrong network" },
          { p: "A 0x address exists on BNB Chain, Polygon and Avalanche. If you pick the wrong network, your USDC doesn't land where your wallet is looking. Read [Which network to choose](/apprendre/quel-reseau-choisir-usdc)." },
          { h2: "3. Not checking the pasted address" },
          { p: "Some malware swaps the copied address for a scammer's. After pasting, compare the first 4 and last 4 characters with the ones shown in your wallet." },
          { h2: "4. Sending to an address that isn't yours" },
          { p: "At Ooble, you buy for yourself, to a wallet you own. Don't use an address given by a stranger who is “helping” you: it's the classic [crypto scam](/apprendre/arnaques-crypto) scenario." },
          { h2: "The small-amount reflex" },
          { p: "The first time you use an address, place a small order first ($100 minimum at Ooble), check it arrived in your wallet, then send the rest." },
        ],
        faq: [
          { q: "Can a transfer to the wrong address be cancelled?", a: "No. A confirmed blockchain transaction can't be reversed. That's why you check the address and network before confirming." },
          { q: "How do I check an address quickly?", a: "Compare the first 4 and last 4 characters of the pasted address with the ones shown in your wallet." },
        ],
      },
    },
  },
];

export const articleBySlug = (slug: string) => ARTICLES.find((a) => a.slug === slug);

/** Le texte sans balisage (données structurées). */
export const plainText = (text: string) => text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1");

/** Image de couverture d'un article (public/learn), générée dans le style des miniatures Ooble. */
export const articleImage = (slug: string, lang: Lang, size: "full" | "card" | "og" = "full") =>
  `/learn/${slug}-${lang}${size === "card" ? "-800.webp" : size === "og" ? "-og.jpg" : ".webp"}`;
