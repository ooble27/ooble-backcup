import { D, F, type ArticleDraft } from "./shared";

/* Wallets : bases, wallets matériels, phrase de récupération, garde autonome. */

export const WALLETS: ArticleDraft[] = [
  /* ------------------------------------------------------------------ */
  {
    slug: "wallet-crypto-c-est-quoi",
    topic: "wallets",
    published: D,
    updated: D,
    related: ["hardware-wallet", "phrase-de-recuperation", "garde-autonome-ou-plateforme"],
    copy: {
      fr: {
        title: "C'est quoi un wallet crypto ? Clés, adresses et types de wallets",
        seoTitle: "Wallet crypto : définition, clés et types de wallets",
        description: "Un wallet ne contient pas vos cryptos : il garde les clés qui permettent de les déplacer. Clé privée, adresse, wallet chaud ou froid, logiciel ou matériel, avec ou sans garde : tout comprendre avant de choisir.",
        lead: "On l'appelle portefeuille, mais un wallet crypto ne contient aucune pièce. Vos USDC restent sur la blockchain ; le wallet garde la clé qui prouve qu'ils sont à vous et qui permet de les envoyer. Comprendre cette nuance, c'est comprendre presque toute la sécurité en crypto.",
        summary: [
          "Un wallet garde vos clés privées ; vos cryptos, elles, sont inscrites sur la blockchain.",
          "L'adresse se partage ; la clé privée et la phrase de récupération ne se partagent jamais.",
          "Wallet chaud (connecté) pour l'usage courant, wallet froid (hors ligne) pour les montants importants.",
          "Avec un wallet en garde autonome, vous seul contrôlez vos fonds, et vous seul êtes responsable de vos clés.",
        ],
        body: [
          { h2: "Clé privée, clé publique, adresse" },
          { table: {
            head: ["Élément", "À quoi il sert", "Se partage ?"],
            rows: [
              ["Clé privée", "Signer les transactions : c'est la preuve que vous êtes propriétaire", "Jamais"],
              ["Phrase de récupération (12 ou 24 mots)", "Recréer toutes vos clés sur un autre appareil", "Jamais"],
              ["Clé publique", "Dérivée de la clé privée, elle permet de vérifier vos signatures", "Oui"],
              ["Adresse", "Votre « numéro de compte » pour recevoir", "Oui"],
            ],
          } },
          { p: "La clé privée est un très grand nombre secret. De ce nombre, on calcule la clé publique, puis l'adresse. Le chemin ne fonctionne que dans un sens : connaître votre adresse ne permet pas de retrouver votre clé privée." },

          { h2: "À quoi ressemble une adresse" },
          { table: {
            head: ["Réseau", "Format"],
            rows: [
              ["BNB Chain, Polygon, Avalanche (C-Chain), Ethereum", "Commence par 0x, 42 caractères"],
              ["Solana", "32 à 44 caractères, sans 0x"],
              ["Bitcoin", "Souvent bc1… (ou 1… et 3… pour les anciens formats)"],
            ],
          } },
          { tip: "Une même adresse 0x fonctionne sur tous les réseaux compatibles Ethereum. C'est pratique, mais c'est aussi pour cela qu'il faut toujours choisir le bon réseau à l'envoi." },

          { h2: "Les grandes familles de wallets" },
          { ul: [
            "**Wallet mobile** (MetaMask, Trust Wallet, Phantom, Coinbase Wallet…) : une application sur votre téléphone. Pratique pour l'usage courant.",
            "**Extension de navigateur** : pour se connecter à des applications web de la blockchain. À réserver à un ordinateur bien protégé.",
            "**Wallet matériel** (Ledger, Trezor…) : un petit appareil qui garde la clé hors ligne et signe les transactions sans jamais la révéler. Voir [Wallet matériel](/apprendre/hardware-wallet).",
            "**Compte sur une plateforme** : la plateforme garde les clés pour vous. Ce n'est pas vraiment votre wallet : c'est un solde chez quelqu'un.",
          ] },

          { h2: "Chaud ou froid ?" },
          { table: {
            head: ["", "Wallet chaud (hot)", "Wallet froid (cold)"],
            rows: [
              ["Connexion", "Clé sur un appareil connecté à Internet", "Clé gardée hors ligne"],
              ["Usage", "Paiements et envois fréquents", "Épargne, gros montants"],
              ["Risque principal", "Logiciel malveillant, hameçonnage", "Perte de l'appareil et de la phrase"],
            ],
          } },
          { p: "Beaucoup de gens combinent les deux, comme un portefeuille et un coffre : un petit montant dans un wallet mobile, l'essentiel sur un wallet matériel." },

          { h2: "Avec ou sans garde" },
          { p: "Un wallet en **garde autonome** (self-custody) vous donne seul le contrôle : personne ne peut geler votre compte, mais personne ne peut non plus vous rendre l'accès si vous perdez votre phrase. Un compte sur une plateforme est **en garde** (custodial) : plus simple, mais vous dépendez de sa solvabilité. Notre article [Garde autonome ou plateforme](/apprendre/garde-autonome-ou-plateforme) compare les deux." },

          { h2: "Le wallet et Ooble" },
          { p: `${F.fr.custody} Il vous faut donc un wallet avant votre premier achat. Notre guide [Acheter des USDC au Canada](/apprendre/acheter-usdc-canada) explique comment l'utiliser avec Ooble.` },
        ],
        faq: [
          { q: "Quel wallet choisir pour recevoir des USDC ?", a: "Un wallet qui gère le réseau que vous voulez utiliser : MetaMask ou Trust Wallet pour BNB Chain, Polygon et Avalanche ; Phantom ou Solflare pour Solana. Pour de gros montants, un wallet matériel compatible." },
          { q: "Un wallet est-il gratuit ?", a: "Les applications sont en général gratuites. Les wallets matériels coûtent environ 80 à 300 $. Les frais de réseau s'appliquent à chaque envoi." },
          { q: "Puis-je avoir plusieurs wallets ?", a: "Oui, et c'est même recommandé : un wallet du quotidien et un wallet d'épargne, chacun avec sa propre phrase de récupération." },
          { q: "Si je supprime l'application, je perds mes cryptos ?", a: "Non, tant que vous avez votre phrase de récupération : elle permet de restaurer le wallet sur n'importe quel appareil. Sans elle, l'accès est perdu." },
        ],
      },
      en: {
        title: "What Is a Crypto Wallet? Keys, Addresses and Wallet Types",
        seoTitle: "Crypto Wallet: Definition, Keys and Wallet Types",
        description: "A wallet doesn't hold your crypto: it holds the keys that move it. Private key, address, hot or cold, software or hardware, custodial or not: everything to understand before you choose.",
        lead: "It's called a wallet, but a crypto wallet holds no coins. Your USDC stays on the blockchain; the wallet keeps the key that proves it's yours and lets you send it. Grasping that nuance is grasping almost all of crypto security.",
        summary: [
          "A wallet holds your private keys; your crypto is recorded on the blockchain.",
          "Your address can be shared; your private key and recovery phrase never can.",
          "Hot wallet (online) for everyday use, cold wallet (offline) for large amounts.",
          "With a self-custody wallet, only you control your funds, and only you are responsible for your keys.",
        ],
        body: [
          { h2: "Private key, public key, address" },
          { table: {
            head: ["Item", "What it does", "Share it?"],
            rows: [
              ["Private key", "Signs transactions: it proves you're the owner", "Never"],
              ["Recovery phrase (12 or 24 words)", "Rebuilds all your keys on another device", "Never"],
              ["Public key", "Derived from the private key, it lets others verify your signatures", "Yes"],
              ["Address", "Your “account number” for receiving", "Yes"],
            ],
          } },
          { p: "The private key is a very large secret number. From it, the public key is computed, then the address. The path only works one way: knowing your address doesn't let anyone find your private key." },

          { h2: "What an address looks like" },
          { table: {
            head: ["Network", "Format"],
            rows: [
              ["BNB Chain, Polygon, Avalanche (C-Chain), Ethereum", "Starts with 0x, 42 characters"],
              ["Solana", "32 to 44 characters, no 0x"],
              ["Bitcoin", "Often bc1… (or 1… and 3… for older formats)"],
            ],
          } },
          { tip: "The same 0x address works on every Ethereum-compatible network. Handy, but that's also why you must always pick the right network when sending." },

          { h2: "The main kinds of wallets" },
          { ul: [
            "**Mobile wallet** (MetaMask, Trust Wallet, Phantom, Coinbase Wallet…): an app on your phone. Handy for everyday use.",
            "**Browser extension**: to connect to blockchain web apps. Keep it to a well-protected computer.",
            "**Hardware wallet** (Ledger, Trezor…): a small device that keeps the key offline and signs transactions without ever revealing it. See [Hardware wallets](/apprendre/hardware-wallet).",
            "**Account on a platform**: the platform holds the keys for you. It isn't really your wallet: it's a balance held by someone else.",
          ] },

          { h2: "Hot or cold?" },
          { table: {
            head: ["", "Hot wallet", "Cold wallet"],
            rows: [
              ["Connection", "Key on an internet-connected device", "Key kept offline"],
              ["Use", "Frequent payments and transfers", "Savings, large amounts"],
              ["Main risk", "Malware, phishing", "Losing the device and the phrase"],
            ],
          } },
          { p: "Many people combine both, like a wallet and a safe: a small amount in a mobile wallet, most of it on a hardware wallet." },

          { h2: "Custodial or not" },
          { p: "A **self-custody** wallet gives you sole control: no one can freeze your account, but no one can restore your access if you lose your phrase either. An account on a platform is **custodial**: simpler, but you depend on its solvency. Our article [Self-custody or platform](/apprendre/garde-autonome-ou-plateforme) compares the two." },

          { h2: "Your wallet and Ooble" },
          { p: `${F.en.custody} So you need a wallet before your first purchase. Our guide [Buying USDC in Canada](/apprendre/acheter-usdc-canada) explains how to use it with Ooble.` },
        ],
        faq: [
          { q: "Which wallet should I use to receive USDC?", a: "One that supports the network you want: MetaMask or Trust Wallet for BNB Chain, Polygon and Avalanche; Phantom or Solflare for Solana. For large amounts, a compatible hardware wallet." },
          { q: "Is a wallet free?", a: "Apps are generally free. Hardware wallets cost about $80 to $300. Network fees apply to every transfer." },
          { q: "Can I have several wallets?", a: "Yes, and it's even recommended: an everyday wallet and a savings wallet, each with its own recovery phrase." },
          { q: "If I delete the app, do I lose my crypto?", a: "No, as long as you have your recovery phrase: it restores the wallet on any device. Without it, access is lost." },
        ],
      },
    },
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "hardware-wallet",
    topic: "wallets",
    published: D,
    updated: D,
    related: ["phrase-de-recuperation", "wallet-crypto-c-est-quoi", "arnaques-crypto"],
    copy: {
      fr: {
        title: "Wallet matériel : protéger ses cryptos hors ligne",
        seoTitle: "Wallet matériel (hardware wallet) : guide complet",
        description: "Un wallet matériel garde vos clés hors ligne et signe les transactions sans les exposer. Comment il fonctionne, comment le configurer, l'acheter sans risque, et les arnaques à éviter.",
        lead: "Un wallet matériel, c'est un coffre-fort de poche pour vos clés. Même si votre ordinateur est infecté, la clé ne sort jamais de l'appareil : chaque transaction doit être vérifiée et confirmée avec vos doigts, sur son petit écran. C'est la protection la plus solide pour l'épargne en crypto, à condition de bien l'installer.",
        summary: [
          "Le wallet matériel garde la clé privée dans une puce sécurisée et ne la révèle jamais à l'ordinateur ou au téléphone.",
          "Chaque transaction s'affiche sur l'écran de l'appareil et doit être confirmée physiquement.",
          "Achetez-le neuf, directement chez le fabricant ou un revendeur officiel, et générez vous-même la phrase de récupération.",
          "Le fabricant ne vous demandera jamais votre phrase : quiconque la demande est un escroc.",
        ],
        body: [
          { h2: "Comment il protège vos fonds" },
          { steps: [
            "Votre application (par exemple MetaMask ou celle du fabricant) prépare la transaction.",
            "Elle l'envoie à l'appareil par câble, Bluetooth ou code QR.",
            "L'appareil **affiche** l'adresse de destination et le montant sur son propre écran.",
            "Vous vérifiez et **confirmez** avec les boutons de l'appareil.",
            "L'appareil signe à l'intérieur de sa puce et renvoie seulement la signature.",
          ] },
          { p: "Un logiciel malveillant sur votre ordinateur peut voir la transaction, mais il ne peut ni lire la clé, ni signer à votre place." },

          { h2: "Les principaux modèles" },
          { p: "Les marques les plus répandues sont Ledger (France), Trezor (République tchèque) et d'autres comme Keystone, Tangem ou BitBox. Les prix vont d'environ 80 $ à plus de 300 $. Vérifiez avant l'achat que le modèle prend en charge les réseaux que vous utilisez : BNB Chain, Polygon, Avalanche et Solana sont gérés par les grands fabricants, parfois via une application compatible." },

          { h2: "L'installation, étape par étape" },
          { steps: [
            "Achetez l'appareil **neuf**, sur le site du fabricant ou chez un revendeur officiel. Jamais d'occasion.",
            "Vérifiez l'emballage, puis installez l'application **officielle** depuis l'adresse du fabricant tapée à la main.",
            "Créez un nouveau wallet : l'appareil génère une phrase de 12 ou 24 mots **sur son écran**.",
            "Notez la phrase **sur papier** (ou gravez-la sur une plaque de métal), jamais en photo ni dans un fichier.",
            "Choisissez un code PIN solide.",
            "Faites un petit envoi test, puis un petit retrait, avant d'y mettre des montants importants.",
          ] },
          { note: "Si l'appareil arrive avec une phrase déjà imprimée ou déjà configurée, ne l'utilisez pas : c'est une arnaque connue." },

          { h2: "Les arnaques qui visent les wallets matériels" },
          { ul: [
            "**Faux courriels du fabricant** : « mise à jour de sécurité urgente, entrez votre phrase ». Le fabricant ne la demande jamais.",
            "**Faux appareils** vendus sur des sites de petites annonces, déjà piégés.",
            "**Fausses applications** dans les magasins d'applications, avec un nom presque identique.",
            "**Faux support** sur les réseaux sociaux qui propose de « réparer » votre wallet.",
          ] },

          { h2: "Et si je perds l'appareil ?" },
          { p: "Vos fonds ne sont pas dans l'appareil : ils sont sur la blockchain. Avec votre phrase de récupération, vous pouvez restaurer le wallet sur un nouvel appareil, même d'une autre marque. Sans la phrase, l'appareil perdu ou cassé signifie la perte des fonds. Voir [La phrase de récupération](/apprendre/phrase-de-recuperation)." },

          { h2: "Recevoir ses USDC Ooble sur un wallet matériel" },
          { p: `Dans l'application connectée à votre wallet matériel, copiez l'adresse du réseau choisi (BNB Chain, Polygon, Solana ou Avalanche), puis **vérifiez-la sur l'écran de l'appareil** avant de la coller dans votre ordre Ooble. ${F.fr.custody}` },
          { tip: "Pour déplacer vos USDC plus tard, gardez aussi un petit montant du jeton de frais du réseau (BNB, POL, SOL ou AVAX) sur la même adresse." },
        ],
        faq: [
          { q: "Un wallet matériel est-il nécessaire ?", a: "Pas pour de petits montants. Il devient fortement recommandé dès que la somme que vous gardez en crypto vous ferait vraiment mal si elle disparaissait." },
          { q: "Peut-on pirater un wallet matériel ?", a: "Les attaques connues demandent généralement un accès physique, des moyens importants ou la complicité de l'utilisateur (phrase révélée, transaction malveillante confirmée). Le maillon faible reste presque toujours la phrase de récupération." },
          { q: "Faut-il un wallet matériel par réseau ?", a: "Non. Un même appareil gère plusieurs réseaux à partir d'une seule phrase de récupération." },
        ],
      },
      en: {
        title: "Hardware Wallets: Protecting Your Crypto Offline",
        seoTitle: "Hardware Wallet: The Complete Guide",
        description: "A hardware wallet keeps your keys offline and signs transactions without exposing them. How it works, how to set it up, buy it safely, and the scams to avoid.",
        lead: "A hardware wallet is a pocket safe for your keys. Even if your computer is infected, the key never leaves the device: every transaction must be checked and confirmed with your fingers, on its small screen. It's the strongest protection for crypto savings, provided you set it up properly.",
        summary: [
          "A hardware wallet keeps the private key in a secure chip and never reveals it to your computer or phone.",
          "Every transaction shows up on the device's screen and must be confirmed physically.",
          "Buy it new, directly from the maker or an official reseller, and generate the recovery phrase yourself.",
          "The maker will never ask for your phrase: anyone who does is a scammer.",
        ],
        body: [
          { h2: "How it protects your funds" },
          { steps: [
            "Your app (for example MetaMask or the maker's app) prepares the transaction.",
            "It sends it to the device by cable, Bluetooth or QR code.",
            "The device **shows** the destination address and amount on its own screen.",
            "You check and **confirm** with the device's buttons.",
            "The device signs inside its chip and sends back only the signature.",
          ] },
          { p: "Malware on your computer can see the transaction, but it can neither read the key nor sign for you." },

          { h2: "The main models" },
          { p: "The most common brands are Ledger (France), Trezor (Czech Republic) and others such as Keystone, Tangem or BitBox. Prices range from about $80 to over $300. Before buying, check the model supports the networks you use: BNB Chain, Polygon, Avalanche and Solana are supported by the major makers, sometimes through a compatible app." },

          { h2: "Setting it up, step by step" },
          { steps: [
            "Buy the device **new**, from the maker's site or an official reseller. Never second-hand.",
            "Check the packaging, then install the **official** app from the maker's address typed by hand.",
            "Create a new wallet: the device generates a 12- or 24-word phrase **on its screen**.",
            "Write the phrase **on paper** (or stamp it on a metal plate), never as a photo or in a file.",
            "Choose a strong PIN.",
            "Do a small test deposit, then a small withdrawal, before putting in large amounts.",
          ] },
          { note: "If the device arrives with a phrase already printed or already set up, don't use it: that's a known scam." },

          { h2: "Scams that target hardware wallets" },
          { ul: [
            "**Fake emails from the maker**: “urgent security update, enter your phrase”. The maker never asks for it.",
            "**Fake devices** sold on classified sites, already tampered with.",
            "**Fake apps** in app stores, with an almost identical name.",
            "**Fake support** on social media offering to “fix” your wallet.",
          ] },

          { h2: "What if I lose the device?" },
          { p: "Your funds aren't in the device: they're on the blockchain. With your recovery phrase you can restore the wallet on a new device, even another brand. Without the phrase, a lost or broken device means lost funds. See [The recovery phrase](/apprendre/phrase-de-recuperation)." },

          { h2: "Receiving your Ooble USDC on a hardware wallet" },
          { p: `In the app connected to your hardware wallet, copy the address for the network you picked (BNB Chain, Polygon, Solana or Avalanche), then **check it on the device's screen** before pasting it into your Ooble order. ${F.en.custody}` },
          { tip: "To move your USDC later, also keep a small amount of the network's fee token (BNB, POL, SOL or AVAX) on the same address." },
        ],
        faq: [
          { q: "Do I need a hardware wallet?", a: "Not for small amounts. It becomes strongly recommended once the amount you keep in crypto would really hurt to lose." },
          { q: "Can a hardware wallet be hacked?", a: "Known attacks usually need physical access, significant resources or the user's help (phrase revealed, malicious transaction confirmed). The weak link is almost always the recovery phrase." },
          { q: "Do I need one hardware wallet per network?", a: "No. One device handles several networks from a single recovery phrase." },
        ],
      },
    },
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "phrase-de-recuperation",
    topic: "wallets",
    published: D,
    updated: D,
    related: ["hardware-wallet", "wallet-crypto-c-est-quoi", "arnaques-crypto"],
    copy: {
      fr: {
        title: "La phrase de récupération : les 12 ou 24 mots qui valent tout",
        seoTitle: "Phrase de récupération (seed phrase) : la protéger",
        description: "La phrase de récupération donne un accès total à votre wallet. Comment elle fonctionne (BIP-39), comment la noter, où la ranger, comment faire une copie, et les arnaques qui cherchent à la voler.",
        lead: "Quand vous créez un wallet, il vous montre 12 ou 24 mots et vous demande de les noter. Ces quelques mots sont le passe-partout de vos fonds : qui les a peut tout prendre, et qui les perd ne peut plus rien récupérer. C'est l'information la plus précieuse de toute votre vie en crypto.",
        summary: [
          "La phrase de récupération recrée toutes les clés de votre wallet, sur n'importe quel appareil.",
          "Elle est tirée d'une liste standard de 2 048 mots (norme BIP-39), ce qui la rend compatible entre wallets.",
          "Notez-la sur papier ou sur métal, jamais en photo, dans un courriel, un fichier ou un service en ligne.",
          "Aucune entreprise, aucun support, aucun site légitime ne vous la demandera jamais.",
        ],
        body: [
          { h2: "Ce qu'elle est vraiment" },
          { p: "La phrase de récupération (en anglais « seed phrase » ou « recovery phrase ») est une façon lisible d'écrire le très grand nombre secret dont découlent toutes vos clés privées. La norme **BIP-39**, utilisée par la grande majorité des wallets, choisit 12 à 24 mots dans une liste de **2 048** mots. Le dernier mot sert aussi de vérification, pour détecter une faute de frappe." },
          { p: "Avec la même phrase, un autre wallet compatible retrouvera exactement les mêmes adresses et les mêmes fonds. C'est ce qui permet de changer de téléphone ou d'appareil sans rien perdre." },

          { h2: "Les règles d'or" },
          { ul: [
            "**Personne ne la demande jamais** : ni Ooble, ni le fabricant de votre wallet, ni un « support technique ». Celui qui la demande veut vous voler.",
            "**Hors ligne uniquement** : papier ou plaque de métal. Pas de capture d'écran, pas de photo, pas de note dans le téléphone, pas de courriel, pas de stockage en ligne.",
            "**L'ordre compte** : numérotez les mots, et vérifiez chaque orthographe.",
            "**Ne la tapez que pour restaurer** votre wallet, dans l'application officielle, jamais sur un site web.",
          ] },

          { h2: "Où la ranger" },
          { table: {
            head: ["Option", "Pour", "Contre"],
            rows: [
              ["Papier dans un endroit sûr à la maison", "Simple, gratuit", "Feu, eau, perte, visiteurs"],
              ["Plaque de métal gravée", "Résiste au feu et à l'eau", "Coûte entre 30 et 100 $"],
              ["Deux copies dans deux lieux différents", "Survit à un sinistre", "Deux endroits à protéger"],
              ["Coffre bancaire", "Bien protégé", "Accès limité aux heures d'ouverture"],
            ],
          } },

          { h2: "La phrase secrète supplémentaire (passphrase)" },
          { p: "La norme BIP-39 permet d'ajouter un mot de passe facultatif, parfois appelé « 25e mot ». La même phrase de 24 mots avec un mot de passe différent ouvre un wallet complètement différent. C'est une protection en plus si quelqu'un trouve vos mots, mais si vous oubliez ce mot de passe, les fonds sont perdus, même avec les 24 mots." },

          { h2: "Les arnaques qui visent votre phrase" },
          { ul: [
            "**Faux formulaires de « synchronisation » ou de « validation »** du wallet.",
            "**Faux support** qui vous contacte après une question posée publiquement sur les réseaux sociaux.",
            "**Fausses applications** de wallet qui vous demandent d'« importer » votre phrase.",
            "**Faux concours ou remboursements** : « entrez votre phrase pour recevoir vos fonds ».",
          ] },
          { note: "Si vous avez tapé votre phrase sur un site douteux, considérez-la comme compromise : créez immédiatement un nouveau wallet avec une nouvelle phrase, et transférez-y vos fonds." },

          { h2: "Préparer la succession" },
          { p: "Si vous disparaissez, vos proches n'auront aucun moyen de récupérer vos cryptos sans la phrase. Pensez à laisser des instructions claires, par exemple chez un notaire ou dans un document scellé, sur l'endroit où elle se trouve, sans l'écrire dans un testament qui pourrait être lu par d'autres." },
        ],
        faq: [
          { q: "Si je perds ma phrase mais que j'ai encore mon téléphone ?", a: "Vos fonds sont encore accessibles. Créez tout de suite un nouveau wallet, notez soigneusement sa nouvelle phrase, et transférez-y vos fonds." },
          { q: "Peut-on deviner une phrase de 12 mots ?", a: "En pratique non : il existe plus de 10 puissance 38 combinaisons possibles pour 12 mots. Les vols viennent presque toujours d'une phrase révélée, pas devinée." },
          { q: "Ooble a-t-elle besoin de ma phrase ?", a: "Jamais. Pour recevoir vos USDC, Ooble n'a besoin que de votre adresse publique." },
        ],
      },
      en: {
        title: "The Recovery Phrase: The 12 or 24 Words That Are Worth Everything",
        seoTitle: "Recovery Phrase (Seed Phrase): How to Protect It",
        description: "The recovery phrase gives full access to your wallet. How it works (BIP-39), how to write it down, where to keep it, how to back it up, and the scams trying to steal it.",
        lead: "When you create a wallet, it shows you 12 or 24 words and asks you to write them down. Those few words are the master key to your funds: whoever has them can take everything, and whoever loses them can't get anything back. It's the most valuable piece of information in your whole crypto life.",
        summary: [
          "The recovery phrase rebuilds every key in your wallet, on any device.",
          "It's drawn from a standard list of 2,048 words (the BIP-39 standard), which makes it work across wallets.",
          "Write it on paper or metal, never as a photo, email, file or online service.",
          "No company, no support desk, no legitimate site will ever ask for it.",
        ],
        body: [
          { h2: "What it really is" },
          { p: "The recovery phrase (also called a “seed phrase”) is a readable way of writing the very large secret number all your private keys come from. The **BIP-39** standard, used by the vast majority of wallets, picks 12 to 24 words from a list of **2,048**. The last word also acts as a checksum, to catch typos." },
          { p: "With the same phrase, another compatible wallet will find exactly the same addresses and funds. That's what lets you change phones or devices without losing anything." },

          { h2: "The golden rules" },
          { ul: [
            "**No one ever asks for it**: not Ooble, not your wallet's maker, not “tech support”. Whoever asks wants to rob you.",
            "**Offline only**: paper or a metal plate. No screenshot, no photo, no note on your phone, no email, no cloud storage.",
            "**Order matters**: number the words and check each spelling.",
            "**Only type it to restore** your wallet, in the official app, never on a website.",
          ] },

          { h2: "Where to keep it" },
          { table: {
            head: ["Option", "Pros", "Cons"],
            rows: [
              ["Paper in a safe spot at home", "Simple, free", "Fire, water, loss, visitors"],
              ["Stamped metal plate", "Survives fire and water", "Costs $30 to $100"],
              ["Two copies in two places", "Survives a disaster", "Two places to protect"],
              ["Bank safe deposit box", "Well protected", "Access limited to opening hours"],
            ],
          } },

          { h2: "The optional passphrase" },
          { p: "BIP-39 lets you add an optional password, sometimes called the “25th word”. The same 24-word phrase with a different password opens a completely different wallet. It's extra protection if someone finds your words, but if you forget that password, the funds are lost, even with all 24 words." },

          { h2: "Scams that target your phrase" },
          { ul: [
            "**Fake wallet “sync” or “validation” forms.**",
            "**Fake support** that contacts you after you ask a question publicly on social media.",
            "**Fake wallet apps** that ask you to “import” your phrase.",
            "**Fake giveaways or refunds**: “enter your phrase to receive your funds”.",
          ] },
          { note: "If you typed your phrase on a dubious site, treat it as compromised: create a new wallet with a new phrase right away and move your funds to it." },

          { h2: "Planning for your estate" },
          { p: "If something happens to you, your loved ones will have no way to recover your crypto without the phrase. Consider leaving clear instructions, for example with a notary or in a sealed document, about where it is, without writing it into a will others may read." },
        ],
        faq: [
          { q: "What if I lose my phrase but still have my phone?", a: "Your funds are still accessible. Create a new wallet right away, carefully write down its new phrase, and move your funds to it." },
          { q: "Can someone guess a 12-word phrase?", a: "Not in practice: there are more than 10 to the power of 38 possible combinations for 12 words. Thefts almost always come from a phrase that was revealed, not guessed." },
          { q: "Does Ooble need my phrase?", a: "Never. To receive your USDC, Ooble only needs your public address." },
        ],
      },
    },
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "garde-autonome-ou-plateforme",
    topic: "wallets",
    published: D,
    updated: D,
    related: ["wallet-crypto-c-est-quoi", "faillites-crypto-lecons", "hardware-wallet"],
    copy: {
      fr: {
        title: "Garder ses cryptos soi-même ou sur une plateforme ?",
        seoTitle: "Garde autonome ou plateforme : où garder ses cryptos",
        description: "« Pas vos clés, pas vos cryptos » : ce que veut dire la garde autonome, ce que l'on risque en laissant ses fonds sur une plateforme (QuadrigaCX, FTX), et comment choisir selon votre situation.",
        lead: "Quand vous achetez de la crypto, deux options s'offrent à vous : la laisser sur la plateforme, comme un solde bancaire, ou la retirer vers un wallet dont vous seul avez les clés. Les grandes faillites de la crypto ont rendu cette question très concrète.",
        summary: [
          "Sur une plateforme, vous avez une promesse de remboursement ; dans votre wallet, vous avez les jetons eux-mêmes.",
          "Les faillites de QuadrigaCX (2019) et de FTX (2022) ont touché des clients qui laissaient leurs fonds sur la plateforme.",
          "La garde autonome supprime le risque de la plateforme, mais vous rend seul responsable de vos clés.",
          "Ooble ne garde aucun solde : vos USDC partent directement vers votre wallet.",
        ],
        body: [
          { h2: "« Not your keys, not your coins »" },
          { p: "La formule est devenue un slogan dans la crypto : si vous n'avez pas les clés, les cryptos ne sont pas vraiment à vous. Sur une plateforme, c'est elle qui détient les clés ; vous avez une ligne dans sa base de données, c'est-à-dire une créance sur elle." },

          { h2: "Les deux options côte à côte" },
          { table: {
            head: ["", "Sur une plateforme (en garde)", "Dans votre wallet (garde autonome)"],
            rows: [
              ["Qui détient les clés", "La plateforme", "Vous"],
              ["Si vous oubliez votre mot de passe", "Réinitialisation possible", "Seule la phrase de récupération vous sauve"],
              ["Si la plateforme fait faillite", "Vous devenez créancier", "Aucun effet sur vos fonds"],
              ["Gel ou blocage du compte", "Possible", "Impossible pour un tiers (sauf gel d'un jeton par son émetteur)"],
              ["Simplicité", "Très simple", "Demande un peu d'apprentissage"],
            ],
          } },

          { h2: "Ce que les faillites ont appris" },
          { ul: [
            "**QuadrigaCX** (Vancouver) : après le décès de son fondateur fin 2018, la plateforme devait environ 215 millions de dollars à quelque 76 000 clients. La Commission des valeurs mobilières de l'Ontario a conclu en 2020 à une fraude.",
            "**FTX** (novembre 2022) : les fonds des clients avaient été utilisés par une société liée. Le fondateur a été condamné à 25 ans de prison en mars 2024.",
            "**Celsius** (juillet 2022) : un tribunal a jugé que les dépôts du programme « Earn » appartenaient à la plateforme, pas aux clients.",
          ] },
          { p: "Dans tous ces cas, ceux qui avaient retiré leurs cryptos vers leur propre wallet n'ont rien perdu à cause de la faillite. Notre article [Les grandes faillites de la crypto](/apprendre/faillites-crypto-lecons) raconte ces histoires en détail." },

          { h2: "Les risques de la garde autonome" },
          { ul: [
            "**Perdre sa phrase de récupération** : il n'y a personne pour la réinitialiser.",
            "**Se faire voler sa phrase** par hameçonnage ou faux support.",
            "**Signer une transaction malveillante** sur un site piégé.",
            "**Se tromper d'adresse ou de réseau** lors d'un envoi.",
          ] },
          { tip: "La garde autonome n'est sûre que si vous suivez les bases : phrase sur papier, wallet matériel pour les gros montants, adresses copiées-collées et vérifiées." },

          { h2: "Comment choisir" },
          { ul: [
            "**Vous débutez avec un petit montant** : un wallet mobile simple suffit, l'essentiel est d'apprendre à bien noter la phrase.",
            "**Vous gardez une somme importante** : un wallet matériel, avec la phrase rangée en lieu sûr.",
            "**Vous échangez souvent** : une plateforme peut être pratique pour les échanges, mais n'y laissez que ce dont vous avez besoin.",
          ] },

          { h2: "Le modèle d'Ooble" },
          { p: `${F.fr.custody} Il n'y a donc pas de solde chez nous qui pourrait être bloqué ou perdu : dès que l'ordre est réglé, les USDC sont dans votre wallet, sous votre seul contrôle. ${F.fr.canafe}` },
        ],
        faq: [
          { q: "Ma crypto est-elle assurée sur une plateforme ?", a: "Généralement non, pas comme un dépôt bancaire. Certaines plateformes ont des assurances partielles, mais elles ne couvrent souvent ni la faillite ni toutes les situations." },
          { q: "Un émetteur peut-il geler mes USDC dans mon propre wallet ?", a: "Oui, Circle peut bloquer des adresses, par exemple sur demande des autorités dans des affaires de fraude ou de sanctions. C'est rare, mais c'est une caractéristique des stablecoins centralisés." },
          { q: "Puis-je acheter chez Ooble sans wallet ?", a: "Non. Il faut une adresse de wallet à votre nom sur l'un des quatre réseaux proposés, puisque nous ne gardons aucun solde." },
        ],
      },
      en: {
        title: "Keep Your Crypto Yourself or on a Platform?",
        seoTitle: "Self-Custody or Platform: Where to Keep Your Crypto",
        description: "“Not your keys, not your coins”: what self-custody means, what you risk by leaving funds on a platform (QuadrigaCX, FTX), and how to choose for your situation.",
        lead: "When you buy crypto, you have two options: leave it on the platform, like a bank balance, or withdraw it to a wallet only you hold the keys to. Crypto's big collapses have made this question very real.",
        summary: [
          "On a platform you have a promise of repayment; in your wallet you have the tokens themselves.",
          "The QuadrigaCX (2019) and FTX (2022) collapses hit customers who left their funds on the platform.",
          "Self-custody removes platform risk, but makes you solely responsible for your keys.",
          "Ooble holds no balance: your USDC goes straight to your wallet.",
        ],
        body: [
          { h2: "“Not your keys, not your coins”" },
          { p: "The phrase has become a crypto slogan: if you don't hold the keys, the crypto isn't really yours. On a platform, the platform holds the keys; you have a line in its database, in other words a claim against it." },

          { h2: "The two options side by side" },
          { table: {
            head: ["", "On a platform (custodial)", "In your wallet (self-custody)"],
            rows: [
              ["Who holds the keys", "The platform", "You"],
              ["If you forget your password", "Can be reset", "Only your recovery phrase saves you"],
              ["If the platform goes bankrupt", "You become a creditor", "No effect on your funds"],
              ["Account freeze or block", "Possible", "Impossible for a third party (except a token frozen by its issuer)"],
              ["Simplicity", "Very simple", "Takes a little learning"],
            ],
          } },

          { h2: "What the collapses taught us" },
          { ul: [
            "**QuadrigaCX** (Vancouver): after its founder died in late 2018, the platform owed about $215 million to some 76,000 customers. The Ontario Securities Commission concluded in 2020 that it was a fraud.",
            "**FTX** (November 2022): customer funds had been used by a related company. The founder was sentenced to 25 years in prison in March 2024.",
            "**Celsius** (July 2022): a court ruled that deposits in its “Earn” program belonged to the platform, not to customers.",
          ] },
          { p: "In every case, those who had withdrawn their crypto to their own wallet lost nothing because of the bankruptcy. Our article [Crypto's biggest collapses](/apprendre/faillites-crypto-lecons) tells these stories in detail." },

          { h2: "The risks of self-custody" },
          { ul: [
            "**Losing your recovery phrase**: there's no one to reset it.",
            "**Having your phrase stolen** through phishing or fake support.",
            "**Signing a malicious transaction** on a booby-trapped site.",
            "**Getting the address or network wrong** when sending.",
          ] },
          { tip: "Self-custody is only safe if you follow the basics: phrase on paper, hardware wallet for large amounts, addresses copy-pasted and checked." },

          { h2: "How to choose" },
          { ul: [
            "**You're starting with a small amount**: a simple mobile wallet is enough; the key is learning to write down the phrase properly.",
            "**You hold a significant amount**: a hardware wallet, with the phrase stored somewhere safe.",
            "**You trade often**: a platform can be handy for trading, but only leave there what you need.",
          ] },

          { h2: "Ooble's model" },
          { p: `${F.en.custody} So there's no balance with us that could be frozen or lost: as soon as the order settles, the USDC is in your wallet, under your sole control. ${F.en.canafe}` },
        ],
        faq: [
          { q: "Is my crypto insured on a platform?", a: "Generally not, not like a bank deposit. Some platforms have partial insurance, but it often covers neither bankruptcy nor every situation." },
          { q: "Can an issuer freeze USDC in my own wallet?", a: "Yes, Circle can block addresses, for example at the request of authorities in fraud or sanctions cases. It's rare, but it's a feature of centralized stablecoins." },
          { q: "Can I buy from Ooble without a wallet?", a: "No. You need a wallet address in your name on one of the four networks offered, since we hold no balance." },
        ],
      },
    },
  },
];
