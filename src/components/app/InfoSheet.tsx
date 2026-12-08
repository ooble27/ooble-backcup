import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useLang } from "@/lib/i18n";

/**
 * Fenêtre courte de l'app : monte du bas sur téléphone, centrée sur ordinateur.
 * Sert aux informations à recopier (coordonnées bancaires…) pour garder la page courte.
 * Se ferme avec Échap, le voile ou la croix ; la page derrière ne défile pas.
 */
const CSS = `
.is-veil { position: fixed; inset: 0; z-index: 60; background: rgba(10,10,10,.45); animation: is-fade .18s ease; }
.is-box { position: fixed; z-index: 61; left: 0; right: 0; bottom: 0; max-height: 88dvh; overflow-y: auto; overscroll-behavior: contain;
  background: hsl(var(--background)); color: hsl(var(--foreground)); border-radius: 24px 24px 0 0;
  padding: 10px 22px calc(22px + env(safe-area-inset-bottom, 0px)); animation: is-up .3s cubic-bezier(.22,1,.36,1); }
.is-grip { width: 38px; height: 4px; border-radius: 99px; background: hsl(var(--muted-foreground) / .35); margin: 0 auto 14px; }
@media (min-width: 640px) {
  .is-box { left: 50%; right: auto; bottom: auto; top: 50%; width: min(440px, calc(100vw - 32px)); border-radius: 24px; padding: 22px 26px 26px;
    transform: translate(-50%, -50%); animation: is-pop .22s cubic-bezier(.22,1,.36,1); }
  .is-grip { display: none; }
}
@keyframes is-fade { from { opacity: 0 } }
@keyframes is-up { from { transform: translateY(100%) } }
@keyframes is-pop { from { opacity: 0; transform: translate(-50%, -46%) } }
@media (prefers-reduced-motion: reduce) { .is-veil, .is-box { animation: none; } }
`;

export default function InfoSheet({ title, sub, onClose, children }: { title: string; sub?: string; onClose: () => void; children: React.ReactNode }) {
  const [lang] = useLang();
  const box = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    box.current?.focus();
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = prev; };
  }, [onClose]);
  return createPortal(
    <div className="app-surface">
      <style>{CSS}</style>
      <div className="is-veil" onClick={onClose} />
      <div ref={box} className="is-box" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} style={{ outline: "none" }}>
        <div className="is-grip" aria-hidden />
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[19px] font-semibold tracking-[-0.02em]">{title}</p>
            {sub && <p className="mt-1 text-[13.5px] leading-relaxed text-muted-foreground">{sub}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label={lang === "en" ? "Close" : "Fermer"}
            className="-mr-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:text-foreground">
            <X className="h-5 w-5" strokeWidth={1.9} />
          </button>
        </div>
        <div className="mt-3">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
