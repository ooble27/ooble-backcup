import { D, type ArticleDraft } from "./shared";

/* Blockchain et crypto : les bases (blockchain, Bitcoin, consensus, halving, Lightning). */

export const CHAIN: ArticleDraft[] = [
  /* ------------------------------------------------------------------ */
  {
    slug: "blockchain-c-est-quoi",
    topic: "chain",
    published: D,
    updated: D,
    related: ["bitcoin-c-est-quoi", "proof-of-work-proof-of-stake", "lire-transaction-explorateur"],
    copy: {
      fr: {
        title: "C'est quoi une blockchain ? Explication simple et complète",
        seoTitle: "C'est quoi une blockchain ? Explication simple",
        description: "Une blockchain est un registre partagé que personne ne peut modifier seul. Blocs, hachage, nœuds, consensus, finalité : comment elle fonctionne vraiment, avec des exemples.",
        lead: "On entend le mot partout, rarement bien expliqué. Une blockchain, c'est d'abord un registre : une liste de transactions. Sa particularité, c'est que des milliers d'ordinateurs en gardent chacun une copie et se mettent d'accord sur la suite, sans banque ni chef au milieu. Voici comment ça tient debout.",
        summary: [
          "Une blockchain est un registre de transactions copié sur des milliers d'ordinateurs (les nœuds).",
          "Les transactions sont regroupées en blocs, et chaque bloc contient l'empreinte du précédent : modifier le passé casserait toute la chaîne.",
          "Un mécanisme de consensus (preuve de travail ou preuve d'enjeu) décide qui ajoute le prochain bloc.",
          "Une fois confirmée, une transaction ne s'annule pas : c'est sa force, et la raison d'être prudent.",
        ],
        body: [
          { h2: "Un registre que tout le monde peut vérifier" },
          { p: "Votre banque tient un registre : qui a combien, qui a payé qui. Elle seule peut l'écrire, et vous lui faites confiance. Une **blockchain** fait le même travail, mais le registre est public et copié sur des milliers d'ordinateurs indépendants, appelés **nœuds**. Chacun peut vérifier chaque transaction depuis le tout premier jour." },

          { h2: "Des blocs reliés par des empreintes" },
          { p: "Les transactions ne sont pas ajoutées une à une : elles sont regroupées en **blocs**. Chaque bloc contient trois choses principales :" },
          { ul: [
            "une liste de transactions ;",
            "l'heure à laquelle il a été produit ;",
            "l'**empreinte** (le « hash ») du bloc précédent.",
          ] },
          { p: "Une empreinte est un code calculé à partir des données, par une fonction de hachage comme SHA-256 pour Bitcoin. Changez une seule virgule dans les données, et l'empreinte change complètement. Comme chaque bloc contient l'empreinte du précédent, modifier une vieille transaction changerait toutes les empreintes suivantes : les autres nœuds verraient immédiatement que la copie a été trafiquée." },
          { tip: "C'est ce chaînage d'empreintes qui donne son nom à la blockchain : une chaîne de blocs." },

          { h2: "Qui ajoute le prochain bloc ? Le consensus" },
          { p: "Sans chef, il faut une règle pour décider qui écrit la suite. C'est le **mécanisme de consensus**. Les deux grandes familles :" },
          { table: {
            head: ["", "Preuve de travail", "Preuve d'enjeu"],
            rows: [
              ["Principe", "Des « mineurs » font des calculs ; le premier qui trouve la solution propose le bloc", "Des « validateurs » bloquent des jetons en garantie et sont tirés au sort"],
              ["Exemple", "Bitcoin", "Ethereum, Solana, Avalanche, Polygon, BNB Chain"],
              ["Sécurité", "Coût de l'électricité et du matériel", "Les jetons mis en garantie, qui peuvent être confisqués en cas de triche"],
              ["Énergie", "Élevée", "Très faible"],
            ],
          } },
          { p: "Notre article [Preuve de travail ou preuve d'enjeu](/apprendre/proof-of-work-proof-of-stake) détaille les deux." },

          { h2: "Ce qui se passe quand vous envoyez des USDC" },
          { steps: [
            "Votre wallet prépare la transaction et la **signe** avec votre clé privée : c'est la preuve que les fonds sont à vous.",
            "La transaction est diffusée aux nœuds et attend dans une file (le « mempool »).",
            "Un mineur ou un validateur l'inclut dans un bloc, contre des frais.",
            "Le bloc est accepté par le réseau : la transaction est **confirmée**.",
            "Après quelques blocs, elle est considérée comme **définitive** (on parle de finalité).",
          ] },

          { h2: "Publique ne veut pas dire nominative" },
          { p: "Tout le monde peut voir qu'une adresse a envoyé 500 USDC à une autre. Mais une adresse est une suite de caractères, pas un nom. On parle de registre **pseudonyme** : si quelqu'un relie votre nom à votre adresse, il peut voir tout son historique. D'où l'intérêt de ne pas publier ses adresses n'importe où." },

          { h2: "Blockchains publiques et privées" },
          { ul: [
            "**Publique** (Bitcoin, Ethereum, Solana…) : tout le monde peut lire, envoyer des transactions et participer à la validation.",
            "**Privée ou « à permission »** : seuls des membres autorisés écrivent, par exemple un groupe de banques. Plus rapide à gouverner, mais on revient à faire confiance à quelques acteurs.",
          ] },

          { h2: "Ce qu'une blockchain fait bien, et moins bien" },
          { table: {
            head: ["Forces", "Limites"],
            rows: [
              ["Fonctionne 24 h/24, 7 j/7, sans intermédiaire", "Une erreur d'adresse ne se rattrape pas"],
              ["Historique vérifiable par tous", "Les frais et la vitesse varient selon le réseau et l'affluence"],
              ["Difficile à censurer ou à falsifier", "Si vous perdez vos clés, personne ne peut les réinitialiser"],
            ],
          } },
        ],
        faq: [
          { q: "Qui contrôle une blockchain ?", a: "Personne seul. Les règles sont écrites dans le logiciel, et les nœuds n'acceptent que les blocs qui les respectent. Changer les règles demande l'accord d'une large partie du réseau." },
          { q: "Une blockchain peut-elle être piratée ?", a: "Réécrire l'historique d'une grande blockchain demanderait de contrôler la majorité de la puissance de calcul ou des jetons en garantie : c'est extrêmement coûteux. Les piratages touchent surtout les plateformes, les ponts entre réseaux, les applications mal programmées et les personnes (hameçonnage)." },
          { q: "Bitcoin et blockchain, c'est la même chose ?", a: "Non. La blockchain est la technologie ; Bitcoin est la première application à l'avoir utilisée, en 2009. Ethereum, Solana ou Avalanche sont d'autres blockchains." },
          { q: "Où voir une transaction ?", a: "Sur un explorateur de blocs, comme Etherscan, Polygonscan ou Solscan. Notre guide [Lire une transaction](/apprendre/lire-transaction-explorateur) montre comment." },
        ],
      },
      en: {
        title: "What Is a Blockchain? A Simple, Complete Explanation",
        seoTitle: "What Is a Blockchain? A Simple Explanation",
        description: "A blockchain is a shared ledger no one can change on their own. Blocks, hashes, nodes, consensus, finality: how it really works, with examples.",
        lead: "You hear the word everywhere, rarely explained well. A blockchain is first of all a ledger: a list of transactions. What makes it special is that thousands of computers each keep a copy and agree on what comes next, with no bank or boss in the middle. Here's how it holds together.",
        summary: [
          "A blockchain is a ledger of transactions copied across thousands of computers (nodes).",
          "Transactions are grouped into blocks, and each block contains the fingerprint of the previous one: changing the past would break the whole chain.",
          "A consensus mechanism (proof of work or proof of stake) decides who adds the next block.",
          "Once confirmed, a transaction can't be reversed: that's its strength, and the reason to be careful.",
        ],
        body: [
          { h2: "A ledger everyone can check" },
          { p: "Your bank keeps a ledger: who has how much, who paid whom. Only the bank can write to it, and you trust it. A **blockchain** does the same job, but the ledger is public and copied on thousands of independent computers called **nodes**. Anyone can check every transaction back to day one." },

          { h2: "Blocks linked by fingerprints" },
          { p: "Transactions aren't added one by one: they're grouped into **blocks**. Each block holds three main things:" },
          { ul: [
            "a list of transactions;",
            "the time it was produced;",
            "the **fingerprint** (the “hash”) of the previous block.",
          ] },
          { p: "A fingerprint is a code computed from the data by a hash function, such as SHA-256 for Bitcoin. Change a single comma in the data and the fingerprint changes completely. Because each block contains the previous block's fingerprint, editing an old transaction would change every fingerprint after it: the other nodes would see right away that the copy had been tampered with." },
          { tip: "That chain of fingerprints is where the name comes from: a chain of blocks." },

          { h2: "Who adds the next block? Consensus" },
          { p: "With no boss, you need a rule to decide who writes next. That's the **consensus mechanism**. The two main families:" },
          { table: {
            head: ["", "Proof of work", "Proof of stake"],
            rows: [
              ["How it works", "“Miners” run computations; the first to find the answer proposes the block", "“Validators” lock up tokens as collateral and are picked at random"],
              ["Example", "Bitcoin", "Ethereum, Solana, Avalanche, Polygon, BNB Chain"],
              ["Security", "Cost of electricity and hardware", "The staked tokens, which can be taken away for cheating"],
              ["Energy", "High", "Very low"],
            ],
          } },
          { p: "Our article [Proof of work or proof of stake](/apprendre/proof-of-work-proof-of-stake) goes into both." },

          { h2: "What happens when you send USDC" },
          { steps: [
            "Your wallet prepares the transaction and **signs** it with your private key: that's the proof the funds are yours.",
            "The transaction is broadcast to the nodes and waits in a queue (the “mempool”).",
            "A miner or validator includes it in a block, for a fee.",
            "The network accepts the block: the transaction is **confirmed**.",
            "After a few blocks, it's considered **final** (this is called finality).",
          ] },

          { h2: "Public doesn't mean named" },
          { p: "Anyone can see that one address sent 500 USDC to another. But an address is a string of characters, not a name. The ledger is **pseudonymous**: if someone links your name to your address, they can see its whole history. That's why it's wise not to post your addresses everywhere." },

          { h2: "Public and private blockchains" },
          { ul: [
            "**Public** (Bitcoin, Ethereum, Solana…): anyone can read, send transactions and take part in validation.",
            "**Private or “permissioned”**: only authorized members write, for example a group of banks. Easier to govern, but you're back to trusting a few players.",
          ] },

          { h2: "What a blockchain does well, and less well" },
          { table: {
            head: ["Strengths", "Limits"],
            rows: [
              ["Runs 24/7 with no middleman", "A wrong address can't be fixed"],
              ["History anyone can check", "Fees and speed vary by network and traffic"],
              ["Hard to censor or falsify", "Lose your keys and no one can reset them"],
            ],
          } },
        ],
        faq: [
          { q: "Who controls a blockchain?", a: "No one alone. The rules are written into the software, and nodes only accept blocks that follow them. Changing the rules takes the agreement of a large part of the network." },
          { q: "Can a blockchain be hacked?", a: "Rewriting the history of a large blockchain would require controlling most of the computing power or staked tokens: that's extremely expensive. Hacks mostly hit platforms, bridges between networks, badly written apps and people (phishing)." },
          { q: "Are Bitcoin and blockchain the same thing?", a: "No. Blockchain is the technology; Bitcoin was the first application to use it, in 2009. Ethereum, Solana and Avalanche are other blockchains." },
          { q: "Where can I see a transaction?", a: "On a block explorer such as Etherscan, Polygonscan or Solscan. Our guide [Reading a transaction](/apprendre/lire-transaction-explorateur) shows how." },
        ],
      },
    },
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "bitcoin-c-est-quoi",
    topic: "chain",
    published: D,
    updated: D,
    related: ["halving-bitcoin", "lightning-network", "proof-of-work-proof-of-stake"],
    copy: {
      fr: {
        title: "Bitcoin expliqué : origine, fonctionnement et chiffres clés",
        seoTitle: "Bitcoin expliqué : origine, fonctionnement, chiffres",
        description: "Le livre blanc de 2008, le bloc genèse de 2009, les 21 millions, le minage, le halving, le satoshi : Bitcoin expliqué simplement, avec des faits vérifiés.",
        lead: "Bitcoin est la première cryptomonnaie et la plus connue. Elle est née d'un texte de neuf pages publié en 2008 par un auteur anonyme, et elle fonctionne depuis sans interruption, sans entreprise ni banque centrale derrière. Voici d'où elle vient, comment elle marche et ce qui la rend différente de l'USDC.",
        summary: [
          "Bitcoin a été décrit dans un livre blanc publié le 31 octobre 2008 par « Satoshi Nakamoto », et son premier bloc date du 3 janvier 2009.",
          "Il n'y aura jamais plus de 21 millions de bitcoins ; un nouveau bloc est produit environ toutes les 10 minutes.",
          "La sécurité repose sur la preuve de travail : le minage.",
          "Son prix varie fortement ; c'est l'inverse d'une cryptomonnaie stable comme l'USDC.",
        ],
        body: [
          { h2: "Une idée née après la crise de 2008" },
          { p: "Le 31 octobre 2008, une personne ou un groupe se présentant comme **Satoshi Nakamoto** publie « Bitcoin: A Peer-to-Peer Electronic Cash System ». L'idée : permettre d'envoyer de l'argent directement d'une personne à une autre, sans passer par une institution financière." },
          { p: "Le premier bloc, dit **bloc genèse**, est produit le 3 janvier 2009. Il contient un titre du journal The Times du jour : « Chancellor on brink of second bailout for banks » (le chancelier au bord d'un second sauvetage des banques). Un clin d'œil qui dit beaucoup de l'esprit du projet." },
          { note: "L'identité de Satoshi Nakamoto n'a jamais été établie. Ses derniers messages publics datent de 2010-2011." },

          { h2: "Les chiffres à connaître" },
          { table: {
            head: ["Élément", "Valeur"],
            rows: [
              ["Nombre maximal", "21 millions de bitcoins"],
              ["Temps moyen entre deux blocs", "Environ 10 minutes"],
              ["Plus petite unité", "1 satoshi = 0,000 000 01 bitcoin"],
              ["Récompense par bloc (depuis avril 2024)", "3,125 bitcoins"],
              ["Prochain halving", "Vers avril 2028 (estimation)"],
            ],
          } },

          { h2: "Comment les bitcoins sont créés : le minage" },
          { p: "Les **mineurs** sont des ordinateurs spécialisés qui cherchent la solution d'un calcul très difficile. Le premier qui la trouve ajoute le bloc suivant et reçoit une récompense en bitcoins neufs, plus les frais des transactions. C'est la **preuve de travail** : pour tricher, il faudrait dépenser plus d'énergie que tout le reste du réseau réuni." },
          { p: "Tous les 210 000 blocs (environ quatre ans), la récompense est divisée par deux : c'est le **halving**. Notre article [Le halving du bitcoin](/apprendre/halving-bitcoin) donne toutes les dates." },

          { h2: "La première transaction « commerciale »" },
          { p: "Le 22 mai 2010, un programmeur de Floride paie 10 000 bitcoins pour deux pizzas, soit environ 40 $ US à l'époque. La date est devenue le « Bitcoin Pizza Day », célébrée chaque année par la communauté." },

          { h2: "Les grandes évolutions du réseau" },
          { ul: [
            "**SegWit** (2017) : transactions plus compactes, et la base qui a permis le réseau Lightning.",
            "**Lightning Network** : une couche au-dessus de Bitcoin pour des paiements rapides et quasi gratuits. Voir [Lightning expliqué](/apprendre/lightning-network).",
            "**Taproot** (activé le 14 novembre 2021) : des signatures plus efficaces et plus discrètes.",
          ] },

          { h2: "L'énergie : le grand débat" },
          { p: "La preuve de travail consomme beaucoup d'électricité. Selon le Cambridge Centre for Alternative Finance (étude d'avril 2025), le réseau consommait environ 138 TWh par an, avec un peu plus de la moitié de l'électricité venant de sources dites durables (hydroélectricité, éolien, nucléaire…). Les estimations varient selon les méthodes ; les défenseurs du minage soulignent qu'il utilise souvent de l'énergie excédentaire, les critiques rappellent son empreinte totale." },

          { h2: "Bitcoin et USDC : deux outils différents" },
          { table: {
            head: ["", "Bitcoin", "USDC"],
            rows: [
              ["Émetteur", "Aucun", "Circle"],
              ["Prix", "Varie fortement", "Environ 1 $ US"],
              ["Quantité", "Plafonnée à 21 millions", "Suit les dollars déposés en réserve"],
              ["Usage typique", "Placement de long terme", "Paiements, transferts, réserve en dollars"],
            ],
          } },
          { p: "Ooble ne vend pas de bitcoins : nous proposons l'USDC, pour ceux qui veulent des dollars numériques stables. Comprendre Bitcoin reste utile, car presque tout le reste de la crypto en découle." },
        ],
        faq: [
          { q: "Qui contrôle Bitcoin ?", a: "Personne en particulier. Le logiciel est libre, les règles sont appliquées par des dizaines de milliers de nœuds, et les changements doivent être acceptés par une large partie du réseau." },
          { q: "Peut-on acheter une fraction de bitcoin ?", a: "Oui. Un bitcoin se divise en 100 millions de satoshis ; on peut en détenir 0,001 ou moins." },
          { q: "Que se passera-t-il après le dernier bitcoin ?", a: "Selon le calendrier des halvings, le dernier satoshi devrait être miné vers 2140. Les mineurs seront alors payés uniquement par les frais de transaction." },
          { q: "Ooble vend-elle des bitcoins ?", a: "Non. Ooble vend et achète uniquement de l'USDC, sur BNB Chain, Polygon, Solana et Avalanche." },
        ],
      },
      en: {
        title: "Bitcoin Explained: Origins, How It Works and Key Numbers",
        seoTitle: "Bitcoin Explained: Origins, How It Works, Numbers",
        description: "The 2008 white paper, the 2009 genesis block, the 21 million cap, mining, halvings, satoshis: Bitcoin explained simply, with checked facts.",
        lead: "Bitcoin is the first and best-known cryptocurrency. It grew out of a nine-page paper published in 2008 by an anonymous author, and it has run nonstop ever since, with no company or central bank behind it. Here's where it came from, how it works and what makes it different from USDC.",
        summary: [
          "Bitcoin was described in a white paper published on October 31, 2008 by “Satoshi Nakamoto”, and its first block dates from January 3, 2009.",
          "There will never be more than 21 million bitcoins; a new block is produced about every 10 minutes.",
          "Its security rests on proof of work: mining.",
          "Its price swings a lot; it's the opposite of a stablecoin like USDC.",
        ],
        body: [
          { h2: "An idea born after the 2008 crisis" },
          { p: "On October 31, 2008, a person or group calling themselves **Satoshi Nakamoto** published “Bitcoin: A Peer-to-Peer Electronic Cash System”. The idea: let people send money directly to each other, without going through a financial institution." },
          { p: "The first block, the **genesis block**, was produced on January 3, 2009. It contains that day's headline from The Times: “Chancellor on brink of second bailout for banks”. A nod that says a lot about the project's spirit." },
          { note: "Satoshi Nakamoto's identity has never been established. Their last public messages date from 2010–2011." },

          { h2: "The numbers to know" },
          { table: {
            head: ["Item", "Value"],
            rows: [
              ["Maximum supply", "21 million bitcoins"],
              ["Average time between blocks", "About 10 minutes"],
              ["Smallest unit", "1 satoshi = 0.00000001 bitcoin"],
              ["Block reward (since April 2024)", "3.125 bitcoins"],
              ["Next halving", "Around April 2028 (estimate)"],
            ],
          } },

          { h2: "How bitcoins are created: mining" },
          { p: "**Miners** are specialized computers searching for the answer to a very hard computation. The first to find it adds the next block and earns a reward in new bitcoins, plus the transaction fees. That's **proof of work**: to cheat, you'd have to spend more energy than the rest of the network combined." },
          { p: "Every 210,000 blocks (about four years), the reward is cut in half: that's the **halving**. Our article [The bitcoin halving](/apprendre/halving-bitcoin) lists every date." },

          { h2: "The first “commercial” transaction" },
          { p: "On May 22, 2010, a programmer in Florida paid 10,000 bitcoins for two pizzas, about US$40 at the time. The date became “Bitcoin Pizza Day”, celebrated every year by the community." },

          { h2: "Major upgrades to the network" },
          { ul: [
            "**SegWit** (2017): more compact transactions, and the groundwork for the Lightning Network.",
            "**Lightning Network**: a layer on top of Bitcoin for fast, nearly free payments. See [Lightning explained](/apprendre/lightning-network).",
            "**Taproot** (activated November 14, 2021): more efficient, more private signatures.",
          ] },

          { h2: "Energy: the big debate" },
          { p: "Proof of work uses a lot of electricity. According to the Cambridge Centre for Alternative Finance (April 2025 study), the network used about 138 TWh a year, with slightly more than half of its electricity from so-called sustainable sources (hydro, wind, nuclear…). Estimates vary by method; mining's supporters point out that it often uses surplus energy, critics point to its total footprint." },

          { h2: "Bitcoin and USDC: two different tools" },
          { table: {
            head: ["", "Bitcoin", "USDC"],
            rows: [
              ["Issuer", "None", "Circle"],
              ["Price", "Swings a lot", "About US$1"],
              ["Supply", "Capped at 21 million", "Follows the dollars held in reserve"],
              ["Typical use", "Long-term investment", "Payments, transfers, a dollar reserve"],
            ],
          } },
          { p: "Ooble doesn't sell bitcoin: we offer USDC, for people who want stable digital dollars. Understanding Bitcoin is still useful, because almost everything else in crypto grew out of it." },
        ],
        faq: [
          { q: "Who controls Bitcoin?", a: "No one in particular. The software is open source, the rules are enforced by tens of thousands of nodes, and changes must be accepted by a large part of the network." },
          { q: "Can I buy a fraction of a bitcoin?", a: "Yes. A bitcoin splits into 100 million satoshis; you can hold 0.001 or less." },
          { q: "What happens after the last bitcoin?", a: "On the halving schedule, the last satoshi should be mined around 2140. Miners will then be paid only through transaction fees." },
          { q: "Does Ooble sell bitcoin?", a: "No. Ooble only buys and sells USDC, on BNB Chain, Polygon, Solana and Avalanche." },
        ],
      },
    },
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "proof-of-work-proof-of-stake",
    topic: "chain",
    published: D,
    updated: D,
    related: ["blockchain-c-est-quoi", "ethereum-c-est-quoi", "bitcoin-c-est-quoi"],
    copy: {
      fr: {
        title: "Preuve de travail ou preuve d'enjeu : quelle différence ?",
        seoTitle: "Preuve de travail ou preuve d'enjeu (PoW vs PoS)",
        description: "Minage contre staking : comment Bitcoin et Ethereum sécurisent leur réseau, ce que la Fusion de 2022 a changé, et les avantages et limites de chaque méthode.",
        lead: "Une blockchain n'a pas de patron, mais il faut bien que quelqu'un ajoute le bloc suivant, et qu'on puisse lui faire confiance. Deux grandes méthodes se partagent le monde : la preuve de travail, celle de Bitcoin, et la preuve d'enjeu, celle d'Ethereum depuis 2022 et de la plupart des réseaux récents.",
        summary: [
          "Preuve de travail : des mineurs dépensent de l'électricité pour avoir le droit d'écrire le bloc suivant.",
          "Preuve d'enjeu : des validateurs bloquent des jetons en garantie, qu'ils peuvent perdre s'ils trichent.",
          "Ethereum est passé de l'une à l'autre le 15 septembre 2022 et a réduit sa consommation d'énergie d'environ 99,95 %.",
          "Les quatre réseaux sur lesquels Ooble envoie des USDC fonctionnent en preuve d'enjeu.",
        ],
        body: [
          { h2: "Le problème à résoudre" },
          { p: "Des milliers d'ordinateurs gardent une copie du registre. Si n'importe qui pouvait écrire n'importe quand, un tricheur pourrait dépenser deux fois le même argent. Le **consensus** fixe une règle : écrire coûte quelque chose, et tricher coûte plus cher que ce qu'on pourrait y gagner." },

          { h2: "La preuve de travail (Proof of Work)" },
          { p: "Les **mineurs** font tourner des machines qui essaient des milliards de combinaisons pour trouver un nombre qui donne une empreinte commençant par assez de zéros. C'est long à trouver, mais instantané à vérifier. Le gagnant propose le bloc et touche la récompense." },
          { ul: [
            "**Pour** : modèle éprouvé depuis 2009, sécurité liée à des ressources physiques bien réelles.",
            "**Contre** : forte consommation d'électricité, matériel spécialisé, tendance à la concentration dans de grandes fermes de minage.",
          ] },

          { h2: "La preuve d'enjeu (Proof of Stake)" },
          { p: "Les **validateurs** déposent des jetons en garantie (on dit qu'ils les « stakent »). Le réseau en choisit un pour proposer chaque bloc, et d'autres le vérifient. Ceux qui font bien leur travail sont récompensés ; ceux qui trichent ou signent deux versions contradictoires perdent une partie de leur garantie (c'est le « slashing »)." },
          { ul: [
            "**Pour** : très peu d'énergie, blocs plus rapides, on peut participer sans matériel spécialisé.",
            "**Contre** : ceux qui ont déjà beaucoup de jetons ont plus de poids ; modèle plus récent et plus complexe.",
          ] },

          { h2: "Côte à côte" },
          { table: {
            head: ["", "Preuve de travail", "Preuve d'enjeu"],
            rows: [
              ["Qui écrit", "Mineurs", "Validateurs"],
              ["Ce qu'on risque", "L'électricité et le matériel", "Les jetons en garantie"],
              ["Énergie", "Élevée", "Très faible"],
              ["Exemples", "Bitcoin, Litecoin", "Ethereum, Solana, Avalanche, Polygon, BNB Chain"],
            ],
          } },

          { h2: "La « Fusion » d'Ethereum" },
          { p: "Le 15 septembre 2022, Ethereum a abandonné le minage pour la preuve d'enjeu, sans interrompre le réseau : c'est **The Merge**, la Fusion. Selon la fondation Ethereum, la consommation d'énergie du réseau a baissé d'environ 99,95 %. Pour être validateur seul, il faut déposer 32 ETH ; depuis la mise à jour Pectra (mai 2025), un validateur peut regrouper jusqu'à 2 048 ETH." },

          { h2: "Les variantes" },
          { ul: [
            "**Preuve d'enjeu déléguée** : les détenteurs confient leurs jetons à des validateurs qu'ils choisissent.",
            "**Preuve d'autorité et d'enjeu** (BNB Chain) : un nombre limité de validateurs, choisis en partie selon les jetons qu'ils détiennent.",
            "**Proof of History** (Solana) : une horloge cryptographique qui aide les validateurs à ordonner les transactions plus vite ; le consensus reste de la preuve d'enjeu.",
          ] },

          { h2: "Et pour vous ?" },
          { p: "Concrètement, le type de consensus change surtout **la vitesse et les frais**. Sur les réseaux en preuve d'enjeu qu'utilise Ooble, un envoi d'USDC est en général confirmé en quelques secondes et coûte quelques sous." },
        ],
        faq: [
          { q: "Le staking, c'est quoi ?", a: "Bloquer des jetons pour participer à la validation d'un réseau en preuve d'enjeu, en échange d'une récompense. Il comporte des risques : pénalités en cas de faute, délai pour récupérer ses jetons, et risque de la plateforme si on passe par un intermédiaire." },
          { q: "Bitcoin passera-t-il à la preuve d'enjeu ?", a: "Rien ne l'indique. La communauté Bitcoin tient à la preuve de travail, qu'elle considère comme la base de sa sécurité." },
          { q: "La preuve d'enjeu est-elle moins sûre ?", a: "Elle est sûre autrement : attaquer le réseau obligerait à acheter et à risquer une grande partie des jetons en garantie. Les deux modèles ont leurs compromis." },
        ],
      },
      en: {
        title: "Proof of Work vs Proof of Stake: What's the Difference?",
        seoTitle: "Proof of Work vs Proof of Stake (PoW vs PoS)",
        description: "Mining versus staking: how Bitcoin and Ethereum secure their networks, what the 2022 Merge changed, and the pros and cons of each method.",
        lead: "A blockchain has no boss, but someone still has to add the next block, and you need to be able to trust them. Two main methods share the field: proof of work, used by Bitcoin, and proof of stake, used by Ethereum since 2022 and by most newer networks.",
        summary: [
          "Proof of work: miners spend electricity to earn the right to write the next block.",
          "Proof of stake: validators lock up tokens as collateral, which they can lose if they cheat.",
          "Ethereum switched from one to the other on September 15, 2022 and cut its energy use by about 99.95%.",
          "All four networks Ooble sends USDC on run on proof of stake.",
        ],
        body: [
          { h2: "The problem to solve" },
          { p: "Thousands of computers keep a copy of the ledger. If anyone could write at any time, a cheater could spend the same money twice. **Consensus** sets a rule: writing costs something, and cheating costs more than you could gain." },

          { h2: "Proof of work" },
          { p: "**Miners** run machines that try billions of combinations to find a number that gives a fingerprint starting with enough zeros. It takes a long time to find, but it's instant to check. The winner proposes the block and collects the reward." },
          { ul: [
            "**Pros**: proven since 2009, security tied to very real physical resources.",
            "**Cons**: heavy electricity use, specialized hardware, a tendency to concentrate in large mining farms.",
          ] },

          { h2: "Proof of stake" },
          { p: "**Validators** deposit tokens as collateral (they “stake” them). The network picks one to propose each block, and others check it. Those who do the job well are rewarded; those who cheat or sign two conflicting versions lose part of their collateral (“slashing”)." },
          { ul: [
            "**Pros**: very little energy, faster blocks, you can take part without specialized hardware.",
            "**Cons**: those who already hold many tokens carry more weight; a newer, more complex model.",
          ] },

          { h2: "Side by side" },
          { table: {
            head: ["", "Proof of work", "Proof of stake"],
            rows: [
              ["Who writes", "Miners", "Validators"],
              ["What's at risk", "Electricity and hardware", "Staked tokens"],
              ["Energy", "High", "Very low"],
              ["Examples", "Bitcoin, Litecoin", "Ethereum, Solana, Avalanche, Polygon, BNB Chain"],
            ],
          } },

          { h2: "Ethereum's “Merge”" },
          { p: "On September 15, 2022, Ethereum dropped mining for proof of stake without stopping the network: that's **The Merge**. According to the Ethereum Foundation, the network's energy use fell by about 99.95%. To be a solo validator you deposit 32 ETH; since the Pectra upgrade (May 2025), one validator can hold up to 2,048 ETH." },

          { h2: "Variants" },
          { ul: [
            "**Delegated proof of stake**: holders entrust their tokens to validators they choose.",
            "**Proof of staked authority** (BNB Chain): a limited set of validators, chosen partly by the tokens they hold.",
            "**Proof of History** (Solana): a cryptographic clock that helps validators order transactions faster; consensus is still proof of stake.",
          ] },

          { h2: "What it means for you" },
          { p: "In practice, the type of consensus mostly changes **speed and fees**. On the proof-of-stake networks Ooble uses, a USDC transfer is usually confirmed within seconds and costs a few cents." },
        ],
        faq: [
          { q: "What is staking?", a: "Locking up tokens to help validate a proof-of-stake network, in exchange for a reward. It carries risks: penalties for faults, a delay to get your tokens back, and platform risk if you go through a middleman." },
          { q: "Will Bitcoin move to proof of stake?", a: "Nothing suggests so. The Bitcoin community is attached to proof of work, which it sees as the basis of its security." },
          { q: "Is proof of stake less secure?", a: "It's secure in a different way: attacking the network would mean buying and risking a large share of the staked tokens. Both models have trade-offs." },
        ],
      },
    },
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "halving-bitcoin",
    topic: "chain",
    published: D,
    updated: D,
    related: ["bitcoin-c-est-quoi", "proof-of-work-proof-of-stake", "lightning-network"],
    copy: {
      fr: {
        title: "Le halving du bitcoin : dates, effets et prochain rendez-vous",
        seoTitle: "Halving du bitcoin : dates, effets, prochain en 2028",
        description: "Tous les 210 000 blocs, la récompense des mineurs de bitcoin est divisée par deux. Les quatre halvings (2012, 2016, 2020, 2024), le prochain vers 2028, et ce que ça change.",
        lead: "Tous les quatre ans environ, Bitcoin vit un moment très suivi : le halving. Ce jour-là, le nombre de bitcoins neufs créés à chaque bloc est coupé en deux, automatiquement, sans que personne n'appuie sur un bouton. Voici comment ça marche et ce qu'on peut, ou ne peut pas, en conclure.",
        summary: [
          "Le halving divise par deux la récompense des mineurs tous les 210 000 blocs, soit environ tous les quatre ans.",
          "Il y en a eu quatre : 2012, 2016, 2020 et le 20 avril 2024 (de 6,25 à 3,125 bitcoins par bloc).",
          "Le prochain est attendu vers avril 2028, à 1,5625 bitcoin par bloc.",
          "Le halving ralentit la création de bitcoins ; son effet sur le prix n'est jamais garanti.",
        ],
        body: [
          { h2: "Pourquoi diviser par deux ?" },
          { p: "Le créateur de Bitcoin a fixé un plafond de **21 millions** de bitcoins. Pour l'atteindre progressivement, la récompense versée aux mineurs à chaque bloc diminue de moitié tous les 210 000 blocs. Avec un bloc toutes les 10 minutes environ, cela fait à peu près quatre ans." },

          { h2: "Les halvings passés" },
          { table: {
            head: ["Halving", "Date", "Bloc", "Récompense après"],
            rows: [
              ["Départ", "3 janvier 2009", "0", "50 BTC"],
              ["1er", "28 novembre 2012", "210 000", "25 BTC"],
              ["2e", "9 juillet 2016", "420 000", "12,5 BTC"],
              ["3e", "11 mai 2020", "630 000", "6,25 BTC"],
              ["4e", "20 avril 2024", "840 000", "3,125 BTC"],
              ["5e (prévu)", "Vers avril 2028", "1 050 000", "1,5625 BTC"],
            ],
          } },
          { note: "La date exacte du prochain halving dépend de la vitesse réelle de production des blocs : elle ne se connaît qu'à quelques jours près." },

          { h2: "Ce que le halving change vraiment" },
          { ul: [
            "**Moins de bitcoins neufs** : après 2024, environ 450 bitcoins sont créés par jour, contre 900 avant.",
            "**Les mineurs gagnent moins par bloc** : les moins efficaces peuvent devenir non rentables et s'arrêter.",
            "**Les frais comptent davantage** dans le revenu des mineurs, et ce sera de plus en plus vrai.",
          ] },

          { h2: "Et le prix ?" },
          { p: "Les halvings passés ont été suivis de fortes hausses, mais aussi de fortes baisses quelques mois plus tard. Le halving est prévu des années à l'avance : tout le monde le sait. Il n'y a donc aucune garantie qu'il fasse monter le prix. Méfiez-vous des promesses du type « achetez avant le halving »." },
          { tip: "Si vous cherchez la stabilité plutôt que la spéculation, une cryptomonnaie stable comme l'USDC suit le dollar américain et n'a pas de halving." },

          { h2: "Jusqu'à quand ?" },
          { p: "Avec ce calendrier, la récompense devient si petite qu'elle tombe sous le satoshi (la plus petite unité) vers 2140. Les mineurs seront alors rémunérés uniquement par les frais de transaction." },
        ],
        faq: [
          { q: "Le halving touche-t-il mes bitcoins ?", a: "Non. Les bitcoins que vous détenez ne changent pas. Seule la quantité de bitcoins neufs créés à chaque bloc diminue." },
          { q: "Peut-on changer la règle du halving ?", a: "Techniquement il faudrait modifier le logiciel et convaincre l'essentiel du réseau. Le plafond de 21 millions est considéré comme intouchable par la communauté." },
          { q: "D'autres cryptos ont-elles un halving ?", a: "Oui, certaines s'en sont inspirées, comme Litecoin. Ethereum, lui, n'a pas de halving." },
        ],
      },
      en: {
        title: "The Bitcoin Halving: Dates, Effects and What's Next",
        seoTitle: "Bitcoin Halving: Dates, Effects, Next in 2028",
        description: "Every 210,000 blocks, the bitcoin mining reward is cut in half. The four halvings (2012, 2016, 2020, 2024), the next one around 2028, and what it changes.",
        lead: "About every four years, Bitcoin goes through a closely watched moment: the halving. That day, the number of new bitcoins created with each block is cut in half, automatically, with no one pressing a button. Here's how it works and what you can, or can't, conclude from it.",
        summary: [
          "The halving cuts the miners' reward in half every 210,000 blocks, about every four years.",
          "There have been four: 2012, 2016, 2020 and April 20, 2024 (from 6.25 to 3.125 bitcoins per block).",
          "The next one is expected around April 2028, at 1.5625 bitcoin per block.",
          "The halving slows bitcoin creation; its effect on the price is never guaranteed.",
        ],
        body: [
          { h2: "Why cut it in half?" },
          { p: "Bitcoin's creator set a cap of **21 million** bitcoins. To reach it gradually, the reward paid to miners for each block halves every 210,000 blocks. With a block about every 10 minutes, that's roughly four years." },

          { h2: "Past halvings" },
          { table: {
            head: ["Halving", "Date", "Block", "Reward after"],
            rows: [
              ["Start", "January 3, 2009", "0", "50 BTC"],
              ["1st", "November 28, 2012", "210,000", "25 BTC"],
              ["2nd", "July 9, 2016", "420,000", "12.5 BTC"],
              ["3rd", "May 11, 2020", "630,000", "6.25 BTC"],
              ["4th", "April 20, 2024", "840,000", "3.125 BTC"],
              ["5th (expected)", "Around April 2028", "1,050,000", "1.5625 BTC"],
            ],
          } },
          { note: "The exact date of the next halving depends on how fast blocks are actually produced: it's only known to within a few days." },

          { h2: "What the halving really changes" },
          { ul: [
            "**Fewer new bitcoins**: since 2024, about 450 bitcoins are created per day, versus 900 before.",
            "**Miners earn less per block**: the least efficient may become unprofitable and shut down.",
            "**Fees matter more** in miners' income, and increasingly so.",
          ] },

          { h2: "What about the price?" },
          { p: "Past halvings were followed by big rises, but also by big drops a few months later. The halving is scheduled years in advance: everyone knows about it. So there's no guarantee it will push the price up. Be wary of “buy before the halving” pitches." },
          { tip: "If you're after stability rather than speculation, a stablecoin like USDC tracks the US dollar and has no halving." },

          { h2: "How long does it go on?" },
          { p: "On this schedule, the reward becomes so small it drops below one satoshi (the smallest unit) around 2140. Miners will then be paid only through transaction fees." },
        ],
        faq: [
          { q: "Does the halving affect my bitcoins?", a: "No. The bitcoins you hold don't change. Only the number of new bitcoins created per block goes down." },
          { q: "Can the halving rule be changed?", a: "Technically it would take changing the software and convincing most of the network. The community considers the 21 million cap untouchable." },
          { q: "Do other cryptos have a halving?", a: "Yes, some copied the idea, such as Litecoin. Ethereum has no halving." },
        ],
      },
    },
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "lightning-network",
    topic: "chain",
    published: D,
    updated: D,
    related: ["bitcoin-c-est-quoi", "layer-1-layer-2", "frais-gas-blockchain"],
    copy: {
      fr: {
        title: "Le réseau Lightning : des paiements bitcoin instantanés",
        seoTitle: "Lightning Network expliqué : paiements bitcoin rapides",
        description: "Lightning est une couche construite au-dessus de Bitcoin pour des paiements instantanés et presque gratuits. Canaux, routage, avantages, limites et usages.",
        lead: "Bitcoin produit un bloc toutes les 10 minutes environ, et chaque bloc a une place limitée. Pour payer un café, c'est lent et parfois cher. Le réseau Lightning règle ce problème en faisant passer la plupart des paiements à côté de la blockchain, puis en n'y inscrivant que le résultat final.",
        summary: [
          "Lightning est une « couche 2 » de Bitcoin : les paiements se font hors de la blockchain principale.",
          "Deux personnes ouvrent un canal en bloquant des bitcoins, puis s'échangent des paiements instantanés.",
          "Les paiements peuvent passer par plusieurs canaux pour atteindre quelqu'un qu'on ne connaît pas.",
          "Idéal pour les petits montants ; moins adapté aux très gros transferts.",
        ],
        body: [
          { h2: "Le principe : un onglet entre deux personnes" },
          { p: "Imaginez un onglet au café. Au lieu de payer à chaque tasse, vous notez les consommations et réglez le total à la fin. Lightning fait la même chose avec des bitcoins :" },
          { steps: [
            "Deux parties ouvrent un **canal** en bloquant des bitcoins sur la blockchain (une transaction).",
            "Elles s'échangent ensuite autant de paiements qu'elles veulent, instantanément, en mettant à jour un solde signé par les deux.",
            "Quand elles ont terminé, elles ferment le canal : le solde final est inscrit sur Bitcoin (une deuxième transaction).",
          ] },
          { p: "Deux transactions sur la blockchain, des milliers de paiements entre les deux." },

          { h2: "Payer quelqu'un sans canal direct" },
          { p: "Pas besoin d'ouvrir un canal avec chaque marchand. Si vous avez un canal avec Alice, et qu'Alice en a un avec le café, votre paiement peut **passer par Alice**. Des mécanismes cryptographiques garantissent qu'Alice ne peut pas garder l'argent en route : soit le paiement arrive, soit il est annulé." },

          { h2: "Ce que Lightning apporte" },
          { ul: [
            "**Instantané** : le paiement est réglé en une ou deux secondes.",
            "**Presque gratuit** : les frais se comptent souvent en satoshis.",
            "**Micro-paiements** : on peut envoyer quelques sous, ce qui est impossible sur la chaîne principale quand elle est chargée.",
          ] },

          { h2: "Les limites" },
          { ul: [
            "**Liquidité** : un canal ne peut faire passer que les bitcoins qui y sont bloqués ; les gros montants peinent à trouver une route.",
            "**Être en ligne** : un nœud Lightning doit surveiller ses canaux. Beaucoup d'utilisateurs passent donc par des wallets qui gèrent cela pour eux, parfois en gardant les fonds.",
            "**Complexité** : ouverture, fermeture et gestion des canaux restent plus techniques qu'un simple envoi.",
          ] },

          { h2: "Lightning et les autres « couches 2 »" },
          { p: "Lightning est la couche 2 de Bitcoin. Ethereum a les siennes, les **rollups** (Arbitrum, Optimism, Base…), qui reposent sur une autre technique. Notre article [Layer 1 et Layer 2](/apprendre/layer-1-layer-2) compare ces approches." },
          { note: "Ooble n'envoie pas de bitcoins ni de paiements Lightning : nous envoyons de l'USDC sur BNB Chain, Polygon, Solana et Avalanche, des réseaux où les frais sont déjà de quelques sous." },
        ],
        faq: [
          { q: "Lightning est-il une autre cryptomonnaie ?", a: "Non. Ce sont de vrais bitcoins, simplement échangés hors de la blockchain principale avant que le solde final y soit inscrit." },
          { q: "Mes bitcoins sont-ils en sécurité dans un canal ?", a: "Le protocole protège les deux parties, à condition de surveiller le canal (soi-même ou via un service de surveillance). Avec un wallet qui garde vos fonds, vous dépendez de ce prestataire." },
          { q: "Qui utilise Lightning ?", a: "Des wallets, des commerçants et des services de paiement, surtout pour de petits montants et des transferts entre pays." },
        ],
      },
      en: {
        title: "The Lightning Network: Instant Bitcoin Payments",
        seoTitle: "Lightning Network Explained: Fast Bitcoin Payments",
        description: "Lightning is a layer built on top of Bitcoin for instant, nearly free payments. Channels, routing, pros, cons and uses.",
        lead: "Bitcoin produces a block about every 10 minutes, and each block has limited room. To pay for a coffee, that's slow and sometimes expensive. The Lightning Network fixes this by moving most payments off the main blockchain and only recording the final result there.",
        summary: [
          "Lightning is a Bitcoin “layer 2”: payments happen off the main blockchain.",
          "Two people open a channel by locking bitcoins, then exchange instant payments.",
          "Payments can hop across several channels to reach someone you don't know.",
          "Great for small amounts; less suited to very large transfers.",
        ],
        body: [
          { h2: "The idea: a tab between two people" },
          { p: "Picture a tab at a café. Instead of paying for every cup, you note what you have and settle the total at the end. Lightning does the same with bitcoins:" },
          { steps: [
            "Two parties open a **channel** by locking bitcoins on the blockchain (one transaction).",
            "They then exchange as many payments as they like, instantly, by updating a balance both of them sign.",
            "When they're done, they close the channel: the final balance is written to Bitcoin (a second transaction).",
          ] },
          { p: "Two transactions on the blockchain, thousands of payments in between." },

          { h2: "Paying someone without a direct channel" },
          { p: "You don't need a channel with every merchant. If you have a channel with Alice, and Alice has one with the café, your payment can **go through Alice**. Cryptographic mechanisms ensure Alice can't keep the money along the way: either the payment arrives, or it's cancelled." },

          { h2: "What Lightning brings" },
          { ul: [
            "**Instant**: the payment settles in a second or two.",
            "**Nearly free**: fees often come to a few satoshis.",
            "**Micropayments**: you can send a few cents, which is impossible on the main chain when it's busy.",
          ] },

          { h2: "The limits" },
          { ul: [
            "**Liquidity**: a channel can only carry the bitcoins locked in it; large amounts struggle to find a route.",
            "**Staying online**: a Lightning node has to watch its channels. Many users therefore use wallets that handle this for them, sometimes by holding the funds.",
            "**Complexity**: opening, closing and managing channels is more technical than a simple transfer.",
          ] },

          { h2: "Lightning and other “layer 2s”" },
          { p: "Lightning is Bitcoin's layer 2. Ethereum has its own, **rollups** (Arbitrum, Optimism, Base…), which use a different technique. Our article [Layer 1 and layer 2](/apprendre/layer-1-layer-2) compares the approaches." },
          { note: "Ooble doesn't send bitcoin or Lightning payments: we send USDC on BNB Chain, Polygon, Solana and Avalanche, networks where fees are already a few cents." },
        ],
        faq: [
          { q: "Is Lightning a different cryptocurrency?", a: "No. These are real bitcoins, simply exchanged off the main blockchain before the final balance is written to it." },
          { q: "Are my bitcoins safe in a channel?", a: "The protocol protects both sides, as long as the channel is watched (by you or a watchtower service). With a wallet that holds your funds, you depend on that provider." },
          { q: "Who uses Lightning?", a: "Wallets, merchants and payment services, mostly for small amounts and cross-border transfers." },
        ],
      },
    },
  },
];
