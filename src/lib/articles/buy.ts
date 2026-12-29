import { BUY_STEPS, D, F, type ArticleDraft } from "./shared";

/* Acheter et vendre : guide principal, Interac, Québec, vente. */

export const BUY: ArticleDraft[] = [
  /* ------------------------------------------------------------------ */
  {
    slug: "acheter-usdc-canada",
    topic: "buy",
    published: D,
    updated: D,
    related: ["acheter-crypto-interac", "usdc-c-est-quoi", "quel-reseau-choisir-usdc"],
    copy: {
      fr: {
        title: "Acheter des USDC au Canada : le guide complet",
        seoTitle: "Acheter des USDC au Canada : le guide complet (2026)",
        description: "Comment acheter des USDC au Canada en dollars canadiens : wallet, vérification d'identité, paiement Interac, choix du réseau, frais expliqués avec exemples, limites et erreurs à éviter.",
        lead: "L'USDC est une cryptomonnaie stable dont la valeur suit le dollar américain. Au Canada, on peut en acheter avec des dollars canadiens, par virement Interac, et les recevoir directement dans son propre wallet. Ce guide vous accompagne du premier clic jusqu'à la vérification de la transaction sur la blockchain, avec des exemples chiffrés et les erreurs que nous voyons le plus souvent.",
        summary: [
          "Il vous faut un compte bancaire canadien à votre nom, un wallet qui vous appartient et une vérification d'identité, faite une seule fois.",
          "Vous payez par virement Interac à interac@ooble.ca, avec le montant exact et la référence de l'ordre.",
          "Le prix affiché comprend tout (cours du marché + 2 %) et il est garanti 15 minutes.",
          "Le réseau choisi doit être celui de votre wallet : c'est l'erreur la plus coûteuse.",
          "100 $ minimum par ordre, 9 999 $ par 24 heures ; au-delà, le bureau OTC prend le relais.",
        ],
        body: [
          { h2: "Pourquoi acheter des USDC" },
          { p: "Contrairement au bitcoin ou à l'ether, l'USDC ne cherche pas à prendre de la valeur : un USDC vaut environ un dollar américain. On l'achète pour autre chose que la spéculation." },
          { ul: [
            "**Envoyer de l'argent** à l'étranger ou à un proche, à toute heure, sans attendre l'ouverture d'une banque.",
            "**Payer un fournisseur ou un service** qui accepte les cryptomonnaies stables.",
            "**Détenir des dollars américains** sur la blockchain, par exemple avant un voyage ou pour un achat en USD.",
            "**Utiliser des applications crypto** qui fonctionnent en USDC.",
          ] },
          { p: "Si vous découvrez l'USDC, lisez d'abord [C'est quoi l'USDC ?](/apprendre/usdc-c-est-quoi) : vous comprendrez comment il garde sa valeur et quels risques il comporte." },

          { h2: "Ce qu'il vous faut avant de commencer" },
          { ul: [
            "**Un compte bancaire canadien à votre nom**, qui permet les virements Interac. Un compte conjoint convient si votre nom y figure.",
            "**Un wallet qui vous appartient**, compatible avec le réseau que vous choisirez.",
            "**Vos documents** : une pièce d'identité avec photo, votre téléphone pour le selfie et une preuve d'adresse de moins de 3 mois.",
            "**Avoir au moins 18 ans** et vivre au Canada.",
          ] },

          { h2: "Préparer son wallet" },
          { p: "Un wallet (portefeuille crypto) est une application qui garde vos clés et vous donne une adresse pour recevoir des fonds. Chez Ooble, vos USDC sont envoyés directement à cette adresse : nous ne gardons rien pour vous." },
          { p: "À la création du wallet, l'application vous donne une **phrase secrète** de 12 ou 24 mots. C'est la seule façon de récupérer vos fonds si vous perdez votre téléphone, et quiconque la connaît peut vider votre wallet." },
          { ul: [
            "Écrivez la phrase sur papier et rangez-la en lieu sûr. Pas de capture d'écran, pas de note dans le nuage.",
            "Ne la donnez à personne, même à quelqu'un qui prétend venir d'Ooble ou du support du wallet.",
            "Repérez l'écran « Recevoir » : c'est là que se trouve votre adresse, avec le réseau indiqué.",
          ] },
          { tip: "Première fois ? Commencez par un petit ordre (100 $). Une fois les USDC visibles dans votre wallet, vous saurez que l'adresse et le réseau sont les bons, et vous pourrez acheter plus en toute confiance." },

          { h2: "Étape 1 : faire vérifier son identité" },
          { p: F.fr.kyc },
          { p: "Cette vérification n'est pas propre à Ooble : toute entreprise qui échange des cryptomonnaies contre des dollars au Canada doit connaître ses clients. Quelques conseils pour un dossier accepté du premier coup :" },
          { ul: [
            "**Pièce d'identité** : à plat, bien éclairée, les quatre coins visibles, sans reflet sur la photo.",
            "**Selfie** : visage dégagé, sans lunettes de soleil ni casquette, dans une pièce éclairée.",
            "**Preuve d'adresse** : une facture, un relevé bancaire ou un avis du gouvernement de moins de 3 mois, à votre nom, avec la même adresse que celle déclarée.",
            "**Votre nom** doit être votre nom légal complet, celui de votre pièce d'identité et de votre compte bancaire.",
          ] },
          { p: "Le [guide vidéo](/guide/verifier-identite) montre chaque écran de la vérification." },

          { h2: "Étape 2 : passer l'ordre et payer" },
          { steps: BUY_STEPS.fr },
          { p: "Le virement doit venir d'un compte bancaire à votre nom. Un paiement envoyé par une autre personne (conjoint, ami, employeur) est refusé et remboursé à son expéditeur. Les règles du virement sont détaillées dans [Acheter de la crypto avec Interac](/apprendre/acheter-crypto-interac)." },

          { h2: "Étape 3 : vérifier la réception" },
          { p: "Quand vos USDC partent, le courriel de confirmation et le détail de l'ordre contiennent un lien vers l'**explorateur de la blockchain** (BscScan, PolygonScan, Solscan ou Snowtrace selon le réseau). C'est la preuve publique de l'envoi. Sur cette page, vérifiez trois choses :" },
          { ul: [
            "le statut de la transaction : réussie (« Success ») ;",
            "l'adresse de destination : c'est bien la vôtre ;",
            "le jeton et le montant : USDC, et le nombre affiché dans votre ordre.",
          ] },
          { p: "Si la transaction est réussie mais que votre wallet n'affiche rien, vérifiez que le wallet est réglé sur le bon réseau. Au besoin, ajoutez le jeton USDC à la main avec l'adresse de son contrat : elle est donnée réseau par réseau dans [Quel réseau choisir](/apprendre/quel-reseau-choisir-usdc)." },

          { h2: "Combien ça coûte : exemples" },
          { p: F.fr.fees },
          { p: "Prenons un cours **fictif** de 1,40 $ CA pour 1 USDC. Avec la marge de 2 %, le prix affiché tourne autour de 1,428 $ par USDC :" },
          { table: {
            head: ["Vous payez", "Prix par USDC (exemple)", "Vous recevez environ"],
            rows: [
              ["100 $", "1,428 $", "70,0 USDC"],
              ["500 $", "1,428 $", "350,1 USDC"],
              ["1 000 $", "1,428 $", "700,3 USDC"],
              ["5 000 $", "1,428 $", "3 501,4 USDC"],
            ],
          } },
          { p: "Le vrai cours change en continu, surtout avec le taux de change entre le dollar américain et le dollar canadien. L'écran de commande affiche toujours le montant exact avant que vous validiez." },
          { tip: "Pour comparer deux plateformes, ne regardez pas seulement les « frais » annoncés : comparez le **nombre d'USDC qui arrive réellement dans votre wallet** pour le même montant en dollars. C'est là que se cachent l'écart de change, les frais de retrait et les frais de carte." },

          { h2: "Limites et gros montants" },
          { p: F.fr.limits },
          { p: "Votre banque fixe aussi son propre plafond d'envoi Interac par jour. Si le vôtre est trop bas, créez plusieurs ordres plus petits et payez chacun séparément avec sa propre référence, ou demandez à votre banque si elle peut relever le plafond." },

          { h2: "Quel réseau choisir" },
          { p: `${F.fr.networks} Il n'y a pas de « meilleur » réseau : le bon est celui que votre wallet ou votre destinataire utilise.` },
          { table: {
            head: ["Réseau", "Adresse", "Jeton pour les frais"],
            rows: [
              ["[BNB Chain](/apprendre/acheter-usdc-bnb-chain)", "commence par 0x", "BNB"],
              ["[Polygon](/apprendre/acheter-usdc-polygon)", "commence par 0x", "POL"],
              ["[Solana](/apprendre/acheter-usdc-solana)", "lettres et chiffres, sans 0x", "SOL"],
              ["[Avalanche](/apprendre/acheter-usdc-avalanche)", "commence par 0x", "AVAX"],
            ],
          } },
          { p: "Le « jeton pour les frais » ne vous concerne pas pour recevoir. Il vous servira plus tard, quand vous voudrez **déplacer** vos USDC depuis votre wallet : chaque envoi sur la blockchain se paie dans le jeton du réseau." },

          { h2: "Les erreurs que nous voyons le plus souvent" },
          { ul: [
            "**Mauvais réseau** : une adresse 0x choisie sur Polygon alors que le wallet attend BNB Chain.",
            "**Virement depuis le compte d'une autre personne** : il est refusé et remboursé, même avec la bonne référence.",
            "**Référence oubliée ou modifiée** dans le champ « Message » : le paiement doit alors être rapproché à la main, ce qui prend plus de temps.",
            "**Un virement pour plusieurs ordres**, ou un ordre payé en deux virements.",
            "**Un second virement envoyé pour « corriger »** une erreur : écrivez plutôt au support avec la référence.",
          ] },

          { h2: "Pourquoi acheter auprès d'une entreprise inscrite" },
          { p: `${F.fr.canafe} ${F.fr.custody}` },
          { p: "Concrètement, une entreprise inscrite doit vérifier l'identité de ses clients, conserver ses dossiers et déclarer les opérations prévues par la loi. Vous savez à qui vous envoyez votre argent, et vous pouvez vérifier son inscription vous-même : voyez [Acheter de la crypto au Canada : est-ce légal ?](/apprendre/crypto-legal-canada)." },
        ],
        faq: [
          { q: "Peut-on acheter des USDC avec des dollars canadiens ?", a: "Oui. Avec Ooble, vous payez en dollars canadiens par virement Interac et recevez des USDC dans votre wallet, sur BNB Chain, Polygon, Solana ou Avalanche." },
          { q: "Quel est le montant minimum pour acheter des USDC ?", a: "100 $ par ordre. Les achats sont limités à 9 999 $ sur 24 heures ; au-delà, le bureau OTC traite les montants à partir de 10 000 $." },
          { q: "Combien de temps pour recevoir ses USDC ?", a: "En général quelques minutes après le virement Interac, à toute heure, quand le virement respecte les règles affichées. Les gros montants et les virements qui ne respectent pas les règles sont vérifiés par l'équipe aux heures d'ouverture." },
          { q: "Faut-il un wallet pour acheter des USDC ?", a: "Oui. Ooble ne garde aucun solde : vos USDC sont envoyés directement à l'adresse de votre wallet." },
          { q: "Le taux peut-il changer après avoir validé l'ordre ?", a: "Le taux affiché est garanti 15 minutes à partir de la création de l'ordre. Envoyez votre virement dans ce délai pour en profiter." },
        ],
      },
      en: {
        title: "How to Buy USDC in Canada: the Complete Guide",
        seoTitle: "How to Buy USDC in Canada: Complete Guide (2026)",
        description: "How to buy USDC in Canada with Canadian dollars: wallet, identity check, Interac e-Transfer, choosing a network, fees explained with examples, limits and mistakes to avoid.",
        lead: "USDC is a stablecoin whose value tracks the US dollar. In Canada you can buy it with Canadian dollars by Interac e-Transfer and receive it straight in your own wallet. This guide walks you from the first click to checking the transaction on the blockchain, with worked examples and the mistakes we see most often.",
        summary: [
          "You need a Canadian bank account in your name, a wallet you own, and a one-time identity check.",
          "You pay by Interac e-Transfer to interac@ooble.ca, with the exact amount and the order reference.",
          "The price shown includes everything (market rate + 2%) and is locked for 15 minutes.",
          "The network you pick must be your wallet's: it's the most expensive mistake.",
          "$100 minimum per order, $9,999 per 24 hours; above that, the OTC desk takes over.",
        ],
        body: [
          { h2: "Why buy USDC" },
          { p: "Unlike bitcoin or ether, USDC isn't trying to grow in value: one USDC is worth about one US dollar. People buy it for reasons other than speculation." },
          { ul: [
            "**Sending money** abroad or to family, at any hour, without waiting for a bank to open.",
            "**Paying a supplier or service** that accepts stablecoins.",
            "**Holding US dollars** on the blockchain, for example before a trip or a USD purchase.",
            "**Using crypto apps** that run on USDC.",
          ] },
          { p: "New to USDC? Read [What is USDC?](/apprendre/usdc-c-est-quoi) first: you'll see how it keeps its value and what risks it carries." },

          { h2: "What you need before you start" },
          { ul: [
            "**A Canadian bank account in your name** that can send Interac e-Transfers. A joint account works if your name is on it.",
            "**A wallet you own**, compatible with the network you'll choose.",
            "**Your documents**: a photo ID, your phone for the selfie, and a proof of address less than 3 months old.",
            "**Being at least 18** and living in Canada.",
          ] },

          { h2: "Setting up your wallet" },
          { p: "A wallet is an app that holds your keys and gives you an address to receive funds. At Ooble, your USDC is sent straight to that address: we don't keep anything for you." },
          { p: "When you create the wallet, the app gives you a **secret phrase** of 12 or 24 words. It's the only way to recover your funds if you lose your phone, and anyone who knows it can empty your wallet." },
          { ul: [
            "Write the phrase on paper and store it somewhere safe. No screenshots, no cloud notes.",
            "Never give it to anyone, even someone claiming to be from Ooble or the wallet's support.",
            "Find the “Receive” screen: that's where your address is, with its network.",
          ] },
          { tip: "First time? Start with a small order ($100). Once the USDC shows up in your wallet, you know the address and network are right, and you can buy more with confidence." },

          { h2: "Step 1: verify your identity" },
          { p: F.en.kyc },
          { p: "This isn't specific to Ooble: every business that exchanges crypto for dollars in Canada must know its customers. A few tips to get approved the first time:" },
          { ul: [
            "**ID**: flat, well lit, all four corners visible, no glare on the photo.",
            "**Selfie**: face uncovered, no sunglasses or cap, in a well-lit room.",
            "**Proof of address**: a bill, bank statement or government notice less than 3 months old, in your name, showing the address you declared.",
            "**Your name** must be your full legal name, as on your ID and bank account.",
          ] },
          { p: "The [video guide](/guide/verifier-identite) shows every screen of the check." },

          { h2: "Step 2: place your order and pay" },
          { steps: BUY_STEPS.en },
          { p: "The transfer must come from a bank account in your name. A payment sent by someone else (spouse, friend, employer) is refused and refunded to its sender. The transfer rules are in [Buying crypto with Interac](/apprendre/acheter-crypto-interac)." },

          { h2: "Step 3: check that it arrived" },
          { p: "When your USDC goes out, the confirmation email and the order details link to the **blockchain explorer** (BscScan, PolygonScan, Solscan or Snowtrace depending on the network). It's the public proof of the transfer. On that page, check three things:" },
          { ul: [
            "the transaction status: successful (“Success”);",
            "the destination address: it's yours;",
            "the token and amount: USDC, and the number shown in your order.",
          ] },
          { p: "If the transaction succeeded but your wallet shows nothing, make sure the wallet is set to the right network. If needed, add the USDC token manually with its contract address: it's listed network by network in [Which network to choose](/apprendre/quel-reseau-choisir-usdc)." },

          { h2: "What it costs: examples" },
          { p: F.en.fees },
          { p: "Take a **made-up** rate of CA$1.40 per USDC. With the 2% margin, the price shown is around $1.428 per USDC:" },
          { table: {
            head: ["You pay", "Price per USDC (example)", "You receive about"],
            rows: [
              ["$100", "$1.428", "70.0 USDC"],
              ["$500", "$1.428", "350.1 USDC"],
              ["$1,000", "$1.428", "700.3 USDC"],
              ["$5,000", "$1.428", "3,501.4 USDC"],
            ],
          } },
          { p: "The real rate moves all the time, mostly with the US/Canadian dollar exchange rate. The order screen always shows the exact amount before you confirm." },
          { tip: "To compare two platforms, don't just look at advertised “fees”: compare **how much USDC actually lands in your wallet** for the same dollar amount. That's where exchange spreads, withdrawal fees and card fees hide." },

          { h2: "Limits and large amounts" },
          { p: F.en.limits },
          { p: "Your bank also sets its own daily Interac sending limit. If yours is too low, create several smaller orders and pay each one separately with its own reference, or ask your bank whether it can raise the limit." },

          { h2: "Which network to choose" },
          { p: `${F.en.networks} There's no “best” network: the right one is the one your wallet or recipient uses.` },
          { table: {
            head: ["Network", "Address", "Fee token"],
            rows: [
              ["[BNB Chain](/apprendre/acheter-usdc-bnb-chain)", "starts with 0x", "BNB"],
              ["[Polygon](/apprendre/acheter-usdc-polygon)", "starts with 0x", "POL"],
              ["[Solana](/apprendre/acheter-usdc-solana)", "letters and digits, no 0x", "SOL"],
              ["[Avalanche](/apprendre/acheter-usdc-avalanche)", "starts with 0x", "AVAX"],
            ],
          } },
          { p: "You don't need the “fee token” to receive. You'll need it later, when you want to **move** your USDC out of your wallet: every blockchain transfer is paid in the network's token." },

          { h2: "The mistakes we see most often" },
          { ul: [
            "**Wrong network**: a 0x address used on Polygon while the wallet expects BNB Chain.",
            "**Transfer from someone else's account**: it's refused and refunded, even with the right reference.",
            "**Missing or edited reference** in the “Message” field: the payment then has to be matched by hand, which takes longer.",
            "**One transfer for several orders**, or one order paid in two transfers.",
            "**A second transfer sent to “fix”** a mistake: write to support with the reference instead.",
          ] },

          { h2: "Why buy from a registered business" },
          { p: `${F.en.canafe} ${F.en.custody}` },
          { p: "In practice, a registered business must verify its customers' identity, keep records and report the transactions the law requires. You know who you're sending money to, and you can check the registration yourself: see [Is it legal to buy crypto in Canada?](/apprendre/crypto-legal-canada)." },
        ],
        faq: [
          { q: "Can you buy USDC with Canadian dollars?", a: "Yes. With Ooble you pay in Canadian dollars by Interac e-Transfer and receive USDC in your wallet, on BNB Chain, Polygon, Solana or Avalanche." },
          { q: "What is the minimum to buy USDC?", a: "$100 per order. Purchases are capped at $9,999 per 24 hours; above that, the OTC desk handles amounts from $10,000." },
          { q: "How long does it take to receive USDC?", a: "Usually a few minutes after the Interac e-Transfer, at any hour, when the transfer follows the rules shown. Large amounts and transfers that don't follow the rules are reviewed by the team during business hours." },
          { q: "Do I need a wallet to buy USDC?", a: "Yes. Ooble never holds a balance: your USDC is sent straight to your wallet address." },
          { q: "Can the rate change after I confirm the order?", a: "The rate shown is locked for 15 minutes from when the order is created. Send your transfer within that window to get it." },
        ],
      },
    },
  },
  /* ------------------------------------------------------------------ */
  {
    slug: "acheter-crypto-interac",
    topic: "buy",
    published: D,
    updated: D,
    related: ["acheter-usdc-canada", "vendre-usdc-dollars-canadiens", "arnaques-crypto"],
    copy: {
      fr: {
        title: "Acheter de la crypto avec Interac : comment ça marche",
        seoTitle: "Acheter de la crypto avec Interac au Canada",
        description: "Payer un achat de crypto par virement Interac : dépôt automatique, les quatre règles et pourquoi elles existent, le pas à pas dans votre banque, les plafonds et quoi faire en cas d'erreur.",
        lead: "Le virement Interac est le moyen le plus simple de payer de la crypto au Canada : pas de carte de crédit, pas de virement international, juste l'application de votre banque. Encore faut-il comprendre comment le paiement est reconnu, pour qu'il soit traité en quelques minutes plutôt qu'en quelques heures.",
        summary: [
          "interac@ooble.ca est en dépôt automatique : aucune question de sécurité à inventer.",
          "Quatre règles : montant exact, référence dans le « Message », compte à votre nom, un virement par ordre.",
          "Respectées, elles permettent un traitement automatique, en général en quelques minutes, à toute heure.",
          "En cas d'erreur, votre argent n'est pas perdu : n'envoyez pas de second virement, écrivez au support.",
        ],
        body: [
          { h2: "Le virement Interac en deux mots" },
          { p: "Interac est le réseau qui relie les banques canadiennes. Un virement Interac part de votre application bancaire vers une adresse courriel, et l'argent arrive en général en quelques minutes. Presque toutes les banques et caisses canadiennes le proposent, souvent sans frais." },
          { p: "Pour un achat de crypto, il a deux avantages sur la carte de crédit : il n'y a pas de frais de carte, et il ne risque pas d'être traité comme une **avance de fonds**, ce que font certaines banques pour les achats de cryptomonnaies." },

          { h2: "Le dépôt automatique, et pourquoi c'est mieux" },
          { p: "L'adresse interac@ooble.ca est inscrite au **dépôt automatique** : l'argent est déposé dès l'envoi, sans question ni réponse de sécurité. C'est plus rapide, et plus sûr : une réponse de sécurité envoyée par texto ou courriel peut être interceptée." },
          { note: "Si votre banque vous demande une question de sécurité au moment d'envoyer à interac@ooble.ca, l'adresse du destinataire est probablement mal écrite. Vérifiez-la avant d'envoyer." },

          { h2: "Les quatre règles, et pourquoi elles existent" },
          { steps: [
            "**Le montant exact** de l'ordre, au cent près. C'est ce qui permet de rapprocher votre virement de votre ordre sans intervention humaine.",
            "**La référence de l'ordre** (par exemple OOB-3C62CEB6) dans le champ « Message », sans autre texte. Elle relie le paiement au bon ordre, même si deux clients paient le même montant à la même minute.",
            "**Un compte bancaire à votre nom**, le même que celui de votre compte vérifié. La loi nous oblige à savoir qui paie, et c'est aussi une protection : un fraudeur ne peut pas faire payer quelqu'un d'autre à sa place.",
            "**Un virement par ordre.** Ne combinez pas plusieurs ordres dans un virement et ne divisez pas un paiement : chaque virement doit correspondre à un seul ordre.",
          ] },
          { p: "Quand ces règles sont respectées, vos USDC partent en général quelques minutes après le virement, à toute heure, la nuit et la fin de semaine comprises." },

          { h2: "Pas à pas dans votre application bancaire" },
          { steps: [
            "Dans Ooble, validez votre ordre : l'écran affiche le destinataire, le montant exact et la référence.",
            "Dans votre banque, ouvrez Virements Interac et ajoutez un destinataire : nom « Ooble », courriel interac@ooble.ca. Vous ne le faites qu'une fois.",
            "Entrez le montant exact affiché par Ooble.",
            "Dans le champ « Message » (parfois « Note » ou « Message au destinataire »), collez la référence de l'ordre, et rien d'autre.",
            "Confirmez l'envoi. Vous recevez un courriel d'Ooble à chaque étape : paiement reçu, puis transaction terminée.",
          ] },
          { tip: "Copiez la référence depuis l'écran d'Ooble plutôt que de la taper : un O confondu avec un 0 suffit à empêcher le rapprochement automatique." },

          { h2: "Plafonds et premier virement" },
          { p: "Chaque banque fixe un plafond d'envoi Interac par jour, et parfois par semaine. Il varie selon la banque et le compte ; certaines banques acceptent de le relever sur demande. Vérifiez-le avant un gros achat." },
          { p: "Si votre plafond est trop bas, créez plusieurs ordres plus petits et payez chacun séparément, avec sa propre référence. Pour 10 000 $ et plus, le [bureau OTC](/otc) règle par virement bancaire." },
          { p: "Certaines banques retiennent aussi le **premier virement vers un nouveau destinataire** quelque temps, par sécurité. Votre banque vous en informe dans ce cas : c'est normal, et le paiement suit son cours." },

          { h2: "Et si quelque chose ne va pas ?" },
          { table: {
            head: ["Situation", "Ce qui se passe", "Que faire"],
            rows: [
              ["Référence oubliée ou erronée", "Le virement est rapproché à la main aux heures d'ouverture", "Écrire au support avec la référence de l'ordre"],
              ["Montant différent de l'ordre", "Nous vous contactons pour ajuster l'ordre ou vous rembourser", "Ne pas envoyer de second virement"],
              ["Paiement depuis le compte d'une autre personne", "Refusé et remboursé à son expéditeur", "Repayer depuis un compte à votre nom"],
              ["Rien après 30 minutes", "Interac ou la banque a parfois du retard", "Vérifier l'envoi dans votre banque, puis écrire au support"],
            ],
          } },
          { p: "Dans tous les cas, votre argent n'est pas perdu : un virement qui ne respecte pas les règles est simplement traité plus lentement, par une personne." },

          { h2: "Quelle crypto acheter par Interac chez Ooble" },
          { p: `Ooble propose l'USDC, une cryptomonnaie stable adossée au dollar américain. ${F.fr.networks} ${F.fr.fees}` },

          { h2: "Attention aux demandes de paiement suspectes" },
          { p: "Si quelqu'un vous demande d'acheter de la crypto pour « payer une amende », « débloquer un colis » ou « récupérer un placement », c'est une fraude. N'achetez que pour vous, vers un wallet qui vous appartient. Lisez notre article sur les [arnaques crypto](/apprendre/arnaques-crypto)." },
        ],
        faq: [
          { q: "Peut-on acheter de la crypto par virement Interac ?", a: "Oui. Chez Ooble, vous payez vos USDC par virement Interac à interac@ooble.ca, avec le montant exact et la référence de l'ordre." },
          { q: "Faut-il une question de sécurité pour le virement ?", a: "Non. interac@ooble.ca est en dépôt automatique. Si votre banque vous en demande une, l'adresse du destinataire est probablement mal écrite." },
          { q: "Quelqu'un d'autre peut-il payer pour moi ?", a: "Non. La loi nous oblige à savoir qui paie : le virement doit venir d'un compte bancaire à votre nom. Le paiement d'une autre personne est remboursé à son expéditeur." },
          { q: "Puis-je payer plusieurs ordres en un seul virement ?", a: "Non : un virement par ordre, et un ordre par virement, chacun avec sa propre référence." },
        ],
      },
      en: {
        title: "Buying Crypto with Interac e-Transfer: How It Works",
        seoTitle: "Buy Crypto with Interac e-Transfer in Canada",
        description: "Paying for crypto by Interac e-Transfer: Autodeposit, the four rules and why they exist, step by step in your banking app, limits, and what to do if something goes wrong.",
        lead: "Interac e-Transfer is the simplest way to pay for crypto in Canada: no credit card, no international wire, just your banking app. It helps to understand how the payment is recognized, so it's processed in minutes rather than hours.",
        summary: [
          "interac@ooble.ca uses Autodeposit: no security question to make up.",
          "Four rules: exact amount, reference in the “Message”, account in your name, one transfer per order.",
          "Followed, they allow automatic processing, usually within minutes, at any hour.",
          "If something goes wrong, your money isn't lost: don't send a second transfer, write to support.",
        ],
        body: [
          { h2: "Interac e-Transfer in a nutshell" },
          { p: "Interac is the network that connects Canadian banks. An e-Transfer goes from your banking app to an email address, and the money usually arrives within minutes. Almost every Canadian bank and credit union offers it, often for free." },
          { p: "For a crypto purchase it has two advantages over a credit card: no card fees, and no risk of being treated as a **cash advance**, which some banks do for crypto purchases." },

          { h2: "Autodeposit, and why it's better" },
          { p: "interac@ooble.ca is registered for **Autodeposit**: the money is deposited as soon as it's sent, with no security question or answer. It's faster, and safer: a security answer sent by text or email can be intercepted." },
          { note: "If your bank asks for a security question when sending to interac@ooble.ca, the recipient address is probably mistyped. Check it before sending." },

          { h2: "The four rules, and why they exist" },
          { steps: [
            "**The exact amount** of the order, to the cent. That's what lets us match your transfer to your order without human intervention.",
            "**The order reference** (for example OOB-3C62CEB6) in the “Message” field, with no other text. It ties the payment to the right order, even if two customers pay the same amount in the same minute.",
            "**A bank account in your name**, the same name as your verified account. The law requires us to know who pays, and it's also protection: a scammer can't get someone else to pay in their place.",
            "**One transfer per order.** Don't combine orders in one transfer and don't split a payment: each transfer must match a single order.",
          ] },
          { p: "When these rules are followed, your USDC usually goes out a few minutes after the transfer, at any hour, nights and weekends included." },

          { h2: "Step by step in your banking app" },
          { steps: [
            "In Ooble, confirm your order: the screen shows the recipient, the exact amount and the reference.",
            "In your bank, open Interac e-Transfer and add a recipient: name “Ooble”, email interac@ooble.ca. You only do this once.",
            "Enter the exact amount shown by Ooble.",
            "In the “Message” field (sometimes “Note” or “Message to recipient”), paste the order reference, and nothing else.",
            "Confirm. Ooble emails you at each step: payment received, then transaction completed.",
          ] },
          { tip: "Copy the reference from Ooble's screen rather than typing it: an O mistaken for a 0 is enough to block automatic matching." },

          { h2: "Limits and your first transfer" },
          { p: "Every bank sets a daily, and sometimes weekly, Interac sending limit. It varies by bank and account; some banks will raise it on request. Check it before a large purchase." },
          { p: "If your limit is too low, create several smaller orders and pay each one separately, with its own reference. For $10,000 and more, the [OTC desk](/otc) settles by bank transfer." },
          { p: "Some banks also hold the **first transfer to a new recipient** for a while, as a security measure. Your bank tells you when it does: it's normal, and the payment goes through." },

          { h2: "What if something goes wrong?" },
          { table: {
            head: ["Situation", "What happens", "What to do"],
            rows: [
              ["Missing or wrong reference", "The transfer is matched by hand during business hours", "Write to support with the order reference"],
              ["Amount differs from the order", "We contact you to adjust the order or refund you", "Don't send a second transfer"],
              ["Payment from someone else's account", "Refused and refunded to its sender", "Pay again from an account in your name"],
              ["Nothing after 30 minutes", "Interac or the bank is sometimes delayed", "Check the transfer in your bank, then write to support"],
            ],
          } },
          { p: "Either way, your money isn't lost: a transfer that doesn't follow the rules is simply handled more slowly, by a person." },

          { h2: "Which crypto can you buy by Interac at Ooble" },
          { p: `Ooble offers USDC, a stablecoin backed by the US dollar. ${F.en.networks} ${F.en.fees}` },

          { h2: "Watch out for suspicious payment requests" },
          { p: "If someone asks you to buy crypto to “pay a fine”, “release a parcel” or “recover an investment”, it's a scam. Only buy for yourself, to a wallet you own. Read our article on [crypto scams](/apprendre/arnaques-crypto)." },
        ],
        faq: [
          { q: "Can you buy crypto with Interac e-Transfer?", a: "Yes. At Ooble you pay for USDC by Interac e-Transfer to interac@ooble.ca, with the exact amount and the order reference." },
          { q: "Do I need a security question for the transfer?", a: "No. interac@ooble.ca uses Autodeposit. If your bank asks for one, the recipient address is probably mistyped." },
          { q: "Can someone else pay for me?", a: "No. The law requires us to know who pays: the transfer must come from a bank account in your name. A payment from someone else is refunded to its sender." },
          { q: "Can I pay several orders with one transfer?", a: "No: one transfer per order and one order per transfer, each with its own reference." },
        ],
      },
    },
  },
  /* ------------------------------------------------------------------ */
  {
    slug: "acheter-usdc-quebec",
    topic: "buy",
    published: D,
    updated: D,
    related: ["acheter-usdc-canada", "crypto-legal-canada", "acheter-crypto-interac"],
    copy: {
      fr: {
        title: "Acheter des USDC au Québec",
        seoTitle: "Acheter des USDC au Québec, en français, par Interac",
        description: "Acheter des USDC au Québec auprès d'une entreprise québécoise inscrite auprès du CANAFE et titulaire d'un permis de Revenu Québec : ce que ces autorisations veulent dire, comment les vérifier, et comment acheter.",
        lead: "Au Québec, acheter de la crypto, c'est aussi se poser une question simple : à qui est-ce que j'envoie mon argent ? Ooble est une entreprise de Québec, qui sert ses clients en français et en anglais, et qui détient les deux autorisations exigées ici pour échanger des dollars contre des USDC. Voici ce qu'elles veulent dire, et comment les vérifier vous-même.",
        summary: [
          "Au Québec, une entreprise de services monétaires doit être inscrite auprès du CANAFE et détenir un permis de Revenu Québec.",
          "Ooble a les deux : CANAFE N300001729, permis de Revenu Québec n° 23187.",
          "Vous payez depuis votre banque ou votre caisse par virement Interac, en dollars canadiens.",
          "Les registres sont publics : vérifiez toujours une plateforme avant de lui envoyer de l'argent.",
        ],
        body: [
          { h2: "Une entreprise d'ici, avec les deux autorisations" },
          { p: F.fr.canafe },
          { table: {
            head: ["Autorisation", "Qui la délivre", "Ce qu'elle encadre"],
            rows: [
              ["Inscription d'entreprise de services monétaires", "CANAFE (fédéral)", "Lutte contre le blanchiment : vérification d'identité, dossiers, déclarations"],
              ["Permis d'entreprise de services monétaires", "Revenu Québec", "Exercice de l'activité au Québec, en vertu de la Loi sur les entreprises de services monétaires"],
            ],
          } },
          { p: "Le permis québécois s'ajoute à l'inscription fédérale. Pour l'obtenir, une entreprise doit notamment faire vérifier ses dirigeants et tenir des registres que Revenu Québec peut consulter." },

          { h2: "Comment vérifier une plateforme vous-même" },
          { steps: [
            "Cherchez son numéro d'inscription au CANAFE sur son site (chez Ooble, en bas de chaque page).",
            "Saisissez ce numéro ou le nom de l'entreprise dans le registre public des entreprises de services monétaires du CANAFE.",
            "Vérifiez aussi que l'entreprise figure dans la liste des titulaires de permis d'entreprise de services monétaires de Revenu Québec.",
            "Comparez le nom et l'adresse affichés dans les registres avec ceux du site.",
          ] },
          { tip: "Une plateforme qui n'affiche aucun numéro, ou dont le numéro ne mène à rien dans le registre, ne devrait pas recevoir votre argent." },

          { h2: "Payer depuis votre banque ou votre caisse" },
          { p: "Pas besoin de carte de crédit ni de virement international : vous payez depuis l'application de votre banque ou de votre caisse, par virement Interac. Desjardins, Banque Nationale et les autres institutions qui offrent Interac conviennent, à condition que le compte soit à votre nom." },
          { steps: BUY_STEPS.fr },

          { h2: "Frais et limites" },
          { p: `${F.fr.fees} ${F.fr.limits}` },

          { h2: "La vérification d'identité" },
          { p: F.fr.kyc },
          { p: "Au Québec comme ailleurs au Canada, cette étape est une obligation légale. Vos documents servent uniquement à la conformité." },

          { h2: "Et les impôts ?" },
          { p: "Au Québec, un gain réalisé en vendant ou en échangeant des cryptomonnaies peut être imposable, au fédéral comme au provincial. Comme l'USDC suit le dollar américain, la variation vient surtout du taux de change. Gardez une trace de chaque achat et de chaque vente (date, montant, valeur en dollars canadiens) : vos courriels de confirmation Ooble et l'historique de votre compte vous y aident. Au besoin, parlez-en à un fiscaliste." },

          { h2: "Une équipe qui répond en français" },
          { p: "Une question sur un ordre, un virement ou votre compte ? Écrivez-nous dans l'application ou par la page [Nous joindre](/contact) : l'équipe répond en français et en anglais." },
        ],
        faq: [
          { q: "Ooble est-elle une entreprise québécoise ?", a: "Oui. Ooble Technologies inc. est établie à Québec, au 301-8580 avenue Lespérance." },
          { q: "Ooble a-t-elle un permis au Québec ?", a: "Oui. Ooble détient le permis d'entreprise de services monétaires n° 23187 délivré par Revenu Québec, en plus de son inscription auprès du CANAFE (N300001729)." },
          { q: "Peut-on payer depuis une caisse Desjardins ?", a: "Oui, comme depuis toute banque canadienne qui permet les virements Interac, à condition que le compte soit à votre nom." },
          { q: "Le service est-il offert en français ?", a: "Oui. Le site, l'application, les courriels et le support sont en français et en anglais." },
        ],
      },
      en: {
        title: "Buying USDC in Quebec",
        seoTitle: "Buy USDC in Quebec with Interac e-Transfer",
        description: "Buy USDC in Quebec from a Quebec company registered with FINTRAC and licensed by Revenu Québec: what these authorizations mean, how to check them, and how to buy.",
        lead: "In Quebec, buying crypto also means asking a simple question: who am I sending my money to? Ooble is a Quebec City company that serves its customers in English and French, and holds both authorizations required here to exchange dollars for USDC. Here's what they mean, and how to check them yourself.",
        summary: [
          "In Quebec, a money services business must be registered with FINTRAC and hold a Revenu Québec licence.",
          "Ooble has both: FINTRAC N300001729, Revenu Québec licence no. 23187.",
          "You pay from your bank or credit union by Interac e-Transfer, in Canadian dollars.",
          "The registries are public: always check a platform before sending it money.",
        ],
        body: [
          { h2: "A local business, with both authorizations" },
          { p: F.en.canafe },
          { table: {
            head: ["Authorization", "Issued by", "What it covers"],
            rows: [
              ["Money services business registration", "FINTRAC (federal)", "Anti-money laundering: identity checks, records, reports"],
              ["Money services business licence", "Revenu Québec", "Operating in Quebec, under the Money-Services Businesses Act"],
            ],
          } },
          { p: "The Quebec licence comes on top of federal registration. To get it, a business must, among other things, have its directors vetted and keep records that Revenu Québec can inspect." },

          { h2: "How to check a platform yourself" },
          { steps: [
            "Find its FINTRAC registration number on its website (at Ooble, at the bottom of every page).",
            "Enter that number or the company name in FINTRAC's public registry of money services businesses.",
            "Also check that the company appears in Revenu Québec's list of money services business licence holders.",
            "Compare the name and address in the registries with those on the website.",
          ] },
          { tip: "A platform that shows no number, or whose number leads nowhere in the registry, shouldn't get your money." },

          { h2: "Pay from your bank or credit union" },
          { p: "No credit card or international wire needed: you pay from your bank or credit union app by Interac e-Transfer. Desjardins, National Bank and any other institution that offers Interac work, as long as the account is in your name." },
          { steps: BUY_STEPS.en },

          { h2: "Fees and limits" },
          { p: `${F.en.fees} ${F.en.limits}` },

          { h2: "Identity verification" },
          { p: F.en.kyc },
          { p: "In Quebec as elsewhere in Canada, this step is a legal requirement. Your documents are used solely for compliance." },

          { h2: "What about taxes?" },
          { p: "In Quebec, a gain from selling or exchanging crypto can be taxable, both federally and provincially. Because USDC tracks the US dollar, any change mostly comes from the exchange rate. Keep a record of every purchase and sale (date, amount, value in Canadian dollars): your Ooble confirmation emails and account history help. If needed, talk to a tax professional." },

          { h2: "A team that answers" },
          { p: "A question about an order, a transfer or your account? Message us in the app or through the [Contact](/contact) page: the team answers in English and French." },
        ],
        faq: [
          { q: "Is Ooble a Quebec company?", a: "Yes. Ooble Technologies Inc. is based in Quebec City, at 301-8580 avenue Lespérance." },
          { q: "Does Ooble hold a licence in Quebec?", a: "Yes. Ooble holds money services business licence no. 23187 from Revenu Québec, in addition to its FINTRAC registration (N300001729)." },
          { q: "Can I pay from a Desjardins account?", a: "Yes, like from any Canadian bank that supports Interac e-Transfer, as long as the account is in your name." },
          { q: "Is the service available in English?", a: "Yes. The website, app, emails and support are in English and French." },
        ],
      },
    },
  },
  /* ------------------------------------------------------------------ */
  {
    slug: "vendre-usdc-dollars-canadiens",
    topic: "buy",
    published: D,
    updated: D,
    related: ["acheter-usdc-canada", "quel-reseau-choisir-usdc", "acheter-crypto-interac"],
    copy: {
      fr: {
        title: "Convertir des USDC en dollars canadiens",
        seoTitle: "Convertir des USDC en dollars canadiens, par Interac",
        description: "Vendre vos USDC contre des dollars canadiens reçus par virement Interac : les étapes, le réseau, le montant exact à envoyer, les envois depuis une autre plateforme, les délais et les impôts.",
        lead: "Vous avez des USDC et voulez des dollars canadiens dans votre compte bancaire ? Avec Ooble, vous envoyez vos USDC et recevez un virement Interac au courriel de votre compte. Le principe est simple ; les détails (réseau, montant exact, frais de retrait) font la différence entre une vente réglée en quelques minutes et une vente qui attend une vérification.",
        summary: [
          "Vous envoyez le montant exact d'USDC, sur le réseau de l'ordre, à l'adresse de dépôt affichée.",
          "Dès que la blockchain confirme la réception, les dollars partent par virement Interac au courriel de votre compte.",
          "Depuis une autre plateforme, ajoutez ses frais de retrait : le montant qui arrive doit être exact.",
          "Un envoi sur un autre réseau que celui de l'ordre peut être perdu définitivement.",
        ],
        body: [
          { h2: "Les étapes" },
          { steps: [
            "Connectez-vous et choisissez « Vendre ». Entrez le montant : les dollars que vous recevrez s'affichent avant de valider.",
            "Vérifiez le courriel Interac où partiront vos dollars : c'est celui de votre compte, à votre nom.",
            "Choisissez le réseau, puis connectez le wallet d'où partent vos USDC, ou collez son adresse.",
            "Envoyez le montant exact d'USDC à l'adresse de dépôt affichée, sur le réseau choisi, puis cliquez sur « J'ai envoyé mes USDC ».",
            "Dès que la blockchain confirme la réception, nous vous versons les dollars par virement Interac.",
          ] },

          { h2: "Pourquoi connecter son wallet" },
          { p: "Connecter votre wallet sert uniquement à lire l'adresse d'où partiront vos USDC, sans que vous ayez à la copier. La connexion passe par WalletConnect : Ooble ne voit jamais vos clés ni votre phrase de récupération, et ne peut rien envoyer à votre place. Vous pouvez aussi simplement coller l'adresse." },
          { p: "Connaître l'adresse d'envoi nous permet de reconnaître votre dépôt automatiquement, dès qu'il arrive." },

          { h2: "N'oubliez pas les frais du réseau" },
          { p: "Pour envoyer des USDC depuis votre wallet, il vous faut un peu du jeton du réseau pour payer la transaction : du **BNB** sur BNB Chain, du **POL** sur Polygon, du **SOL** sur Solana, de l'**AVAX** sur Avalanche. Ces frais sont généralement faibles, mais sans eux, votre wallet refusera d'envoyer." },
          { tip: "Vérifiez votre solde de jeton de réseau avant de créer l'ordre de vente. Si vous n'en avez pas, réglez ce point d'abord : l'ordre ne s'en portera que mieux." },

          { h2: "Envoyer depuis une autre plateforme" },
          { p: "C'est possible. Une plateforme envoie depuis sa propre adresse, pas depuis la vôtre : votre vente est alors vérifiée par notre équipe avant le virement, aux heures d'ouverture." },
          { p: "Les plateformes retirent souvent des **frais de retrait** du montant envoyé. Le montant qui arrive à notre adresse doit être le montant exact de l'ordre : ajoutez les frais si nécessaire. Exemple : pour un ordre de 500 USDC, si la plateforme retient 1 USDC de frais, demandez un retrait de 501 USDC." },
          { note: "Choisissez sur la plateforme exactement le même réseau que dans l'ordre Ooble. Un envoi sur un autre réseau peut être perdu définitivement." },

          { h2: "Combien de temps ça prend" },
          { p: "Une fois l'envoi fait, la blockchain doit le confirmer. Nous attendons plusieurs confirmations avant de considérer les USDC comme reçus : cela prend en général quelques minutes, selon le réseau. Le virement Interac part ensuite." },
          { table: {
            head: ["Cas", "Délai habituel"],
            rows: [
              ["Envoi depuis votre wallet, montant exact, bon réseau", "Quelques minutes après la confirmation"],
              ["Envoi depuis une autre plateforme", "Après vérification par l'équipe, aux heures d'ouverture"],
              ["Montant différent de l'ordre", "Après vérification par l'équipe"],
            ],
          } },

          { h2: "Frais et limites" },
          { p: `${F.fr.fees} Chaque ordre est de 100 $ minimum ; les ventes sont comptées à part des achats. Pour 10 000 $ et plus, le [bureau OTC](/otc) règle par virement bancaire.` },

          { h2: "Où arrive l'argent" },
          { p: "Par virement Interac, au courriel de votre compte Ooble, au nom de votre compte vérifié. Pour votre sécurité, ce courriel ne se change pas d'une vente à l'autre : personne ne peut détourner vos dollars en modifiant l'adresse au dernier moment." },
          { p: "Si votre banque n'est pas en dépôt automatique, utilisez la réponse à la question de sécurité affichée dans votre ordre pour déposer le virement." },

          { h2: "Et les impôts ?" },
          { p: "Vendre des USDC peut faire apparaître un gain ou une perte, surtout à cause du taux de change entre le dollar américain et le dollar canadien entre votre achat et votre vente. Gardez une trace de chaque opération ; selon votre situation, un gain peut être imposable." },
        ],
        faq: [
          { q: "Peut-on vendre des USDC contre des dollars canadiens ?", a: "Oui. Avec Ooble, vous envoyez vos USDC sur BNB Chain, Polygon, Solana ou Avalanche et recevez des dollars canadiens par virement Interac." },
          { q: "Combien de temps pour recevoir les dollars ?", a: "Le virement Interac part dès que la blockchain confirme la réception de vos USDC. Une vente envoyée depuis une autre plateforme est d'abord vérifiée par l'équipe, aux heures d'ouverture." },
          { q: "Puis-je recevoir les dollars sur un autre courriel ?", a: "Non. Les dollars partent toujours au courriel de votre compte, à votre nom : c'est une protection contre le détournement." },
          { q: "Pourquoi mon wallet refuse-t-il d'envoyer mes USDC ?", a: "Le plus souvent, il manque le jeton du réseau pour payer les frais (BNB, POL, SOL ou AVAX)." },
        ],
      },
      en: {
        title: "Convert USDC to Canadian Dollars",
        seoTitle: "Convert USDC to Canadian Dollars by Interac e-Transfer",
        description: "Sell your USDC for Canadian dollars received by Interac e-Transfer: the steps, the network, the exact amount, sending from another platform, timing and taxes.",
        lead: "You have USDC and want Canadian dollars in your bank account? With Ooble you send your USDC and receive an Interac e-Transfer at your account email. The idea is simple; the details (network, exact amount, withdrawal fees) make the difference between a sale settled in minutes and one waiting for review.",
        summary: [
          "You send the exact USDC amount, on the order's network, to the deposit address shown.",
          "As soon as the blockchain confirms receipt, the dollars go out by Interac e-Transfer to your account email.",
          "From another platform, add its withdrawal fee: the amount that arrives must be exact.",
          "Sending on a different network than the order's can lose the funds for good.",
        ],
        body: [
          { h2: "The steps" },
          { steps: [
            "Sign in and choose “Sell”. Enter the amount: the dollars you'll receive are shown before you confirm.",
            "Check the Interac email your dollars will go to: it's your account's, in your name.",
            "Pick the network, then connect the wallet your USDC leaves from, or paste its address.",
            "Send the exact amount of USDC to the deposit address shown, on the chosen network, then click “I've sent my USDC”.",
            "As soon as the blockchain confirms receipt, we send your dollars by Interac e-Transfer.",
          ] },

          { h2: "Why connect your wallet" },
          { p: "Connecting your wallet only reads the address your USDC will leave from, so you don't have to copy it. The connection uses WalletConnect: Ooble never sees your keys or recovery phrase, and can't send anything on your behalf. You can also just paste the address." },
          { p: "Knowing the sending address lets us recognize your deposit automatically, as soon as it arrives." },

          { h2: "Don't forget network fees" },
          { p: "To send USDC from your wallet you need a little of the network's token to pay for the transaction: **BNB** on BNB Chain, **POL** on Polygon, **SOL** on Solana, **AVAX** on Avalanche. These fees are usually small, but without them your wallet will refuse to send." },
          { tip: "Check your network-token balance before creating the sell order. If you have none, sort that out first." },

          { h2: "Sending from another platform" },
          { p: "You can. A platform sends from its own address, not yours: your sale is then reviewed by our team before the transfer, during business hours." },
          { p: "Platforms often deduct **withdrawal fees** from the amount sent. The amount that reaches our address must be the exact order amount: add the fee if needed. Example: for a 500 USDC order, if the platform keeps 1 USDC in fees, request a 501 USDC withdrawal." },
          { note: "On the platform, pick exactly the same network as in the Ooble order. Sending on another network can lose the funds for good." },

          { h2: "How long it takes" },
          { p: "Once sent, the blockchain has to confirm the transfer. We wait for several confirmations before treating the USDC as received: it usually takes a few minutes, depending on the network. The Interac e-Transfer then goes out." },
          { table: {
            head: ["Case", "Usual timing"],
            rows: [
              ["Sent from your wallet, exact amount, right network", "A few minutes after confirmation"],
              ["Sent from another platform", "After review by the team, during business hours"],
              ["Amount differs from the order", "After review by the team"],
            ],
          } },

          { h2: "Fees and limits" },
          { p: `${F.en.fees} Each order is at least $100; sales are counted separately from purchases. For $10,000 and more, the [OTC desk](/otc) settles by bank transfer.` },

          { h2: "Where the money goes" },
          { p: "By Interac e-Transfer, to your Ooble account email, in the name of your verified account. For your security, this email doesn't change from one sale to the next: no one can divert your dollars by changing the address at the last minute." },
          { p: "If your bank doesn't use Autodeposit, use the security answer shown in your order to deposit the transfer." },

          { h2: "What about taxes?" },
          { p: "Selling USDC can produce a gain or a loss, mostly because of the US/Canadian dollar exchange rate between your purchase and your sale. Keep a record of each transaction; depending on your situation, a gain can be taxable." },
        ],
        faq: [
          { q: "Can you sell USDC for Canadian dollars?", a: "Yes. With Ooble, you send your USDC on BNB Chain, Polygon, Solana or Avalanche and receive Canadian dollars by Interac e-Transfer." },
          { q: "How long until I get the dollars?", a: "The Interac e-Transfer goes out as soon as the blockchain confirms your USDC arrived. A sale sent from another platform is first reviewed by the team, during business hours." },
          { q: "Can I receive the dollars at another email?", a: "No. The dollars always go to your account email, in your name: it protects you against diversion." },
          { q: "Why won't my wallet send my USDC?", a: "Most often, it's missing the network token to pay the fee (BNB, POL, SOL or AVAX)." },
        ],
      },
    },
  },
];
