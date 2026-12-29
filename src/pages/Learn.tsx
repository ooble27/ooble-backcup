import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useLang } from "@/lib/i18n";
import { ARTICLES, ARTICLE_TOPICS, articleImage, type ArticleTopic } from "@/lib/articles";
import { HELP_COLORS } from "@/lib/faq";

/* « Apprendre » : tous les articles, regroupés par thème. */

const Wrap = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`mx-auto max-w-[1200px] px-6 sm:px-10 ${className}`}>{children}</div>
);

const TOPIC_COLOR: Record<ArticleTopic, string> = { buy: HELP_COLORS.sun, learn: HELP_COLORS.mint, chain: HELP_COLORS.sage, wallets: "#c9b8ff", networks: HELP_COLORS.peach, safety: HELP_COLORS.coral };
const ORDER: ArticleTopic[] = ["buy", "learn", "chain", "wallets", "networks", "safety"];

const Learn = () => {
  const [lang] = useLang();
  const fr = lang === "fr";
  const [first, ...rest] = ARTICLES;

  return (
    <div className="ink-neutral app-type min-h-screen bg-background tracking-[-0.015em]">
      <Header />
      <main>
        <Wrap className="pb-10 pt-20 lg:pt-24">
          <p className="animate-up text-[12px] uppercase tracking-[0.16em] text-muted-foreground">{fr ? "Apprendre" : "Learn"}</p>
          <h1 className="animate-up mt-6 max-w-[900px] font-display text-[2.6rem] font-semibold leading-[0.98] tracking-[-0.055em] [animation-delay:80ms] sm:text-[4rem] lg:text-[5rem]">
            {fr ? "Tout comprendre sur la crypto" : "Understand crypto"}
            <span style={{ color: HELP_COLORS.coral }}>.</span>
          </h1>
          <p className="animate-up mt-6 max-w-[560px] text-[16px] leading-[1.7] text-muted-foreground [animation-delay:140ms]">
            {fr
              ? "La blockchain, Bitcoin, Ethereum, les Layer 2, les wallets, l'USDC et la sécurité : des guides clairs et vérifiés, écrits par l'équipe Ooble."
              : "Blockchain, Bitcoin, Ethereum, layer 2s, wallets, USDC and safety: clear, fact-checked guides written by the Ooble team."}
          </p>
        </Wrap>

        <Wrap>
          <Link to={`/apprendre/${first.slug}`} className="group grid items-center gap-8 rounded-[32px] p-6 text-[#14110f] sm:p-10 lg:grid-cols-[1fr_1.1fr]" style={{ background: HELP_COLORS.sun }}>
            <div className="order-2 lg:order-1">
              <p className="text-[12px] uppercase tracking-[0.16em]">{fr ? "Pour commencer" : "Start here"} · {first.minutes} min</p>
              <p className="mt-5 font-display text-[2rem] font-semibold leading-[1.02] tracking-[-0.05em] sm:text-[2.8rem]">{first.copy[lang].title}</p>
              <p className="mt-5 max-w-[460px] text-[15.5px] leading-[1.65]">{first.copy[lang].description}</p>
              <span className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-[#14110f] px-6 text-[15px] font-medium text-white">
                {fr ? "Lire le guide" : "Read the guide"} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" strokeWidth={2} />
              </span>
            </div>
            <img
              src={articleImage(first.slug, lang)}
              srcSet={`${articleImage(first.slug, lang, "card")} 800w, ${articleImage(first.slug, lang)} 1600w`}
              sizes="(min-width: 1024px) 560px, 100vw"
              width={1600}
              height={840}
              alt={first.copy[lang].title}
              fetchPriority="high"
              className="order-1 aspect-[40/21] w-full rounded-[22px] object-cover ring-1 ring-black/10 lg:order-2"
            />
          </Link>
        </Wrap>

        {ORDER.map((topic) => {
          const list = rest.filter((a) => a.topic === topic);
          if (!list.length) return null;
          return (
            <section key={topic}>
              <Wrap className="pt-12 sm:pt-16 lg:pt-20">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
                  <h2 className="flex items-center gap-3 font-display text-[1.6rem] font-semibold tracking-[-0.04em] sm:text-[2rem]">
                    <span className="h-4 w-4 rounded-full" style={{ background: TOPIC_COLOR[topic] }} aria-hidden />
                    {ARTICLE_TOPICS[topic][lang]}
                  </h2>
                  <span className="shrink-0 pl-7 text-[13px] text-muted-foreground sm:pb-1 sm:pl-0">
                    {list.length} guide{list.length > 1 ? "s" : ""}
                    {list.length > 1 && <span className="md:hidden"> · {fr ? "glissez" : "swipe"} →</span>}
                  </span>
                </div>
                {/* Téléphone : une rangée qui défile au doigt (la carte suivante dépasse) ; tablette et ordinateur : grille. */}
                <div className="-mx-6 mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain scroll-px-6 px-6 pb-1 sm:-mx-10 sm:scroll-px-10 sm:px-10 md:mx-0 md:grid md:snap-none md:grid-cols-2 md:overflow-visible md:px-0 lg:grid-cols-3">
                  {list.map((a) => (
                    <Link key={a.slug} to={`/apprendre/${a.slug}`} className="group flex w-[82%] max-w-[340px] shrink-0 snap-start flex-col overflow-hidden rounded-[24px] border transition-colors hover:border-foreground/40 md:w-auto md:max-w-none">
                      <img src={articleImage(a.slug, lang, "card")} width={800} height={420} alt="" loading="lazy" className="aspect-[40/21] w-full object-cover" />
                      <div className="flex flex-1 flex-col p-6">
                      <span className="font-display text-[1.35rem] font-semibold leading-[1.15] tracking-[-0.035em]">{a.copy[lang].title}</span>
                      <span className="mt-3 line-clamp-3 text-[14.5px] leading-[1.6] text-muted-foreground">{a.copy[lang].description}</span>
                      <span className="mt-auto flex items-center justify-between pt-6 text-[14px]">
                        <span className="text-muted-foreground">{a.minutes} min</span>
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" strokeWidth={1.8} />
                      </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </Wrap>
            </section>
          );
        })}
        <div className="h-16" />
      </main>
      <Footer />
    </div>
  );
};

export default Learn;
