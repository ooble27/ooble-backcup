import { D, type ArticleDraft } from "./shared";

/* Web3 : types de stablecoins, DeFi, NFT, tokenisation, paiements en stablecoins. */

export const WEB3: ArticleDraft[] = [
  /* ------------------------------------------------------------------ */
  {
    slug: "stablecoins-types",
    topic: "learn",
    published: D,
    updated: D,
    related: ["usdc-c-est-quoi", "usdc-ou-usdt", "faillites-crypto-lecons"],
    copy: {
      fr: {
        title: "Les types de stablecoins : adossés au dollar, à la crypto ou algorithmiques",
        seoTitle: "Types de stablecoins : fiat, crypto, algorithmiques",
        description: "Tous les stablecoins ne se valent pas. Ceux adossés à des dollars (USDC), à des cryptos (DAI/USDS), à l'or, ou à un algorithme (TerraUSD, effondré en 2022) : comment chacun tient sa valeur et où sont les risques.",
        lead: "Un stablecoin promet de valoir un dollar. Mais derrière cette promesse, les mécanismes sont très différents, et certains ont échoué de façon spectaculaire. Comprendre ce qui soutient un stablecoin, c'est savoir ce qui pourrait le faire décrocher.",
        summary: [
          "Adossés à de la monnaie classique (USDC, USDT) : chaque jeton est couvert par des dollars et des titres d'État en réserve.",
          "Adossés à des cryptos (DAI, devenu USDS) : couverts par plus de crypto qu'ils n'en émettent, gérés par smart contracts.",
          "Algorithmiques : sans vraie réserve ; TerraUSD s'est effondré en mai 2022, effaçant environ 40 milliards de dollars.",
          "En 2026, le marché des stablecoins dépasse 275 milliards de dollars ; l'USDC en représente environ un quart.",
        ],
        body: [
          { h2: "Pourquoi les stablecoins existent" },
          { p: "Les cryptos classiques bougent trop pour payer un loyer ou une facture. Les stablecoins apportent la stabilité du dollar avec les avantages de la blockchain : transferts 24 h/24, partout, en quelques secondes. C'est devenu l'un des usages les plus concrets de la crypto." },

          { h2: "1. Adossés à de la monnaie classique" },
          { p: "Une entreprise reçoit des dollars, les garde en réserve et émet le même nombre de jetons. Quand on rend un jeton, elle le détruit et rembourse le dollar. C'est le modèle de l'**USDC** (Circle) et de l'**USDT** (Tether)." },
          { ul: [
            "**Ce qui le tient** : la réserve et la possibilité de rachat à 1 $.",
            "**Le risque** : l'émetteur, la qualité de ses réserves, la banque où elles sont déposées.",
            "**L'exemple qui l'illustre** : en mars 2023, l'USDC est tombé brièvement autour de 0,87 $ quand Circle a annoncé avoir 3,3 milliards de dollars bloqués à la Silicon Valley Bank, avant de revenir à 1 $ une fois les dépôts garantis par les autorités américaines.",
          ] },

          { h2: "2. Adossés à des cryptos" },
          { p: "Le stablecoin **DAI**, aujourd'hui décliné en **USDS** par son projet (Sky, anciennement Maker), est créé quand quelqu'un dépose de la crypto en garantie dans un smart contract. Pour 100 $ de DAI, il faut déposer davantage, par exemple 150 $ d'ETH. Si la valeur de la garantie baisse trop, elle est vendue automatiquement." },
          { ul: [
            "**Ce qui le tient** : la surgarantie et les liquidations automatiques.",
            "**Le risque** : une chute brutale des cryptos, un bogue dans les contrats, et une part croissante de garanties en stablecoins centralisés.",
          ] },

          { h2: "3. Adossés à une matière première" },
          { p: "Certains jetons représentent un gramme ou une once d'or stockée dans un coffre (par exemple PAX Gold ou Tether Gold). Leur prix suit l'or, pas le dollar : ils sont « stables » par rapport à un actif, pas à une monnaie." },

          { h2: "4. Algorithmiques : la leçon de TerraUSD" },
          { p: "Un stablecoin algorithmique essaie de tenir 1 $ sans réserve équivalente, grâce à un mécanisme d'échange avec un autre jeton. **TerraUSD (UST)** fonctionnait avec le jeton LUNA. En mai 2022, des retraits massifs ont fait décrocher l'UST ; le mécanisme a créé des milliards de LUNA pour tenter de le sauver, et les deux se sont effondrés. Environ 40 milliards de dollars de valeur ont disparu en quelques jours." },
          { note: "Le fondateur de Terraform Labs, Do Kwon, a plaidé coupable de fraude aux États-Unis et a été condamné en décembre 2025 à 15 ans de prison." },

          { h2: "Le tableau récapitulatif" },
          { table: {
            head: ["Type", "Exemples", "Ce qui garantit 1 $", "Risque principal"],
            rows: [
              ["Monnaie classique", "USDC, USDT, EURC (en euros)", "Réserves en dollars et titres d'État", "L'émetteur et ses réserves"],
              ["Crypto", "DAI / USDS", "Surgarantie en crypto", "Krach, bogue"],
              ["Matière première", "PAX Gold, Tether Gold", "Or en coffre", "Suit l'or, pas le dollar"],
              ["Algorithmique", "TerraUSD (effondré)", "Un mécanisme, pas une réserve", "Spirale de confiance"],
            ],
          } },

          { h2: "Le marché en 2026" },
          { p: "Fin décembre 2026, l'ensemble des stablecoins représentait environ 275 à 280 milliards de dollars américains. L'USDT en détenait environ 60 %, l'USDC environ 25 % (près de 70 milliards). Les autorités encadrent désormais ces jetons : loi GENIUS aux États-Unis (2025), règlement MiCA en Europe, et au Canada une loi fédérale sur les stablecoins adoptée en 2026, dont l'application est prévue à partir de 2027." },
          { p: `Ooble propose uniquement l'**USDC**, le stablecoin adossé au dollar dont l'émetteur, Circle, publie chaque mois l'état de ses réserves. Voir [C'est quoi l'USDC](/apprendre/usdc-c-est-quoi) et [USDC ou USDT](/apprendre/usdc-ou-usdt).` },
        ],
        faq: [
          { q: "Quel est le stablecoin le plus sûr ?", a: "Aucun n'est sans risque. Les stablecoins adossés à des dollars et dont les réserves sont publiées et vérifiées régulièrement, comme l'USDC, sont généralement considérés comme les plus transparents." },
          { q: "Un stablecoin peut-il rapporter des intérêts ?", a: "L'émetteur place les réserves et touche les intérêts ; le détenteur, lui, n'en reçoit pas directement. Les plateformes qui promettent un rendement sur des stablecoins prennent des risques avec vos fonds : soyez très prudent." },
          { q: "Existe-t-il un stablecoin en dollars canadiens ?", a: "Quelques projets existent, mais ils restent très peu utilisés comparés à l'USDC et à l'USDT. La nouvelle loi canadienne sur les stablecoins pourrait changer la donne à partir de 2027." },
        ],
      },
      en: {
        title: "Types of Stablecoins: Dollar-Backed, Crypto-Backed or Algorithmic",
        seoTitle: "Types of Stablecoins: Fiat, Crypto, Algorithmic",
        description: "Not all stablecoins are equal. Those backed by dollars (USDC), by crypto (DAI/USDS), by gold, or by an algorithm (TerraUSD, which collapsed in 2022): how each holds its value and where the risks lie.",
        lead: "A stablecoin promises to be worth a dollar. But behind that promise the mechanisms are very different, and some have failed spectacularly. Understanding what backs a stablecoin tells you what could make it slip.",
        summary: [
          "Backed by regular money (USDC, USDT): each token is covered by dollars and government securities in reserve.",
          "Backed by crypto (DAI, now USDS): covered by more crypto than it issues, run by smart contracts.",
          "Algorithmic: no real reserve; TerraUSD collapsed in May 2022, wiping out about $40 billion.",
          "In 2026, the stablecoin market tops $275 billion; USDC makes up about a quarter.",
        ],
        body: [
          { h2: "Why stablecoins exist" },
          { p: "Classic cryptos move too much to pay rent or a bill. Stablecoins bring the dollar's stability with blockchain's advantages: transfers 24/7, anywhere, in seconds. It has become one of crypto's most practical uses." },

          { h2: "1. Backed by regular money" },
          { p: "A company receives dollars, holds them in reserve and issues the same number of tokens. When a token is returned, it destroys it and pays back the dollar. That's the model for **USDC** (Circle) and **USDT** (Tether)." },
          { ul: [
            "**What holds it up**: the reserve and the ability to redeem at $1.",
            "**The risk**: the issuer, the quality of its reserves, the bank where they sit.",
            "**The example**: in March 2023, USDC briefly fell to about $0.87 when Circle disclosed $3.3 billion stuck at Silicon Valley Bank, before returning to $1 once US authorities guaranteed the deposits.",
          ] },

          { h2: "2. Backed by crypto" },
          { p: "The **DAI** stablecoin, now also offered as **USDS** by its project (Sky, formerly Maker), is created when someone deposits crypto as collateral in a smart contract. For $100 of DAI you must deposit more, say $150 of ETH. If the collateral's value falls too far, it's sold automatically." },
          { ul: [
            "**What holds it up**: over-collateralization and automatic liquidations.",
            "**The risk**: a sudden crypto crash, a contract bug, and a growing share of collateral in centralized stablecoins.",
          ] },

          { h2: "3. Backed by a commodity" },
          { p: "Some tokens represent a gram or an ounce of gold stored in a vault (for example PAX Gold or Tether Gold). Their price follows gold, not the dollar: they're “stable” relative to an asset, not a currency." },

          { h2: "4. Algorithmic: the TerraUSD lesson" },
          { p: "An algorithmic stablecoin tries to hold $1 without an equivalent reserve, through a swap mechanism with another token. **TerraUSD (UST)** worked with the LUNA token. In May 2022, mass withdrawals pushed UST off its peg; the mechanism minted billions of LUNA trying to save it, and both collapsed. About $40 billion in value vanished within days." },
          { note: "Terraform Labs founder Do Kwon pleaded guilty to fraud in the United States and was sentenced in December 2025 to 15 years in prison." },

          { h2: "The summary table" },
          { table: {
            head: ["Type", "Examples", "What backs $1", "Main risk"],
            rows: [
              ["Regular money", "USDC, USDT, EURC (in euros)", "Reserves in dollars and government securities", "The issuer and its reserves"],
              ["Crypto", "DAI / USDS", "Crypto over-collateral", "Crash, bug"],
              ["Commodity", "PAX Gold, Tether Gold", "Gold in a vault", "Tracks gold, not the dollar"],
              ["Algorithmic", "TerraUSD (collapsed)", "A mechanism, not a reserve", "Confidence spiral"],
            ],
          } },

          { h2: "The market in 2026" },
          { p: "At the end of December 2026, all stablecoins together were worth about US$275–280 billion. USDT held about 60%, USDC about 25% (nearly $70 billion). Regulators now oversee these tokens: the GENIUS Act in the US (2025), MiCA in Europe, and in Canada a federal stablecoin law passed in 2026, expected to apply from 2027." },
          { p: `Ooble only offers **USDC**, the dollar-backed stablecoin whose issuer, Circle, publishes its reserves every month. See [What is USDC](/apprendre/usdc-c-est-quoi) and [USDC or USDT](/apprendre/usdc-ou-usdt).` },
        ],
        faq: [
          { q: "Which stablecoin is the safest?", a: "None is risk-free. Dollar-backed stablecoins whose reserves are published and checked regularly, like USDC, are generally seen as the most transparent." },
          { q: "Can a stablecoin earn interest?", a: "The issuer invests the reserves and earns the interest; holders don't receive it directly. Platforms promising a yield on stablecoins take risks with your funds: be very careful." },
          { q: "Is there a Canadian-dollar stablecoin?", a: "A few projects exist, but they're barely used compared with USDC and USDT. Canada's new stablecoin law could change that from 2027." },
        ],
      },
    },
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "defi-c-est-quoi",
    topic: "chain",
    published: D,
    updated: D,
    related: ["smart-contracts", "stablecoins-types", "phishing-drainer-empoisonnement-adresse"],
    copy: {
      fr: {
        title: "C'est quoi la DeFi ? La finance décentralisée expliquée",
        seoTitle: "DeFi : la finance décentralisée expliquée simplement",
        description: "Échanger, prêter, emprunter sans banque, grâce aux smart contracts. Les échanges décentralisés (AMM), le prêt, la liquidité, les chiffres de 2026 et les vrais risques de la DeFi.",
        lead: "La DeFi, pour « finance décentralisée », c'est l'idée de refaire les services d'une banque avec des programmes sur la blockchain : échanger une monnaie, prêter, emprunter, placer. Pas de guichet, pas d'heures d'ouverture, pas de dossier. Mais pas de filet non plus.",
        summary: [
          "La DeFi regroupe des services financiers (échange, prêt, emprunt) gérés par des smart contracts, sans intermédiaire.",
          "Les échanges décentralisés comme Uniswap fonctionnent avec des réserves de jetons et une formule, pas un carnet d'ordres.",
          "En 2026, la valeur déposée dans la DeFi a oscillé entre environ 70 et 115 milliards de dollars, loin du record de 177 milliards de 2021.",
          "Les risques sont réels : bogues, piratages, liquidations, faux sites. Il n'y a pas de service client pour annuler une erreur.",
        ],
        body: [
          { h2: "La finance… sans banque" },
          { p: "Dans la finance classique, une banque tient votre compte, approuve votre prêt et garde vos fonds. Dans la **DeFi**, ces rôles sont remplis par des **smart contracts** publics. Vous les utilisez directement depuis votre wallet, en signant des transactions." },

          { h2: "Les grandes briques" },
          { table: {
            head: ["Service", "Exemples", "Ce qu'il fait"],
            rows: [
              ["Échange décentralisé (DEX)", "Uniswap, Curve, PancakeSwap, Jupiter", "Échanger un jeton contre un autre"],
              ["Prêt et emprunt", "Aave, Compound", "Prêter ses jetons contre intérêts, ou emprunter contre une garantie"],
              ["Stablecoins décentralisés", "DAI / USDS", "Créer des dollars numériques contre une garantie en crypto"],
              ["Staking liquide", "Lido, Rocket Pool", "Staker de l'ETH en recevant un jeton échangeable"],
              ["Agrégateurs", "1inch, Jupiter", "Chercher le meilleur prix entre plusieurs DEX"],
            ],
          } },

          { h2: "Comment fonctionne un échange décentralisé" },
          { p: "Un DEX comme Uniswap n'a pas de carnet d'ordres avec acheteurs et vendeurs. Il utilise des **réserves de liquidité** : des pots contenant deux jetons, par exemple USDC et ETH, alimentés par des utilisateurs (les fournisseurs de liquidité). Une formule fixe le prix selon les quantités dans le pot : quand vous retirez de l'ETH en déposant des USDC, l'ETH devient un peu plus cher. C'est ce qu'on appelle un **teneur de marché automatisé** (AMM)." },
          { ul: [
            "**Glissement (slippage)** : sur un gros échange ou un petit pot, le prix obtenu peut être moins bon que le prix affiché.",
            "**Perte temporaire (impermanent loss)** : les fournisseurs de liquidité peuvent finir avec moins de valeur que s'ils avaient simplement gardé leurs jetons, quand les prix bougent beaucoup.",
          ] },

          { h2: "Comment fonctionne le prêt" },
          { steps: [
            "Vous déposez une garantie, par exemple 1 000 $ d'ETH.",
            "Vous empruntez moins que la garantie, par exemple 600 USDC.",
            "Si l'ETH baisse et que la garantie ne couvre plus assez le prêt, le contrat la **liquide** : il la vend en partie pour rembourser, avec une pénalité.",
          ] },
          { p: "Personne ne vérifie votre crédit : c'est la garantie qui protège le prêteur. Mais une chute rapide des prix peut liquider beaucoup de positions en même temps." },

          { h2: "Les chiffres" },
          { p: "Selon DefiLlama, la valeur totale déposée dans la DeFi (la « TVL ») a atteint un record d'environ 177 milliards de dollars en novembre 2021. En 2026, elle a varié entre environ 70 et 115 milliards. Ces chiffres bougent avec le prix des cryptos." },

          { h2: "Les risques, sans détour" },
          { ul: [
            "**Bogues et piratages** : des centaines de millions de dollars ont été volés en exploitant des failles de contrats ou de ponts.",
            "**Faux sites et autorisations** : un clone d'Uniswap peut vous faire signer une autorisation qui vide votre wallet.",
            "**Rendements trop beaux** : un rendement très élevé cache presque toujours un risque élevé, ou une arnaque.",
            "**Pas de recours** : aucune assurance-dépôts, aucun service client, aucune annulation.",
            "**Cadre légal** : au Canada, les autorités de valeurs mobilières considèrent que certains produits DeFi peuvent relever de leurs règles ; le cadre reste en évolution.",
          ] },
          { tip: "Si vous explorez la DeFi, commencez avec de petits montants, vérifiez l'adresse exacte du site, et utilisez un wallet séparé de vos économies." },
          { note: "Ooble n'est pas une plateforme DeFi : nous échangeons des dollars canadiens contre des USDC, et les USDC vont directement dans votre wallet. Ce que vous en faites ensuite relève de vos choix." },
        ],
        faq: [
          { q: "La DeFi est-elle légale au Canada ?", a: "Utiliser un protocole décentralisé n'est pas interdit, mais certaines activités (offrir des rendements, des produits dérivés) peuvent être encadrées par les lois sur les valeurs mobilières. Renseignez-vous et restez prudent." },
          { q: "Faut-il vérifier son identité pour utiliser la DeFi ?", a: "La plupart des protocoles ne le demandent pas, car ils ne sont que du code. Les plateformes qui échangent des dollars contre des cryptos, comme Ooble, doivent en revanche vérifier l'identité de leurs clients." },
          { q: "Pourquoi utiliser des USDC dans la DeFi ?", a: "Parce que leur valeur est stable : ils servent de monnaie d'échange, de garantie ou de réserve, sans le risque de prix des autres cryptos." },
        ],
      },
      en: {
        title: "What Is DeFi? Decentralized Finance Explained",
        seoTitle: "DeFi: Decentralized Finance Explained Simply",
        description: "Trading, lending and borrowing without a bank, through smart contracts. Decentralized exchanges (AMMs), lending, liquidity, 2026 figures and the real risks of DeFi.",
        lead: "DeFi, short for “decentralized finance”, is the idea of rebuilding a bank's services with programs on the blockchain: swapping currencies, lending, borrowing, investing. No branch, no opening hours, no application form. But no safety net either.",
        summary: [
          "DeFi covers financial services (trading, lending, borrowing) run by smart contracts, with no middleman.",
          "Decentralized exchanges like Uniswap work with token pools and a formula, not an order book.",
          "In 2026, the value locked in DeFi ranged from about $70 to $115 billion, well below the $177 billion record of 2021.",
          "The risks are real: bugs, hacks, liquidations, fake sites. There's no customer service to undo a mistake.",
        ],
        body: [
          { h2: "Finance… without a bank" },
          { p: "In traditional finance, a bank keeps your account, approves your loan and holds your funds. In **DeFi**, public **smart contracts** fill those roles. You use them directly from your wallet by signing transactions." },

          { h2: "The building blocks" },
          { table: {
            head: ["Service", "Examples", "What it does"],
            rows: [
              ["Decentralized exchange (DEX)", "Uniswap, Curve, PancakeSwap, Jupiter", "Swap one token for another"],
              ["Lending and borrowing", "Aave, Compound", "Lend tokens for interest, or borrow against collateral"],
              ["Decentralized stablecoins", "DAI / USDS", "Mint digital dollars against crypto collateral"],
              ["Liquid staking", "Lido, Rocket Pool", "Stake ETH and get a tradable token back"],
              ["Aggregators", "1inch, Jupiter", "Find the best price across several DEXs"],
            ],
          } },

          { h2: "How a decentralized exchange works" },
          { p: "A DEX like Uniswap has no order book of buyers and sellers. It uses **liquidity pools**: pots holding two tokens, say USDC and ETH, funded by users (liquidity providers). A formula sets the price from the amounts in the pot: when you take ETH out by putting USDC in, ETH gets a little more expensive. This is called an **automated market maker** (AMM)." },
          { ul: [
            "**Slippage**: on a large trade or a small pool, the price you get can be worse than the price shown.",
            "**Impermanent loss**: liquidity providers can end up with less value than if they'd just held their tokens, when prices move a lot.",
          ] },

          { h2: "How lending works" },
          { steps: [
            "You deposit collateral, say $1,000 of ETH.",
            "You borrow less than the collateral, say 600 USDC.",
            "If ETH falls and the collateral no longer covers the loan well enough, the contract **liquidates** it: it sells part of it to repay, with a penalty.",
          ] },
          { p: "No one checks your credit: the collateral protects the lender. But a fast price drop can liquidate many positions at once." },

          { h2: "The numbers" },
          { p: "According to DefiLlama, the total value locked in DeFi (“TVL”) peaked at about $177 billion in November 2021. In 2026 it ranged from about $70 to $115 billion. These figures move with crypto prices." },

          { h2: "The risks, plainly" },
          { ul: [
            "**Bugs and hacks**: hundreds of millions of dollars have been stolen by exploiting flaws in contracts or bridges.",
            "**Fake sites and approvals**: a Uniswap clone can get you to sign an approval that drains your wallet.",
            "**Too-good yields**: a very high yield almost always hides high risk, or a scam.",
            "**No recourse**: no deposit insurance, no customer service, no reversal.",
            "**Legal framework**: in Canada, securities regulators consider that some DeFi products may fall under their rules; the framework is still evolving.",
          ] },
          { tip: "If you explore DeFi, start small, check the site's exact address, and use a wallet separate from your savings." },
          { note: "Ooble isn't a DeFi platform: we exchange Canadian dollars for USDC, and the USDC goes straight to your wallet. What you do with it next is up to you." },
        ],
        faq: [
          { q: "Is DeFi legal in Canada?", a: "Using a decentralized protocol isn't prohibited, but some activities (offering yields, derivatives) may fall under securities laws. Do your homework and stay careful." },
          { q: "Do I need to verify my identity to use DeFi?", a: "Most protocols don't ask, since they're just code. Platforms that exchange dollars for crypto, like Ooble, must however verify their customers' identity." },
          { q: "Why use USDC in DeFi?", a: "Because its value is stable: it serves as a medium of exchange, collateral or a reserve, without the price risk of other cryptos." },
        ],
      },
    },
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "nft-c-est-quoi",
    topic: "chain",
    published: D,
    updated: D,
    related: ["smart-contracts", "ethereum-c-est-quoi", "tokenisation-actifs-reels"],
    copy: {
      fr: {
        title: "C'est quoi un NFT ? Au-delà de l'engouement de 2021",
        seoTitle: "NFT : définition, histoire et usages réels",
        description: "Un NFT est un jeton unique sur une blockchain. La vente record de Beeple en 2021, la chute du marché, l'exemple de Vancouver avec Dapper Labs, et les usages qui restent : billets, fidélité, jeux.",
        lead: "En 2021, les NFT étaient partout : des images de singes vendues des millions, des célébrités qui en affichaient sur les réseaux. Le marché s'est effondré depuis. Mais la technologie, elle, reste intéressante, à condition de comprendre ce qu'on achète vraiment.",
        summary: [
          "Un NFT (jeton non fongible) est un jeton unique, enregistré par un smart contract, qui représente un objet numérique ou un droit.",
          "Le 11 mars 2021, une œuvre de Beeple s'est vendue 69,3 millions de dollars chez Christie's.",
          "Le volume d'échanges a fortement chuté depuis : environ 823 millions de dollars au 2e trimestre 2025, en baisse d'environ 80 % sur un an.",
          "Posséder un NFT ne donne pas automatiquement de droits d'auteur sur l'image : tout dépend de la licence.",
        ],
        body: [
          { h2: "Fongible ou non fongible ?" },
          { p: "Un billet de 20 $ en vaut un autre : il est **fongible**. Un billet de concert pour la place F12 n'est pas interchangeable avec la place A3 : il est **non fongible**. Un **NFT** (non-fungible token) est un jeton numérique unique, avec un numéro d'identification propre, enregistré sur une blockchain par un smart contract (standard ERC-721 ou ERC-1155 sur Ethereum)." },

          { h2: "Ce que contient vraiment un NFT" },
          { ul: [
            "**Sur la blockchain** : le numéro du jeton, l'adresse de son propriétaire, l'historique des ventes, et souvent un lien vers des données.",
            "**Souvent hors de la blockchain** : l'image elle-même, stockée sur un serveur ou un réseau comme IPFS. Si ce stockage disparaît, le NFT pointe vers… rien.",
            "**Les droits** : acheter un NFT ne donne pas les droits d'auteur sur l'œuvre, sauf si la licence le prévoit explicitement.",
          ] },

          { h2: "De l'euphorie à la chute" },
          { table: {
            head: ["Date", "Événement"],
            rows: [
              ["2017", "CryptoKitties, créé par Dapper Labs à Vancouver, sature Ethereum"],
              ["11 mars 2021", "« Everydays: The First 5000 Days » de Beeple vendu 69,3 M$ chez Christie's"],
              ["2021-2022", "Collections de profils (avatars), prix records, NBA Top Shot de Dapper Labs"],
              ["2022-2023", "Le marché s'effondre ; Dapper Labs procède à plusieurs vagues de licenciements"],
              ["2024", "Volume annuel d'environ 13,7 G$, en baisse"],
              ["2e trimestre 2025", "Environ 823 M$ d'échanges, environ -80 % sur un an"],
            ],
          } },

          { h2: "Les usages qui ont du sens" },
          { ul: [
            "**Billets d'événements** : un billet impossible à copier, revendable selon des règles fixées par l'organisateur.",
            "**Programmes de fidélité** : des récompenses qu'on possède vraiment et qu'on peut transférer.",
            "**Jeux vidéo** : des objets que le joueur possède et peut revendre hors du jeu.",
            "**Certificats et preuves** : attestations de formation, d'authenticité d'un produit de luxe, de propriété d'un nom de domaine (comme les noms .eth).",
          ] },

          { h2: "Les pièges" },
          { ul: [
            "**Liquidité** : un NFT ne vaut que ce qu'un acheteur est prêt à payer ; beaucoup ne se revendent plus du tout.",
            "**Contrefaçons** : n'importe qui peut créer un NFT à partir d'une image qui ne lui appartient pas.",
            "**Faux « mints » et NFT envoyés par surprise** : un NFT inconnu apparu dans votre wallet peut mener à un site malveillant. Ne cliquez pas.",
            "**Encadrement** : aux États-Unis, un recours collectif a soutenu que les moments NBA Top Shot étaient des valeurs mobilières non enregistrées ; ces questions juridiques ne sont pas toutes tranchées.",
          ] },
          { note: "Ooble ne vend pas de NFT. Cet article est là pour vous aider à comprendre l'écosystème de la blockchain." },
        ],
        faq: [
          { q: "Un NFT est-il une cryptomonnaie ?", a: "C'est un jeton sur une blockchain, mais il n'est pas interchangeable : chacun est unique. On l'achète et le revend généralement en ETH, SOL ou stablecoins." },
          { q: "Peut-on perdre un NFT ?", a: "Oui, comme toute crypto : si vous perdez l'accès à votre wallet, ou si vous signez une transaction malveillante qui le transfère." },
          { q: "Les NFT sont-ils morts ?", a: "La spéculation sur les images a beaucoup reculé. La technologie continue d'être utilisée pour des billets, des jeux, de la fidélité ou des certificats." },
        ],
      },
      en: {
        title: "What Is an NFT? Beyond the 2021 Hype",
        seoTitle: "NFTs: Definition, History and Real Uses",
        description: "An NFT is a unique token on a blockchain. Beeple's record 2021 sale, the market's fall, Vancouver's Dapper Labs, and the uses that remain: tickets, loyalty, games.",
        lead: "In 2021, NFTs were everywhere: ape pictures sold for millions, celebrities showing them off online. The market has since collapsed. The technology, however, is still interesting, as long as you understand what you're really buying.",
        summary: [
          "An NFT (non-fungible token) is a unique token, recorded by a smart contract, representing a digital item or a right.",
          "On March 11, 2021, a Beeple artwork sold for $69.3 million at Christie's.",
          "Trading volume has fallen sharply since: about $823 million in Q2 2025, down about 80% year on year.",
          "Owning an NFT doesn't automatically give you copyright in the image: it depends on the licence.",
        ],
        body: [
          { h2: "Fungible or non-fungible?" },
          { p: "One $20 bill is worth any other: it's **fungible**. A concert ticket for seat F12 isn't interchangeable with seat A3: it's **non-fungible**. An **NFT** is a unique digital token with its own ID, recorded on a blockchain by a smart contract (ERC-721 or ERC-1155 on Ethereum)." },

          { h2: "What an NFT really contains" },
          { ul: [
            "**On the blockchain**: the token number, the owner's address, the sales history, and often a link to data.",
            "**Often off the blockchain**: the image itself, stored on a server or a network like IPFS. If that storage disappears, the NFT points to… nothing.",
            "**Rights**: buying an NFT doesn't give you copyright in the work, unless the licence explicitly says so.",
          ] },

          { h2: "From euphoria to collapse" },
          { table: {
            head: ["Date", "Event"],
            rows: [
              ["2017", "CryptoKitties, made by Vancouver's Dapper Labs, clogs Ethereum"],
              ["March 11, 2021", "Beeple's “Everydays: The First 5000 Days” sells for $69.3M at Christie's"],
              ["2021–2022", "Profile-picture collections, record prices, Dapper Labs' NBA Top Shot"],
              ["2022–2023", "The market collapses; Dapper Labs goes through several rounds of layoffs"],
              ["2024", "Annual volume of about $13.7B, down"],
              ["Q2 2025", "About $823M traded, roughly −80% year on year"],
            ],
          } },

          { h2: "Uses that make sense" },
          { ul: [
            "**Event tickets**: a ticket that can't be copied, resellable under rules set by the organizer.",
            "**Loyalty programs**: rewards you truly own and can transfer.",
            "**Video games**: items the player owns and can resell outside the game.",
            "**Certificates and proofs**: course certificates, proof a luxury item is genuine, ownership of a domain name (like .eth names).",
          ] },

          { h2: "The traps" },
          { ul: [
            "**Liquidity**: an NFT is only worth what a buyer will pay; many can't be resold at all.",
            "**Counterfeits**: anyone can mint an NFT from an image that isn't theirs.",
            "**Fake mints and surprise NFTs**: an unknown NFT that shows up in your wallet can lead to a malicious site. Don't click.",
            "**Regulation**: in the US, a class action argued that NBA Top Shot moments were unregistered securities; these legal questions aren't all settled.",
          ] },
          { note: "Ooble doesn't sell NFTs. This article is here to help you understand the blockchain ecosystem." },
        ],
        faq: [
          { q: "Is an NFT a cryptocurrency?", a: "It's a token on a blockchain, but it isn't interchangeable: each one is unique. It's usually bought and sold for ETH, SOL or stablecoins." },
          { q: "Can I lose an NFT?", a: "Yes, like any crypto: if you lose access to your wallet, or sign a malicious transaction that transfers it." },
          { q: "Are NFTs dead?", a: "Speculation on pictures has fallen a lot. The technology is still used for tickets, games, loyalty and certificates." },
        ],
      },
    },
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "tokenisation-actifs-reels",
    topic: "chain",
    published: D,
    updated: D,
    related: ["stablecoins-types", "smart-contracts", "stablecoins-paiements"],
    copy: {
      fr: {
        title: "La tokenisation : quand les actifs réels arrivent sur la blockchain",
        seoTitle: "Tokenisation des actifs réels (RWA) expliquée",
        description: "Bons du Trésor, fonds, obligations, dépôts bancaires : la tokenisation met des actifs réels sur la blockchain. Le fonds BUIDL de BlackRock, le marché de 2026, les banques canadiennes et les limites.",
        lead: "Les stablecoins ont montré qu'un dollar pouvait circuler sur la blockchain. La suite logique, c'est d'y faire circuler d'autres actifs : des bons du Trésor, des parts de fonds, des obligations, voire des dépôts bancaires. C'est la tokenisation, et les grandes institutions financières s'y intéressent sérieusement.",
        summary: [
          "Tokeniser un actif, c'est créer un jeton sur une blockchain qui représente un droit sur cet actif.",
          "Les bons du Trésor américain tokenisés représentaient environ 15,7 milliards de dollars en septembre 2026.",
          "BlackRock a lancé en 2024 son fonds tokenisé BUIDL ; au Canada, les grandes banques explorent des dépôts tokenisés.",
          "Le jeton ne vaut que par le droit juridique qu'il représente : l'émetteur et le cadre légal restent essentiels.",
        ],
        body: [
          { h2: "Le principe" },
          { p: "Une institution détient un actif réel, par exemple des bons du Trésor. Elle émet des **jetons** sur une blockchain, chacun donnant droit à une part de cet actif. Ces jetons peuvent ensuite être transférés de wallet à wallet en quelques secondes, à toute heure, et utilisés par des smart contracts." },
          { p: "L'USDC est en fait le premier grand succès de la tokenisation : un dollar en réserve, un jeton sur la blockchain." },

          { h2: "Ce qu'on tokenise déjà" },
          { table: {
            head: ["Actif", "Exemples", "Pourquoi"],
            rows: [
              ["Monnaie", "USDC, EURC", "Paiements et transferts 24 h/24"],
              ["Bons du Trésor et fonds monétaires", "BUIDL (BlackRock), USYC, BENJI (Franklin Templeton)", "Un rendement de bons du Trésor, transférable sur la blockchain"],
              ["Obligations", "Obligations numériques émises par des banques et des gouvernements", "Règlement plus rapide, moins d'intermédiaires"],
              ["Dépôts bancaires", "Projets de « dépôts tokenisés »", "Faire circuler l'argent d'une banque sur une blockchain"],
              ["Immobilier, crédit privé, matières premières", "Projets plus petits", "Fractionner des actifs peu liquides"],
            ],
          } },

          { h2: "Les chiffres" },
          { ul: [
            "Selon rwa.xyz, les bons du Trésor américain tokenisés représentaient environ **15,7 milliards de dollars** en septembre 2026, répartis entre une centaine de produits.",
            "En décembre 2026, les plus gros fonds tokenisés (comme USYC et BUIDL) dépassaient chacun 2 milliards de dollars.",
            "BUIDL, le fonds de BlackRock géré avec Securitize, a été lancé sur Ethereum en mars 2024.",
          ] },

          { h2: "Et au Canada ?" },
          { ul: [
            "En 2026, les six grandes banques canadiennes ont annoncé explorer des **dépôts tokenisés** en dollars canadiens.",
            "Le Bureau du surintendant des institutions financières (BSIF) a indiqué qu'un dépôt tokenisé reste juridiquement un dépôt bancaire ordinaire.",
            "Plusieurs émissions d'obligations numériques ont été testées, dont une de 100 millions de dollars réglée sur une blockchain.",
          ] },

          { h2: "Les avantages" },
          { ul: [
            "**Règlement rapide** : en minutes plutôt qu'en jours.",
            "**Disponibilité** : 24 h/24, 7 j/7, y compris la fin de semaine.",
            "**Programmabilité** : un jeton peut servir de garantie ou être versé automatiquement par un smart contract.",
            "**Fractionnement** : posséder une petite part d'un actif coûteux.",
          ] },

          { h2: "Les limites" },
          { ul: [
            "**Le droit avant la technique** : si l'émetteur fait faillite, ce qui compte est le contrat juridique derrière le jeton.",
            "**Accès restreint** : beaucoup de produits tokenisés sont réservés aux investisseurs qualifiés et aux adresses vérifiées.",
            "**Liquidité** : un jeton transférable n'est pas forcément facile à revendre.",
            "**Fragmentation** : chaque projet choisit sa blockchain, ce qui complique les échanges entre eux.",
          ] },
        ],
        faq: [
          { q: "Un particulier peut-il acheter des actifs tokenisés au Canada ?", a: "Pour l'instant, la plupart des fonds tokenisés sont réservés aux institutions et aux investisseurs qualifiés. Les stablecoins comme l'USDC sont la forme de tokenisation la plus accessible." },
          { q: "Un actif tokenisé est-il plus risqué ?", a: "Il ajoute des risques techniques (smart contract, blockchain) au risque de l'actif lui-même et de son émetteur. Il faut évaluer les deux." },
          { q: "Quelle différence entre un stablecoin et un dépôt tokenisé ?", a: "Un stablecoin est émis par une entreprise spécialisée et couvert par des réserves. Un dépôt tokenisé est un dépôt dans une banque, simplement représenté sur une blockchain, avec la protection propre aux dépôts bancaires." },
        ],
      },
      en: {
        title: "Tokenization: When Real-World Assets Come On-Chain",
        seoTitle: "Real-World Asset (RWA) Tokenization Explained",
        description: "Treasury bills, funds, bonds, bank deposits: tokenization brings real assets on-chain. BlackRock's BUIDL fund, the 2026 market, Canadian banks and the limits.",
        lead: "Stablecoins showed that a dollar could move on a blockchain. The logical next step is to move other assets there: Treasury bills, fund units, bonds, even bank deposits. That's tokenization, and major financial institutions are taking it seriously.",
        summary: [
          "Tokenizing an asset means creating a token on a blockchain that represents a claim on that asset.",
          "Tokenized US Treasuries were worth about $15.7 billion in September 2026.",
          "BlackRock launched its tokenized BUIDL fund in 2024; in Canada, the big banks are exploring tokenized deposits.",
          "A token is only worth the legal right it represents: the issuer and the legal framework still matter most.",
        ],
        body: [
          { h2: "The idea" },
          { p: "An institution holds a real asset, say Treasury bills. It issues **tokens** on a blockchain, each giving a claim on a share of that asset. The tokens can then move from wallet to wallet in seconds, at any hour, and be used by smart contracts." },
          { p: "USDC is in fact tokenization's first big success: a dollar in reserve, a token on the blockchain." },

          { h2: "What's already tokenized" },
          { table: {
            head: ["Asset", "Examples", "Why"],
            rows: [
              ["Money", "USDC, EURC", "Payments and transfers 24/7"],
              ["Treasuries and money market funds", "BUIDL (BlackRock), USYC, BENJI (Franklin Templeton)", "A Treasury yield, transferable on-chain"],
              ["Bonds", "Digital bonds issued by banks and governments", "Faster settlement, fewer middlemen"],
              ["Bank deposits", "“Tokenized deposit” projects", "Moving a bank's money on a blockchain"],
              ["Real estate, private credit, commodities", "Smaller projects", "Splitting up illiquid assets"],
            ],
          } },

          { h2: "The numbers" },
          { ul: [
            "According to rwa.xyz, tokenized US Treasuries were worth about **$15.7 billion** in September 2026, across about a hundred products.",
            "In December 2026, the largest tokenized funds (such as USYC and BUIDL) each topped $2 billion.",
            "BUIDL, BlackRock's fund run with Securitize, launched on Ethereum in March 2024.",
          ] },

          { h2: "What about Canada?" },
          { ul: [
            "In 2026, Canada's six big banks said they were exploring Canadian-dollar **tokenized deposits**.",
            "The Office of the Superintendent of Financial Institutions (OSFI) said a tokenized deposit is legally still an ordinary bank deposit.",
            "Several digital bond issues have been tested, including a $100 million one settled on a blockchain.",
          ] },

          { h2: "The upsides" },
          { ul: [
            "**Fast settlement**: minutes instead of days.",
            "**Availability**: 24/7, weekends included.",
            "**Programmability**: a token can serve as collateral or be paid out automatically by a smart contract.",
            "**Fractions**: owning a small slice of an expensive asset.",
          ] },

          { h2: "The limits" },
          { ul: [
            "**Law before tech**: if the issuer goes bankrupt, what counts is the legal contract behind the token.",
            "**Restricted access**: many tokenized products are limited to qualified investors and verified addresses.",
            "**Liquidity**: a transferable token isn't necessarily easy to sell.",
            "**Fragmentation**: each project picks its own blockchain, which makes them harder to combine.",
          ] },
        ],
        faq: [
          { q: "Can an individual buy tokenized assets in Canada?", a: "For now, most tokenized funds are limited to institutions and qualified investors. Stablecoins like USDC are the most accessible form of tokenization." },
          { q: "Is a tokenized asset riskier?", a: "It adds technical risks (smart contract, blockchain) to the risk of the asset itself and its issuer. You need to weigh both." },
          { q: "What's the difference between a stablecoin and a tokenized deposit?", a: "A stablecoin is issued by a specialized company and backed by reserves. A tokenized deposit is a deposit in a bank, simply represented on a blockchain, with the protections specific to bank deposits." },
        ],
      },
    },
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "stablecoins-paiements",
    topic: "learn",
    published: D,
    updated: D,
    related: ["usdc-c-est-quoi", "stablecoins-types", "quel-reseau-choisir-usdc"],
    copy: {
      fr: {
        title: "Payer et envoyer de l'argent à l'étranger avec des stablecoins",
        seoTitle: "Envoyer de l'argent à l'étranger avec l'USDC",
        description: "Les transferts internationaux coûtent en moyenne plus de 6 %. Comment les stablecoins comme l'USDC changent les paiements : Visa, Mastercard, Stripe, coûts réels, et ce qu'il faut vérifier.",
        lead: "Envoyer 200 $ à sa famille à l'étranger coûte encore, en moyenne, plus de 12 $ et prend parfois plusieurs jours. Les stablecoins promettent mieux : quelques secondes, quelques sous. La réalité est plus nuancée, mais le changement est bien réel, jusque chez Visa et Mastercard.",
        summary: [
          "Selon la Banque mondiale, envoyer 200 $ à l'étranger coûtait en moyenne 6,49 % au début de 2025.",
          "Un envoi d'USDC sur la blockchain coûte quelques sous et arrive en quelques secondes, 24 h/24.",
          "Le vrai coût est ailleurs : convertir ses dollars en USDC au départ, et les USDC en monnaie locale à l'arrivée.",
          "Visa, Mastercard et Stripe utilisent désormais l'USDC pour régler certains paiements.",
        ],
        body: [
          { h2: "Le problème des transferts classiques" },
          { p: "Un virement international passe souvent par plusieurs banques intermédiaires, chacune prenant sa part et son temps. Selon la base de données de la Banque mondiale, le coût moyen mondial pour envoyer l'équivalent de 200 $ était de **6,49 %** au premier trimestre de 2025, bien au-dessus de l'objectif international de 3 % fixé pour 2030." },

          { h2: "Ce que change un stablecoin" },
          { table: {
            head: ["", "Virement international classique", "Envoi d'USDC"],
            rows: [
              ["Délai", "1 à 5 jours ouvrables", "Quelques secondes à quelques minutes"],
              ["Disponibilité", "Heures et jours ouvrables", "24 h/24, 7 j/7"],
              ["Frais du transfert lui-même", "Souvent plusieurs dizaines de dollars", "Quelques sous"],
              ["Traçabilité", "Selon les banques", "Lien public vers la transaction"],
            ],
          } },

          { h2: "Le coût réel : l'entrée et la sortie" },
          { p: "Le transfert sur la blockchain est presque gratuit. Ce qui coûte, ce sont les deux conversions :" },
          { steps: [
            "**Au départ** : convertir des dollars canadiens en USDC. Chez Ooble, le prix affiché comprend tout, avec une marge de 2 %.",
            "**Le transfert** : quelques sous de frais de réseau.",
            "**À l'arrivée** : le destinataire convertit les USDC en monnaie locale, chez une plateforme de son pays, avec ses propres frais et son propre taux.",
          ] },
          { p: "Une étude de la Banque d'Italie a montré que le coût total d'un transfert en stablecoins variait de 0,3 % à près de 9 % selon les pays, l'essentiel venant de ces conversions. Le stablecoin n'est donc pas toujours moins cher : il faut comparer le coût de bout en bout." },

          { h2: "Les grands réseaux de paiement s'y mettent" },
          { ul: [
            "**Visa** règle des transactions en USDC aux États-Unis depuis décembre 2025 ; le volume annualisé atteignait environ 3,5 milliards de dollars.",
            "**Mastercard** a ouvert le règlement en USDC et en EURC en 2025, puis l'a élargi en 2026.",
            "**Stripe** a racheté Bridge, une entreprise d'infrastructure de stablecoins, pour environ 1,1 milliard de dollars (annoncé en octobre 2024, conclu en février 2025).",
          ] },
          { p: "Pour l'utilisateur, ces changements sont souvent invisibles : on paie par carte comme d'habitude, mais le règlement entre entreprises passe par la blockchain." },

          { h2: "Ce qu'il faut vérifier avant d'envoyer" },
          { ul: [
            "Le destinataire a-t-il un **wallet** et sait-il sur quel **réseau** il veut recevoir ?",
            "Peut-il **convertir** les USDC en monnaie locale facilement, et à quel prix ?",
            "Les règles de son pays permettent-elles de détenir et d'échanger des stablecoins ?",
            "L'adresse est-elle **copiée-collée** et vérifiée ? Une erreur ne se rattrape pas.",
          ] },
          { tip: "Faites un petit envoi test la première fois, puis envoyez le reste une fois qu'il est bien arrivé." },
          { note: "Chez Ooble, les USDC achetés partent vers un wallet à votre nom. Toutes les transactions sont soumises aux contrôles exigés par la loi canadienne." },
        ],
        faq: [
          { q: "Puis-je envoyer des USDC directement au wallet d'un proche ?", a: "Une fois les USDC dans votre propre wallet, vous pouvez les envoyer à qui vous voulez. Chez Ooble, l'achat lui-même doit être livré à un wallet qui vous appartient." },
          { q: "Le destinataire paie-t-il des frais ?", a: "Pas pour recevoir. Il en paiera pour convertir les USDC en monnaie locale, et pour les déplacer ensuite (frais de réseau)." },
          { q: "Quel réseau choisir pour un envoi à l'étranger ?", a: "Celui que le destinataire et sa plateforme acceptent. Solana, Polygon, BNB Chain et Avalanche ont tous des frais très bas. Voir [Quel réseau choisir](/apprendre/quel-reseau-choisir-usdc)." },
        ],
      },
      en: {
        title: "Paying and Sending Money Abroad with Stablecoins",
        seoTitle: "Sending Money Abroad with USDC",
        description: "International transfers cost more than 6% on average. How stablecoins like USDC are changing payments: Visa, Mastercard, Stripe, real costs, and what to check.",
        lead: "Sending $200 to family abroad still costs more than $12 on average and sometimes takes days. Stablecoins promise better: seconds, a few cents. The reality is more nuanced, but the shift is real, all the way to Visa and Mastercard.",
        summary: [
          "According to the World Bank, sending $200 abroad cost 6.49% on average in early 2025.",
          "A USDC transfer on the blockchain costs a few cents and arrives in seconds, 24/7.",
          "The real cost is elsewhere: converting dollars into USDC at the start, and USDC into local currency at the end.",
          "Visa, Mastercard and Stripe now use USDC to settle some payments.",
        ],
        body: [
          { h2: "The problem with traditional transfers" },
          { p: "An international wire often goes through several intermediary banks, each taking its cut and its time. According to the World Bank database, the global average cost of sending the equivalent of $200 was **6.49%** in the first quarter of 2025, well above the international target of 3% set for 2030." },

          { h2: "What a stablecoin changes" },
          { table: {
            head: ["", "Traditional international wire", "USDC transfer"],
            rows: [
              ["Time", "1 to 5 business days", "Seconds to minutes"],
              ["Availability", "Business hours and days", "24/7"],
              ["Fee for the transfer itself", "Often tens of dollars", "A few cents"],
              ["Traceability", "Depends on the banks", "A public link to the transaction"],
            ],
          } },

          { h2: "The real cost: getting in and out" },
          { p: "The blockchain transfer is almost free. What costs money are the two conversions:" },
          { steps: [
            "**At the start**: converting Canadian dollars into USDC. At Ooble, the price shown includes everything, with a 2% margin.",
            "**The transfer**: a few cents in network fees.",
            "**At the end**: the recipient converts the USDC into local currency on a platform in their country, with its own fees and rate.",
          ] },
          { p: "A Bank of Italy study found that the total cost of a stablecoin transfer ranged from 0.3% to nearly 9% depending on the country, mostly due to these conversions. So a stablecoin isn't always cheaper: compare the end-to-end cost." },

          { h2: "The big payment networks are getting on board" },
          { ul: [
            "**Visa** has settled transactions in USDC in the US since December 2025; the annualized volume was about $3.5 billion.",
            "**Mastercard** opened USDC and EURC settlement in 2025, then expanded it in 2026.",
            "**Stripe** bought Bridge, a stablecoin infrastructure company, for about $1.1 billion (announced October 2024, closed February 2025).",
          ] },
          { p: "For users these changes are often invisible: you pay by card as usual, but settlement between businesses runs on the blockchain." },

          { h2: "What to check before sending" },
          { ul: [
            "Does the recipient have a **wallet**, and do they know which **network** they want to receive on?",
            "Can they **convert** USDC into local currency easily, and at what price?",
            "Do their country's rules allow holding and exchanging stablecoins?",
            "Is the address **copy-pasted** and checked? A mistake can't be undone.",
          ] },
          { tip: "Send a small test amount the first time, then send the rest once it has arrived." },
          { note: "At Ooble, purchased USDC goes to a wallet in your name. All transactions are subject to the checks required by Canadian law." },
        ],
        faq: [
          { q: "Can I send USDC straight to a relative's wallet?", a: "Once the USDC is in your own wallet, you can send it to anyone. At Ooble, the purchase itself must be delivered to a wallet that belongs to you." },
          { q: "Does the recipient pay fees?", a: "Not to receive. They'll pay to convert the USDC into local currency, and to move it later (network fees)." },
          { q: "Which network should I use to send abroad?", a: "The one the recipient and their platform accept. Solana, Polygon, BNB Chain and Avalanche all have very low fees. See [Which network to choose](/apprendre/quel-reseau-choisir-usdc)." },
        ],
      },
    },
  },
];
