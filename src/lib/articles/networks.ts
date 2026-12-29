import { BUY_STEPS, D, F, USDC_CONTRACT, type ArticleDraft, type Block } from "./shared";

/* Réseaux : comment choisir, puis une page par réseau. */

const short = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`;

const CHOOSE: ArticleDraft = {
  slug: "quel-reseau-choisir-usdc",
  topic: "networks",
  published: D,
  updated: D,
  related: ["acheter-usdc-solana", "acheter-usdc-polygon", "adresse-wallet-erreurs"],
  copy: {
    fr: {
      title: "Quel réseau choisir pour ses USDC ?",
      seoTitle: "Quel réseau choisir pour ses USDC : BNB, Polygon, Solana…",
      description: "BNB Chain, Polygon, Solana ou Avalanche : comment choisir le réseau pour recevoir vos USDC, reconnaître une adresse, ajouter le jeton dans votre wallet et éviter de perdre vos fonds.",
      lead: "Quand vous achetez des USDC, on vous demande un réseau. Ce n'est pas un détail : le réseau détermine où arrivent vos USDC, et un mauvais choix peut les rendre introuvables. La règle tient en une phrase (choisissez le réseau de votre wallet), mais la comprendre vous évitera bien des soucis.",
      summary: [
        "Un même USDC existe sur plusieurs blockchains, qui ne communiquent pas entre elles.",
        "Choisissez toujours le réseau de votre wallet, ou celui que votre destinataire demande.",
        "Une adresse 0x fonctionne sur BNB Chain, Polygon et Avalanche : l'adresse seule ne dit pas le réseau.",
        "Pour déplacer vos USDC ensuite, il vous faudra un peu du jeton du réseau (BNB, POL, SOL, AVAX).",
      ],
      body: [
        { h2: "Un réseau, c'est quoi ?" },
        { p: "Une blockchain est un grand registre public où sont inscrites toutes les transactions. Il en existe plusieurs, indépendantes les unes des autres : BNB Chain, Polygon, Solana, Avalanche… L'USDC existe sur chacune, comme une même monnaie imprimée dans plusieurs pays." },
        { p: "Un USDC sur Solana et un USDC sur Polygon valent la même chose, mais ils ne sont pas inscrits dans le même registre. Votre wallet ne regarde que les réseaux où il est réglé : si vous envoyez sur un autre réseau, il ne voit rien arriver." },

        { h2: "La règle d'or" },
        { p: "Avant de commander, regardez sur quel réseau votre wallet ou votre application attend des USDC, et choisissez **le même** dans Ooble. Si vous envoyez des USDC à quelqu'un, demandez-lui le réseau avant de lui demander l'adresse." },

        { h2: "Les quatre réseaux d'Ooble en un coup d'œil" },
        { table: {
          head: ["Réseau", "Adresse", "Jeton pour les frais", "Explorateur"],
          rows: [
            ["[BNB Chain](/apprendre/acheter-usdc-bnb-chain) (BEP20)", "0x + 40 caractères", "BNB", "BscScan"],
            ["[Polygon](/apprendre/acheter-usdc-polygon)", "0x + 40 caractères", "POL", "PolygonScan"],
            ["[Solana](/apprendre/acheter-usdc-solana)", "32 à 44 lettres et chiffres", "SOL", "Solscan"],
            ["[Avalanche](/apprendre/acheter-usdc-avalanche) (C-Chain)", "0x + 40 caractères", "AVAX", "Snowtrace"],
          ],
        } },
        { note: "Une adresse en 0x fonctionne sur BNB Chain, Polygon et Avalanche. L'adresse seule ne dit donc pas le réseau : c'est à vous de choisir le bon dans Ooble." },

        { h2: "Comment décider" },
        { steps: [
          "Si quelqu'un vous demande des USDC, demandez-lui sur quel réseau il veut les recevoir.",
          "Si vous utilisez votre propre wallet, ouvrez l'écran « Recevoir » de l'USDC : le réseau y est indiqué.",
          "Si vous voulez simplement des frais bas et des envois rapides, les quatre réseaux conviennent ; prenez celui que votre wallet gère le mieux.",
          "Si vous hésitez, faites d'abord un petit ordre (100 $), vérifiez la réception, puis envoyez plus.",
        ] },

        { h2: "Le jeton pour les frais" },
        { p: "Pour **recevoir** des USDC, vous n'avez besoin de rien. Pour les **envoyer** ensuite depuis votre wallet, chaque réseau demande des frais payés dans son propre jeton : BNB, POL, SOL ou AVAX. Ces frais sont généralement faibles, mais sans ce jeton, votre wallet refusera d'envoyer." },
        { tip: "Si vous prévoyez de déplacer vos USDC plus tard, gardez un petit montant du jeton du réseau dans le même wallet." },

        { h2: "Ajouter l'USDC dans son wallet" },
        { p: "La plupart des wallets affichent l'USDC automatiquement. Si ce n'est pas le cas, ajoutez le jeton à la main avec l'adresse de son contrat. Voici les contrats des USDC envoyés par Ooble :" },
        { table: {
          head: ["Réseau", "Contrat USDC"],
          rows: [
            ["BNB Chain", USDC_CONTRACT.bnb],
            ["Polygon", USDC_CONTRACT.polygon],
            ["Solana", USDC_CONTRACT.solana],
            ["Avalanche", USDC_CONTRACT.avalanche],
          ],
        } },
        { p: "Ne collez jamais une adresse de contrat comme adresse de réception : c'est l'adresse du jeton, pas la vôtre." },

        { h2: "Et les autres réseaux ?" },
        { p: "Ooble n'envoie pas d'USDC sur Ethereum ni sur Tron. Les réseaux ouverts s'affichent toujours au moment de passer l'ordre." },
      ],
      faq: [
        { q: "Quel est le meilleur réseau pour les USDC ?", a: "Celui que votre wallet ou votre destinataire utilise. Les quatre réseaux d'Ooble transportent l'USDC avec des frais bas ; ce qui compte, c'est que l'adresse et le réseau correspondent." },
        { q: "Peut-on récupérer des USDC envoyés sur le mauvais réseau ?", a: "Pas toujours. Une transaction blockchain ne s'annule pas. Si l'adresse vous appartient et existe aussi sur l'autre réseau (cas des adresses 0x), vous pouvez parfois y accéder en ajoutant ce réseau à votre wallet, mais rien n'est garanti." },
        { q: "Pourquoi mes USDC n'apparaissent-ils pas ?", a: "Le plus souvent, le wallet n'est pas réglé sur le bon réseau, ou le jeton n'est pas affiché. Vérifiez la transaction sur l'explorateur, puis ajoutez le jeton avec l'adresse de son contrat." },
      ],
    },
    en: {
      title: "Which Network Should You Choose for USDC?",
      seoTitle: "Which Network for USDC: BNB Chain, Polygon, Solana…",
      description: "BNB Chain, Polygon, Solana or Avalanche: how to choose the network to receive USDC, recognize an address, add the token to your wallet and avoid losing your funds.",
      lead: "When you buy USDC, you're asked to pick a network. It's not a detail: the network decides where your USDC lands, and a wrong choice can make it hard to find. The rule fits in one sentence (choose your wallet's network), but understanding it will save you a lot of trouble.",
      summary: [
        "The same USDC exists on several blockchains that don't talk to each other.",
        "Always choose your wallet's network, or the one your recipient asks for.",
        "A 0x address works on BNB Chain, Polygon and Avalanche: the address alone doesn't tell you the network.",
        "To move your USDC later, you'll need a little of the network token (BNB, POL, SOL, AVAX).",
      ],
      body: [
        { h2: "What is a network?" },
        { p: "A blockchain is a big public ledger recording every transaction. There are several, independent of each other: BNB Chain, Polygon, Solana, Avalanche… USDC exists on each, like one currency printed in several countries." },
        { p: "USDC on Solana and USDC on Polygon are worth the same, but they aren't in the same ledger. Your wallet only watches the networks it's set to: if you send on another one, it sees nothing arrive." },

        { h2: "The golden rule" },
        { p: "Before ordering, check which network your wallet or app expects USDC on, and choose **the same** in Ooble. If you're sending USDC to someone, ask them for the network before asking for the address." },

        { h2: "Ooble's four networks at a glance" },
        { table: {
          head: ["Network", "Address", "Fee token", "Explorer"],
          rows: [
            ["[BNB Chain](/apprendre/acheter-usdc-bnb-chain) (BEP20)", "0x + 40 characters", "BNB", "BscScan"],
            ["[Polygon](/apprendre/acheter-usdc-polygon)", "0x + 40 characters", "POL", "PolygonScan"],
            ["[Solana](/apprendre/acheter-usdc-solana)", "32 to 44 letters and digits", "SOL", "Solscan"],
            ["[Avalanche](/apprendre/acheter-usdc-avalanche) (C-Chain)", "0x + 40 characters", "AVAX", "Snowtrace"],
          ],
        } },
        { note: "A 0x address works on BNB Chain, Polygon and Avalanche. The address alone doesn't tell you the network: you have to pick the right one in Ooble." },

        { h2: "How to decide" },
        { steps: [
          "If someone is asking you for USDC, ask them which network they want to receive it on.",
          "If you use your own wallet, open USDC's “Receive” screen: the network is shown there.",
          "If you just want low fees and fast transfers, all four networks work; pick the one your wallet handles best.",
          "If in doubt, place a small order first ($100), check it arrived, then send more.",
        ] },

        { h2: "The fee token" },
        { p: "To **receive** USDC you need nothing. To **send** it later from your wallet, each network charges a fee paid in its own token: BNB, POL, SOL or AVAX. Fees are usually small, but without that token your wallet will refuse to send." },
        { tip: "If you plan to move your USDC later, keep a small amount of the network token in the same wallet." },

        { h2: "Adding USDC to your wallet" },
        { p: "Most wallets show USDC automatically. If yours doesn't, add the token manually with its contract address. Here are the contracts of the USDC Ooble sends:" },
        { table: {
          head: ["Network", "USDC contract"],
          rows: [
            ["BNB Chain", USDC_CONTRACT.bnb],
            ["Polygon", USDC_CONTRACT.polygon],
            ["Solana", USDC_CONTRACT.solana],
            ["Avalanche", USDC_CONTRACT.avalanche],
          ],
        } },
        { p: "Never paste a contract address as your receiving address: it's the token's address, not yours." },

        { h2: "What about other networks?" },
        { p: "Ooble doesn't send USDC on Ethereum or Tron. Open networks are always shown when you place an order." },
      ],
      faq: [
        { q: "What's the best network for USDC?", a: "The one your wallet or recipient uses. Ooble's four networks all carry USDC with low fees; what matters is that the address and network match." },
        { q: "Can USDC sent on the wrong network be recovered?", a: "Not always. A blockchain transaction can't be reversed. If the address is yours and also exists on the other network (as with 0x addresses), you can sometimes reach it by adding that network to your wallet, but nothing is guaranteed." },
        { q: "Why isn't my USDC showing up?", a: "Most often the wallet isn't set to the right network, or the token isn't displayed. Check the transaction on the explorer, then add the token with its contract address." },
      ],
    },
  },
};

interface NetCopy {
  intro: string;
  why: string;
  addr: string;
  token: string;
  wallets: string;
  pitfalls: string[];
}

const net = (
  slug: string,
  name: string,
  gas: string,
  explorer: string,
  contract: string,
  fr: NetCopy,
  en: NetCopy,
): ArticleDraft => {
  const body = (lang: "fr" | "en", c: NetCopy): Block[] => {
    const f = lang === "fr";
    return [
      { h2: f ? `Pourquoi choisir ${name}` : `Why choose ${name}` },
      { p: c.why },
      { table: {
        head: f ? ["En bref", name] : ["At a glance", name],
        rows: f
          ? [["Jeton pour les frais", gas], ["Explorateur", explorer], ["Contrat USDC envoyé par Ooble", short(contract)]]
          : [["Fee token", gas], ["Explorer", explorer], ["USDC contract sent by Ooble", short(contract)]],
      } },
      { h2: f ? "L'adresse à utiliser" : "The address to use" },
      { p: c.addr },
      { note: f
        ? "Une transaction sur la blockchain ne s'annule pas. Collez l'adresse au lieu de la taper, puis vérifiez ses premiers et ses derniers caractères."
        : "A blockchain transaction can't be reversed. Paste the address instead of typing it, then check its first and last characters." },
      { h2: f ? "Le bon jeton USDC" : "The right USDC token" },
      { p: c.token },
      { p: f ? `Adresse complète du contrat : ${contract}` : `Full contract address: ${contract}` },
      { h2: f ? "Les wallets compatibles" : "Compatible wallets" },
      { p: c.wallets },
      { h2: f ? `Acheter des USDC sur ${name} avec Ooble` : `Buying USDC on ${name} with Ooble` },
      { steps: BUY_STEPS[lang] },
      { p: `${F[lang].fees} ${F[lang].limits}` },
      { h2: f ? "Vérifier la réception" : "Checking that it arrived" },
      { p: f
        ? `Le courriel de confirmation contient un lien vers ${explorer}. Vérifiez que la transaction est réussie, que l'adresse de destination est la vôtre et que le jeton est bien l'USDC. Si votre wallet n'affiche rien, réglez-le sur ${name} et ajoutez le jeton avec l'adresse du contrat ci-dessus.`
        : `The confirmation email links to ${explorer}. Check that the transaction succeeded, that the destination address is yours and that the token is USDC. If your wallet shows nothing, set it to ${name} and add the token with the contract address above.` },
      { h2: f ? "Les pièges propres à ce réseau" : "Pitfalls specific to this network" },
      { ul: c.pitfalls },
      { tip: f
        ? `Pour envoyer vos USDC plus tard depuis ce wallet, gardez-y un peu de ${gas} : c'est avec lui que se paient les frais sur ${name}.`
        : `To send your USDC later from this wallet, keep a little ${gas} in it: that's what pays fees on ${name}.` },
      { h2: f ? "Avant de commencer" : "Before you start" },
      { p: F[lang].kyc },
    ];
  };
  return {
    slug,
    topic: "networks",
    published: D,
    updated: D,
    related: ["quel-reseau-choisir-usdc", "acheter-usdc-canada", "adresse-wallet-erreurs"],
    copy: {
      fr: {
        title: `Acheter des USDC sur ${name} au Canada`,
        seoTitle: `Acheter des USDC sur ${name} au Canada, par Interac`,
        description: `Acheter des USDC sur ${name} en dollars canadiens par virement Interac : format d'adresse, contrat du jeton, wallets compatibles, frais en ${gas}, vérification sur ${explorer} et pièges à éviter.`,
        lead: fr.intro,
        summary: [
          `Ooble envoie des USDC sur ${name} ; vous payez en dollars canadiens par virement Interac.`,
          fr.addr.split(". ")[0] + ".",
          `Les frais sur ${name} se paient en ${gas} : inutile pour recevoir, nécessaire pour envoyer ensuite.`,
          `La transaction se vérifie sur ${explorer}.`,
        ],
        body: body("fr", fr),
        faq: [
          { q: `Ooble envoie-t-il des USDC sur ${name} ?`, a: `Oui. ${F.fr.networks} Les réseaux ouverts s'affichent au moment de passer l'ordre.` },
          { q: "Combien de temps faut-il pour recevoir mes USDC ?", a: "En général quelques minutes après votre virement Interac, à toute heure, quand le virement respecte les règles affichées (montant exact, référence, compte à votre nom)." },
          { q: `Faut-il du ${gas} pour recevoir des USDC ?`, a: `Non. Le ${gas} sert seulement à payer les frais quand vous envoyez des fonds depuis votre wallet.` },
          { q: "Que se passe-t-il si je me trompe de réseau ?", a: "Des USDC envoyés sur un autre réseau que celui de votre wallet peuvent être perdus définitivement. Choisissez dans Ooble le même réseau que celui de l'adresse que vous collez." },
        ],
      },
      en: {
        title: `Buy USDC on ${name} in Canada`,
        seoTitle: `Buy USDC on ${name} in Canada with Interac`,
        description: `Buy USDC on ${name} with Canadian dollars by Interac e-Transfer: address format, token contract, compatible wallets, ${gas} fees, checking on ${explorer}, and pitfalls to avoid.`,
        lead: en.intro,
        summary: [
          `Ooble sends USDC on ${name}; you pay in Canadian dollars by Interac e-Transfer.`,
          en.addr.split(". ")[0] + ".",
          `Fees on ${name} are paid in ${gas}: not needed to receive, needed to send later.`,
          `You can check the transaction on ${explorer}.`,
        ],
        body: body("en", en),
        faq: [
          { q: `Does Ooble send USDC on ${name}?`, a: `Yes. ${F.en.networks} Open networks are shown when you place your order.` },
          { q: "How long does it take to receive my USDC?", a: "Usually a few minutes after your Interac e-Transfer, at any hour, when the transfer follows the rules shown (exact amount, reference, account in your name)." },
          { q: `Do I need ${gas} to receive USDC?`, a: `No. ${gas} is only used to pay fees when you send funds from your wallet.` },
          { q: "What if I pick the wrong network?", a: "USDC sent on a different network than your wallet's can be lost for good. In Ooble, choose the same network as the address you paste." },
        ],
      },
    },
  };
};

export const NETWORKS: ArticleDraft[] = [
  CHOOSE,
  net("acheter-usdc-solana", "Solana", "SOL", "Solscan", USDC_CONTRACT.solana,
    {
      intro: "Solana est une blockchain rapide, aux frais de transaction très bas, très utilisée pour l'USDC. Voici comment y recevoir des USDC achetés en dollars canadiens, reconnaître une adresse Solana et éviter les pièges propres à ce réseau.",
      why: "Les transactions sur Solana se confirment en quelques secondes et coûtent généralement une fraction de cent. C'est un bon choix si votre wallet, ou la personne à qui vous envoyez, utilise déjà Solana. Beaucoup d'applications de paiement en USDC fonctionnent sur ce réseau.",
      addr: "Une adresse Solana n'a pas de préfixe : c'est une suite de 32 à 44 lettres et chiffres. Elle ne commence jamais par 0x, et elle distingue les majuscules des minuscules. Si votre adresse commence par 0x, ce n'est pas une adresse Solana.",
      token: "Sur Solana, chaque jeton est identifié par l'adresse de son « mint ». Ooble envoie l'USDC émis par Circle, le plus répandu sur ce réseau. Votre wallet le reconnaît en général automatiquement.",
      wallets: "Les wallets qui gèrent Solana, comme Phantom ou Solflare, affichent votre adresse Solana dans leur écran « Recevoir ». Copiez-la depuis cet écran. Certains wallets multi-réseaux gèrent aussi Solana : vérifiez alors que l'adresse copiée est bien celle du réseau Solana, pas celle d'un autre réseau du même wallet.",
      pitfalls: [
        "**Coller une adresse 0x** : elle appartient à un autre réseau ; Ooble la refusera pour Solana.",
        "**Modifier une majuscule ou une minuscule** : une adresse Solana distingue la casse, une seule lettre changée donne une autre adresse.",
        "**Coller l'adresse du jeton (mint)** à la place de la vôtre : ce n'est pas une adresse de réception.",
        "**Wallet multi-réseaux** : copier l'adresse d'un autre réseau du même wallet par erreur.",
      ],
    },
    {
      intro: "Solana is a fast blockchain with very low fees, widely used for USDC. Here's how to receive USDC there, bought with Canadian dollars, how to recognize a Solana address, and the pitfalls specific to this network.",
      why: "Solana transactions confirm in seconds and usually cost a fraction of a cent. It's a good choice if your wallet, or the person you're sending to, already uses Solana. Many USDC payment apps run on this network.",
      addr: "A Solana address has no prefix: it's a string of 32 to 44 letters and digits. It never starts with 0x, and it's case-sensitive. If your address starts with 0x, it isn't a Solana address.",
      token: "On Solana, each token is identified by its “mint” address. Ooble sends the USDC issued by Circle, the most widely used on this network. Your wallet usually recognizes it automatically.",
      wallets: "Wallets that support Solana, such as Phantom or Solflare, show your Solana address on their “Receive” screen. Copy it from there. Some multi-network wallets also support Solana: make sure the address you copy is the Solana one, not another network's in the same wallet.",
      pitfalls: [
        "**Pasting a 0x address**: it belongs to another network; Ooble will reject it for Solana.",
        "**Changing upper or lower case**: Solana addresses are case-sensitive, one changed letter is a different address.",
        "**Pasting the token (mint) address** instead of yours: it isn't a receiving address.",
        "**Multi-network wallets**: copying another network's address from the same wallet by mistake.",
      ],
    },
  ),
  net("acheter-usdc-polygon", "Polygon", "POL", "PolygonScan", USDC_CONTRACT.polygon,
    {
      intro: "Polygon est un réseau compatible avec Ethereum, aux frais bas, qui accueille l'USDC. Voici comment y recevoir des USDC achetés en dollars canadiens, et surtout comment éviter la confusion entre les deux versions de l'USDC qui existent sur Polygon.",
      why: "Polygon utilise les mêmes adresses et les mêmes wallets qu'Ethereum, avec des frais bien plus faibles et des confirmations rapides. Beaucoup d'applications et de wallets le proposent par défaut.",
      addr: "Une adresse Polygon commence par 0x, suivi de 40 caractères (chiffres et lettres de a à f). La même adresse en 0x existe aussi sur BNB Chain et Avalanche : c'est le réseau choisi dans Ooble qui décide où arrivent vos USDC.",
      token: "Sur Polygon, deux jetons portent le nom USDC : l'**USDC natif**, émis directement par Circle, et l'ancien **USDC.e**, une version « pontée » depuis Ethereum. Ooble envoie l'USDC natif. Si une application vous demande précisément de l'USDC.e, ce n'est pas le même jeton : renseignez-vous avant de commander.",
      wallets: "Les wallets compatibles Ethereum, comme MetaMask, Rabby ou Trust Wallet, gèrent Polygon. Vérifiez que le réseau Polygon est bien ajouté et sélectionné avant de copier votre adresse.",
      pitfalls: [
        "**Confondre USDC et USDC.e** : ce sont deux jetons différents sur Polygon ; Ooble envoie l'USDC natif.",
        "**Choisir Polygon alors que le wallet attend BNB Chain ou Avalanche** : la même adresse 0x existe sur les trois.",
        "**Ancien nom du jeton de frais** : le jeton de Polygon s'appelait MATIC ; il s'appelle aujourd'hui POL.",
      ],
    },
    {
      intro: "Polygon is an Ethereum-compatible network with low fees that supports USDC. Here's how to receive USDC there, bought with Canadian dollars, and above all how to avoid mixing up the two versions of USDC that exist on Polygon.",
      why: "Polygon uses the same addresses and wallets as Ethereum, with much lower fees and fast confirmations. Many apps and wallets offer it by default.",
      addr: "A Polygon address starts with 0x followed by 40 characters (digits and the letters a to f). The same 0x address also exists on BNB Chain and Avalanche: the network you pick in Ooble decides where your USDC arrives.",
      token: "On Polygon, two tokens are called USDC: **native USDC**, issued directly by Circle, and the older **USDC.e**, a version “bridged” from Ethereum. Ooble sends native USDC. If an app specifically asks for USDC.e, it's not the same token: check before ordering.",
      wallets: "Ethereum-compatible wallets such as MetaMask, Rabby or Trust Wallet support Polygon. Make sure the Polygon network is added and selected before copying your address.",
      pitfalls: [
        "**Mixing up USDC and USDC.e**: they're two different tokens on Polygon; Ooble sends native USDC.",
        "**Choosing Polygon when the wallet expects BNB Chain or Avalanche**: the same 0x address exists on all three.",
        "**Old fee-token name**: Polygon's token used to be called MATIC; it's now POL.",
      ],
    },
  ),
  net("acheter-usdc-bnb-chain", "BNB Chain", "BNB", "BscScan", USDC_CONTRACT.bnb,
    {
      intro: "BNB Chain (jetons BEP20) est un réseau compatible avec Ethereum, aux frais bas, sur lequel circule l'USDC. Voici comment y recevoir des USDC achetés en dollars canadiens, et ce que veut dire « BEP20 ».",
      why: "BNB Chain est rapide et peu coûteux, et beaucoup d'applications l'utilisent. **BEP20** est le standard des jetons sur ce réseau, l'équivalent de l'ERC20 sur Ethereum : si votre destinataire demande des USDC « BEP20 », c'est ce réseau qu'il faut choisir.",
      addr: "Une adresse BNB Chain commence par 0x, suivi de 40 caractères. La même adresse existe aussi sur Polygon et Avalanche : choisissez bien BNB Chain dans Ooble si c'est ce réseau que votre wallet attend.",
      token: "Le jeton USDC envoyé par Ooble sur BNB Chain utilise 18 décimales, contre 6 sur la plupart des autres réseaux. Votre wallet s'en occupe : le montant affiché est le même. C'est surtout utile à savoir si vous ajoutez le jeton à la main.",
      wallets: "Les wallets compatibles Ethereum, comme MetaMask ou Trust Wallet, gèrent BNB Chain. Sélectionnez le réseau BNB Chain (parfois appelé « BNB Smart Chain » ou « BSC ») avant de copier votre adresse.",
      pitfalls: [
        "**Anciennes adresses en « bnb… »** : elles appartenaient à une autre chaîne aujourd'hui fermée. N'utilisez qu'une adresse 0x.",
        "**Choisir BNB Chain alors que le wallet attend Polygon ou Avalanche** : la même adresse 0x existe sur les trois.",
        "**Noms différents selon les wallets** : BNB Chain, BNB Smart Chain, BSC ou BEP20 désignent ici le même réseau.",
      ],
    },
    {
      intro: "BNB Chain (BEP20 tokens) is an Ethereum-compatible network with low fees that carries USDC. Here's how to receive USDC there, bought with Canadian dollars, and what “BEP20” means.",
      why: "BNB Chain is fast and cheap, and many apps use it. **BEP20** is the token standard on this network, the equivalent of ERC20 on Ethereum: if your recipient asks for “BEP20” USDC, this is the network to pick.",
      addr: "A BNB Chain address starts with 0x followed by 40 characters. The same address also exists on Polygon and Avalanche: pick BNB Chain in Ooble if that's the network your wallet expects.",
      token: "The USDC token Ooble sends on BNB Chain uses 18 decimals, versus 6 on most other networks. Your wallet handles it: the amount shown is the same. It mostly matters if you add the token manually.",
      wallets: "Ethereum-compatible wallets such as MetaMask or Trust Wallet support BNB Chain. Select the BNB Chain network (sometimes called “BNB Smart Chain” or “BSC”) before copying your address.",
      pitfalls: [
        "**Old “bnb…” addresses**: they belonged to another chain that has since shut down. Only use a 0x address.",
        "**Choosing BNB Chain when the wallet expects Polygon or Avalanche**: the same 0x address exists on all three.",
        "**Different names across wallets**: BNB Chain, BNB Smart Chain, BSC and BEP20 all mean the same network here.",
      ],
    },
  ),
  net("acheter-usdc-avalanche", "Avalanche", "AVAX", "Snowtrace", USDC_CONTRACT.avalanche,
    {
      intro: "Avalanche (C-Chain) est une blockchain rapide, compatible avec Ethereum, qui accueille l'USDC. Voici comment y recevoir des USDC achetés en dollars canadiens, et pourquoi le « C » de C-Chain compte.",
      why: "Les transactions sur la C-Chain d'Avalanche se confirment en quelques secondes, avec des frais faibles. Choisissez ce réseau si votre wallet ou votre application utilise Avalanche.",
      addr: "Une adresse Avalanche C-Chain commence par 0x, suivi de 40 caractères. Avalanche a aussi d'autres chaînes (X-Chain, P-Chain) dont les adresses commencent par « X-avax » ou « P-avax » : Ooble envoie uniquement sur la C-Chain.",
      token: "Ooble envoie l'USDC natif émis par Circle sur Avalanche. Comme sur Polygon, il existe aussi une ancienne version « pontée », l'USDC.e : ce n'est pas le même jeton.",
      wallets: "Core, le wallet d'Avalanche, ainsi que les wallets compatibles Ethereum comme MetaMask, gèrent la C-Chain. Vérifiez que le réseau Avalanche C-Chain est sélectionné avant de copier l'adresse.",
      pitfalls: [
        "**Adresse X-Chain ou P-Chain** (« X-avax… », « P-avax… ») : elle n'est pas compatible ; utilisez votre adresse C-Chain en 0x.",
        "**Confondre USDC et USDC.e** : Ooble envoie l'USDC natif.",
        "**Choisir Avalanche alors que le wallet attend BNB Chain ou Polygon** : la même adresse 0x existe sur les trois.",
      ],
    },
    {
      intro: "Avalanche (C-Chain) is a fast, Ethereum-compatible blockchain that supports USDC. Here's how to receive USDC there, bought with Canadian dollars, and why the “C” in C-Chain matters.",
      why: "Transactions on Avalanche's C-Chain confirm in seconds, with low fees. Pick this network if your wallet or app uses Avalanche.",
      addr: "An Avalanche C-Chain address starts with 0x followed by 40 characters. Avalanche also has other chains (X-Chain, P-Chain) whose addresses start with “X-avax” or “P-avax”: Ooble only sends on the C-Chain.",
      token: "Ooble sends native USDC issued by Circle on Avalanche. As on Polygon, there's also an older “bridged” version, USDC.e: it's not the same token.",
      wallets: "Core, Avalanche's wallet, and Ethereum-compatible wallets such as MetaMask support the C-Chain. Make sure Avalanche C-Chain is selected before copying the address.",
      pitfalls: [
        "**X-Chain or P-Chain address** (“X-avax…”, “P-avax…”): it isn't compatible; use your 0x C-Chain address.",
        "**Mixing up USDC and USDC.e**: Ooble sends native USDC.",
        "**Choosing Avalanche when the wallet expects BNB Chain or Polygon**: the same 0x address exists on all three.",
      ],
    },
  ),
];
