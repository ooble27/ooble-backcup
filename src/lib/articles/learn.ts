import { D, F, type ArticleDraft } from "./shared";

/* Comprendre : l'USDC, et la différence avec l'USDT. */

export const LEARN: ArticleDraft[] = [
  /* ------------------------------------------------------------------ */
  {
    slug: "usdc-c-est-quoi",
    topic: "learn",
    published: D,
    updated: D,
    related: ["usdc-ou-usdt", "acheter-usdc-canada", "quel-reseau-choisir-usdc"],
    copy: {
      fr: {
        title: "C'est quoi l'USDC ? La cryptomonnaie stable expliquée simplement",
        seoTitle: "C'est quoi l'USDC ? La crypto stable expliquée",
        description: "L'USDC (USD Coin) est une cryptomonnaie stable dont la valeur suit le dollar américain. Comment elle garde sa valeur, son histoire, ses usages, ses risques et ce qu'elle vaut en dollars canadiens.",
        lead: "La plupart des cryptomonnaies montent et descendent sans arrêt. L'USDC est conçue pour faire l'inverse : rester à environ un dollar américain. C'est ce qui en fait un outil pratique pour envoyer, recevoir ou garder de l'argent sur la blockchain. Voici comment elle fonctionne vraiment, ce qui la rend stable, et ce qui pourrait la faire vaciller.",
        summary: [
          "Un USDC vaut environ un dollar américain ; il est émis par la société Circle.",
          "Chaque USDC en circulation est censé être couvert par un dollar de réserves : liquidités et titres du Trésor américain à court terme.",
          "En dollars canadiens, sa valeur suit le taux de change USD/CAD.",
          "Stable ne veut pas dire sans risque : tout repose sur la solidité de l'émetteur et de ses réserves.",
        ],
        body: [
          { h2: "Une « cryptomonnaie stable »" },
          { p: "L'USDC (USD Coin) fait partie des cryptomonnaies stables, ou **stablecoins**. Son objectif : qu'un USDC vaille toujours environ un dollar américain. Il circule sur la blockchain comme n'importe quelle cryptomonnaie (on l'envoie d'une adresse à une autre, en quelques secondes ou minutes), mais sans les montagnes russes du bitcoin." },

          { h2: "D'où vient l'USDC" },
          { p: "L'USDC a été lancé en 2018 par la société américaine Circle, avec Coinbase. Aujourd'hui, Circle en est l'émetteur. C'est l'une des cryptomonnaies stables les plus utilisées au monde, avec des dizaines de milliards de dollars en circulation." },

          { h2: "Comment l'USDC garde sa valeur" },
          { p: "Le mécanisme est simple dans son principe :" },
          { steps: [
            "Une entreprise remet un dollar américain à Circle.",
            "Circle crée (« émet ») un USDC et le lui envoie sur la blockchain.",
            "À l'inverse, quand un USDC est rendu à Circle, il est détruit et le dollar est remboursé.",
          ] },
          { p: "Chaque USDC en circulation est donc censé correspondre à un dollar placé en **réserve**, en liquidités et en titres du Trésor américain à court terme. Circle publie régulièrement la composition de ces réserves, examinée par un cabinet comptable indépendant." },
          { p: "C'est cette possibilité de rachat à un dollar qui maintient le prix : si l'USDC descendait à 0,99 $ sur le marché, des intermédiaires l'achèteraient pour se le faire rembourser 1 $, ce qui ferait remonter le prix." },

          { h2: "Ce que vaut un USDC en dollars canadiens" },
          { p: "L'USDC suit le dollar **américain**. Pour un Canadien, sa valeur varie donc avec le taux de change entre le dollar américain et le dollar canadien. Exemple avec des taux fictifs :" },
          { table: {
            head: ["Taux USD/CAD", "Valeur de 1 000 USDC"],
            rows: [
              ["1,35", "environ 1 350 $ CA"],
              ["1,40", "environ 1 400 $ CA"],
              ["1,45", "environ 1 450 $ CA"],
            ],
          } },
          { p: "C'est pour cela que la courbe de l'USDC en dollars canadiens bouge un peu : ce n'est pas l'USDC qui varie, c'est le dollar canadien face au dollar américain." },

          { h2: "À quoi sert l'USDC" },
          { ul: [
            "**Envoyer de l'argent** n'importe où dans le monde, à toute heure, la fin de semaine comprise.",
            "**Garder une valeur en dollars américains** sur la blockchain, sans la volatilité des autres cryptomonnaies.",
            "**Payer ou être payé** par des personnes ou des entreprises qui acceptent l'USDC, par exemple pour des services rendus à l'international.",
            "**Passer d'une application crypto à une autre** sans revenir aux dollars canadiens.",
          ] },

          { h2: "USDC et bitcoin : deux logiques différentes" },
          { table: {
            head: ["", "USDC", "Bitcoin"],
            rows: [
              ["Objectif", "Rester à 1 $ US", "Aucun prix visé"],
              ["Variation de prix", "Très faible (en dollars US)", "Forte, à la hausse comme à la baisse"],
              ["Émetteur", "Une société : Circle", "Aucun"],
              ["Usage principal", "Paiements, transferts, réserve en dollars", "Placement, réserve de valeur"],
            ],
          } },

          { h2: "Sur quelles blockchains existe l'USDC" },
          { p: `L'USDC existe sur plusieurs blockchains. ${F.fr.networks} Chaque réseau a ses propres adresses : un USDC sur Solana n'est pas au même endroit qu'un USDC sur Polygon, et ne se déplace pas tout seul de l'un à l'autre. Notre article [Quel réseau choisir](/apprendre/quel-reseau-choisir-usdc) explique comment choisir.` },

          { h2: "Les risques à connaître" },
          { p: "Stable ne veut pas dire sans risque. Quatre points à garder en tête :" },
          { ul: [
            "**L'émetteur** : la valeur de l'USDC dépend de la confiance dans Circle et dans ses réserves.",
            "**Un décrochage est possible** : en mars 2023, lors de la faillite de la Silicon Valley Bank, où Circle avait déposé une partie de ses réserves, l'USDC est brièvement descendu sous 0,90 $ avant de revenir à 1 $ quelques jours plus tard.",
            "**Les erreurs sont définitives** : une transaction blockchain ne s'annule pas, et une erreur d'adresse ou de réseau peut faire perdre les fonds.",
            "**Le taux de change** : par rapport au dollar canadien, la valeur varie avec le dollar américain.",
          ] },

          { h2: "Comment acheter des USDC au Canada" },
          { p: "Avec Ooble, vous payez en dollars canadiens par virement Interac et recevez vos USDC directement dans votre wallet. Tout est expliqué dans notre guide [Acheter des USDC au Canada](/apprendre/acheter-usdc-canada)." },
        ],
        faq: [
          { q: "Combien vaut un USDC ?", a: "Environ un dollar américain. En dollars canadiens, sa valeur suit donc le taux de change entre le dollar américain et le dollar canadien." },
          { q: "Qui émet l'USDC ?", a: "La société américaine Circle, qui indique détenir des réserves équivalentes aux USDC en circulation et en publie régulièrement le détail." },
          { q: "L'USDC rapporte-t-il des intérêts ?", a: "Pas par lui-même. L'USDC est conçu pour garder une valeur stable en dollars américains, pas pour rapporter. Ooble ne garde aucun solde et n'offre pas de rendement." },
          { q: "L'USDC peut-il perdre sa valeur ?", a: "C'est rare mais possible : en mars 2023, il est brièvement passé sous 0,90 $ avant de revenir à 1 $. Sa stabilité dépend de son émetteur et de ses réserves." },
        ],
      },
      en: {
        title: "What Is USDC? The Stablecoin Explained Simply",
        seoTitle: "What Is USDC? The Stablecoin Explained Simply",
        description: "USDC (USD Coin) is a stablecoin whose value tracks the US dollar. How it holds its value, its history, uses, risks, and what it's worth in Canadian dollars.",
        lead: "Most cryptocurrencies go up and down all the time. USDC is designed to do the opposite: stay at about one US dollar. That makes it a practical tool to send, receive or hold money on the blockchain. Here's how it really works, what keeps it stable, and what could shake it.",
        summary: [
          "One USDC is worth about one US dollar; it's issued by Circle.",
          "Each USDC in circulation is meant to be backed by a dollar of reserves: cash and short-term US Treasuries.",
          "In Canadian dollars, its value follows the USD/CAD exchange rate.",
          "Stable doesn't mean risk-free: it all rests on the issuer and its reserves.",
        ],
        body: [
          { h2: "A “stablecoin”" },
          { p: "USDC (USD Coin) is a **stablecoin**. Its goal: one USDC should always be worth about one US dollar. It moves on the blockchain like any cryptocurrency (sent from one address to another in seconds or minutes), but without bitcoin's roller coaster." },

          { h2: "Where USDC comes from" },
          { p: "USDC was launched in 2018 by the US company Circle, together with Coinbase. Today Circle is its issuer. It's one of the most used stablecoins in the world, with tens of billions of dollars in circulation." },

          { h2: "How USDC keeps its value" },
          { p: "The mechanism is simple in principle:" },
          { steps: [
            "A business gives one US dollar to Circle.",
            "Circle creates (“issues”) one USDC and sends it on the blockchain.",
            "Conversely, when a USDC is returned to Circle, it's destroyed and the dollar is paid back.",
          ] },
          { p: "Each USDC in circulation is therefore meant to match a dollar held in **reserve**, in cash and short-term US Treasuries. Circle regularly publishes the makeup of these reserves, reviewed by an independent accounting firm." },
          { p: "That ability to redeem at one dollar is what holds the price: if USDC fell to $0.99 on the market, intermediaries would buy it to redeem for $1, pushing the price back up." },

          { h2: "What one USDC is worth in Canadian dollars" },
          { p: "USDC tracks the **US** dollar. For a Canadian, its value therefore moves with the US/Canadian dollar exchange rate. Example with made-up rates:" },
          { table: {
            head: ["USD/CAD rate", "Value of 1,000 USDC"],
            rows: [
              ["1.35", "about CA$1,350"],
              ["1.40", "about CA$1,400"],
              ["1.45", "about CA$1,450"],
            ],
          } },
          { p: "That's why USDC's chart in Canadian dollars moves a little: it's not USDC changing, it's the Canadian dollar against the US dollar." },

          { h2: "What USDC is for" },
          { ul: [
            "**Sending money** anywhere in the world, at any hour, weekends included.",
            "**Holding value in US dollars** on the blockchain, without the volatility of other cryptocurrencies.",
            "**Paying or getting paid** by people or businesses that accept USDC, for example for international services.",
            "**Moving between crypto apps** without going back to Canadian dollars.",
          ] },

          { h2: "USDC and bitcoin: two different logics" },
          { table: {
            head: ["", "USDC", "Bitcoin"],
            rows: [
              ["Goal", "Stay at US$1", "No target price"],
              ["Price movement", "Very small (in US dollars)", "Large, up and down"],
              ["Issuer", "A company: Circle", "None"],
              ["Main use", "Payments, transfers, dollar reserve", "Investment, store of value"],
            ],
          } },

          { h2: "Which blockchains USDC lives on" },
          { p: `USDC exists on several blockchains. ${F.en.networks} Each network has its own addresses: USDC on Solana isn't in the same place as USDC on Polygon, and doesn't move from one to the other by itself. Our article [Which network to choose](/apprendre/quel-reseau-choisir-usdc) explains how to pick.` },

          { h2: "Risks to know" },
          { p: "Stable doesn't mean risk-free. Four things to keep in mind:" },
          { ul: [
            "**The issuer**: USDC's value depends on trust in Circle and its reserves.",
            "**A de-peg can happen**: in March 2023, when Silicon Valley Bank failed while holding part of Circle's reserves, USDC briefly fell below $0.90 before returning to $1 a few days later.",
            "**Mistakes are final**: a blockchain transaction can't be reversed, and a wrong address or network can lose the funds.",
            "**The exchange rate**: against the Canadian dollar, the value moves with the US dollar.",
          ] },

          { h2: "How to buy USDC in Canada" },
          { p: "With Ooble you pay in Canadian dollars by Interac e-Transfer and receive USDC straight in your wallet. It's all in our guide [How to buy USDC in Canada](/apprendre/acheter-usdc-canada)." },
        ],
        faq: [
          { q: "How much is one USDC worth?", a: "About one US dollar. In Canadian dollars, its value follows the USD/CAD exchange rate." },
          { q: "Who issues USDC?", a: "The US company Circle, which states that it holds reserves equal to the USDC in circulation and publishes the details regularly." },
          { q: "Does USDC earn interest?", a: "Not by itself. USDC is designed to keep a stable value in US dollars, not to earn a return. Ooble holds no balance and offers no yield." },
          { q: "Can USDC lose its value?", a: "Rarely, but it can happen: in March 2023 it briefly fell below $0.90 before returning to $1. Its stability depends on its issuer and reserves." },
        ],
      },
    },
  },
  /* ------------------------------------------------------------------ */
  {
    slug: "usdc-ou-usdt",
    topic: "learn",
    published: D,
    updated: D,
    related: ["usdc-c-est-quoi", "acheter-usdc-canada", "crypto-legal-canada"],
    copy: {
      fr: {
        title: "USDC ou USDT : quelle différence ?",
        seoTitle: "USDC ou USDT : quelle différence au Canada ?",
        description: "USDC et USDT sont deux cryptomonnaies stables adossées au dollar américain. Émetteur, réserves, transparence, place au Canada : le comparatif complet, et que faire si vous avez des USDT.",
        lead: "L'USDC et l'USDT (Tether) ont le même objectif : valoir un dollar américain. Ce sont pourtant deux produits différents, émis par deux sociétés différentes, avec des réserves différentes, et ils n'ont pas la même place au Canada. Voici ce qui les distingue vraiment.",
        summary: [
          "Les deux visent un dollar américain par jeton, mais ce sont deux produits distincts.",
          "L'USDC est émis par Circle, l'USDT par Tether ; leurs réserves et leur transparence diffèrent.",
          "Au Canada, l'encadrement de 2023 a conduit plusieurs plateformes à retirer l'USDT.",
          "Ooble achète et vend uniquement de l'USDC.",
        ],
        body: [
          { h2: "Ce qu'elles ont en commun" },
          { p: "Les deux sont des cryptomonnaies stables : un jeton vaut environ un dollar américain, et l'émetteur dit détenir des réserves pour le garantir. Les deux existent sur plusieurs blockchains et servent surtout à envoyer de l'argent ou à garder une valeur en dollars américains." },

          { h2: "Le comparatif" },
          { table: {
            head: ["", "USDC", "USDT"],
            rows: [
              ["Émetteur", "Circle (États-Unis)", "Tether"],
              ["Lancement", "2018", "2014"],
              ["Réserves annoncées", "Liquidités et titres du Trésor américain à court terme", "Surtout des titres du Trésor américain, mais aussi d'autres actifs (or, bitcoin, prêts…)"],
              ["Rapports sur les réserves", "Publiés régulièrement, examinés par un cabinet externe", "Attestations publiées périodiquement"],
              ["Taille", "Très répandu", "Le plus gros en circulation"],
              ["Chez Ooble", "Oui, sur 4 réseaux", "Non"],
            ],
          } },

          { h2: "Pourquoi les réserves comptent" },
          { p: "Une cryptomonnaie stable ne vaut que ce que valent ses réserves. Des réserves composées uniquement de liquidités et de titres du Trésor américain à court terme sont faciles à évaluer et à vendre rapidement si beaucoup de détenteurs demandent à être remboursés en même temps. Des réserves plus variées peuvent rapporter davantage à l'émetteur, mais sont plus difficiles à évaluer en période de crise." },
          { p: "Aucune des deux n'est à l'abri d'un incident : l'USDC a brièvement décroché en mars 2023 lors de la faillite de la Silicon Valley Bank, avant de revenir à un dollar." },

          { h2: "Leur place au Canada" },
          { p: "En 2023, les Autorités canadiennes en valeurs mobilières ont encadré l'offre de cryptomonnaies stables par les plateformes inscrites, avec des conditions sur l'émetteur et les réserves. Plusieurs plateformes canadiennes ont alors retiré l'USDT de leur offre." },

          { h2: "Pourquoi Ooble propose l'USDC" },
          { p: `Ooble a choisi de proposer l'USDC. ${F.fr.networks} ${F.fr.custody}` },

          { h2: "J'ai des USDT : que faire ?" },
          { p: "Ooble n'achète pas d'USDT. Pour vendre contre des dollars canadiens chez Ooble, il faut des USDC, envoyés sur un des quatre réseaux ouverts." },
          { note: "N'envoyez jamais des USDT à une adresse de dépôt prévue pour l'USDC : ce ne sont pas les mêmes jetons, et l'envoi ne serait pas reconnu." },
          { p: "Voyez comment [convertir des USDC en dollars canadiens](/apprendre/vendre-usdc-dollars-canadiens)." },
        ],
        faq: [
          { q: "L'USDC et l'USDT valent-ils la même chose ?", a: "Les deux visent un dollar américain par jeton. Ce sont toutefois deux produits distincts, émis par deux sociétés différentes, avec des réserves différentes." },
          { q: "Ooble accepte-t-elle l'USDT ?", a: "Non. Ooble achète et vend uniquement des USDC, sur BNB Chain, Polygon, Solana et Avalanche." },
          { q: "Lequel est le plus sûr ?", a: "Aucune cryptomonnaie stable n'est sans risque. L'USDC se distingue par des réserves composées de liquidités et de titres du Trésor américain à court terme, dont le détail est publié régulièrement." },
        ],
      },
      en: {
        title: "USDC vs USDT: What's the Difference?",
        seoTitle: "USDC vs USDT: What's the Difference in Canada?",
        description: "USDC and USDT are two stablecoins backed by the US dollar. Issuer, reserves, transparency, status in Canada: the full comparison, and what to do if you hold USDT.",
        lead: "USDC and USDT (Tether) share the same goal: to be worth one US dollar. They are still two different products, issued by two different companies, with different reserves, and they don't have the same status in Canada. Here's what really sets them apart.",
        summary: [
          "Both aim for one US dollar per token, but they're separate products.",
          "USDC is issued by Circle, USDT by Tether; their reserves and transparency differ.",
          "In Canada, the 2023 framework led several platforms to remove USDT.",
          "Ooble buys and sells only USDC.",
        ],
        body: [
          { h2: "What they have in common" },
          { p: "Both are stablecoins: one token is worth about one US dollar, and the issuer says it holds reserves to back it. Both exist on several blockchains and are mostly used to send money or hold value in US dollars." },

          { h2: "The comparison" },
          { table: {
            head: ["", "USDC", "USDT"],
            rows: [
              ["Issuer", "Circle (United States)", "Tether"],
              ["Launched", "2018", "2014"],
              ["Stated reserves", "Cash and short-term US Treasuries", "Mostly US Treasuries, plus other assets (gold, bitcoin, loans…)"],
              ["Reserve reports", "Published regularly, reviewed by an outside firm", "Attestations published periodically"],
              ["Size", "Widely used", "The largest in circulation"],
              ["At Ooble", "Yes, on 4 networks", "No"],
            ],
          } },

          { h2: "Why reserves matter" },
          { p: "A stablecoin is only worth what its reserves are worth. Reserves made only of cash and short-term US Treasuries are easy to value and to sell quickly if many holders ask to redeem at once. More varied reserves can earn the issuer more, but are harder to value in a crisis." },
          { p: "Neither is immune to incidents: USDC briefly de-pegged in March 2023 when Silicon Valley Bank failed, before returning to one dollar." },

          { h2: "Their status in Canada" },
          { p: "In 2023, the Canadian Securities Administrators set rules for registered platforms offering stablecoins, with conditions on the issuer and reserves. Several Canadian platforms then removed USDT." },

          { h2: "Why Ooble offers USDC" },
          { p: `Ooble chose to offer USDC. ${F.en.networks} ${F.en.custody}` },

          { h2: "I have USDT: what now?" },
          { p: "Ooble doesn't buy USDT. To sell for Canadian dollars at Ooble you need USDC, sent on one of the four open networks." },
          { note: "Never send USDT to a deposit address meant for USDC: they're different tokens, and the transfer wouldn't be recognized." },
          { p: "See how to [convert USDC to Canadian dollars](/apprendre/vendre-usdc-dollars-canadiens)." },
        ],
        faq: [
          { q: "Are USDC and USDT worth the same?", a: "Both aim for one US dollar per token. They are still two separate products, issued by two different companies, with different reserves." },
          { q: "Does Ooble accept USDT?", a: "No. Ooble buys and sells only USDC, on BNB Chain, Polygon, Solana and Avalanche." },
          { q: "Which one is safer?", a: "No stablecoin is risk-free. USDC stands out for reserves made of cash and short-term US Treasuries, with details published regularly." },
        ],
      },
    },
  },
];
