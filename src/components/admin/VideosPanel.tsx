/**
 * Marketing › Vidéos : les vidéos de 15 secondes prêtes pour TikTok, Instagram et Facebook,
 * chacune avec sa miniature. On regarde, on télécharge la vidéo et la miniature, on publie.
 */
import { useMemo, useState } from "react";
import { Check, Download, Image as ImageIcon, Loader2, Play } from "lucide-react";
import { C, FONT } from "./adminTheme";
import { FilterChips } from "./layout";
import { MARKETING_VIDEOS, previewUrl, thumbUrl, videoUrl, type MarketingVideo, type MarketingVideoFile, type VideoFormat, type VideoLang } from "@/lib/marketingVideos";

type Serie = "all" | MarketingVideo["serie"];

const mb = (n: number) => `${(n / 1_048_576).toFixed(1).replace(".", ",")} Mo`;
const sec = (n: number) => `${Math.round(n)} s`;

const CSS = `
.vd-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:18px;}
.vd-grid.wide{grid-template-columns:repeat(auto-fill,minmax(320px,1fr));}
.vd-card{background:${C.l1};border:1px solid ${C.bds};border-radius:16px;overflow:hidden;display:flex;flex-direction:column;}
.vd-media{position:relative;background:#111;cursor:pointer;border:0;padding:0;display:block;width:100%;}
.vd-media img,.vd-media video{display:block;width:100%;height:100%;object-fit:cover;}
.vd-play{position:absolute;top:12px;right:12px;width:38px;height:38px;border-radius:99px;background:rgba(20,17,15,.78);color:#fff;display:grid;place-items:center;}
.vd-media:focus-visible{outline:2px solid ${C.t1};outline-offset:-2px;}
.vd-dl{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:34px;padding:0 12px;border-radius:9px;font:500 13px ${FONT};text-decoration:none;flex:1;white-space:nowrap;}
.vd-dl.main{background:${C.accent};color:${C.btnText};}
.vd-dl.alt{background:transparent;color:${C.t1};border:1px solid ${C.bds};}
.vd-dl{cursor:pointer;border:1px solid transparent;}
.vd-dl.alt{border-color:${C.bds};}
.vd-dl.tap{background:#ffc94d;color:#14110f;border-color:transparent;flex-basis:100%;}
.vd-dl:hover{filter:brightness(.94);}
.vd-spin{animation:vd-spin .9s linear infinite;}
@keyframes vd-spin{to{transform:rotate(360deg);}}
@media (prefers-reduced-motion:reduce){.vd-spin{animation:none;}}
.vd-dl:focus-visible{outline:2px solid ${C.t1};outline-offset:2px;}
`;

/* ── Téléchargement sans quitter la plateforme ──────────────────────────
 * Un lien « download » ouvre le fichier en plein écran sur iPad (et l'app installée n'a pas de retour).
 * On charge le fichier en mémoire, puis : feuille de partage sur iPad et téléphone (« Enregistrer la vidéo »,
 * « Enregistrer l'image », AirDrop…), téléchargement depuis la mémoire sur ordinateur. La page reste affichée. */
const cache = new Map<string, Promise<File>>();
function load(src: string, name: string, type: string): Promise<File> {
  let f = cache.get(src);
  if (!f) {
    f = fetch(src).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.blob(); }).then((b) => new File([b], name, { type }));
    f.catch(() => cache.delete(src));
    cache.set(src, f);
  }
  return f;
}
const loaded = new Map<string, File>();
const shareable = (file: File) => {
  try {
    const n = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
    return window.matchMedia("(pointer: coarse)").matches && typeof n.share === "function" && typeof n.canShare === "function" && n.canShare({ files: [file] });
  } catch { return false; }
};
function saveBlob(file: File) {
  const url = URL.createObjectURL(file);
  const a = Object.assign(document.createElement("a"), { href: url, download: file.name });
  document.body.appendChild(a); a.click(); a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

type DlState = "idle" | "loading" | "tap" | "done";

function DownloadButton({ src, name, type, label, icon, main }: { src: string; name: string; type: string; label: string; icon: React.ReactNode; main?: boolean }) {
  const [state, setState] = useState<DlState>("idle");
  const finish = () => { setState("done"); window.setTimeout(() => setState("idle"), 2200); };
  const go = async () => {
    if (state === "loading") return;
    // Fichier déjà en mémoire : le partage part dans le même toucher (exigé par Safari).
    const ready = loaded.get(src);
    if (ready) {
      if (shareable(ready)) {
        try { await navigator.share({ files: [ready] }); finish(); } catch (e) { setState((e as Error).name === "AbortError" ? "idle" : "tap"); }
      } else { saveBlob(ready); finish(); }
      return;
    }
    setState("loading");
    try {
      const file = await load(src, name, type);
      loaded.set(src, file);
      if (!shareable(file)) { saveBlob(file); finish(); return; }
      try { await navigator.share({ files: [file] }); finish(); }
      catch (e) {
        // Safari refuse le partage après un chargement trop long : un second toucher l'ouvre tout de suite.
        setState((e as Error).name === "AbortError" ? "idle" : "tap");
      }
    } catch { setState("idle"); }
  };
  const text = state === "loading" ? "Chargement…" : state === "tap" ? "Toucher pour enregistrer" : state === "done" ? "Prêt" : label;
  const ico = state === "loading" ? <Loader2 className="vd-spin" style={{ width: 14, height: 14 }} />
    : state === "done" ? <Check style={{ width: 14, height: 14 }} /> : icon;
  return (
    <button type="button" className={`vd-dl ${main ? "main" : "alt"}${state === "tap" ? " tap" : ""}`} onClick={() => void go()} aria-busy={state === "loading"}>
      {ico}{text}
    </button>
  );
}

function VideoCard({ v, f }: { v: MarketingVideo; f: MarketingVideoFile }) {
  const [playing, setPlaying] = useState(false);
  const label = v.ep === 0 ? "Teaser" : `Épisode ${v.ep}`;
  const base = `ooble-${v.ep === 0 ? "teaser" : `ep${v.ep}`}-${f.lang}-${f.format === "9x16" ? "vertical" : "horizontal"}`;
  return (
    <div className="vd-card">
      <div style={{ aspectRatio: f.format === "9x16" ? "9 / 16" : "16 / 9" }}>
        {playing ? (
          <video className="vd-media" style={{ height: "100%" }} src={videoUrl(f)} poster={previewUrl(f)} controls autoPlay playsInline onEnded={() => setPlaying(false)} />
        ) : (
          <button type="button" className="vd-media" style={{ height: "100%" }} onClick={() => setPlaying(true)} aria-label={`Lire : ${v.title}`}>
            <img src={previewUrl(f)} alt="" loading="lazy" />
            <span className="vd-play"><Play style={{ width: 16, height: 16, marginLeft: 2 }} fill="currentColor" /></span>
          </button>
        )}
      </div>
      <div style={{ padding: "14px 14px 16px", display: "flex", flexDirection: "column", gap: 12, flex: 1 }}>
        <div>
          <p style={{ margin: 0, fontSize: 11.5, fontWeight: 500, letterSpacing: "0.06em", textTransform: "uppercase", color: C.t3 }}>
            {label} · {f.lang === "fr" ? "Français" : "Anglais"}
          </p>
          <p style={{ margin: "5px 0 0", fontSize: 15, fontWeight: 600, color: C.t1, lineHeight: 1.3 }}>{v.title}</p>
          <p style={{ margin: "4px 0 0", fontSize: 12.5, color: C.t2, fontVariantNumeric: "tabular-nums" }}>
            {sec(f.seconds)} · {f.format === "9x16" ? "vertical" : "horizontal"} · {mb(f.size)}
          </p>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: "auto" }}>
          <DownloadButton main src={videoUrl(f)} name={`${base}.mp4`} type="video/mp4" label="Vidéo" icon={<Download style={{ width: 14, height: 14 }} />} />
          <DownloadButton src={thumbUrl(f)} name={`${base}-miniature.png`} type="image/png" label="Miniature" icon={<ImageIcon style={{ width: 14, height: 14 }} />} />
        </div>
      </div>
    </div>
  );
}

/** `lang` imposé (studio Réseaux sociaux) : le choix de langue suit celui de la page. */
export function VideosPanel({ lang: fixedLang }: { lang?: VideoLang } = {}) {
  const [serie, setSerie] = useState<Serie>("all");
  const [ownLang, setLang] = useState<VideoLang>("fr");
  const lang = fixedLang ?? ownLang;
  const [format, setFormat] = useState<VideoFormat>("9x16");

  const list = useMemo(() => MARKETING_VIDEOS
    .filter((v) => serie === "all" || v.serie === serie)
    .flatMap((v) => v.files.filter((f) => f.lang === lang && f.format === format).map((f) => ({ v, f }))), [serie, lang, format]);

  const count = (s: Serie) => MARKETING_VIDEOS.filter((v) => (s === "all" || v.serie === s) && v.files.some((f) => f.lang === lang && f.format === format)).length;
  const horizontal = MARKETING_VIDEOS.filter((v) => v.files.some((f) => f.format === "16x9")).length;

  return (
    <div style={{ fontFamily: FONT }}>
      <style>{CSS}</style>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "14px 34px", alignItems: "center" }}>
        <FilterChips value={format} onChange={setFormat} options={[
          { id: "9x16", label: "Vertical · TikTok, Reels" },
          { id: "16x9", label: `Horizontal · Facebook, YouTube` },
        ]} />
        {!fixedLang && <FilterChips value={lang} onChange={setLang} options={[{ id: "fr", label: "Français" }, { id: "en", label: "Anglais" }]} />}
      </div>
      <div style={{ marginTop: 16 }}>
        <FilterChips value={serie} onChange={setSerie} options={(["all", "Lancement", "Série 2", "Série 3"] as Serie[]).map((s) => ({
          id: s, label: s === "all" ? "Toutes" : s, count: count(s),
        }))} />
      </div>
      <p style={{ margin: "14px 0 0", fontSize: 13, color: C.t2 }}>
        {list.length} vidéo{list.length > 1 ? "s" : ""}, chacune avec sa miniature.
        {format === "16x9" ? ` Le format horizontal existe pour ${horizontal} vidéos (teaser et série 3).` : " Cliquez sur une image pour regarder la vidéo."}
      </p>
      <div className={`vd-grid${format === "16x9" ? " wide" : ""}`} style={{ marginTop: 20 }}>
        {list.map(({ v, f }) => <VideoCard key={f.name} v={v} f={f} />)}
      </div>
    </div>
  );
}
