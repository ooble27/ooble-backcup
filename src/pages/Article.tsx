import { Link, Navigate, useParams } from "react-router-dom";
import { AlertTriangle, ArrowLeft, ArrowRight, Lightbulb } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import RichText from "@/components/learn/RichText";
import { useLang } from "@/lib/i18n";
import { ARTICLE_TOPICS, anchor, articleBySlug, articleImage, articleVideo, hasVideo, type Block } from "@/lib/articles";
import { HELP_COLORS } from "@/lib/faq";

/* Un article de la rubrique « Apprendre » : lecture en une colonne,
   questions fréquentes visibles (lues par Google), appel à ouvrir un compte,
   puis trois articles liés. */

const Wrap = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`mx-auto max-w-[1200px] px-6 sm:px-10 ${className}`}>{children}</div>
);

const TOPIC_COLOR = { buy: HELP_COLORS.sun, learn: HELP_COLORS.mint, chain: HELP_COLORS.sage, wallets: "#c9b8ff", networks: HELP_COLORS.peach, safety: HELP_COLORS.coral } as const;

function BlockView({ b }: { b: Block }) {
  if ("h2" in b) return <h2 id={anchor(b.h2)} className="mt-14 scroll-mt-24 font-display text-[1.75rem] font-semibold leading-[1.15] tracking-[-0.04em] text-foreground sm:text-[2.1rem]">{b.h2}</h2>;
  if ("h3" in b) return <h3 className="mt-9 font-display text-[1.3rem] font-semibold leading-[1.25] tracking-[-0.025em] text-foreground">{b.h3}</h3>;
  if ("p" in b) return <p className="mt-5"><RichText text={b.p} /></p>;
  if ("ul" in b)
    return (
      <ul className="mt-5 space-y-3">
        {b.ul.map((x, i) => (
          <li key={i} className="relative pl-6">
            <span aria-hidden className="absolute left-0 top-[0.7em] h-2 w-2 rounded-full" style={{ background: HELP_COLORS.coral }} />
            <RichText text={x} />
          </li>
        ))}
      </ul>
    );
  if ("steps" in b)
    return (
      <ol className="mt-6">
        {b.steps.map((x, i) => (
          <li key={i} className="grid grid-cols-[44px_1fr] gap-3 border-t py-4 last:border-b">
            <span className="font-display text-[1.6rem] font-semibold leading-[1.1] tracking-[-0.05em] text-foreground">{i + 1}</span>
            <span><RichText text={x} /></span>
          </li>
        ))}
      </ol>
    );
 if ("table" in b)
    return (
      <div className="mt-6 overflow-x-auto rounded-2xl border">
        <table className="w-full min-w-[480px] border-collapse text-left text-[15px] leading-[1.5]">
          <thead>
            <tr className="bg-muted/60">
              {b.table.head.map((h, i) => (
                <th key={i} scope="col" className="px-4 py-3 text-[13px] font-semibold uppercase tracking-[0.06em] text-foreground">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {b.table.rows.map((r, i) => (
              <tr key={i} className="border-t">
                {r.map((cell, j) => (
                  <td key={j} className={`px-4 py-3 align-top tabular-nums ${j === 0 ? "font-medium text-foreground" : ""} ${/^(0x|EPj)[0-9A-Za-z]{30,}$/.test(cell) ? "break-all font-mono text-[13px]" : ""}`}>
                    <RichText text={cell} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  if ("tip" in b)
    return (
      <div className="mt-6 flex gap-3 rounded-2xl p-5 text-[15px] leading-[1.65] text-[#14110f]" style={{ background: HELP_COLORS.mint }}>
        <Lightbulb className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={1.8} />
        <span><RichText text={b.tip} /></span>
      </div>
    );
  return (
    <div className="mt-6 flex gap-3 rounded-2xl p-5 text-[15px] leading-[1.65] text-[#14110f]" style={{ background: HELP_COLORS.cream }}>
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={1.8} />
      <span><RichText text={b.note} /></span>
    </div>
  );
}

const Article = () => {
  const { slug = "" } = useParams();
  const [lang] = useLang();
  const a = articleBySlug(slug);
  if (!a) return <Navigate to="/apprendre" replace />;
  const c = a.copy[lang];
  const fr = lang === "fr";
  const date = new Date(`${a.updated}T12:00:00`).toLocaleDateString(fr ? "fr-CA" : "en-CA", { day: "numeric", month: "long", year: "numeric" });
  const toc = c.body.flatMap((b) => ("h2" in b ? [b.h2] : []));
  const related = a.related.map(articleBySlug).filter(Boolean) as NonNullable<ReturnType<typeof articleBySlug>>[];

  return (
    <div className="ink-neutral app-type min-h-screen bg-background tracking-[-0.015em]">
      <Header />
      <main>
        <Wrap className="pt-8 lg:pt-10">
          <nav aria-label={fr ? "Fil d'Ariane" : "Breadcrumb"} className="flex items-center gap-2 border-b py-4 text-[14px] text-muted-foreground">
            <Link to="/apprendre" className="flex items-center gap-2 transition-colors hover:text-foreground">
              <ArrowLeft className="h-4 w-4" strokeWidth={1.8} />
              {fr ? "Apprendre" : "Learn"}
            </Link>
            <span aria-hidden>·</span>
            <span>{ARTICLE_TOPICS[a.topic][lang]}</span>
          </nav>
        </Wrap>

        <article className="[overflow-wrap:anywhere]">
          <Wrap className="pb-6 pt-14 lg:pt-20">
            <div className="mx-auto max-w-[760px]">
              <p className="animate-up flex items-center gap-3 text-[13px] uppercase tracking-[0.16em] text-muted-foreground">
                <span className="h-3 w-3 rounded-full" style={{ background: TOPIC_COLOR[a.topic] }} aria-hidden />
                {ARTICLE_TOPICS[a.topic][lang]} · {a.minutes} min
              </p>
              <h1 className="animate-up mt-6 font-display text-[2.4rem] font-semibold leading-[1.02] tracking-[-0.055em] [animation-delay:80ms] [text-wrap:balance] sm:text-[3.4rem]">
                {c.title}
              </h1>
              <p className="animate-up mt-7 text-[18px] leading-[1.65] text-foreground/80 [animation-delay:140ms] sm:text-[19px]">{c.lead}</p>
              <p className="mt-6 text-[13px] text-muted-foreground">
                {fr ? "Mis à jour le" : "Updated"} <time dateTime={a.updated}>{date}</time> · {fr ? "L'équipe Ooble" : "The Ooble team"}
              </p>

              <img
                src={articleImage(a.slug, lang)}
                srcSet={`${articleImage(a.slug, lang, "card")} 800w, ${articleImage(a.slug, lang)} 1600w`}
                sizes="(min-width: 860px) 760px, 100vw"
                width={1600}
                height={840}
                alt={c.title}
                fetchPriority="high"
                className="mt-10 aspect-[40/21] w-full rounded-[24px] object-cover"
              />

              <section aria-label={fr ? "L'essentiel" : "Key points"} className="mt-10 rounded-[24px] border p-6 sm:p-8">
                <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{fr ? "L'essentiel" : "Key points"}</p>
                <ul className="mt-4 space-y-3 text-[16px] leading-[1.6] text-foreground">
                  {c.summary.map((x, i) => (
                    <li key={i} className="grid grid-cols-[22px_1fr] gap-2">
                      <span aria-hidden className="mt-[0.55em] h-2.5 w-2.5 rounded-full" style={{ background: TOPIC_COLOR[a.topic] }} />
                      <span><RichText text={x} /></span>
                    </li>
                  ))}
                </ul>
              </section>

              {hasVideo(a.slug) && (
              <section aria-label={fr ? "La vidéo de 15 secondes" : "The 15-second video"} className="mt-10">
                <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                  {fr ? "En 15 secondes" : "In 15 seconds"}
                </p>
                <video
                  controls
                  playsInline
                  preload="none"
                  poster={articleVideo(a.slug, lang, "wide").poster}
                  className="mt-3 hidden aspect-video w-full rounded-[24px] bg-[#141414] sm:block"
                >
                  <source src={articleVideo(a.slug, lang, "wide").src} type="video/mp4" />
                </video>
                <video
                  controls
                  playsInline
                  preload="none"
                  poster={articleVideo(a.slug, lang, "tall").poster}
                  className="mx-auto mt-3 block aspect-[9/16] w-full max-w-[360px] rounded-[24px] bg-[#141414] sm:hidden"
                >
                  <source src={articleVideo(a.slug, lang, "tall").src} type="video/mp4" />
                </video>
              </section>
              )}

              {toc.length > 3 && (
                <nav aria-label={fr ? "Dans cet article" : "In this article"} className="mt-8">
                  <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{fr ? "Dans cet article" : "In this article"}</p>
                  <ol className="mt-3 grid gap-x-8 gap-y-1.5 text-[15px] sm:grid-cols-2">
                    {toc.map((h, i) => (
                      <li key={h} className="flex gap-2">
                        <span className="w-5 shrink-0 tabular-nums text-muted-foreground">{i + 1}</span>
                        <a href={`#${anchor(h)}`} className="text-foreground underline decoration-foreground/20 underline-offset-4 hover:decoration-foreground">{h}</a>
                      </li>
                    ))}
                  </ol>
                </nav>
              )}

              <div className="mt-4 text-[16.5px] leading-[1.8] text-muted-foreground">
                {c.body.map((b, i) => <BlockView key={i} b={b} />)}
              </div>

              {c.faq.length > 0 && (
                <section className="mt-16">
                  <h2 className="font-display text-[1.75rem] font-semibold leading-[1.15] tracking-[-0.04em] sm:text-[2.1rem]">
                    {fr ? "Questions fréquentes" : "Frequently asked questions"}
                  </h2>
                  <dl className="mt-6">
                    {c.faq.map((f) => (
                      <div key={f.q} className="border-t py-6 last:border-b">
                        <dt className="font-display text-[1.2rem] leading-[1.3] tracking-[-0.02em] text-foreground">{f.q}</dt>
                        <dd className="mt-2 text-[16px] leading-[1.75] text-muted-foreground">{f.a}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              )}

              <aside className="mt-16 rounded-[28px] p-8 text-[#14110f] sm:p-10" style={{ background: HELP_COLORS.sun }}>
                <p className="font-display text-[1.9rem] font-semibold leading-[1.05] tracking-[-0.05em] sm:text-[2.4rem]">
                  {fr ? "Prêt à acheter vos USDC ?" : "Ready to buy your USDC?"}
                </p>
                <p className="mt-3 max-w-[480px] text-[15.5px] leading-[1.65]">
                  {fr
                    ? "Compte gratuit, paiement par Interac en dollars canadiens, USDC envoyés directement dans votre wallet."
                    : "Free account, Interac payments in Canadian dollars, USDC sent straight to your wallet."}
                </p>
                <Link to="/inscription" className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-[#14110f] px-6 text-[15px] font-medium text-white transition-opacity hover:opacity-85">
                  {fr ? "Ouvrir mon compte" : "Open my account"} <ArrowRight className="h-4 w-4" strokeWidth={2} />
                </Link>
              </aside>
            </div>
          </Wrap>
        </article>

        {related.length > 0 && (
          <section>
            <Wrap className="pb-10 pt-16 lg:pt-24">
              <p className="text-[13px] uppercase tracking-[0.16em] text-muted-foreground">{fr ? "À lire aussi" : "Read next"}</p>
              <div className="mt-6 grid gap-4 md:grid-cols-3">
                {related.map((r) => (
                  <Link key={r.slug} to={`/apprendre/${r.slug}`} className="group flex flex-col overflow-hidden rounded-[24px] border transition-colors hover:border-foreground/40">
                    <img src={articleImage(r.slug, lang, "card")} width={800} height={420} alt="" loading="lazy" className="aspect-[40/21] w-full object-cover" />
                    <div className="flex flex-1 flex-col p-6">
                    <span className="flex items-center gap-2 text-[12px] uppercase tracking-[0.14em] text-muted-foreground">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: TOPIC_COLOR[r.topic] }} aria-hidden />
                      {ARTICLE_TOPICS[r.topic][lang]}
                    </span>
                    <span className="mt-4 font-display text-[1.35rem] font-semibold leading-[1.15] tracking-[-0.035em]">{r.copy[lang].title}</span>
                    <span className="mt-auto flex items-center gap-1.5 pt-6 text-[14px] font-medium">
                      {fr ? "Lire" : "Read"} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" strokeWidth={1.8} />
                    </span>
                    </div>
                  </Link>
                ))}
              </div>
            </Wrap>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Article;
