import { D, F, type ArticleDraft } from "./shared";

/* Sécurité : légalité, arnaques, erreurs d'adresse. */

export const SAFETY: ArticleDraft[] = [
  /* ------------------------------------------------------------------ */
  {
    slug: "crypto-legal-canada",
    topic: "safety",
    published: D,
    updated: D,
    related: ["acheter-usdc-quebec", "arnaques-crypto", "acheter-usdc-canada"],
    copy: {
      fr: {
        title: "Acheter de la crypto au Canada : est-ce légal ?",
        seoTitle: "Acheter de la crypto au Canada : est-ce légal ?",
        description: "Oui, acheter de la crypto est légal au Canada. Qui encadre quoi (CANAFE, autorités en valeurs mobilières, Revenu Québec), pourquoi on vérifie votre identité, les impôts, et comment vérifier une plateforme.",
        lead: "Oui : au Canada, il est légal d'acheter, de détenir et de vendre des cryptomonnaies. En revanche, les entreprises qui les échangent contre des dollars doivent respecter des règles précises, et vous aussi avez quelques obligations, notamment fiscales. Les connaître aide à choisir une plateforme sérieuse et à éviter les mauvaises surprises.",
        summary: [
          "Acheter, détenir et vendre des cryptomonnaies est légal au Canada.",
          "Les entreprises qui échangent des cryptos contre des dollars doivent être inscrites auprès du CANAFE et vérifier l'identité de leurs clients.",
          "Au Québec, elles doivent aussi détenir un permis de Revenu Québec.",
          "Un gain sur une cryptomonnaie peut être imposable : gardez une trace de chaque opération.",
        ],
        body: [
          { h2: "Qui encadre quoi" },
          { table: {
            head: ["Organisme", "Rôle"],
            rows: [
              ["CANAFE", "Lutte contre le blanchiment d'argent : inscription des entreprises de services monétaires, vérification d'identité, dossiers, déclarations"],
              ["Autorités en valeurs mobilières (au Québec, l'AMF)", "Plateformes qui conservent les cryptos de leurs clients ou offrent des produits de placement"],
              ["Revenu Québec", "Permis des entreprises de services monétaires au Québec"],
              ["Agence du revenu du Canada et Revenu Québec", "Impôt sur les gains réalisés"],
            ],
          } },

          { h2: "Ce que la loi exige des plateformes" },
          { p: "Les entreprises qui échangent des cryptomonnaies contre des dollars sont des **entreprises de services monétaires**. Elles doivent notamment :" },
          { ul: [
            "s'inscrire auprès du CANAFE (Centre d'analyse des opérations et déclarations financières du Canada) ;",
            "vérifier l'identité de leurs clients avant toute opération ;",
            "conserver les dossiers exigés pendant au moins cinq ans ;",
            "déclarer certaines opérations, par exemple les opérations en monnaie virtuelle de 10 000 $ ou plus, et les opérations douteuses ;",
            "avoir un programme de conformité, avec un responsable désigné.",
          ] },
          { p: "C'est pour cela que toute plateforme sérieuse vous demande une pièce d'identité avant votre premier achat. Une plateforme qui ne demande rien doit vous mettre en garde." },

          { h2: "Pourquoi on vérifie votre identité" },
          { p: "La vérification d'identité protège tout le monde : elle empêche qu'un fraudeur utilise votre nom, qu'un voleur revende des fonds volés, ou qu'une victime d'arnaque soit poussée à payer pour quelqu'un d'autre. C'est aussi pour cela que le paiement doit venir d'un compte bancaire à votre nom." },
          { p: "Chez Ooble, vos documents servent uniquement à la conformité. Oli, l'assistant d'Ooble, prépare chaque dossier, et c'est toujours une personne de l'équipe qui décide." },

          { h2: "Au Québec" },
          { p: "Au Québec, les entreprises de services monétaires doivent aussi détenir un permis de Revenu Québec, en vertu de la Loi sur les entreprises de services monétaires. Ce permis exige notamment la vérification des dirigeants et la tenue de registres." },

          { h2: "Comment vérifier une plateforme" },
          { steps: [
            "Cherchez son numéro d'inscription au CANAFE sur son site.",
            "Vérifiez ce numéro dans le registre public des entreprises de services monétaires du CANAFE.",
            "Au Québec, vérifiez aussi son permis auprès de Revenu Québec.",
            "Comparez le nom, l'adresse et le site affichés dans le registre avec ceux de la plateforme.",
          ] },
          { tip: "Méfiez-vous des sites qui copient le nom d'une entreprise inscrite : l'adresse du site affichée dans le registre est la bonne." },

          { h2: "Ooble" },
          { p: `${F.fr.canafe} ${F.fr.custody}` },

          { h2: "Et les impôts ?" },
          { p: "L'Agence du revenu du Canada traite généralement les cryptomonnaies comme une marchandise. Vendre ou échanger une cryptomonnaie peut donc produire un gain ou une perte à déclarer. Selon votre situation, ce gain est traité comme un gain en capital ou comme un revenu d'entreprise." },
          { p: "Avec l'USDC, la variation vient surtout du taux de change USD/CAD : elle est en général faible, mais pas nulle. Pour chaque opération, gardez :" },
          { ul: [
            "la date ;",
            "le montant en USDC ;",
            "la valeur en dollars canadiens au moment de l'opération ;",
            "les frais payés.",
          ] },
          { p: "Vos courriels de confirmation Ooble et l'historique de votre compte contiennent ces informations. Au besoin, parlez-en à un fiscaliste." },
        ],
        faq: [
          { q: "Est-il légal d'acheter de la crypto au Canada ?", a: "Oui. Acheter, détenir et vendre des cryptomonnaies est légal au Canada. Les plateformes qui les échangent contre des dollars doivent être inscrites auprès du CANAFE." },
          { q: "Pourquoi faut-il vérifier son identité ?", a: "Parce que la loi oblige les entreprises de services monétaires à connaître leurs clients avant toute opération. C'est aussi une protection contre l'usurpation d'identité et la fraude." },
          { q: "Ooble est-elle inscrite auprès du CANAFE ?", a: "Oui, sous le numéro N300001729. Au Québec, Ooble détient aussi le permis d'entreprise de services monétaires n° 23187 de Revenu Québec." },
          { q: "Les gains en crypto sont-ils imposables ?", a: "Ils peuvent l'être. Selon votre situation, un gain est traité comme un gain en capital ou comme un revenu d'entreprise. Gardez une trace de chaque opération." },
        ],
      },
      en: {
        title: "Is It Legal to Buy Crypto in Canada?",
        seoTitle: "Is It Legal to Buy Crypto in Canada?",
        description: "Yes, buying crypto is legal in Canada. Who regulates what (FINTRAC, securities regulators, Revenu Québec), why your identity is checked, taxes, and how to check a platform.",
        lead: "Yes: in Canada it's legal to buy, hold and sell cryptocurrencies. Businesses that exchange them for dollars, however, must follow specific rules, and you have a few obligations too, mostly about taxes. Knowing them helps you pick a trustworthy platform and avoid surprises.",
        summary: [
          "Buying, holding and selling cryptocurrencies is legal in Canada.",
          "Businesses that exchange crypto for dollars must be registered with FINTRAC and verify their customers' identity.",
          "In Quebec, they must also hold a Revenu Québec licence.",
          "A gain on crypto can be taxable: keep a record of every transaction.",
        ],
        body: [
          { h2: "Who regulates what" },
          { table: {
            head: ["Body", "Role"],
            rows: [
              ["FINTRAC", "Anti-money laundering: registration of money services businesses, identity checks, records, reports"],
              ["Securities regulators (in Quebec, the AMF)", "Platforms that hold customers' crypto or offer investment products"],
              ["Revenu Québec", "Licensing of money services businesses in Quebec"],
              ["Canada Revenue Agency and Revenu Québec", "Tax on gains"],
            ],
          } },

          { h2: "What the law requires from platforms" },
          { p: "Businesses that exchange cryptocurrencies for dollars are **money services businesses**. Among other things, they must:" },
          { ul: [
            "register with FINTRAC (the Financial Transactions and Reports Analysis Centre of Canada);",
            "verify their customers' identity before any transaction;",
            "keep the required records for at least five years;",
            "report certain transactions, for example virtual currency transactions of $10,000 or more, and suspicious transactions;",
            "run a compliance program with a designated officer.",
          ] },
          { p: "That's why every serious platform asks for ID before your first purchase. A platform that asks for nothing should make you wary." },

          { h2: "Why your identity is checked" },
          { p: "Identity checks protect everyone: they stop a scammer from using your name, a thief from cashing out stolen funds, or a scam victim from being pushed to pay on someone else's behalf. That's also why payment must come from a bank account in your name." },
          { p: "At Ooble, your documents are used solely for compliance. Oli, Ooble's assistant, prepares each file, and a person on the team always makes the decision." },

          { h2: "In Quebec" },
          { p: "In Quebec, money services businesses must also hold a licence from Revenu Québec, under the Money-Services Businesses Act. The licence requires, among other things, vetting the directors and keeping registers." },

          { h2: "How to check a platform" },
          { steps: [
            "Look for its FINTRAC registration number on its website.",
            "Check that number in FINTRAC's public registry of money services businesses.",
            "In Quebec, also check its licence with Revenu Québec.",
            "Compare the name, address and website listed in the registry with the platform's.",
          ] },
          { tip: "Watch out for sites that copy a registered company's name: the website listed in the registry is the real one." },

          { h2: "Ooble" },
          { p: `${F.en.canafe} ${F.en.custody}` },

          { h2: "What about taxes?" },
          { p: "The Canada Revenue Agency generally treats cryptocurrency as a commodity. Selling or exchanging crypto can therefore produce a gain or loss to report. Depending on your situation, the gain is treated as a capital gain or as business income." },
          { p: "With USDC, any change mostly comes from the USD/CAD exchange rate: usually small, but not zero. For each transaction, keep:" },
          { ul: [
            "the date;",
            "the USDC amount;",
            "the value in Canadian dollars at the time;",
            "the fees paid.",
          ] },
          { p: "Your Ooble confirmation emails and account history contain this information. If needed, talk to a tax professional." },
        ],
        faq: [
          { q: "Is it legal to buy crypto in Canada?", a: "Yes. Buying, holding and selling cryptocurrencies is legal in Canada. Platforms that exchange them for dollars must be registered with FINTRAC." },
          { q: "Why do I have to verify my identity?", a: "Because the law requires money services businesses to know their customers before any transaction. It also protects against identity theft and fraud." },
          { q: "Is Ooble registered with FINTRAC?", a: "Yes, under number N300001729. In Quebec, Ooble also holds money services business licence no. 23187 from Revenu Québec." },
          { q: "Are crypto gains taxable?", a: "They can be. Depending on your situation, a gain is treated as a capital gain or as business income. Keep a record of every transaction." },
        ],
      },
    },
  },
  /* ------------------------------------------------------------------ */
  {
    slug: "arnaques-crypto",
    topic: "safety",
    published: D,
    updated: D,
    related: ["crypto-legal-canada", "adresse-wallet-erreurs", "acheter-crypto-interac"],
    copy: {
      fr: {
        title: "Arnaques crypto : comment les reconnaître",
        seoTitle: "Arnaques crypto au Canada : les signes à reconnaître",
        description: "Faux placements, fausse romance, faux support, fausse administration, faux emplois : les arnaques crypto les plus courantes au Canada, les signes qui ne trompent pas et quoi faire si vous êtes victime.",
        lead: "Les fraudeurs aiment la crypto parce qu'un envoi ne s'annule pas. Heureusement, les arnaques suivent presque toujours les mêmes scénarios. Apprendre à les reconnaître, c'est la meilleure protection, pour vous comme pour vos proches.",
        summary: [
          "Personne n'a besoin de votre phrase secrète pour vous aider. Celui qui la demande est un fraudeur.",
          "Aucune administration ne se fait payer en cryptomonnaie.",
          "Un rendement garanti, l'urgence et un inconnu qui vous guide sont des signaux d'alarme.",
          "N'achetez que pour vous, vers un wallet qui vous appartient.",
        ],
        body: [
          { h2: "Les cinq scénarios les plus courants" },
          { h3: "1. Le faux placement" },
          { p: "Une publicité, un message ou un « mentor » vous présente une plateforme qui fait des rendements extraordinaires. Au début, vous voyez vos gains grimper sur le site ; quand vous voulez retirer, on vous demande des « frais » ou des « impôts » à payer d'abord. L'argent n'a jamais été placé." },
          { h3: "2. La fausse romance" },
          { p: "Quelqu'un rencontré sur un site de rencontre ou un réseau social gagne votre confiance pendant des semaines, puis vous parle d'un placement en crypto qui lui réussit, ou d'une urgence qui l'empêche de payer un billet d'avion. Ce scénario mêle souvent romance et faux placement." },
          { h3: "3. Le faux support" },
          { p: "Après une question posée en ligne, un « agent » vous écrit en privé pour vous aider. Tôt ou tard, il vous demande votre phrase secrète, un code reçu par courriel, ou de « vérifier » votre wallet sur un site qui le videra." },
          { h3: "4. La fausse administration" },
          { p: "Un appel de la « police », de l'« ARC » ou d'un « service des douanes » vous menace d'une amende ou d'une arrestation, et vous demande de payer en crypto, souvent via un guichet automatique de cryptomonnaies. Aucune administration ne fonctionne ainsi." },
          { h3: "5. Le faux emploi" },
          { p: "On vous propose un travail simple et bien payé (« noter des produits », « valider des tâches »), mais pour débloquer votre salaire, il faut d'abord déposer de la crypto. Les montants demandés augmentent à chaque étape." },

          { h2: "Les signes qui ne trompent pas" },
          { ul: [
            "**On vous demande votre phrase secrète** (ou phrase de récupération, ou clé privée). Celui qui l'a peut vider votre wallet.",
            "**On vous promet un rendement garanti**, sans risque, ou de « doubler » votre argent.",
            "**On vous presse** : « l'offre finit ce soir », « votre compte sera bloqué », « payez maintenant ».",
            "**On vous demande de payer en crypto** une amende, des impôts, un colis ou des frais de « déblocage ».",
            "**Un inconnu vous guide** pas à pas pour acheter de la crypto et l'envoyer à une adresse qu'il vous donne.",
            "**On vous demande de garder le secret**, de ne pas en parler à votre banque ou à vos proches.",
          ] },

          { h2: "Les bons réflexes" },
          { steps: [
            "N'achetez que pour vous, vers un wallet qui vous appartient.",
            "Ne partagez jamais votre phrase secrète, ni un code reçu par courriel ou par texto.",
            "Prenez le temps : une vraie offre ne disparaît pas en dix minutes.",
            "Raccrochez et rappelez vous-même l'organisme, au numéro officiel trouvé sur son site.",
            "En cas de doute, arrêtez tout et parlez-en à quelqu'un de confiance, ou écrivez-nous.",
          ] },

          { h2: "Ce qu'Ooble ne vous demandera jamais" },
          { p: "Personne chez Ooble ne vous demandera votre mot de passe, un code reçu par courriel, votre phrase de récupération ou la clé privée de votre wallet. Nos courriels viennent uniquement d'adresses @ooble.ca. Ooble ne vous demandera jamais non plus d'envoyer vos USDC à quelqu'un d'autre." },

          { h2: "Si vous pensez être victime" },
          { steps: [
            "Arrêtez tout envoi, même si on vous promet de tout rembourser contre un dernier paiement.",
            "Contactez votre banque.",
            "Signalez la fraude au Centre antifraude du Canada (1-888-495-8501) et à la police.",
            "Si un ordre Ooble est en cause, écrivez-nous avec sa référence.",
          ] },
          { note: "Méfiez-vous des « services de récupération » qui promettent de retrouver votre argent contre paiement : c'est souvent une seconde arnaque visant les victimes de la première." },

          { h2: "Protéger un proche" },
          { p: "Les personnes âgées et les personnes isolées sont souvent ciblées. Si un proche vous parle d'un placement miracle, d'un nouvel ami en ligne qui s'y connaît en crypto, ou d'un paiement urgent à faire, prenez le temps d'en parler avec lui, sans jugement. Partager cet article peut suffire à faire réfléchir." },
        ],
        faq: [
          { q: "Quelqu'un me demande ma phrase secrète pour m'aider : est-ce normal ?", a: "Non, jamais. Votre phrase secrète donne accès à tout votre wallet. Refusez et coupez le contact." },
          { q: "Peut-on payer une amende ou des impôts en crypto ?", a: "Non. Aucune administration canadienne ne se fait payer en cryptomonnaie. Une telle demande est une fraude." },
          { q: "Ooble peut-elle me contacter pour un code ?", a: "Non. Ooble ne vous demandera jamais un mot de passe, un code reçu par courriel ou votre phrase de récupération." },
          { q: "Où signaler une arnaque crypto au Canada ?", a: "Au Centre antifraude du Canada (1-888-495-8501), à la police et à votre banque. Si un ordre Ooble est en cause, écrivez-nous aussi." },
        ],
      },
      en: {
        title: "Crypto Scams: How to Spot Them",
        seoTitle: "Crypto Scams in Canada: the Signs to Spot",
        description: "Fake investments, romance scams, fake support, fake government agents, fake jobs: the most common crypto scams in Canada, the telltale signs, and what to do if you've been scammed.",
        lead: "Scammers love crypto because a transfer can't be reversed. Fortunately, scams almost always follow the same scripts. Learning to recognize them is the best protection, for you and for the people around you.",
        summary: [
          "Nobody needs your secret phrase to help you. Whoever asks for it is a scammer.",
          "No government agency takes payment in cryptocurrency.",
          "Guaranteed returns, urgency and a stranger guiding you are red flags.",
          "Only buy for yourself, to a wallet you own.",
        ],
        body: [
          { h2: "The five most common scripts" },
          { h3: "1. The fake investment" },
          { p: "An ad, a message or a “mentor” shows you a platform with extraordinary returns. At first you see your gains climb on the site; when you try to withdraw, you're asked to pay “fees” or “taxes” first. The money was never invested." },
          { h3: "2. The romance scam" },
          { p: "Someone you met on a dating site or social media wins your trust over weeks, then tells you about a crypto investment that's working for them, or an emergency that stops them from paying for a plane ticket. This script often mixes romance and fake investment." },
          { h3: "3. The fake support agent" },
          { p: "After you ask a question online, an “agent” messages you privately to help. Sooner or later they ask for your secret phrase, a code you received by email, or to “verify” your wallet on a site that will drain it." },
          { h3: "4. The fake government agent" },
          { p: "A call from the “police”, the “CRA” or “customs” threatens you with a fine or arrest and asks you to pay in crypto, often through a crypto ATM. No government agency works this way." },
          { h3: "5. The fake job" },
          { p: "You're offered simple, well-paid work (“rating products”, “completing tasks”), but to unlock your pay you must first deposit crypto. The amounts grow at every step." },

          { h2: "The telltale signs" },
          { ul: [
            "**You're asked for your secret phrase** (recovery phrase, seed or private key). Whoever has it can empty your wallet.",
            "**You're promised guaranteed returns**, no risk, or to “double” your money.",
            "**You're rushed**: “offer ends tonight”, “your account will be locked”, “pay now”.",
            "**You're asked to pay in crypto** for a fine, taxes, a parcel or “release” fees.",
            "**A stranger walks you through** buying crypto and sending it to an address they give you.",
            "**You're told to keep it secret**, not to tell your bank or family.",
          ] },

          { h2: "The right reflexes" },
          { steps: [
            "Only buy for yourself, to a wallet you own.",
            "Never share your secret phrase, or a code received by email or text.",
            "Take your time: a real offer doesn't vanish in ten minutes.",
            "Hang up and call the organization back yourself, at the official number from its website.",
            "When in doubt, stop and talk to someone you trust, or write to us.",
          ] },

          { h2: "What Ooble will never ask you" },
          { p: "No one at Ooble will ever ask for your password, a code received by email, your recovery phrase or your wallet's private key. Our emails only come from @ooble.ca addresses. Ooble will also never ask you to send your USDC to someone else." },

          { h2: "If you think you've been scammed" },
          { steps: [
            "Stop sending anything, even if you're promised a full refund for one last payment.",
            "Contact your bank.",
            "Report the fraud to the Canadian Anti-Fraud Centre (1-888-495-8501) and the police.",
            "If an Ooble order is involved, write to us with its reference.",
          ] },
          { note: "Beware of “recovery services” promising to get your money back for a fee: they're often a second scam targeting victims of the first." },

          { h2: "Protecting someone close to you" },
          { p: "Older and isolated people are often targeted. If someone close to you mentions a miracle investment, a new online friend who knows crypto, or an urgent payment, take the time to talk it through with them, without judgment. Sharing this article can be enough to make them pause." },
        ],
        faq: [
          { q: "Someone is asking for my secret phrase to help me: is that normal?", a: "No, never. Your secret phrase gives access to your whole wallet. Refuse and cut contact." },
          { q: "Can a fine or taxes be paid in crypto?", a: "No. No Canadian government agency takes payment in cryptocurrency. Such a request is a scam." },
          { q: "Can Ooble contact me for a code?", a: "No. Ooble will never ask for a password, a code received by email or your recovery phrase." },
          { q: "Where do I report a crypto scam in Canada?", a: "To the Canadian Anti-Fraud Centre (1-888-495-8501), the police and your bank. If an Ooble order is involved, write to us too." },
        ],
      },
    },
  },
  /* ------------------------------------------------------------------ */
  {
    slug: "adresse-wallet-erreurs",
    topic: "safety",
    published: D,
    updated: D,
    related: ["quel-reseau-choisir-usdc", "arnaques-crypto", "acheter-usdc-canada"],
    copy: {
      fr: {
        title: "Adresse de wallet : les erreurs qui coûtent cher",
        seoTitle: "Adresse de wallet crypto : les erreurs à éviter",
        description: "Taper l'adresse, se tromper de réseau, copier une adresse modifiée, piocher dans l'historique, coller l'adresse d'un contrat : les erreurs d'adresse crypto les plus courantes et la liste de vérification pour les éviter.",
        lead: "Une transaction sur la blockchain ne s'annule pas. Une seule erreur d'adresse, et les fonds peuvent être perdus. La bonne nouvelle : quelques réflexes suffisent à l'éviter, et ils prennent moins d'une minute.",
        summary: [
          "Une adresse se copie depuis l'écran « Recevoir » de votre wallet, jamais à la main ni depuis l'historique.",
          "Le réseau choisi doit être celui de l'adresse.",
          "Après avoir collé, comparez les 4 premiers et les 4 derniers caractères.",
          "La première fois, faites un petit ordre test.",
        ],
        body: [
          { h2: "Une adresse, c'est quoi ?" },
          { p: "Une adresse de wallet est l'équivalent d'un numéro de compte : on peut la partager sans risque, c'est elle qu'on donne pour recevoir des fonds. À ne pas confondre avec la **phrase secrète** ou la **clé privée**, qui donnent accès à vos fonds et ne se partagent jamais." },
          { p: "Comme une adresse est une longue suite de caractères sans signification, une erreur ne se voit pas au premier coup d'œil. D'où l'importance des réflexes qui suivent." },

          { h2: "1. Taper l'adresse à la main" },
          { p: "Une adresse fait des dizaines de caractères : une faute de frappe est vite arrivée, et sur une adresse 0x, une faute peut donner une autre adresse valide. Copiez-la toujours depuis l'écran « Recevoir » de votre wallet, puis collez-la." },

          { h2: "2. Se tromper de réseau" },
          { p: "Une adresse en 0x existe sur BNB Chain, Polygon et Avalanche. Si vous choisissez le mauvais réseau, vos USDC n'arrivent pas là où votre wallet regarde. Lisez [Quel réseau choisir](/apprendre/quel-reseau-choisir-usdc)." },

          { h2: "3. Ne pas vérifier l'adresse collée" },
          { p: "Certains logiciels malveillants surveillent le presse-papiers et remplacent l'adresse copiée par celle d'un fraudeur. Après avoir collé, comparez les 4 premiers et les 4 derniers caractères avec ceux affichés dans votre wallet." },

          { h2: "4. Copier une adresse depuis l'historique" },
          { p: "Des fraudeurs envoient de minuscules transactions depuis des adresses qui **ressemblent** à celles que vous utilisez (mêmes premiers et derniers caractères). Elles apparaissent dans votre historique, et il suffit de copier la mauvaise ligne. C'est ce qu'on appelle l'« empoisonnement d'adresse »." },
          { tip: "Ne copiez jamais une adresse depuis votre historique de transactions. Revenez toujours à la source : l'écran « Recevoir » de votre wallet, ou l'adresse donnée directement par votre destinataire." },

          { h2: "5. Coller l'adresse d'un contrat" },
          { p: "L'adresse du jeton USDC (son contrat) n'est pas une adresse de réception. Des fonds envoyés à un contrat sont en général perdus. Votre adresse personnelle se trouve dans l'écran « Recevoir », pas dans les détails du jeton." },

          { h2: "6. Envoyer vers une adresse qui ne vous appartient pas" },
          { p: "Chez Ooble, vous achetez pour vous, vers un wallet qui vous appartient. N'utilisez pas une adresse fournie par un inconnu qui « vous aide » : c'est le scénario classique des [arnaques crypto](/apprendre/arnaques-crypto)." },

          { h2: "La liste de vérification avant de valider" },
          { steps: [
            "L'adresse vient de l'écran « Recevoir » de mon wallet (ou directement de mon destinataire).",
            "Le réseau choisi est celui de cette adresse.",
            "Les 4 premiers et les 4 derniers caractères correspondent.",
            "Le wallet m'appartient, et j'ai noté sa phrase secrète sur papier.",
          ] },

          { h2: "Le réflexe du petit montant" },
          { p: "La première fois que vous utilisez une adresse, faites d'abord un petit ordre (100 $ minimum chez Ooble), vérifiez la réception dans votre wallet, puis envoyez le reste. Quelques minutes de plus valent mieux qu'une erreur définitive." },
        ],
        faq: [
          { q: "Peut-on annuler un envoi vers la mauvaise adresse ?", a: "Non. Une transaction blockchain confirmée ne s'annule pas. C'est pour cela qu'il faut vérifier l'adresse et le réseau avant de valider." },
          { q: "Comment vérifier une adresse rapidement ?", a: "Comparez les 4 premiers et les 4 derniers caractères de l'adresse collée avec ceux affichés dans votre wallet." },
          { q: "Est-ce risqué de partager son adresse ?", a: "Non. Une adresse sert à recevoir des fonds ; ce qu'il ne faut jamais partager, c'est la phrase secrète ou la clé privée." },
        ],
      },
      en: {
        title: "Wallet Addresses: Costly Mistakes to Avoid",
        seoTitle: "Crypto Wallet Address: Mistakes to Avoid",
        description: "Typing the address, picking the wrong network, pasting a swapped address, copying from history, pasting a contract address: the most common crypto address mistakes and a checklist to avoid them.",
        lead: "A blockchain transaction can't be reversed. A single address mistake and the funds can be lost. The good news: a few reflexes are enough to avoid it, and they take less than a minute.",
        summary: [
          "Copy an address from your wallet's “Receive” screen, never by hand or from your history.",
          "The network you choose must match the address.",
          "After pasting, compare the first 4 and last 4 characters.",
          "The first time, place a small test order.",
        ],
        body: [
          { h2: "What is an address?" },
          { p: "A wallet address is like an account number: it's safe to share, and it's what you give to receive funds. Don't confuse it with the **secret phrase** or **private key**, which give access to your funds and are never shared." },
          { p: "Because an address is a long string of meaningless characters, a mistake doesn't show at first glance. Hence the reflexes below." },

          { h2: "1. Typing the address by hand" },
          { p: "An address is dozens of characters long: a typo happens fast, and on a 0x address a typo can produce another valid address. Always copy it from your wallet's “Receive” screen, then paste it." },

          { h2: "2. Picking the wrong network" },
          { p: "A 0x address exists on BNB Chain, Polygon and Avalanche. If you pick the wrong network, your USDC doesn't land where your wallet is looking. Read [Which network to choose](/apprendre/quel-reseau-choisir-usdc)." },

          { h2: "3. Not checking the pasted address" },
          { p: "Some malware watches the clipboard and swaps the copied address for a scammer's. After pasting, compare the first 4 and last 4 characters with the ones shown in your wallet." },

          { h2: "4. Copying an address from your history" },
          { p: "Scammers send tiny transactions from addresses that **look like** ones you use (same first and last characters). They show up in your history, and all it takes is copying the wrong line. This is called “address poisoning”." },
          { tip: "Never copy an address from your transaction history. Always go back to the source: your wallet's “Receive” screen, or the address given directly by your recipient." },

          { h2: "5. Pasting a contract address" },
          { p: "The USDC token's address (its contract) isn't a receiving address. Funds sent to a contract are usually lost. Your personal address is on the “Receive” screen, not in the token's details." },

          { h2: "6. Sending to an address that isn't yours" },
          { p: "At Ooble, you buy for yourself, to a wallet you own. Don't use an address given by a stranger who is “helping” you: it's the classic [crypto scam](/apprendre/arnaques-crypto) scenario." },

          { h2: "The checklist before confirming" },
          { steps: [
            "The address comes from my wallet's “Receive” screen (or directly from my recipient).",
            "The network I chose matches that address.",
            "The first 4 and last 4 characters match.",
            "The wallet is mine, and I've written its secret phrase on paper.",
          ] },

          { h2: "The small-amount reflex" },
          { p: "The first time you use an address, place a small order first ($100 minimum at Ooble), check it arrived in your wallet, then send the rest. A few extra minutes beat a permanent mistake." },
        ],
        faq: [
          { q: "Can a transfer to the wrong address be cancelled?", a: "No. A confirmed blockchain transaction can't be reversed. That's why you check the address and network before confirming." },
          { q: "How do I check an address quickly?", a: "Compare the first 4 and last 4 characters of the pasted address with the ones shown in your wallet." },
          { q: "Is it risky to share my address?", a: "No. An address is for receiving funds; what you must never share is your secret phrase or private key." },
        ],
      },
    },
  },
];
