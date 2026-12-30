import { useEffect, useMemo, useRef, useState } from "react";
import { VideosPanel } from "./VideosPanel";
import { MARKETING_VIDEOS } from "@/lib/marketingVideos";
import { createPortal } from "react-dom";
import { ArrowLeft, ArrowRight, Bookmark, Check, ChevronLeft, ChevronRight, Clapperboard, Copy, Download, GalleryHorizontal, Heart, Image as ImageIcon, LayoutGrid, MessageCircle, Search, Send, Smartphone, X } from "lucide-react";
import { FONT } from "./adminTheme";
import { SOCIAL_BIO, SOCIAL_BIO_EN, SOCIAL_GROUPS, SOCIAL_RULES, SOCIAL_SERIES, captionFor, imagesFor, titleFor, videoFor, type SocialLang, type SocialPost } from "@/lib/socialPosts";

/**
 * Studio des réseaux sociaux : fond noir en mode sombre, clair en mode clair ; sur téléphone, sans cadre :
 *  - une vitrine animée (la publication du moment, en grand, sur son propre flou) ;
 *  - une rangée par série, qui avance seule une carte à la fois et qu'on fait glisser au doigt ;
 *  - une barre flottante pour chercher et filtrer ;
 *  - un clic ouvre la publication en grand : aperçu Instagram, légende, hashtags, téléchargement.
 */

// Couleurs du thème du back-office : clair en mode clair, gris doux (pas noir) en mode sombre.
const K = { bg: "var(--st-bg)", s1: "var(--a-l2)", s2: "var(--a-l2)", t1: "var(--a-t1)", t2: "var(--a-t2)", t3: "var(--a-t3)", acc: "var(--a-accent)" };
const mix = (c: string, p: number) => `color-mix(in srgb, ${c} ${p}%, transparent)`;

const CSS = `
.st, .st-modal { --st-bg: #0b0d0e }
:root:not(.dark) .st, :root:not(.dark) .st-modal { --st-bg: var(--a-l1) }
.st { --e: cubic-bezier(.22,1,.36,1); position: relative; background: var(--st-bg); color: ${K.t1}; border-radius: 28px; overflow: hidden; font-family: ${FONT}; isolation: isolate }
.st * { box-sizing: border-box }
.st-glow { position: absolute; inset: -20% -10% auto -10%; height: 760px; z-index: -1; pointer-events: none;
  background: radial-gradient(60% 50% at 20% 10%, rgba(60,194,178,.14), transparent 70%), radial-gradient(40% 40% at 90% 0%, rgba(120,110,255,.10), transparent 70%) }
@keyframes st-drift { from { transform: translateX(-4%) } to { transform: translateX(6%) } }
.st-top { display: flex; align-items: center; gap: 28px; padding: 22px 32px; flex-wrap: wrap }
.st-hero { position: relative; margin: 0 20px; height: 470px; border-radius: 24px; overflow: hidden; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-items: center }
.st-back { position: absolute; inset: -60px; background-size: cover; background-position: center; filter: blur(60px) saturate(1.3); opacity: .6; transform: scale(1.1); transition: background-image .8s }
.st-fade { position: absolute; inset: 0; background: linear-gradient(90deg, var(--st-bg) 0%, ${mix("var(--st-bg)", 78)} 42%, ${mix("var(--st-bg)", 10)} 100%) }
.st-copy { position: relative; padding: 0 48px; display: flex; flex-direction: column; gap: 18px; animation: st-rise .8s var(--e) both }
@keyframes st-rise { from { opacity: 0; transform: translateY(16px) } }
.st-stack { position: relative; height: 420px; display: flex; align-items: center; justify-content: center }
.st-sheet { position: absolute; width: 270px; aspect-ratio: 4 / 5; border-radius: 22px; overflow: hidden; transition: transform .9s var(--e), opacity .9s var(--e) }
.st-sheet img { width: 100%; height: 100%; object-fit: cover; display: block }
.st-sheet[data-pos="0"] { z-index: 3; transform: translateX(0) rotate(0) }
.st-sheet[data-pos="0"] img { animation: st-ken 7s ease-out both }
@keyframes st-ken { from { transform: scale(1.12) } to { transform: scale(1) } }
.st-sheet[data-pos="1"] { z-index: 2; transform: translateX(150px) rotate(8deg) scale(.88); opacity: .55 }
.st-sheet[data-pos="2"] { z-index: 1; transform: translateX(-150px) rotate(-8deg) scale(.88); opacity: .55 }
.st-sheet[data-pos="3"] { z-index: 0; transform: translateY(20px) scale(.75); opacity: 0 }
.st-bar { height: 3px; border-radius: 9px; background: ${mix("var(--a-t1)", 16)}; overflow: hidden; flex: 1 }
.st-bar > i { display: block; height: 100%; background: ${K.t1}; transform-origin: left; animation: st-fill 7s linear both }
@keyframes st-fill { from { transform: scaleX(0) } to { transform: scaleX(1) } }
.st-pill { height: 46px; padding: 0 20px; border-radius: 999px; border: none; cursor: pointer; font-family: inherit; font-size: 14px; font-weight: 500; display: inline-flex; align-items: center; gap: 9px; transition: transform .2s var(--e), background .2s, opacity .2s }
.st-pill:hover { transform: translateY(-2px) } .st-pill:active { transform: scale(.97) }
.st-rail-h { display: flex; align-items: flex-end; gap: 16px; padding: 0 32px; margin: 44px 0 16px }
.st-group { margin-top: 64px }
.st-group-h { display: flex; align-items: baseline; gap: 14px; padding: 0 32px 14px; border-bottom: 1px solid ${mix("var(--a-t1)", 12)} }
.st-group-h h2 { margin: 0; font-size: 34px; font-weight: 600; letter-spacing: -0.04em; color: ${K.t1} }
.st-group-h span { font-size: 13.5px; color: ${K.t3} }
.st-rail { display: flex; gap: 18px; overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding: 0 32px; padding: 10px 32px 30px; scrollbar-width: none; -webkit-overflow-scrolling: touch; overscroll-behavior-x: contain }
.st-rail::-webkit-scrollbar { display: none }
.st-card { flex: 0 0 clamp(200px, 17vw, 240px); scroll-snap-align: start; position: relative; border: none; padding: 0; background: none; cursor: pointer; text-align: left; font-family: inherit; color: inherit;
  opacity: 0; transform: translateY(24px); animation: st-up .8s var(--e) forwards }
@keyframes st-up { to { opacity: 1; transform: none } }
.st-frame { position: relative; aspect-ratio: 4 / 5; border-radius: 20px; overflow: hidden; background: ${K.s1}; transition: transform .5s var(--e) }
.st-frame img, .st-frame video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: opacity .3s }
.st-shade { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,.35) 0%, transparent 30%, transparent 50%, rgba(0,0,0,.82) 100%); opacity: .0; transition: opacity .4s }
.st-card:hover .st-shade, .st-card:focus-visible .st-shade { opacity: 1 }
.st-meta { position: absolute; left: 16px; right: 16px; bottom: 14px; transform: translateY(12px); opacity: 0; transition: transform .5s var(--e), opacity .35s }
.st-card:hover .st-meta, .st-card:focus-visible .st-meta { transform: none; opacity: 1 }
.st-num { position: absolute; top: 12px; left: 12px; padding: 5px 10px; border-radius: 99px; background: rgba(10,10,10,.6); color: #fff; font-size: 12px; font-weight: 500 }
.st-quick { position: absolute; top: 10px; right: 10px; display: flex; gap: 6px; opacity: 0; transform: translateY(-8px); transition: opacity .3s, transform .45s var(--e) }
.st-card:hover .st-quick, .st-card:focus-within .st-quick { opacity: 1; transform: none }
.st-q { width: 36px; height: 36px; border-radius: 99px; border: none; background: rgba(255,255,255,.95); color: #111; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: transform .2s }
.st-q:hover { transform: scale(1.1) }
.st-dots { position: absolute; bottom: 10px; left: 0; right: 0; display: flex; justify-content: center; gap: 4px; transition: opacity .3s }
.st-card:hover .st-dots { opacity: 0 }
.st-arrow { width: 38px; height: 38px; border-radius: 99px; border: none; background: var(--a-l2); color: var(--a-t1); display: flex; align-items: center; justify-content: center; cursor: pointer; transition: transform .2s, background .2s }
.st-arrow:hover { transform: scale(1.06); background: var(--a-l3) }
.st-dock { position: sticky; bottom: 18px; z-index: 5; display: flex; justify-content: center; padding: 0 16px; margin-top: 30px; pointer-events: none }
.st-dock > div { pointer-events: auto; display: flex; align-items: center; gap: 6px; padding: 6px; border-radius: 999px; background: var(--a-l2);
  box-shadow: inset 0 0 0 1px ${mix("var(--a-t1)", 9)}; max-width: 100% ; overflow-x: auto; scrollbar-width: none }
.st-chip { height: 38px; padding: 0 16px; border-radius: 999px; border: none; background: transparent; color: ${K.t2}; font-family: inherit; font-size: 13.5px; cursor: pointer; white-space: nowrap; transition: background .2s, color .2s }
.st-ci { display: none }
.st-chip:hover { color: ${K.t1} } .st-chip[aria-pressed="true"] { background: ${K.t1}; color: ${K.bg}; font-weight: 500 }
.st-veil { position: fixed; inset: 0; z-index: 90; background: rgba(0,0,0,.72); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); display: flex; align-items: center; justify-content: center; padding: 24px; animation: st-fade .3s ease both; font-family: ${FONT} }
@keyframes st-fade { from { opacity: 0 } }
.st-modal { width: min(1140px, 100%); max-height: calc(100vh - 48px); overflow: auto; background: var(--st-bg); color: var(--a-t1); border-radius: 30px; display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
  box-shadow: 0 50px 120px rgba(0,0,0,.6), inset 0 0 0 1px rgba(255,255,255,.06); animation: st-pop .5s var(--e) both }
@keyframes st-pop { from { opacity: 0; transform: translateY(26px) scale(.96) } }
.st-stage { position: relative; overflow: hidden; padding: 44px 36px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 20px }
.st-xm { display: none !important; position: absolute; z-index: 3; top: calc(12px + env(safe-area-inset-top, 0px)); right: 12px; background: rgba(0,0,0,.45) !important; color: #fff !important }
.st-slide { animation: st-in .45s var(--e) }
@keyframes st-in { from { opacity: .2; transform: scale(.97) } }
@media (max-width: 980px) { .st-hero { grid-template-columns: 1fr; height: auto; padding: 36px 0 } .st-stack { height: 360px } .st-modal { grid-template-columns: 1fr } }
@media (hover: none) { .st-meta, .st-shade { opacity: 1; transform: none } .st-quick { display: none } }
/* Téléphone : pas de cadre, le studio est posé sur le fond de la page ; la vitrine passe au-dessus des cartes, la fenêtre prend tout l'écran. */
@media (max-width: 640px) {
  .st { background: transparent; border-radius: 0; margin: 0; overflow: visible }
  .st-glow { display: none }
  .st-top { padding: 4px 0 14px; gap: 10px 18px }
  .st-stats { width: 100%; justify-content: flex-start; gap: 18px !important }
  .st-hero { margin: 0; border-radius: 0; padding: 6px 0 0; overflow: visible }
  .st-back, .st-fade { display: none }
  .st-copy { padding: 0; gap: 12px }
  .st-copy h2 { font-size: 34px !important }
  .st-copy p { font-size: 14px !important }
  .st-pill { height: 42px; padding: 0 16px; font-size: 13.5px; white-space: nowrap }
  .st-stack { height: 300px }
  .st-sheet { width: 180px; border-radius: 16px }
  .st-sheet[data-pos="1"] { transform: translateX(86px) rotate(8deg) scale(.86) }
  .st-sheet[data-pos="2"] { transform: translateX(-86px) rotate(-8deg) scale(.86) }
  .st-rail-h { padding: 0; margin: 32px 0 12px; flex-wrap: wrap }
  .st-group { margin-top: 48px }
  .st-group-h { padding: 0 0 12px }
  .st-group-h h2 { font-size: 26px }
  .st-rail-h .st-arrow { display: none }
  .st-rail { margin: 0 -16px; padding: 6px 16px 24px; scroll-padding: 0 16px; gap: 12px }
  .st-rail-h h3 { font-size: 19px !important }
  .st-card { flex-basis: 58vw }
  .st-foot { padding: 30px 0 10px !important }
  .st-dock { bottom: calc(12px + env(safe-area-inset-bottom, 0px)) }
  /* Sur téléphone : une petite barre d'icônes, sans recherche ni texte. */
  .st-dock > div { display: flex; gap: 2px; padding: 4px; border-radius: 999px; background: var(--a-l2) }
  .st-dock label { display: none !important }
  .st-chip { width: 42px; height: 38px; padding: 0; border-radius: 999px; display: flex; align-items: center; justify-content: center; color: ${K.t3} }
  .st-ci { display: flex }
  .st-cl { display: none }
  .st-chip[aria-pressed="true"] { background: ${K.t1}; color: ${K.bg} }
  .st-veil { padding: 0; align-items: stretch }
  .st-modal { display: block; max-height: 100dvh; height: 100dvh; overflow-y: auto; border-radius: 0; -webkit-overflow-scrolling: touch }
  .st-stage { justify-content: flex-start }
  .st-stage { padding: calc(58px + env(safe-area-inset-top, 0px)) 16px 18px }
  .st-xm { display: flex !important }
  .st-modal > div:last-child { padding: 22px 18px calc(28px + env(safe-area-inset-bottom, 0px)) !important }
}
@media (prefers-reduced-motion: reduce) { .st *, .st-veil, .st-modal { animation: none !important; transition: none !important } .st-card { opacity: 1; transform: none } }
`;

function useCopy() {
  const [done, setDone] = useState<string | null>(null);
  const copy = (key: string, text: string) => {
    void navigator.clipboard?.writeText(text).then(() => {
      setDone(key);
      window.setTimeout(() => setDone((d) => (d === key ? null : d)), 1800);
    });
  };
  return { done, copy };
}

/** Les fichiers à télécharger : la vidéo d'une story animée, sinon les images. */
const filesOf = (p: SocialPost) => (p.video ? [p.video] : p.images);

const nameOf = (src: string) => `ooble-${(src.split("/").pop() ?? "").split("?")[0]}`;

/** Les fichiers d'une publication, chargés à l'avance : le partage doit partir tout de suite au toucher. */
const fileCache = new Map<string, Promise<File>>();
function loadFile(src: string): Promise<File> {
  let f = fileCache.get(src);
  if (!f) {
    f = fetch(src).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.blob(); })
      .then((b) => new File([b], nameOf(src), { type: b.type || (src.split("?")[0].endsWith(".mp4") ? "video/mp4" : "image/png") }));
    f.catch(() => fileCache.delete(src));
    fileCache.set(src, f);
  }
  return f;
}
const ready = new Map<string, File>();
function preload(srcs: string[]) {
  srcs.forEach((src) => { if (!ready.has(src)) loadFile(src).then((f) => ready.set(src, f)).catch(() => undefined); });
}

/** Sur iPad et téléphone : la feuille de partage (Enregistrer les images), sans quitter la plateforme. */
const canShareFiles = () => {
  try {
    const n = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
    const touch = window.matchMedia("(pointer: coarse)").matches;
    return touch && typeof n.share === "function" && typeof n.canShare === "function" && n.canShare({ files: [new File([""], "x.png", { type: "image/png" })] });
  } catch { return false; }
};

/** Téléchargement depuis la mémoire (blob) : la page reste affichée, chaque fichier part l'un après l'autre. */
function saveFiles(files: File[]) {
  files.forEach((file, i) => {
    window.setTimeout(() => {
      const url = URL.createObjectURL(file);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    }, i * 400);
  });
}

async function downloadAll(srcs: string[]) {
  const have = srcs.map((s) => ready.get(s));
  if (canShareFiles()) {
    // Tous les fichiers déjà en mémoire : le partage part dans le même geste (exigé par Safari).
    if (have.every(Boolean)) {
      try { await navigator.share({ files: have as File[] }); return; } catch (e) { if ((e as Error).name === "AbortError") return; }
    } else {
      try {
        const files = await Promise.all(srcs.map(loadFile));
        await navigator.share({ files });
        return;
      } catch (e) { if ((e as Error).name === "AbortError") return; }
    }
  }
  try { saveFiles(await Promise.all(srcs.map(loadFile))); } catch { /* réseau indisponible : rien à enregistrer */ }
}

const splitCaption = (c: string) => {
  const tags = c.match(/#[\p{L}\p{N}_]+/gu) ?? [];
  const text = c.replace(/(\n*#[\p{L}\p{N}_]+\s*)+$/u, "").trimEnd();
  return { text, tags };
};

interface Entry { post: SocialPost; n: number; serie: string; serieId: string }

const Mark = ({ size = 30 }: { size?: number }) => (
  <span style={{ width: size, height: size, borderRadius: size * 0.3, background: "#0e3341", display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden><circle cx="12.5" cy="16" r="4.6" fill="none" stroke="#3cc2b2" strokeWidth="2.6" /><circle cx="20.5" cy="16" r="4.6" fill="none" stroke="#fff" strokeWidth="2.6" /></svg>
  </span>
);

/** L'aperçu d'une story : plein écran vertical, une barre par page, toucher à gauche ou à droite pour changer de page. */
function StoryPreview({ post }: { post: SocialPost }) {
  if (post.format === "reel") return <ReelPreview post={post} />;
  const [i, setI] = useState(0);
  useEffect(() => setI(0), [post.id]);
  const n = post.images.length;
  const go = (d: number) => setI((v) => Math.min(n - 1, Math.max(0, v + d)));
  return (
    <div style={{ position: "relative", width: "100%", maxWidth: 330, aspectRatio: "9 / 16", borderRadius: 26, overflow: "hidden", background: "#000", boxShadow: "0 30px 70px rgba(0,0,0,.35)" }}>
      {post.video
        ? <video key={post.video} src={post.video} poster={post.images[0]} autoPlay muted loop playsInline aria-label={post.title} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
        : <img key={post.images[i]} className="st-slide" src={post.images[i]} alt={post.title} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 90, background: "linear-gradient(180deg, rgba(0,0,0,.35), transparent)" }} />
      <div style={{ position: "absolute", left: 10, right: 10, top: 10, display: "flex", gap: 4 }}>
        {Array.from({ length: post.video ? 1 : n }, (_, k) => (
          <span key={k} style={{ flex: 1, height: 3, borderRadius: 9, background: k <= i ? "#fff" : "rgba(255,255,255,.45)" }} />
        ))}
      </div>
      <div style={{ position: "absolute", left: 12, right: 12, top: 22, display: "flex", alignItems: "center", gap: 8, color: "#fff" }}>
        <Mark size={28} /><span style={{ fontSize: 13, fontWeight: 600 }}>ooble</span><span style={{ fontSize: 12, opacity: 0.75 }}>2 h</span>
        <span style={{ flex: 1 }} /><X size={18} />
      </div>
      {n > 1 && !post.video && <>
        <button type="button" aria-label="Page précédente" onClick={() => go(-1)} style={{ position: "absolute", left: 0, top: 60, bottom: 70, width: "35%", border: "none", background: "none", cursor: i > 0 ? "pointer" : "default" }} />
        <button type="button" aria-label="Page suivante" onClick={() => go(1)} style={{ position: "absolute", right: 0, top: 60, bottom: 70, width: "65%", border: "none", background: "none", cursor: i < n - 1 ? "pointer" : "default" }} />
        <span style={{ position: "absolute", right: 12, bottom: 64, padding: "4px 10px", borderRadius: 99, background: "rgba(20,20,20,.62)", color: "#fff", fontSize: 12, fontWeight: 500 }}>{i + 1}/{n}</span>
      </>}
      <div style={{ position: "absolute", left: 12, right: 12, bottom: 14, display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ flex: 1, height: 40, borderRadius: 99, border: "1px solid rgba(255,255,255,.7)", color: "rgba(255,255,255,.85)", fontSize: 13, display: "flex", alignItems: "center", padding: "0 14px" }}>Envoyer un message</span>
        <Heart size={22} color="#fff" strokeWidth={1.8} /><Send size={21} color="#fff" strokeWidth={1.8} />
      </div>
    </div>
  );
}

/** L'aperçu d'un reel : la vidéo plein écran, le compte et la légende en bas, les actions à droite. */
function ReelPreview({ post }: { post: SocialPost }) {
  const first = splitCaption(post.caption).text.split("\n")[0];
  return (
    <div style={{ position: "relative", width: "100%", maxWidth: 330, aspectRatio: "9 / 16", borderRadius: 26, overflow: "hidden", background: "#000", boxShadow: "0 30px 70px rgba(0,0,0,.35)" }}>
      {post.video
        ? <video key={post.video} src={post.video} poster={post.images[0]} autoPlay muted loop playsInline aria-label={post.title} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
        : <img src={post.images[0]} alt={post.title} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 160, background: "linear-gradient(0deg, rgba(0,0,0,.55), transparent)" }} />
      <span style={{ position: "absolute", left: 14, top: 14, color: "#fff", fontSize: 16, fontWeight: 600 }}>Reels</span>
      <div style={{ position: "absolute", right: 12, bottom: 70, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, color: "#fff" }}>
        <Heart size={24} strokeWidth={1.8} /><MessageCircle size={23} strokeWidth={1.8} /><Send size={22} strokeWidth={1.8} />
      </div>
      <div style={{ position: "absolute", left: 12, right: 56, bottom: 16, color: "#fff" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}><Mark size={26} /><span style={{ fontSize: 13, fontWeight: 600 }}>ooble</span></div>
        <p style={{ margin: "8px 0 0", fontSize: 12.5, lineHeight: 1.4, opacity: 0.92, overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>{first}</p>
      </div>
    </div>
  );
}

/** Un jeu de couvertures « à la une » : la rangée sous le profil, et la couverture choisie en grand. */
function HighlightPreview({ post }: { post: SocialPost }) {
  const [i, setI] = useState(0);
  useEffect(() => setI(0), [post.id]);
  const names = post.highlight ?? [];
  return (
    <div style={{ width: "100%", maxWidth: 420, background: "#fff", color: "#111", borderRadius: 22, overflow: "hidden", boxShadow: "0 40px 90px rgba(0,0,0,.55)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "18px 16px 6px" }}>
        <Mark size={58} />
        <span style={{ flex: 1, minWidth: 0 }}>
          <span style={{ display: "block", fontSize: 15, fontWeight: 600 }}>ooble</span>
          <span style={{ display: "block", fontSize: 12.5, color: "#737373" }}>Ooble · Canada</span>
        </span>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", padding: "14px 16px 16px" }}>
        {post.images.map((src, k) => (
          <button key={src} type="button" onClick={() => setI(k)} aria-label={names[k] ?? `Couverture ${k + 1}`} aria-pressed={k === i}
            style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, padding: 0, border: "none", background: "none", cursor: "pointer", width: "17.5%" }}>
            <span style={{ width: "100%", aspectRatio: "1", borderRadius: 999, padding: 3, border: `1.5px solid ${k === i ? "#111" : "#dbdbdb"}`, display: "block" }}>
              <span style={{ display: "block", width: "100%", height: "100%", borderRadius: 999, backgroundImage: `url(${src})`, backgroundSize: "cover", backgroundPosition: "center" }} />
            </span>
            <span style={{ fontSize: 11.5, color: "#111", whiteSpace: "nowrap" }}>{names[k]}</span>
          </button>
        ))}
      </div>
      <div style={{ position: "relative", aspectRatio: "9 / 16", maxHeight: 360, margin: "0 auto 16px", borderRadius: 16, overflow: "hidden" }}>
        <img key={post.images[i]} className="st-slide" src={post.images[i]} alt={names[i] ?? post.title} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
      </div>
    </div>
  );
}

/** L'aperçu façon Instagram. */
function Preview({ post }: { post: SocialPost }) {
  const [i, setI] = useState(0);
  useEffect(() => setI(0), [post.id]);
  const many = post.images.length > 1;
  const first = splitCaption(post.caption).text.split("\n")[0];
  const arrow = (side: "l" | "r") => (
    <button type="button" aria-label={side === "l" ? "Image précédente" : "Image suivante"} onClick={() => setI(i + (side === "l" ? -1 : 1))}
      style={{ position: "absolute", [side === "l" ? "left" : "right"]: 10, top: "50%", marginTop: -16, width: 32, height: 32, borderRadius: 99, border: "none", background: "rgba(255,255,255,.92)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#111" }}>
      {side === "l" ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
    </button>
  );
  return (
    <div style={{ position: "relative", width: "100%", maxWidth: 420, background: "#fff", color: "#111", borderRadius: 22, overflow: "hidden", boxShadow: "0 40px 90px rgba(0,0,0,.55)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 14px" }}>
        <Mark size={34} />
        <span style={{ flex: 1, minWidth: 0 }}>
          <span style={{ display: "block", fontSize: 13.5, fontWeight: 600 }}>ooble</span>
          <span style={{ display: "block", fontSize: 11.5, color: "#737373" }}>Canada</span>
        </span>
        <span style={{ fontSize: 18, color: "#737373", letterSpacing: 1 }}>···</span>
      </div>
      <div style={{ position: "relative", aspectRatio: "4 / 5", background: "#f2f2f2" }}>
        <img key={post.images[i]} className="st-slide" src={post.images[i]} alt={post.title} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        {many && <span style={{ position: "absolute", top: 12, right: 12, padding: "4px 10px", borderRadius: 99, background: "rgba(20,20,20,.62)", color: "#fff", fontSize: 12, fontWeight: 500 }}>{i + 1}/{post.images.length}</span>}
        {many && i > 0 && arrow("l")}
        {many && i < post.images.length - 1 && arrow("r")}
      </div>
      <div style={{ padding: "10px 14px 16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <Heart size={23} strokeWidth={1.8} /><MessageCircle size={22} strokeWidth={1.8} /><Send size={21} strokeWidth={1.8} />
          <span style={{ flex: 1, display: "flex", justifyContent: "center", gap: 4 }}>
            {many && post.images.map((_, k) => <span key={k} style={{ width: 6, height: 6, borderRadius: 99, background: k === i ? "#0095f6" : "#c7c7c7" }} />)}
          </span>
          <Bookmark size={22} strokeWidth={1.8} />
        </div>
        <p style={{ margin: "10px 0 0", fontSize: 13.5, lineHeight: 1.45 }}><b>ooble</b> {first}</p>
        <p style={{ margin: "4px 0 0", fontSize: 13, color: "#737373" }}>… plus</p>
      </div>
    </div>
  );
}

/** La vitrine : une publication en grand sur son propre flou, qui tourne toute seule (seule partie animée du studio). */
function Hero({ items, onOpen, done, copy }: { items: Entry[]; onOpen: (e: Entry) => void; done: string | null; copy: (k: string, t: string) => void }) {
  const [at, setAt] = useState(0);
  const [pause, setPause] = useState(false);
  // La vitrine est la seule partie qui avance seule : une publication toutes les 7 secondes, en pause au survol.
  useEffect(() => {
    if (pause || items.length < 2) return;
    const t = window.setTimeout(() => setAt((v) => (v + 1) % items.length), 7000);
    return () => window.clearTimeout(t);
  }, [at, pause, items.length]);
  if (!items.length) return null;
  const cur = items[at];
  const pos = (k: number) => {
    const d = (k - at + items.length) % items.length;
    return d === 0 ? 0 : d === 1 ? 1 : d === items.length - 1 ? 2 : 3;
  };
  return (
    <section className="st-hero" onMouseEnter={() => setPause(true)} onMouseLeave={() => setPause(false)} aria-label="À la une">
      <div className="st-back" style={{ backgroundImage: `url(${cur.post.images[0]})` }} />
      <div className="st-fade" />
      <div key={cur.post.id} className="st-copy">
        <span style={{ fontSize: 13, color: K.acc, fontWeight: 500, letterSpacing: ".04em" }}>À la une · {cur.serie.split(" · ")[1] ?? cur.serie}</span>
        <h2 style={{ margin: 0, fontSize: "clamp(34px, 4.2vw, 58px)", fontWeight: 600, letterSpacing: "-0.045em", lineHeight: 1 }}>{cur.post.title}</h2>
        <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, color: K.t2, maxWidth: 440 }}>{splitCaption(cur.post.caption).text.split("\n").filter(Boolean).slice(1, 3).join(" ")}</p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 6 }}>
          <button type="button" className="st-pill" style={{ background: K.t1, color: K.bg }} onClick={() => onOpen(cur)}>Ouvrir la publication <ArrowRight size={16} /></button>
          <button type="button" className="st-pill" style={{ background: mix("var(--a-t1)", 10), color: K.t1 }} onClick={() => copy(cur.post.id, cur.post.caption)}>
            {done === cur.post.id ? <Check size={16} /> : <Copy size={16} />}{done === cur.post.id ? "Copiée" : "Copier la légende"}
          </button>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 18, maxWidth: 360 }}>
          {items.map((e, k) => (
            <button key={e.post.id} type="button" onClick={() => setAt(k)} aria-label={e.post.title} style={{ flex: 1, padding: "8px 0", border: "none", background: "none", cursor: "pointer" }}>
              <span className="st-bar" style={{ display: "block" }}>{k === at ? <i key={`${at}-${pause}`} style={pause ? { animationPlayState: "paused" } : undefined} /> : k < at ? <i style={{ animation: "none" }} /> : null}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="st-stack">
        {items.map((e, k) => (
          <div key={e.post.id} className="st-sheet" data-pos={pos(k)} onClick={() => (pos(k) === 0 ? onOpen(e) : setAt(k))} style={{ cursor: "pointer" }}>
            <img key={pos(k) === 0 ? `${e.post.id}-on` : e.post.id} src={e.post.images[0]} alt="" />
          </div>
        ))}
      </div>
    </section>
  );
}

/** Une carte d'une rangée : l'image, et au survol le titre, le jour et deux actions. */
function Card({ e, delay, onOpen, done, copy }: { e: Entry; delay: number; onOpen: () => void; done: string | null; copy: (k: string, t: string) => void }) {
  const { post, n } = e;
  const many = post.images.length > 1;
  const i = 0;
  // Vidéo (reel, story vidéo) : elle joue au survol de la souris, et toute seule au doigt quand la carte est bien visible.
  const vid = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const play = () => { const v = vid.current; if (!v) return; v.play().then(() => setPlaying(true)).catch(() => undefined); };
  const stop = () => { const v = vid.current; if (!v) return; v.pause(); v.currentTime = 0; setPlaying(false); };
  const box = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!post.video || !box.current || !window.matchMedia("(hover: none)").matches || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([en]) => { if (en.intersectionRatio >= 0.7) play(); else stop(); }, { threshold: [0, 0.7] });
    io.observe(box.current);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [post.video]);
  return (
    <div ref={box} role="button" tabIndex={0} className="st-card" style={{ animationDelay: `${delay}ms` }} onClick={onOpen} aria-label={`Ouvrir ${post.title}`}
      onKeyDown={(ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); onOpen(); } }}
      onPointerEnter={(ev) => { if (post.video && ev.pointerType === "mouse") play(); }}
      onPointerLeave={(ev) => { if (post.video && ev.pointerType === "mouse") stop(); }}
      >
      <div className="st-frame" style={post.highlight ? { aspectRatio: "9 / 16", background: "#fff" } : post.format ? { aspectRatio: "9 / 16" } : undefined}>
        {post.highlight
          ? <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: "2.2%" }}>
              {post.images.map((src) => <span key={src} style={{ width: "23%", aspectRatio: "1", borderRadius: 999, backgroundImage: `url(${src})`, backgroundSize: "cover", backgroundPosition: "center", border: "3px solid #fff", boxShadow: "0 0 0 1.5px #dbdbdb" }} />)}
            </div>
          : <img key={post.images[i]} src={post.images[i]} alt={post.title} loading="lazy" />}
        {post.video && <video ref={vid} src={post.video} muted loop playsInline preload="none" aria-hidden style={{ opacity: playing ? 1 : 0 }} />}
        <div className="st-shade" />
        <span className="st-num">{String(n).padStart(2, "0")}{post.highlight ? " · à la une" : post.format === "reel" ? " · reel" : post.format === "story" ? (post.video ? " · story vidéo" : many ? ` · story · ${post.images.length} pages` : " · story") : many ? ` · ${post.images.length} images` : ""}</span>
        <div className="st-quick" onClick={(ev) => ev.stopPropagation()} onPointerEnter={() => preload(filesOf(post))} onTouchStart={() => preload(filesOf(post))}>
          <button type="button" className="st-q" aria-label="Copier la légende" title="Copier la légende" onClick={() => copy(post.id, post.caption)}>{done === post.id ? <Check size={16} /> : <Copy size={16} />}</button>
          <button type="button" className="st-q" aria-label="Télécharger" title="Télécharger" onClick={() => void downloadAll(filesOf(post))}><Download size={16} /></button>
        </div>
        {many && <div className="st-dots">{post.images.map((_, k) => <span key={k} style={{ width: 5, height: 5, borderRadius: 9, background: k === i ? "#fff" : "rgba(255,255,255,.45)" }} />)}</div>}
        <div className="st-meta">
          <p style={{ margin: 0, fontSize: 15, fontWeight: 600, lineHeight: 1.25, color: "#fff" }}>{post.title}</p>
          <p style={{ margin: "3px 0 0", fontSize: 12.5, color: "rgba(255,255,255,.75)" }}>{post.highlight ? `${post.images.length} couvertures à la une` : <>Jour {n} · {post.format === "reel" ? "reel" : post.format === "story" ? (post.video ? "story vidéo" : many ? `story en ${post.images.length} pages` : "story") : many ? "carrousel" : "image"}</>}</p>
        </div>
      </div>
    </div>
  );
}

/**
 * Une rangée qu'on fait avancer soi-même : au doigt (elle s'arrête sur une carte) ou avec les deux flèches.
 * Rien ne bouge tout seul.
 */
function Rail({ title, sub, items, reverse, onOpen, done, copy }: { title: string; sub: string; items: Entry[]; reverse: boolean; onOpen: (e: Entry) => void; done: string | null; copy: (k: string, t: string) => void }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const step = (dir: number) => {
    const el = ref.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>(".st-card");
    const w = card ? card.offsetWidth + 16 : el.clientWidth * 0.8;
    const max = el.scrollWidth - el.clientWidth - 2;
    if (dir > 0 && el.scrollLeft >= max) el.scrollTo({ left: 0, behavior: "smooth" });
    else if (dir < 0 && el.scrollLeft <= 2) el.scrollTo({ left: max + 2, behavior: "smooth" });
    else el.scrollBy({ left: dir * w, behavior: "smooth" });
  };
  const manual = (d: number) => step(d);
  return (
    <section>
      <div className="st-rail-h">
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 style={{ margin: 0, fontSize: 22, fontWeight: 600, letterSpacing: "-0.03em" }}>{title}</h3>
          <p style={{ margin: "4px 0 0", fontSize: 13, color: K.t3 }}>{sub}</p>
        </div>
        <button type="button" className="st-arrow" onClick={() => manual(-1)} aria-label="Publication précédente"><ChevronLeft size={18} /></button>
        <button type="button" className="st-arrow" onClick={() => manual(1)} aria-label="Publication suivante"><ChevronRight size={18} /></button>
      </div>
      <div className="st-rail" ref={ref}>
        {items.map((e, k) => <Card key={e.post.id} e={e} delay={k * 60} onOpen={() => onOpen(e)} done={done} copy={copy} />)}
      </div>
    </section>
  );
}

/** La publication ouverte en grand. */
function Focus({ list, index, onIndex, onClose, done, copy }: { list: Entry[]; index: number; onIndex: (i: number) => void; onClose: () => void; done: string | null; copy: (k: string, t: string) => void }) {
  const { post, n, serie } = list[index];
  // Les fichiers se chargent dès l'ouverture : le bouton Télécharger partage alors sans attendre.
  useEffect(() => { preload(filesOf(post)); }, [post]);
  const box = useRef<HTMLDivElement | null>(null);
  // Chaque publication s'ouvre en haut : l'aperçu d'abord, la légende en dessous.
  useEffect(() => { box.current?.scrollTo({ top: 0 }); }, [index]);
  const { text, tags } = splitCaption(post.caption);
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" && index < list.length - 1) onIndex(index + 1);
      if (e.key === "ArrowLeft" && index > 0) onIndex(index - 1);
    };
    window.addEventListener("keydown", on);
    const prev = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", on); document.body.style.overflow = prev; };
  }, [index, list.length, onClose, onIndex]);
  const nav = (d: number, label: string, Icon: typeof ArrowLeft) => {
    const off = index + d < 0 || index + d >= list.length;
    return (
      <button type="button" className="st-arrow" disabled={off} onClick={() => onIndex(index + d)} aria-label={label} style={{ opacity: off ? 0.3 : 1, cursor: off ? "default" : "pointer", background: mix("var(--a-t1)", 10) }}>
        <Icon size={17} />
      </button>
    );
  };
  const link = { padding: 0, border: "none", background: "none", cursor: "pointer", fontFamily: FONT, fontSize: 12.5, color: K.t1, textDecoration: "underline", textUnderlineOffset: 3 } as const;
  return (
    <div className="st-veil" onClick={onClose} role="dialog" aria-modal="true" aria-label={post.title}>
      <style>{CSS}</style>
      <div className="st-modal" ref={box} onClick={(e) => e.stopPropagation()}>
        <div className="st-stage">
          <button type="button" className="st-arrow st-xm" onClick={onClose} aria-label="Fermer"><X size={17} /></button>
          <div style={{ position: "absolute", inset: -80, backgroundImage: `url(${post.images[0]})`, backgroundSize: "cover", backgroundPosition: "center", filter: "blur(70px) saturate(1.3)", opacity: 0.45 }} />
          <div style={{ position: "relative", width: "100%", display: "flex", justifyContent: "center" }}>{post.highlight ? <HighlightPreview post={post} /> : post.format ? <StoryPreview post={post} /> : <Preview post={post} />}</div>
          <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 14, color: K.t2, fontSize: 13 }}>
            {nav(-1, "Publication précédente", ArrowLeft)}
            <span style={{ fontVariantNumeric: "tabular-nums" }}>{index + 1} / {list.length}</span>
            {nav(1, "Publication suivante", ArrowRight)}
          </div>
        </div>
        <div style={{ padding: "34px 34px 30px", display: "flex", flexDirection: "column", gap: 24, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ margin: 0, fontSize: 12.5, color: K.acc, fontWeight: 500 }}>{serie}{post.highlight ? "" : ` · jour ${n}`}</p>
              <h2 style={{ margin: "8px 0 0", fontSize: 30, fontWeight: 600, letterSpacing: "-0.035em", lineHeight: 1.1 }}>{post.title}</h2>
              <p style={{ margin: "8px 0 0", fontSize: 13, color: K.t3 }}>{post.highlight ? `${post.images.length} couvertures à la une · 1080 × 1920` : post.format === "reel" ? `Reel · MP4 · ${post.seconds ?? ""} secondes · 1080 × 1920` : post.format === "story" ? (post.video ? "Story vidéo · MP4 · 7 secondes · 1080 × 1920" : post.images.length > 1 ? `Story en ${post.images.length} pages · 1080 × 1920` : "Story · 1080 × 1920 · vertical") : `${post.images.length > 1 ? `Carrousel · ${post.images.length} images` : "1 image"} · 1080 × 1350 · portrait`}</p>
            </div>
            <button type="button" className="st-arrow" onClick={onClose} aria-label="Fermer"><X size={17} /></button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <button type="button" className="st-pill" style={{ background: K.t1, color: K.bg, justifyContent: "center" }} onClick={() => copy(post.id, post.caption)}>
              {done === post.id ? <Check size={16} /> : <Copy size={16} />}{done === post.id ? "Copié" : post.format === "story" ? "Copier les consignes" : "Copier la légende"}
            </button>
            <button type="button" className="st-pill" style={{ background: K.s2, color: K.t1, justifyContent: "center" }} onClick={() => void downloadAll(filesOf(post))}>
              <Download size={16} />{post.video ? "Vidéo MP4" : post.highlight ? `${post.images.length} couvertures` : post.images.length > 1 ? `${post.images.length} images` : "Télécharger"}
            </button>
          </div>
          <div>
            <p style={{ margin: "0 0 10px", fontSize: 12.5, color: K.t3 }}>{post.format === "story" ? "À faire dans Instagram" : "Légende"}</p>
            <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.7, color: K.t2, whiteSpace: "pre-wrap" }}>{text}</p>
          </div>
          {tags.length > 0 && <div>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 10 }}>
              <p style={{ margin: 0, fontSize: 12.5, color: K.t3 }}>Hashtags · {tags.length}</p>
              <button type="button" style={link} onClick={() => copy(`${post.id}-tags`, tags.join(" "))}>{done === `${post.id}-tags` ? "Copiés" : "Copier"}</button>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {tags.map((t) => <span key={t} style={{ padding: "6px 12px", borderRadius: 99, background: K.s2, fontSize: 12.5, color: K.t2 }}>{t}</span>)}
            </div>
          </div>}
        </div>
      </div>
    </div>
  );
}

type Kind = "all" | "carousel" | "single" | "story" | "reel";

export default function SocialPanel() {
  const { done, copy } = useCopy();
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<Kind>("all");
  const [open, setOpen] = useState<number | null>(null);
  // Langue des publications : chaque image et chaque légende existent en français et en anglais.
  const [lang, setLangState] = useState<SocialLang>(() => { try { return localStorage.getItem("ooble.studio.lang") === "en" ? "en" : "fr"; } catch { return "fr"; } });
  const setLang = (l: SocialLang) => { setLangState(l); try { localStorage.setItem("ooble.studio.lang", l); } catch { /* stockage indisponible */ } };
  const SERIES = useMemo(() => SOCIAL_SERIES.map((s) => ({
    ...s,
    title: lang === "en" && s.titleEn ? s.titleEn : s.title,
    description: lang === "en" && s.descriptionEn ? s.descriptionEn : s.description,
    posts: s.posts.map((p) => ({ ...p, title: titleFor(p, lang), caption: captionFor(p, lang), images: imagesFor(p, lang), video: videoFor(p, lang), highlight: lang === "en" && p.highlightEn ? p.highlightEn : p.highlight })),
  })), [lang]);
  const flat = useMemo<Entry[]>(() => SERIES.flatMap((s) => s.posts.map((post, k) => ({ post, n: k + 1, serie: s.title, serieId: s.id }))), [SERIES]);
  // À la une : la première publication de chaque série, sans les stories (sinon « Ooble arrive » apparaît deux fois).
  const featured = useMemo(() => SERIES.map((s) => flat.find((e) => e.serieId === s.id && e.post.format !== "story")).filter((e): e is Entry => !!e), [flat, SERIES]);
  const norm = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const match = (e: Entry) =>
    (kind === "all" || (kind === "story" || kind === "reel" ? e.post.format === kind : !e.post.format && (kind === "carousel" ? e.post.images.length > 1 : e.post.images.length === 1)))
    && (!q.trim() || norm(`${e.post.title} ${e.post.caption}`).includes(norm(q.trim())));
  const rails = SERIES.map((s) => ({ s, items: flat.filter((e) => e.serieId === s.id && match(e)) })).filter((r) => r.items.length);
  // Les séries regroupées par rubrique (la peluche ensemble, Interac ensemble…), dans l'ordre des rubriques.
  const grouped = useMemo(() => {
    const known = new Set(SOCIAL_GROUPS.flatMap((g) => g.series));
    const groups = [...SOCIAL_GROUPS, { id: "autres", title: "Autres", titleEn: "Other", series: SERIES.map((s) => s.id).filter((id) => !known.has(id)) }];
    return groups.map((g) => ({ g, rails: g.series.map((id) => rails.find((r) => r.s.id === id)).filter((r): r is (typeof rails)[number] => !!r) })).filter((x) => x.rails.length);
  }, [rails]);
  const openEntry = (e: Entry) => setOpen(flat.indexOf(e));
  const carousels = flat.filter((e) => e.post.images.length > 1).length;

  return (
    <div className="st">
      <style>{CSS}</style>
      <div className="st-glow" />

      <header className="st-top">
        <span style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Mark size={34} />
          <span>
            <span style={{ display: "block", fontSize: 19, fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.1 }}>Ooble Studio</span>
            <span style={{ display: "block", fontSize: 12.5, color: K.t3 }}>Réseaux sociaux · Instagram</span>
          </span>
        </span>
        <span style={{ flex: 1 }} />
        <span role="radiogroup" aria-label="Langue des publications" style={{ display: "inline-flex", padding: 4, borderRadius: 999, background: mix("var(--a-t1)", 7) }}>
          {(["fr", "en"] as SocialLang[]).map((l) => (
            <button key={l} type="button" role="radio" aria-checked={lang === l} onClick={() => setLang(l)}
              style={{ height: 32, minWidth: 48, padding: "0 14px", borderRadius: 999, border: "none", cursor: "pointer", fontFamily: FONT, fontSize: 13, fontWeight: 600,
                background: lang === l ? K.t1 : "transparent", color: lang === l ? K.bg : K.t2, transition: "background .2s, color .2s" }}>
              {l.toUpperCase()}
            </button>
          ))}
        </span>
        <span className="st-stats" style={{ display: "flex", gap: 28 }}>
          {[[flat.length, "publications"], [SOCIAL_SERIES.length, "séries"], [carousels, "carrousels"]].map(([v, l]) => (
            <span key={String(l)} style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
              <span style={{ fontSize: 20, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{v}</span>
              <span style={{ fontSize: 12.5, color: K.t3 }}>{l}</span>
            </span>
          ))}
        </span>
      </header>

      <Hero items={featured} onOpen={openEntry} done={done} copy={copy} />

      <section id="videos" className="st-group" aria-label={lang === "en" ? "15-second videos" : "Vidéos de 15 secondes"}>
        <div className="st-group-h">
          <h2>{lang === "en" ? "15-second videos" : "Vidéos de 15 secondes"}</h2>
          <span>{MARKETING_VIDEOS.length} {lang === "en" ? "videos, each with its thumbnail" : "vidéos, chacune avec sa miniature"}</span>
        </div>
        <div style={{ padding: "22px 32px 0" }}><VideosPanel lang={lang} /></div>
      </section>

      {grouped.map(({ g, rails: gr }) => (
        <section key={g.id} className="st-group" aria-label={lang === "en" ? g.titleEn : g.title}>
          <div className="st-group-h">
            <h2>{lang === "en" ? g.titleEn : g.title}</h2>
            <span>{gr.reduce((n, r) => n + r.items.length, 0)} {lang === "en" ? "posts" : "publications"}</span>
          </div>
          {gr.map(({ s, items }, r) => (
            <Rail key={s.id + kind + q} title={s.title.split(" · ")[1] ?? s.title} sub={`${s.title.split(" · ")[0]} · ${s.description}`} items={items} reverse={r % 2 === 1} onOpen={openEntry} done={done} copy={copy} />
          ))}
        </section>
      ))}
      {!rails.length && <p style={{ textAlign: "center", color: K.t3, fontSize: 14, margin: "60px 0" }}>Aucune publication ne correspond à « {q} ».</p>}

      <section className="st-foot" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 40, padding: "30px 32px 10px" }}>
        <div>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 12 }}>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Bio du compte</h3>
            <button type="button" onClick={() => copy("bio", lang === "en" ? SOCIAL_BIO_EN : SOCIAL_BIO)} style={{ padding: 0, border: "none", background: "none", cursor: "pointer", fontFamily: FONT, fontSize: 13, color: K.t1, textDecoration: "underline", textUnderlineOffset: 3 }}>{done === "bio" ? "Copiée" : "Copier"}</button>
          </div>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.65, color: K.t2, whiteSpace: "pre-wrap" }}>{lang === "en" ? SOCIAL_BIO_EN : SOCIAL_BIO}</p>
        </div>
        <div>
          <h3 style={{ margin: "0 0 12px", fontSize: 16, fontWeight: 600 }}>Avant de publier</h3>
          <ol style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 7, fontSize: 13.5, lineHeight: 1.55, color: K.t2 }}>
            {SOCIAL_RULES.map((r) => <li key={r}>{r}</li>)}
          </ol>
        </div>
      </section>

      {/* Barre flottante : chercher et filtrer, toujours à portée de main. */}
      <div className="st-dock">
        <div>
          <label style={{ display: "flex", alignItems: "center", gap: 8, padding: "0 14px", height: 38, borderRadius: 999, background: mix("var(--a-t1)", 6), minWidth: 220 }}>
            <Search size={16} color={K.t3} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher une publication" aria-label="Rechercher une publication"
              style={{ flex: 1, minWidth: 0, background: "transparent", border: "none", outline: "none", color: K.t1, fontFamily: FONT, fontSize: 13.5 }} />
          </label>
          {([["all", "Toutes", LayoutGrid], ["carousel", "Carrousels", GalleryHorizontal], ["single", "Images", ImageIcon], ["story", "Stories", Smartphone], ["reel", "Reels", Clapperboard]] as [Kind, string, typeof Search][]).map(([id, l, Ico]) => (
            <button key={id} type="button" className="st-chip" aria-pressed={kind === id} aria-label={l} title={l} onClick={() => setKind(id)}><span className="st-ci"><Ico size={19} strokeWidth={1.7} /></span><span className="st-cl">{l}</span></button>
          ))}
        </div>
      </div>
      <div style={{ height: 24 }} />

      {open !== null && createPortal(
        <div className="admin-scope"><Focus list={flat} index={open} onIndex={setOpen} onClose={() => setOpen(null)} done={done} copy={copy} /></div>, document.body)}
    </div>
  );
}
