import { Fragment } from "react";
import { Link } from "react-router-dom";

/** Texte d'article : [libellé](/chemin) devient un lien interne, **mot** du gras. */
export default function RichText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g);
  return (
    <>
      {parts.map((part, i) => {
        const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (link) {
          return (
            <Link key={i} to={link[2]} className="font-medium text-foreground underline decoration-foreground/30 underline-offset-[5px] transition-colors hover:decoration-foreground">
              {link[1]}
            </Link>
          );
        }
        const bold = part.match(/^\*\*([^*]+)\*\*$/);
        if (bold) return <strong key={i} className="font-semibold text-foreground"><RichText text={bold[1]} /></strong>;
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </>
  );
}

