import { D, F, USDC_CONTRACT, type ArticleDraft } from "./shared";

/* Ethereum, Layer 1 et Layer 2, frais, smart contracts, rollups, explorateurs. */

export const ETH: ArticleDraft[] = [
  /* ------------------------------------------------------------------ */
  {
    slug: "ethereum-c-est-quoi",
    topic: "chain",
    published: D,
    updated: D,
    related: ["smart-contracts", "layer-1-layer-2", "frais-gas-blockchain"],
    copy: {
      fr: {
        title: "Ethereum expliqué : l'ordinateur mondial de la crypto",
        seoTitle: "Ethereum expliqué : smart contracts, ETH, mises à jour",
        description: "Ethereum est une blockchain programmable lancée en 2015. L'ether, les smart contracts, le gas, la Fusion de 2022, le staking et les grandes mises à jour jusqu'en 2026.",
        lead: "Bitcoin a montré qu'on pouvait envoyer de l'argent sans banque. Ethereum est allé plus loin : une blockchain sur laquelle on peut faire tourner des programmes. C'est sur elle que sont nés l'essentiel des stablecoins, de la DeFi et des NFT. Voici comment elle fonctionne et comment elle a évolué.",
        summary: [
          "Ethereum a été proposé par Vitalik Buterin fin 2013 et lancé le 30 juillet 2015.",
          "On y fait tourner des programmes, les smart contracts ; l'USDC lui-même est un smart contract.",
          "Chaque opération se paie en « gas », réglé en ether (ETH).",
          "Depuis la Fusion du 15 septembre 2022, Ethereum fonctionne en preuve d'enjeu.",
        ],
        body: [
          { h2: "Une blockchain programmable" },
          { p: "Sur Bitcoin, on fait essentiellement une chose : envoyer des bitcoins. Sur **Ethereum**, on peut déployer des programmes qui s'exécutent exactement comme prévu, sans que personne ne puisse les arrêter : les **smart contracts**. Un jeton comme l'USDC, un échange décentralisé ou un jeu en ligne sont des smart contracts." },
          { p: "Tous les nœuds du réseau exécutent ces programmes dans la même machine virtuelle, l'**EVM** (Ethereum Virtual Machine). C'est pour cela qu'on parle parfois d'« ordinateur mondial »." },

          { h2: "Les dates clés" },
          { table: {
            head: ["Date", "Événement"],
            rows: [
              ["Fin 2013", "Vitalik Buterin publie le livre blanc d'Ethereum"],
              ["30 juillet 2015", "Lancement du réseau"],
              ["5 août 2021", "Mise à jour London (EIP-1559) : une partie des frais est brûlée"],
              ["15 septembre 2022", "La Fusion : passage à la preuve d'enjeu, environ 99,95 % d'énergie en moins"],
              ["12 avril 2023", "Shapella : les ETH mis en staking peuvent être retirés"],
              ["13 mars 2024", "Dencun : les « blobs » font chuter les frais des Layer 2"],
              ["7 mai 2025", "Pectra : validateurs jusqu'à 2 048 ETH, comptes plus intelligents"],
              ["3 décembre 2025", "Fusaka : plus de place pour les données des Layer 2"],
            ],
          } },

          { h2: "L'ether (ETH) et le gas" },
          { p: "L'**ether** est la cryptomonnaie d'Ethereum. Il sert surtout à payer le **gas**, c'est-à-dire le coût de calcul de chaque opération. Une opération simple consomme peu de gas, un programme complexe en consomme beaucoup. Le prix du gas se compte en **gwei** (un milliardième d'ETH) et monte quand le réseau est chargé." },
          { p: "Depuis 2021, une partie de chaque frais est **brûlée** (détruite) au lieu d'aller aux validateurs. Quand le réseau est très utilisé, il peut donc se détruire plus d'ETH qu'il ne s'en crée. Notre article [Les frais de gas](/apprendre/frais-gas-blockchain) détaille le calcul." },

          { h2: "Les standards de jetons" },
          { ul: [
            "**ERC-20** : le standard des jetons interchangeables. L'USDC, l'USDT et des milliers d'autres jetons le suivent.",
            "**ERC-721** : le standard des jetons uniques, les NFT.",
            "**ERC-1155** : plusieurs types de jetons dans un même contrat, souvent utilisé dans les jeux.",
          ] },
          { tip: "Ces standards sont repris par d'autres réseaux compatibles avec l'EVM : BNB Chain (BEP-20), Polygon et la C-Chain d'Avalanche. C'est pour cela qu'une adresse commençant par 0x fonctionne sur tous ces réseaux." },

          { h2: "Le staking sur Ethereum" },
          { p: "Pour valider des blocs, il faut déposer **32 ETH** en garantie et faire tourner un nœud. Ceux qui n'ont pas 32 ETH peuvent passer par des services de staking, qui regroupent les dépôts. Les validateurs touchent une récompense, mais risquent des pénalités s'ils sont hors ligne ou s'ils trichent." },

          { h2: "Le problème de l'affluence, et sa solution" },
          { p: "Ethereum traite un nombre limité de transactions par bloc (un bloc toutes les 12 secondes). Quand tout le monde veut passer en même temps, les frais grimpent. La réponse choisie est de garder Ethereum comme couche de sécurité, et de faire passer la plupart des transactions sur des **Layer 2** (Arbitrum, Optimism, Base…). Voir [Layer 1 et Layer 2](/apprendre/layer-1-layer-2)." },

          { h2: "Ethereum et Ooble" },
          { p: `Ooble n'envoie pas d'USDC sur Ethereum lui-même, où les frais sont plus élevés. ${F.fr.networks} Trois de ces réseaux (BNB Chain, Polygon, Avalanche) sont compatibles avec Ethereum : mêmes adresses en 0x, mêmes wallets.` },
        ],
        faq: [
          { q: "Ethereum et ether, quelle différence ?", a: "Ethereum est le réseau ; l'ether (ETH) est la cryptomonnaie qui y circule et qui paie les frais." },
          { q: "Y a-t-il un nombre maximal d'ETH ?", a: "Non, il n'y a pas de plafond fixe comme pour Bitcoin. L'émission est faible depuis la Fusion, et la combustion d'une partie des frais la compense en partie, voire totalement quand le réseau est chargé." },
          { q: "Puis-je recevoir mes USDC Ooble sur Ethereum ?", a: "Non. Ooble envoie des USDC sur BNB Chain, Polygon, Solana et Avalanche. Le réseau Ethereum est fermé chez Ooble." },
          { q: "Qu'est-ce que l'EVM ?", a: "L'Ethereum Virtual Machine, la machine virtuelle qui exécute les smart contracts. Les réseaux « compatibles EVM » peuvent faire tourner les mêmes programmes." },
        ],
      },
      en: {
        title: "Ethereum Explained: Crypto's World Computer",
        seoTitle: "Ethereum Explained: Smart Contracts, ETH, Upgrades",
        description: "Ethereum is a programmable blockchain launched in 2015. Ether, smart contracts, gas, the 2022 Merge, staking and the major upgrades through 2026.",
        lead: "Bitcoin showed you could send money without a bank. Ethereum went further: a blockchain that can run programs. It's where most stablecoins, DeFi and NFTs were born. Here's how it works and how it has evolved.",
        summary: [
          "Ethereum was proposed by Vitalik Buterin in late 2013 and launched on July 30, 2015.",
          "It runs programs called smart contracts; USDC itself is a smart contract.",
          "Every operation costs “gas”, paid in ether (ETH).",
          "Since the Merge on September 15, 2022, Ethereum runs on proof of stake.",
        ],
        body: [
          { h2: "A programmable blockchain" },
          { p: "On Bitcoin you mostly do one thing: send bitcoins. On **Ethereum** you can deploy programs that run exactly as written, with no one able to stop them: **smart contracts**. A token like USDC, a decentralized exchange or an online game are all smart contracts." },
          { p: "Every node on the network runs these programs in the same virtual machine, the **EVM** (Ethereum Virtual Machine). That's why it's sometimes called a “world computer”." },

          { h2: "Key dates" },
          { table: {
            head: ["Date", "Event"],
            rows: [
              ["Late 2013", "Vitalik Buterin publishes the Ethereum white paper"],
              ["July 30, 2015", "Network launch"],
              ["August 5, 2021", "London upgrade (EIP-1559): part of each fee is burned"],
              ["September 15, 2022", "The Merge: switch to proof of stake, about 99.95% less energy"],
              ["April 12, 2023", "Shapella: staked ETH can be withdrawn"],
              ["March 13, 2024", "Dencun: “blobs” slash layer 2 fees"],
              ["May 7, 2025", "Pectra: validators up to 2,048 ETH, smarter accounts"],
              ["December 3, 2025", "Fusaka: more room for layer 2 data"],
            ],
          } },

          { h2: "Ether (ETH) and gas" },
          { p: "**Ether** is Ethereum's cryptocurrency. It's mainly used to pay for **gas**, the computing cost of each operation. A simple operation uses little gas, a complex program uses a lot. Gas prices are counted in **gwei** (a billionth of an ETH) and rise when the network is busy." },
          { p: "Since 2021, part of every fee is **burned** (destroyed) instead of going to validators. When the network is heavily used, more ETH can be destroyed than created. Our article [Gas fees](/apprendre/frais-gas-blockchain) walks through the math." },

          { h2: "Token standards" },
          { ul: [
            "**ERC-20**: the standard for interchangeable tokens. USDC, USDT and thousands of other tokens follow it.",
            "**ERC-721**: the standard for unique tokens, NFTs.",
            "**ERC-1155**: several token types in a single contract, often used in games.",
          ] },
          { tip: "Other EVM-compatible networks reuse these standards: BNB Chain (BEP-20), Polygon and Avalanche's C-Chain. That's why an address starting with 0x works on all of them." },

          { h2: "Staking on Ethereum" },
          { p: "To validate blocks you deposit **32 ETH** as collateral and run a node. People without 32 ETH can use staking services that pool deposits. Validators earn a reward but risk penalties if they go offline or cheat." },

          { h2: "The congestion problem, and the fix" },
          { p: "Ethereum handles a limited number of transactions per block (a block every 12 seconds). When everyone wants in at once, fees climb. The chosen answer is to keep Ethereum as the security layer and move most transactions to **layer 2s** (Arbitrum, Optimism, Base…). See [Layer 1 and layer 2](/apprendre/layer-1-layer-2)." },

          { h2: "Ethereum and Ooble" },
          { p: `Ooble doesn't send USDC on Ethereum itself, where fees are higher. ${F.en.networks} Three of these networks (BNB Chain, Polygon, Avalanche) are Ethereum-compatible: same 0x addresses, same wallets.` },
        ],
        faq: [
          { q: "Ethereum vs ether: what's the difference?", a: "Ethereum is the network; ether (ETH) is the cryptocurrency that moves on it and pays the fees." },
          { q: "Is there a maximum supply of ETH?", a: "No, there's no fixed cap like Bitcoin's. Issuance has been low since the Merge, and burning part of the fees offsets it partly, or fully when the network is busy." },
          { q: "Can I receive my Ooble USDC on Ethereum?", a: "No. Ooble sends USDC on BNB Chain, Polygon, Solana and Avalanche. The Ethereum network is closed at Ooble." },
          { q: "What is the EVM?", a: "The Ethereum Virtual Machine, which runs smart contracts. “EVM-compatible” networks can run the same programs." },
        ],
      },
    },
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "layer-1-layer-2",
    topic: "chain",
    published: D,
    updated: D,
    related: ["rollups-optimistic-zk", "ethereum-c-est-quoi", "quel-reseau-choisir-usdc"],
    copy: {
      fr: {
        title: "Layer 1 et Layer 2 : comprendre les couches d'une blockchain",
        seoTitle: "Layer 1 vs Layer 2 : la différence expliquée",
        description: "Un Layer 1 est une blockchain autonome (Bitcoin, Ethereum, Solana) ; un Layer 2 s'appuie sur elle pour aller plus vite et moins cher (Arbitrum, Base, Lightning). Exemples, différences et pièges.",
        lead: "Une blockchain doit être sûre, décentralisée et rapide à la fois, et c'est très difficile d'avoir les trois. La solution la plus répandue : séparer les rôles en couches. La couche 1 assure la sécurité, la couche 2 s'occupe du volume. Voici comment ça marche, avec les réseaux que vous croiserez en pratique.",
        summary: [
          "Un Layer 1 est une blockchain qui assure elle-même sa sécurité : Bitcoin, Ethereum, Solana, Avalanche, BNB Chain.",
          "Un Layer 2 exécute les transactions à côté et dépose ses résultats sur un Layer 1 : Arbitrum, Optimism, Base, Lightning.",
          "Le Layer 2 hérite d'une partie de la sécurité de la couche 1, avec des frais bien plus bas.",
          "Une même adresse peut exister sur plusieurs couches : il faut toujours choisir le bon réseau à l'envoi.",
        ],
        body: [
          { h2: "Le « trilemme » des blockchains" },
          { p: "On attend trois choses d'une blockchain : **sécurité**, **décentralisation** (beaucoup de participants indépendants) et **capacité** (beaucoup de transactions, peu chères). Augmenter la capacité d'une seule chaîne demande en général des machines plus puissantes, donc moins de participants. C'est ce compromis qu'on appelle le trilemme." },

          { h2: "Layer 1 : la fondation" },
          { p: "Un **Layer 1** (couche 1) est une blockchain complète : elle a ses propres validateurs ou mineurs, son propre consensus et sa propre cryptomonnaie pour payer les frais." },
          { table: {
            head: ["Layer 1", "Lancement", "Consensus", "Jeton des frais"],
            rows: [
              ["Bitcoin", "Janvier 2009", "Preuve de travail", "BTC"],
              ["Ethereum", "Juillet 2015", "Preuve d'enjeu (depuis 2022)", "ETH"],
              ["Solana", "Mars 2020", "Preuve d'enjeu + Proof of History", "SOL"],
              ["BNB Chain", "Septembre 2020", "Preuve d'autorité et d'enjeu", "BNB"],
              ["Avalanche", "Septembre 2020", "Preuve d'enjeu (consensus Avalanche)", "AVAX"],
            ],
          } },

          { h2: "Layer 2 : la voie rapide" },
          { p: "Un **Layer 2** (couche 2) exécute les transactions en dehors de la couche 1, les regroupe, puis inscrit un résumé ou une preuve sur la couche 1. Résultat : des milliers d'opérations partagent le coût d'une seule inscription sur la chaîne principale." },
          { ul: [
            "**Rollups optimistes** : Arbitrum, Optimism, Base. Ils supposent les transactions valides et laissent un délai pour les contester.",
            "**Rollups à preuve de validité (ZK)** : zkSync, Starknet, Linea, Scroll. Ils publient une preuve mathématique que tout est correct.",
            "**Canaux de paiement** : le réseau Lightning de Bitcoin.",
          ] },
          { p: "Notre article [Rollups optimistes et ZK](/apprendre/rollups-optimistic-zk) détaille la différence." },

          { h2: "Combien ça change sur les frais ?" },
          { p: "Après la mise à jour Dencun d'Ethereum (13 mars 2024), qui a donné aux Layer 2 un espace de données dédié et bon marché (les « blobs »), les frais sur les principaux Layer 2 ont baissé de plus de moitié, parfois de plus de 90 %, en quelques jours. Une transaction y coûte souvent moins d'un cent." },

          { h2: "Et Polygon, BNB Chain, Avalanche ?" },
          { p: "On les range parfois à tort parmi les Layer 2. En réalité :" },
          { ul: [
            "**BNB Chain**, **Solana** et **Avalanche** sont des Layer 1 indépendants, avec leurs propres validateurs.",
            "**Polygon PoS** (le réseau sur lequel Ooble envoie des USDC) a longtemps été présenté comme une « sidechain » d'Ethereum : il a ses propres validateurs, qui déposent régulièrement des points de contrôle sur Ethereum. Ce n'est pas un rollup.",
          ] },

          { h2: "Le piège : une adresse, plusieurs réseaux" },
          { p: "Une adresse commençant par 0x est valable sur Ethereum, sur les Layer 2 compatibles et sur BNB Chain, Polygon ou Avalanche. Mais les fonds envoyés sur un réseau n'apparaissent que sur ce réseau. Si vous envoyez des USDC sur Polygon alors que votre wallet regarde Arbitrum, ils sont bien là, mais invisibles tant que vous n'ajoutez pas Polygon." },
          { tip: "Avant chaque envoi, vérifiez que le réseau choisi est le même des deux côtés. Notre guide [Quel réseau choisir](/apprendre/quel-reseau-choisir-usdc) vous aide à décider." },

          { h2: "Les ponts entre couches" },
          { p: "Pour passer des jetons d'un réseau à l'autre, on utilise des **ponts** (bridges). Ils sont pratiques, mais ils ont été la cible de plusieurs piratages majeurs, comme celui du pont Ronin en mars 2022 (environ 600 millions de dollars américains). Pour l'USDC, Circle propose son propre protocole de transfert entre réseaux, qui détruit les jetons au départ et les recrée à l'arrivée." },
        ],
        faq: [
          { q: "Un Layer 2 est-il aussi sûr qu'un Layer 1 ?", a: "Un rollup hérite d'une grande partie de la sécurité de la couche 1, mais ajoute ses propres risques : opérateur unique qui ordonne les transactions, contrats de pont, mises à jour décidées par une équipe. Le niveau varie beaucoup d'un Layer 2 à l'autre." },
          { q: "Faut-il de l'ETH pour utiliser un Layer 2 ?", a: "Sur Arbitrum, Optimism ou Base, oui : les frais se paient en ETH. Sur Polygon, ils se paient en POL ; sur BNB Chain en BNB ; sur Avalanche en AVAX ; sur Solana en SOL." },
          { q: "Ooble envoie-t-elle sur des Layer 2 ?", a: "Non. Ooble envoie des USDC sur BNB Chain, Polygon, Solana et Avalanche (C-Chain), des réseaux où les frais sont déjà faibles." },
        ],
      },
      en: {
        title: "Layer 1 and Layer 2: Understanding Blockchain Layers",
        seoTitle: "Layer 1 vs Layer 2: The Difference Explained",
        description: "A layer 1 is a standalone blockchain (Bitcoin, Ethereum, Solana); a layer 2 builds on it to go faster and cheaper (Arbitrum, Base, Lightning). Examples, differences and pitfalls.",
        lead: "A blockchain has to be secure, decentralized and fast all at once, and getting all three is very hard. The most common answer: split the roles into layers. Layer 1 handles security, layer 2 handles volume. Here's how it works, with the networks you'll actually run into.",
        summary: [
          "A layer 1 is a blockchain that secures itself: Bitcoin, Ethereum, Solana, Avalanche, BNB Chain.",
          "A layer 2 runs transactions on the side and posts its results to a layer 1: Arbitrum, Optimism, Base, Lightning.",
          "The layer 2 inherits part of the layer 1's security, with much lower fees.",
          "The same address can exist on several layers: always pick the right network when sending.",
        ],
        body: [
          { h2: "The blockchain “trilemma”" },
          { p: "We expect three things from a blockchain: **security**, **decentralization** (many independent participants) and **capacity** (lots of cheap transactions). Raising a single chain's capacity usually needs more powerful machines, and therefore fewer participants. That trade-off is called the trilemma." },

          { h2: "Layer 1: the foundation" },
          { p: "A **layer 1** is a full blockchain: it has its own validators or miners, its own consensus and its own cryptocurrency for paying fees." },
          { table: {
            head: ["Layer 1", "Launch", "Consensus", "Fee token"],
            rows: [
              ["Bitcoin", "January 2009", "Proof of work", "BTC"],
              ["Ethereum", "July 2015", "Proof of stake (since 2022)", "ETH"],
              ["Solana", "March 2020", "Proof of stake + Proof of History", "SOL"],
              ["BNB Chain", "September 2020", "Proof of staked authority", "BNB"],
              ["Avalanche", "September 2020", "Proof of stake (Avalanche consensus)", "AVAX"],
            ],
          } },

          { h2: "Layer 2: the fast lane" },
          { p: "A **layer 2** runs transactions outside the layer 1, bundles them, then writes a summary or proof to the layer 1. The result: thousands of operations share the cost of a single entry on the main chain." },
          { ul: [
            "**Optimistic rollups**: Arbitrum, Optimism, Base. They assume transactions are valid and leave a window to challenge them.",
            "**Validity (ZK) rollups**: zkSync, Starknet, Linea, Scroll. They post a mathematical proof that everything is correct.",
            "**Payment channels**: Bitcoin's Lightning Network.",
          ] },
          { p: "Our article [Optimistic and ZK rollups](/apprendre/rollups-optimistic-zk) explains the difference." },

          { h2: "How much does it change fees?" },
          { p: "After Ethereum's Dencun upgrade (March 13, 2024), which gave layer 2s a dedicated, cheap data space (“blobs”), fees on the main layer 2s dropped by more than half, sometimes by over 90%, within days. A transaction there often costs less than a cent." },

          { h2: "What about Polygon, BNB Chain, Avalanche?" },
          { p: "They're sometimes wrongly called layer 2s. In fact:" },
          { ul: [
            "**BNB Chain**, **Solana** and **Avalanche** are independent layer 1s with their own validators.",
            "**Polygon PoS** (the network Ooble sends USDC on) has long been described as an Ethereum “sidechain”: it has its own validators, which regularly post checkpoints to Ethereum. It's not a rollup.",
          ] },

          { h2: "The trap: one address, many networks" },
          { p: "An address starting with 0x is valid on Ethereum, on compatible layer 2s and on BNB Chain, Polygon or Avalanche. But funds sent on one network only show up on that network. If you send USDC on Polygon while your wallet is looking at Arbitrum, the funds are there, just invisible until you add Polygon." },
          { tip: "Before every transfer, check that the network matches on both ends. Our guide [Which network to choose](/apprendre/quel-reseau-choisir-usdc) helps you decide." },

          { h2: "Bridges between layers" },
          { p: "To move tokens from one network to another, people use **bridges**. They're handy, but they've been the target of several major hacks, such as the Ronin bridge in March 2022 (about US$600 million). For USDC, Circle offers its own cross-chain transfer protocol, which burns tokens at the source and mints them at the destination." },
        ],
        faq: [
          { q: "Is a layer 2 as safe as a layer 1?", a: "A rollup inherits much of the layer 1's security but adds its own risks: a single operator ordering transactions, bridge contracts, upgrades decided by a team. The level varies a lot from one layer 2 to another." },
          { q: "Do I need ETH to use a layer 2?", a: "On Arbitrum, Optimism or Base, yes: fees are paid in ETH. On Polygon they're paid in POL; on BNB Chain in BNB; on Avalanche in AVAX; on Solana in SOL." },
          { q: "Does Ooble send on layer 2s?", a: "No. Ooble sends USDC on BNB Chain, Polygon, Solana and Avalanche (C-Chain), networks where fees are already low." },
        ],
      },
    },
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "rollups-optimistic-zk",
    topic: "chain",
    published: D,
    updated: D,
    related: ["layer-1-layer-2", "ethereum-c-est-quoi", "frais-gas-blockchain"],
    copy: {
      fr: {
        title: "Rollups optimistes et ZK : comment fonctionnent les Layer 2",
        seoTitle: "Rollups optimistes vs ZK-rollups expliqués",
        description: "Arbitrum, Optimism et Base sont des rollups optimistes ; zkSync, Starknet et Linea des ZK-rollups. Comment ils regroupent les transactions, les prouvent, et ce que ça change pour vos retraits.",
        lead: "Les rollups sont devenus la façon principale d'utiliser Ethereum sans payer cher. Ils partagent la même idée de base, regrouper des milliers de transactions et n'en publier qu'un résumé, mais ils diffèrent sur un point clé : comment prouver que ce résumé est honnête.",
        summary: [
          "Un rollup exécute les transactions hors d'Ethereum, puis publie les données et le résultat sur Ethereum.",
          "Optimiste : on suppose que tout est juste, et n'importe qui peut contester pendant environ 7 jours.",
          "ZK : chaque lot est accompagné d'une preuve mathématique de validité, vérifiée par Ethereum.",
          "En pratique : retraits vers Ethereum plus lents sur les rollups optimistes, calculs plus lourds pour les ZK.",
        ],
        body: [
          { h2: "Le principe commun" },
          { steps: [
            "Les utilisateurs envoient leurs transactions au rollup.",
            "Un opérateur, le « séquenceur », les met en ordre et les exécute.",
            "Il regroupe des centaines ou des milliers de transactions en un lot.",
            "Les données du lot et le nouvel état sont publiés sur Ethereum.",
          ] },
          { p: "Comme les données sont sur Ethereum, n'importe qui peut reconstruire l'état du rollup et vérifier les soldes. C'est ce qui le distingue d'une simple blockchain à part." },

          { h2: "Rollups optimistes : « innocent jusqu'à preuve du contraire »" },
          { p: "Le rollup publie ses résultats sans preuve. Pendant une **période de contestation** (environ 7 jours sur Arbitrum et Optimism), n'importe qui peut présenter une **preuve de fraude** s'il repère une erreur. Si la contestation réussit, le lot fautif est annulé et son auteur pénalisé." },
          { ul: [
            "**Exemples** : Arbitrum, Optimism, Base.",
            "**Avantage** : simple, compatible avec les programmes Ethereum existants.",
            "**Inconvénient** : un retrait direct vers Ethereum prend environ une semaine (des services de pont avancent les fonds plus vite, contre des frais).",
          ] },

          { h2: "ZK-rollups : « voici la preuve »" },
          { p: "Chaque lot est accompagné d'une **preuve à divulgation nulle de connaissance** (zero-knowledge proof). C'est une preuve mathématique, courte et rapide à vérifier, qui montre que toutes les transactions du lot sont valides, sans avoir à les réexécuter. Ethereum vérifie la preuve ; si elle est bonne, le lot est définitif." },
          { ul: [
            "**Exemples** : zkSync, Starknet, Linea, Scroll.",
            "**Avantage** : pas de délai de contestation, retraits plus rapides.",
            "**Inconvénient** : produire les preuves demande beaucoup de calcul, et la technologie est plus complexe.",
          ] },

          { h2: "Côte à côte" },
          { table: {
            head: ["", "Optimiste", "ZK"],
            rows: [
              ["Sécurité", "Preuves de fraude, si quelqu'un surveille", "Preuve de validité pour chaque lot"],
              ["Retrait vers Ethereum", "Environ 7 jours", "Quelques heures ou moins"],
              ["Compatibilité", "Très proche d'Ethereum", "De plus en plus proche (« zkEVM »)"],
              ["Exemples", "Arbitrum, Optimism, Base", "zkSync, Starknet, Linea, Scroll"],
            ],
          } },

          { h2: "Les points de vigilance" },
          { ul: [
            "**Séquenceur unique** : sur la plupart des rollups, une seule entité ordonne les transactions. Elle ne peut pas voler les fonds, mais elle peut ralentir ou censurer temporairement.",
            "**Clés de mise à jour** : une équipe peut souvent modifier les contrats du rollup. Des sites comme L2BEAT classent les rollups selon ces risques.",
            "**Le bon réseau** : un USDC sur Base n'est pas sur Arbitrum. Vérifiez toujours le réseau avant d'envoyer.",
          ] },
          { note: "Ooble envoie des USDC sur BNB Chain, Polygon, Solana et Avalanche, pas sur des rollups. Cet article vous aide à comprendre l'écosystème si vous déplacez ensuite vos USDC ailleurs." },
        ],
        faq: [
          { q: "Quel est le Layer 2 le plus utilisé ?", a: "En 2026, Base et Arbitrum concentraient à eux deux la plus grande partie de la valeur déposée sur les Layer 2 d'Ethereum, selon les tableaux de bord spécialisés. Ces classements changent souvent." },
          { q: "Pourquoi « zero-knowledge » ?", a: "Parce que la preuve permet de vérifier qu'un calcul est correct sans en révéler tous les détails. Sur un rollup, l'intérêt principal est la vérification rapide plutôt que la confidentialité." },
          { q: "Mes fonds sont-ils bloqués 7 jours sur un rollup optimiste ?", a: "Non, seulement le retrait direct vers Ethereum. À l'intérieur du rollup, les transactions sont confirmées en quelques secondes." },
        ],
      },
      en: {
        title: "Optimistic and ZK Rollups: How Layer 2s Work",
        seoTitle: "Optimistic vs ZK Rollups Explained",
        description: "Arbitrum, Optimism and Base are optimistic rollups; zkSync, Starknet and Linea are ZK rollups. How they bundle transactions, prove them, and what it means for withdrawals.",
        lead: "Rollups have become the main way to use Ethereum without paying a lot. They share the same basic idea, bundling thousands of transactions and posting only a summary, but they differ on one key point: how to prove that summary is honest.",
        summary: [
          "A rollup runs transactions off Ethereum, then posts the data and the result to Ethereum.",
          "Optimistic: everything is assumed correct, and anyone can challenge for about 7 days.",
          "ZK: each batch comes with a mathematical proof of validity, checked by Ethereum.",
          "In practice: slower withdrawals to Ethereum on optimistic rollups, heavier computation for ZK.",
        ],
        body: [
          { h2: "The shared idea" },
          { steps: [
            "Users send their transactions to the rollup.",
            "An operator, the “sequencer”, orders and executes them.",
            "It bundles hundreds or thousands of transactions into a batch.",
            "The batch data and new state are posted to Ethereum.",
          ] },
          { p: "Because the data is on Ethereum, anyone can rebuild the rollup's state and check balances. That's what sets it apart from a separate blockchain." },

          { h2: "Optimistic rollups: “innocent until proven guilty”" },
          { p: "The rollup posts its results without a proof. During a **challenge period** (about 7 days on Arbitrum and Optimism), anyone can submit a **fraud proof** if they spot an error. If the challenge succeeds, the bad batch is rolled back and its author penalized." },
          { ul: [
            "**Examples**: Arbitrum, Optimism, Base.",
            "**Pro**: simple, compatible with existing Ethereum programs.",
            "**Con**: a direct withdrawal to Ethereum takes about a week (bridge services front the funds faster, for a fee).",
          ] },

          { h2: "ZK rollups: “here's the proof”" },
          { p: "Each batch comes with a **zero-knowledge proof**. It's a short mathematical proof, fast to check, showing that every transaction in the batch is valid, without re-running them. Ethereum checks the proof; if it's good, the batch is final." },
          { ul: [
            "**Examples**: zkSync, Starknet, Linea, Scroll.",
            "**Pro**: no challenge window, faster withdrawals.",
            "**Con**: producing proofs takes a lot of computation, and the technology is more complex.",
          ] },

          { h2: "Side by side" },
          { table: {
            head: ["", "Optimistic", "ZK"],
            rows: [
              ["Security", "Fraud proofs, if someone is watching", "A validity proof for every batch"],
              ["Withdrawal to Ethereum", "About 7 days", "A few hours or less"],
              ["Compatibility", "Very close to Ethereum", "Increasingly close (“zkEVM”)"],
              ["Examples", "Arbitrum, Optimism, Base", "zkSync, Starknet, Linea, Scroll"],
            ],
          } },

          { h2: "What to watch for" },
          { ul: [
            "**Single sequencer**: on most rollups, a single entity orders transactions. It can't steal funds, but it can slow down or temporarily censor.",
            "**Upgrade keys**: a team can often change the rollup's contracts. Sites like L2BEAT rank rollups by these risks.",
            "**The right network**: USDC on Base isn't on Arbitrum. Always check the network before sending.",
          ] },
          { note: "Ooble sends USDC on BNB Chain, Polygon, Solana and Avalanche, not on rollups. This article helps you understand the ecosystem if you later move your USDC elsewhere." },
        ],
        faq: [
          { q: "Which layer 2 is the most used?", a: "In 2026, Base and Arbitrum together held most of the value locked on Ethereum layer 2s, according to specialized dashboards. These rankings change often." },
          { q: "Why “zero-knowledge”?", a: "Because the proof lets you check a computation is correct without revealing every detail. On a rollup, the main benefit is fast verification rather than privacy." },
          { q: "Are my funds locked for 7 days on an optimistic rollup?", a: "No, only a direct withdrawal to Ethereum. Inside the rollup, transactions confirm within seconds." },
        ],
      },
    },
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "frais-gas-blockchain",
    topic: "chain",
    published: D,
    updated: D,
    related: ["ethereum-c-est-quoi", "layer-1-layer-2", "quel-reseau-choisir-usdc"],
    copy: {
      fr: {
        title: "Les frais de gas : combien coûte une transaction sur la blockchain",
        seoTitle: "Frais de gas expliqués : gwei, priorité, réseaux",
        description: "Pourquoi chaque transaction coûte des frais, comment se calcule le gas sur Ethereum (gwei, frais de base, pourboire), et pourquoi il faut un peu de BNB, POL, SOL ou AVAX pour déplacer ses USDC.",
        lead: "Envoyer des USDC de votre wallet vers un autre coûte quelques sous, ou quelques dollars, selon le réseau et l'heure. Ces frais rémunèrent ceux qui valident les transactions et protègent le réseau contre le spam. Voici comment ils sont calculés, et comment ne jamais rester bloqué faute de jeton pour les payer.",
        summary: [
          "Chaque transaction paie des frais, réglés dans le jeton du réseau : ETH, BNB, POL, SOL ou AVAX.",
          "Sur Ethereum et les réseaux compatibles, frais = gas consommé × prix du gas (en gwei).",
          "Le prix monte quand le réseau est chargé ; les frais d'Ooble pour vous envoyer les USDC sont inclus dans le prix affiché.",
          "Pour déplacer vos USDC ensuite, gardez un petit montant du jeton du réseau dans votre wallet.",
        ],
        body: [
          { h2: "Pourquoi payer des frais ?" },
          { ul: [
            "**Rémunérer** les validateurs ou mineurs qui incluent votre transaction dans un bloc.",
            "**Empêcher le spam** : si les transactions étaient gratuites, n'importe qui pourrait saturer le réseau.",
            "**Faire la queue intelligemment** : quand il y a foule, ceux qui paient plus passent en premier.",
          ] },

          { h2: "Le gas sur Ethereum et les réseaux compatibles" },
          { p: "Chaque opération consomme une quantité de **gas** qui reflète le travail demandé. Un simple envoi d'ETH consomme 21 000 unités de gas ; un envoi de jeton comme l'USDC en consomme davantage, souvent autour de 50 000 à 65 000." },
          { p: "Le prix d'une unité de gas se compte en **gwei** : 1 gwei = 0,000 000 001 ETH. Depuis la mise à jour London (août 2021), il se compose de deux parties :" },
          { ul: [
            "les **frais de base**, fixés automatiquement selon l'affluence, et **brûlés** (détruits) ;",
            "un **pourboire** (priority fee), qui va au validateur pour passer plus vite.",
          ] },
          { table: {
            head: ["Exemple (chiffres fictifs)", "Calcul", "Résultat"],
            rows: [
              ["Envoi d'USDC", "60 000 gas × 10 gwei", "0,0006 ETH"],
              ["Même envoi, réseau chargé", "60 000 gas × 50 gwei", "0,003 ETH"],
            ],
          } },

          { h2: "Les frais selon le réseau" },
          { table: {
            head: ["Réseau", "Jeton des frais", "Ordre de grandeur pour un envoi d'USDC"],
            rows: [
              ["BNB Chain", "BNB", "Quelques sous"],
              ["Polygon", "POL", "Moins d'un sou à quelques sous"],
              ["Solana", "SOL", "Une fraction de sou"],
              ["Avalanche (C-Chain)", "AVAX", "Quelques sous"],
              ["Ethereum", "ETH", "Quelques dizaines de sous à plusieurs dollars"],
            ],
          } },
          { note: "Ces ordres de grandeur varient avec l'affluence et le prix du jeton. Votre wallet affiche toujours le montant exact avant que vous confirmiez." },

          { h2: "Quand vous achetez chez Ooble" },
          { p: `C'est Ooble qui paie les frais de réseau pour vous envoyer vos USDC. ${F.fr.fees}` },

          { h2: "Le piège classique : des USDC mais pas de jeton pour les déplacer" },
          { p: "Vous recevez 500 USDC sur Polygon. Vous voulez les envoyer ailleurs, et votre wallet affiche « fonds insuffisants pour les frais ». Vous avez des USDC, mais pas de **POL** pour payer le gas. C'est le cas le plus fréquent chez les débutants." },
          { tip: "Gardez toujours une petite réserve du jeton du réseau : quelques dollars de BNB, POL, SOL ou AVAX suffisent pour de nombreux envois." },

          { h2: "Une transaction « bloquée » ?" },
          { p: "Si vous avez fixé un prix de gas trop bas, la transaction peut attendre longtemps. La plupart des wallets permettent alors de l'**accélérer** (renvoyer avec un pourboire plus élevé) ou de l'**annuler** (remplacer par une transaction vide) tant qu'elle n'est pas incluse dans un bloc." },
        ],
        faq: [
          { q: "Les frais sont-ils remboursés si la transaction échoue ?", a: "Non. Le travail de calcul a été fait : le gas consommé est payé même si la transaction échoue, par exemple parce qu'un contrat la refuse." },
          { q: "Pourquoi Solana est-il si peu cher ?", a: "Solana est conçu pour traiter un très grand nombre de transactions par seconde avec des blocs rapides ; ses frais de base sont fixés très bas. Un pourboire peut s'ajouter quand le réseau est chargé." },
          { q: "Ooble facture-t-elle des frais de réseau en plus ?", a: "Non. Le prix affiché comprend tout, y compris l'envoi sur le réseau choisi." },
        ],
      },
      en: {
        title: "Gas Fees: What a Blockchain Transaction Costs",
        seoTitle: "Gas Fees Explained: Gwei, Priority, Networks",
        description: "Why every transaction has a fee, how Ethereum gas is calculated (gwei, base fee, tip), and why you need a little BNB, POL, SOL or AVAX to move your USDC.",
        lead: "Sending USDC from your wallet to another costs a few cents, or a few dollars, depending on the network and the time of day. Those fees pay the people who validate transactions and protect the network from spam. Here's how they're calculated, and how never to get stuck without the token to pay them.",
        summary: [
          "Every transaction pays a fee in the network's token: ETH, BNB, POL, SOL or AVAX.",
          "On Ethereum and compatible networks, fee = gas used × gas price (in gwei).",
          "The price rises when the network is busy; Ooble's cost to send you USDC is included in the price shown.",
          "To move your USDC later, keep a small amount of the network's token in your wallet.",
        ],
        body: [
          { h2: "Why pay fees?" },
          { ul: [
            "**To pay** the validators or miners who include your transaction in a block.",
            "**To stop spam**: if transactions were free, anyone could flood the network.",
            "**To queue sensibly**: when it's crowded, those who pay more go first.",
          ] },

          { h2: "Gas on Ethereum and compatible networks" },
          { p: "Each operation uses an amount of **gas** that reflects the work involved. A plain ETH transfer uses 21,000 gas; a token transfer like USDC uses more, often around 50,000 to 65,000." },
          { p: "The price of one unit of gas is counted in **gwei**: 1 gwei = 0.000000001 ETH. Since the London upgrade (August 2021), it has two parts:" },
          { ul: [
            "the **base fee**, set automatically by demand, and **burned** (destroyed);",
            "a **tip** (priority fee), which goes to the validator to get in faster.",
          ] },
          { table: {
            head: ["Example (made-up numbers)", "Math", "Result"],
            rows: [
              ["USDC transfer", "60,000 gas × 10 gwei", "0.0006 ETH"],
              ["Same transfer, busy network", "60,000 gas × 50 gwei", "0.003 ETH"],
            ],
          } },

          { h2: "Fees by network" },
          { table: {
            head: ["Network", "Fee token", "Ballpark for a USDC transfer"],
            rows: [
              ["BNB Chain", "BNB", "A few cents"],
              ["Polygon", "POL", "Under a cent to a few cents"],
              ["Solana", "SOL", "A fraction of a cent"],
              ["Avalanche (C-Chain)", "AVAX", "A few cents"],
              ["Ethereum", "ETH", "Tens of cents to several dollars"],
            ],
          } },
          { note: "These ballparks vary with traffic and the token's price. Your wallet always shows the exact amount before you confirm." },

          { h2: "When you buy from Ooble" },
          { p: `Ooble pays the network fee to send you your USDC. ${F.en.fees}` },

          { h2: "The classic trap: USDC but no token to move it" },
          { p: "You receive 500 USDC on Polygon. You want to send it elsewhere, and your wallet says “insufficient funds for gas”. You have USDC, but no **POL** to pay the fee. It's the most common beginner situation." },
          { tip: "Always keep a small reserve of the network's token: a few dollars of BNB, POL, SOL or AVAX covers many transfers." },

          { h2: "A “stuck” transaction?" },
          { p: "If you set the gas price too low, the transaction can wait a long time. Most wallets let you **speed it up** (resend with a higher tip) or **cancel** it (replace it with an empty transaction) as long as it hasn't been included in a block." },
        ],
        faq: [
          { q: "Are fees refunded if a transaction fails?", a: "No. The computation was done: the gas used is paid even if the transaction fails, for example because a contract rejects it." },
          { q: "Why is Solana so cheap?", a: "Solana is built to process a very large number of transactions per second with fast blocks; its base fees are set very low. A tip can be added when the network is busy." },
          { q: "Does Ooble charge network fees on top?", a: "No. The price shown includes everything, including the transfer on the network you pick." },
        ],
      },
    },
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "smart-contracts",
    topic: "chain",
    published: D,
    updated: D,
    related: ["ethereum-c-est-quoi", "defi-c-est-quoi", "phishing-drainer-empoisonnement-adresse"],
    copy: {
      fr: {
        title: "Les smart contracts : des programmes qui tiennent parole",
        seoTitle: "Smart contract : définition, exemples et risques",
        description: "Un smart contract est un programme déployé sur une blockchain qui s'exécute tout seul. Exemples concrets (USDC, échanges, prêts), comment ils fonctionnent, et les risques : bogues, autorisations, piratages.",
        lead: "Le mot « contrat » trompe un peu : un smart contract n'a rien d'un document juridique. C'est un programme, publié sur une blockchain, qui fait exactement ce que son code prévoit, à chaque fois, pour tout le monde. C'est ce qui permet à l'USDC d'exister, et c'est aussi la porte d'entrée de beaucoup d'arnaques.",
        summary: [
          "Un smart contract est un programme stocké sur une blockchain, exécuté par tous les nœuds.",
          "Une fois déployé, il fonctionne sans intermédiaire, 24 h/24, selon des règles visibles par tous.",
          "L'USDC est un smart contract : il tient le registre de qui possède combien d'USDC.",
          "Un bogue ou une autorisation donnée à un contrat malveillant peut coûter cher : n'approuvez que ce que vous comprenez.",
        ],
        body: [
          { h2: "Un distributeur automatique, en mieux" },
          { p: "L'image classique est celle du distributeur : vous mettez la bonne somme, vous recevez la boisson, sans vendeur. Un smart contract applique la même logique à l'argent numérique : « si telle condition est remplie, alors fais ceci ». La différence, c'est que personne, pas même son auteur, ne peut en général tricher sur le résultat." },

          { h2: "Des exemples que vous utilisez peut-être déjà" },
          { table: {
            head: ["Smart contract", "Ce qu'il fait"],
            rows: [
              ["USDC", "Tient le registre des soldes, permet les transferts ; seul Circle peut créer ou détruire des USDC"],
              ["Échange décentralisé (Uniswap…)", "Échange un jeton contre un autre selon une formule, sans carnet d'ordres"],
              ["Prêt (Aave…)", "Prête des jetons contre une garantie, et la vend automatiquement si elle ne suffit plus"],
              ["NFT", "Enregistre qui possède quel objet numérique unique"],
              ["Coffre multi-signature", "Exige l'accord de plusieurs personnes avant tout envoi"],
            ],
          } },
          { p: `Vous pouvez vérifier vous-même le contrat de l'USDC envoyé par Ooble sur Polygon : ${USDC_CONTRACT.polygon}. Sur un explorateur comme Polygonscan, il apparaît comme « USD Coin », avec son code et toutes ses transactions.` },

          { h2: "Comment un smart contract vit sur la blockchain" },
          { steps: [
            "Un développeur écrit le programme, souvent dans le langage Solidity (Ethereum et réseaux compatibles) ou Rust (Solana).",
            "Il le **déploie** : le code est publié sur la blockchain et reçoit une adresse, comme un wallet.",
            "Les utilisateurs l'appellent en envoyant des transactions à cette adresse, en payant le gas.",
            "Tous les nœuds exécutent le code et obtiennent le même résultat, qui est inscrit dans le bloc.",
          ] },

          { h2: "Immuable… ou pas tout à fait" },
          { p: "Un contrat simple ne peut plus être modifié une fois déployé. Beaucoup de grands projets utilisent toutefois des contrats **évolutifs** (« proxy »), que leurs gestionnaires peuvent mettre à jour. C'est le cas de l'USDC : Circle peut faire évoluer le contrat et, comme d'autres émetteurs de stablecoins, bloquer des adresses liées à des activités illégales. C'est un point à connaître : un stablecoin n'est pas totalement « sans permission »." },

          { h2: "Les risques" },
          { ul: [
            "**Bogues** : une erreur dans le code peut être exploitée et vider le contrat. Les audits réduisent ce risque sans l'éliminer.",
            "**Autorisations (approvals)** : pour qu'un contrat déplace vos jetons, vous lui donnez une permission. Un contrat malveillant avec une permission illimitée peut tout prendre.",
            "**Faux contrats** : un escroc peut créer un jeton qui s'appelle « USDC » sans en être un. Seule l'adresse du contrat fait foi.",
            "**Clés d'administration** : si le contrat est modifiable, la sécurité dépend aussi de ceux qui détiennent les clés.",
          ] },
          { tip: "Avant de signer, lisez ce que le wallet affiche. Si un site inconnu vous demande d'« approuver » un montant illimité, refusez. Notre article [Phishing et drainers](/apprendre/phishing-drainer-empoisonnement-adresse) explique ces pièges." },

          { h2: "Les oracles : quand le contrat a besoin du monde réel" },
          { p: "Un smart contract ne voit que la blockchain. Pour connaître le prix du dollar canadien ou le résultat d'un match, il dépend d'un **oracle**, un service qui publie ces données sur la chaîne. Un oracle mal conçu ou manipulé peut fausser tout le reste." },
        ],
        faq: [
          { q: "Un smart contract a-t-il une valeur juridique ?", a: "Pas automatiquement. C'est un programme. Selon les cas, il peut servir à exécuter un accord, mais il ne remplace pas un contrat écrit au sens du droit." },
          { q: "Peut-on annuler une opération faite par un smart contract ?", a: "En général non. Si le contrat a été exécuté comme prévu, le résultat est définitif, sauf si le contrat lui-même prévoit un mécanisme de retour." },
          { q: "Comment révoquer une autorisation donnée à un contrat ?", a: "Des outils comme la page « Token approvals » des explorateurs (Etherscan, Polygonscan, BscScan) ou les réglages de votre wallet permettent de voir et retirer les permissions. Le retrait coûte un petit frais de gas." },
        ],
      },
      en: {
        title: "Smart Contracts: Programs That Keep Their Word",
        seoTitle: "Smart Contracts: Definition, Examples and Risks",
        description: "A smart contract is a program deployed on a blockchain that runs on its own. Real examples (USDC, exchanges, loans), how they work, and the risks: bugs, approvals, hacks.",
        lead: "The word “contract” is a bit misleading: a smart contract is nothing like a legal document. It's a program, published on a blockchain, that does exactly what its code says, every time, for everyone. It's what lets USDC exist, and it's also the entry point for many scams.",
        summary: [
          "A smart contract is a program stored on a blockchain and run by every node.",
          "Once deployed, it works with no middleman, 24/7, under rules anyone can see.",
          "USDC is a smart contract: it keeps the ledger of who owns how much USDC.",
          "A bug, or an approval granted to a malicious contract, can be costly: only approve what you understand.",
        ],
        body: [
          { h2: "A vending machine, only better" },
          { p: "The classic picture is a vending machine: put in the right amount, get the drink, no clerk. A smart contract applies the same logic to digital money: “if this condition is met, then do that”. The difference is that no one, usually not even its author, can cheat on the outcome." },

          { h2: "Examples you may already use" },
          { table: {
            head: ["Smart contract", "What it does"],
            rows: [
              ["USDC", "Keeps the balance ledger and handles transfers; only Circle can create or destroy USDC"],
              ["Decentralized exchange (Uniswap…)", "Swaps one token for another by formula, with no order book"],
              ["Lending (Aave…)", "Lends tokens against collateral and sells it automatically if it no longer covers the loan"],
              ["NFT", "Records who owns which unique digital item"],
              ["Multi-signature vault", "Needs several people to agree before any transfer"],
            ],
          } },
          { p: `You can check the contract of the USDC Ooble sends on Polygon yourself: ${USDC_CONTRACT.polygon}. On an explorer like Polygonscan it shows up as “USD Coin”, with its code and every transaction.` },

          { h2: "How a smart contract lives on the blockchain" },
          { steps: [
            "A developer writes the program, often in Solidity (Ethereum and compatible networks) or Rust (Solana).",
            "They **deploy** it: the code is published on the blockchain and gets an address, like a wallet.",
            "Users call it by sending transactions to that address, paying gas.",
            "Every node runs the code and gets the same result, which is written into the block.",
          ] },

          { h2: "Immutable… or not quite" },
          { p: "A simple contract can't be changed once deployed. Many large projects, however, use **upgradeable** (“proxy”) contracts that their managers can update. USDC is one: Circle can upgrade the contract and, like other stablecoin issuers, block addresses tied to illegal activity. Worth knowing: a stablecoin isn't fully “permissionless”." },

          { h2: "The risks" },
          { ul: [
            "**Bugs**: a mistake in the code can be exploited to drain the contract. Audits reduce this risk without removing it.",
            "**Approvals**: for a contract to move your tokens, you give it permission. A malicious contract with unlimited permission can take everything.",
            "**Fake contracts**: a scammer can create a token called “USDC” that isn't. Only the contract address counts.",
            "**Admin keys**: if the contract is upgradeable, security also depends on whoever holds the keys.",
          ] },
          { tip: "Before you sign, read what your wallet shows. If an unknown site asks you to “approve” an unlimited amount, decline. Our article [Phishing and drainers](/apprendre/phishing-drainer-empoisonnement-adresse) explains these traps." },

          { h2: "Oracles: when a contract needs the real world" },
          { p: "A smart contract only sees the blockchain. To know the Canadian dollar's price or a game's score, it relies on an **oracle**, a service that publishes that data on-chain. A badly designed or manipulated oracle can throw everything else off." },
        ],
        faq: [
          { q: "Is a smart contract legally binding?", a: "Not automatically. It's a program. In some cases it can carry out an agreement, but it doesn't replace a written contract in the legal sense." },
          { q: "Can an operation done by a smart contract be reversed?", a: "Usually not. If the contract ran as written, the result is final, unless the contract itself includes a way back." },
          { q: "How do I revoke an approval I gave a contract?", a: "Tools like the “Token approvals” page on explorers (Etherscan, Polygonscan, BscScan) or your wallet's settings let you see and remove permissions. Revoking costs a small gas fee." },
        ],
      },
    },
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "lire-transaction-explorateur",
    topic: "chain",
    published: D,
    updated: D,
    related: ["blockchain-c-est-quoi", "adresse-wallet-erreurs", "frais-gas-blockchain"],
    copy: {
      fr: {
        title: "Lire une transaction sur un explorateur de blocs, pas à pas",
        seoTitle: "Explorateur de blocs : lire une transaction (hash)",
        description: "Hash, statut, bloc, de, à, jeton, frais : comment vérifier vous-même qu'un envoi d'USDC est arrivé, sur BscScan, Polygonscan, Solscan ou Snowtrace.",
        lead: "Quand Ooble vous envoie des USDC, vous recevez un lien vers la transaction. Ce lien ouvre un explorateur de blocs : un site qui affiche, en clair, ce qui est écrit sur la blockchain. Savoir le lire, c'est pouvoir vérifier vous-même, sans faire confiance à personne, que l'argent est bien parti et bien arrivé.",
        summary: [
          "Un explorateur de blocs affiche publiquement chaque transaction, adresse et contrat d'une blockchain.",
          "Chaque transaction a un identifiant unique, le hash (ou « signature » sur Solana).",
          "Vérifiez quatre choses : le statut, l'adresse d'arrivée, le jeton (le bon contrat USDC) et le montant.",
          "Chaque réseau a son explorateur : BscScan, Polygonscan, Solscan, Snowtrace.",
        ],
        body: [
          { h2: "Le bon explorateur pour chaque réseau" },
          { table: {
            head: ["Réseau", "Explorateur", "Format du hash"],
            rows: [
              ["BNB Chain", "bscscan.com", "0x suivi de 64 caractères"],
              ["Polygon", "polygonscan.com", "0x suivi de 64 caractères"],
              ["Solana", "solscan.io ou explorer.solana.com", "Environ 88 caractères, sans 0x"],
              ["Avalanche (C-Chain)", "snowtrace.io", "0x suivi de 64 caractères"],
            ],
          } },
          { note: "Un hash collé dans l'explorateur d'un autre réseau ne donnera rien : ce n'est pas que la transaction n'existe pas, c'est qu'elle est ailleurs." },

          { h2: "Les champs à lire, dans l'ordre" },
          { steps: [
            "**Statut** : « Success » (réussie), « Pending » (en attente) ou « Failed » (échouée). Seule « Success » compte.",
            "**Bloc et confirmations** : le numéro du bloc, et combien de blocs ont été ajoutés depuis. Plus il y en a, plus c'est définitif.",
            "**De (From)** : l'adresse qui envoie. Pour un achat Ooble, c'est notre adresse d'envoi.",
            "**À (To)** : attention, pour un envoi d'USDC, ce champ affiche souvent l'adresse du **contrat** USDC. Le destinataire réel apparaît dans la section des transferts de jetons.",
            "**Transferts de jetons (Token Transfers)** : « From … To … For 500 USD Coin ». Vérifiez ici votre adresse et le montant.",
            "**Frais de transaction** : ce que l'expéditeur a payé en BNB, POL, SOL ou AVAX.",
          ] },

          { h2: "Vérifier que c'est le vrai USDC" },
          { p: "N'importe qui peut créer un jeton nommé « USDC ». Cliquez sur le nom du jeton dans la transaction : l'adresse du contrat doit correspondre à l'officielle. Celles des USDC envoyés par Ooble :" },
          { table: {
            head: ["Réseau", "Contrat USDC"],
            rows: [
              ["BNB Chain", USDC_CONTRACT.bnb],
              ["Polygon", USDC_CONTRACT.polygon],
              ["Solana", USDC_CONTRACT.solana],
              ["Avalanche", USDC_CONTRACT.avalanche],
            ],
          } },

          { h2: "« L'explorateur dit Success, mais je ne vois rien dans mon wallet »" },
          { ul: [
            "**Mauvais réseau affiché** : votre wallet regarde peut-être Ethereum alors que les USDC sont sur Polygon. Changez de réseau.",
            "**Jeton non ajouté** : certains wallets n'affichent un jeton que si on l'ajoute. Ajoutez l'USDC avec l'adresse du contrat ci-dessus.",
            "**Mauvaise adresse** : comparez caractère par caractère l'adresse « To » des transferts avec celle de votre wallet.",
          ] },

          { h2: "Ce que l'explorateur révèle aussi" },
          { p: "Un explorateur montre le solde et tout l'historique de n'importe quelle adresse. C'est la transparence de la blockchain : utile pour vérifier, mais cela signifie aussi que quiconque connaît votre adresse peut voir vos soldes. Évitez de la publier sur les réseaux sociaux." },
          { tip: "Les explorateurs n'ont jamais besoin de votre phrase de récupération ni de connecter votre wallet pour afficher une transaction. Un « explorateur » qui vous le demande est une arnaque." },
        ],
        faq: [
          { q: "Où trouver le hash de ma commande Ooble ?", a: "Dans le courriel de confirmation d'envoi et dans le détail de la commande, dans l'app Ooble. Un clic ouvre directement l'explorateur du bon réseau." },
          { q: "Combien de confirmations faut-il attendre ?", a: "Sur Solana, Avalanche, Polygon et BNB Chain, une transaction est en général définitive en quelques secondes à quelques minutes. Les wallets affichent les fonds dès qu'ils sont confirmés." },
          { q: "Une transaction « Failed » a-t-elle coûté quelque chose ?", a: "Oui, les frais de réseau sont payés même en cas d'échec, mais les jetons, eux, n'ont pas bougé." },
        ],
      },
      en: {
        title: "Reading a Transaction on a Block Explorer, Step by Step",
        seoTitle: "Block Explorer: How to Read a Transaction (Hash)",
        description: "Hash, status, block, from, to, token, fees: how to check for yourself that a USDC transfer arrived, on BscScan, Polygonscan, Solscan or Snowtrace.",
        lead: "When Ooble sends you USDC, you get a link to the transaction. That link opens a block explorer: a site that shows, in plain view, what's written on the blockchain. Knowing how to read it means you can check for yourself, without trusting anyone, that the money left and arrived.",
        summary: [
          "A block explorer publicly shows every transaction, address and contract on a blockchain.",
          "Every transaction has a unique ID, the hash (or “signature” on Solana).",
          "Check four things: the status, the destination address, the token (the right USDC contract) and the amount.",
          "Each network has its explorer: BscScan, Polygonscan, Solscan, Snowtrace.",
        ],
        body: [
          { h2: "The right explorer for each network" },
          { table: {
            head: ["Network", "Explorer", "Hash format"],
            rows: [
              ["BNB Chain", "bscscan.com", "0x followed by 64 characters"],
              ["Polygon", "polygonscan.com", "0x followed by 64 characters"],
              ["Solana", "solscan.io or explorer.solana.com", "About 88 characters, no 0x"],
              ["Avalanche (C-Chain)", "snowtrace.io", "0x followed by 64 characters"],
            ],
          } },
          { note: "A hash pasted into another network's explorer shows nothing: it's not that the transaction doesn't exist, it's somewhere else." },

          { h2: "The fields to read, in order" },
          { steps: [
            "**Status**: “Success”, “Pending” or “Failed”. Only “Success” counts.",
            "**Block and confirmations**: the block number, and how many blocks have been added since. The more, the more final.",
            "**From**: the sending address. For an Ooble purchase, it's our sending address.",
            "**To**: careful, for a USDC transfer this field often shows the USDC **contract** address. The real recipient appears in the token transfers section.",
            "**Token Transfers**: “From … To … For 500 USD Coin”. Check your address and the amount here.",
            "**Transaction fee**: what the sender paid in BNB, POL, SOL or AVAX.",
          ] },

          { h2: "Checking it's real USDC" },
          { p: "Anyone can create a token called “USDC”. Click the token name in the transaction: the contract address must match the official one. The ones for USDC sent by Ooble:" },
          { table: {
            head: ["Network", "USDC contract"],
            rows: [
              ["BNB Chain", USDC_CONTRACT.bnb],
              ["Polygon", USDC_CONTRACT.polygon],
              ["Solana", USDC_CONTRACT.solana],
              ["Avalanche", USDC_CONTRACT.avalanche],
            ],
          } },

          { h2: "“The explorer says Success, but my wallet shows nothing”" },
          { ul: [
            "**Wrong network shown**: your wallet may be looking at Ethereum while the USDC is on Polygon. Switch networks.",
            "**Token not added**: some wallets only show a token once you add it. Add USDC with the contract address above.",
            "**Wrong address**: compare the “To” address in the transfers with your wallet's, character by character.",
          ] },

          { h2: "What the explorer also reveals" },
          { p: "An explorer shows the balance and full history of any address. That's blockchain transparency: useful for checking, but it also means anyone who knows your address can see your balances. Avoid posting it on social media." },
          { tip: "Explorers never need your recovery phrase or a wallet connection to show a transaction. An “explorer” that asks for either is a scam." },
        ],
        faq: [
          { q: "Where do I find my Ooble order's hash?", a: "In the sending confirmation email and in the order details in the Ooble app. One click opens the explorer for the right network." },
          { q: "How many confirmations should I wait for?", a: "On Solana, Avalanche, Polygon and BNB Chain, a transaction is usually final within seconds to a few minutes. Wallets show the funds once they're confirmed." },
          { q: "Did a “Failed” transaction cost anything?", a: "Yes, network fees are paid even when it fails, but the tokens themselves didn't move." },
        ],
      },
    },
  },
];
