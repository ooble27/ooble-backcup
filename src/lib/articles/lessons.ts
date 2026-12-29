import { D, F, type ArticleDraft } from "./shared";

/* Sécurité : les grandes faillites, et les pièges techniques (drainers, empoisonnement d'adresse). */

export const LESSONS: ArticleDraft[] = [
  /* ------------------------------------------------------------------ */
  {
    slug: "faillites-crypto-lecons",
    topic: "safety",
    published: D,
    updated: D,
    related: ["garde-autonome-ou-plateforme", "stablecoins-types", "arnaques-crypto"],
    copy: {
      fr: {
        title: "QuadrigaCX, FTX, Terra, Celsius : les grandes faillites de la crypto et leurs leçons",
        seoTitle: "Faillites crypto : QuadrigaCX, FTX, Terra et leçons",
        description: "Ce qui s'est vraiment passé chez QuadrigaCX, Mt. Gox, Terra, Celsius et FTX, et ce que chaque effondrement apprend pour protéger son argent aujourd'hui.",
        lead: "La crypto a connu des effondrements spectaculaires, dont un au Canada. Ce ne sont pas des histoires pour faire peur : chacune montre une erreur précise, souvent la même, qu'on peut éviter. Voici les faits, établis par les enquêtes et les tribunaux, et la leçon à en tirer.",
        summary: [
          "QuadrigaCX (Vancouver) : environ 76 000 clients ont perdu au moins 169 millions de dollars ; l'OSC a conclu à une fraude en 2020.",
          "Terra (mai 2022) : un stablecoin sans vraie réserve s'est effondré, effaçant environ 40 milliards de dollars.",
          "FTX (novembre 2022) : les fonds des clients avaient été détournés ; le fondateur a été condamné à 25 ans de prison.",
          "La leçon commune : ne laissez pas vos fonds chez un intermédiaire opaque, et méfiez-vous des rendements garantis.",
        ],
        body: [
          { h2: "Mt. Gox (2014) : la première grande chute" },
          { p: "Basée au Japon, Mt. Gox traitait la majorité des échanges de bitcoins au début des années 2010. En février 2014, elle a suspendu les retraits puis déclaré faillite après la disparition d'environ 850 000 bitcoins, à la suite de piratages répétés et non détectés. Les remboursements aux créanciers ont commencé en 2024, dix ans plus tard, et leur échéance a encore été repoussée à octobre 2027." },
          { tip: "Leçon : une plateforme peut perdre vos fonds pendant des années sans que vous le sachiez." },

          { h2: "QuadrigaCX (2019) : le cas canadien" },
          { p: "QuadrigaCX était la plus grande plateforme crypto du Canada. Son fondateur, Gerald Cotten, est mort en Inde en décembre 2018 ; la plateforme a affirmé qu'il était seul à détenir l'accès aux fonds. Elle devait environ 215 millions de dollars à quelque 76 000 clients." },
          { p: "Le rapport de la Commission des valeurs mobilières de l'Ontario (juin 2020) a établi que le problème n'était pas un mot de passe perdu :" },
          { ul: [
            "Cotten avait ouvert de faux comptes et fait des opérations fictives, environ 115 millions de dollars de pertes ;",
            "il avait perdu environ 28 millions de dollars de l'argent des clients en spéculant sur d'autres plateformes ;",
            "il s'était versé, à lui et à sa femme, environ 24 millions de dollars ;",
            "la plateforme fonctionnait en pratique comme une pyramide de Ponzi.",
          ] },
          { p: "Le syndic, EY, a versé un dividende intérimaire d'environ 13 % des créances en 2023 ; la faillite a été close en 2024." },
          { tip: "Leçon : sans registre, sans contrôle et sans séparation des fonds, rien ne protège les clients. C'est l'une des raisons pour lesquelles les règles canadiennes se sont durcies depuis." },

          { h2: "Terra / Luna (mai 2022) : le stablecoin qui n'en était pas un" },
          { p: "TerraUSD (UST) promettait de valoir 1 $ grâce à un mécanisme d'échange avec le jeton LUNA, sans réserve équivalente. Une plateforme liée, Anchor, offrait près de 20 % de rendement sur l'UST. Quand des retraits massifs ont commencé en mai 2022, le mécanisme a créé des milliards de LUNA, et les deux jetons se sont effondrés. Environ 40 milliards de dollars ont disparu." },
          { p: "Le fondateur, Do Kwon, a plaidé coupable de fraude aux États-Unis et a été condamné le 11 décembre 2025 à 15 ans de prison." },
          { tip: "Leçon : un rendement élevé et « garanti » sur un dollar numérique est un signal d'alarme. Voir [Les types de stablecoins](/apprendre/stablecoins-types)." },

          { h2: "Celsius et Voyager (juillet 2022) : quand « Earn » veut dire « prêter »" },
          { p: "Celsius promettait des intérêts élevés sur les cryptos déposées. En réalité, elle les prêtait et les investissait de façon risquée. Après Terra, elle a gelé les retraits puis fait faillite. Un tribunal a jugé que les dépôts du programme « Earn » appartenaient à Celsius : les clients étaient de simples créanciers. Son fondateur, Alex Mashinsky, a été condamné à 12 ans de prison en mai 2025. Voyager, autre prêteur, a fait faillite le même mois." },
          { tip: "Leçon : lisez les conditions. Un rendement sur vos cryptos veut souvent dire que vous les prêtez, avec le risque de ne jamais les revoir." },

          { h2: "FTX (novembre 2022) : la chute d'un géant" },
          { p: "FTX était l'une des plus grandes plateformes du monde. En quelques jours de novembre 2022, il est apparu que les fonds des clients avaient été transférés à Alameda Research, une société de trading liée au fondateur, Sam Bankman-Fried. La plateforme a fait faillite. Il a été reconnu coupable de fraude en novembre 2023 et condamné le 28 mars 2024 à 25 ans de prison." },
          { p: "Les clients sont remboursés en dollars, sur la base des prix du jour de la faillite (le bitcoin valait alors environ 16 900 $ US) : ils ne profitent pas de la hausse qui a suivi. Des dizaines de milliers de créanciers étaient au Canada." },
          { tip: "Leçon : la taille, la publicité et les célébrités ne garantissent rien. Seuls comptent la séparation des fonds et les contrôles." },

          { h2: "Ce que ces histoires ont en commun" },
          { table: {
            head: ["Faillite", "Erreur des clients… malgré eux", "Ce qui aurait protégé"],
            rows: [
              ["Mt. Gox", "Laisser les fonds sur la plateforme", "Retirer vers son propre wallet"],
              ["QuadrigaCX", "Faire confiance sans contrôle", "Plateforme encadrée, fonds séparés"],
              ["Terra", "Croire à un rendement garanti", "Un stablecoin avec de vraies réserves"],
              ["Celsius", "Prêter sans le savoir", "Lire les conditions, refuser les rendements opaques"],
              ["FTX", "Se fier à la réputation", "Ne garder sur une plateforme que le nécessaire"],
            ],
          } },

          { h2: "Comment Ooble est conçue" },
          { p: `${F.fr.custody} Nous ne prêtons pas, ne proposons pas de rendement, et ne gardons pas vos cryptos. ${F.fr.canafe}` },
        ],
        faq: [
          { q: "Les clients de QuadrigaCX ont-ils été remboursés ?", a: "En partie. Le syndic EY a versé un dividende intérimaire d'environ 13 % des créances en 2023, puis la faillite a été close en 2024. Les pertes sont restées très importantes." },
          { q: "Une faillite comme FTX pourrait-elle se reproduire ?", a: "Le risque existe chez tout intermédiaire qui garde des fonds. Les règles se sont renforcées dans de nombreux pays, mais la meilleure protection reste de ne pas laisser plus que nécessaire sur une plateforme." },
          { q: "L'USDC a-t-il été touché par ces faillites ?", a: "L'USDC a décroché brièvement en mars 2023 lors de la faillite de la Silicon Valley Bank, où Circle avait déposé une partie de ses réserves, puis est revenu à 1 $ en quelques jours." },
        ],
      },
      en: {
        title: "QuadrigaCX, FTX, Terra, Celsius: Crypto's Biggest Collapses and Their Lessons",
        seoTitle: "Crypto Collapses: QuadrigaCX, FTX, Terra, Lessons",
        description: "What really happened at QuadrigaCX, Mt. Gox, Terra, Celsius and FTX, and what each collapse teaches about protecting your money today.",
        lead: "Crypto has seen spectacular collapses, including one in Canada. These aren't scare stories: each shows a specific mistake, often the same one, that can be avoided. Here are the facts, established by investigations and courts, and the lesson to draw.",
        summary: [
          "QuadrigaCX (Vancouver): about 76,000 customers lost at least $169 million; the OSC concluded in 2020 it was a fraud.",
          "Terra (May 2022): a stablecoin with no real reserve collapsed, wiping out about $40 billion.",
          "FTX (November 2022): customer funds had been diverted; the founder was sentenced to 25 years in prison.",
          "The shared lesson: don't leave your funds with an opaque middleman, and be wary of guaranteed yields.",
        ],
        body: [
          { h2: "Mt. Gox (2014): the first big fall" },
          { p: "Based in Japan, Mt. Gox handled most bitcoin trading in the early 2010s. In February 2014 it halted withdrawals and then filed for bankruptcy after about 850,000 bitcoins went missing, following repeated, undetected hacks. Repayments to creditors began in 2024, ten years later, and their deadline has been pushed back again to October 2027." },
          { tip: "Lesson: a platform can lose your funds for years without you knowing." },

          { h2: "QuadrigaCX (2019): the Canadian case" },
          { p: "QuadrigaCX was Canada's largest crypto platform. Its founder, Gerald Cotten, died in India in December 2018; the platform said he alone held access to the funds. It owed about $215 million to some 76,000 customers." },
          { p: "The Ontario Securities Commission's report (June 2020) found the problem wasn't a lost password:" },
          { ul: [
            "Cotten had opened fake accounts and made fictitious trades, about $115 million in losses;",
            "he had lost about $28 million of customers' money speculating on other platforms;",
            "he had paid himself and his wife about $24 million;",
            "in practice, the platform operated like a Ponzi scheme.",
          ] },
          { p: "The trustee, EY, paid an interim dividend of about 13% of claims in 2023; the bankruptcy was closed in 2024." },
          { tip: "Lesson: with no records, no oversight and no segregation of funds, nothing protects customers. That's one reason Canadian rules have tightened since." },

          { h2: "Terra / Luna (May 2022): the stablecoin that wasn't" },
          { p: "TerraUSD (UST) promised to be worth $1 through a swap mechanism with the LUNA token, with no equivalent reserve. A related platform, Anchor, offered nearly 20% yield on UST. When mass withdrawals began in May 2022, the mechanism minted billions of LUNA and both tokens collapsed. About $40 billion vanished." },
          { p: "The founder, Do Kwon, pleaded guilty to fraud in the United States and was sentenced on December 11, 2025 to 15 years in prison." },
          { tip: "Lesson: a high, “guaranteed” yield on a digital dollar is a red flag. See [Types of stablecoins](/apprendre/stablecoins-types)." },

          { h2: "Celsius and Voyager (July 2022): when “Earn” means “lend”" },
          { p: "Celsius promised high interest on deposited crypto. In reality it lent and invested it riskily. After Terra, it froze withdrawals and went bankrupt. A court ruled that deposits in the “Earn” program belonged to Celsius: customers were mere creditors. Its founder, Alex Mashinsky, was sentenced to 12 years in prison in May 2025. Voyager, another lender, went bankrupt the same month." },
          { tip: "Lesson: read the terms. A yield on your crypto often means you're lending it, with the risk of never seeing it again." },

          { h2: "FTX (November 2022): a giant falls" },
          { p: "FTX was one of the world's largest platforms. Within a few days in November 2022, it emerged that customer funds had been moved to Alameda Research, a trading firm tied to the founder, Sam Bankman-Fried. The platform went bankrupt. He was found guilty of fraud in November 2023 and sentenced on March 28, 2024 to 25 years in prison." },
          { p: "Customers are being repaid in dollars, based on prices on the day of the bankruptcy (bitcoin was then about US$16,900): they don't benefit from the rally that followed. Tens of thousands of creditors were in Canada." },
          { tip: "Lesson: size, advertising and celebrities guarantee nothing. Only segregated funds and oversight count." },

          { h2: "What these stories have in common" },
          { table: {
            head: ["Collapse", "Customers' mistake… through no fault of their own", "What would have protected them"],
            rows: [
              ["Mt. Gox", "Leaving funds on the platform", "Withdrawing to their own wallet"],
              ["QuadrigaCX", "Trusting without oversight", "A regulated platform, segregated funds"],
              ["Terra", "Believing in a guaranteed yield", "A stablecoin with real reserves"],
              ["Celsius", "Lending without knowing it", "Reading the terms, refusing opaque yields"],
              ["FTX", "Relying on reputation", "Keeping only what's needed on a platform"],
            ],
          } },

          { h2: "How Ooble is designed" },
          { p: `${F.en.custody} We don't lend, we don't offer yield, and we don't hold your crypto. ${F.en.canafe}` },
        ],
        faq: [
          { q: "Were QuadrigaCX customers repaid?", a: "Partly. The trustee EY paid an interim dividend of about 13% of claims in 2023, and the bankruptcy was closed in 2024. Losses remained very large." },
          { q: "Could a collapse like FTX happen again?", a: "The risk exists with any middleman that holds funds. Rules have tightened in many countries, but the best protection is still not to leave more than necessary on a platform." },
          { q: "Was USDC affected by these collapses?", a: "USDC briefly lost its peg in March 2023 when Silicon Valley Bank failed, where Circle held part of its reserves, then returned to $1 within days." },
        ],
      },
    },
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "phishing-drainer-empoisonnement-adresse",
    topic: "safety",
    published: D,
    updated: D,
    related: ["arnaques-crypto", "adresse-wallet-erreurs", "smart-contracts"],
    copy: {
      fr: {
        title: "Hameçonnage, drainers et empoisonnement d'adresse : les pièges techniques",
        seoTitle: "Phishing crypto, drainers, empoisonnement d'adresse",
        description: "Faux sites, signatures qui vident un wallet, fausses adresses glissées dans votre historique, échange de carte SIM : comment fonctionnent les attaques techniques en crypto et comment s'en protéger.",
        lead: "Les escrocs n'ont pas besoin de pirater la blockchain : il leur suffit de vous faire signer la mauvaise chose ou copier la mauvaise adresse. Ces attaques sont techniques en apparence, mais elles reposent toutes sur un moment d'inattention. Les connaître, c'est déjà les déjouer.",
        summary: [
          "Un « drainer » est un site piégé qui vous fait signer une autorisation permettant de vider votre wallet.",
          "L'empoisonnement d'adresse glisse dans votre historique une fausse adresse qui ressemble à la vraie.",
          "En décembre 2025, une victime a envoyé environ 50 millions de dollars à une adresse copiée par erreur dans son historique.",
          "Les défenses : vérifier l'adresse en entier, lire chaque signature, limiter les autorisations, préférer une application d'authentification aux SMS.",
        ],
        body: [
          { h2: "1. L'hameçonnage (phishing)" },
          { p: "Un faux site copie à l'identique celui d'un wallet, d'une plateforme ou d'une application DeFi. Vous y arrivez par une publicité, un courriel, un message privé ou un résultat de recherche commandité. Il vous demande votre phrase de récupération, ou de « connecter » votre wallet." },
          { ul: [
            "Tapez vous-même l'adresse des sites importants, ou utilisez un favori enregistré.",
            "Méfiez-vous des liens dans les publicités, les messages privés et les courriels « urgents ».",
            "Aucun site légitime n'a besoin de votre phrase de récupération.",
          ] },

          { h2: "2. Les drainers : signer, c'est donner" },
          { p: "Un **drainer** est un ensemble d'outils vendus aux escrocs. Le faux site vous propose un « mint » gratuit, un remboursement, une réclamation de jetons. Il vous fait signer une transaction ou un message qui donne en réalité une **autorisation** sur vos jetons. Une fois signée, le contrat de l'escroc transfère vos fonds, parfois des heures plus tard." },
          { ul: [
            "**« Approve » illimité** : vous autorisez un contrat à dépenser tous vos USDC.",
            "**Signatures de type « Permit »** : un simple message signé, sans frais de gas, qui vaut autorisation.",
            "**« SetApprovalForAll »** sur des NFT : l'accès à toute une collection.",
          ] },
          { tip: "Si votre wallet affiche « approve », « permit » ou « set approval for all » alors que vous ne faites qu'un essai ou une réclamation, arrêtez. Révoquez régulièrement les autorisations inutiles depuis votre wallet ou l'explorateur du réseau." },

          { h2: "3. L'empoisonnement d'adresse" },
          { p: "C'est l'attaque la plus sournoise, parce qu'elle vise un geste que tout le monde fait : copier une adresse depuis son historique." },
          { steps: [
            "Vous envoyez régulièrement des USDC à une adresse, par exemple 0x8F3a…91Cd.",
            "L'escroc génère une adresse qui commence et finit pareil : 0x8F3a…91Cd, mais différente au milieu.",
            "Il vous envoie un montant minuscule (ou un faux jeton) depuis cette adresse : elle apparaît dans votre historique.",
            "La fois suivante, vous copiez l'adresse dans l'historique… et c'est la sienne.",
          ] },
          { p: "Le 20 décembre 2025, une victime a ainsi envoyé l'équivalent d'environ 50 millions de dollars en stablecoins à une adresse copiée par erreur. L'envoi ne pouvait pas être annulé." },
          { tip: "Ne copiez jamais une adresse depuis l'historique des transactions. Utilisez le carnet d'adresses de votre wallet, ou recopiez-la depuis la source d'origine, et vérifiez-la en entier, pas seulement le début et la fin. Pour un gros montant, faites un petit envoi test." },

          { h2: "4. L'échange de carte SIM" },
          { p: "L'escroc convainc votre opérateur de transférer votre numéro de téléphone sur sa carte SIM. Il reçoit alors vos codes SMS et peut réinitialiser vos comptes." },
          { ul: [
            "Utilisez une **application d'authentification** ou une clé de sécurité plutôt que les SMS.",
            "Demandez à votre opérateur un NIP ou une protection contre le transfert de numéro.",
            "N'affichez pas publiquement que vous détenez des cryptos.",
          ] },

          { h2: "5. Les logiciels malveillants" },
          { ul: [
            "**Remplaceurs de presse-papiers** : ils changent l'adresse copiée par celle de l'escroc au moment du collage. Vérifiez toujours l'adresse collée.",
            "**Fausses applications** de wallet ou de « portefeuille gratuit ».",
            "**Extensions de navigateur** malveillantes. Installez le minimum, depuis des sources officielles.",
          ] },

          { h2: "La liste à garder sous la main" },
          { ul: [
            "Phrase de récupération : jamais tapée sur un site, jamais partagée.",
            "Adresse : copiée depuis la source, vérifiée en entier, jamais depuis l'historique.",
            "Signature : lue avant d'être confirmée, refusée si elle donne une autorisation inattendue.",
            "Autorisations : revues et révoquées régulièrement.",
            "Comptes : protégés par une application d'authentification, pas par SMS.",
            "Gros montants : sur un wallet matériel, avec un envoi test d'abord.",
          ] },
          { note: "Si vous êtes victime d'une fraude au Canada, signalez-la au Centre antifraude du Canada (1-888-495-8501) et à votre police locale. Si la fraude touche un compte Ooble, écrivez-nous immédiatement depuis l'app." },
        ],
        faq: [
          { q: "Peut-on récupérer des fonds volés par un drainer ?", a: "Très rarement. Les transactions sont définitives. Il faut signaler la fraude, révoquer les autres autorisations, et transférer ce qui reste vers un nouveau wallet." },
          { q: "J'ai reçu un petit montant d'une adresse inconnue, que faire ?", a: "Rien : ne l'utilisez pas et ne copiez jamais cette adresse. C'est souvent le début d'une tentative d'empoisonnement d'adresse." },
          { q: "Le support d'Ooble peut-il me demander de connecter mon wallet ?", a: "Non. Ooble n'a besoin que de votre adresse publique pour vous envoyer des USDC. Nous ne vous demanderons jamais de connecter votre wallet à un site ni de signer quoi que ce soit." },
        ],
      },
      en: {
        title: "Phishing, Drainers and Address Poisoning: The Technical Traps",
        seoTitle: "Crypto Phishing, Drainers, Address Poisoning",
        description: "Fake sites, signatures that empty a wallet, fake addresses slipped into your history, SIM swaps: how technical crypto attacks work and how to protect yourself.",
        lead: "Scammers don't need to hack the blockchain: they just need you to sign the wrong thing or copy the wrong address. These attacks look technical, but they all rely on a moment of inattention. Knowing them is half the battle.",
        summary: [
          "A “drainer” is a booby-trapped site that gets you to sign an approval letting it empty your wallet.",
          "Address poisoning slips a fake address that looks like the real one into your history.",
          "In December 2025, a victim sent about $50 million to an address mistakenly copied from their history.",
          "Defences: check the full address, read every signature, limit approvals, use an authenticator app rather than SMS.",
        ],
        body: [
          { h2: "1. Phishing" },
          { p: "A fake site copies a wallet, platform or DeFi app exactly. You land on it through an ad, an email, a direct message or a sponsored search result. It asks for your recovery phrase, or to “connect” your wallet." },
          { ul: [
            "Type the address of important sites yourself, or use a saved bookmark.",
            "Be wary of links in ads, direct messages and “urgent” emails.",
            "No legitimate site needs your recovery phrase.",
          ] },

          { h2: "2. Drainers: signing is giving" },
          { p: "A **drainer** is a toolkit sold to scammers. The fake site offers a free “mint”, a refund, a token claim. It gets you to sign a transaction or message that actually grants an **approval** over your tokens. Once signed, the scammer's contract moves your funds, sometimes hours later." },
          { ul: [
            "**Unlimited “approve”**: you let a contract spend all your USDC.",
            "**“Permit”-style signatures**: a simple signed message, no gas fee, that acts as an approval.",
            "**“SetApprovalForAll”** on NFTs: access to a whole collection.",
          ] },
          { tip: "If your wallet shows “approve”, “permit” or “set approval for all” when you're only testing or claiming something, stop. Regularly revoke approvals you don't need from your wallet or the network's explorer." },

          { h2: "3. Address poisoning" },
          { p: "It's the sneakiest attack, because it targets something everyone does: copying an address from their history." },
          { steps: [
            "You regularly send USDC to an address, say 0x8F3a…91Cd.",
            "The scammer generates an address that starts and ends the same: 0x8F3a…91Cd, but different in the middle.",
            "They send you a tiny amount (or a fake token) from it: it shows up in your history.",
            "Next time, you copy the address from your history… and it's theirs.",
          ] },
          { p: "On December 20, 2025, a victim sent the equivalent of about $50 million in stablecoins this way to a mistakenly copied address. The transfer couldn't be reversed." },
          { tip: "Never copy an address from your transaction history. Use your wallet's address book, or copy it again from the original source, and check all of it, not just the start and end. For a large amount, send a small test first." },

          { h2: "4. SIM swapping" },
          { p: "The scammer convinces your carrier to move your phone number to their SIM card. They then receive your SMS codes and can reset your accounts." },
          { ul: [
            "Use an **authenticator app** or a security key rather than SMS.",
            "Ask your carrier for a PIN or port-out protection.",
            "Don't advertise publicly that you hold crypto.",
          ] },

          { h2: "5. Malware" },
          { ul: [
            "**Clipboard hijackers**: they swap the copied address for the scammer's when you paste. Always check the pasted address.",
            "**Fake wallet** or “free wallet” apps.",
            "**Malicious browser extensions**. Install as few as possible, from official sources.",
          ] },

          { h2: "The checklist to keep handy" },
          { ul: [
            "Recovery phrase: never typed into a site, never shared.",
            "Address: copied from the source, checked in full, never from history.",
            "Signature: read before confirming, refused if it grants an unexpected approval.",
            "Approvals: reviewed and revoked regularly.",
            "Accounts: protected by an authenticator app, not SMS.",
            "Large amounts: on a hardware wallet, with a test transfer first.",
          ] },
          { note: "If you're a fraud victim in Canada, report it to the Canadian Anti-Fraud Centre (1-888-495-8501) and your local police. If the fraud involves an Ooble account, write to us right away from the app." },
        ],
        faq: [
          { q: "Can funds stolen by a drainer be recovered?", a: "Very rarely. Transactions are final. Report the fraud, revoke other approvals, and move what's left to a new wallet." },
          { q: "I received a small amount from an unknown address. What should I do?", a: "Nothing: don't use it and never copy that address. It's often the start of an address-poisoning attempt." },
          { q: "Can Ooble support ask me to connect my wallet?", a: "No. Ooble only needs your public address to send you USDC. We will never ask you to connect your wallet to a site or sign anything." },
        ],
      },
    },
  },
];
