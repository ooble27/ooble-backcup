/**
 * Modèles de courriels de campagne (marketing), en français et en anglais.
 *
 * Chaque modèle déclare ses champs modifiables et leurs textes par défaut
 * dans les deux langues, puis produit un courriel HTML complet compatible
 * avec Gmail, Outlook et Apple Mail : mise en page en tableaux, styles en
 * ligne, images PNG/JPG hébergées sur ooble.ca (Gmail n'affiche pas les SVG).
 *
 * Syntaxe des champs texte :
 *   {{prenom}}  → prénom du destinataire ({{firstname}} marche aussi)
 *   {{entreprise}} → raison sociale d'un compte entreprise (sinon « votre entreprise »)
 *   **mot**     → mot en gras (ou en couleur selon le modèle)
 *   retour à la ligne → saut de ligne
 * Champs « lignes » : une entrée par ligne, colonnes séparées par « | ».
 */

import { COMPANY_ADDRESS, COMPANY_LEGAL_NAME, ESM_PERMIT_NUMBER, FINTRAC_MSB_NUMBER } from "./legal";

const SITE = "https://ooble.ca";
const FONT = "Poppins, 'Helvetica Neue', Helvetica, Arial, sans-serif";
const LOGO = `${SITE}/email-assets/logo.png`;

export type EmailLang = "fr" | "en";

// Langue du rendu en cours (le rendu est synchrone).
let L: EmailLang = "fr";
const tr = (fr: string, en: string) => (L === "en" ? en : fr);

// Palette de la marque (pages publiques et courriels uniquement).
const K = {
  forest: "#0f5c45",
  coral: "#ff7a59",
  coralDeep: "#c2462a",
  sun: "#ffc94d",
  mint: "#bfe8d6",
  cream: "#f6f1e7",
  peach: "#ffd2c4",
  sage: "#7cc4a6",
  ink: "#14110f",
  body: "#4a4540",
  mute: "#6b655d",
  line: "#ece7dc",
  ground: "#e9e6df",
};

// ─── Images disponibles ─────────────────────────────────────

export interface EmailImage {
  id: string;
  group: "guide" | "visual" | "illustration";
  label: string;
  labelEn: string;
  /** Version française (aperçus du back-office). */
  url: string;
  /** Hauteur / largeur. */
  ratio: number;
}

const GUIDE_IMAGES: [string, string, string][] = [
  ["ooble-en-une-minute", "Ooble en une minute", "Ooble in one minute"],
  ["creer-un-compte", "Créer un compte", "Create an account"],
  ["verifier-identite", "Vérifier son identité", "Verify your identity"],
  ["acheter-usdc", "Acheter des USDC", "Buy USDC"],
  ["payer-par-interac", "Payer par Interac", "Paying with Interac"],
  ["vendre-usdc", "Vendre des USDC", "Sell USDC"],
  ["votre-securite", "Votre sécurité", "Staying safe"],
];

/** Visuels en aplats de couleur (scènes et pièces), en français et en anglais. */
const VISUALS: [string, string, string][] = [
  ["usdc", "L'USDC", "USDC"],
  ["rate", "USDC et dollar canadien", "USDC and Canadian dollar"],
  ["wallet", "Arrivée à destination", "Arrival"],
  ["transfer", "Paiement confirmé", "Payment confirmed"],
  ["networks", "Les 4 réseaux", "The 4 networks"],
  ["verified", "Le bouclier", "The shield"],
  ["tracker", "La file qui avance", "Moving queue"],
  ["address", "Sur la carte", "On the map"],
  ["invoice", "En déplacement d'affaires", "Business trip"],
  ["phone", "Téléphone en main", "Phone in hand"],
  ["week", "7 jours sur 7", "7 days a week"],
  ["phishing", "Courrier validé", "Checked mail"],
  ["invite", "Les invitations", "Invitations"],
  ["stats", "La communauté", "Community"],
  ["chat", "Conversation avec l'équipe", "Chat with the team"],
  ["welcome", "Bienvenue à la fenêtre", "Welcome at the window"],
  ["hello", "Bonjour !", "Hello!"],
  ["new", "Nouveau", "New"],
  ["thanks", "Merci !", "Thank you!"],
  ["speed", "En quelques minutes", "In minutes"],
  ["interac", "Virement Interac envoyé", "Interac transfer sent"],
  ["direct", "Directement dans le portefeuille", "Straight to the wallet"],
  ["lock", "Compte protégé", "Protected account"],
  ["canada", "Pensé pour le Canada", "Built for Canada"],
  ["bnb", "BNB Chain", "BNB Chain"],
  ["polygon", "Polygon", "Polygon"],
  ["solana", "Solana", "Solana"],
  ["avalanche", "Avalanche", "Avalanche"],
  ["support", "Le service client", "Customer support"],
  ["team", "L'équipe", "The team"],
  ["fans", "Les supporters", "Fans"],
  ["gift", "Le cadeau", "The gift"],
  ["birthday", "Ballons et cadeau", "Balloons and gift"],
  ["couple", "À deux sur le banc", "Together on a bench"],
  ["choose", "Faire son choix", "Making a choice"],
  ["client", "Une cliente et son chien", "A client and her dog"],
  ["door", "La porte qui s'ouvre", "Opening door"],
  ["shopping", "Lèche-vitrine", "Window shopping"],
  ["maintenance", "Maintenance", "Maintenance"],
];

/** Hauteur / largeur : tous les visuels font 840 × 702, sur un aplat de couleur. */
const VISUAL_RATIO: Record<string, number> = Object.fromEntries(VISUALS.map(([slug]) => [slug, 702 / 840]));

/**
 * Illustrations isométriques (traits noirs, dégradé pêche et menthe, fond transparent), au style de Terex :
 * c'est la série proposée dans le sélecteur. Hauteur / largeur en dernier.
 */
const ISO: [string, string, string, number][] = [
  ["exchange", "USDC et dollar canadien", "USDC and Canadian dollar", 1.0125],
  ["stack", "Pile d'USDC", "Stack of USDC", 0.962],
  ["wallet", "Portefeuille USDC", "USDC wallet", 1.1533],
  ["chart", "Courbe du taux", "Rate chart", 1.1193],
  ["networks", "Les réseaux", "The networks", 1.1266],
  ["transfer", "Le virement", "The transfer", 1.1441],
  ["bank", "La banque", "The bank", 1.0641],
  ["canada", "Au Canada", "In Canada", 0.9348],
  ["address", "Adresse du portefeuille", "Wallet address", 1.1206],
  ["otc", "Desk OTC", "OTC desk", 1.1159],
  ["phone", "Paiement validé", "Payment confirmed", 1.2118],
  ["security", "Bouclier et clé", "Shield and key", 0.9026],
  ["lock", "Cadenas", "Padlock", 1.1447],
  ["idcard", "Pièce d'identité", "ID card", 0.9625],
  ["profile", "Profil", "Profile", 1.042],
  ["referral", "Parrainage", "Referral", 0.8333],
  ["gift", "Le cadeau", "The gift", 1.3672],
  ["bell", "Notification", "Notification", 1.1158],
  ["chat", "Le support", "Support", 0.8029],
  ["envelope", "Courrier", "Mail", 1.0628],
  ["megaphone", "Annonce", "Announcement", 0.9411],
  ["calendar", "Ouvert 7 j/7", "Open 7 days a week", 1.0774],
  ["speed", "Chronomètre", "Stopwatch", 1.1443],
  ["hourglass", "En attente", "Pending", 1.2554],
  ["pin", "Sur la carte", "On the map", 0.8539],
];

/** Les anciennes illustrations plates (« ill:… ») ne sont plus proposées : chacune reçoit son équivalent isométrique. */
const FLAT_TO_ISO: Record<string, string> = {
  signup: "profile", individual: "profile", business: "bank", login: "lock", reset: "lock", phone: "phone",
  coins: "networks", transfer: "transfer", shield: "security", notify: "bell", celebrate: "gift", laptop: "chart",
  mail: "envelope", calendar: "calendar", chat: "chat", growth: "chart", wallet: "wallet", gift: "gift",
  team: "referral", city: "bank", idcard: "idcard", approved: "phone",
};

/** Ancienne liste des illustrations plates (gardée pour mémoire : les fichiers restent servis). */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const ILLUSTRATIONS: [string, string, string][] = [
  ["signup", "Inscription", "Sign-up"],
  ["individual", "Particulier", "Individual"],
  ["business", "Entreprise", "Business"],
  ["login", "Connexion", "Sign-in"],
  ["reset", "Mot de passe", "Password"],
  ["phone", "Téléphone et app", "Phone and app"],
  ["coins", "Pièces des réseaux", "Network coins"],
  ["transfer", "Virement vers USDC", "Transfer to USDC"],
  ["shield", "Bouclier de sécurité", "Security shield"],
  ["notify", "Notifications", "Notifications"],
  ["celebrate", "Célébration", "Celebration"],
  ["laptop", "Ordinateur", "Laptop"],
  ["mail", "Courrier", "Mail"],
  ["calendar", "Calendrier", "Calendar"],
  ["chat", "Conversation", "Conversation"],
  ["growth", "Croissance", "Growth"],
  ["wallet", "Portefeuille", "Wallet"],
  ["gift", "Cadeau", "Gift"],
  ["team", "Équipe", "Team"],
  ["city", "Ville et entreprises", "City and business"],
  ["idcard", "Pièce d'identité", "ID card"],
  ["approved", "Validé", "Approved"],
];

export const EMAIL_IMAGES: EmailImage[] = [
  ...GUIDE_IMAGES.map(([slug, label, labelEn]) => ({
    id: `guide:${slug}`, group: "guide" as const, label, labelEn,
    url: `${SITE}/guides/videos/${slug}-fr.jpg`, ratio: 720 / 1280,
  })),
  ...VISUALS.map(([slug, label, labelEn]) => ({
    id: `vis:${slug}`, group: "visual" as const, label, labelEn,
    url: `${SITE}/email-assets/v-${slug}-fr.png`, ratio: VISUAL_RATIO[slug] ?? 0.625,
  })),
  ...ISO.map(([slug, label, labelEn, ratio]) => ({
    id: `iso:${slug}`, group: "illustration" as const, label, labelEn,
    url: `${SITE}/email-assets/iso-${slug}.png`, ratio,
  })),
];

interface ResolvedImage { url: string; alt: string; ratio: number; id: string }

/** Image dans la langue du rendu (les vignettes des guides existent en anglais). */
/** Anciens identifiants d'images (campagnes enregistrées avant l'USDC). */
const IMAGE_ALIAS: Record<string, string> = { "guide:acheter-usdt": "guide:acheter-usdc", "guide:vendre-usdt": "guide:vendre-usdc" };

function image(id: string): ResolvedImage {
  id = IMAGE_ALIAS[id] ?? id;
  if (id.startsWith("ill:")) id = `iso:${FLAT_TO_ISO[id.slice(4)] ?? "phone"}`;
  const img = EMAIL_IMAGES.find((i) => i.id === id) ?? EMAIL_IMAGES[0];
  const url = L !== "en" || img.group === "illustration" ? img.url : img.group === "guide" ? img.url.replace(/-fr\.jpg$/, "-en.jpg") : img.url.replace(/-fr\.png$/, "-en.png");
  const alt = img.group === "guide"
    ? tr(`Vidéo : ${img.label}`, `Video: ${img.labelEn}`)
    : tr(img.label, img.labelEn);
  return { url, alt, ratio: img.ratio, id: img.id };
}

/** Page du guide vidéo correspondant à une image, sinon le centre des guides. */
/** Les visuels qui remplacent une vignette vidéo mènent au guide du même sujet. */
const VISUAL_GUIDE: Record<string, string> = { "vis:interac": "payer-par-interac", "vis:lock": "votre-securite", "vis:direct": "acheter-usdc", "vis:welcome": "ooble-en-une-minute" };
function guideUrlFor(imageId: string): string {
  const id = IMAGE_ALIAS[imageId] ?? imageId;
  if (VISUAL_GUIDE[id]) return `/guide/${VISUAL_GUIDE[id]}`;
  return id.startsWith("guide:") ? `/guide/${id.slice(6)}` : "/guide";
}

const NETWORKS = [
  { name: "BNB Chain", std: "BEP20", note: ["Frais bas, très répandu", "Low fees, widely used"], icon: `${SITE}/email-assets/coin-bnb.png` },
  { name: "Polygon", std: "POL", note: ["Frais très bas", "Very low fees"], icon: `${SITE}/email-assets/coin-matic.png` },
  { name: "Solana", std: "SOL", note: ["Règlement quasi instantané", "Near-instant settlement"], icon: `${SITE}/email-assets/coin-sol.png` },
  { name: "Avalanche", std: "C-Chain", note: ["Rapide, frais modérés", "Fast, moderate fees"], icon: `${SITE}/email-assets/coin-avax.png` },
];

// ─── Types ──────────────────────────────────────────────────

export type FieldKind = "text" | "textarea" | "url" | "lines" | "image";

export interface TemplateField {
  key: string;
  label: string;
  kind: FieldKind;
  /** Aide sous le champ (format des lignes, etc.). */
  hint?: string;
}

export interface RenderCtx {
  prenom: string;
  /** Raison sociale d'un compte entreprise ({{entreprise}}) ; vide → « votre entreprise ». */
  entreprise?: string;
  email: string;
  unsubscribeUrl: string;
  lang: EmailLang;
}

export type TemplateValues = Record<string, string>;

export type TemplateCategory =
  | "Signature" | "Accueil" | "Lancement" | "Éducation" | "Relance" | "Infolettre" | "Offre" | "Annonce" | "Sécurité" | "Saison";

export const TEMPLATE_CATEGORIES: TemplateCategory[] = [
  "Signature", "Accueil", "Lancement", "Éducation", "Relance", "Offre", "Infolettre", "Annonce", "Sécurité", "Saison",
];

export interface CampaignTemplate {
  id: string;
  name: string;
  description: string;
  category: TemplateCategory;
  /** Couleurs de la vignette dans la galerie : fond, accent. */
  swatch: [string, string];
  isNew?: boolean;
  fields: TemplateField[];
  /** Textes par défaut dans chaque langue, y compris `subject` et `preheader`. */
  copy: Record<EmailLang, TemplateValues>;
  body: (v: TemplateValues, ctx: RenderCtx) => string;
  /** Fond de la carte (600 px). */
  cardBg?: string;
  /** Autres angles d'écriture : textes qui remplacent ceux par défaut. */
  variants?: TemplateVariant[];
}

export interface TemplateVariant { id: string; label: string; copy: Record<EmailLang, TemplateValues> }

// ─── Texte ──────────────────────────────────────────────────

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

const NAME_VAR = /\{\{\s*(prenom|firstname)\s*\}\}/gi;

function vars(s: string, ctx: RenderCtx): string {
  let out = s;
  if (!ctx.prenom.trim()) {
    // Prénom inconnu : « {{prenom}}, il ne… » → « Il ne… », « Bonjour {{prenom}}, » → « Bonjour, »
    out = out.replace(/^\s*\{\{\s*(prenom|firstname)\s*\}\}\s*[,:]?\s*(.)/i, (_m, _v, c: string) => c.toUpperCase());
    out = out.replace(/,?\s*\{\{\s*(prenom|firstname)\s*\}\}/gi, "");
  }
  const biz = (ctx.entreprise ?? "").trim() || (ctx.lang === "en" ? "your business" : "votre entreprise");
  return out.replace(NAME_VAR, ctx.prenom.trim()).replace(/\{\{\s*email\s*\}\}/gi, ctx.email)
    // En tête de phrase, « votre entreprise » prend la majuscule.
    .replace(/\{\{\s*(entreprise|company)\s*\}\}/gi, (_m, _v, at: number, all: string) =>
      /^\s*$|[.!?]\s*$/.test(all.slice(0, at).replace(/\*+$/, "")) ? biz.charAt(0).toUpperCase() + biz.slice(1) : biz);
}

/** Texte saisi → HTML sûr : variables, **gras**, sauts de ligne. */
function rich(s: string | undefined, ctx: RenderCtx, strong = ""): string {
  const open = strong ? `<strong style="${strong}">` : "<strong>";
  return esc(vars(s ?? "", ctx).trim())
    .replace(/\*\*(.+?)\*\*/g, `${open}$1</strong>`)
    .replace(/\n/g, "<br>");
}

/** Texte brut avec variables (objet, préentête). */
export function plainText(s: string, ctx: RenderCtx): string {
  return vars(s, ctx).trim();
}

function lines(s: string | undefined): string[][] {
  return (s ?? "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => l.split("|").map((c) => c.trim()));
}

function paragraphs(s: string | undefined): string[] {
  return (s ?? "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
}

/** Lien absolu ; les chemins du site passent sous /en pour l'anglais. */
function href(u: string | undefined): string {
  const url = (u ?? "").trim();
  if (!url) return SITE + (L === "en" ? "/en" : "");
  if (/^(https?:|mailto:)/i.test(url)) return esc(url);
  if (url.startsWith("/")) {
    const path = L === "en" && !/^\/en(\/|$)/.test(url) ? `/en${url === "/" ? "" : url}` : url;
    return esc(SITE + path);
  }
  if (url.includes("@") && !url.includes("/")) return esc(`mailto:${url}`);
  return esc(`https://${url}`);
}

// ─── Briques ────────────────────────────────────────────────

const P = (pad: string, inner: string, extra = "") =>
  `<tr><td class="px" style="padding:${pad};${extra}">${inner}</td></tr>`;

const gap = (h: number) => `<div style="height:${h}px;line-height:${h}px;font-size:1px;">&nbsp;</div>`;

function btn(label: string, url: string, bg: string, fg: string, opts: { radius?: number; block?: boolean; size?: number; border?: string } = {}): string {
  const r = opts.radius ?? 12;
  const size = opts.size ?? 15;
  const width = opts.block ? ' width="100%"' : "";
  const border = opts.border ? `border:1px solid ${opts.border};` : "";
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0"${width}><tr><td align="center" bgcolor="${bg}" style="border-radius:${r}px;background:${bg};${border}">
<a href="${href(url)}" style="display:${opts.block ? "block" : "inline-block"};padding:16px 28px;font-family:${FONT};font-size:${size}px;font-weight:600;line-height:1.2;color:${fg};text-decoration:none;border-radius:${r}px;">${esc(label)}</a>
</td></tr></table>`;
}

function brand(color: string, right = "", rightColor = color, rightStyle = ""): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td style="vertical-align:middle;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td style="vertical-align:middle;"><img src="${LOGO}" width="30" height="30" alt="" style="display:block;border-radius:8px;"></td>
<td style="vertical-align:middle;padding-left:10px;font-family:${FONT};font-size:18px;font-weight:600;color:${color};">Ooble</td>
</tr></table></td>
${right ? `<td align="right" style="vertical-align:middle;font-family:${FONT};font-size:12px;color:${rightColor};${rightStyle}">${right}</td>` : ""}
</tr></table>`;
}

function pill(text: string, bg: string, fg: string): string {
  return `<span style="display:inline-block;padding:6px 12px;border-radius:99px;background:${bg};color:${fg};font-family:${FONT};font-size:11.5px;font-weight:600;line-height:1.2;">${text}</span>`;
}

const h1 = (html: string, color: string, size = 40, weight = 600) =>
  `<h1 class="h1" style="margin:0;font-family:${FONT};font-size:${size}px;line-height:1.08;font-weight:${weight};letter-spacing:-0.03em;color:${color};">${html}</h1>`;

const h2 = (html: string, color: string = K.ink, size = 22) =>
  `<h2 style="margin:0;font-family:${FONT};font-size:${size}px;line-height:1.25;font-weight:600;letter-spacing:-0.02em;color:${color};">${html}</h2>`;

const para = (html: string, color: string = K.body, size = 16, margin = "0") =>
  `<p style="margin:${margin};font-family:${FONT};font-size:${size}px;line-height:1.6;color:${color};">${html}</p>`;

const eyebrow = (text: string, color: string) =>
  `<p style="margin:0;font-family:${FONT};font-size:11.5px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:${color};">${text}</p>`;

/** Image cliquable pleine largeur, avec pastille « vidéo » facultative. */
function picture(img: ResolvedImage, link: string, width: number, opts: { radius?: number; badge?: string; badgeBg?: string; badgeFg?: string } = {}): string {
  if (img.id.startsWith("iso:")) return `<a href="${href(link)}" style="text-decoration:none;">${art(img, width)}</a>`;
  const height = Math.round(width * img.ratio);
  const r = opts.radius ?? 16;
  const badge = opts.badge
    ? `<tr><td style="padding-top:10px;"><a href="${href(link)}" style="display:inline-block;padding:9px 14px;border-radius:99px;background:${opts.badgeBg ?? K.ink};color:${opts.badgeFg ?? "#ffffff"};font-family:${FONT};font-size:13px;font-weight:600;text-decoration:none;">&#9654;&#xFE0E;&nbsp; ${esc(opts.badge)}</a></td></tr>`
    : "";
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
<tr><td><a href="${href(link)}"><img class="fluid" src="${img.url}" width="${width}" height="${height}" alt="${esc(img.alt)}" style="display:block;width:${width}px;max-width:100%;height:auto;border:0;border-radius:${r}px;"></a></td></tr>${badge}
</table>`;
}

/** Image seule (illustration), centrée. */
function art(img: ResolvedImage, width: number, maxPct = 100, isoClass = "iso"): string {
  const r = img.id.startsWith("vis:") ? "border-radius:14px;" : "";
  if (img.id.startsWith("iso:")) {
    // Illustration isométrique : taille mesurée (au plus 300 px), centrée ; plafonnée sur téléphone (classe iso / iso-s).
    width = Math.min(width, 300);
    return `<img class="${isoClass}" src="${img.url}" width="${width}" alt="${esc(img.alt)}" style="display:block;width:${width}px;max-width:100%;height:auto;border:0;margin:0 auto;">`;
  }
  return `<img class="fluid" src="${img.url}" width="${width}" alt="${esc(img.alt)}" style="display:block;width:${width}px;max-width:${maxPct}%;height:auto;border:0;${r}">`;
}

/** Grille de cellules sur N colonnes (empilées sur téléphone). */
function grid(cells: string[], cols: number, gapPx = 12): string {
  const rows: string[] = [];
  for (let i = 0; i < cells.length; i += cols) {
    const slice = cells.slice(i, i + cols);
    while (slice.length < cols) slice.push("");
    const tds = slice.map((c, j) => {
      const pl = j === 0 ? 0 : gapPx / 2;
      const pr = j === cols - 1 ? 0 : gapPx / 2;
      return `<td class="stack" width="${Math.floor(100 / cols)}%" valign="top" style="padding:0 ${pr}px ${gapPx}px ${pl}px;">${c}</td>`;
    }).join("");
    rows.push(`<tr>${tds}</tr>`);
  }
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows.join("")}</table>`;
}

/** Boîte à fond coloré (carte). */
function box(inner: string, bg: string, opts: { pad?: string; radius?: number; border?: string } = {}): string {
  const border = opts.border ? `border:1px solid ${opts.border};` : "";
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="${bg}" style="background:${bg};${border}border-radius:${opts.radius ?? 16}px;padding:${opts.pad ?? "20px"};">${inner}</td></tr></table>`;
}

/** Pastille ronde (ou carrée arrondie) avec un chiffre ou un symbole. */
function dot(content: string, bg: string, fg: string, size = 40, opts: { square?: boolean; border?: string; fontSize?: number } = {}): string {
  const r = opts.square ? Math.round(size * 0.3) : 99;
  const border = opts.border ? `border:1.5px solid ${opts.border};` : "";
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="${size}" height="${size}" align="center" valign="middle" bgcolor="${bg}" style="width:${size}px;height:${size}px;border-radius:${r}px;background:${bg};${border}color:${fg};font-family:${FONT};font-size:${opts.fontSize ?? Math.round(size * 0.4)}px;font-weight:600;line-height:1;">${content}</td></tr></table>`;
}

/** Rond numéroté + texte, alignés. */
function numbered(n: string, title: string, text: string, opts: { dotBg: string; dotFg: string; square?: boolean; titleColor?: string; textColor?: string; size?: number }): string {
  const size = opts.size ?? 40;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td width="${size}" valign="top">${dot(n, opts.dotBg, opts.dotFg, size, { square: opts.square })}</td>
<td valign="top" style="padding-left:16px;">
<p style="margin:0;font-family:${FONT};font-size:16px;font-weight:600;line-height:1.35;color:${opts.titleColor ?? K.ink};">${title}</p>
${text ? `<p style="margin:4px 0 0;font-family:${FONT};font-size:14px;line-height:1.55;color:${opts.textColor ?? K.body};">${text}</p>` : ""}
</td></tr></table>`;
}

function networksRow(size = 40): string {
  return NETWORKS.map((n) =>
    `<img src="${n.icon}" width="${size}" height="${size}" alt="${n.name}" style="display:inline-block;width:${size}px;height:${size}px;border:0;margin-left:8px;">`,
  ).join("");
}

/** Liste à puces (coche, flèche…) dans un tableau. */
function bullets(items: string[], mark: string, markColor: string, textColor: string = K.ink, size = 15): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0">${items.map((t) =>
    `<tr><td width="22" valign="top" style="font-family:${FONT};font-size:${size}px;line-height:1.5;color:${markColor};font-weight:700;">${mark}</td><td style="padding:0 0 10px 6px;font-family:${FONT};font-size:${size}px;line-height:1.5;color:${textColor};">${t}</td></tr>`,
  ).join("")}</table>`;
}

interface FooterOpts {
  bg: string;
  color: string;
  link: string;
  links?: [string, string][];
  note?: string;
  top?: string;
}

function footer(ctx: RenderCtx, o: FooterOpts): string {
  const links = (o.links ?? [[tr("Centre d'aide", "Help centre"), "/faq"], [tr("Guides vidéo", "Video guides"), "/guide"], [tr("Nous joindre", "Contact us"), "/contact"]])
    .map(([l, u]) => `<a href="${href(u)}" style="color:${o.link};text-decoration:none;font-weight:500;">${esc(l)}</a>`)
    .join(`&nbsp;&nbsp;·&nbsp;&nbsp;`);
  return `<tr><td class="px" bgcolor="${o.bg}" style="background:${o.bg};padding:26px 32px;${o.top ? `border-top:1px solid ${o.top};` : ""}font-family:${FONT};font-size:12px;line-height:1.65;color:${o.color};">
<p style="margin:0 0 10px;">${links}</p>
${o.note ? `<p style="margin:0 0 10px;">${o.note}</p>` : ""}
<p style="margin:0;">${tr("Vous recevez ce courriel parce que vous êtes inscrit sur ooble.ca.", "You're receiving this email because you signed up at ooble.ca.")} <a href="${esc(ctx.unsubscribeUrl)}" style="color:${o.color};text-decoration:underline;">${tr("Se désabonner", "Unsubscribe")}</a></p>
<p style="margin:6px 0 0;">${COMPANY_LEGAL_NAME} · ${tr(COMPANY_ADDRESS.fr, COMPANY_ADDRESS.en)} · ${tr("Inscrite auprès du CANAFE", "Registered with FINTRAC")} ${FINTRAC_MSB_NUMBER}</p>
</td></tr>`;
}

// ─── Document complet ───────────────────────────────────────

function documentHtml(preheader: string, cardBg: string, rows: string): string {
  return `<!doctype html>
<html lang="${L === "en" ? "en" : "fr"}" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>Ooble</title>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
<style>
body{margin:0;padding:0;-webkit-text-size-adjust:100%;}
table{border-collapse:collapse;}
img{border:0;outline:none;text-decoration:none;}
a{text-decoration:none;}
@media (max-width:620px){
  .card{width:100%!important;}
  .outer{padding:0!important;}
  .px{padding-left:22px!important;padding-right:22px!important;}
  .stack{display:block!important;width:100%!important;padding-left:0!important;padding-right:0!important;}
  .stack-px{display:block!important;width:100%!important;box-sizing:border-box!important;padding-left:22px!important;padding-right:22px!important;}
  .hide-s{display:none!important;}
  .otc-b{padding-top:16px!important;padding-bottom:16px!important;border-right:0!important;border-bottom:1px solid #222224!important;}
  .h1{font-size:32px!important;line-height:1.1!important;}
  .big{font-size:68px!important;}
  .poster{font-size:56px!important;}
  .hide-m{display:none!important;}
  img.fluid{width:100%!important;height:auto!important;}
  img.iso{width:170px!important;max-width:60%!important;height:auto!important;margin:0 auto!important;}
  .lc-card{padding:16px 16px 14px!important;border-radius:20px!important;}
  .lc-c{width:84px!important;}
  img.lc-img{width:84px!important;height:auto!important;}
  .lc-t{font-size:16px!important;}
  .lc-p{font-size:12.5px!important;margin:8px 0 12px!important;}
  .lc-l{font-size:13px!important;}
  .lc-h2 h2{font-size:24px!important;}
  .lc-n{font-size:26px!important;}
  .lc-fin{padding:28px 18px 0!important;}
  .s6-h{font-size:27px!important;}
  .s6-h2{font-size:23px!important;}
  .s6-cv{font-size:24px!important;}
  .s6-cp{padding:14px 22px!important;}
  .s6-big{font-size:46px!important;}
  .s6-t{font-size:15px!important;}
  .s6-p{font-size:12.5px!important;}
  .s6-b{padding:10px 14px!important;font-size:13px!important;}
  img.s6-img{width:80px!important;height:auto!important;}
  img.s6-mini{width:60px!important;height:auto!important;}
  img.s6-art{width:140px!important;height:auto!important;}
  .s6-ic{width:90px!important;}
  .s6-wm{font-size:96px!important;}
  img.iso-s{width:110px!important;max-width:100%!important;height:auto!important;margin:0 auto!important;}
  .sg-art{padding:22px 12px!important;}
  .sg-t{font-size:17px!important;}
  .sg-p{font-size:13.5px!important;}
}
</style>
</head>
<body style="margin:0;padding:0;background:${K.ground};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${esc(preheader)}&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${K.ground}" style="background:${K.ground};">
<tr><td class="outer" align="center" style="padding:32px 12px;">
<table role="presentation" class="card" width="600" cellpadding="0" cellspacing="0" border="0" bgcolor="${cardBg}" style="width:600px;max-width:600px;background:${cardBg};overflow:hidden;font-family:${FONT};color:${K.ink};">
${rows}
</table>
</td></tr>
</table>
</body>
</html>`;
}

// ─── Champs réutilisés ──────────────────────────────────────

const F = {
  subject: { key: "subject", label: "Objet", kind: "text" } as TemplateField,
  preheader: { key: "preheader", label: "Préentête (aperçu dans la boîte)", kind: "text" } as TemplateField,
  headline: { key: "headline", label: "Titre", kind: "textarea" } as TemplateField,
  intro: { key: "intro", label: "Texte", kind: "textarea" } as TemplateField,
  cta: { key: "cta", label: "Bouton", kind: "text" } as TemplateField,
  ctaUrl: { key: "ctaUrl", label: "Lien du bouton", kind: "url" } as TemplateField,
};

const STEPS_HINT = "Une étape par ligne : Titre | description";

// ─── Modèles ────────────────────────────────────────────────

const lancement: CampaignTemplate = {
  id: "lancement",
  name: "Lancement",
  description: "Courriel long en sections : en-tête noir, la fenêtre qui s'ouvre, cartes à bord épais, chiffres, appel final avec la mascotte. Pour annoncer l'ouverture : les boutons mènent à la vérification d'identité.",
  category: "Lancement",
  swatch: ["#ffc94d", "#141414"],
  fields: [
    F.subject, F.preheader,
    { key: "eyebrow", label: "Petit titre", kind: "text" },
    { key: "headline", label: "Titre", kind: "text" },
    { key: "highlight", label: "Titre, suite en jaune", kind: "text" },
    F.intro,
    { key: "image", label: "Image", kind: "image" },
    F.cta, F.ctaUrl,
    { key: "sectionTitle", label: "Titre des cartes", kind: "text" },
    { key: "cards", label: "Cartes", kind: "lines", hint: "Une carte par ligne : Étiquette | Texte | Bouton | image (iso:exchange…)" },
    { key: "stats", label: "Chiffres", kind: "lines", hint: "Trois lignes : Chiffre | Légende" },
    { key: "closingTitle", label: "Titre final", kind: "text" },
    { key: "closing", label: "Texte final", kind: "text" },
    { key: "cta2", label: "Bouton final", kind: "text" },
  ],
  copy: {
    fr: {
      subject: "C'est ouvert : achetez vos USDC par Interac",
      preheader: "Votre compte est prêt. Il ne reste qu'à vérifier votre identité.",
      eyebrow: "C'est officiel",
      headline: "Ooble est ouvert.",
      highlight: "Vos USDC en dollars canadiens.",
      intro: "Bonjour {{prenom}}, votre compte est prêt. Vérifiez votre identité une seule fois, puis achetez et vendez des USDC par virement Interac.",
      image: "vis:welcome",
      cta: "Vérifier mon identité",
      ctaUrl: "/app/verification",
      sectionTitle: "Tout ce que vous pouvez faire",
      cards: [
        "Acheter des USDC | Payez par Interac, recevez vos USDC dans votre wallet en quelques minutes. | Acheter | iso:exchange",
        "Vendre des USDC | Envoyez vos USDC, recevez des dollars canadiens par Interac. | Vendre | iso:transfer",
        "Desk OTC | Pour les montants à partir de 10 000 $, un conseiller s'occupe de tout. | Découvrir | iso:otc",
        "Vérification | Une pièce d'identité, un selfie et une preuve d'adresse. Une seule fois. | Vérifier | iso:idcard",
      ].join("\n"),
      stats: ["4 | Blockchains", "15 min | Taux garanti", "5 min | Vérification"].join("\n"),
      closingTitle: "Il ne vous reste qu'une étape.",
      closing: "Vérifiez votre identité maintenant : c'est la loi canadienne, et c'est fait une seule fois.",
      cta2: "Vérifier mon identité",
    },
    en: {
      subject: "We're open: buy your USDC with Interac",
      preheader: "Your account is ready. All that's left is to verify your identity.",
      eyebrow: "It's official",
      headline: "Ooble is open.",
      highlight: "Your USDC in Canadian dollars.",
      intro: "Hi {{prenom}}, your account is ready. Verify your identity once, then buy and sell USDC by Interac e-Transfer.",
      image: "vis:welcome",
      cta: "Verify my identity",
      ctaUrl: "/app/verification",
      sectionTitle: "Everything you can do",
      cards: [
        "Buy USDC | Pay by Interac, receive your USDC in your wallet within minutes. | Buy | iso:exchange",
        "Sell USDC | Send your USDC, receive Canadian dollars by Interac. | Sell | iso:transfer",
        "OTC desk | For amounts from $10,000, an advisor handles everything. | Discover | iso:otc",
        "Verification | A photo ID, a selfie and a proof of address. Just once. | Verify | iso:idcard",
      ].join("\n"),
      stats: ["4 | Blockchains", "15 min | Locked rate", "5 min | Verification"].join("\n"),
      closingTitle: "Just one step left.",
      closing: "Verify your identity now: it's Canadian law, and you only do it once.",
      cta2: "Verify my identity",
    },
  },
  cardBg: "#fff3cf",
  // Sur le modèle d'un courriel en sections : noir en tête, jaune Ooble pour l'action,
  // cartes blanches, jaunes ou noires à bord épais, étiquettes surlignées, boutons à flèche.
  body: (v, ctx) => {
    const INK = "#141414", YEL = "#ffc94d", SOFT = "#fff3cf", WHITE = "#ffffff";
    const img = image(v.image);
    const arrow = (bg: string, fg: string) =>
      `<td width="34" valign="middle"><table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr><td width="34" height="34" align="center" valign="middle" bgcolor="${bg}" style="width:34px;height:34px;border-radius:99px;background:${bg};color:${fg};font-family:Arial,sans-serif;font-size:17px;font-weight:700;line-height:1;">&#8599;</td></tr></table></td>`;
    const link = (label: string, url: string, bg: string, fg: string, color: string) =>
      `<a href="${href(url)}" style="text-decoration:none;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>${arrow(bg, fg)}<td class="lc-l" valign="middle" style="padding-left:10px;font-family:${FONT};font-size:16px;font-weight:600;color:${color};">${esc(label)}</td></tr></table></a>`;
    const pill = (label: string, url: string, bg: string, fg: string, abg: string, afg: string) =>
      `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;margin:0 auto;"><tr><td bgcolor="${bg}" style="background:${bg};border-radius:999px;padding:8px 26px 8px 8px;">
<a href="${href(url)}" style="text-decoration:none;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>${arrow(abg, afg)}<td valign="middle" style="padding-left:12px;font-family:${FONT};font-size:17px;font-weight:600;color:${fg};">${esc(label)}</td></tr></table></a></td></tr></table>`;
    const mark = (text: string, bg: string, fg: string) =>
      `<span style="background:${bg};color:${fg};padding:2px 8px;border-radius:4px;-webkit-box-decoration-break:clone;box-decoration-break:clone;line-height:1.55;">${text}</span>`;
    const THEMES = [
      { bg: WHITE, fg: INK, mbg: YEL, mfg: INK, abg: INK, afg: YEL },
      { bg: YEL, fg: INK, mbg: INK, mfg: WHITE, abg: INK, afg: YEL },
      { bg: INK, fg: WHITE, mbg: WHITE, mfg: INK, abg: WHITE, afg: INK },
    ];
    const cards = lines(v.cards).map(([label, text, btnLabel, pic], i) => {
      const th = THEMES[i % 3];
      const im = image(pic || "iso:exchange");
      return `<tr><td style="padding:0 0 18px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr><td bgcolor="${th.bg}" style="background:${th.bg};border:3px solid ${INK};border-bottom-width:8px;border-radius:26px;padding:24px;" class="lc-card">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td valign="top" style="padding-right:12px;">
<p class="lc-t" style="margin:0;font-family:${FONT};font-size:25px;font-weight:700;line-height:1.3;letter-spacing:-0.01em;">${mark(esc(label ?? ""), th.mbg, th.mfg)}</p>
<p class="lc-p" style="margin:12px 0 18px;font-family:${FONT};font-size:15px;line-height:1.55;color:${th.fg};">${rich(text, ctx)}</p>
${link(btnLabel || v.cta, v.ctaUrl, th.abg, th.afg, th.fg)}
</td>
<td class="lc-c" width="170" valign="middle" align="center"><img class="lc-img" src="${im.url}" width="150" alt="${esc(im.alt)}" style="display:block;width:150px;max-width:100%;height:auto;border:0;margin:0 auto;"></td>
</tr></table></td></tr></table></td></tr>`;
    }).join("");
    const stats = lines(v.stats).slice(0, 3).map(([n, l]) =>
      `<td width="33%" align="center" valign="top" style="padding:10px 4px;"><p class="lc-n" style="margin:0;font-family:${FONT};font-size:40px;white-space:nowrap;font-weight:700;line-height:1;letter-spacing:-0.03em;color:${YEL};">${esc(n ?? "")}</p><p style="margin:8px 0 0;font-family:${FONT};font-size:14px;line-height:1.4;color:#e8e2cf;">${esc(l ?? "")}</p></td>`,
    ).join("");
    const footBtn = (label: string, url: string) =>
      `<td width="50%" style="padding:5px;"><a href="${href(url)}" style="display:block;background:#242424;border-radius:10px;padding:15px 8px;text-align:center;font-family:${FONT};font-size:14px;font-weight:600;color:${WHITE};text-decoration:none;">${esc(label)}</a></td>`;
    return [
      `<tr><td align="center" bgcolor="${INK}" style="background:${INK};padding:26px 32px;"><table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 auto;"><tr><td valign="middle"><img src="${LOGO}" width="30" height="30" alt="" style="display:block;border-radius:8px;"></td><td valign="middle" style="padding-left:10px;font-family:${FONT};font-size:19px;font-weight:600;color:${WHITE};">Ooble</td></tr></table></td></tr>`,
      `<tr><td class="px" align="center" bgcolor="${INK}" style="background:${INK};padding:30px 32px 0;text-align:center;">
        ${eyebrow(rich(v.eyebrow, ctx), YEL)}${gap(14)}
        <h1 class="h1" style="margin:0;font-family:${FONT};font-size:46px;line-height:1.08;font-weight:700;letter-spacing:-0.03em;color:${WHITE};">${rich(v.headline, ctx)}<br><span style="color:${YEL};">${rich(v.highlight, ctx)}</span></h1>
        ${para(rich(v.intro, ctx), "#d9d6cc", 16, "18px auto 26px")}
        ${pill(v.cta, v.ctaUrl, YEL, INK, INK, YEL)}${gap(30)}
      </td></tr>`,
      `<tr><td bgcolor="${INK}" style="background:${INK};padding:0 32px;"><img class="fluid" src="${img.url}" width="536" alt="${esc(img.alt)}" style="display:block;width:536px;max-width:100%;height:auto;border:0;border-radius:26px 26px 0 0;"></td></tr>`,
      `<tr><td bgcolor="${INK}" style="background:${INK};padding:0;line-height:0;font-size:0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr><td bgcolor="${SOFT}" style="background:${SOFT};height:48px;border-radius:300px 300px 0 0 / 48px 48px 0 0;line-height:48px;font-size:1px;">&nbsp;</td></tr></table></td></tr>`,
      `<tr><td bgcolor="${SOFT}" class="px lc-h2" style="background:${SOFT};padding:6px 32px 8px;text-align:center;">${h2(rich(v.sectionTitle, ctx), INK, 34)}${gap(26)}</td></tr>`,
      `<tr><td class="px" bgcolor="${SOFT}" style="background:${SOFT};padding:0 32px 18px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${cards}</table></td></tr>`,
      `<tr><td bgcolor="${INK}" style="background:${INK};padding:34px 26px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${stats}</tr></table></td></tr>`,
      `<tr><td class="px" bgcolor="${SOFT}" style="background:${SOFT};padding:36px 32px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr><td align="center" bgcolor="${YEL}" style="background:${YEL};border:3px solid ${INK};border-bottom-width:8px;border-radius:30px;padding:40px 28px 0;text-align:center;" class="lc-h2 lc-fin">
        ${h2(rich(v.closingTitle, ctx), INK, 34)}
        ${para(rich(v.closing, ctx), INK, 16, "14px auto 24px")}
        ${pill(v.cta2 || v.cta, v.ctaUrl, INK, WHITE, YEL, INK)}${gap(26)}
        <img src="${SITE}/email-assets/mascot-peek.png" width="170" height="104" alt="" style="display:block;width:170px;height:104px;border:0;margin:0 auto;">
      </td></tr></table></td></tr>`,
      `<tr><td class="px" bgcolor="${INK}" style="background:${INK};padding:30px 27px 8px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${footBtn(tr("Centre d'aide", "Help centre"), "/faq")}${footBtn(tr("Guides vidéo", "Video guides"), "/guide")}</tr><tr>${footBtn(tr("Desk OTC", "OTC desk"), "/otc")}${footBtn(tr("Nous joindre", "Contact us"), "/contact")}</tr></table></td></tr>`,
      `<tr><td class="px" align="center" bgcolor="${INK}" style="background:${INK};padding:18px 32px 32px;text-align:center;font-family:${FONT};font-size:12px;line-height:1.7;color:#a9a59b;">
        <p style="margin:0;">${COMPANY_LEGAL_NAME} · ${tr(COMPANY_ADDRESS.fr, COMPANY_ADDRESS.en)}</p>
        <p style="margin:2px 0 0;">${tr("Inscrite auprès du CANAFE", "Registered with FINTRAC")} ${FINTRAC_MSB_NUMBER}</p>
        <p style="margin:10px 0 0;">${tr("Vous recevez ce courriel parce que vous êtes inscrit sur ooble.ca.", "You're receiving this email because you signed up at ooble.ca.")} <a href="${esc(ctx.unsubscribeUrl)}" style="color:#e8e2cf;text-decoration:underline;">${tr("Se désabonner", "Unsubscribe")}</a></p>
      </td></tr>`,
    ].join("");
  },
};

const guideInterac: CampaignTemplate = {
  id: "guide-interac",
  name: "Guide Interac",
  description: "Fond crème, vidéo en vedette et quatre règles en cartes. Pour expliquer une procédure.",
  category: "Éducation",
  swatch: [K.cream, K.coral],
  cardBg: K.cream,
  fields: [
    F.subject, F.preheader,
    { key: "label", label: "Étiquette", kind: "text" },
    { key: "headline", label: "Titre", kind: "text" },
    { key: "highlight", label: "Titre, suite en corail", kind: "text" },
    F.intro,
    { key: "image", label: "Vidéo / image", kind: "image" },
    { key: "videoLabel", label: "Texte sur la vidéo", kind: "text" },
    { key: "rules", label: "Règles", kind: "lines", hint: "Une règle par ligne : Titre | description (utilisez **mot** pour le gras)" },
    F.cta, F.ctaUrl,
  ],
  copy: {
    fr: {
      subject: "4 règles pour que vos USDC partent tout seuls",
      preheader: "Le bon destinataire, le montant exact, la référence et un compte à votre nom.",
      label: "Guide",
      headline: "Vos USDC en quelques minutes :",
      highlight: "4 règles pour le virement Interac.",
      intro: "Quand votre virement respecte ces 4 règles, il est reconnu automatiquement et vos USDC partent tout seuls.",
      image: "vis:interac",
      videoLabel: "Voir la vidéo · 1 min",
      rules: [
        "Le bon destinataire | Envoyez à **interac@ooble.ca**. Le dépôt est automatique : aucune question de sécurité.",
        "Le montant exact | Au cent près, en un seul virement. N'arrondissez pas et ne payez pas deux ordres ensemble.",
        "La référence | Dans le message, seulement la référence de l'ordre, qui commence par **OOB**.",
        "Un compte à votre nom | Le même nom que sur Ooble. Le paiement d'une autre personne est remboursé.",
      ].join("\n"),
      cta: "Acheter des USDC",
      ctaUrl: "/app/acheter",
    },
    en: {
      subject: "4 rules so your USDC go out on their own",
      preheader: "The right recipient, the exact amount, the reference and an account in your name.",
      label: "Guide",
      headline: "Your USDC in minutes:",
      highlight: "4 rules for your Interac transfer.",
      intro: "When your transfer follows these 4 rules, it's matched automatically and your USDC go out on their own.",
      image: "vis:interac",
      videoLabel: "Watch the video · 1 min",
      rules: [
        "The right recipient | Send to **interac@ooble.ca**. It's on autodeposit: no security question.",
        "The exact amount | To the cent, in a single transfer. Don't round it and don't pay two orders together.",
        "The reference | In the message, only the order reference, which starts with **OOB**.",
        "An account in your name | The same name as on Ooble. A payment from someone else is refunded.",
      ].join("\n"),
      cta: "Buy USDC",
      ctaUrl: "/app/acheter",
    },
  },
  body: (v, ctx) => {
    const img = image(v.image);
    const cells = lines(v.rules).map(([t, d], i) => box(
      `<p style="margin:0 0 10px;font-family:${FONT};font-size:30px;font-weight:600;line-height:1;color:${K.coral};">${i + 1}</p>
       <p style="margin:0 0 8px;font-family:${FONT};font-size:15px;font-weight:600;color:${K.ink};">${esc(t ?? "")}</p>
       <p style="margin:0;font-family:${FONT};font-size:13.5px;line-height:1.55;color:${K.body};">${rich(d, ctx, `color:${K.ink};`)}</p>`,
      "#ffffff",
    ));
    return [
      P("24px 32px", brand(K.ink, esc(v.label).toUpperCase(), K.coralDeep, "font-weight:600;letter-spacing:0.12em;")),
      P("8px 32px 24px", `${h1(`${rich(v.headline, ctx)} <span style="color:${K.coralDeep};">${rich(v.highlight, ctx)}</span>`, K.ink, 38)}${para(rich(v.intro, ctx), K.body, 16, "16px 0 0")}`),
      P("0 32px", picture(img, guideUrlFor(v.image), 536, { radius: 18, badge: v.videoLabel, badgeBg: K.ink })),
      P("28px 32px 0", grid(cells, 2)),
      `<tr><td class="px" style="padding:16px 32px 36px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td valign="middle">${btn(v.cta, v.ctaUrl, K.ink, "#ffffff")}</td>
        <td align="right" valign="middle"><img src="${SITE}/email-assets/interac.png" width="60" alt="Interac" style="display:block;width:60px;height:auto;border:0;"></td>
      </tr></table></td></tr>`,
      footer(ctx, {
        bg: K.ink, color: "#b5aea4", link: K.peach,
        links: [[tr("Questions sur Interac", "Interac questions"), "/faq/payer-par-interac"], [tr("Nous joindre", "Contact us"), "/contact"]],
        note: tr("Ooble ne vous demandera jamais un code ou un mot de passe. Nos courriels viennent seulement de ooble.ca.", "Ooble will never ask you for a code or a password. Our emails only come from ooble.ca."),
      }),
    ].join("");
  },
};

const relanceKyc: CampaignTemplate = {
  id: "relance-kyc",
  name: "Relance vérification",
  description: "Style du lancement (noir et jaune, grosses cartes). Pour les clients inscrits qui n'ont pas vérifié leur identité.",
  category: "Relance",
  swatch: ["#141414", "#ffc94d"],
  fields: lancement.fields,
  copy: {
    fr: {
      subject: "{{prenom}}, votre compte ne peut pas encore acheter d'USDC",
      preheader: "Il manque votre vérification d'identité. 5 minutes, et c'est réglé pour de bon.",
      eyebrow: "Action requise",
      headline: "{{prenom}}, votre compte est en attente.",
      highlight: "Débloquez-le en 5\u00a0minutes.",
      intro: "Vous êtes inscrit sur Ooble, mais vous ne pouvez encore ni acheter ni vendre d'USDC : votre identité n'est pas vérifiée. La loi canadienne l'exige avant toute transaction. Faites-le maintenant depuis votre téléphone, une seule fois.",
      image: "vis:verified",
      cta: "Débloquer mon compte",
      ctaUrl: "/app/verification",
      sectionTitle: "Préparez ces 3 documents",
      cards: [
        "Une pièce d'identité | Passeport, permis de conduire ou carte d'identité, en cours de validité. | Commencer | iso:idcard",
        "Un selfie | Pris en direct avec votre téléphone, pour confirmer que c'est bien vous. | Commencer | iso:profile",
        "Une preuve d'adresse | Facture ou relevé de moins de 3 mois, à votre nom, avec votre adresse au Canada. | Commencer | iso:address",
      ].join("\n"),
      stats: ["5 min | Pour tout envoyer", "1 fois | Pour toujours", "CANAFE | Ooble y est inscrite"].join("\n"),
      closingTitle: "Ne laissez pas votre compte dormir.",
      closing: "Les achats et ventes d'USDC par Interac sont ouverts. Envoyez votre dossier aujourd'hui : dès qu'il est approuvé, vous passez votre premier achat. Vos documents sont chiffrés et vérifiés par notre équipe.",
      cta2: "Vérifier mon identité maintenant",
    },
    en: {
      subject: "{{prenom}}, your account can't buy USDC yet",
      preheader: "Your identity check is missing. 5 minutes and it's done for good.",
      eyebrow: "Action required",
      headline: "{{prenom}}, your account is on hold.",
      highlight: "Unlock it in 5\u00a0minutes.",
      intro: "You signed up for Ooble, but you can't buy or sell USDC yet: your identity isn't verified. Canadian law requires it before any transaction. Do it now from your phone, just once.",
      image: "vis:verified",
      cta: "Unlock my account",
      ctaUrl: "/app/verification",
      sectionTitle: "Have these 3 documents ready",
      cards: [
        "A photo ID | Passport, driver's licence or ID card, currently valid. | Get started | iso:idcard",
        "A selfie | Taken live with your phone, to confirm it's really you. | Get started | iso:profile",
        "A proof of address | A bill or statement under 3 months old, in your name, showing your address in Canada. | Get started | iso:address",
      ].join("\n"),
      stats: ["5 min | To send it all", "Once | For good", "FINTRAC | Ooble is registered"].join("\n"),
      closingTitle: "Don't let your account sit idle.",
      closing: "USDC buying and selling by Interac is open. Send your file today: as soon as it's approved, you can make your first purchase. Your documents are encrypted and reviewed by our team.",
      cta2: "Verify my identity now",
    },
  },
  cardBg: "#fff3cf",
  body: (v, ctx) => lancement.body(v, ctx),
};

/** Ticket détachable : deux bords pointillés, une étiquette à gauche, une valeur à droite. */
function couponStub(label: string, value: string, note: string): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td bgcolor="#ffffff" style="background:#ffffff;border:2px dashed ${K.forest};border-radius:14px;padding:16px 18px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td valign="middle" style="font-family:${FONT};"><p style="margin:0;font-size:11px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:${K.mute};">${label}</p>
<p style="margin:4px 0 0;font-size:13px;line-height:1.4;color:${K.body};">${note}</p></td>
<td align="right" valign="middle" style="font-family:${FONT};font-size:30px;font-weight:700;letter-spacing:-0.03em;color:${K.forest};white-space:nowrap;">${value}</td>
</tr></table></td></tr></table>`;
}

const offreBienvenue: CampaignTemplate = {
  id: "offre-bienvenue",
  name: "Offre de bienvenue",
  description: "Coupon vert : 1 % de frais au lieu de 2 % sur les 2 premiers achats, avec le calcul en dollars sur un exemple. Pour les inscrits pas encore vérifiés.",
  category: "Offre",
  swatch: [K.forest, K.sun],
  isNew: true,
  fields: [
    F.subject, F.preheader,
    { key: "eyebrow", label: "Petit titre", kind: "text" },
    F.headline, F.intro, F.cta, F.ctaUrl,
    { key: "receiptTitle", label: "Titre du reçu", kind: "text" },
    { key: "receipt", label: "Lignes du reçu", kind: "lines", hint: "Une ligne par ligne : Libellé | Montant (la dernière ligne est mise en valeur)" },
    { key: "stubs", label: "Tickets", kind: "lines", hint: "Un ticket par ligne : Étiquette | Valeur | Petit texte" },
    { key: "stepsTitle", label: "Titre des étapes", kind: "text" },
    { key: "steps", label: "Étapes", kind: "lines", hint: STEPS_HINT },
    { key: "closing", label: "Texte final", kind: "textarea" },
  ],
  copy: {
    fr: {
      subject: "{{prenom}}, vos frais passent à 1 % sur vos 2 premiers achats",
      preheader: "Au lieu de 2 %. Aucun code à taper : il suffit de vérifier votre identité.",
      eyebrow: "Offre de bienvenue",
      headline: "{{prenom}}, on divise vos frais par deux.",
      intro: "Vos **deux premiers achats d'USDC** sur Ooble n'ont que 1 % de frais. La réduction s'applique toute seule et vous voyez le taux exact avant de confirmer.",
      cta: "Vérifier mon identité",
      ctaUrl: "/app/verification",
      receiptTitle: "Exemple : un achat de 500 $",
      receipt: ["Frais habituels (2 %) | 9,80 $", "Frais avec l'offre (1 %) | 4,95 $", "Vous gardez | 4,85 $"].join("\n"),
      stubs: ["Achat n° 1 | 1 % | Votre premier achat", "Achat n° 2 | 1 % | Le suivant aussi"].join("\n"),
      stepsTitle: "Pour en profiter",
      steps: [
        "Vérifiez votre identité | Une pièce d'identité, un selfie et une preuve d'adresse. Une seule fois, environ 5 minutes.",
        "Choisissez votre montant | Le taux réduit est déjà affiché. Rien à saisir.",
        "Payez par Interac | Vos USDC arrivent sur BNB Chain, Polygon, Solana ou Avalanche.",
      ].join("\n"),
      closing: "Votre dossier est vérifié par notre équipe et vos documents sont chiffrés. Ooble est inscrite auprès du CANAFE.",
    },
    en: {
      subject: "{{prenom}}, your fees drop to 1% on your first 2 purchases",
      preheader: "Instead of 2%. No code to type: just verify your identity.",
      eyebrow: "Welcome offer",
      headline: "{{prenom}}, we're cutting your fees in half.",
      intro: "Your **first two USDC purchases** on Ooble carry only 1% in fees. The discount applies on its own and you see the exact rate before you confirm.",
      cta: "Verify my identity",
      ctaUrl: "/app/verification",
      receiptTitle: "Example: a $500 purchase",
      receipt: ["Usual fees (2%) | $9.80", "Fees with the offer (1%) | $4.95", "You keep | $4.85"].join("\n"),
      stubs: ["Purchase #1 | 1% | Your first purchase", "Purchase #2 | 1% | The next one too"].join("\n"),
      stepsTitle: "How to get it",
      steps: [
        "Verify your identity | A photo ID, a selfie and a proof of address. Just once, about 5 minutes.",
        "Choose your amount | The discounted rate is already shown. Nothing to enter.",
        "Pay by Interac | Your USDC arrive on BNB Chain, Polygon, Solana or Avalanche.",
      ].join("\n"),
      closing: "Your file is reviewed by our team and your documents are encrypted. Ooble is registered with FINTRAC.",
    },
  },
  cardBg: K.cream,
  body: (v, ctx) => {
    const rows = lines(v.receipt);
    const receipt = rows.map(([l, m], i) => {
      const last = i === rows.length - 1;
      const first = i === 0 && rows.length > 2;
      const cell = `font-family:${FONT};padding:${last ? "16px 0 0" : "0 0 12px"};${last ? `border-top:1px dashed ${K.line};` : ""}`;
      return `<tr><td style="${cell}font-size:${last ? 17 : 15}px;font-weight:${last ? 700 : 400};color:${last ? K.ink : K.body};">${rich(l, ctx)}</td>
<td align="right" style="${cell}font-size:${last ? 26 : 15}px;font-weight:${last ? 700 : 500};color:${last ? K.forest : first ? K.mute : K.ink};white-space:nowrap;${first ? "text-decoration:line-through;" : ""}">${rich(m, ctx)}</td></tr>`;
    }).join("");
    const stubs = lines(v.stubs).map(([l, val, n]) => couponStub(rich(l, ctx), rich(val, ctx), rich(n, ctx)));
    const steps = lines(v.steps).map(([t, d], i) => numbered(String(i + 1), rich(t, ctx), rich(d, ctx), { dotBg: K.forest, dotFg: "#ffffff" }));
    const hero = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td valign="bottom" style="font-family:${FONT};"><span class="big" style="font-size:112px;line-height:0.9;font-weight:700;letter-spacing:-0.06em;color:${K.sun};">1&nbsp;%</span></td>
<td align="right" valign="bottom" style="font-family:${FONT};padding-bottom:10px;"><span style="font-size:34px;font-weight:600;letter-spacing:-0.03em;color:${K.sage};text-decoration:line-through;">2&nbsp;%</span><br><span style="font-size:12px;color:${K.mint};">${tr("de frais", "in fees")}</span></td>
</tr></table>`;
    return documentHtml(plainText(v.preheader, ctx), K.cream, [
      P("26px 36px 0", brand("#ffffff", esc(vars(v.eyebrow ?? "", ctx)), K.sun, "font-weight:600;letter-spacing:0.12em;text-transform:uppercase;"), `background:${K.forest};`),
      P("34px 36px 0", hero, `background:${K.forest};`),
      P("22px 36px 0", h1(rich(v.headline, ctx), "#ffffff", 34), `background:${K.forest};`),
      P("14px 36px 0", para(rich(v.intro, ctx, `color:#ffffff;`), K.mint, 16), `background:${K.forest};`),
      P("26px 36px 40px", btn(v.cta ?? "", v.ctaUrl ?? "", K.sun, K.ink, { radius: 99 }), `background:${K.forest};`),
      P("32px 36px 0", box(`${eyebrow(rich(v.receiptTitle, ctx), K.mute)}${gap(18)}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${receipt}</table>`, "#ffffff", { pad: "24px 26px", radius: 18 })),
      P("14px 36px 0", grid(stubs, 2, 12)),
      P("22px 36px 0", h2(rich(v.stepsTitle, ctx))),
      P("18px 36px 0", steps.join(gap(16))),
      P("28px 36px 0", btn(v.cta ?? "", v.ctaUrl ?? "", K.forest, "#ffffff", { radius: 99, block: true })),
      P("18px 36px 34px", para(rich(v.closing, ctx), K.mute, 13)),
      footer(ctx, { bg: K.forest, color: K.mint, link: "#ffffff" }),
    ].join(""));
  },
};

const relanceKyb: CampaignTemplate = {
  id: "relance-kyb",
  name: "Dossier d'entreprise",
  description: "En-tête vert forêt, liste des documents à fournir, étapes après l'envoi. Pour les comptes entreprise pas encore vérifiés ; le nom de l'entreprise s'insère tout seul.",
  category: "Relance",
  isNew: true,
  swatch: [K.forest, K.sun],
  cardBg: K.cream,
  fields: [
    F.subject, F.preheader,
    { key: "badge", label: "Pastille", kind: "text" },
    F.headline, F.intro, F.cta, F.ctaUrl,
    { key: "image", label: "Illustration", kind: "image" },
    { key: "listTitle", label: "Titre de la liste", kind: "text" },
    { key: "list", label: "Documents", kind: "lines", hint: "Un document par ligne : Titre | description" },
    { key: "stats", label: "Chiffres", kind: "lines", hint: "Trois lignes : Chiffre | légende" },
    { key: "stepsTitle", label: "Titre des étapes", kind: "text" },
    { key: "steps", label: "Étapes", kind: "lines", hint: "Une étape par ligne (utilisez **mot** pour le gras)" },
    { key: "cta2", label: "Bouton final", kind: "text" },
    { key: "cta2Url", label: "Lien du bouton final", kind: "url" },
  ],
  copy: {
    fr: {
      subject: "{{entreprise}} : il ne manque que le dossier d'entreprise",
      preheader: "Envoyez-le une seule fois, et les achats et ventes d'USDC s'ouvrent pour l'entreprise.",
      badge: "Dossier d'entreprise",
      headline: "**{{entreprise}}** est presque prête à échanger des USDC.",
      intro: "{{prenom}}, le compte est ouvert, mais l'entreprise doit être vérifiée avant sa première transaction : la loi canadienne l'exige. Le dossier se remplit en ligne, une seule fois.",
      cta: "Compléter le dossier",
      ctaUrl: "/app/entreprise",
      image: "iso:bank",
      listTitle: "Le dossier de {{entreprise}}",
      list: [
        "Statuts de l'entreprise | Acte constitutif ou certificat d'immatriculation, avec le numéro d'entreprise (NEQ au Québec).",
        "Administrateurs et propriétaires | Le registre des administrateurs, et chaque personne qui détient 25 % ou plus.",
        "Preuve d'adresse | Facture ou relevé de moins de 3 mois au nom de l'entreprise, avec l'adresse du siège.",
        "Identité du responsable | La personne qui gère le compte vérifie aussi sa propre identité, une seule fois.",
      ].join("\n"),
      stats: ["1 fois | Pour toujours", "Desk OTC | Pour les gros montants", "CANAFE | Ooble y est inscrite"].join("\n"),
      stepsTitle: "Après l'envoi",
      steps: [
        "**Notre équipe examine le dossier** et vous écrit si une pièce manque.",
        "**Vous recevez la confirmation** par courriel dès que l'entreprise est vérifiée.",
        "**Les achats et ventes s'ouvrent** au nom de l'entreprise, par Interac en dollars canadiens, et le Desk OTC prend en charge les montants importants.",
      ].join("\n"),
      cta2: "Vérifier l'entreprise maintenant",
      cta2Url: "/app/entreprise",
    },
    en: {
      subject: "{{entreprise}}: only the business file is missing",
      preheader: "Send it once, and USDC buying and selling opens for the business.",
      badge: "Business file",
      headline: "**{{entreprise}}** is almost ready to trade USDC.",
      intro: "{{prenom}}, the account is open, but the business must be verified before its first transaction: Canadian law requires it. You fill in the file online, just once.",
      cta: "Complete the file",
      ctaUrl: "/app/entreprise",
      image: "iso:bank",
      listTitle: "The file for {{entreprise}}",
      list: [
        "Corporate documents | Articles of incorporation or registration certificate, with the business number (NEQ in Québec).",
        "Directors and owners | The register of directors, and every person who owns 25% or more.",
        "Proof of address | A bill or statement under 3 months old in the business's name, showing the head office address.",
        "Account manager's ID | The person who runs the account also verifies their own identity, just once.",
      ].join("\n"),
      stats: ["Once | For good", "OTC desk | For large amounts", "FINTRAC | Ooble is registered"].join("\n"),
      stepsTitle: "After you send it",
      steps: [
        "**Our team reviews the file** and writes to you if anything is missing.",
        "**You get a confirmation** by email as soon as the business is verified.",
        "**Buying and selling open** in the business's name, by Interac in Canadian dollars, and the OTC desk handles large amounts.",
      ].join("\n"),
      cta2: "Verify the business now",
      cta2Url: "/app/entreprise",
    },
  },
  body: (v, ctx) => {
    const todo = tr("À fournir", "To provide");
    const rows = lines(v.list).map(([t, d], i, arr) =>
      `<tr><td style="padding:18px 20px;${i < arr.length - 1 ? `border-bottom:1px solid ${K.line};` : ""}"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td width="26" valign="top" style="padding-top:2px;"><div style="width:20px;height:20px;border:2px solid ${K.forest};border-radius:6px;"></div></td>
        <td valign="top" style="padding-left:14px;">
          <p style="margin:0;font-family:${FONT};font-size:15px;font-weight:600;color:${K.ink};">${rich(t, ctx)}</p>
          <p style="margin:4px 0 0;font-family:${FONT};font-size:13.5px;line-height:1.5;color:${K.body};">${rich(d, ctx)}</p>
        </td>
        <td width="96" valign="top" align="right" class="hide-s">${pill(todo, K.peach, K.coralDeep)}</td>
      </tr></table></td></tr>`,
    ).join("");
    const stats = lines(v.stats).map(([n, l]) =>
      `<td align="center" valign="top" style="padding:0 6px;"><p style="margin:0;font-family:${FONT};font-size:22px;font-weight:700;letter-spacing:-0.02em;color:${K.forest};">${esc(n ?? "")}</p><p style="margin:4px 0 0;font-family:${FONT};font-size:12.5px;color:${K.mute};">${esc(l ?? "")}</p></td>`,
    ).join("");
    const steps = lines(v.steps).map(([t], i) =>
      `<tr><td width="40" valign="top" style="padding:0 0 18px;">${dot(String(i + 1), K.sun, K.ink, 32)}</td>
        <td valign="top" style="padding:5px 0 18px 14px;font-family:${FONT};font-size:14.5px;line-height:1.55;color:${K.cream};">${rich(t, ctx, `color:${K.sun};font-weight:600;`)}</td></tr>`,
    ).join("");
    return [
      `<tr><td bgcolor="${K.forest}" style="background:${K.forest};"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td class="stack-px" width="58%" valign="top" style="padding:28px 0 34px 32px;">
          ${brand(K.cream)}
          ${gap(20)}
          ${pill(esc(v.badge), K.sun, K.ink)}
          ${gap(16)}
          ${h1(rich(v.headline, ctx, `color:${K.sun};font-weight:700;`), K.cream, 30)}
          ${gap(14)}
          ${para(rich(v.intro, ctx), "#cfe9de", 15)}
          ${gap(22)}
          ${btn(v.cta, v.ctaUrl, K.sun, K.ink, { size: 14 })}
        </td>
        <td class="stack" width="42%" valign="middle" align="center" style="padding:20px 16px 20px 0;">${art(image(v.image || "iso:bank"), 220)}</td>
      </tr></table></td></tr>`,
      P("34px 32px 0", `${h2(rich(v.listTitle, ctx))}${gap(16)}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff;border:1px solid ${K.line};border-radius:16px;">${rows}</table>`),
      P("26px 32px 0", `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${K.mint};border-radius:16px;"><tr><td style="padding:20px 8px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${stats}</tr></table></td></tr></table>`),
      P("26px 32px 0", box(`${h2(rich(v.stepsTitle, ctx), K.cream, 20)}${gap(18)}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${steps}</table>`, K.ink, { pad: "26px 24px 10px", radius: 18 })),
      `<tr><td class="px" align="center" style="padding:30px 32px 36px;">${btn(v.cta2, v.cta2Url, K.forest, K.cream)}</td></tr>`,
      footer(ctx, { bg: K.cream, color: K.mute, link: K.forest, links: [[tr("Entreprises", "Business"), "/entreprises"], [tr("Desk OTC", "OTC desk"), "/otc"], [tr("Nous joindre", "Contact us"), "/contact"]] }),
    ].join("");
  },
};

const reseaux: CampaignTemplate = {
  id: "reseaux",
  name: "Réseaux",
  description: "En-tête jaune soleil, colonnes des 4 blockchains. Pour un « bon à savoir » produit.",
  category: "Éducation",
  swatch: [K.sun, K.ink],
  fields: [
    F.subject, F.preheader,
    { key: "badge", label: "Pastille", kind: "text" },
    F.headline, F.intro,
    { key: "tip", label: "Encadré", kind: "textarea" },
    F.cta, F.ctaUrl,
    { key: "link", label: "Lien secondaire", kind: "text" },
    { key: "linkUrl", label: "Adresse du lien secondaire", kind: "url" },
  ],
  copy: {
    fr: {
      subject: "Vos USDC, sur le réseau de votre choix",
      preheader: "BNB Chain, Polygon, Solana ou Avalanche : choisissez au moment de l'ordre.",
      badge: "Bon à savoir",
      headline: "Vos USDC,\nsur le réseau\nde votre choix.",
      intro: "Choisissez le réseau au moment de l'ordre. Le taux ne change pas : seuls les frais du réseau varient.",
      tip: "Vérifiez que l'adresse de votre wallet correspond au réseau choisi : une adresse BNB Chain, Polygon ou Avalanche commence par 0x. Une transaction blockchain ne peut pas être annulée.",
      cta: "Acheter des USDC",
      ctaUrl: "/app/acheter",
      link: "Quel réseau choisir ?",
      linkUrl: "/faq/acheter",
    },
    en: {
      subject: "Your USDC, on the network of your choice",
      preheader: "BNB Chain, Polygon, Solana or Avalanche: choose when you place your order.",
      badge: "Good to know",
      headline: "Your USDC,\non the network\nyou choose.",
      intro: "Pick the network when you place your order. The rate stays the same: only the network fees vary.",
      tip: "Check that your wallet address matches the network you chose: a BNB Chain, Polygon or Avalanche address starts with 0x. A blockchain transaction can't be reversed.",
      cta: "Buy USDC",
      ctaUrl: "/app/acheter",
      link: "Which network should I pick?",
      linkUrl: "/faq/acheter",
    },
  },
  body: (v, ctx) => {
    const bars = [[K.ink, 120], ["#ffffff", 92], ["#627eea", 108], [K.coral, 100], [K.forest, 80], ["#ffffff", 70]] as const;
    const barCells = NETWORKS.map((n, i) =>
      `<td width="16%" valign="bottom" style="padding:0 ${i === NETWORKS.length - 1 ? 0 : 4}px 0 ${i === 0 ? 0 : 4}px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" valign="middle" height="${bars[i][1]}" bgcolor="${bars[i][0]}" style="height:${bars[i][1]}px;background:${bars[i][0]};border-radius:18px 18px 0 0;"><img src="${n.icon}" width="40" height="40" alt="${n.name}" style="display:block;width:40px;height:40px;border:0;"></td></tr></table></td>`,
    ).join("");
    const list = NETWORKS.map((n, i) =>
      `<tr><td style="padding:14px 0;${i < NETWORKS.length - 1 ? `border-bottom:1px solid ${K.line};` : ""}"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td width="40"><img src="${n.icon}" width="40" height="40" alt="" style="display:block;border:0;"></td>
        <td style="padding-left:16px;"><p style="margin:0;font-family:${FONT};font-size:16px;font-weight:600;color:${K.ink};">${n.name}</p><p style="margin:2px 0 0;font-family:${FONT};font-size:13.5px;color:${K.body};">${tr(n.note[0], n.note[1])}</p></td>
        <td align="right" style="font-family:${FONT};font-size:12px;font-weight:600;letter-spacing:0.08em;color:#8a8379;">${n.std}</td>
      </tr></table></td></tr>`,
    ).join("");
    return [
      `<tr><td class="px" bgcolor="${K.sun}" style="background:${K.sun};padding:26px 32px 0;">
        ${brand(K.ink, pill(esc(v.badge), K.ink, K.sun))}
        ${gap(22)}
        ${h1(rich(v.headline, ctx), K.ink, 46, 800)}
        ${para(rich(v.intro, ctx), K.ink, 16, "20px 0 26px")}
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${barCells}</tr></table>
      </td></tr>`,
      P("22px 32px 0", `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${list}</table>`),
      P("16px 32px 0", box(para(rich(v.tip, ctx), K.ink, 14), "#fff4d6", { pad: "18px 22px" })),
      `<tr><td class="px" style="padding:28px 32px 32px;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
        <td valign="middle">${btn(v.cta, v.ctaUrl, K.ink, K.sun)}</td>
        ${v.link ? `<td valign="middle" style="padding-left:18px;"><a href="${href(v.linkUrl)}" style="font-family:${FONT};font-size:14px;font-weight:500;color:${K.ink};text-decoration:underline;">${esc(v.link)}</a></td>` : ""}
      </tr></table></td></tr>`,
      footer(ctx, { bg: K.ink, color: "#b5aea4", link: K.sun, note: tr("USDC en dollars canadiens, par Interac.", "USDC in Canadian dollars, by Interac.") }),
    ].join("");
  },
};

const otc: CampaignTemplate = {
  id: "otc",
  name: "Desk OTC (noir)",
  description: "Noir haut de gamme, grand chiffre fin. Pour les gros volumes et les clients importants.",
  category: "Offre",
  swatch: ["#0d0d0e", K.coral],
  cardBg: "#0d0d0e",
  fields: [
    F.subject, F.preheader,
    { key: "amount", label: "Montant affiché", kind: "text" },
    F.headline,
    { key: "benefits", label: "Avantages", kind: "lines", hint: "Trois lignes : Titre | description" },
    { key: "steps", label: "Déroulé", kind: "lines", hint: STEPS_HINT },
    { key: "contact", label: "Adresse du desk", kind: "text" },
  ],
  copy: {
    fr: {
      subject: "Gros montants de USDC : un prix ferme, un seul interlocuteur",
      preheader: "Le desk OTC d'Ooble, à partir de 10 000 $.",
      amount: "10 000",
      headline: "Achetez ou vendez de gros montants de USDC à un prix ferme, avec un seul interlocuteur.",
      benefits: [
        "Prix ferme | Garanti pendant la durée indiquée.",
        "Un interlocuteur | De la demande à la réception.",
        "En une fois | Pas besoin d'étaler sur plusieurs jours.",
      ].join("\n"),
      steps: [
        "Vous nous écrivez | Achat ou vente, le montant et le réseau.",
        "Nous vérifions le dossier | Votre identité et l'origine des fonds. C'est rapide.",
        "Vous recevez un prix ferme | Garanti pendant la durée indiquée.",
        "Vous acceptez, nous réglons | Par virement bancaire, en une seule fois.",
      ].join("\n"),
      contact: "otc@ooble.ca",
    },
    en: {
      subject: "Large USDC amounts: a firm price, one point of contact",
      preheader: "Ooble's OTC desk, from $10,000.",
      amount: "10,000",
      headline: "Buy or sell large amounts of USDC at a firm price, with a single point of contact.",
      benefits: [
        "Firm price | Guaranteed for the stated time.",
        "One contact | From request to delivery.",
        "All at once | No need to spread it over several days.",
      ].join("\n"),
      steps: [
        "You write to us | Buy or sell, the amount and the network.",
        "We review your file | Your identity and the source of funds. It's quick.",
        "You get a firm price | Guaranteed for the stated time.",
        "You accept, we settle | By bank transfer, in one go.",
      ].join("\n"),
      contact: "otc@ooble.ca",
    },
  },
  body: (v, ctx) => {
    const line = "#222224";
    const en = L === "en";
    const amount = en ? `<span style="color:${K.coral};">$</span>${esc(v.amount)}` : `${esc(v.amount)}&nbsp;<span style="color:${K.coral};">$</span>`;
    const benefits = lines(v.benefits).map(([t, d], i, all) =>
      `<td class="stack-px otc-b" width="${Math.floor(100 / all.length)}%" valign="top" style="padding:22px ${i === all.length - 1 ? 32 : 18}px 22px ${i === 0 ? 32 : 18}px;${i < all.length - 1 ? `border-right:1px solid ${line};` : ""}">
        <p style="margin:0;font-family:${FONT};font-size:15px;font-weight:500;color:#f4f2ee;">${esc(t ?? "")}</p>
        <p style="margin:6px 0 0;font-family:${FONT};font-size:13px;line-height:1.5;color:#a3a09b;">${rich(d, ctx)}</p></td>`,
    ).join("");
    const steps = lines(v.steps).map(([t, d], i, all) =>
      `<tr><td style="padding:18px 0;border-top:1px solid ${line};${i === all.length - 1 ? `border-bottom:1px solid ${line};` : ""}"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td width="34" valign="top" style="font-family:${FONT};font-size:14px;color:${K.coral};">${String(i + 1).padStart(2, "0")}</td>
        <td valign="top"><p style="margin:0;font-family:${FONT};font-size:16px;color:#f4f2ee;">${esc(t ?? "")}</p><p style="margin:4px 0 0;font-family:${FONT};font-size:13.5px;line-height:1.5;color:#a3a09b;">${rich(d, ctx)}</p></td>
      </tr></table></td></tr>`,
    ).join("");
    return [
      `<tr><td class="px" style="padding:24px 36px;border-bottom:1px solid ${line};">${brand("#f4f2ee", tr("Desk OTC · Gros volumes", "OTC desk · Large volumes"), "#8c8a86", "letter-spacing:0.08em;")}</td></tr>`,
      P("46px 36px 40px", `
        <p style="margin:0;font-family:${FONT};font-size:13px;letter-spacing:0.16em;text-transform:uppercase;color:#8c8a86;">${tr("À partir de", "Starting at")}</p>
        <p class="big" style="margin:6px 0 0;font-family:${FONT};font-size:92px;line-height:0.95;font-weight:300;letter-spacing:-0.05em;color:#f4f2ee;">${amount}</p>
        <p style="margin:26px 0 30px;font-family:${FONT};font-size:26px;line-height:1.3;font-weight:400;letter-spacing:-0.02em;color:#f4f2ee;">${rich(v.headline, ctx)}</p>
        <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
          <td>${btn(tr("Écrire au desk", "Email the desk"), `mailto:${v.contact}`, "#f4f2ee", "#0d0d0e", { radius: 99 })}</td>
          <td style="padding-left:12px;"><a href="${href("/otc")}" style="display:inline-block;padding:15px 22px;border:1px solid #333336;border-radius:99px;font-family:${FONT};font-size:15px;color:#f4f2ee;text-decoration:none;">${tr("Comment ça marche", "How it works")}</a></td>
        </tr></table>`),
      `<tr><td style="border-top:1px solid ${line};border-bottom:1px solid ${line};"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${benefits}</tr></table></td></tr>`,
      P("40px 36px 12px", `<p style="margin:0 0 20px;font-family:${FONT};font-size:13px;letter-spacing:0.16em;text-transform:uppercase;color:#8c8a86;">${tr("Le déroulé", "How it goes")}</p><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${steps}</table>`),
      `<tr><td class="px" style="padding:30px 36px 42px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td style="font-family:${FONT};font-size:14px;line-height:1.5;color:#a3a09b;">${tr("Particuliers et entreprises.<br>En français et en anglais.", "Individuals and businesses.<br>In English and French.")}</td>
        <td align="right"><a href="mailto:${esc(v.contact)}" style="font-family:${FONT};font-size:16px;font-weight:500;color:#ff9a7f;">${esc(v.contact)}</a></td>
      </tr></table></td></tr>`,
      footer(ctx, {
        bg: "#161618", color: "#77746f", link: "#c9c5bf",
        links: [[tr("Le desk OTC", "The OTC desk"), "/otc"], [tr("Nous joindre", "Contact us"), "/contact"]],
        note: tr("Sous 10 000 $, l'app suffit : achats et ventes jusqu'à 9 999 $ sur 24 heures.", "Under $10,000, the app is all you need: buy and sell up to $9,999 per 24 hours."),
      }),
    ].join("");
  },
};

const entreprises: CampaignTemplate = {
  id: "entreprises",
  name: "Entreprises",
  description: "En-tête menthe avec illustration, cartes d'avantages, ouverture en trois temps. Pour les sociétés.",
  category: "Offre",
  swatch: [K.mint, K.forest],
  fields: [
    F.subject, F.preheader,
    { key: "badge", label: "Pastille", kind: "text" },
    F.headline, F.cta, F.ctaUrl,
    { key: "image", label: "Illustration", kind: "image" },
    { key: "benefitsTitle", label: "Titre des avantages", kind: "text" },
    { key: "benefits", label: "Avantages", kind: "lines", hint: "Quatre lignes : Titre | description (la dernière est en vert foncé)" },
    { key: "stepsTitle", label: "Titre des étapes", kind: "text" },
    { key: "steps", label: "Étapes", kind: "lines", hint: "Une étape par ligne (utilisez **mot** pour le gras)" },
    { key: "cta2", label: "Bouton final", kind: "text" },
    { key: "cta2Url", label: "Lien du bouton final", kind: "url" },
  ],
  copy: {
    fr: {
      subject: "Payez vos fournisseurs en USDC, au nom de votre société",
      preheader: "Le compte entreprise Ooble : Interac en dollars canadiens, 4 blockchains, desk OTC.",
      badge: "Pour les entreprises",
      headline: "Payez vos fournisseurs en USDC, au nom de votre société.",
      cta: "Ouvrir un compte entreprise",
      ctaUrl: "/inscription/entreprise",
      image: "vis:invoice",
      benefitsTitle: "Ce que votre compte entreprise vous donne",
      benefits: [
        "Au nom de la société | Chaque achat et chaque vente sont faits au nom de votre entreprise.",
        "Interac en dollars canadiens | Payez depuis le compte bancaire de l'entreprise, sans carte.",
        "4 blockchains | BNB Chain, Polygon, Solana et Avalanche, au choix pour chaque ordre.",
        "Gros montants | Au-delà de 10 000 $, le desk OTC vous donne un prix ferme.",
      ].join("\n"),
      stepsTitle: "L'ouverture, en trois temps",
      steps: [
        "**Le compte**, en quelques minutes : raison sociale, numéro d'entreprise et responsable.",
        "**La vérification**, depuis votre espace : documents, administrateurs et propriétaires.",
        "**L'examen** par notre équipe, en général en un jour ouvrable.",
      ].join("\n"),
      cta2: "Découvrir Ooble pour les entreprises",
      cta2Url: "/entreprises",
    },
    en: {
      subject: "Pay your suppliers in USDC, in your company's name",
      preheader: "The Ooble business account: Interac in Canadian dollars, 4 blockchains, OTC desk.",
      badge: "For businesses",
      headline: "Pay your suppliers in USDC, in your company's name.",
      cta: "Open a business account",
      ctaUrl: "/inscription/entreprise",
      image: "vis:invoice",
      benefitsTitle: "What your business account gives you",
      benefits: [
        "In the company's name | Every purchase and sale is made in your business's name.",
        "Interac in Canadian dollars | Pay from the company's bank account, no card needed.",
        "4 blockchains | BNB Chain, Polygon, Solana and Avalanche, your pick for each order.",
        "Large amounts | Above $10,000, the OTC desk gives you a firm price.",
      ].join("\n"),
      stepsTitle: "Opening your account, in three steps",
      steps: [
        "**The account**, in a few minutes: legal name, business number and contact person.",
        "**Verification**, from your dashboard: documents, directors and owners.",
        "**Review** by our team, usually within one business day.",
      ].join("\n"),
      cta2: "Discover Ooble for business",
      cta2Url: "/entreprises",
    },
  },
  body: (v, ctx) => {
    const all = lines(v.benefits);
    const cells = all.map(([t, d], i) => {
      const dark = i === all.length - 1 && all.length % 2 === 0;
      return box(
        `<p style="margin:0 0 8px;font-family:${FONT};font-size:15px;font-weight:600;color:${dark ? K.cream : K.ink};">${esc(t ?? "")}</p>
         <p style="margin:0;font-family:${FONT};font-size:13px;line-height:1.5;color:${dark ? "#cfe9de" : K.body};">${rich(d, ctx)}</p>`,
        dark ? K.forest : K.cream,
      );
    });
    const steps = lines(v.steps).map(([t], i, arr) =>
      `<tr><td style="padding:16px 18px;${i < arr.length - 1 ? `border-bottom:1px solid ${K.line};` : ""}"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td width="32" valign="middle">${dot(String(i + 1), K.peach, K.ink, 32)}</td>
        <td valign="middle" style="padding-left:16px;font-family:${FONT};font-size:14px;line-height:1.5;color:${K.ink};">${rich(t, ctx)}</td>
      </tr></table></td></tr>`,
    ).join("");
    const img = image(v.image || "vis:invoice");
    return [
      `<tr><td bgcolor="${K.mint}" style="background:${K.mint};"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td class="stack-px" width="52%" valign="top" style="padding:28px 0 34px 32px;">
          ${brand(K.forest)}
          ${gap(18)}
          ${pill(esc(v.badge), K.forest, K.mint)}
          ${gap(16)}
          ${h1(rich(v.headline, ctx), K.forest, 30)}
          ${gap(22)}
          ${btn(v.cta, v.ctaUrl, K.forest, K.cream, { size: 14 })}
        </td>
        <td class="stack" width="48%" valign="bottom" align="center" style="padding-top:20px;">${art(img, 280)}</td>
      </tr></table></td></tr>`,
      P("34px 32px 0", `${h2(rich(v.benefitsTitle, ctx))}${gap(18)}${grid(cells, 2)}`),
      P("20px 32px 0", `${h2(rich(v.stepsTitle, ctx))}${gap(16)}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${K.line};border-radius:16px;">${steps}</table>`),
      `<tr><td class="px" align="center" style="padding:30px 32px 36px;">${btn(v.cta2, v.cta2Url, K.ink, "#ffffff")}</td></tr>`,
      footer(ctx, { bg: K.cream, color: K.mute, link: K.forest, links: [[tr("Entreprises", "Business"), "/entreprises"], [tr("Centre d'aide", "Help centre"), "/faq"], [tr("Nous joindre", "Contact us"), "/contact"]] }),
    ].join("");
  },
};

const lettre: CampaignTemplate = {
  id: "lettre",
  name: "Lettre du mois",
  description: "Infolettre façon magazine : sujet à la une, deux articles, chiffres en bref, conseil. Pour un envoi régulier.",
  category: "Infolettre",
  swatch: [K.cream, K.ink],
  cardBg: K.cream,
  fields: [
    F.subject, F.preheader,
    { key: "issue", label: "Numéro et mois", kind: "text" },
    { key: "tagline", label: "Sous-titre", kind: "text" },
    { key: "leadImage", label: "Image à la une", kind: "image" },
    { key: "leadBadge", label: "Pastille sur l'image", kind: "text" },
    { key: "leadTitle", label: "Titre à la une", kind: "text" },
    { key: "leadText", label: "Texte à la une", kind: "textarea" },
    { key: "leadLink", label: "Lien à la une", kind: "text" },
    { key: "leadUrl", label: "Adresse du lien à la une", kind: "url" },
    { key: "card1Image", label: "Article 1 : image", kind: "image" },
    { key: "card1", label: "Article 1", kind: "text", hint: "Étiquette | Titre | description" },
    { key: "card2Image", label: "Article 2 : image", kind: "image" },
    { key: "card2", label: "Article 2", kind: "text", hint: "Étiquette | Titre | description" },
    { key: "brief", label: "En bref", kind: "lines", hint: "Une ligne par chiffre : Chiffre | texte" },
    { key: "tip", label: "Conseil du mois", kind: "textarea" },
  ],
  copy: {
    fr: {
      subject: "La Lettre d'Ooble · Octobre 2026",
      preheader: "Nos guides vidéo sont en ligne, et ce qui change ce mois-ci.",
      issue: "N° 1 · Octobre 2026",
      tagline: "Ce qui change sur Ooble, et comment en profiter. Cinq minutes de lecture.",
      leadImage: "guide:ooble-en-une-minute",
      leadBadge: "44 s",
      leadTitle: "Nos guides vidéo sont en ligne",
      leadText: "Sept vidéos de moins d'une minute, en français et en anglais : le compte, la vérification, l'achat, le paiement Interac, la vente et votre sécurité. Commencez par le tour d'Ooble en une minute.",
      leadLink: "Voir tous les guides →",
      leadUrl: "/guide",
      card1Image: "guide:acheter-usdc",
      card1: "Guide · 46 s | Acheter des USDC | Payez en dollars canadiens par Interac et recevez vos USDC dans votre wallet.",
      card2Image: "guide:vendre-usdc",
      card2: "Guide · 42 s | Vendre des USDC | Envoyez vos USDC et recevez des dollars canadiens par Interac.",
      brief: [
        "4 | blockchains pour recevoir vos USDC : **BNB Chain, Polygon, Solana et Avalanche**.",
        "9 999 $ | par période de 24 heures, directement dans l'app.",
        "10 000 $ | et plus : le desk OTC vous donne un prix ferme, en une fois.",
      ].join("\n"),
      tip: "Ne cliquez pas sur un lien reçu par texto : passez toujours par ooble.ca.",
    },
    en: {
      subject: "The Ooble Letter · October 2026",
      preheader: "Our video guides are live, and what's new this month.",
      issue: "No. 1 · October 2026",
      tagline: "What's changing at Ooble, and how to make the most of it. A five-minute read.",
      leadImage: "guide:ooble-en-une-minute",
      leadBadge: "44 s",
      leadTitle: "Our video guides are live",
      leadText: "Seven videos under a minute each, in English and French: your account, verification, buying, paying with Interac, selling and staying safe. Start with the one-minute tour of Ooble.",
      leadLink: "See all guides →",
      leadUrl: "/guide",
      card1Image: "guide:acheter-usdc",
      card1: "Guide · 44 s | Buy USDC | Pay in Canadian dollars by Interac and receive USDC in your wallet.",
      card2Image: "guide:vendre-usdc",
      card2: "Guide · 43 s | Sell USDC | Send your USDC and receive Canadian dollars by Interac.",
      brief: [
        "4 | blockchains to receive your USDC: **BNB Chain, Polygon, Solana and Avalanche**.",
        "$9,999 | per 24-hour period, right in the app.",
        "$10,000 | and up: the OTC desk gives you a firm price, in one go.",
      ].join("\n"),
      tip: "Don't click links sent by text message: always go through ooble.ca.",
    },
  },
  body: (v, ctx) => {
    const lead = image(v.leadImage);
    const card = (imgId: string, raw: string) => {
      const [tag, title, text] = (raw ?? "").split("|").map((s) => s.trim());
      const img = image(imgId);
      const link = guideUrlFor(imgId);
      return `<a href="${href(link)}" style="text-decoration:none;color:${K.ink};"><img class="fluid" src="${img.url}" width="260" alt="${esc(img.alt)}" style="display:block;width:260px;max-width:100%;height:auto;border:0;border-radius:12px;"></a>
        <p style="margin:12px 0 0;font-family:${FONT};font-size:11px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:${K.forest};">${esc(tag ?? "")}</p>
        <p style="margin:6px 0 0;font-family:${FONT};font-size:17px;font-weight:600;line-height:1.25;"><a href="${href(link)}" style="color:${K.ink};text-decoration:none;">${esc(title ?? "")}</a></p>
        <p style="margin:6px 0 0;font-family:${FONT};font-size:13px;line-height:1.5;color:${K.body};">${rich(text, ctx)}</p>`;
    };
    const brief = lines(v.brief).map(([n, t], i, arr) =>
      `<tr><td style="padding:14px 0;${i < arr.length - 1 ? "border-bottom:1px solid #e0d9cb;" : ""}"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td width="104" valign="top" style="font-family:${FONT};font-size:22px;font-weight:600;letter-spacing:-0.02em;color:${K.forest};white-space:nowrap;">${esc(n ?? "")}</td>
        <td valign="top" style="padding-left:12px;font-family:${FONT};font-size:14px;line-height:1.5;color:${K.ink};">${rich(t, ctx)}</td>
      </tr></table></td></tr>`,
    ).join("");
    return [
      `<tr><td class="px" style="padding:24px 32px 0;">${brand(K.ink, esc(v.issue), K.mute)}</td></tr>`,
      `<tr><td class="px" style="padding:18px 32px 22px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="border-bottom:2px solid ${K.ink};padding-bottom:22px;">
        <p class="big" style="margin:0;font-family:${FONT};font-size:64px;line-height:0.95;font-weight:700;letter-spacing:-0.05em;color:${K.ink};">${tr("La Lettre", "The Letter")}<span style="color:${K.coral};">.</span></p>
        ${para(rich(v.tagline, ctx), K.body, 14, "10px 0 0")}
      </td></tr></table></td></tr>`,
      P("4px 32px 0", `${eyebrow(tr("À la une", "Top story"), K.coralDeep)}${gap(12)}
        ${picture(lead, v.leadImage.startsWith("guide:") ? guideUrlFor(v.leadImage) : v.leadUrl, 536, { badge: v.leadBadge || undefined, badgeBg: "#ffffff", badgeFg: K.ink })}
        ${gap(16)}
        ${h2(rich(v.leadTitle, ctx), K.ink, 28)}
        ${para(rich(v.leadText, ctx), K.body, 15, "10px 0 0")}
        ${v.leadLink ? `<p style="margin:14px 0 0;font-family:${FONT};font-size:14px;font-weight:600;"><a href="${href(v.leadUrl)}" style="color:${K.forest};text-decoration:none;">${esc(v.leadLink)}</a></p>` : ""}`),
      P("28px 32px 0", grid([card(v.card1Image, v.card1), card(v.card2Image, v.card2)], 2, 16)),
      P("14px 32px 0", `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="border-top:2px solid ${K.ink};padding-top:16px;">${eyebrow(tr("En bref", "In brief"), K.coralDeep)}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${brief}</table></td></tr></table>`),
      v.tip ? P("16px 32px 0", box(`${eyebrow(tr("Le conseil du mois", "Tip of the month"), K.sun)}${para(rich(v.tip, ctx), K.cream, 16, "8px 0 0")}`, K.ink, { pad: "22px 24px" })) : "",
      `<tr><td style="height:30px;line-height:30px;">&nbsp;</td></tr>`,
      footer(ctx, { bg: K.cream, color: K.mute, link: K.forest, top: "#e0d9cb" }),
    ].join("");
  },
};

const securite: CampaignTemplate = {
  id: "securite",
  name: "Sécurité",
  description: "En-tête pêche, vidéo et six réflexes contre les arnaques. Pour protéger les clients.",
  category: "Sécurité",
  swatch: [K.peach, K.coralDeep],
  fields: [
    F.subject, F.preheader,
    { key: "headline", label: "Titre (**mot** en corail)", kind: "textarea" },
    F.intro,
    { key: "image", label: "Vidéo / image", kind: "image" },
    { key: "videoLabel", label: "Texte sur la vidéo", kind: "text" },
    { key: "reflexesTitle", label: "Titre de la liste", kind: "text" },
    { key: "reflexes", label: "Réflexes", kind: "lines", hint: "Une ligne par réflexe : Titre | description (le dernier est en noir)" },
    { key: "alert", label: "Alerte", kind: "textarea" },
    F.cta, F.ctaUrl,
  ],
  copy: {
    fr: {
      subject: "Ooble ne vous demandera jamais vos codes",
      preheader: "Six réflexes contre les arnaques les plus courantes.",
      headline: "Ooble ne vous demandera **jamais** vos codes.",
      intro: "Ni mot de passe, ni code reçu par courriel ou texto. Nos courriels viennent seulement de **@ooble.ca**. Voici six réflexes contre les arnaques les plus courantes.",
      image: "vis:lock",
      videoLabel: "Voir la vidéo · 50 s",
      reflexesTitle: "Les six réflexes",
      reflexes: [
        "N'achetez que pour vous | Vers un wallet qui vous appartient. Jamais pour un inconnu, même rencontré en ligne depuis longtemps.",
        "Méfiez-vous de l'urgence | Aucune administration, police ou banque ne se fait payer une amende en cryptomonnaie.",
        "Gardez vos clés secrètes | Ne partagez jamais la phrase de récupération de votre wallet : qui la connaît peut le vider.",
        "Ooble ne demande jamais vos codes | Ni mot de passe, ni code reçu par courriel ou texto.",
        "Vérifiez l'adresse et le réseau | Avant de valider un ordre : une transaction sur la blockchain est définitive.",
        "Un doute ? Écrivez-nous | Arrêtez tout et écrivez à support@ooble.ca, en français ou en anglais.",
      ].join("\n"),
      alert: "Un message pressant qui parle de crypto est presque toujours une arnaque.",
      cta: "Regarder le guide",
      ctaUrl: "/guide/votre-securite",
    },
    en: {
      subject: "Ooble will never ask for your codes",
      preheader: "Six habits against the most common scams.",
      headline: "Ooble will **never** ask for your codes.",
      intro: "No password, no code sent by email or text. Our emails only come from **@ooble.ca**. Here are six habits against the most common scams.",
      image: "vis:lock",
      videoLabel: "Watch the video · 48 s",
      reflexesTitle: "Six habits",
      reflexes: [
        "Only buy for yourself | To a wallet you own. Never for a stranger, even someone you've known online for a long time.",
        "Beware of urgency | No government agency, police force or bank takes payment of a fine in cryptocurrency.",
        "Keep your keys secret | Never share your wallet's recovery phrase: whoever knows it can empty it.",
        "Ooble never asks for your codes | No password, no code sent by email or text.",
        "Check the address and network | Before confirming an order: a blockchain transaction is final.",
        "In doubt? Write to us | Stop everything and write to support@ooble.ca, in English or French.",
      ].join("\n"),
      alert: "An urgent message about crypto is almost always a scam.",
      cta: "Watch the guide",
      ctaUrl: "/guide/votre-securite",
    },
  },
  body: (v, ctx) => {
    const img = image(v.image);
    const all = lines(v.reflexes);
    const cells = all.map(([t, d], i) => {
      const dark = i === all.length - 1;
      return box(
        `<p style="margin:0 0 6px;font-family:${FONT};font-size:13px;font-weight:700;color:${dark ? K.coral : K.coralDeep};">${i + 1}</p>
         <p style="margin:0 0 6px;font-family:${FONT};font-size:14.5px;font-weight:600;color:${dark ? K.cream : K.ink};">${esc(t ?? "")}</p>
         <p style="margin:0;font-family:${FONT};font-size:12.5px;line-height:1.5;color:${dark ? "#c9c2b8" : K.body};">${rich(d, ctx)}</p>`,
        dark ? K.ink : "#ffffff", { border: dark ? undefined : "#f1e3dc", pad: "18px", radius: 14 },
      );
    });
    return [
      `<tr><td class="px" bgcolor="${K.peach}" style="background:${K.peach};padding:26px 32px 32px;">
        ${brand(K.ink, pill(tr("Sécurité", "Security"), "#ffffff", K.coralDeep))}
        ${gap(22)}
        ${h1(rich(v.headline, ctx, `color:${K.coralDeep};font-weight:700;`), K.ink, 40, 700)}
        ${para(rich(v.intro, ctx), K.ink, 15.5, "18px 0 0")}
      </td></tr>`,
      P("28px 32px 0", picture(img, guideUrlFor(v.image), 536, { badge: v.videoLabel || undefined, badgeBg: K.coral, badgeFg: "#ffffff" })),
      P("28px 32px 0", `${h2(rich(v.reflexesTitle, ctx))}${gap(16)}${grid(cells, 2, 10)}`),
      v.alert ? P("10px 32px 0", box(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td width="28" valign="top" style="font-family:${FONT};font-size:20px;line-height:1.1;color:${K.coralDeep};">&#9888;&#xFE0E;</td>
        <td style="font-family:${FONT};font-size:14px;line-height:1.5;color:${K.ink};">${rich(v.alert, ctx)}</td></tr></table>`, "#fff1ec", { pad: "18px 20px", radius: 14 })) : "",
      `<tr><td class="px" style="padding:26px 32px 32px;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
        <td valign="middle">${btn(v.cta, v.ctaUrl, K.ink, "#ffffff")}</td>
        <td valign="middle" style="padding-left:18px;"><a href="${href("/faq/securite")}" style="font-family:${FONT};font-size:14px;font-weight:500;color:${K.coralDeep};text-decoration:underline;">${tr("Questions sur la sécurité", "Security questions")}</a></td>
      </tr></table></td></tr>`,
      footer(ctx, {
        bg: "#fff1ec", color: "#7a6a63", link: K.coralDeep,
        note: tr("Ce courriel ne contient aucune pièce jointe et ne vous demande aucun code.", "This email has no attachment and doesn't ask you for any code."),
      }),
    ].join("");
  },
};

const bienvenue: CampaignTemplate = {
  id: "bienvenue",
  name: "Bienvenue",
  description: "Accueil chaleureux, illustration sur fond corail, prochaines étapes et vidéo. Pour les nouveaux inscrits.",
  category: "Lancement",
  swatch: [K.coral, K.cream],
  fields: [
    F.subject, F.preheader, F.headline, F.intro,
    { key: "image", label: "Illustration", kind: "image" },
    { key: "stepsTitle", label: "Titre des étapes", kind: "text" },
    { key: "steps", label: "Étapes", kind: "lines", hint: STEPS_HINT },
    F.cta, F.ctaUrl,
    { key: "video", label: "Vidéo recommandée", kind: "image" },
    { key: "videoTitle", label: "Titre de la vidéo", kind: "text" },
  ],
  copy: {
    fr: {
      subject: "Bienvenue chez Ooble, {{prenom}}",
      preheader: "Votre compte est prêt. Voici comment passer votre premier ordre.",
      headline: "Bienvenue chez Ooble, {{prenom}}.",
      intro: "Votre compte est prêt. Avec Ooble, vous achetez et vendez des USDC en dollars canadiens, par Interac, et vos USDC arrivent directement dans votre wallet.",
      image: "vis:phone",
      stepsTitle: "Vos prochaines étapes",
      steps: [
        "Vérifiez votre identité | Une seule fois : pièce d'identité et selfie. C'est une exigence de la loi canadienne.",
        "Passez un ordre | Achat ou vente, à partir de 100 $. Le taux affiché est garanti 15 minutes.",
        "Recevez directement | Vos USDC arrivent dans votre wallet, vos dollars sur votre compte bancaire.",
      ].join("\n"),
      cta: "Accéder à mon espace",
      ctaUrl: "/app",
      video: "vis:welcome",
      videoTitle: "Ooble en une minute",
    },
    en: {
      subject: "Welcome to Ooble, {{prenom}}",
      preheader: "Your account is ready. Here's how to place your first order.",
      headline: "Welcome to Ooble, {{prenom}}.",
      intro: "Your account is ready. With Ooble, you buy and sell USDC in Canadian dollars, by Interac, and your USDC land directly in your wallet.",
      image: "vis:phone",
      stepsTitle: "Your next steps",
      steps: [
        "Verify your identity | Just once: photo ID and selfie. It's required by Canadian law.",
        "Place an order | Buy or sell, from $100. The rate shown is locked for 15 minutes.",
        "Receive directly | Your USDC land in your wallet, your dollars in your bank account.",
      ].join("\n"),
      cta: "Go to my dashboard",
      ctaUrl: "/app",
      video: "vis:welcome",
      videoTitle: "Ooble in one minute",
    },
  },
  body: (v, ctx) => {
    const img = image(v.image);
    const vid = image(v.video);
    const steps = lines(v.steps).map(([t, d], i, arr) =>
      `<tr><td style="padding:16px 0;${i < arr.length - 1 ? `border-bottom:1px solid ${K.line};` : ""}">${numbered(String(i + 1), esc(t ?? ""), rich(d, ctx), { dotBg: K.peach, dotFg: K.ink })}</td></tr>`,
    ).join("");
    return [
      `<tr><td class="px" bgcolor="${K.coral}" style="background:${K.coral};padding:26px 32px 0;">
        ${brand(K.ink)}
        ${gap(26)}
        ${h1(rich(v.headline, ctx), K.ink, 42, 700)}
        ${para(rich(v.intro, ctx), K.ink, 16, "18px 0 0")}
      </td></tr>`,
      `<tr><td align="center" bgcolor="${K.coral}" style="background:${K.coral};padding:24px 32px 0;">${art(img, 360)}</td></tr>`,
      P("34px 32px 0", `${h2(rich(v.stepsTitle, ctx), K.ink, 24)}${gap(6)}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${steps}</table>`),
      `<tr><td class="px" style="padding:20px 32px 0;">${btn(v.cta, v.ctaUrl, K.ink, "#ffffff", { block: true, size: 16 })}</td></tr>`,
      P("30px 32px 34px", box(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td class="stack" width="46%" valign="middle"><a href="${href(guideUrlFor(v.video))}"><img class="fluid" src="${vid.url}" width="220" alt="${esc(vid.alt)}" style="display:block;width:220px;max-width:100%;height:auto;border:0;border-radius:12px;"></a></td>
        <td class="stack" valign="middle" style="padding-left:18px;">
          ${eyebrow(tr("En vidéo", "On video"), K.forest)}
          <p style="margin:6px 0 10px;font-family:${FONT};font-size:17px;font-weight:600;line-height:1.3;color:${K.ink};">${esc(v.videoTitle)}</p>
          <a href="${href(guideUrlFor(v.video))}" style="font-family:${FONT};font-size:14px;font-weight:600;color:${K.forest};">${tr("Regarder", "Watch")} &#8594;</a>
        </td></tr></table>`, K.cream, { pad: "16px" })),
      footer(ctx, { bg: K.cream, color: K.mute, link: K.forest, top: K.line }),
    ].join("");
  },
};

const fondateur: CampaignTemplate = {
  id: "fondateur",
  name: "Mot de l'équipe",
  description: "Lettre sobre, sans images, signée. Pour un message personnel : nouvelles, remerciements, excuses.",
  category: "Infolettre",
  swatch: ["#ffffff", K.ink],
  fields: [
    F.subject, F.preheader,
    { key: "greeting", label: "Salutation", kind: "text" },
    { key: "message", label: "Message", kind: "textarea", hint: "Une ligne vide entre les paragraphes. **mot** pour le gras." },
    { key: "ps", label: "P.-S. (facultatif)", kind: "textarea" },
    { key: "signature", label: "Signature", kind: "text" },
    { key: "role", label: "Fonction", kind: "text" },
    { key: "cta", label: "Lien (facultatif)", kind: "text" },
    F.ctaUrl,
  ],
  copy: {
    fr: {
      subject: "Un mot de l'équipe Ooble",
      preheader: "Merci d'être parmi nos premiers clients.",
      greeting: "Bonjour {{prenom}},",
      message: [
        "Merci d'avoir créé votre compte sur Ooble.",
        "Nous avons construit Ooble pour une chose simple : acheter et vendre des USDC en dollars canadiens, par Interac, sans que personne ne garde votre argent. Chaque ordre est réglé individuellement, puis fermé.",
        "Nous lisons chaque message. Si quelque chose vous bloque, ou si vous avez une idée pour améliorer le service, répondez simplement à ce courriel : c'est notre équipe qui vous répondra, en français ou en anglais.",
      ].join("\n\n"),
      ps: "Nos guides vidéo de moins d'une minute répondent aux questions les plus fréquentes : ooble.ca/guide",
      signature: "L'équipe Ooble",
      role: "Canada",
      cta: "",
      ctaUrl: "",
    },
    en: {
      subject: "A note from the Ooble team",
      preheader: "Thank you for being one of our first clients.",
      greeting: "Hi {{prenom}},",
      message: [
        "Thank you for creating your Ooble account.",
        "We built Ooble for one simple thing: buying and selling USDC in Canadian dollars, by Interac, without anyone holding your money. Each order is settled individually, then closed.",
        "We read every message. If something is holding you up, or if you have an idea to improve the service, just reply to this email: our team will answer, in English or French.",
      ].join("\n\n"),
      ps: "Our under-a-minute video guides answer the most common questions: ooble.ca/en/guide",
      signature: "The Ooble team",
      role: "Canada",
      cta: "",
      ctaUrl: "",
    },
  },
  body: (v, ctx) => {
    const paras = paragraphs(v.message).map((p) => para(rich(p, ctx), "#2b2724", 16.5, "0 0 18px")).join("");
    return [
      P("34px 48px 0", `<img src="${LOGO}" width="36" height="36" alt="Ooble" style="display:block;border-radius:10px;border:0;">`),
      P("34px 48px 8px", `${para(rich(v.greeting, ctx), K.ink, 16.5, "0 0 22px")}${paras}`),
      v.cta ? P("4px 48px 10px", `<a href="${href(v.ctaUrl)}" style="font-family:${FONT};font-size:16px;font-weight:600;color:${K.forest};text-decoration:underline;">${esc(v.cta)}</a>`) : "",
      P("18px 48px 0", `<p style="margin:0;font-family:${FONT};font-size:16.5px;font-weight:600;color:${K.ink};">${rich(v.signature, ctx)}</p><p style="margin:2px 0 0;font-family:${FONT};font-size:14px;color:${K.mute};">${rich(v.role, ctx)}</p>`),
      v.ps ? P("26px 48px 0", `<p style="margin:0;padding-top:18px;border-top:1px solid ${K.line};font-family:${FONT};font-size:14px;line-height:1.6;color:${K.body};"><strong style="color:${K.ink};">${tr("P.-S.", "P.S.")}</strong> ${rich(v.ps, ctx)}</p>`) : "",
      `<tr><td style="height:36px;line-height:36px;">&nbsp;</td></tr>`,
      footer(ctx, { bg: "#ffffff", color: "#8a8379", link: K.ink, top: K.line }),
    ].join("");
  },
};

const nouveaute: CampaignTemplate = {
  id: "nouveaute",
  name: "Nouveauté",
  description: "Grande image, titre et un seul bouton. Le modèle libre pour annoncer n'importe quelle nouveauté.",
  category: "Lancement",
  swatch: [K.ink, K.mint],
  cardBg: K.ink,
  fields: [
    F.subject, F.preheader,
    { key: "eyebrow", label: "Sur-titre", kind: "text" },
    F.headline,
    { key: "image", label: "Image", kind: "image" },
    { key: "message", label: "Texte", kind: "textarea", hint: "Une ligne vide entre les paragraphes." },
    { key: "points", label: "Points clés (facultatif)", kind: "lines", hint: "Un point par ligne" },
    F.cta, F.ctaUrl,
  ],
  copy: {
    fr: {
      subject: "Nouveau sur Ooble : la vente de USDC",
      preheader: "Envoyez vos USDC, recevez des dollars canadiens par Interac.",
      eyebrow: "Nouveau",
      headline: "Vendez vos USDC, recevez des dollars par Interac.",
      image: "vis:new",
      message: "Dans l'onglet Vendre, entrez le montant, choisissez le réseau et l'adresse courriel Interac où recevoir votre virement. Dès confirmation sur la blockchain, vos dollars partent.",
      points: [
        "À partir de 100 $ par vente",
        "Sur BNB Chain, Polygon, Solana ou Avalanche",
        "Virement Interac e-Transfer en dollars canadiens",
      ].join("\n"),
      cta: "Vendre des USDC",
      ctaUrl: "/app/vendre",
    },
    en: {
      subject: "New on Ooble: sell your USDC",
      preheader: "Send your USDC, receive Canadian dollars by Interac.",
      eyebrow: "New",
      headline: "Sell your USDC, get dollars by Interac.",
      image: "vis:new",
      message: "In the Sell tab, enter the amount, pick the network and the Interac email where you want your transfer. As soon as it's confirmed on the blockchain, your dollars are on their way.",
      points: [
        "From $100 per sale",
        "On BNB Chain, Polygon, Solana or Avalanche",
        "Interac e-Transfer in Canadian dollars",
      ].join("\n"),
      cta: "Sell USDC",
      ctaUrl: "/app/vendre",
    },
  },
  body: (v, ctx) => {
    const img = image(v.image);
    const paras = paragraphs(v.message).map((p) => para(rich(p, ctx), "#cfcac2", 16, "0 0 14px")).join("");
    const points = lines(v.points).map(([t]) => rich(t, ctx));
    return [
      P("26px 32px 0", brand("#f4f2ee", pill(esc(v.eyebrow), K.mint, K.ink))),
      P("30px 32px 26px", h1(rich(v.headline, ctx), "#f4f2ee", 40)),
      P("0 32px", picture(img, img.id.startsWith("guide:") ? guideUrlFor(img.id) : v.ctaUrl, 536, { radius: 18 })),
      P("28px 32px 0", paras),
      points.length ? P("4px 32px 0", bullets(points, "&#10003;", K.mint, "#f4f2ee")) : "",
      `<tr><td class="px" style="padding:22px 32px 40px;">${btn(v.cta, v.ctaUrl, K.mint, K.ink)}</td></tr>`,
      footer(ctx, { bg: "#1d1a18", color: "#8c867e", link: K.mint }),
    ].join("");
  },
};

const retour: CampaignTemplate = {
  id: "retour",
  name: "On vous attend",
  description: "Ton amical, fond sauge, liste de ce qui a changé. Pour les clients qui ne sont pas revenus depuis un moment.",
  category: "Relance",
  swatch: [K.sage, K.ink],
  fields: [
    F.subject, F.preheader, F.headline, F.intro,
    { key: "image", label: "Illustration", kind: "image" },
    { key: "newsTitle", label: "Titre de la liste", kind: "text" },
    { key: "news", label: "Nouveautés", kind: "lines", hint: "Une ligne par nouveauté : Titre | description" },
    F.cta, F.ctaUrl,
  ],
  copy: {
    fr: {
      subject: "{{prenom}}, voici ce qui a changé sur Ooble",
      preheader: "Guides vidéo, 4 blockchains, desk OTC : tout ce qui est nouveau depuis votre dernière visite.",
      headline: "Ça fait un moment, {{prenom}}.",
      intro: "Depuis votre dernière visite, nous avons amélioré Ooble. Voici l'essentiel, en trente secondes.",
      image: "vis:phone",
      newsTitle: "Ce qui a changé",
      news: [
        "Des guides vidéo | Sept vidéos de moins d'une minute pour tout faire sans erreur.",
        "4 blockchains | Recevez vos USDC sur BNB Chain, Polygon, Solana ou Avalanche.",
        "Le desk OTC | À partir de 10 000 $, un prix ferme et un seul interlocuteur.",
      ].join("\n"),
      cta: "Revenir sur Ooble",
      ctaUrl: "/connexion",
    },
    en: {
      subject: "{{prenom}}, here's what's new at Ooble",
      preheader: "Video guides, 4 blockchains, OTC desk: everything new since your last visit.",
      headline: "It's been a while, {{prenom}}.",
      intro: "Since your last visit, we've improved Ooble. Here's the gist, in thirty seconds.",
      image: "vis:phone",
      newsTitle: "What's changed",
      news: [
        "Video guides | Seven videos under a minute to get everything right.",
        "4 blockchains | Receive your USDC on BNB Chain, Polygon, Solana or Avalanche.",
        "The OTC desk | From $10,000, a firm price and a single point of contact.",
      ].join("\n"),
      cta: "Come back to Ooble",
      ctaUrl: "/connexion",
    },
  },
  body: (v, ctx) => {
    const img = image(v.image);
    const news = lines(v.news).map(([t, d], i, arr) =>
      `<tr><td style="padding:16px 0;${i < arr.length - 1 ? `border-bottom:1px solid ${K.line};` : ""}"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td width="12" valign="top" style="padding-top:7px;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="10" height="10" bgcolor="${K.sage}" style="width:10px;height:10px;border-radius:99px;background:${K.sage};font-size:0;line-height:0;">&nbsp;</td></tr></table></td>
        <td valign="top" style="padding-left:14px;"><p style="margin:0;font-family:${FONT};font-size:16px;font-weight:600;color:${K.ink};">${esc(t ?? "")}</p><p style="margin:3px 0 0;font-family:${FONT};font-size:14px;line-height:1.55;color:${K.body};">${rich(d, ctx)}</p></td>
      </tr></table></td></tr>`,
    ).join("");
    return [
      `<tr><td bgcolor="${K.sage}" style="background:${K.sage};"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td class="stack-px" width="56%" valign="top" style="padding:28px 0 30px 32px;">
          ${brand(K.ink)}
          ${gap(26)}
          ${h1(rich(v.headline, ctx), K.ink, 36, 700)}
          ${para(rich(v.intro, ctx), K.ink, 15.5, "16px 0 0")}
        </td>
        <td class="stack" width="44%" valign="bottom" align="center" style="padding:20px 12px 0 0;">${art(img, 240)}</td>
      </tr></table></td></tr>`,
      P("32px 32px 0", `${eyebrow(esc(v.newsTitle), K.forest)}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${news}</table>`),
      `<tr><td class="px" style="padding:20px 32px 38px;">${btn(v.cta, v.ctaUrl, K.forest, K.cream)}</td></tr>`,
      footer(ctx, { bg: K.cream, color: K.mute, link: K.forest }),
    ].join("");
  },
};

const vendre: CampaignTemplate = {
  id: "vendre",
  name: "Vendre des USDC",
  description: "Fond menthe et étapes numérotées sous la vidéo. Pour pousser la vente de USDC contre des dollars.",
  category: "Offre",
  swatch: [K.mint, K.coral],
  fields: [
    F.subject, F.preheader, F.headline, F.intro,
    { key: "image", label: "Vidéo / image", kind: "image" },
    { key: "stepsTitle", label: "Titre des étapes", kind: "text" },
    { key: "steps", label: "Étapes", kind: "lines", hint: STEPS_HINT },
    { key: "tip", label: "Conseil", kind: "textarea" },
    F.cta, F.ctaUrl,
  ],
  copy: {
    fr: {
      subject: "Vos USDC en dollars canadiens, par Interac",
      preheader: "Vendez vos USDC en quelques étapes, à partir de 100 $.",
      headline: "Vos USDC deviennent des dollars, sur votre compte.",
      intro: "Envoyez vos USDC et recevez des dollars canadiens par virement Interac e-Transfer, à partir de 100 $ par vente.",
      image: "vis:direct",
      stepsTitle: "En quatre étapes",
      steps: [
        "Entrez le montant | Dans l'onglet Vendre. Le montant en dollars s'affiche automatiquement.",
        "Indiquez où recevoir vos dollars | L'adresse courriel Interac de votre virement, avec la question et la réponse de sécurité.",
        "Envoyez vos USDC | Le montant exact, uniquement sur le réseau indiqué, puis confirmez l'envoi.",
        "Recevez vos dollars | Dès confirmation sur la blockchain, par virement Interac e-Transfer.",
      ].join("\n"),
      tip: "Si vous envoyez depuis une plateforme d'échange, ajoutez ses frais de retrait : le montant reçu doit être exact.",
      cta: "Vendre des USDC",
      ctaUrl: "/app/vendre",
    },
    en: {
      subject: "Your USDC in Canadian dollars, by Interac",
      preheader: "Sell your USDC in a few steps, from $100.",
      headline: "Your USDC become dollars, in your account.",
      intro: "Send your USDC and receive Canadian dollars by Interac e-Transfer, from $100 per sale.",
      image: "vis:direct",
      stepsTitle: "In four steps",
      steps: [
        "Enter the amount | In the Sell tab. The amount in dollars shows up automatically.",
        "Tell us where to send your dollars | The Interac email for your transfer, with the security question and answer.",
        "Send your USDC | The exact amount, only on the network shown, then confirm the transfer.",
        "Receive your dollars | As soon as it's confirmed on the blockchain, by Interac e-Transfer.",
      ].join("\n"),
      tip: "If you send from an exchange, add its withdrawal fee: the amount received must be exact.",
      cta: "Sell USDC",
      ctaUrl: "/app/vendre",
    },
  },
  body: (v, ctx) => {
    const img = image(v.image);
    const steps = lines(v.steps).map(([t, d], i) =>
      `<tr><td style="padding-bottom:18px;">${numbered(String(i + 1), esc(t ?? ""), rich(d, ctx), { dotBg: K.coral, dotFg: K.ink })}</td></tr>`,
    ).join("");
    return [
      `<tr><td class="px" bgcolor="${K.mint}" style="background:${K.mint};padding:26px 32px 30px;">
        ${brand(K.forest, pill(tr("Vendre", "Sell"), K.forest, K.mint))}
        ${gap(24)}
        ${h1(rich(v.headline, ctx), K.forest, 40)}
        ${para(rich(v.intro, ctx), K.forest, 16, "16px 0 24px")}
        ${picture(img, guideUrlFor(v.image), 536, { radius: 16 })}
      </td></tr>`,
      P("34px 32px 0", `${h2(rich(v.stepsTitle || tr("En quatre étapes", "In four steps"), ctx))}${gap(18)}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${steps}</table>`),
      v.tip ? P("0 32px", box(para(`<strong style="color:${K.ink};">${tr("Conseil :", "Tip:")}</strong> ${rich(v.tip, ctx)}`, K.body, 14), K.cream, { pad: "18px 20px" })) : "",
      `<tr><td class="px" style="padding:26px 32px 36px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td valign="middle">${btn(v.cta, v.ctaUrl, K.forest, K.cream)}</td>
        <td align="right" valign="middle" class="hide-m">${networksRow(30)}</td>
      </tr></table></td></tr>`,
      footer(ctx, { bg: K.forest, color: "#a9d3c1", link: K.mint, links: [[tr("Questions sur la vente", "Selling questions"), "/faq/vendre"], [tr("Nous joindre", "Contact us"), "/contact"]] }),
    ].join("");
  },
};

const avis: CampaignTemplate = {
  id: "avis",
  name: "Avis de service",
  description: "Sobre et clair : date, heure, ce qui change. Pour une maintenance, un changement de règle ou un avis important.",
  category: "Annonce",
  swatch: [K.cream, K.forest],
  fields: [
    F.subject, F.preheader,
    { key: "label", label: "Étiquette", kind: "text" },
    F.headline,
    { key: "when", label: "Quand", kind: "lines", hint: "Une ligne par info : Libellé | valeur" },
    { key: "message", label: "Explication", kind: "textarea", hint: "Une ligne vide entre les paragraphes." },
    { key: "impactTitle", label: "Titre de la liste", kind: "text" },
    { key: "impact", label: "Ce que vous devez faire", kind: "lines", hint: "Un point par ligne" },
    F.cta, F.ctaUrl,
  ],
  copy: {
    fr: {
      subject: "Maintenance prévue de la plateforme Ooble",
      preheader: "Ooble sera indisponible pendant une courte période.",
      label: "Avis de service",
      headline: "Maintenance prévue de la plateforme",
      when: [
        "Date | Dimanche 19 octobre 2026",
        "Heure | De 2 h à 4 h (heure de l'Est)",
        "Durée prévue | Environ 2 heures",
      ].join("\n"),
      message: "Pendant cette période, il ne sera pas possible de passer de nouveaux ordres. Les ordres déjà payés seront traités dès la fin de la maintenance.",
      impactTitle: "Ce que vous devez faire",
      impact: [
        "Évitez d'envoyer un virement Interac pendant la maintenance.",
        "Si un ordre est en cours, terminez-le avant 2 h.",
      ].join("\n"),
      cta: "Nous joindre",
      ctaUrl: "/contact",
    },
    en: {
      subject: "Scheduled maintenance of the Ooble platform",
      preheader: "Ooble will be unavailable for a short time.",
      label: "Service notice",
      headline: "Scheduled platform maintenance",
      when: [
        "Date | Sunday, October 19, 2026",
        "Time | 2 a.m. to 4 a.m. (Eastern Time)",
        "Expected length | About 2 hours",
      ].join("\n"),
      message: "During this time, you won't be able to place new orders. Orders already paid will be processed as soon as maintenance ends.",
      impactTitle: "What you need to do",
      impact: [
        "Avoid sending an Interac transfer during maintenance.",
        "If you have an order in progress, finish it before 2 a.m.",
      ].join("\n"),
      cta: "Contact us",
      ctaUrl: "/contact",
    },
  },
  body: (v, ctx) => {
    const when = lines(v.when).map(([l, val], i, arr) =>
      `<tr><td style="padding:12px 0;${i < arr.length - 1 ? `border-bottom:1px solid #e0d9cb;` : ""}"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td width="40%" style="font-family:${FONT};font-size:13px;color:${K.mute};">${esc(l ?? "")}</td>
        <td style="font-family:${FONT};font-size:15px;font-weight:600;color:${K.ink};">${rich(val, ctx)}</td>
      </tr></table></td></tr>`,
    ).join("");
    const paras = paragraphs(v.message).map((p) => para(rich(p, ctx), K.body, 15.5, "0 0 14px")).join("");
    const impact = lines(v.impact).map(([t]) => rich(t, ctx));
    return [
      `<tr><td class="px" style="padding:26px 36px;border-bottom:1px solid ${K.line};">${brand(K.ink, esc(v.label).toUpperCase(), K.forest, "font-weight:600;letter-spacing:0.12em;")}</td></tr>`,
      P("34px 36px 0", h1(rich(v.headline, ctx), K.ink, 32)),
      P("24px 36px 0", box(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${when}</table>`, K.cream, { pad: "8px 22px" })),
      P("26px 36px 0", paras),
      impact.length ? P("6px 36px 0", `${eyebrow(esc(v.impactTitle || tr("Ce que vous devez faire", "What you need to do")), K.forest)}${gap(12)}${bullets(impact, "&#8594;", K.forest)}`) : "",
      `<tr><td class="px" style="padding:22px 36px 38px;">${btn(v.cta, v.ctaUrl, K.ink, "#ffffff")}</td></tr>`,
      footer(ctx, { bg: K.cream, color: K.mute, link: K.forest }),
    ].join("");
  },
};

// ─── Modèles ajoutés ────────────────────────────────────────

const verifie: CampaignTemplate = {
  id: "verifie",
  name: "Identité vérifiée",
  description: "Grand badge vert et trois raccourcis (acheter, vendre, OTC). Pour les clients qui viennent d'être vérifiés.",
  category: "Relance",
  swatch: [K.mint, K.forest],
  fields: [
    F.subject, F.preheader, F.headline, F.intro,
    { key: "actions", label: "Raccourcis", kind: "lines", hint: "Trois lignes : Titre | description | lien" },
    { key: "limit", label: "Encadré limites", kind: "textarea" },
    F.cta, F.ctaUrl,
  ],
  copy: {
    fr: {
      subject: "C'est fait, {{prenom}} : votre identité est vérifiée",
      preheader: "Vous pouvez maintenant acheter et vendre des USDC.",
      headline: "C'est fait, {{prenom}}.\nVotre identité est vérifiée.",
      intro: "Votre compte est prêt : vous pouvez acheter et vendre des USDC en dollars canadiens, dès maintenant.",
      actions: [
        "Acheter | Payez par Interac, recevez vos USDC. | /app/acheter",
        "Vendre | Envoyez vos USDC, recevez des dollars. | /app/vendre",
        "Desk OTC | Dès 10 000 $, un prix ferme. | /otc",
      ].join("\n"),
      limit: "Dans l'app : de **100 $** à **9 999 $** par période de 24 heures. Au-delà, le desk OTC s'occupe de vous.",
      cta: "Passer mon premier ordre",
      ctaUrl: "/app",
    },
    en: {
      subject: "Done, {{prenom}}: your identity is verified",
      preheader: "You can now buy and sell USDC.",
      headline: "Done, {{prenom}}.\nYour identity is verified.",
      intro: "Your account is ready: you can buy and sell USDC in Canadian dollars, starting now.",
      actions: [
        "Buy | Pay by Interac, receive your USDC. | /app/acheter",
        "Sell | Send your USDC, receive dollars. | /app/vendre",
        "OTC desk | From $10,000, a firm price. | /otc",
      ].join("\n"),
      limit: "In the app: from **$100** to **$9,999** per 24-hour period. Above that, the OTC desk takes care of you.",
      cta: "Place my first order",
      ctaUrl: "/app",
    },
  },
  body: (v, ctx) => {
    const icons: [string, string, string][] = [["&#8595;", K.mint, K.forest], ["&#8593;", K.peach, K.ink], ["&#9670;", K.ink, K.sun]];
    const cells = lines(v.actions).slice(0, 3).map(([t, d, u], i) =>
      `<a href="${href(u)}" style="text-decoration:none;color:${K.ink};display:block;">${box(
        `${dot(icons[i][0], icons[i][1], icons[i][2], 34, { fontSize: 16 })}${gap(14)}
         <p style="margin:0 0 6px;font-family:${FONT};font-size:15px;font-weight:600;color:${K.ink};">${esc(t ?? "")} &#8594;</p>
         <p style="margin:0;font-family:${FONT};font-size:12.5px;line-height:1.5;color:${K.body};">${rich(d, ctx)}</p>`,
        "#ffffff", { border: K.line, pad: "18px 16px" },
      )}</a>`,
    );
    return [
      `<tr><td class="px" bgcolor="${K.mint}" style="background:${K.mint};padding:26px 32px 34px;">
        ${brand(K.forest)}
        ${gap(30)}
        ${dot("&#10003;", K.forest, K.mint, 72, { fontSize: 34 })}
        ${gap(22)}
        ${h1(rich(v.headline, ctx), K.forest, 36, 700)}
        ${para(rich(v.intro, ctx), K.forest, 16, "16px 0 0")}
      </td></tr>`,
      P("30px 32px 0", grid(cells, 3, 10)),
      P("6px 32px 0", box(para(rich(v.limit, ctx), K.ink, 14), K.cream, { pad: "18px 20px" })),
      `<tr><td class="px" style="padding:26px 32px 38px;">${btn(v.cta, v.ctaUrl, K.forest, K.cream, { block: true, size: 16 })}</td></tr>`,
      footer(ctx, { bg: K.cream, color: K.mute, link: K.forest, top: K.line }),
    ].join("");
  },
};

const premierAchat: CampaignTemplate = {
  id: "premier-achat",
  name: "Premier achat",
  description: "En-tête noir et jaune, vidéo, six étapes en cartes. Pour guider un premier achat de USDC.",
  category: "Éducation",
  swatch: [K.ink, K.sun],
  fields: [
    F.subject, F.preheader, F.headline, F.intro,
    { key: "image", label: "Vidéo / image", kind: "image" },
    { key: "videoLabel", label: "Texte sur la vidéo", kind: "text" },
    { key: "steps", label: "Étapes", kind: "lines", hint: STEPS_HINT },
    { key: "tip", label: "À retenir", kind: "textarea" },
    F.cta, F.ctaUrl,
  ],
  copy: {
    fr: {
      subject: "Votre premier achat de USDC, pas à pas",
      preheader: "Six étapes, un virement Interac, et vos USDC arrivent dans votre wallet.",
      headline: "Votre premier achat,\npas à pas.",
      intro: "Six étapes, un virement Interac, et vos USDC arrivent directement dans votre wallet.",
      image: "vis:direct",
      videoLabel: "Voir la vidéo · 46 s",
      steps: [
        "Entrez le montant | En dollars canadiens ou en USDC. Le taux s'affiche en temps réel.",
        "Choisissez le réseau | BNB Chain, Polygon, Solana ou Avalanche.",
        "Collez votre adresse | Celle de votre wallet, sur le réseau choisi.",
        "Validez l'ordre | Vérifiez le montant, le taux, le réseau et l'adresse.",
        "Payez par Interac | À **interac@ooble.ca**, montant exact, référence en message.",
        "Recevez vos USDC | Directement dans votre wallet. Ooble ne garde aucun solde.",
      ].join("\n"),
      tip: "Vérifiez deux fois l'adresse et le réseau : une transaction blockchain ne peut pas être annulée.",
      cta: "Acheter des USDC",
      ctaUrl: "/app/acheter",
    },
    en: {
      subject: "Your first USDC purchase, step by step",
      preheader: "Six steps, one Interac transfer, and your USDC land in your wallet.",
      headline: "Your first purchase,\nstep by step.",
      intro: "Six steps, one Interac transfer, and your USDC land directly in your wallet.",
      image: "vis:direct",
      videoLabel: "Watch the video · 44 s",
      steps: [
        "Enter the amount | In Canadian dollars or USDC. The rate updates in real time.",
        "Choose the network | BNB Chain, Polygon, Solana or Avalanche.",
        "Paste your address | Your wallet's, on the network you chose.",
        "Confirm the order | Check the amount, rate, network and address.",
        "Pay by Interac | To **interac@ooble.ca**, exact amount, reference as the message.",
        "Receive your USDC | Directly in your wallet. Ooble keeps no balance.",
      ].join("\n"),
      tip: "Double-check the address and network: a blockchain transaction can't be reversed.",
      cta: "Buy USDC",
      ctaUrl: "/app/acheter",
    },
  },
  body: (v, ctx) => {
    const img = image(v.image);
    const cells = lines(v.steps).map(([t, d], i) => box(
      `${dot(String(i + 1), K.sun, K.ink, 32, { square: true })}
       <p style="margin:12px 0 6px;font-family:${FONT};font-size:15px;font-weight:600;color:${K.ink};">${esc(t ?? "")}</p>
       <p style="margin:0;font-family:${FONT};font-size:13px;line-height:1.5;color:${K.body};">${rich(d, ctx)}</p>`,
      K.cream, { pad: "18px" },
    ));
    return [
      `<tr><td class="px" bgcolor="${K.ink}" style="background:${K.ink};padding:26px 32px 32px;">
        ${brand("#f4f2ee", pill(tr("Guide", "Guide"), K.sun, K.ink))}
        ${gap(26)}
        ${h1(rich(v.headline, ctx), K.sun, 42, 700)}
        ${para(rich(v.intro, ctx), "#cfcac2", 16, "16px 0 24px")}
        ${picture(img, guideUrlFor(v.image), 536, { badge: v.videoLabel || undefined, badgeBg: K.sun, badgeFg: K.ink })}
      </td></tr>`,
      P("30px 32px 0", grid(cells, 2, 12)),
      v.tip ? P("4px 32px 0", box(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td width="28" valign="top" style="font-family:${FONT};font-size:18px;line-height:1.2;color:${K.ink};">&#9888;&#xFE0E;</td>
        <td style="font-family:${FONT};font-size:14px;line-height:1.5;color:${K.ink};">${rich(v.tip, ctx)}</td></tr></table>`, "#fff4d6", { pad: "16px 18px" })) : "",
      `<tr><td class="px" style="padding:26px 32px 38px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td valign="middle">${btn(v.cta, v.ctaUrl, K.ink, K.sun)}</td>
        <td align="right" valign="middle" class="hide-m">${networksRow(28)}</td>
      </tr></table></td></tr>`,
      footer(ctx, { bg: K.cream, color: K.mute, link: K.ink }),
    ].join("");
  },
};

const fetes: CampaignTemplate = {
  id: "fetes",
  name: "Fêtes et vœux",
  description: "Carte de vœux vert profond, étoiles jaunes, message signé. Pour les fêtes de fin d'année ou une occasion spéciale.",
  category: "Saison",
  swatch: [K.forest, K.sun],
  cardBg: K.forest,
  fields: [
    F.subject, F.preheader,
    { key: "headline", label: "Titre", kind: "textarea" },
    { key: "message", label: "Message", kind: "textarea", hint: "Une ligne vide entre les paragraphes." },
    { key: "signature", label: "Signature", kind: "text" },
    { key: "noteTitle", label: "Encadré : titre", kind: "text" },
    { key: "note", label: "Encadré : texte", kind: "textarea" },
  ],
  copy: {
    fr: {
      subject: "Joyeuses fêtes de la part d'Ooble",
      preheader: "Merci de votre confiance cette année.",
      headline: "Joyeuses\nfêtes, {{prenom}}.",
      message: [
        "Merci de votre confiance cette année. Chaque ordre passé sur Ooble nous aide à construire une façon plus simple d'acheter et de vendre des USDC au Canada.",
        "Toute l'équipe vous souhaite de belles fêtes, et une très bonne année.",
      ].join("\n\n"),
      signature: "L'équipe Ooble",
      noteTitle: "Pendant les fêtes",
      note: "Une question ? Écrivez-nous à support@ooble.ca, en français ou en anglais.",
    },
    en: {
      subject: "Happy holidays from Ooble",
      preheader: "Thank you for your trust this year.",
      headline: "Happy\nholidays, {{prenom}}.",
      message: [
        "Thank you for your trust this year. Every order placed on Ooble helps us build a simpler way to buy and sell USDC in Canada.",
        "The whole team wishes you happy holidays and a wonderful new year.",
      ].join("\n\n"),
      signature: "The Ooble team",
      noteTitle: "Over the holidays",
      note: "A question? Write to us at support@ooble.ca, in English or French.",
    },
  },
  body: (v, ctx) => {
    const paras = paragraphs(v.message).map((p) => para(rich(p, ctx), "#d7eee3", 16.5, "0 0 16px")).join("");
    return [
      P("28px 36px 0", brand(K.cream)),
      `<tr><td class="px" align="center" style="padding:44px 36px 0;">
        <p style="margin:0;font-family:${FONT};font-size:22px;letter-spacing:0.5em;color:${K.sun};">&#10022; &#10023; &#10022;</p>
        ${gap(22)}
        <p class="poster" style="margin:0;font-family:${FONT};font-size:64px;line-height:1;font-weight:700;letter-spacing:-0.04em;color:${K.cream};">${rich(v.headline, ctx)}</p>
        ${gap(26)}
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center"><tr><td width="64" height="3" bgcolor="${K.sun}" style="width:64px;height:3px;background:${K.sun};font-size:0;line-height:0;">&nbsp;</td></tr></table>
      </td></tr>`,
      `<tr><td class="px" align="center" style="padding:30px 56px 8px;text-align:center;">${paras}
        <p style="margin:8px 0 0;font-family:${FONT};font-size:16px;font-weight:600;color:${K.sun};">${rich(v.signature, ctx)}</p></td></tr>`,
      v.note ? P("30px 36px 40px", box(`${eyebrow(esc(v.noteTitle), K.sun)}${para(rich(v.note, ctx), K.cream, 14.5, "8px 0 0")}`, "#0b4a37", { pad: "20px 22px" })) : `<tr><td style="height:40px;">&nbsp;</td></tr>`,
      footer(ctx, { bg: "#0b4a37", color: "#a9d3c1", link: K.sun }),
    ].join("");
  },
};

const sondage: CampaignTemplate = {
  id: "sondage",
  name: "Votre avis",
  description: "Une question, cinq notes cliquables. Pour mesurer la satisfaction en un clic.",
  category: "Relance",
  swatch: [K.peach, K.ink],
  fields: [
    F.subject, F.preheader, F.headline, F.intro,
    { key: "question", label: "Question", kind: "text" },
    { key: "low", label: "Libellé de la note 1", kind: "text" },
    { key: "high", label: "Libellé de la note 5", kind: "text" },
    { key: "inbox", label: "Adresse qui reçoit les réponses", kind: "text" },
    { key: "outro", label: "Texte final", kind: "textarea" },
  ],
  copy: {
    fr: {
      subject: "{{prenom}}, une question de 10 secondes",
      preheader: "Recommanderiez-vous Ooble ? Un clic suffit.",
      headline: "Votre avis compte, {{prenom}}.",
      intro: "Nous améliorons Ooble chaque semaine, et vos réponses nous disent quoi faire en premier.",
      question: "Recommanderiez-vous Ooble à un proche ?",
      low: "Pas du tout",
      high: "Tout à fait",
      inbox: "support@ooble.ca",
      outro: "Envie d'en dire plus ? Répondez simplement à ce courriel : nous lisons chaque message.",
    },
    en: {
      subject: "{{prenom}}, a 10-second question",
      preheader: "Would you recommend Ooble? One click is enough.",
      headline: "Your opinion matters, {{prenom}}.",
      intro: "We improve Ooble every week, and your answers tell us what to do first.",
      question: "Would you recommend Ooble to someone close to you?",
      low: "Not at all",
      high: "Absolutely",
      inbox: "support@ooble.ca",
      outro: "Want to say more? Just reply to this email: we read every message.",
    },
  },
  body: (v, ctx) => {
    const subj = (n: number) => encodeURIComponent(`${tr("Ma note", "My rating")} : ${n}/5`);
    const scale = [1, 2, 3, 4, 5].map((n) =>
      `<td width="20%" align="center" style="padding:0 4px;"><a href="mailto:${esc(v.inbox)}?subject=${subj(n)}" style="display:block;padding:16px 0;border-radius:14px;background:${n === 5 ? K.ink : "#ffffff"};border:1px solid ${n === 5 ? K.ink : "#e8d6cd"};font-family:${FONT};font-size:22px;font-weight:600;color:${n === 5 ? "#ffffff" : K.ink};text-decoration:none;">${n}</a></td>`,
    ).join("");
    return [
      `<tr><td class="px" bgcolor="${K.peach}" style="background:${K.peach};padding:26px 32px 36px;">
        ${brand(K.ink)}
        ${gap(30)}
        ${h1(rich(v.headline, ctx), K.ink, 38, 700)}
        ${para(rich(v.intro, ctx), K.ink, 16, "16px 0 0")}
      </td></tr>`,
      P("34px 32px 0", `${h2(rich(v.question, ctx), K.ink, 20)}${gap(18)}
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${scale}</tr></table>
        ${gap(10)}
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
          <td style="font-family:${FONT};font-size:12px;color:${K.mute};">${esc(v.low)}</td>
          <td align="right" style="font-family:${FONT};font-size:12px;color:${K.mute};">${esc(v.high)}</td>
        </tr></table>`),
      P("30px 32px 38px", box(para(rich(v.outro, ctx), K.body, 14.5), K.cream, { pad: "18px 20px" })),
      footer(ctx, { bg: "#fff1ec", color: "#7a6a63", link: K.coralDeep }),
    ].join("");
  },
};

const quoiDeNeuf: CampaignTemplate = {
  id: "quoi-de-neuf",
  name: "Quoi de neuf",
  description: "Journal des nouveautés : chaque ligne avec son étiquette (Nouveau, Amélioré). Pour un récapitulatif produit.",
  category: "Lancement",
  swatch: ["#ffffff", K.coral],
  fields: [
    F.subject, F.preheader,
    { key: "period", label: "Période", kind: "text" },
    F.headline, F.intro,
    { key: "items", label: "Nouveautés", kind: "lines", hint: "Une ligne : Étiquette | Titre | description" },
    F.cta, F.ctaUrl,
  ],
  copy: {
    fr: {
      subject: "Quoi de neuf sur Ooble · Octobre 2026",
      preheader: "Guides vidéo, notifications, desk OTC : les nouveautés du mois.",
      period: "Octobre 2026",
      headline: "Quoi de neuf\nsur Ooble",
      intro: "Les nouveautés du mois, en un coup d'œil.",
      items: [
        "Nouveau | Guides vidéo | Sept vidéos de moins d'une minute, en français et en anglais.",
        "Nouveau | Desk OTC | À partir de 10 000 $, un prix ferme et un seul interlocuteur.",
        "Nouveau | Notifications | Suivez vos ordres en direct sur votre téléphone.",
        "Amélioré | Réseaux | Vos USDC sur BNB Chain, Polygon, Solana ou Avalanche.",
      ].join("\n"),
      cta: "Ouvrir Ooble",
      ctaUrl: "/app",
    },
    en: {
      subject: "What's new at Ooble · October 2026",
      preheader: "Video guides, notifications, OTC desk: this month's updates.",
      period: "October 2026",
      headline: "What's new\nat Ooble",
      intro: "This month's updates, at a glance.",
      items: [
        "New | Video guides | Seven videos under a minute each, in English and French.",
        "New | OTC desk | From $10,000, a firm price and a single point of contact.",
        "New | Notifications | Follow your orders live on your phone.",
        "Improved | Networks | Your USDC on BNB Chain, Polygon, Solana or Avalanche.",
      ].join("\n"),
      cta: "Open Ooble",
      ctaUrl: "/app",
    },
  },
  body: (v, ctx) => {
    const items = lines(v.items).map(([tag, t, d], i, arr) => {
      const isNew = /^(nouveau|new)/i.test(tag ?? "");
      return `<tr><td style="padding:20px 0;${i < arr.length - 1 ? `border-bottom:1px solid ${K.line};` : ""}">
        ${pill(esc(tag ?? ""), isNew ? K.mint : "#fff4d6", isNew ? K.forest : "#8a6400")}
        <p style="margin:10px 0 0;font-family:${FONT};font-size:18px;font-weight:600;color:${K.ink};">${esc(t ?? "")}</p>
        <p style="margin:4px 0 0;font-family:${FONT};font-size:14.5px;line-height:1.55;color:${K.body};">${rich(d, ctx)}</p>
      </td></tr>`;
    }).join("");
    return [
      P("26px 36px 0", brand(K.ink, esc(v.period), K.mute)),
      P("34px 36px 0", `<p class="poster" style="margin:0;font-family:${FONT};font-size:58px;line-height:0.98;font-weight:700;letter-spacing:-0.045em;color:${K.ink};">${rich(v.headline, ctx)}<span style="color:${K.coral};">.</span></p>
        ${para(rich(v.intro, ctx), K.body, 16, "16px 0 0")}`),
      P("18px 36px 0", `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:2px solid ${K.ink};">${items}</table>`),
      `<tr><td class="px" style="padding:20px 36px 40px;">${btn(v.cta, v.ctaUrl, K.ink, "#ffffff")}</td></tr>`,
      footer(ctx, { bg: K.cream, color: K.mute, link: K.ink }),
    ].join("");
  },
};

const evenement: CampaignTemplate = {
  id: "evenement",
  name: "Invitation",
  description: "Grande date en vignette, heure, lieu et programme. Pour une séance en ligne, un atelier ou un événement.",
  category: "Annonce",
  swatch: [K.sun, K.forest],
  fields: [
    F.subject, F.preheader,
    { key: "day", label: "Jour (chiffre)", kind: "text" },
    { key: "month", label: "Mois (abrégé)", kind: "text" },
    F.headline, F.intro,
    { key: "details", label: "Infos pratiques", kind: "lines", hint: "Une ligne : Libellé | valeur" },
    { key: "agendaTitle", label: "Titre du programme", kind: "text" },
    { key: "agenda", label: "Programme", kind: "lines", hint: "Un point par ligne" },
    F.cta, F.ctaUrl,
  ],
  copy: {
    fr: {
      subject: "Invitation : séance de questions en direct avec l'équipe Ooble",
      preheader: "30 minutes pour poser toutes vos questions sur l'achat et la vente de USDC.",
      day: "30",
      month: "OCT",
      headline: "Séance de questions en direct",
      intro: "30 minutes avec l'équipe Ooble pour poser toutes vos questions sur l'achat et la vente de USDC au Canada.",
      details: [
        "Quand | Jeudi 30 octobre 2026, 19 h (heure de l'Est)",
        "Où | En ligne, le lien vous sera envoyé",
        "Langue | Français, questions en anglais bienvenues",
      ].join("\n"),
      agendaTitle: "Au programme",
      agenda: [
        "Bien choisir son réseau",
        "Le virement Interac sans erreur",
        "Vos questions, en direct",
      ].join("\n"),
      cta: "Je m'inscris",
      ctaUrl: "mailto:support@ooble.ca?subject=Inscription%20s%C3%A9ance%20en%20direct",
    },
    en: {
      subject: "You're invited: live Q&A with the Ooble team",
      preheader: "30 minutes to ask all your questions about buying and selling USDC.",
      day: "30",
      month: "OCT",
      headline: "Live Q&A session",
      intro: "30 minutes with the Ooble team to ask all your questions about buying and selling USDC in Canada.",
      details: [
        "When | Thursday, October 30, 2026, 7 p.m. (Eastern Time)",
        "Where | Online, we'll send you the link",
        "Language | English, questions in French welcome",
      ].join("\n"),
      agendaTitle: "On the agenda",
      agenda: [
        "Choosing the right network",
        "Error-free Interac transfers",
        "Your questions, live",
      ].join("\n"),
      cta: "Count me in",
      ctaUrl: "mailto:support@ooble.ca?subject=Live%20session%20registration",
    },
  },
  body: (v, ctx) => {
    const details = lines(v.details).map(([l, val], i, arr) =>
      `<tr><td style="padding:12px 0;${i < arr.length - 1 ? `border-bottom:1px solid ${K.line};` : ""}"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td width="30%" valign="top" style="font-family:${FONT};font-size:13px;color:${K.mute};">${esc(l ?? "")}</td>
        <td valign="top" style="font-family:${FONT};font-size:14.5px;font-weight:600;line-height:1.45;color:${K.ink};">${rich(val, ctx)}</td>
      </tr></table></td></tr>`,
    ).join("");
    const agenda = lines(v.agenda).map(([t]) => rich(t, ctx));
    return [
      `<tr><td class="px" bgcolor="${K.sun}" style="background:${K.sun};padding:26px 32px 32px;">
        ${brand(K.ink, pill(tr("Invitation", "Invitation"), K.ink, K.sun))}
        ${gap(28)}
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
          <td width="104" valign="top"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="104" align="center" bgcolor="#ffffff" style="width:104px;background:#ffffff;border-radius:18px;padding:12px 0 14px;">
            <p style="margin:0;font-family:${FONT};font-size:13px;font-weight:700;letter-spacing:0.16em;color:${K.coralDeep};">${esc(v.month)}</p>
            <p style="margin:2px 0 0;font-family:${FONT};font-size:46px;line-height:1;font-weight:700;letter-spacing:-0.03em;color:${K.ink};">${esc(v.day)}</p>
          </td></tr></table></td>
          <td valign="middle" style="padding-left:20px;">${h1(rich(v.headline, ctx), K.ink, 32, 700)}</td>
        </tr></table>
        ${para(rich(v.intro, ctx), K.ink, 16, "22px 0 0")}
      </td></tr>`,
      P("26px 32px 0", `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${details}</table>`),
      agenda.length ? P("26px 32px 0", `${eyebrow(esc(v.agendaTitle), K.forest)}${gap(12)}${bullets(agenda, "&#10022;", K.coral)}`) : "",
      `<tr><td class="px" style="padding:20px 32px 40px;">${btn(v.cta, v.ctaUrl, K.ink, K.sun)}</td></tr>`,
      footer(ctx, { bg: K.cream, color: K.mute, link: K.forest }),
    ].join("");
  },
};

const conditions: CampaignTemplate = {
  id: "conditions",
  name: "Mise à jour des conditions",
  description: "Avis formel : date d'entrée en vigueur, résumé des changements, liens vers les documents. Pour un changement légal.",
  category: "Annonce",
  swatch: ["#ffffff", K.ink],
  fields: [
    F.subject, F.preheader, F.headline, F.intro,
    { key: "effective", label: "Date d'entrée en vigueur", kind: "text" },
    { key: "changes", label: "Ce qui change", kind: "lines", hint: "Un changement par ligne" },
    { key: "note", label: "Note finale", kind: "textarea" },
  ],
  copy: {
    fr: {
      subject: "Mise à jour de nos conditions et de notre politique de confidentialité",
      preheader: "Un résumé clair de ce qui change.",
      headline: "Nous mettons à jour nos conditions",
      intro: "Nos conditions d'utilisation et notre politique de confidentialité évoluent. Voici un résumé clair de ce qui change.",
      effective: "1er novembre 2026",
      changes: [
        "Vos USDC peuvent être envoyés sur 4 blockchains : BNB Chain, Polygon, Solana et Avalanche.",
        "Pour une vente, vous indiquez le portefeuille depuis lequel vous envoyez vos USDC : il est enregistré dans votre carnet d'adresses.",
        "Codes promotionnels et parrainage : leurs conditions sont précisées dans les conditions d'utilisation.",
        "Nous conservons la province et la ville d'inscription de chaque compte, pour nos obligations de conformité.",
        "Les courriels d'information contiennent un lien pour vous désabonner en un clic.",
      ].join("\n"),
      note: "Si vous continuez à utiliser Ooble après cette date, les nouvelles conditions s'appliquent. Une question ? Répondez à ce courriel.",
    },
    en: {
      subject: "Updates to our terms and privacy policy",
      preheader: "A clear summary of what's changing.",
      headline: "We're updating our terms",
      intro: "Our terms of use and privacy policy are changing. Here's a clear summary of what's different.",
      effective: "November 1, 2026",
      changes: [
        "Your USDC can be sent on 4 blockchains: BNB Chain, Polygon, Solana and Avalanche.",
        "When you sell, you tell us the wallet you send your USDC from: it is saved in your address book.",
        "Promo codes and referral: their conditions are set out in the terms of use.",
        "We keep the province and city where each account signed up, for our compliance obligations.",
        "Newsletter emails include a one-click unsubscribe link.",
      ].join("\n"),
      note: "If you keep using Ooble after this date, the new terms apply. A question? Reply to this email.",
    },
  },
  body: (v, ctx) => {
    const changes = lines(v.changes).map(([t]) => rich(t, ctx));
    return [
      `<tr><td class="px" style="padding:26px 36px;border-bottom:1px solid ${K.line};">${brand(K.ink, tr("MISE À JOUR", "UPDATE"), K.mute, "font-weight:600;letter-spacing:0.12em;")}</td></tr>`,
      P("34px 36px 0", `${h1(rich(v.headline, ctx), K.ink, 32)}${para(rich(v.intro, ctx), K.body, 16, "16px 0 0")}`),
      P("24px 36px 0", box(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td style="font-family:${FONT};font-size:13px;color:${K.mute};">${tr("En vigueur le", "Effective")}</td>
        <td align="right" style="font-family:${FONT};font-size:16px;font-weight:600;color:${K.ink};">${esc(v.effective)}</td>
      </tr></table>`, K.cream, { pad: "16px 20px" })),
      P("28px 36px 0", `${eyebrow(tr("Ce qui change", "What's changing"), K.ink)}${gap(14)}${bullets(changes, "&#8212;", K.mute, K.ink, 15)}`),
      `<tr><td class="px" style="padding:16px 36px 0;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
        <td>${btn(tr("Conditions d'utilisation", "Terms of use"), "/conditions-utilisation", K.ink, "#ffffff", { size: 14 })}</td>
        <td style="padding-left:10px;">${btn(tr("Confidentialité", "Privacy"), "/politique-confidentialite", "#ffffff", K.ink, { size: 14, border: "#d8d1c4" })}</td>
      </tr></table></td></tr>`,
      P("26px 36px 40px", para(rich(v.note, ctx), K.mute, 13.5)),
      footer(ctx, { bg: K.cream, color: K.mute, link: K.ink }),
    ].join("");
  },
};

const alerte: CampaignTemplate = {
  id: "alerte",
  name: "Alerte faux courriels",
  description: "Bandeau d'alerte, vrai contre faux en deux colonnes. Pour prévenir d'une vague d'hameçonnage.",
  category: "Sécurité",
  swatch: [K.ink, K.coral],
  fields: [
    F.subject, F.preheader, F.headline, F.intro,
    { key: "real", label: "Un vrai courriel Ooble", kind: "lines", hint: "Un point par ligne" },
    { key: "fake", label: "Un faux courriel", kind: "lines", hint: "Un point par ligne" },
    { key: "todo", label: "Que faire ?", kind: "textarea" },
    F.cta, F.ctaUrl,
  ],
  copy: {
    fr: {
      subject: "Alerte : attention aux faux courriels Ooble",
      preheader: "Comment reconnaître un vrai courriel Ooble en 10 secondes.",
      headline: "Attention aux faux courriels Ooble.",
      intro: "Des messages imitent parfois les plateformes connues pour voler des accès ou de l'argent. Voici comment reconnaître un vrai courriel Ooble en 10 secondes.",
      real: [
        "Vient seulement d'une adresse **@ooble.ca**",
        "Ne demande jamais de mot de passe ni de code",
        "Ses liens mènent à **ooble.ca**",
      ].join("\n"),
      fake: [
        "Vous presse : « votre compte sera fermé »",
        "Demande un code, un mot de passe ou une phrase de récupération",
        "Vous fait payer par crypto pour « débloquer » quelque chose",
      ].join("\n"),
      todo: "Ne cliquez sur rien, ne répondez pas, et transférez le message à **support@ooble.ca**. Pour vous connecter, tapez toujours ooble.ca vous-même.",
      cta: "Signaler un courriel suspect",
      ctaUrl: "mailto:support@ooble.ca?subject=Courriel%20suspect",
    },
    en: {
      subject: "Alert: watch out for fake Ooble emails",
      preheader: "How to recognize a real Ooble email in 10 seconds.",
      headline: "Watch out for fake Ooble emails.",
      intro: "Some messages imitate well-known platforms to steal access or money. Here's how to recognize a real Ooble email in 10 seconds.",
      real: [
        "Only comes from an **@ooble.ca** address",
        "Never asks for a password or a code",
        "Its links go to **ooble.ca**",
      ].join("\n"),
      fake: [
        "Rushes you: \"your account will be closed\"",
        "Asks for a code, a password or a recovery phrase",
        "Makes you pay in crypto to \"unlock\" something",
      ].join("\n"),
      todo: "Don't click anything, don't reply, and forward the message to **support@ooble.ca**. To sign in, always type ooble.ca yourself.",
      cta: "Report a suspicious email",
      ctaUrl: "mailto:support@ooble.ca?subject=Suspicious%20email",
    },
  },
  body: (v, ctx) => {
    const col = (title: string, items: string[], mark: string, markColor: string, bg: string) => box(
      `<p style="margin:0 0 14px;font-family:${FONT};font-size:14px;font-weight:700;color:${K.ink};">${title}</p>${bullets(items, mark, markColor, K.ink, 13.5)}`,
      bg, { pad: "18px 18px 8px" },
    );
    return [
      `<tr><td bgcolor="${K.coral}" style="background:${K.coral};height:6px;font-size:0;line-height:0;">&nbsp;</td></tr>`,
      `<tr><td class="px" bgcolor="${K.ink}" style="background:${K.ink};padding:24px 32px 34px;">
        ${brand("#f4f2ee", pill(`&#9888;&#xFE0E; ${tr("Alerte", "Alert")}`, K.coral, K.ink))}
        ${gap(28)}
        ${h1(rich(v.headline, ctx), "#f4f2ee", 38, 700)}
        ${para(rich(v.intro, ctx), "#cfcac2", 15.5, "16px 0 0")}
      </td></tr>`,
      P("30px 32px 0", grid([
        col(tr("Un vrai courriel Ooble", "A real Ooble email"), lines(v.real).map(([t]) => rich(t, ctx)), "&#10003;", K.forest, "#eaf6f0"),
        col(tr("Un faux courriel", "A fake email"), lines(v.fake).map(([t]) => rich(t, ctx)), "&#10007;", K.coralDeep, "#fff1ec"),
      ], 2, 12)),
      P("10px 32px 0", box(`${eyebrow(tr("Que faire ?", "What to do"), K.coralDeep)}${para(rich(v.todo, ctx), K.ink, 15, "8px 0 0")}`, "#ffffff", { border: K.line, pad: "20px 22px" })),
      `<tr><td class="px" style="padding:24px 32px 40px;">${btn(v.cta, v.ctaUrl, K.ink, "#ffffff")}</td></tr>`,
      footer(ctx, { bg: K.ink, color: "#a3a09b", link: K.peach, note: tr("Ce courriel ne contient aucune pièce jointe et ne vous demande aucun code.", "This email has no attachment and doesn't ask you for any code.") }),
    ].join("");
  },
};

const faq: CampaignTemplate = {
  id: "faq",
  name: "Questions fréquentes",
  description: "Cartes questions-réponses sur fond crème. Pour répondre aux questions que les clients posent le plus.",
  category: "Éducation",
  swatch: [K.cream, K.sage],
  cardBg: K.cream,
  fields: [
    F.subject, F.preheader, F.headline, F.intro,
    { key: "qa", label: "Questions", kind: "lines", hint: "Une ligne : Question | Réponse" },
    F.cta, F.ctaUrl,
  ],
  copy: {
    fr: {
      subject: "Vos questions sur Ooble, nos réponses",
      preheader: "Frais, délais, taux garanti : les réponses aux questions les plus fréquentes.",
      headline: "Vos questions,\nnos réponses.",
      intro: "Les quatre questions qu'on nous pose le plus, avec des réponses courtes.",
      qa: [
        "Quels sont les frais ? | Le cours du marché plus une marge de 2 %, déjà comprise dans le prix affiché. Aucun frais caché, aucun abonnement.",
        "Combien de temps le taux est-il garanti ? | Quinze minutes à partir de la création de l'ordre. Envoyez votre virement dans ce délai.",
        "Combien de temps pour recevoir mes USDC ? | En général quelques minutes après votre virement, à toute heure, quand les quatre règles du virement sont respectées.",
        "Ooble conserve-t-il mes fonds ? | Non. Aucun solde client, aucun portefeuille interne. Chaque ordre est réglé individuellement, puis clos.",
      ].join("\n"),
      cta: "Toutes les questions",
      ctaUrl: "/faq",
    },
    en: {
      subject: "Your questions about Ooble, answered",
      preheader: "Fees, timing, locked rate: answers to the most common questions.",
      headline: "Your questions,\nanswered.",
      intro: "The four questions we hear most, with short answers.",
      qa: [
        "What are the fees? | The market rate plus a 2% margin, already included in the displayed price. No hidden fees, no subscription.",
        "How long is the rate guaranteed? | Fifteen minutes from order creation. Send your transfer within that time.",
        "How long until I receive my USDC? | Usually a few minutes after your transfer, at any hour, when the four transfer rules are followed.",
        "Does Ooble hold my funds? | No. No client balance, no internal wallet. Each order is settled individually, then closed.",
      ].join("\n"),
      cta: "All questions",
      ctaUrl: "/faq",
    },
  },
  body: (v, ctx) => {
    const qa = lines(v.qa).map(([q, a]) =>
      `<tr><td style="padding-bottom:12px;">${box(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td width="36" valign="top">${dot("?", K.sage, K.ink, 32, { fontSize: 16 })}</td>
        <td valign="top" style="padding-left:14px;">
          <p style="margin:4px 0 8px;font-family:${FONT};font-size:16px;font-weight:600;line-height:1.35;color:${K.ink};">${esc(q ?? "")}</p>
          <p style="margin:0;font-family:${FONT};font-size:14px;line-height:1.6;color:${K.body};">${rich(a, ctx)}</p>
        </td></tr></table>`, "#ffffff", { pad: "20px" })}</td></tr>`,
    ).join("");
    return [
      P("26px 32px 0", brand(K.ink, tr("FAQ", "FAQ"), K.forest, "font-weight:600;letter-spacing:0.12em;")),
      P("30px 32px 26px", `${h1(rich(v.headline, ctx), K.ink, 42, 700)}${para(rich(v.intro, ctx), K.body, 16, "14px 0 0")}`),
      P("0 32px", `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${qa}</table>`),
      `<tr><td class="px" style="padding:16px 32px 40px;">${btn(v.cta, v.ctaUrl, K.ink, "#ffffff")}</td></tr>`,
      footer(ctx, { bg: "#ece5d6", color: K.mute, link: K.forest }),
    ].join("");
  },
};

const appli: CampaignTemplate = {
  id: "appli",
  name: "Écran d'accueil",
  description: "Grande icône de l'app, deux colonnes iPhone et Android. Pour installer Ooble comme une application.",
  category: "Éducation",
  swatch: [K.mint, K.ink],
  fields: [
    F.subject, F.preheader, F.headline, F.intro,
    { key: "iphone", label: "Étapes iPhone", kind: "lines", hint: "Une étape par ligne" },
    { key: "android", label: "Étapes Android", kind: "lines", hint: "Une étape par ligne" },
    { key: "benefit", label: "Pourquoi l'installer", kind: "textarea" },
    F.cta, F.ctaUrl,
  ],
  copy: {
    fr: {
      subject: "Ajoutez Ooble à votre écran d'accueil",
      preheader: "En 10 secondes, Ooble s'ouvre comme une application.",
      headline: "Ooble, sur votre\nécran d'accueil.",
      intro: "En 10 secondes, sans passer par un magasin d'applications, Ooble s'ouvre d'un geste, comme une application.",
      iphone: [
        "Ouvrez **ooble.ca** dans Safari",
        "Touchez le bouton **Partager**",
        "Choisissez **Sur l'écran d'accueil**",
      ].join("\n"),
      android: [
        "Ouvrez **ooble.ca** dans Chrome",
        "Touchez le menu **⋮**",
        "Choisissez **Installer l'application**",
      ].join("\n"),
      benefit: "Une fois installée, Ooble s'ouvre en plein écran et vous prévient en direct de l'avancement de vos ordres.",
      cta: "Ouvrir ooble.ca",
      ctaUrl: "/app",
    },
    en: {
      subject: "Add Ooble to your home screen",
      preheader: "In 10 seconds, Ooble opens like an app.",
      headline: "Ooble, on your\nhome screen.",
      intro: "In 10 seconds, no app store needed, Ooble opens with a tap, just like an app.",
      iphone: [
        "Open **ooble.ca** in Safari",
        "Tap the **Share** button",
        "Choose **Add to Home Screen**",
      ].join("\n"),
      android: [
        "Open **ooble.ca** in Chrome",
        "Tap the **⋮** menu",
        "Choose **Install app**",
      ].join("\n"),
      benefit: "Once installed, Ooble opens full screen and keeps you posted live on your orders.",
      cta: "Open ooble.ca",
      ctaUrl: "/app",
    },
  },
  body: (v, ctx) => {
    const col = (title: string, raw: string) => box(
      `<p style="margin:0 0 14px;font-family:${FONT};font-size:15px;font-weight:700;color:${K.ink};">${title}</p>
       ${lines(raw).map(([t], i) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:10px;"><tr>
         <td width="26" valign="top">${dot(String(i + 1), K.ink, "#ffffff", 24, { fontSize: 12 })}</td>
         <td valign="top" style="padding-left:10px;font-family:${FONT};font-size:14px;line-height:1.5;color:${K.ink};">${rich(t, ctx)}</td></tr></table>`).join("")}`,
      "#ffffff", { pad: "20px 18px 10px" },
    );
    return [
      `<tr><td class="px" bgcolor="${K.mint}" style="background:${K.mint};padding:26px 32px 36px;">
        ${brand(K.forest)}
        ${gap(34)}
        <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="#ffffff" style="background:#ffffff;border-radius:26px;padding:10px;"><img src="${SITE}/icons/icon-192.png" width="76" height="76" alt="Ooble" style="display:block;width:76px;height:76px;border-radius:18px;border:0;"></td></tr></table>
        ${gap(24)}
        ${h1(rich(v.headline, ctx), K.forest, 38, 700)}
        ${para(rich(v.intro, ctx), K.forest, 16, "16px 0 0")}
      </td></tr>`,
      `<tr><td class="px" bgcolor="${K.mint}" style="background:${K.mint};padding:0 32px 30px;">${grid([col("iPhone", v.iphone), col("Android", v.android)], 2, 12)}</td></tr>`,
      P("30px 32px 0", box(para(rich(v.benefit, ctx), K.ink, 15), K.cream, { pad: "18px 20px" })),
      `<tr><td class="px" style="padding:24px 32px 40px;">${btn(v.cta, v.ctaUrl, K.forest, K.cream)}</td></tr>`,
      footer(ctx, { bg: K.cream, color: K.mute, link: K.forest }),
    ].join("");
  },
};

const affiche: CampaignTemplate = {
  id: "affiche",
  name: "Affiche",
  description: "Typographie géante sur fond corail, un seul message, un seul bouton. Pour un message fort et court.",
  category: "Offre",
  swatch: [K.coral, K.ink],
  cardBg: K.coral,
  fields: [
    F.subject, F.preheader,
    { key: "headline", label: "Grand texte", kind: "textarea", hint: "Trois lignes courtes au plus." },
    F.intro, F.cta, F.ctaUrl,
    { key: "foot", label: "Petite ligne sous le bouton", kind: "text" },
  ],
  copy: {
    fr: {
      subject: "Achetez. Vendez. En dollars canadiens.",
      preheader: "Vos USDC par Interac, en quelques minutes.",
      headline: "Achetez.\nVendez.\nEn dollars\ncanadiens.",
      intro: "Vos USDC par virement Interac, en quelques minutes, directement dans votre wallet.",
      cta: "Commencer",
      ctaUrl: "/inscription",
      foot: "BNB Chain · Polygon · Solana · Avalanche",
    },
    en: {
      subject: "Buy. Sell. In Canadian dollars.",
      preheader: "Your USDC by Interac, in minutes.",
      headline: "Buy.\nSell.\nIn Canadian\ndollars.",
      intro: "Your USDC by Interac e-Transfer, in minutes, directly in your wallet.",
      cta: "Get started",
      ctaUrl: "/inscription",
      foot: "BNB Chain · Polygon · Solana · Avalanche",
    },
  },
  body: (v, ctx) => [
    P("28px 36px 0", brand(K.ink)),
    P("54px 36px 0", `<p class="poster" style="margin:0;font-family:${FONT};font-size:80px;line-height:0.92;font-weight:800;letter-spacing:-0.055em;color:${K.ink};">${rich(v.headline, ctx)}</p>`),
    P("30px 36px 0", para(rich(v.intro, ctx), K.ink, 17)),
    `<tr><td class="px" style="padding:28px 36px 0;">${btn(v.cta, v.ctaUrl, K.ink, "#ffffff", { radius: 99, size: 16 })}</td></tr>`,
    P("22px 36px 48px", `<p style="margin:0;font-family:${FONT};font-size:13px;font-weight:600;letter-spacing:0.06em;color:${K.ink};">${esc(v.foot)}</p>`),
    footer(ctx, { bg: "#ef6a49", color: "#3a1a10", link: K.ink }),
  ].join(""),
};

// ─── Modèles illustrés (série 3) ────────────────────────────

/** En-tête scindé : texte d'un côté, illustration de l'autre (empilés sur téléphone). */
function splitHero(bg: string, text: string, img: ResolvedImage, opts: { imgLeft?: boolean; imgW?: number } = {}): string {
  const textTd = `<td class="stack-px" width="54%" valign="middle" style="padding:30px ${opts.imgLeft ? 32 : 8}px 34px ${opts.imgLeft ? 8 : 32}px;">${text}</td>`;
  const imgTd = `<td class="stack" width="46%" valign="bottom" align="center" style="padding:24px ${opts.imgLeft ? 0 : 12}px 0 ${opts.imgLeft ? 12 : 0}px;">${art(img, opts.imgW ?? 270)}</td>`;
  return `<tr><td bgcolor="${bg}" style="background:${bg};"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${opts.imgLeft ? imgTd + textTd : textTd + imgTd}</tr></table></td></tr>`;
}

/** Ligne avec pastille à gauche, titre et texte. */
function iconRow(icon: string, title: string, text: string, last = false): string {
  return `<tr><td style="padding:16px 0;${last ? "" : `border-bottom:1px solid ${K.line};`}"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
    <td width="42" valign="top">${icon}</td>
    <td valign="top" style="padding-left:14px;"><p style="margin:0;font-family:${FONT};font-size:16px;font-weight:600;color:${K.ink};">${title}</p>${text ? `<p style="margin:3px 0 0;font-family:${FONT};font-size:14px;line-height:1.55;color:${K.body};">${text}</p>` : ""}</td>
  </tr></table></td></tr>`;
}

const IMG_FIELD = (label = "Illustration"): TemplateField => ({ key: "image", label, kind: "image" });

const notifications: CampaignTemplate = {
  id: "notifications",
  name: "Suivi en direct",
  description: "En-tête jaune avec téléphone, frise des étapes d'un ordre. Pour faire connaître les notifications.",
  category: "Éducation",
  swatch: [K.sun, K.ink],
  isNew: true,
  fields: [F.subject, F.preheader, F.headline, F.intro, IMG_FIELD(),
    { key: "steps", label: "Étapes", kind: "lines", hint: STEPS_HINT },
    { key: "tip", label: "Encadré", kind: "textarea" }, F.cta, F.ctaUrl],
  copy: {
    fr: {
      subject: "Suivez vos ordres en direct sur votre téléphone",
      preheader: "Paiement reçu, USDC envoyés, ordre terminé : Ooble vous prévient à chaque étape.",
      headline: "Vos ordres,\nen direct.",
      intro: "Ooble vous prévient à chaque étape. Plus besoin de rafraîchir la page.",
      image: "vis:tracker",
      steps: [
        "Paiement reçu | Votre virement Interac est arrivé et vérifié.",
        "USDC envoyés | Vos USDC partent vers votre wallet, avec le lien de la transaction.",
        "Ordre terminé | Tout est réglé, l'ordre est fermé.",
      ].join("\n"),
      tip: "Sur iPhone, ajoutez d'abord Ooble à votre écran d'accueil : les notifications passent par l'app installée.",
      cta: "Ouvrir Ooble",
      ctaUrl: "/app",
    },
    en: {
      subject: "Follow your orders live on your phone",
      preheader: "Payment received, USDC sent, order complete: Ooble keeps you posted at every step.",
      headline: "Your orders,\nlive.",
      intro: "Ooble lets you know at every step. No more refreshing the page.",
      image: "vis:tracker",
      steps: [
        "Payment received | Your Interac transfer has arrived and been checked.",
        "USDC sent | Your USDC are on their way to your wallet, with the transaction link.",
        "Order complete | Everything is settled and the order is closed.",
      ].join("\n"),
      tip: "On iPhone, first add Ooble to your home screen: notifications come through the installed app.",
      cta: "Open Ooble",
      ctaUrl: "/app",
    },
  },
  body: (v, ctx) => {
    const all = lines(v.steps);
    const steps = all.map(([t, d], i) => `<tr>
      <td width="40" valign="top" align="center">${dot(String(i + 1), i === all.length - 1 ? K.forest : K.sun, i === all.length - 1 ? K.cream : K.ink, 34)}${i < all.length - 1 ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center"><tr><td width="3" height="34" bgcolor="${K.line}" style="width:3px;height:34px;background:${K.line};font-size:0;line-height:0;">&nbsp;</td></tr></table>` : ""}</td>
      <td valign="top" style="padding:5px 0 0 16px;"><p style="margin:0;font-family:${FONT};font-size:16px;font-weight:600;color:${K.ink};">${esc(t ?? "")}</p><p style="margin:3px 0 18px;font-family:${FONT};font-size:14px;line-height:1.55;color:${K.body};">${rich(d, ctx)}</p></td>
    </tr>`).join("");
    return [
      `<tr><td class="px" bgcolor="${K.sun}" style="background:${K.sun};padding:26px 32px 0;">${brand(K.ink)}</td></tr>`,
      splitHero(K.sun, `${h1(rich(v.headline, ctx), K.ink, 42, 800)}${para(rich(v.intro, ctx), K.ink, 16, "16px 0 0")}`, image(v.image)),
      P("34px 32px 6px", `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${steps}</table>`),
      v.tip ? P("0 32px", box(para(rich(v.tip, ctx), K.ink, 14), "#fff4d6", { pad: "16px 20px" })) : "",
      `<tr><td class="px" style="padding:24px 32px 38px;">${btn(v.cta, v.ctaUrl, K.ink, K.sun)}</td></tr>`,
      footer(ctx, { bg: K.cream, color: K.mute, link: K.ink }),
    ].join("");
  },
};

const portefeuille: CampaignTemplate = {
  id: "portefeuille",
  name: "Vos USDC restent à vous",
  description: "Illustration centrée sur fond pêche, trois garanties. Pour expliquer qu'Ooble ne garde jamais l'argent.",
  category: "Éducation",
  swatch: [K.peach, K.forest],
  isNew: true,
  fields: [F.subject, F.preheader, F.headline, F.intro, IMG_FIELD(),
    { key: "points", label: "Garanties", kind: "lines", hint: "Trois lignes : Titre | description" }, F.cta, F.ctaUrl],
  copy: {
    fr: {
      subject: "Vos USDC restent à vous, toujours",
      preheader: "Ooble ne garde jamais votre argent : vos USDC arrivent directement dans votre wallet.",
      headline: "Vos USDC restent à vous.",
      intro: "Ooble ne garde jamais votre argent : vos USDC arrivent directement dans votre wallet, et chaque ordre est fermé une fois réglé.",
      image: "vis:wallet",
      points: [
        "Aucun solde chez Ooble | Pas de portefeuille interne, rien qui dort sur la plateforme.",
        "Votre wallet, vos clés | Vous seul avez la phrase de récupération. Ne la partagez jamais.",
        "Le bon réseau | L'adresse doit correspondre au réseau choisi : BNB Chain, Polygon, Solana ou Avalanche.",
      ].join("\n"),
      cta: "Acheter des USDC",
      ctaUrl: "/app/acheter",
    },
    en: {
      subject: "Your USDC stay yours, always",
      preheader: "Ooble never holds your money: your USDC land directly in your wallet.",
      headline: "Your USDC stay yours.",
      intro: "Ooble never holds your money: your USDC land directly in your wallet, and each order is closed once settled.",
      image: "vis:wallet",
      points: [
        "No balance at Ooble | No internal wallet, nothing sitting on the platform.",
        "Your wallet, your keys | Only you have the recovery phrase. Never share it.",
        "The right network | The address must match the network you chose: BNB Chain, Polygon, Solana or Avalanche.",
      ].join("\n"),
      cta: "Buy USDC",
      ctaUrl: "/app/acheter",
    },
  },
  body: (v, ctx) => {
    const marks: [string, string, string][] = [["0", K.coral, K.ink], ["&#9670;", K.forest, K.sun], ["&#10003;", K.ink, "#ffffff"]];
    const all = lines(v.points);
    const rows = all.map(([t, d], i) => iconRow(dot(marks[i % 3][0], marks[i % 3][1], marks[i % 3][2], 40, { fontSize: 16 }), esc(t ?? ""), rich(d, ctx), i === all.length - 1)).join("");
    return [
      `<tr><td class="px" bgcolor="${K.peach}" style="background:${K.peach};padding:26px 32px 0;">${brand(K.ink)}</td></tr>`,
      `<tr><td align="center" bgcolor="${K.peach}" style="background:${K.peach};padding:10px 32px 0;">${art(image(v.image), 380)}</td></tr>`,
      `<tr><td class="px" align="center" style="padding:34px 40px 0;text-align:center;">${h1(rich(v.headline, ctx), K.ink, 38, 700)}${para(rich(v.intro, ctx), K.body, 16, "14px 0 0")}</td></tr>`,
      P("22px 32px 0", `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows}</table>`),
      `<tr><td class="px" align="center" style="padding:22px 32px 40px;">${btn(v.cta, v.ctaUrl, K.forest, K.cream)}</td></tr>`,
      footer(ctx, { bg: "#fff1ec", color: "#7a6a63", link: K.coralDeep }),
    ].join("");
  },
};

const pourquoi: CampaignTemplate = {
  id: "pourquoi",
  name: "Pourquoi Ooble",
  description: "Illustration à gauche sur fond menthe, quatre raisons en grille. Pour convaincre un prospect.",
  category: "Offre",
  swatch: [K.mint, K.coral],
  isNew: true,
  fields: [F.subject, F.preheader, F.headline, F.intro, IMG_FIELD(),
    { key: "reasons", label: "Raisons", kind: "lines", hint: "Quatre lignes : Titre | description" }, F.cta, F.ctaUrl],
  copy: {
    fr: {
      subject: "Quatre raisons d'acheter vos USDC avec Ooble",
      preheader: "Dollars canadiens, Interac, taux garanti 15 minutes, et une vraie équipe.",
      headline: "Pourquoi\nOoble ?",
      intro: "Acheter des USDC au Canada devrait être simple. Voici ce qui change avec Ooble.",
      image: "vis:address",
      reasons: [
        "En dollars canadiens | Payez par Interac, depuis votre propre banque.",
        "Directement chez vous | Vos USDC arrivent dans votre wallet. Ooble ne garde aucun solde.",
        "Taux garanti 15 minutes | Le prix affiché comprend tout : marge de 2 %, aucun frais caché.",
        "Une vraie équipe | Qui vous répond en français et en anglais.",
      ].join("\n"),
      cta: "Ouvrir mon compte",
      ctaUrl: "/inscription",
    },
    en: {
      subject: "Four reasons to buy your USDC with Ooble",
      preheader: "Canadian dollars, Interac, a rate locked for 15 minutes, and a real team.",
      headline: "Why\nOoble?",
      intro: "Buying USDC in Canada should be simple. Here's what's different with Ooble.",
      image: "vis:address",
      reasons: [
        "In Canadian dollars | Pay by Interac, from your own bank.",
        "Straight to you | Your USDC land in your wallet. Ooble keeps no balance.",
        "Rate locked for 15 minutes | The price shown includes everything: 2% margin, no hidden fees.",
        "A real team | Answering you in English and French.",
      ].join("\n"),
      cta: "Open my account",
      ctaUrl: "/inscription",
    },
  },
  body: (v, ctx) => {
    const tints = [K.mint, K.peach, "#fff4d6", K.cream];
    const cells = lines(v.reasons).map(([t, d], i) => box(
      `<p style="margin:0 0 12px;font-family:${FONT};font-size:34px;font-weight:700;line-height:1;letter-spacing:-0.03em;color:${i % 2 ? K.coralDeep : K.forest};">0${i + 1}</p>
       <p style="margin:0 0 6px;font-family:${FONT};font-size:15px;font-weight:600;color:${K.ink};">${esc(t ?? "")}</p>
       <p style="margin:0;font-family:${FONT};font-size:13px;line-height:1.5;color:${K.body};">${rich(d, ctx)}</p>`,
      tints[i % 4], { pad: "20px" },
    ));
    return [
      `<tr><td class="px" bgcolor="${K.mint}" style="background:${K.mint};padding:26px 32px 0;">${brand(K.forest)}</td></tr>`,
      splitHero(K.mint, `${h1(rich(v.headline, ctx), K.forest, 46, 800)}${para(rich(v.intro, ctx), K.forest, 15.5, "16px 0 0")}`, image(v.image), { imgLeft: true }),
      P("30px 32px 0", grid(cells, 2, 12)),
      `<tr><td class="px" style="padding:14px 32px 40px;">${btn(v.cta, v.ctaUrl, K.coral, K.ink, { block: true, size: 16 })}</td></tr>`,
      footer(ctx, { bg: K.cream, color: K.mute, link: K.forest }),
    ].join("");
  },
};

const virement: CampaignTemplate = {
  id: "virement",
  name: "Du dollar au USDC",
  description: "Illustration du virement, trois étapes côte à côte avec flèches. Pour montrer le parcours en un coup d'œil.",
  category: "Éducation",
  swatch: [K.cream, K.coral],
  isNew: true,
  cardBg: K.cream,
  fields: [F.subject, F.preheader, F.headline, F.intro, IMG_FIELD(),
    { key: "flow", label: "Étapes", kind: "lines", hint: "Trois lignes : Titre | description" },
    { key: "note", label: "Note", kind: "textarea" }, F.cta, F.ctaUrl],
  copy: {
    fr: {
      subject: "Du dollar au USDC, en trois temps",
      preheader: "Un virement Interac, une vérification automatique, vos USDC dans votre wallet.",
      headline: "Du dollar au USDC,\nen trois temps.",
      intro: "Voici ce qui se passe entre votre virement Interac et l'arrivée de vos USDC.",
      image: "vis:transfer",
      flow: [
        "Vous payez | Un virement Interac à interac@ooble.ca.",
        "Nous vérifions | Montant, référence et nom, automatiquement.",
        "Vous recevez | Vos USDC, directement dans votre wallet.",
      ].join("\n"),
      note: "Le taux est garanti **15 minutes** à partir de la création de l'ordre.",
      cta: "Acheter des USDC",
      ctaUrl: "/app/acheter",
    },
    en: {
      subject: "From dollars to USDC, in three steps",
      preheader: "One Interac transfer, an automatic check, your USDC in your wallet.",
      headline: "From dollars to USDC,\nin three steps.",
      intro: "Here's what happens between your Interac transfer and your USDC arriving.",
      image: "vis:transfer",
      flow: [
        "You pay | An Interac transfer to interac@ooble.ca.",
        "We check | Amount, reference and name, automatically.",
        "You receive | Your USDC, directly in your wallet.",
      ].join("\n"),
      note: "The rate is locked for **15 minutes** from order creation.",
      cta: "Buy USDC",
      ctaUrl: "/app/acheter",
    },
  },
  body: (v, ctx) => {
    const all = lines(v.flow).slice(0, 3);
    const cols = all.map(([t, d], i) => `<td class="stack" width="${i === 1 ? 34 : 33}%" valign="top" style="padding:0 ${i === 2 ? 0 : 6}px 12px ${i === 0 ? 0 : 6}px;">${box(
      `${dot(String(i + 1), [K.coral, K.sun, K.forest][i], i === 2 ? K.cream : K.ink, 34)}
       <p style="margin:14px 0 6px;font-family:${FONT};font-size:15px;font-weight:600;color:${K.ink};">${esc(t ?? "")}</p>
       <p style="margin:0;font-family:${FONT};font-size:13px;line-height:1.5;color:${K.body};">${rich(d, ctx)}</p>`,
      "#ffffff", { pad: "18px 16px" })}</td>`).join("");
    return [
      P("26px 32px 0", brand(K.ink)),
      `<tr><td align="center" style="padding:6px 32px 0;">${art(image(v.image), 400)}</td></tr>`,
      P("24px 32px 0", `${h1(rich(v.headline, ctx), K.ink, 34, 700)}${para(rich(v.intro, ctx), K.body, 15.5, "12px 0 0")}`),
      P("24px 32px 0", `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${cols}</tr></table>`),
      v.note ? P("6px 32px 0", box(para(rich(v.note, ctx), K.ink, 14), K.peach, { pad: "14px 18px" })) : "",
      `<tr><td class="px" style="padding:22px 32px 40px;">${btn(v.cta, v.ctaUrl, K.ink, "#ffffff")}</td></tr>`,
      footer(ctx, { bg: "#ece5d6", color: K.mute, link: K.ink }),
    ].join("");
  },
};

const merci: CampaignTemplate = {
  id: "merci",
  name: "Merci",
  description: "Célébration sur fond jaune, la suite en trois points. Après un premier achat ou pour remercier un client.",
  category: "Relance",
  swatch: [K.sun, K.coral],
  isNew: true,
  fields: [F.subject, F.preheader, F.headline, F.intro, IMG_FIELD(),
    { key: "nextTitle", label: "Titre de la liste", kind: "text" },
    { key: "next", label: "Points", kind: "lines", hint: "Une ligne : Titre | description" }, F.cta, F.ctaUrl],
  copy: {
    fr: {
      subject: "Merci pour votre premier achat, {{prenom}}",
      preheader: "Votre prochain achat sera encore plus rapide.",
      headline: "Merci, {{prenom}} !",
      intro: "Votre premier achat sur Ooble est terminé. Bienvenue parmi nos clients.",
      image: "vis:wallet",
      nextTitle: "Pour la suite",
      next: [
        "Encore plus rapide | Enregistrez votre adresse de wallet : vous n'aurez plus à la recopier.",
        "Plus de 9 999 $ ? | Au-delà de la limite de 24 heures, le desk OTC prend le relais.",
        "Une question ? | Répondez simplement à ce courriel.",
      ].join("\n"),
      cta: "Acheter à nouveau",
      ctaUrl: "/app/acheter",
    },
    en: {
      subject: "Thank you for your first purchase, {{prenom}}",
      preheader: "Your next purchase will be even faster.",
      headline: "Thank you, {{prenom}}!",
      intro: "Your first purchase on Ooble is complete. Welcome aboard.",
      image: "vis:wallet",
      nextTitle: "What's next",
      next: [
        "Even faster | Save your wallet address: no need to copy it again.",
        "Over $9,999? | Above the 24-hour limit, the OTC desk takes over.",
        "A question? | Just reply to this email.",
      ].join("\n"),
      cta: "Buy again",
      ctaUrl: "/app/acheter",
    },
  },
  body: (v, ctx) => {
    const all = lines(v.next);
    const rows = all.map(([t, d], i) => iconRow(dot("&#10022;", K.sun, K.ink, 40, { fontSize: 16 }), esc(t ?? ""), rich(d, ctx), i === all.length - 1)).join("");
    return [
      `<tr><td class="px" bgcolor="${K.sun}" style="background:${K.sun};padding:26px 32px 0;">${brand(K.ink)}</td></tr>`,
      `<tr><td class="px" align="center" bgcolor="${K.sun}" style="background:${K.sun};padding:26px 32px 0;text-align:center;">
        <p class="poster" style="margin:0;font-family:${FONT};font-size:60px;line-height:1;font-weight:800;letter-spacing:-0.045em;color:${K.ink};">${rich(v.headline, ctx)}</p>
        ${para(rich(v.intro, ctx), K.ink, 16, "14px 0 0")}
      </td></tr>`,
      `<tr><td align="center" bgcolor="${K.sun}" style="background:${K.sun};padding:10px 32px 0;">${art(image(v.image), 420)}</td></tr>`,
      P("32px 32px 0", `${eyebrow(esc(v.nextTitle), K.coralDeep)}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows}</table>`),
      `<tr><td class="px" style="padding:20px 32px 40px;">${btn(v.cta, v.ctaUrl, K.ink, K.sun)}</td></tr>`,
      footer(ctx, { bg: K.cream, color: K.mute, link: K.ink }),
    ].join("");
  },
};

const support: CampaignTemplate = {
  id: "support",
  name: "Une équipe à l'écoute",
  description: "Conversation illustrée, quatre façons de nous joindre en cartes. Pour présenter le service client.",
  category: "Annonce",
  swatch: ["#cfeadd", K.forest],
  isNew: true,
  fields: [F.subject, F.preheader, F.headline, F.intro, IMG_FIELD(),
    { key: "channels", label: "Moyens de contact", kind: "lines", hint: "Quatre lignes : Titre | description | lien" }],
  copy: {
    fr: {
      subject: "Une question ? Notre équipe vous répond",
      preheader: "Par courriel, en français ou en anglais.",
      headline: "Une équipe\nà votre écoute.",
      intro: "De vraies personnes, qui connaissent Ooble par cœur et vous répondent en français ou en anglais.",
      image: "vis:chat",
      channels: [
        "Support | support@ooble.ca, pour toute question sur un ordre ou votre compte. | mailto:support@ooble.ca",
        "Gros montants | otc@ooble.ca, le desk OTC à partir de 10 000 $. | mailto:otc@ooble.ca",
        "Guides vidéo | Sept vidéos de moins d'une minute. | /guide",
        "Centre d'aide | Les réponses aux questions fréquentes. | /faq",
      ].join("\n"),
    },
    en: {
      subject: "A question? Our team is here for you",
      preheader: "By email, in English or French.",
      headline: "A team that\nlistens.",
      intro: "Real people who know Ooble inside out and answer you in English or French.",
      image: "vis:chat",
      channels: [
        "Support | support@ooble.ca, for any question about an order or your account. | mailto:support@ooble.ca",
        "Large amounts | otc@ooble.ca, the OTC desk from $10,000. | mailto:otc@ooble.ca",
        "Video guides | Seven videos under a minute each. | /guide",
        "Help centre | Answers to common questions. | /faq",
      ].join("\n"),
    },
  },
  body: (v, ctx) => {
    const cells = lines(v.channels).map(([t, d, u], i) => `<a href="${href(u)}" style="display:block;text-decoration:none;">${box(
      `<p style="margin:0 0 6px;font-family:${FONT};font-size:15px;font-weight:600;color:${i === 0 ? K.cream : K.ink};">${esc(t ?? "")} &#8594;</p>
       <p style="margin:0;font-family:${FONT};font-size:13px;line-height:1.5;color:${i === 0 ? "#cfe9de" : K.body};">${rich(d, ctx)}</p>`,
      i === 0 ? K.forest : "#ffffff", { pad: "18px", border: i === 0 ? undefined : K.line })}</a>`);
    return [
      `<tr><td class="px" bgcolor="#cfeadd" style="background:#cfeadd;padding:26px 32px 0;">${brand(K.forest)}</td></tr>`,
      splitHero("#cfeadd", `${h1(rich(v.headline, ctx), K.forest, 38, 700)}${para(rich(v.intro, ctx), K.forest, 15.5, "14px 0 0")}`, image(v.image), { imgW: 290 }),
      P("30px 32px 26px", grid(cells, 2, 12)),
      footer(ctx, { bg: K.cream, color: K.mute, link: K.forest }),
    ].join("");
  },
};

const relanceCourte: CampaignTemplate = {
  id: "relance-courte",
  name: "Rappel express",
  description: "Très court : une illustration, une phrase, un bouton. Deuxième relance de vérification, ou tout rappel rapide.",
  category: "Relance",
  swatch: [K.peach, K.ink],
  isNew: true,
  fields: [F.subject, F.preheader, F.headline, F.intro, IMG_FIELD(), F.cta, F.ctaUrl, { key: "small", label: "Petite ligne", kind: "text" }],
  copy: {
    fr: {
      subject: "{{prenom}}, votre vérification vous attend",
      preheader: "Deux minutes, une pièce d'identité et un selfie.",
      headline: "{{prenom}}, votre vérification vous attend.",
      intro: "Deux minutes, une pièce d'identité et un selfie. Ensuite, vous pouvez acheter vos premiers USDC.",
      image: "vis:verified",
      cta: "Terminer ma vérification",
      ctaUrl: "/app/verification",
      small: "Une seule fois, exigée par la loi canadienne.",
    },
    en: {
      subject: "{{prenom}}, your verification is waiting",
      preheader: "Two minutes, a photo ID and a selfie.",
      headline: "{{prenom}}, your verification is waiting.",
      intro: "Two minutes, a photo ID and a selfie. Then you can buy your first USDC.",
      image: "vis:verified",
      cta: "Finish my verification",
      ctaUrl: "/app/verification",
      small: "Just once, as required by Canadian law.",
    },
  },
  body: (v, ctx) => [
    `<tr><td class="px" bgcolor="${K.peach}" style="background:${K.peach};padding:26px 32px 0;">${brand(K.ink)}</td></tr>`,
    `<tr><td align="center" bgcolor="${K.peach}" style="background:${K.peach};padding:14px 32px 0;">${art(image(v.image), 400)}</td></tr>`,
    `<tr><td class="px" align="center" style="padding:36px 48px 0;text-align:center;">${h1(rich(v.headline, ctx), K.ink, 32, 700)}${para(rich(v.intro, ctx), K.body, 16, "14px 0 0")}</td></tr>`,
    `<tr><td class="px" align="center" style="padding:26px 48px 0;">${btn(v.cta, v.ctaUrl, K.ink, "#ffffff", { radius: 99, size: 16 })}</td></tr>`,
    `<tr><td class="px" align="center" style="padding:16px 48px 40px;text-align:center;">${para(rich(v.small, ctx), "#8a8379", 13)}</td></tr>`,
    footer(ctx, { bg: "#fff1ec", color: "#7a6a63", link: K.coralDeep }),
  ].join(""),
};

const reseau: CampaignTemplate = {
  id: "reseau",
  name: "Réseau à la une",
  description: "Fond noir, pièces des réseaux, trois points clés. Pour mettre en avant un réseau (Solana, Polygon…).",
  category: "Lancement",
  swatch: [K.ink, K.sun],
  isNew: true,
  cardBg: K.ink,
  fields: [F.subject, F.preheader, { key: "eyebrow", label: "Sur-titre", kind: "text" }, F.headline, F.intro, IMG_FIELD(),
    { key: "points", label: "Points clés", kind: "lines", hint: "Une ligne : Titre | description" },
    { key: "tip", label: "Encadré", kind: "textarea" }, F.cta, F.ctaUrl],
  copy: {
    fr: {
      subject: "Recevez vos USDC sur Solana",
      preheader: "Règlement quasi instantané, à choisir au moment de l'ordre.",
      eyebrow: "Réseau à la une",
      headline: "Vos USDC\nsur Solana.",
      intro: "Choisissez Solana au moment de l'ordre : le taux ne change pas, seuls les frais du réseau varient.",
      image: "vis:networks",
      points: [
        "Quasi instantané | Le règlement sur Solana prend quelques instants.",
        "Au choix, à chaque ordre | BNB Chain, Polygon, Solana ou Avalanche.",
        "Même taux | Seuls les frais du réseau changent.",
      ].join("\n"),
      tip: "Une adresse Solana ne commence ni par T ni par 0x. Vérifiez-la avant de valider : une transaction blockchain est définitive.",
      cta: "Acheter des USDC",
      ctaUrl: "/app/acheter",
    },
    en: {
      subject: "Receive your USDC on Solana",
      preheader: "Near-instant settlement, chosen when you place your order.",
      eyebrow: "Network spotlight",
      headline: "Your USDC\non Solana.",
      intro: "Choose Solana when you place your order: the rate stays the same, only the network fees vary.",
      image: "vis:networks",
      points: [
        "Near-instant | Settlement on Solana takes moments.",
        "Your pick, every order | BNB Chain, Polygon, Solana or Avalanche.",
        "Same rate | Only the network fees change.",
      ].join("\n"),
      tip: "A Solana address starts with neither T nor 0x. Check it before confirming: a blockchain transaction is final.",
      cta: "Buy USDC",
      ctaUrl: "/app/acheter",
    },
  },
  body: (v, ctx) => {
    const cells = lines(v.points).slice(0, 3).map(([t, d]) => box(
      `<p style="margin:0 0 6px;font-family:${FONT};font-size:15px;font-weight:600;color:#f4f2ee;">${esc(t ?? "")}</p>
       <p style="margin:0;font-family:${FONT};font-size:13px;line-height:1.5;color:#a3a09b;">${rich(d, ctx)}</p>`,
      "#1f1b19", { pad: "18px 16px" }));
    return [
      P("26px 32px 0", brand("#f4f2ee", pill(esc(v.eyebrow), K.sun, K.ink))),
      `<tr><td align="center" style="padding:16px 32px 0;">${art(image(v.image), 420)}</td></tr>`,
      P("10px 32px 0", `${h1(rich(v.headline, ctx), "#f4f2ee", 46, 800)}${para(rich(v.intro, ctx), "#cfcac2", 16, "16px 0 0")}`),
      P("26px 32px 0", grid(cells, 3, 10)),
      v.tip ? P("2px 32px 0", box(para(rich(v.tip, ctx), K.ink, 14), K.sun, { pad: "16px 18px" })) : "",
      `<tr><td class="px" style="padding:24px 32px 40px;">${btn(v.cta, v.ctaUrl, K.sun, K.ink)}</td></tr>`,
      footer(ctx, { bg: "#1d1a18", color: "#8c867e", link: K.sun }),
    ].join("");
  },
};

const nouvelAn: CampaignTemplate = {
  id: "nouvel-an",
  name: "Bonne année",
  description: "Grand titre sur corail, cadeau illustré et trois bonnes résolutions. Pour le Nouvel An.",
  category: "Saison",
  swatch: [K.coral, K.sun],
  isNew: true,
  cardBg: "#ffffff",
  fields: [F.subject, F.preheader, F.headline, F.intro, IMG_FIELD(),
    { key: "listTitle", label: "Titre de la liste", kind: "text" },
    { key: "resolutions", label: "Résolutions", kind: "lines", hint: "Une ligne : Titre | description" },
    { key: "signature", label: "Signature", kind: "text" }],
  copy: {
    fr: {
      subject: "Bonne année {{prenom}}, de toute l'équipe Ooble",
      preheader: "Et trois bonnes résolutions pour vos cryptos.",
      headline: "Bonne\nannée,\n{{prenom}} !",
      intro: "Merci d'avoir fait confiance à Ooble. Nous vous souhaitons une année simple, sereine et pleine de projets.",
      image: "vis:invite",
      listTitle: "Trois bonnes résolutions",
      resolutions: [
        "Gardez votre phrase hors ligne | Sur papier, jamais en photo ni dans un message.",
        "Vérifiez l'adresse et le réseau | Avant chaque ordre : une transaction est définitive.",
        "N'achetez que pour vous | Jamais pour un inconnu, même rencontré en ligne.",
      ].join("\n"),
      signature: "L'équipe Ooble",
    },
    en: {
      subject: "Happy New Year {{prenom}}, from the whole Ooble team",
      preheader: "And three good resolutions for your crypto.",
      headline: "Happy\nNew Year,\n{{prenom}}!",
      intro: "Thank you for trusting Ooble. We wish you a simple, peaceful year full of projects.",
      image: "vis:invite",
      listTitle: "Three good resolutions",
      resolutions: [
        "Keep your phrase offline | On paper, never in a photo or a message.",
        "Check the address and network | Before every order: a transaction is final.",
        "Only buy for yourself | Never for a stranger, even someone met online.",
      ].join("\n"),
      signature: "The Ooble team",
    },
  },
  body: (v, ctx) => {
    const all = lines(v.resolutions);
    const rows = all.map(([t, d], i) => iconRow(dot(String(i + 1), K.coral, K.ink, 40), esc(t ?? ""), rich(d, ctx), i === all.length - 1)).join("");
    return [
      `<tr><td class="px" bgcolor="${K.coral}" style="background:${K.coral};padding:26px 32px 0;">${brand(K.ink)}</td></tr>`,
      splitHero(K.coral, `<p class="poster" style="margin:0;font-family:${FONT};font-size:58px;line-height:0.95;font-weight:800;letter-spacing:-0.05em;color:${K.ink};">${rich(v.headline, ctx)}</p>`, image(v.image), { imgW: 290 }),
      P("30px 32px 0", para(rich(v.intro, ctx), K.body, 16.5)),
      P("20px 32px 0", `${eyebrow(esc(v.listTitle), K.coralDeep)}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows}</table>`),
      P("18px 32px 40px", `<p style="margin:0;font-family:${FONT};font-size:16px;font-weight:600;color:${K.ink};">${rich(v.signature, ctx)}</p>`),
      footer(ctx, { bg: "#fff1ec", color: "#7a6a63", link: K.coralDeep }),
    ].join("");
  },
};

const compteSecurise: CampaignTemplate = {
  id: "compte-securise",
  name: "Protégez votre compte",
  description: "En-tête vert profond, quatre réflexes numérotés pour le compte. Rappel de sécurité du compte.",
  category: "Sécurité",
  swatch: [K.forest, K.mint],
  isNew: true,
  fields: [F.subject, F.preheader, F.headline, F.intro, IMG_FIELD(),
    { key: "tips", label: "Réflexes", kind: "lines", hint: "Une ligne : Titre | description" }, F.cta, F.ctaUrl],
  copy: {
    fr: {
      subject: "Quatre réflexes pour protéger votre compte Ooble",
      preheader: "Mot de passe unique, appareils partagés, liens suspects.",
      headline: "Protégez votre compte\nen quatre réflexes.",
      intro: "Votre compte donne accès à vos ordres et à vos adresses. Quelques gestes suffisent à le garder en sécurité.",
      image: "vis:verified",
      tips: [
        "Un mot de passe unique | Utilisé pour Ooble, et nulle part ailleurs.",
        "Appareils partagés | Déconnectez-vous depuis le menu de votre compte.",
        "Liens suspects | Ne cliquez pas : tapez ooble.ca vous-même.",
        "Au moindre doute | Changez votre mot de passe depuis la page de connexion.",
      ].join("\n"),
      cta: "Mon compte",
      ctaUrl: "/app/compte",
    },
    en: {
      subject: "Four habits to protect your Ooble account",
      preheader: "A unique password, shared devices, suspicious links.",
      headline: "Protect your account\nwith four habits.",
      intro: "Your account gives access to your orders and addresses. A few simple steps keep it safe.",
      image: "vis:verified",
      tips: [
        "A unique password | Used for Ooble and nowhere else.",
        "Shared devices | Sign out from your account menu.",
        "Suspicious links | Don't click: type ooble.ca yourself.",
        "At the slightest doubt | Change your password from the sign-in page.",
      ].join("\n"),
      cta: "My account",
      ctaUrl: "/app/compte",
    },
  },
  body: (v, ctx) => {
    const cells = lines(v.tips).map(([t, d], i) => box(
      `<p style="margin:0 0 10px;font-family:${FONT};font-size:13px;font-weight:700;letter-spacing:0.1em;color:${K.forest};">0${i + 1}</p>
       <p style="margin:0 0 6px;font-family:${FONT};font-size:15px;font-weight:600;color:${K.ink};">${esc(t ?? "")}</p>
       <p style="margin:0;font-family:${FONT};font-size:13px;line-height:1.5;color:${K.body};">${rich(d, ctx)}</p>`,
      K.cream, { pad: "18px" }));
    return [
      `<tr><td class="px" bgcolor="${K.forest}" style="background:${K.forest};padding:26px 32px 0;">${brand(K.cream, pill(tr("Sécurité", "Security"), K.mint, K.forest))}</td></tr>`,
      splitHero(K.forest, `${h1(rich(v.headline, ctx), K.cream, 32, 700)}${para(rich(v.intro, ctx), "#cfe9de", 15, "14px 0 0")}`, image(v.image), { imgW: 260 }),
      P("30px 32px 0", grid(cells, 2, 12)),
      `<tr><td class="px" style="padding:14px 32px 40px;">${btn(v.cta, v.ctaUrl, K.forest, K.cream)}</td></tr>`,
      footer(ctx, { bg: K.cream, color: K.mute, link: K.forest }),
    ].join("");
  },
};

const annonceCourte: CampaignTemplate = {
  id: "annonce-courte",
  name: "Annonce courte",
  description: "Un grand bloc de couleur, un paragraphe, un bouton. Pour une annonce simple, sans image.",
  category: "Annonce",
  swatch: [K.forest, K.cream],
  isNew: true,
  fields: [F.subject, F.preheader, { key: "eyebrow", label: "Sur-titre", kind: "text" }, F.headline,
    { key: "message", label: "Texte", kind: "textarea", hint: "Une ligne vide entre les paragraphes." }, F.cta, F.ctaUrl],
  copy: {
    fr: {
      subject: "Ooble, en français et en anglais",
      preheader: "Le site, l'app et nos guides vidéo existent dans les deux langues.",
      eyebrow: "Annonce",
      headline: "Ooble parle\nvotre langue.",
      message: "Le site, l'app et nos guides vidéo existent en français et en anglais. Changez de langue en un clic, depuis le menu.\n\nNos courriels vous arrivent aussi dans la langue que vous utilisez sur Ooble.",
      cta: "Ouvrir Ooble",
      ctaUrl: "/",
    },
    en: {
      subject: "Ooble, in English and French",
      preheader: "The site, the app and our video guides are available in both languages.",
      eyebrow: "Announcement",
      headline: "Ooble speaks\nyour language.",
      message: "The site, the app and our video guides are available in English and French. Switch languages in one click, from the menu.\n\nOur emails also reach you in the language you use on Ooble.",
      cta: "Open Ooble",
      ctaUrl: "/",
    },
  },
  body: (v, ctx) => [
    P("26px 36px 0", brand(K.ink)),
    `<tr><td class="px" style="padding:28px 36px 0;">${box(`${eyebrow(esc(v.eyebrow), K.mint)}${gap(14)}<p class="poster" style="margin:0;font-family:${FONT};font-size:52px;line-height:0.98;font-weight:800;letter-spacing:-0.045em;color:${K.cream};">${rich(v.headline, ctx)}</p>`, K.forest, { pad: "34px 30px 38px", radius: 0 })}</td></tr>`,
    P("28px 36px 0", paragraphs(v.message).map((p) => para(rich(p, ctx), K.body, 16.5, "0 0 14px")).join("")),
    `<tr><td class="px" style="padding:10px 36px 42px;">${btn(v.cta, v.ctaUrl, K.ink, "#ffffff")}</td></tr>`,
    footer(ctx, { bg: K.cream, color: K.mute, link: K.forest }),
  ].join(""),
};

const pointDuMois: CampaignTemplate = {
  id: "point-du-mois",
  name: "Le point du mois",
  description: "Trois sujets illustrés, empilés comme des articles. Infolettre courte et visuelle.",
  category: "Infolettre",
  swatch: ["#ffffff", K.sage],
  isNew: true,
  fields: [F.subject, F.preheader, { key: "period", label: "Période", kind: "text" }, F.headline, F.intro,
    { key: "item1Image", label: "Sujet 1 : image", kind: "image" }, { key: "item1", label: "Sujet 1", kind: "text", hint: "Titre | texte | lien" },
    { key: "item2Image", label: "Sujet 2 : image", kind: "image" }, { key: "item2", label: "Sujet 2", kind: "text", hint: "Titre | texte | lien" },
    { key: "item3Image", label: "Sujet 3 : image", kind: "image" }, { key: "item3", label: "Sujet 3", kind: "text", hint: "Titre | texte | lien" }],
  copy: {
    fr: {
      subject: "Le point du mois chez Ooble",
      preheader: "Desk OTC, notre équipe, nos guides vidéo.",
      period: "Octobre 2026",
      headline: "Le point du mois",
      intro: "Trois nouvelles, une minute de lecture.",
      item1Image: "vis:stats",
      item1: "Le desk OTC | À partir de 10 000 $, un prix ferme et un seul interlocuteur. | /otc",
      item2Image: "vis:chat",
      item2: "Une équipe qui répond | Écrivez à support@ooble.ca, en français ou en anglais. | /contact",
      item3Image: "vis:tracker",
      item3: "Des guides vidéo | Sept vidéos de moins d'une minute pour tout faire sans erreur. | /guide",
    },
    en: {
      subject: "This month at Ooble",
      preheader: "OTC desk, our team, our video guides.",
      period: "October 2026",
      headline: "This month at Ooble",
      intro: "Three updates, a one-minute read.",
      item1Image: "vis:stats",
      item1: "The OTC desk | From $10,000, a firm price and a single point of contact. | /otc",
      item2Image: "vis:chat",
      item2: "A team that answers | Write to support@ooble.ca, in English or French. | /contact",
      item3Image: "vis:tracker",
      item3: "Video guides | Seven videos under a minute to get everything right. | /guide",
    },
  },
  body: (v, ctx) => {
    const tints = [K.cream, "#eaf6f0", "#fff1ec"];
    const item = (imgId: string, raw: string, i: number) => {
      const [t, d, u] = (raw ?? "").split("|").map((s) => s.trim());
      const img = image(imgId);
      return `<tr><td style="padding-bottom:14px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${tints[i]}" style="background:${tints[i]};"><tr>
        <td class="stack" width="44%" valign="bottom" align="center" style="padding:14px 0 0;">${art(img, 220)}</td>
        <td class="stack-px" valign="middle" style="padding:22px 22px 22px 8px;">
          <p style="margin:0;font-family:${FONT};font-size:18px;font-weight:600;line-height:1.3;color:${K.ink};">${esc(t ?? "")}</p>
          <p style="margin:6px 0 12px;font-family:${FONT};font-size:14px;line-height:1.55;color:${K.body};">${rich(d, ctx)}</p>
          ${u ? `<a href="${href(u)}" style="font-family:${FONT};font-size:14px;font-weight:600;color:${K.forest};">${tr("En savoir plus", "Learn more")} &#8594;</a>` : ""}
        </td></tr></table></td></tr>`;
    };
    return [
      P("26px 32px 0", brand(K.ink, esc(v.period), K.mute)),
      P("30px 32px 24px", `${h1(rich(v.headline, ctx), K.ink, 40, 700)}${para(rich(v.intro, ctx), K.body, 15.5, "10px 0 0")}`),
      P("0 32px 26px", `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${item(v.item1Image, v.item1, 0)}${item(v.item2Image, v.item2, 1)}${item(v.item3Image, v.item3, 2)}</table>`),
      footer(ctx, { bg: K.cream, color: K.mute, link: K.forest }),
    ].join("");
  },
};

const mobile: CampaignTemplate = {
  id: "mobile",
  name: "Depuis votre téléphone",
  description: "Téléphone illustré, trois chiffres clés, trois étapes. Pour pousser l'achat sur mobile.",
  category: "Offre",
  swatch: [K.mint, K.ink],
  isNew: true,
  fields: [F.subject, F.preheader, F.headline, F.intro, IMG_FIELD(),
    { key: "stats", label: "Chiffres clés", kind: "lines", hint: "Trois lignes : Chiffre | libellé" },
    { key: "steps", label: "Étapes", kind: "lines", hint: STEPS_HINT }, F.cta, F.ctaUrl],
  copy: {
    fr: {
      subject: "Achetez vos USDC depuis votre téléphone",
      preheader: "Trois étapes, un virement Interac, et c'est fait.",
      headline: "Vos USDC,\ndans la poche.",
      intro: "Tout se fait depuis votre téléphone : l'ordre, le virement Interac et le suivi.",
      image: "vis:phone",
      stats: ["100 $ | minimum par ordre", "15 min | taux garanti", "4 | blockchains au choix"].join("\n"),
      steps: [
        "Entrez le montant | En dollars canadiens ou en USDC.",
        "Payez par Interac | Depuis l'app de votre banque.",
        "Recevez vos USDC | Directement dans votre wallet.",
      ].join("\n"),
      cta: "Acheter maintenant",
      ctaUrl: "/app/acheter",
    },
    en: {
      subject: "Buy your USDC from your phone",
      preheader: "Three steps, one Interac transfer, and you're done.",
      headline: "Your USDC,\nin your pocket.",
      intro: "Everything happens on your phone: the order, the Interac transfer and the tracking.",
      image: "vis:phone",
      stats: ["$100 | minimum per order", "15 min | locked rate", "4 | blockchains to choose from"].join("\n"),
      steps: [
        "Enter the amount | In Canadian dollars or USDC.",
        "Pay by Interac | From your banking app.",
        "Receive your USDC | Directly in your wallet.",
      ].join("\n"),
      cta: "Buy now",
      ctaUrl: "/app/acheter",
    },
  },
  body: (v, ctx) => {
    const stats = lines(v.stats).slice(0, 3).map(([n, l], i, a) => `<td width="33%" align="center" valign="top" style="padding:18px 8px;${i < a.length - 1 ? `border-right:1px solid ${K.line};` : ""}">
      <p style="margin:0;font-family:${FONT};font-size:30px;font-weight:700;letter-spacing:-0.03em;color:${K.forest};">${esc(n ?? "")}</p>
      <p style="margin:4px 0 0;font-family:${FONT};font-size:12.5px;color:${K.mute};">${esc(l ?? "")}</p></td>`).join("");
    const all = lines(v.steps);
    const steps = all.map(([t, d], i) => iconRow(dot(String(i + 1), K.ink, "#ffffff", 40), esc(t ?? ""), rich(d, ctx), i === all.length - 1)).join("");
    return [
      `<tr><td class="px" bgcolor="${K.mint}" style="background:${K.mint};padding:26px 32px 0;">${brand(K.forest)}</td></tr>`,
      splitHero(K.mint, `${h1(rich(v.headline, ctx), K.ink, 42, 800)}${para(rich(v.intro, ctx), K.ink, 15.5, "14px 0 0")}`, image(v.image), { imgW: 280 }),
      P("0 32px", `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-bottom:1px solid ${K.line};"><tr>${stats}</tr></table>`),
      P("14px 32px 0", `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${steps}</table>`),
      `<tr><td class="px" style="padding:20px 32px 40px;">${btn(v.cta, v.ctaUrl, K.ink, "#ffffff", { block: true, size: 16 })}</td></tr>`,
      footer(ctx, { bg: K.cream, color: K.mute, link: K.forest }),
    ].join("");
  },
};

const entreprisesVille: CampaignTemplate = {
  id: "entreprises-ville",
  name: "Entreprises (noir)",
  description: "En-tête sombre avec la ville illustrée, trois raisons numérotées. Variante plus affirmée pour les sociétés.",
  category: "Offre",
  swatch: [K.ink, K.mint],
  isNew: true,
  fields: [F.subject, F.preheader, { key: "badge", label: "Pastille", kind: "text" }, F.headline, F.intro, IMG_FIELD(),
    { key: "reasons", label: "Raisons", kind: "lines", hint: "Trois lignes : Titre | description" }, F.cta, F.ctaUrl],
  copy: {
    fr: {
      subject: "Le compte entreprise Ooble : vos USDC au nom de la société",
      preheader: "Interac depuis le compte de l'entreprise, desk OTC dès 10 000 $.",
      badge: "Entreprises",
      headline: "Vos USDC,\nau nom de\nvotre société.",
      intro: "Achetez et vendez des USDC au nom de votre entreprise, payés par Interac depuis son compte bancaire.",
      image: "vis:invoice",
      reasons: [
        "Au nom de la société | Chaque ordre est fait au nom de l'entreprise, pas au vôtre.",
        "Interac depuis l'entreprise | Payez depuis le compte bancaire de la société, sans carte.",
        "Desk OTC dès 10 000 $ | Un prix ferme et un seul interlocuteur pour les gros montants.",
      ].join("\n"),
      cta: "Ouvrir un compte entreprise",
      ctaUrl: "/inscription/entreprise",
    },
    en: {
      subject: "The Ooble business account: USDC in your company's name",
      preheader: "Interac from the company account, OTC desk from $10,000.",
      badge: "Business",
      headline: "Your USDC,\nin your\ncompany's name.",
      intro: "Buy and sell USDC in your business's name, paid by Interac from its bank account.",
      image: "vis:invoice",
      reasons: [
        "In the company's name | Every order is made in the business's name, not yours.",
        "Interac from the business | Pay from the company bank account, no card needed.",
        "OTC desk from $10,000 | A firm price and one point of contact for large amounts.",
      ].join("\n"),
      cta: "Open a business account",
      ctaUrl: "/inscription/entreprise",
    },
  },
  body: (v, ctx) => {
    const all = lines(v.reasons);
    const rows = all.map(([t, d], i) => `<tr><td style="padding:20px 0;${i < all.length - 1 ? "border-bottom:1px solid #2a2624;" : ""}"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
      <td width="56" valign="top" style="font-family:${FONT};font-size:30px;font-weight:300;letter-spacing:-0.03em;color:${K.mint};">0${i + 1}</td>
      <td valign="top"><p style="margin:2px 0 0;font-family:${FONT};font-size:16px;font-weight:600;color:#f4f2ee;">${esc(t ?? "")}</p><p style="margin:4px 0 0;font-family:${FONT};font-size:14px;line-height:1.55;color:#a3a09b;">${rich(d, ctx)}</p></td>
    </tr></table></td></tr>`).join("");
    return [
      P("26px 32px 0", brand("#f4f2ee", pill(esc(v.badge), K.mint, K.ink))),
      P("30px 32px 0", `${h1(rich(v.headline, ctx), "#f4f2ee", 44, 700)}${para(rich(v.intro, ctx), "#cfcac2", 16, "16px 0 0")}`),
      `<tr><td class="px" style="padding:28px 32px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" bgcolor="${K.mint}" style="background:${K.mint};padding:22px 0 0;">${art(image(v.image), 380)}</td></tr></table></td></tr>`,
      P("14px 32px 0", `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows}</table>`),
      `<tr><td class="px" style="padding:22px 32px 42px;">${btn(v.cta, v.ctaUrl, K.mint, K.ink)}</td></tr>`,
      footer(ctx, { bg: "#1d1a18", color: "#8c867e", link: K.mint }),
    ].join("");
  },
  cardBg: K.ink,
};

const enLigne: CampaignTemplate = {
  id: "en-ligne",
  name: "Tout en ligne",
  description: "Illustration ordinateur sur crème, trois avantages en lignes. Pour rassurer : pas de succursale, tout se fait en ligne.",
  category: "Éducation",
  swatch: [K.cream, K.forest],
  isNew: true,
  cardBg: K.cream,
  fields: [F.subject, F.preheader, F.headline, F.intro, IMG_FIELD(),
    { key: "points", label: "Avantages", kind: "lines", hint: "Une ligne : Titre | description" }, F.cta, F.ctaUrl],
  copy: {
    fr: {
      subject: "Pas de succursale, pas de rendez-vous : tout se fait en ligne",
      preheader: "Compte, vérification et ordres, depuis chez vous, à toute heure.",
      headline: "Tout se fait\nen ligne.",
      intro: "Pas de succursale, pas de rendez-vous : votre compte, votre vérification et vos ordres se font depuis chez vous.",
      image: "vis:tracker",
      points: [
        "À toute heure | Vos USDC partent en quelques minutes quand le virement respecte les quatre règles.",
        "Sur ordinateur ou téléphone | Le même compte, partout.",
        "Une équipe en renfort | Les gros montants et les cas particuliers sont vérifiés par notre équipe.",
      ].join("\n"),
      cta: "Ouvrir mon compte",
      ctaUrl: "/inscription",
    },
    en: {
      subject: "No branch, no appointment: everything happens online",
      preheader: "Account, verification and orders, from home, at any hour.",
      headline: "Everything\nhappens online.",
      intro: "No branch, no appointment: your account, your verification and your orders all happen from home.",
      image: "vis:tracker",
      points: [
        "At any hour | Your USDC go out within minutes when the transfer follows the four rules.",
        "On computer or phone | The same account, everywhere.",
        "A team behind you | Large amounts and special cases are checked by our team.",
      ].join("\n"),
      cta: "Open my account",
      ctaUrl: "/inscription",
    },
  },
  body: (v, ctx) => {
    const all = lines(v.points);
    const rows = all.map(([t, d], i) => iconRow(dot(["&#9711;", "&#9634;", "&#9733;"][i % 3], [K.forest, K.coral, K.sun][i % 3], i === 0 ? K.mint : K.ink, 40, { fontSize: 15 }), esc(t ?? ""), rich(d, ctx), i === all.length - 1)).join("");
    return [
      `<tr><td class="px" style="padding:26px 32px 0;">${brand(K.ink)}</td></tr>`,
      splitHero(K.cream, `${h1(rich(v.headline, ctx), K.ink, 42, 700)}${para(rich(v.intro, ctx), K.body, 15.5, "14px 0 0")}`, image(v.image), { imgW: 290 }),
      `<tr><td class="px" bgcolor="#ffffff" style="background:#ffffff;padding:10px 32px 4px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows}</table></td></tr>`,
      `<tr><td class="px" bgcolor="#ffffff" style="background:#ffffff;padding:16px 32px 40px;">${btn(v.cta, v.ctaUrl, K.forest, K.cream)}</td></tr>`,
      footer(ctx, { bg: "#ece5d6", color: K.mute, link: K.forest }),
    ].join("");
  },
};

// ─── Série 4 : parrainage, codes promo, réseaux, fidélité ───

const parrainage: CampaignTemplate = {
  id: "parrainage",
  name: "Parrainage",
  description: "Illustration cadeau sur fond menthe, deux avantages côte à côte, trois étapes. Pour faire connaître le lien d'invitation.",
  category: "Offre",
  swatch: [K.mint, K.forest],
  isNew: true,
  fields: [F.subject, F.preheader, F.headline, F.intro, IMG_FIELD(),
    { key: "friend", label: "Avantage du filleul", kind: "text" },
    { key: "you", label: "Votre avantage", kind: "text" },
    { key: "steps", label: "Étapes", kind: "lines", hint: STEPS_HINT },
    F.cta, F.ctaUrl, { key: "small", label: "Petite ligne", kind: "textarea" }],
  copy: {
    fr: {
      subject: "{{prenom}}, invitez un proche : vous y gagnez tous les deux",
      preheader: "Un meilleur taux pour lui sur sa première commande, puis pour vous sur la suivante.",
      headline: "Invitez un proche.\nVous y gagnez tous les deux.",
      intro: "Partagez votre lien d'invitation depuis **Mon compte**. Votre proche profite d'un meilleur taux, et vous aussi.",
      image: "vis:invite",
      friend: "Un meilleur taux sur sa première commande",
      you: "Un meilleur taux sur votre commande suivante",
      steps: [
        "Copiez votre lien | Dans Mon compte, votre lien et votre code d'invitation sont prêts.",
        "Votre proche s'inscrit | Avec votre lien ou votre code, au plus tard 3 jours après la création de son compte.",
        "Vous en profitez tous les deux | Dès que sa première commande est terminée, votre avantage vous attend.",
      ].join("\n"),
      cta: "Copier mon lien d'invitation",
      ctaUrl: "/app/compte",
      small: "Un seul avantage par commande : le plus intéressant s'applique. Le parrainage peut être modifié ou arrêté à tout moment.",
    },
    en: {
      subject: "{{prenom}}, invite someone close: you both win",
      preheader: "A better rate for them on their first order, then for you on your next one.",
      headline: "Invite someone close.\nYou both win.",
      intro: "Share your invite link from **My account**. The person you invite gets a better rate, and so do you.",
      image: "vis:invite",
      friend: "A better rate on their first order",
      you: "A better rate on your next order",
      steps: [
        "Copy your link | In My account, your invite link and code are ready.",
        "They sign up | With your link or code, within 3 days of creating their account.",
        "You both benefit | As soon as their first order is completed, your advantage is waiting.",
      ].join("\n"),
      cta: "Copy my invite link",
      ctaUrl: "/app/compte",
      small: "One advantage per order: the best one applies. Referral can be changed or stopped at any time.",
    },
  },
  body: (v, ctx) => {
    const half = (eyebrowText: string, text: string, bg: string, fg: string) =>
      box(`${eyebrow(eyebrowText, fg)}${gap(8)}${para(`<strong style="color:${fg};">${rich(text, ctx)}</strong>`, fg, 16)}`, bg, { pad: "18px 20px" });
    const steps = lines(v.steps).map(([t, d], i) =>
      `<tr><td style="padding-bottom:14px;">${numbered(String(i + 1), esc(t ?? ""), rich(d, ctx), { dotBg: K.forest, dotFg: K.mint })}</td></tr>`).join("");
    return [
      `<tr><td class="px" bgcolor="${K.mint}" style="background:${K.mint};padding:26px 32px 0;">${brand(K.forest, tr("PARRAINAGE", "REFERRAL"), K.forest, "font-weight:600;letter-spacing:0.12em;")}</td></tr>`,
      splitHero(K.mint, `${h1(rich(v.headline, ctx), K.forest, 34, 700)}${para(rich(v.intro, ctx), K.forest, 15.5, "14px 0 0")}`, image(v.image), { imgW: 250 }),
      P("26px 32px 0", grid([half(tr("Pour votre proche", "For them"), v.friend, K.forest, K.cream), half(tr("Pour vous", "For you"), v.you, K.sun, K.ink)], 2)),
      P("18px 32px 0", `${eyebrow(tr("Comment ça marche", "How it works"), K.forest)}${gap(14)}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${steps}</table>`),
      `<tr><td class="px" style="padding:10px 32px 0;">${btn(v.cta, v.ctaUrl, K.forest, K.cream)}</td></tr>`,
      P("18px 32px 40px", para(rich(v.small, ctx), K.mute, 12.5)),
      footer(ctx, { bg: K.cream, color: K.mute, link: K.forest }),
    ].join("");
  },
};

const codePromo: CampaignTemplate = {
  id: "code-promo",
  name: "Code promo",
  description: "Grand code en pointillés façon coupon, conditions en clair. Pour une offre limitée dans le temps.",
  category: "Offre",
  swatch: [K.coral, K.ink],
  isNew: true,
  fields: [F.subject, F.preheader, F.headline, F.intro,
    { key: "code", label: "Code", kind: "text" },
    { key: "offer", label: "Avantage (sous le code)", kind: "text" },
    { key: "until", label: "Valable jusqu'au", kind: "text" },
    { key: "terms", label: "Conditions", kind: "lines", hint: "Une condition par ligne" },
    F.cta, F.ctaUrl],
  copy: {
    fr: {
      subject: "{{prenom}}, un meilleur taux avec le code BIENVENUE",
      preheader: "Entrez-le à l'étape du montant : le taux avantageux s'affiche aussitôt.",
      headline: "Un meilleur taux,\nrien que pour vous.",
      intro: "Entrez ce code à l'étape du montant, sous le taux : le taux avantageux s'affiche aussitôt, avant de valider.",
      code: "BIENVENUE",
      offer: "Taux amélioré sur votre prochain achat",
      until: "30 novembre 2026",
      terms: [
        "Une seule utilisation par compte.",
        "Ne se cumule pas avec un autre avantage : le plus intéressant s'applique.",
        "Valable sur les achats de USDC, sur les 4 blockchains.",
      ].join("\n"),
      cta: "Utiliser mon code",
      ctaUrl: "/app/acheter",
    },
    en: {
      subject: "{{prenom}}, a better rate with code WELCOME",
      preheader: "Enter it at the amount step: the better rate shows right away.",
      headline: "A better rate,\njust for you.",
      intro: "Enter this code at the amount step, below the rate: the better rate shows right away, before you confirm.",
      code: "WELCOME",
      offer: "Improved rate on your next purchase",
      until: "November 30, 2026",
      terms: [
        "One use per account.",
        "Can't be combined with another advantage: the best one applies.",
        "Valid on USDC purchases, on all 4 blockchains.",
      ].join("\n"),
      cta: "Use my code",
      ctaUrl: "/app/acheter",
    },
  },
  body: (v, ctx) => [
    `<tr><td class="px" bgcolor="${K.coral}" style="background:${K.coral};padding:26px 32px 0;">${brand(K.ink, pill(tr("Offre limitée", "Limited offer"), K.ink, K.coral))}</td></tr>`,
    `<tr><td class="px" bgcolor="${K.coral}" style="background:${K.coral};padding:26px 32px 30px;">${h1(rich(v.headline, ctx), K.ink, 40, 800)}${para(rich(v.intro, ctx), K.ink, 15.5, "16px 0 0")}</td></tr>`,
    P("30px 32px 0", `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" style="border:2px dashed ${K.ink};border-radius:18px;padding:26px 18px;">
      ${eyebrow(tr("Votre code", "Your code"), K.mute)}${gap(10)}
      <p style="margin:0;font-family:${FONT};font-size:40px;font-weight:800;letter-spacing:0.08em;color:${K.ink};">${esc(v.code)}</p>
      ${para(`<strong>${rich(v.offer, ctx)}</strong>`, K.ink, 15, "10px 0 0")}
      ${para(`${tr("Valable jusqu'au", "Valid until")} ${esc(v.until)}`, K.mute, 13, "6px 0 0")}
    </td></tr></table>`),
    `<tr><td class="px" align="center" style="padding:24px 32px 0;">${btn(v.cta, v.ctaUrl, K.ink, "#ffffff", { radius: 99, size: 16 })}</td></tr>`,
    P("28px 32px 40px", `${eyebrow(tr("Conditions", "Conditions"), K.ink)}${gap(12)}${bullets(lines(v.terms).map(([t]) => rich(t, ctx)), "&#8212;", K.mute, K.body, 13.5)}`),
    footer(ctx, { bg: K.cream, color: K.mute, link: K.coralDeep }),
  ].join(""),
};

const sixReseaux: CampaignTemplate = {
  id: "six-reseaux",
  name: "4 blockchains",
  description: "Fond encre, les pièces des réseaux en rangée, une ligne par réseau. Pour rappeler le choix du réseau.",
  category: "Lancement",
  swatch: [K.ink, K.sun],
  isNew: true,
  cardBg: K.ink,
  fields: [F.subject, F.preheader, { key: "eyebrow", label: "Surtitre", kind: "text" }, F.headline, F.intro,
    { key: "tip", label: "Encadré", kind: "textarea" }, F.cta, F.ctaUrl],
  copy: {
    fr: {
      subject: "Vos USDC, sur le réseau de votre choix",
      preheader: "Vos USDC sur 4 blockchains : choisissez au moment de l'ordre.",
      eyebrow: "Bon à savoir",
      headline: "Quatre réseaux,\nun seul taux.",
      intro: "Vos USDC partent sur **4 blockchains**. Choisissez le réseau au moment de l'ordre : le taux ne change pas, seuls les frais du réseau varient.",
      tip: "Vérifiez que l'adresse de votre wallet correspond au réseau choisi. Une adresse BNB Chain, Polygon ou Avalanche commence par 0x. Une transaction blockchain ne peut pas être annulée.",
      cta: "Acheter des USDC",
      ctaUrl: "/app/acheter",
    },
    en: {
      subject: "Your USDC, on the network you choose",
      preheader: "Your USDC on 4 blockchains: choose when you place your order.",
      eyebrow: "Good to know",
      headline: "Four networks,\none rate.",
      intro: "Your USDC go out on **4 blockchains**. Pick the network when you place your order: the rate stays the same, only network fees vary.",
      tip: "Check that your wallet address matches the network you chose. A BNB Chain, Polygon or Avalanche address starts with 0x. A blockchain transaction can't be reversed.",
      cta: "Buy USDC",
      ctaUrl: "/app/acheter",
    },
  },
  body: (v, ctx) => {
    const list = NETWORKS.map((n, i) =>
      `<tr><td style="padding:12px 0;${i < NETWORKS.length - 1 ? "border-bottom:1px solid #2a2724;" : ""}"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td width="36"><img src="${n.icon}" width="36" height="36" alt="" style="display:block;border:0;"></td>
        <td style="padding-left:14px;"><p style="margin:0;font-family:${FONT};font-size:15px;font-weight:600;color:#ffffff;">${n.name}</p><p style="margin:2px 0 0;font-family:${FONT};font-size:13px;color:#a39d94;">${tr(n.note[0], n.note[1])}</p></td>
        <td align="right" style="font-family:${FONT};font-size:11.5px;font-weight:600;letter-spacing:0.08em;color:#8a8379;">${n.std}</td>
      </tr></table></td></tr>`).join("");
    return [
      `<tr><td class="px" style="padding:26px 32px 0;">${brand("#ffffff", pill(esc(v.eyebrow), K.sun, K.ink))}</td></tr>`,
      P("34px 32px 0", `${h1(rich(v.headline, ctx, `color:${K.sun};`), "#ffffff", 40, 700)}${para(rich(v.intro, ctx, `color:${K.sun};`), "#d6d0c7", 16, "18px 0 0")}`),
      `<tr><td class="px" align="left" style="padding:26px 32px 0;">${networksRow(40).replace(/margin-left:8px;/, "margin-left:0;")}</td></tr>`,
      P("18px 32px 0", `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${list}</table>`),
      P("20px 32px 0", box(para(rich(v.tip, ctx), "#e9e4dc", 13.5), "#1f1c1a", { pad: "16px 20px" })),
      `<tr><td class="px" style="padding:26px 32px 40px;">${btn(v.cta, v.ctaUrl, K.sun, K.ink)}</td></tr>`,
      footer(ctx, { bg: "#1d1a18", color: "#8c867e", link: K.sun }),
    ].join("");
  },
};

const reactivation: CampaignTemplate = {
  id: "reactivation",
  name: "Réactivation",
  description: "Lettre sobre et personnelle, une seule question, deux boutons. Pour les clients sans commande depuis longtemps.",
  category: "Relance",
  swatch: ["#ffffff", K.coral],
  isNew: true,
  fields: [F.subject, F.preheader, { key: "greeting", label: "Salutation", kind: "text" },
    { key: "message", label: "Message", kind: "textarea", hint: "Une ligne vide sépare les paragraphes" },
    F.cta, F.ctaUrl, { key: "cta2", label: "Second bouton", kind: "text" }, { key: "cta2Url", label: "Lien du second bouton", kind: "url" },
    { key: "signature", label: "Signature", kind: "text" }],
  copy: {
    fr: {
      subject: "{{prenom}}, on peut faire mieux ?",
      preheader: "Une question, et un taux toujours garanti 15 minutes.",
      greeting: "Bonjour {{prenom}},",
      message: "Nous n'avons pas eu de vos nouvelles depuis un moment, et nous aimerions savoir pourquoi.\n\nSi quelque chose vous a freiné (un délai, un taux, une étape pas claire), répondez simplement à ce courriel : nous lisons chaque réponse.\n\nEt si vous avez besoin de USDC, Ooble est toujours là : Interac en dollars canadiens, taux garanti 15 minutes, 4 blockchains.",
      cta: "Acheter des USDC",
      ctaUrl: "/app/acheter",
      cta2: "Vendre des USDC",
      cta2Url: "/app/vendre",
      signature: "L'équipe Ooble",
    },
    en: {
      subject: "{{prenom}}, can we do better?",
      preheader: "One question, and a rate still locked for 15 minutes.",
      greeting: "Hi {{prenom}},",
      message: "We haven't heard from you in a while, and we'd like to know why.\n\nIf something held you back (a delay, a rate, an unclear step), just reply to this email: we read every answer.\n\nAnd if you need USDC, Ooble is still here: Interac in Canadian dollars, rate locked for 15 minutes, 4 blockchains.",
      cta: "Buy USDC",
      ctaUrl: "/app/acheter",
      cta2: "Sell USDC",
      cta2Url: "/app/vendre",
      signature: "The Ooble team",
    },
  },
  body: (v, ctx) => [
    `<tr><td class="px" style="padding:28px 40px 0;">${brand(K.ink)}</td></tr>`,
    P("34px 40px 0", `${para(rich(v.greeting, ctx), K.ink, 17, "0 0 16px")}${paragraphs(v.message).map((p) => para(rich(p, ctx), K.body, 16, "0 0 16px")).join("")}`),
    `<tr><td class="px" style="padding:8px 40px 0;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
      <td>${btn(v.cta, v.ctaUrl, K.coral, K.ink)}</td>
      ${v.cta2 ? `<td style="padding-left:10px;">${btn(v.cta2, v.cta2Url, "#ffffff", K.ink, { border: "#d8d1c4" })}</td>` : ""}
    </tr></table></td></tr>`,
    P("28px 40px 40px", para(`<strong style="color:${K.ink};">${rich(v.signature, ctx)}</strong>`, K.ink, 15)),
    footer(ctx, { bg: K.cream, color: K.mute, link: K.coralDeep, top: K.line }),
  ].join(""),
};

const anniversaire: CampaignTemplate = {
  id: "anniversaire",
  name: "Un an avec Ooble",
  description: "Grand chiffre sur fond soleil, illustration de fête, mot de remerciement. Pour l'anniversaire d'un compte ou de la plateforme.",
  category: "Saison",
  swatch: [K.sun, K.forest],
  isNew: true,
  fields: [F.subject, F.preheader, { key: "big", label: "Grand chiffre", kind: "text" }, { key: "bigLabel", label: "Sous le chiffre", kind: "text" },
    F.headline, F.intro, IMG_FIELD(), F.cta, F.ctaUrl, { key: "signature", label: "Signature", kind: "text" }],
  copy: {
    fr: {
      subject: "{{prenom}}, ça fait un an !",
      preheader: "Merci de faire confiance à Ooble depuis le début.",
      big: "1",
      bigLabel: "an ensemble",
      headline: "Merci, {{prenom}}.",
      intro: "Il y a un an, vous ouvriez votre compte Ooble. Merci pour votre confiance : chaque commande nous aide à rendre l'achat et la vente de USDC plus simples au Canada.",
      image: "vis:wallet",
      cta: "Ouvrir Ooble",
      ctaUrl: "/app",
      signature: "Toute l'équipe Ooble",
    },
    en: {
      subject: "{{prenom}}, it's been a year!",
      preheader: "Thank you for trusting Ooble from the start.",
      big: "1",
      bigLabel: "year together",
      headline: "Thank you, {{prenom}}.",
      intro: "A year ago, you opened your Ooble account. Thank you for your trust: every order helps us make buying and selling USDC simpler in Canada.",
      image: "vis:wallet",
      cta: "Open Ooble",
      ctaUrl: "/app",
      signature: "The whole Ooble team",
    },
  },
  body: (v, ctx) => [
    `<tr><td class="px" bgcolor="${K.sun}" style="background:${K.sun};padding:26px 32px 0;">${brand(K.ink)}</td></tr>`,
    `<tr><td align="center" bgcolor="${K.sun}" style="background:${K.sun};padding:18px 32px 0;text-align:center;">
      <p class="big" style="margin:0;font-family:${FONT};font-size:120px;line-height:1;font-weight:800;letter-spacing:-0.05em;color:${K.forest};">${esc(v.big)}</p>
      ${para(`<strong>${rich(v.bigLabel, ctx)}</strong>`, K.forest, 18, "4px 0 0")}
    </td></tr>`,
    `<tr><td align="center" bgcolor="${K.sun}" style="background:${K.sun};padding:14px 32px 0;">${art(image(v.image), 300)}</td></tr>`,
    `<tr><td class="px" align="center" style="padding:34px 44px 0;text-align:center;">${h1(rich(v.headline, ctx), K.ink, 32, 700)}${para(rich(v.intro, ctx), K.body, 16, "14px 0 0")}</td></tr>`,
    `<tr><td class="px" align="center" style="padding:24px 44px 0;">${btn(v.cta, v.ctaUrl, K.forest, K.cream, { radius: 99 })}</td></tr>`,
    `<tr><td class="px" align="center" style="padding:22px 44px 40px;text-align:center;">${para(`<strong style="color:${K.ink};">${rich(v.signature, ctx)}</strong>`, K.ink, 15)}</td></tr>`,
    footer(ctx, { bg: K.cream, color: K.mute, link: K.forest }),
  ].join(""),
};

const venteEnvoi: CampaignTemplate = {
  id: "vente-envoi",
  name: "Vente : portefeuille d'envoi",
  description: "Fond forêt, schéma wallet → Ooble → Interac, rappel de l'adresse d'envoi. Pour expliquer la vente pas à pas.",
  category: "Éducation",
  swatch: [K.forest, K.peach],
  isNew: true,
  fields: [F.subject, F.preheader, F.headline, F.intro, IMG_FIELD(),
    { key: "steps", label: "Étapes", kind: "lines", hint: STEPS_HINT },
    { key: "tip", label: "Encadré", kind: "textarea" }, F.cta, F.ctaUrl],
  copy: {
    fr: {
      subject: "Vendre vos USDC : indiquez le portefeuille d'envoi",
      preheader: "Une étape qui permet de reconnaître votre envoi automatiquement.",
      headline: "Vendre vos USDC,\nsans attente.",
      intro: "Au moment de vendre, vous indiquez le portefeuille depuis lequel vous envoyez vos USDC. Votre envoi est alors reconnu automatiquement, et vos dollars partent par Interac.",
      image: "vis:wallet",
      steps: [
        "Choisissez le montant et le réseau | Le taux affiché est garanti 15 minutes.",
        "Indiquez votre portefeuille d'envoi | L'adresse d'où partiront vos USDC : collez-la ou connectez votre wallet. Elle est enregistrée dans votre carnet pour la prochaine fois.",
        "Envoyez vos USDC | À l'adresse de dépôt affichée, depuis ce portefeuille.",
        "Recevez vos dollars | Par virement Interac, sur le courriel de votre compte.",
      ].join("\n"),
      tip: "Envoyez toujours depuis l'adresse indiquée et sur le réseau choisi : un envoi depuis une autre adresse ne peut pas être reconnu automatiquement.",
      cta: "Vendre des USDC",
      ctaUrl: "/app/vendre",
    },
    en: {
      subject: "Selling your USDC: tell us your sending wallet",
      preheader: "One step that lets us recognize your transfer automatically.",
      headline: "Sell your USDC,\nwithout waiting.",
      intro: "When you sell, you tell us the wallet you're sending your USDC from. Your transfer is then recognized automatically, and your dollars go out by Interac.",
      image: "vis:wallet",
      steps: [
        "Choose the amount and network | The rate shown is locked for 15 minutes.",
        "Enter your sending wallet | The address your USDC will leave from: paste it or connect your wallet. It's saved in your address book for next time.",
        "Send your USDC | To the deposit address shown, from that wallet.",
        "Get your dollars | By Interac e-Transfer, to your account email.",
      ].join("\n"),
      tip: "Always send from the address you entered and on the network you chose: a transfer from another address can't be recognized automatically.",
      cta: "Sell USDC",
      ctaUrl: "/app/vendre",
    },
  },
  body: (v, ctx) => {
    const steps = lines(v.steps).map(([t, d], i) =>
      `<tr><td style="padding-bottom:14px;">${numbered(String(i + 1), esc(t ?? ""), rich(d, ctx), { dotBg: K.peach, dotFg: K.ink, square: true })}</td></tr>`).join("");
    return [
      `<tr><td class="px" bgcolor="${K.forest}" style="background:${K.forest};padding:26px 32px 0;">${brand(K.cream, tr("VENDRE", "SELL"), K.mint, "font-weight:600;letter-spacing:0.12em;")}</td></tr>`,
      splitHero(K.forest, `${h1(rich(v.headline, ctx), K.cream, 36, 700)}${para(rich(v.intro, ctx), "#d7eee3", 15.5, "14px 0 0")}`, image(v.image), { imgW: 250 }),
      P("32px 32px 0", `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${steps}</table>`),
      P("6px 32px 0", box(para(rich(v.tip, ctx), K.ink, 14), "#fff1ec", { pad: "16px 20px" })),
      `<tr><td class="px" style="padding:24px 32px 40px;">${btn(v.cta, v.ctaUrl, K.forest, K.cream)}</td></tr>`,
      footer(ctx, { bg: K.cream, color: K.mute, link: K.forest }),
    ].join("");
  },
};

// ─── Série 5 : mises en page éditoriales, sans cartes empilées ───────────────
// Chaque modèle a sa propre construction : filets fins, grands chiffres, colonnes, frise.
// Les visuels de produit (vis:…) remplacent les illustrations par défaut.

/** Filet horizontal fin. */
const rule = (color: string = K.line) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td height="1" style="height:1px;line-height:1px;font-size:1px;background:${color};">&nbsp;</td></tr></table>`;

/** Ligne de texte séparée par un filet : titre fort à gauche, texte à droite (empilés sur téléphone). */
function ledgerRow(title: string, text: string, opts: { color?: string; muted?: string; line?: string; last?: boolean; titleW?: number } = {}): string {
  const w = opts.titleW ?? 38;
  return `<tr><td style="padding:18px 0;${opts.last ? "" : `border-bottom:1px solid ${opts.line ?? K.line};`}"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td class="stack" width="${w}%" valign="top" style="padding-right:18px;font-family:${FONT};font-size:16px;font-weight:600;line-height:1.4;color:${opts.color ?? K.ink};">${title}</td>
<td class="stack" valign="top" style="font-family:${FONT};font-size:15px;line-height:1.6;color:${opts.muted ?? K.body};">${text}</td>
</tr></table></td></tr>`;
}

/** Visuel centré, sans cadre (les cartes du visuel flottent sur le fond du courriel). */
const visual = (img: ResolvedImage, width: number) =>
  `<img class="fluid" src="${img.url}" width="${width}" alt="${esc(img.alt)}" style="display:block;margin:0 auto;width:${width}px;max-width:100%;height:auto;border:0;">`;

const editorial: CampaignTemplate = {
  id: "editorial",
  name: "Éditorial",
  description: "Une vraie lettre : grand titre, chapeau, texte long, citation mise en avant, signature. Pour expliquer une décision.",
  category: "Infolettre",
  swatch: ["#ffffff", K.coral],
  isNew: true,
  fields: [F.subject, F.preheader, { key: "kicker", label: "Rubrique", kind: "text" }, F.headline, { key: "lede", label: "Chapeau", kind: "textarea" },
    { key: "body", label: "Texte (paragraphes séparés par une ligne vide)", kind: "textarea" }, { key: "quote", label: "Citation mise en avant", kind: "textarea" },
    { key: "signature", label: "Signature", kind: "text" }, F.cta, F.ctaUrl],
  copy: {
    fr: {
      subject: "Pourquoi Ooble passe à l'USDC",
      preheader: "Ce qui change pour vous, et ce qui ne change pas.",
      kicker: "La lettre d'Ooble",
      headline: "Pourquoi nous passons\nà l'**USDC**.",
      lede: "Un dollar numérique émis au grand jour, des réserves vérifiées chaque mois, et la même simplicité pour vous.",
      body: "L'USDC est émis par Circle, une entreprise américaine réglementée. Chaque USDC est adossé à des dollars américains et à des titres à court terme, dont le détail est publié et vérifié par un cabinet indépendant.\n\nPour vous, rien ne se complique : vous payez toujours par Interac, le taux est toujours garanti 15 minutes, et vos USDC arrivent directement dans votre portefeuille, sur BNB Chain, Polygon, Solana ou Avalanche.\n\nNous avons fait ce choix pour une raison simple : vous devez savoir exactement ce que vous achetez.",
      quote: "Vous devez savoir exactement ce que vous achetez.",
      signature: "L'équipe Ooble, Québec",
      cta: "Acheter des USDC",
      ctaUrl: "/app/acheter",
    },
    en: {
      subject: "Why Ooble is moving to USDC",
      preheader: "What changes for you, and what doesn't.",
      kicker: "The Ooble letter",
      headline: "Why we're moving\nto **USDC**.",
      lede: "A digital dollar issued in the open, reserves checked every month, and the same simplicity for you.",
      body: "USDC is issued by Circle, a regulated US company. Every USDC is backed by US dollars and short-term securities, broken down publicly and checked by an independent firm.\n\nFor you, nothing gets harder: you still pay by Interac, the rate is still locked for 15 minutes, and your USDC land straight in your wallet, on BNB Chain, Polygon, Solana or Avalanche.\n\nWe made this choice for one simple reason: you should know exactly what you're buying.",
      quote: "You should know exactly what you're buying.",
      signature: "The Ooble team, Quebec",
      cta: "Buy USDC",
      ctaUrl: "/app/acheter",
    },
  },
  body: (v, ctx) => [
    `<tr><td class="px" style="padding:28px 40px 0;">${brand(K.ink, esc(v.kicker), K.mute, "letter-spacing:0.08em;text-transform:uppercase;font-size:11px;font-weight:600;")}</td></tr>`,
    P("44px 40px 0", h1(rich(v.headline, ctx, `color:${K.coral};font-weight:700;`), K.ink, 46, 700)),
    P("20px 40px 0", para(rich(v.lede, ctx), K.ink, 20, "0").replace("line-height:1.6", "line-height:1.5")),
    P("28px 40px 0", rule(K.ink)),
    ...paragraphs(v.body).map((p, i) => P(`${i ? 18 : 26}px 40px 0`, para(rich(p, ctx), K.body, 16.5))),
    v.quote?.trim() ? P("32px 40px 0", `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="border-left:3px solid ${K.coral};padding:2px 0 2px 22px;font-family:${FONT};font-size:24px;line-height:1.35;font-weight:600;letter-spacing:-0.02em;color:${K.ink};">${rich(v.quote, ctx)}</td></tr></table>`) : "",
    P("32px 40px 0", para(`— ${rich(v.signature, ctx)}`, K.mute, 14)),
    `<tr><td class="px" style="padding:30px 40px 46px;">${btn(v.cta, v.ctaUrl, K.ink, "#ffffff", { radius: 99 })}</td></tr>`,
    footer(ctx, { bg: "#ffffff", color: K.mute, link: K.ink, top: K.line }),
  ].join(""),
};

const usdcExplained: CampaignTemplate = {
  id: "usdc-explique",
  name: "L'USDC, expliqué",
  description: "Visuel de la pièce, puis des questions-réponses séparées par des filets fins. Pour présenter l'USDC simplement.",
  category: "Éducation",
  swatch: [K.cream, "#2775ca"],
  isNew: true,
  cardBg: K.cream,
  fields: [F.subject, F.preheader, IMG_FIELD("Visuel"), F.headline, F.intro,
    { key: "qa", label: "Questions", kind: "lines", hint: "Une question par ligne : Question | Réponse" }, F.cta, F.ctaUrl],
  copy: {
    fr: {
      subject: "L'USDC, en cinq questions",
      preheader: "Ce que c'est, qui l'émet, et pourquoi il vaut un dollar.",
      image: "vis:usdc",
      headline: "L'USDC, en cinq questions.",
      intro: "Tout ce qu'il faut savoir avant votre premier achat, sans jargon.",
      qa: [
        "C'est quoi ? | Un dollar américain numérique. 1 USDC vaut environ 1 $ US, et il circule sur plusieurs blockchains.",
        "Qui l'émet ? | Circle, une entreprise américaine réglementée, qui publie chaque mois le détail de ses réserves.",
        "Où le recevoir ? | Dans votre propre portefeuille, sur BNB Chain, Polygon, Solana ou Avalanche.",
        "Ooble le garde-t-il ? | Jamais. Vos USDC partent directement vers votre portefeuille, à chaque ordre.",
        "Comment le revendre ? | Envoyez-le à Ooble : vous recevez des dollars canadiens par Interac.",
      ].join("\n"),
      cta: "Acheter mes premiers USDC",
      ctaUrl: "/app/acheter",
    },
    en: {
      subject: "USDC, in five questions",
      preheader: "What it is, who issues it, and why it's worth a dollar.",
      image: "vis:usdc",
      headline: "USDC, in five questions.",
      intro: "Everything to know before your first purchase, without the jargon.",
      qa: [
        "What is it? | A digital US dollar. 1 USDC is worth about US$1, and it moves on several blockchains.",
        "Who issues it? | Circle, a regulated US company that publishes its reserves every month.",
        "Where do I receive it? | In your own wallet, on BNB Chain, Polygon, Solana or Avalanche.",
        "Does Ooble keep it? | Never. Your USDC go straight to your wallet, with every order.",
        "How do I sell it? | Send it to Ooble: you get Canadian dollars by Interac.",
      ].join("\n"),
      cta: "Buy my first USDC",
      ctaUrl: "/app/acheter",
    },
  },
  body: (v, ctx) => {
    const qa = lines(v.qa);
    return [
      `<tr><td class="px" style="padding:26px 36px 0;">${brand(K.ink)}</td></tr>`,
      P("20px 20px 0", visual(image(v.image), 560)),
      P("6px 36px 0", `${h1(rich(v.headline, ctx), K.ink, 36, 700)}${para(rich(v.intro, ctx), K.body, 16, "12px 0 0")}`, "text-align:center;"),
      P("26px 36px 0", `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${qa.map(([q, a], i) => ledgerRow(rich(q, ctx), rich(a, ctx), { line: "#e2dbcd", last: i === qa.length - 1 })).join("")}</table>`),
      `<tr><td class="px" align="center" style="padding:28px 36px 44px;">${btn(v.cta, v.ctaUrl, "#2775ca", "#ffffff", { radius: 99 })}</td></tr>`,
      footer(ctx, { bg: K.cream, color: K.mute, link: K.ink, top: "#e2dbcd" }),
    ].join("");
  },
};

const bigNumber: CampaignTemplate = {
  id: "le-chiffre",
  name: "Le chiffre",
  description: "Un seul chiffre géant sur fond vert, le visuel du taux et deux phrases. Pour marquer un point fort.",
  category: "Offre",
  swatch: [K.forest, K.sun],
  isNew: true,
  cardBg: K.forest,
  fields: [F.subject, F.preheader, { key: "number", label: "Chiffre", kind: "text" }, { key: "caption", label: "Légende du chiffre", kind: "text" },
    IMG_FIELD("Visuel"), F.intro, F.cta, F.ctaUrl],
  copy: {
    fr: {
      subject: "15 minutes : le temps que votre taux ne bouge pas",
      preheader: "Le taux affiché est celui que vous payez.",
      number: "15 min",
      caption: "Votre taux est garanti, quoi qu'il arrive sur le marché.",
      image: "vis:rate",
      intro: "Le taux affiché au moment de l'ordre est **celui que vous payez**. Pendant 15 minutes, le marché peut bouger : votre prix, non. Pas de frais cachés, pas de surprise à l'arrivée.",
      cta: "Voir le taux du moment",
      ctaUrl: "/app",
    },
    en: {
      subject: "15 minutes: how long your rate stays put",
      preheader: "The rate you see is the rate you pay.",
      number: "15 min",
      caption: "Your rate is locked, whatever the market does.",
      image: "vis:rate",
      intro: "The rate shown when you place your order is **the rate you pay**. For 15 minutes the market can move: your price doesn't. No hidden fees, no surprise on arrival.",
      cta: "See the current rate",
      ctaUrl: "/app",
    },
  },
  body: (v, ctx) => [
    `<tr><td class="px" style="padding:26px 36px 0;">${brand("#ffffff")}</td></tr>`,
    P("46px 36px 0", `<p class="big" style="margin:0;font-family:${FONT};font-size:104px;line-height:0.95;font-weight:700;letter-spacing:-0.05em;color:${K.sun};">${esc(v.number)}</p>${para(rich(v.caption, ctx), "#ffffff", 20, "14px 0 0")}`),
    P("30px 24px 0", visual(image(v.image), 470)),
    P("14px 36px 0", para(rich(v.intro, ctx, `color:${K.sun};`), "#cfe3da", 16)),
    `<tr><td class="px" style="padding:26px 36px 44px;">${btn(v.cta, v.ctaUrl, K.sun, K.ink, { radius: 99 })}</td></tr>`,
    footer(ctx, { bg: "#0c4b38", color: "#9cc2b4", link: "#ffffff" }),
  ].join(""),
};

const minuteByMinute: CampaignTemplate = {
  id: "minute-par-minute",
  name: "Minute par minute",
  description: "Une frise verticale : l'heure à gauche, ce qui se passe à droite, reliés par un trait. Pour raconter un parcours.",
  category: "Éducation",
  swatch: ["#ffffff", K.forest],
  isNew: true,
  fields: [F.subject, F.preheader, F.headline, F.intro, IMG_FIELD("Visuel"),
    { key: "timeline", label: "Frise", kind: "lines", hint: "Une étape par ligne : Moment | Titre | description" }, F.cta, F.ctaUrl],
  copy: {
    fr: {
      subject: "Votre achat d'USDC, minute par minute",
      preheader: "De l'ordre à votre portefeuille, en une dizaine de minutes.",
      headline: "Votre achat,\nminute par minute.",
      intro: "De l'ordre à votre portefeuille, voici ce qui se passe vraiment.",
      image: "vis:tracker",
      timeline: [
        "0 min | Vous passez l'ordre | Montant, réseau, adresse. Le taux est garanti 15 minutes.",
        "2 min | Vous payez par Interac | Depuis votre banque, à l'adresse indiquée, avec la référence de l'ordre.",
        "8 min | Ooble reçoit le virement | Il est lu et rapproché de votre ordre automatiquement.",
        "9 min | Vos USDC partent | Directement vers votre portefeuille, sur le réseau choisi.",
        "10 min | C'est terminé | Vous recevez un courriel avec le lien de la transaction.",
      ].join("\n"),
      cta: "Passer un ordre",
      ctaUrl: "/app/acheter",
    },
    en: {
      subject: "Your USDC purchase, minute by minute",
      preheader: "From order to wallet, in about ten minutes.",
      headline: "Your purchase,\nminute by minute.",
      intro: "From order to wallet, here's what really happens.",
      image: "vis:tracker",
      timeline: [
        "0 min | You place the order | Amount, network, address. The rate is locked for 15 minutes.",
        "2 min | You pay by Interac | From your bank, to the address shown, with the order reference.",
        "8 min | Ooble receives the transfer | It's read and matched to your order automatically.",
        "9 min | Your USDC go out | Straight to your wallet, on the network you chose.",
        "10 min | Done | You get an email with the transaction link.",
      ].join("\n"),
      cta: "Place an order",
      ctaUrl: "/app/acheter",
    },
  },
  body: (v, ctx) => {
    const steps = lines(v.timeline);
    const rows = steps.map(([when, title, text], i) => {
      const last = i === steps.length - 1;
      return `<tr>
<td width="74" valign="top" style="padding:0 0 ${last ? 0 : 26}px;font-family:${FONT};font-size:14px;font-weight:600;line-height:1.4;color:${last ? K.coral : K.forest};white-space:nowrap;">${esc(when ?? "")}</td>
<td width="22" valign="top" style="padding:4px 0 0;"><div style="width:14px;height:14px;border-radius:99px;background:${last ? K.coral : K.forest};"></div>${last ? "" : `<div style="width:0;height:56px;margin:4px 0 0 6px;border-left:2px solid ${K.mint};"></div>`}</td>
<td valign="top" style="padding:0 0 ${last ? 0 : 26}px 14px;"><p style="margin:0;font-family:${FONT};font-size:16px;font-weight:600;line-height:1.4;color:${K.ink};">${rich(title, ctx)}</p>${text ? `<p style="margin:3px 0 0;font-family:${FONT};font-size:14.5px;line-height:1.55;color:${K.body};">${rich(text, ctx)}</p>` : ""}</td>
</tr>`;
    }).join("");
    return [
      `<tr><td class="px" style="padding:26px 36px 0;">${brand(K.ink)}</td></tr>`,
      `<tr><td><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td class="stack-px" width="52%" valign="middle" style="padding:30px 10px 0 36px;">${h1(rich(v.headline, ctx), K.ink, 36, 700)}${para(rich(v.intro, ctx), K.body, 16, "14px 0 0")}</td>
<td class="stack" width="48%" valign="middle" style="padding:24px 22px 0 0;">${visual(image(v.image), 270)}</td>
</tr></table></td></tr>`,
      P("30px 36px 0", rule()),
      P("28px 36px 0", `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows}</table>`),
      `<tr><td class="px" style="padding:32px 36px 44px;">${btn(v.cta, v.ctaUrl, K.forest, "#ffffff", { radius: 99 })}</td></tr>`,
      footer(ctx, { bg: "#ffffff", color: K.mute, link: K.ink, top: K.line }),
    ].join("");
  },
};

const promises: CampaignTemplate = {
  id: "engagements",
  name: "Ce que nous faisons, ce que nous ne faisons jamais",
  description: "Deux colonnes séparées par un trait : nos engagements à gauche, nos interdits à droite. Pour inspirer confiance.",
  category: "Sécurité",
  swatch: ["#ffffff", K.ink],
  isNew: true,
  fields: [F.subject, F.preheader, F.headline, F.intro,
    { key: "doList", label: "Ce que nous faisons", kind: "lines", hint: "Une ligne par engagement" },
    { key: "neverList", label: "Ce que nous ne faisons jamais", kind: "lines", hint: "Une ligne par interdit" }, F.cta, F.ctaUrl],
  copy: {
    fr: {
      subject: "Ce qu'Ooble fait, et ce qu'Ooble ne fera jamais",
      preheader: "Nos engagements, noir sur blanc.",
      headline: "Noir sur blanc.",
      intro: "Ce que vous pouvez attendre de nous, et ce que nous ne vous demanderons jamais.",
      doList: ["Vérifier chaque virement avant d'envoyer", "Envoyer vos USDC directement dans votre portefeuille", "Garantir votre taux 15 minutes", "Répondre à chacun de vos courriels", "Vous écrire seulement depuis @ooble.ca"].join("\n"),
      neverList: ["Vous demander un mot de passe ou un code", "Garder vos USDC à votre place", "Vous appeler pour un « placement »", "Vous demander d'envoyer à une autre adresse que celle de l'app", "Accepter un paiement d'un autre compte que le vôtre"].join("\n"),
      cta: "Nos règles de sécurité",
      ctaUrl: "/guide/votre-securite",
    },
    en: {
      subject: "What Ooble does, and what Ooble will never do",
      preheader: "Our commitments, in black and white.",
      headline: "In black and white.",
      intro: "What you can expect from us, and what we'll never ask of you.",
      doList: ["Check every transfer before sending", "Send your USDC straight to your wallet", "Lock your rate for 15 minutes", "Answer every one of your emails", "Only write to you from @ooble.ca"].join("\n"),
      neverList: ["Ask for a password or a code", "Hold your USDC for you", "Call you about an \"investment\"", "Ask you to send to another address than the app's", "Accept a payment from someone else's account"].join("\n"),
      cta: "Our security rules",
      ctaUrl: "/guide/votre-securite",
    },
  },
  body: (v, ctx) => {
    const col = (title: string, items: string[], mark: string, color: string) =>
      `<p style="margin:0 0 14px;font-family:${FONT};font-size:12px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:${color};">${title}</p>${bullets(items.map((t) => rich(t, ctx)), mark, color, K.ink, 15)}`;
    return [
      `<tr><td class="px" style="padding:26px 36px 0;">${brand(K.ink)}</td></tr>`,
      P("42px 36px 0", `${h1(rich(v.headline, ctx), K.ink, 48, 700)}${para(rich(v.intro, ctx), K.body, 17, "14px 0 0")}`),
      P("30px 36px 0", rule(K.ink)),
      `<tr><td class="px" style="padding:28px 36px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td class="stack" width="50%" valign="top" style="padding-right:22px;">${col(tr("Nous faisons", "We do"), lines(v.doList).map((l) => l[0]), "✓", K.forest)}</td>
<td class="stack" width="50%" valign="top" style="padding-left:22px;border-left:1px solid ${K.line};">${col(tr("Jamais", "Never"), lines(v.neverList).map((l) => l[0]), "✕", K.coralDeep)}</td>
</tr></table></td></tr>`,
      `<tr><td class="px" style="padding:26px 36px 44px;">${btn(v.cta, v.ctaUrl, K.ink, "#ffffff", { radius: 99 })}</td></tr>`,
      footer(ctx, { bg: "#ffffff", color: K.mute, link: K.ink, top: K.line }),
    ].join("");
  },
};

const addressCheck: CampaignTemplate = {
  id: "bonne-adresse",
  name: "La bonne adresse",
  description: "Fond encre, l'adresse en grand avec son début et sa fin surlignés, trois réflexes en grands chiffres. Pour éviter les erreurs d'envoi.",
  category: "Sécurité",
  swatch: [K.ink, K.sun],
  isNew: true,
  cardBg: K.ink,
  fields: [F.subject, F.preheader, IMG_FIELD("Visuel"), F.headline, F.intro,
    { key: "rules", label: "Réflexes", kind: "lines", hint: STEPS_HINT }, F.cta, F.ctaUrl],
  copy: {
    fr: {
      subject: "Le réflexe qui protège vos USDC",
      preheader: "Le début et la fin de l'adresse, à chaque fois.",
      image: "vis:address",
      headline: "Le début.\nLa fin.\n**À chaque fois.**",
      intro: "Une transaction sur la blockchain ne s'annule pas. Trois réflexes suffisent à l'éviter.",
      rules: [
        "Copiez, ne tapez pas | Copiez l'adresse depuis votre portefeuille, jamais à la main ni depuis un message.",
        "Comparez le début et la fin | Les 4 premiers et les 4 derniers caractères doivent être identiques.",
        "Vérifiez le réseau | BNB Chain, Polygon, Solana ou Avalanche : celui de l'ordre et celui du portefeuille doivent être les mêmes.",
      ].join("\n"),
      cta: "Acheter en toute sécurité",
      ctaUrl: "/app/acheter",
    },
    en: {
      subject: "The habit that protects your USDC",
      preheader: "The start and the end of the address, every time.",
      image: "vis:address",
      headline: "The start.\nThe end.\n**Every time.**",
      intro: "A blockchain transaction can't be undone. Three habits are enough to avoid mistakes.",
      rules: [
        "Copy, don't type | Copy the address from your wallet, never by hand or from a message.",
        "Compare the start and the end | The first 4 and last 4 characters must match.",
        "Check the network | BNB Chain, Polygon, Solana or Avalanche: the order and the wallet must use the same one.",
      ].join("\n"),
      cta: "Buy safely",
      ctaUrl: "/app/acheter",
    },
  },
  body: (v, ctx) => {
    const rules = lines(v.rules);
    return [
      `<tr><td class="px" style="padding:26px 36px 0;">${brand("#ffffff")}</td></tr>`,
      P("40px 36px 0", h1(rich(v.headline, ctx, `color:${K.sun};`), "#ffffff", 46, 700)),
      P("16px 36px 0", para(rich(v.intro, ctx), "#cfc9c0", 16.5)),
      `<tr><td style="padding:30px 0 0;">${`<img class="fluid" src="${image(v.image).url}" width="600" alt="${esc(image(v.image).alt)}" style="display:block;width:600px;max-width:100%;height:auto;border:0;">`}</td></tr>`,
      P("10px 36px 0", `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rules.map(([title, text], i) => `<tr><td style="padding:22px 0;${i < rules.length - 1 ? "border-bottom:1px solid #2a2724;" : ""}"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td width="62" valign="top" style="font-family:${FONT};font-size:38px;line-height:1;font-weight:300;color:${K.sun};">${i + 1}</td>
<td valign="top"><p style="margin:0;font-family:${FONT};font-size:17px;font-weight:600;color:#ffffff;">${rich(title, ctx)}</p><p style="margin:5px 0 0;font-family:${FONT};font-size:14.5px;line-height:1.55;color:#bdb6ac;">${rich(text, ctx)}</p></td>
</tr></table></td></tr>`).join("")}</table>`),
      `<tr><td class="px" style="padding:24px 36px 44px;">${btn(v.cta, v.ctaUrl, K.sun, K.ink, { radius: 99 })}</td></tr>`,
      footer(ctx, { bg: "#1d1a18", color: "#8c867e", link: K.sun }),
    ].join("");
  },
};

const sevenDays: CampaignTemplate = {
  id: "sept-jours",
  name: "Sept jours sur sept",
  description: "Fond soleil, la semaine en visuel, un titre court et une phrase. Pour rappeler qu'Ooble est ouvert les fins de semaine.",
  category: "Annonce",
  swatch: [K.sun, K.ink],
  isNew: true,
  cardBg: K.sun,
  fields: [F.subject, F.preheader, F.headline, IMG_FIELD("Visuel"), F.intro,
    { key: "facts", label: "Détails", kind: "lines", hint: "Une ligne par détail : Titre | texte" }, F.cta, F.ctaUrl],
  copy: {
    fr: {
      subject: "Le samedi aussi, {{prenom}}",
      preheader: "Achetez et vendez vos USDC tous les jours, fins de semaine comprises.",
      headline: "Le samedi aussi.\nEt le dimanche.",
      image: "vis:week",
      intro: "Votre banque ferme ? Pas Ooble. Passez votre ordre quand ça vous arrange : Interac fonctionne tous les jours, et nous aussi.",
      facts: ["Tous les jours | Ordres d'achat et de vente acceptés 7 jours sur 7.", "Interac | Les virements circulent aussi la fin de semaine.", "Une question ? | Écrivez-nous à tout moment, nous répondons dès que possible."].join("\n"),
      cta: "Ouvrir Ooble",
      ctaUrl: "/app",
    },
    en: {
      subject: "Saturdays too, {{prenom}}",
      preheader: "Buy and sell your USDC every day, weekends included.",
      headline: "Saturdays too.\nAnd Sundays.",
      image: "vis:week",
      intro: "Your bank is closed? Ooble isn't. Place your order when it suits you: Interac works every day, and so do we.",
      facts: ["Every day | Buy and sell orders accepted 7 days a week.", "Interac | Transfers go through on weekends too.", "A question? | Write to us anytime, we answer as soon as we can."].join("\n"),
      cta: "Open Ooble",
      ctaUrl: "/app",
    },
  },
  body: (v, ctx) => {
    const facts = lines(v.facts);
    return [
      `<tr><td class="px" style="padding:26px 36px 0;">${brand(K.ink)}</td></tr>`,
      P("40px 36px 0", h1(rich(v.headline, ctx), K.ink, 46, 700), "text-align:center;"),
      P("28px 24px 0", visual(image(v.image), 520)),
      P("18px 48px 0", para(rich(v.intro, ctx), K.ink, 17), "text-align:center;"),
      `<tr><td class="px" style="padding:30px 36px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${facts.map(([t, x], i) =>
        `<td class="stack" width="${Math.floor(100 / facts.length)}%" valign="top" style="padding:0 14px 18px ${i ? 14 : 0}px;${i ? "border-left:1px solid rgba(20,17,15,.18);" : ""}"><p style="margin:0;font-family:${FONT};font-size:15px;font-weight:600;color:${K.ink};">${rich(t, ctx)}</p><p style="margin:4px 0 0;font-family:${FONT};font-size:13.5px;line-height:1.5;color:#5a4a1c;">${rich(x, ctx)}</p></td>`).join("")}</tr></table></td></tr>`,
      `<tr><td class="px" align="center" style="padding:18px 36px 44px;">${btn(v.cta, v.ctaUrl, K.ink, "#ffffff", { radius: 99 })}</td></tr>`,
      footer(ctx, { bg: "#f4bb36", color: "#6b5418", link: K.ink }),
    ].join("");
  },
};

const supplierPay: CampaignTemplate = {
  id: "payer-fournisseur",
  name: "Payer un fournisseur",
  description: "En-tête vert avec une facture payée en USDC, trois raisons en lignes fines. Pour les entreprises qui paient à l'étranger.",
  category: "Offre",
  swatch: [K.forest, K.mint],
  isNew: true,
  fields: [F.subject, F.preheader, { key: "eyebrow", label: "Surtitre", kind: "text" }, F.headline, F.intro, IMG_FIELD("Visuel"),
    { key: "reasons", label: "Raisons", kind: "lines", hint: "Une ligne par raison : Titre | texte" }, F.cta, F.ctaUrl],
  copy: {
    fr: {
      subject: "Votre fournisseur accepte l'USDC ? Payez-le depuis le Québec",
      preheader: "Achetez vos USDC par Interac, au nom de votre entreprise.",
      eyebrow: "Comptes entreprises",
      headline: "Payez vos fournisseurs\nen **USDC**.",
      intro: "Votre fournisseur à l'étranger accepte l'USDC ? Achetez-les par Interac depuis le compte de votre entreprise, et envoyez-les le jour même.",
      image: "vis:invoice",
      reasons: [
        "Le jour même | Pas d'attente de plusieurs jours : l'USDC arrive en quelques minutes.",
        "Au nom de la société | Chaque ordre est fait au nom de l'entreprise vérifiée, avec un reçu pour votre comptabilité.",
        "Un prix ferme | Taux garanti 15 minutes ; dès 10 000 $, le desk OTC vous fait un prix.",
      ].join("\n"),
      cta: "Ouvrir un compte entreprise",
      ctaUrl: "/entreprises",
    },
    en: {
      subject: "Your supplier takes USDC? Pay them from Quebec",
      preheader: "Buy your USDC by Interac, in your company's name.",
      eyebrow: "Business accounts",
      headline: "Pay your suppliers\nin **USDC**.",
      intro: "Your overseas supplier accepts USDC? Buy it by Interac from your company's account, and send it the same day.",
      image: "vis:invoice",
      reasons: [
        "Same day | No waiting for days: USDC arrives in minutes.",
        "In the company's name | Every order is in the verified company's name, with a receipt for your books.",
        "A firm price | Rate locked for 15 minutes; from $10,000, the OTC desk quotes you a price.",
      ].join("\n"),
      cta: "Open a business account",
      ctaUrl: "/entreprises",
    },
  },
  body: (v, ctx) => {
    const reasons = lines(v.reasons);
    return [
      `<tr><td bgcolor="${K.forest}" style="background:${K.forest};"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
<tr><td class="px" style="padding:26px 36px 0;">${brand("#ffffff", esc(v.eyebrow), K.mint)}</td></tr>
<tr><td class="px" style="padding:36px 36px 0;">${h1(rich(v.headline, ctx, `color:${K.sun};`), "#ffffff", 40, 700)}${para(rich(v.intro, ctx), "#cfe3da", 16, "14px 0 0")}</td></tr>
<tr><td style="padding:22px 30px 30px;">${visual(image(v.image), 400)}</td></tr>
</table></td></tr>`,
      P("10px 36px 0", `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${reasons.map(([t, x], i) => ledgerRow(rich(t, ctx), rich(x, ctx), { last: i === reasons.length - 1 })).join("")}</table>`),
      `<tr><td class="px" style="padding:24px 36px 44px;">${btn(v.cta, v.ctaUrl, K.forest, "#ffffff", { radius: 99 })}</td></tr>`,
      footer(ctx, { bg: "#ffffff", color: K.mute, link: K.forest, top: K.line }),
    ].join("");
  },
};

const monthInNumbers: CampaignTemplate = {
  id: "mois-en-chiffres",
  name: "Le mois en chiffres",
  description: "Trois grands chiffres séparés par des traits, un visuel de barres et des liens à lire. Infolettre courte et chiffrée.",
  category: "Infolettre",
  swatch: [K.cream, K.coral],
  isNew: true,
  cardBg: K.cream,
  fields: [F.subject, F.preheader, { key: "kicker", label: "Rubrique", kind: "text" }, F.headline,
    { key: "stats", label: "Chiffres", kind: "lines", hint: "Trois lignes : Chiffre | légende" }, IMG_FIELD("Visuel"), F.intro,
    { key: "reads", label: "À lire", kind: "lines", hint: "Une ligne par lien : Titre | lien" }, F.cta, F.ctaUrl],
  copy: {
    fr: {
      subject: "Octobre chez Ooble, en trois chiffres",
      preheader: "Ce qui a bougé ce mois-ci, et ce qui arrive.",
      kicker: "Octobre 2026",
      headline: "Le mois,\nen trois chiffres.",
      stats: ["4 | réseaux pour vos USDC", "15 min | de taux garanti à chaque ordre", "7/7 | ordres acceptés tous les jours"].join("\n"),
      image: "vis:stats",
      intro: "Ce mois-ci, Ooble est passé à l'USDC et a rouvert Avalanche. Merci d'être là depuis le début : chaque ordre nous aide à rendre le service plus simple.",
      reads: ["L'USDC, en cinq questions | /guide", "Vérifier une adresse de portefeuille | /faq", "Les guides vidéo | /guide"].join("\n"),
      cta: "Ouvrir Ooble",
      ctaUrl: "/app",
    },
    en: {
      subject: "October at Ooble, in three numbers",
      preheader: "What moved this month, and what's coming.",
      kicker: "October 2026",
      headline: "The month,\nin three numbers.",
      stats: ["4 | networks for your USDC", "15 min | locked rate on every order", "7/7 | orders accepted every day"].join("\n"),
      image: "vis:stats",
      intro: "This month Ooble moved to USDC and reopened Avalanche. Thank you for being here from the start: every order helps us make the service simpler.",
      reads: ["USDC, in five questions | /guide", "Checking a wallet address | /faq", "The video guides | /guide"].join("\n"),
      cta: "Open Ooble",
      ctaUrl: "/app",
    },
  },
  body: (v, ctx) => {
    const stats = lines(v.stats).slice(0, 3);
    const reads = lines(v.reads);
    return [
      `<tr><td class="px" style="padding:26px 36px 0;">${brand(K.ink, esc(v.kicker), K.mute, "font-size:12px;")}</td></tr>`,
      P("38px 36px 0", h1(rich(v.headline, ctx), K.ink, 42, 700)),
      `<tr><td class="px" style="padding:30px 36px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${stats.map(([n, c], i) =>
        `<td class="stack" width="33%" valign="top" style="padding:4px ${i < 2 ? 16 : 0}px 18px ${i ? 16 : 0}px;${i ? "border-left:1px solid #e2dbcd;" : ""}"><p style="margin:0;font-family:${FONT};font-size:40px;line-height:1;font-weight:700;letter-spacing:-0.04em;color:${i === 0 ? K.coral : K.ink};">${esc(n)}</p><p style="margin:8px 0 0;font-family:${FONT};font-size:13.5px;line-height:1.45;color:${K.body};">${rich(c, ctx)}</p></td>`).join("")}</tr></table></td></tr>`,
      P("14px 36px 0", visual(image(v.image), 440)),
      P("18px 36px 0", para(rich(v.intro, ctx), K.body, 16)),
      P("26px 36px 0", `${eyebrow(tr("À lire", "Worth reading"), K.mute)}${gap(6)}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${reads.map(([t, u], i) =>
        `<tr><td style="padding:14px 0;${i < reads.length - 1 ? "border-bottom:1px solid #e2dbcd;" : ""}"><a href="${href(u)}" style="font-family:${FONT};font-size:16px;font-weight:600;color:${K.ink};text-decoration:none;">${rich(t, ctx)}&nbsp;&nbsp;<span style="color:${K.coral};">→</span></a></td></tr>`).join("")}</table>`),
      `<tr><td class="px" style="padding:28px 36px 44px;">${btn(v.cta, v.ctaUrl, K.ink, "#ffffff", { radius: 99 })}</td></tr>`,
      footer(ctx, { bg: K.cream, color: K.mute, link: K.ink, top: "#e2dbcd" }),
    ].join("");
  },
};

const trueOrFalse: CampaignTemplate = {
  id: "vrai-ou-faux",
  name: "Vrai ou faux ?",
  description: "Un petit jeu : des affirmations, la réponse VRAI ou FAUX en couleur et l'explication. Pour sensibiliser aux arnaques sans faire peur.",
  category: "Sécurité",
  swatch: [K.peach, K.coralDeep],
  isNew: true,
  cardBg: K.peach,
  fields: [F.subject, F.preheader, F.headline, F.intro, IMG_FIELD("Visuel"),
    { key: "quiz", label: "Affirmations", kind: "lines", hint: "Une ligne : Affirmation | VRAI ou FAUX | explication" }, F.cta, F.ctaUrl],
  copy: {
    fr: {
      subject: "Vrai ou faux : sauriez-vous reconnaître une arnaque ?",
      preheader: "Quatre affirmations, trente secondes.",
      headline: "Vrai ou faux ?",
      intro: "Quatre affirmations, trente secondes. Testez vos réflexes.",
      image: "vis:phishing",
      quiz: [
        "Ooble peut me demander un code reçu par texto. | FAUX | Jamais. Personne chez Ooble ne vous demandera un code, un mot de passe ou votre phrase de récupération.",
        "Un vrai courriel d'Ooble vient de @ooble.ca. | VRAI | Rien d'autre : pas de Gmail, pas de nom de domaine qui ressemble.",
        "Un « conseiller » peut placer mes USDC pour moi. | FAUX | Ooble ne propose aucun placement et n'appelle jamais pour en vendre.",
        "Je peux vérifier une adresse au début et à la fin. | VRAI | Les 4 premiers et les 4 derniers caractères doivent être identiques.",
      ].join("\n"),
      cta: "Nos règles de sécurité",
      ctaUrl: "/guide/votre-securite",
    },
    en: {
      subject: "True or false: could you spot a scam?",
      preheader: "Four statements, thirty seconds.",
      headline: "True or false?",
      intro: "Four statements, thirty seconds. Test your reflexes.",
      image: "vis:phishing",
      quiz: [
        "Ooble may ask me for a code received by text. | FALSE | Never. No one at Ooble will ask for a code, a password or your recovery phrase.",
        "A real Ooble email comes from @ooble.ca. | TRUE | Nothing else: no Gmail, no look-alike domain.",
        "An \"advisor\" can invest my USDC for me. | FALSE | Ooble offers no investments and never calls to sell one.",
        "I can check an address at the start and the end. | TRUE | The first 4 and last 4 characters must match.",
      ].join("\n"),
      cta: "Our security rules",
      ctaUrl: "/guide/votre-securite",
    },
  },
  body: (v, ctx) => {
    const quiz = lines(v.quiz);
    return [
      `<tr><td class="px" style="padding:26px 36px 0;">${brand(K.ink)}</td></tr>`,
      P("38px 36px 0", `${h1(rich(v.headline, ctx), K.ink, 52, 700)}${para(rich(v.intro, ctx), K.ink, 17, "12px 0 0")}`, "text-align:center;"),
      P("24px 20px 0", visual(image(v.image), 540)),
      P("18px 36px 0", `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${quiz.map(([claim, verdict, why], i) => {
        const ok = /^(vrai|true)$/i.test((verdict ?? "").trim());
        return `<tr><td style="padding:22px 0;${i < quiz.length - 1 ? "border-bottom:1px solid #f0b7a5;" : ""}">
<p style="margin:0;font-family:${FONT};font-size:17px;font-weight:600;line-height:1.4;color:${K.ink};">« ${rich(claim, ctx)} »</p>
<p style="margin:8px 0 0;font-family:${FONT};font-size:14.5px;line-height:1.55;color:#5c3b30;"><strong style="font-weight:700;letter-spacing:0.08em;color:${ok ? K.forest : K.coralDeep};">${esc((verdict ?? "").toUpperCase())}</strong>&nbsp;&nbsp;${rich(why, ctx)}</p>
</td></tr>`;
      }).join("")}</table>`),
      `<tr><td class="px" align="center" style="padding:26px 36px 44px;">${btn(v.cta, v.ctaUrl, K.ink, "#ffffff", { radius: 99 })}</td></tr>`,
      footer(ctx, { bg: "#ffc5b3", color: "#7a4a3c", link: K.ink }),
    ].join("");
  },
};

const youAsked: CampaignTemplate = {
  id: "vous-avez-demande",
  name: "Vous nous avez demandé",
  description: "Une question de client en très grand, la réponse de l'équipe en dessous, une conversation en visuel. Pour répondre à une question fréquente.",
  category: "Éducation",
  swatch: [K.mint, K.forest],
  isNew: true,
  cardBg: "#ffffff",
  fields: [F.subject, F.preheader, { key: "question", label: "Question", kind: "textarea" }, IMG_FIELD("Visuel"),
    { key: "answer", label: "Réponse (paragraphes séparés par une ligne vide)", kind: "textarea" }, { key: "signature", label: "Signature", kind: "text" }, F.cta, F.ctaUrl],
  copy: {
    fr: {
      subject: "« Combien de temps pour recevoir mes USDC ? »",
      preheader: "La question qu'on nous pose le plus, et la réponse.",
      question: "« Combien de temps pour recevoir mes USDC ? »",
      image: "vis:chat",
      answer: "Le plus souvent, une dizaine de minutes. Dès que votre virement Interac arrive chez nous, il est lu et rapproché de votre ordre automatiquement, puis vos USDC partent vers votre portefeuille.\n\nCe qui peut allonger le délai : un virement envoyé sans la référence de l'ordre, ou depuis un compte qui n'est pas à votre nom. Dans ce cas, l'équipe vérifie à la main avant d'envoyer.\n\nVous avez une autre question ? Répondez simplement à ce courriel : c'est une vraie personne qui vous lira.",
      signature: "L'équipe Ooble",
      cta: "Suivre mon ordre",
      ctaUrl: "/app/activite",
    },
    en: {
      subject: "\"How long until I get my USDC?\"",
      preheader: "The question we get the most, and the answer.",
      question: "\"How long until I get my USDC?\"",
      image: "vis:chat",
      answer: "Most of the time, about ten minutes. As soon as your Interac transfer reaches us, it's read and matched to your order automatically, then your USDC go out to your wallet.\n\nWhat can slow it down: a transfer sent without the order reference, or from an account that isn't in your name. In that case, the team checks by hand before sending.\n\nGot another question? Just reply to this email: a real person will read it.",
      signature: "The Ooble team",
      cta: "Track my order",
      ctaUrl: "/app/activite",
    },
  },
  body: (v, ctx) => [
    `<tr><td bgcolor="${K.mint}" style="background:${K.mint};"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
<tr><td class="px" style="padding:26px 36px 0;">${brand(K.forest, tr("Vous nous avez demandé", "You asked us"), K.forest, "font-size:12px;font-weight:600;")}</td></tr>
<tr><td class="px" style="padding:34px 36px 0;">${h1(rich(v.question, ctx), K.forest, 38, 700)}</td></tr>
<tr><td style="padding:24px 30px 32px;">${visual(image(v.image), 420)}</td></tr>
</table></td></tr>`,
    ...paragraphs(v.answer).map((p, i) => P(`${i ? 16 : 34}px 36px 0`, para(rich(p, ctx), K.body, 16.5))),
    P("22px 36px 0", para(`— ${rich(v.signature, ctx)}`, K.mute, 14)),
    `<tr><td class="px" style="padding:26px 36px 44px;">${btn(v.cta, v.ctaUrl, K.forest, "#ffffff", { radius: 99 })}</td></tr>`,
    footer(ctx, { bg: "#ffffff", color: K.mute, link: K.forest, top: K.line }),
  ].join(""),
};

const rateFormula: CampaignTemplate = {
  id: "votre-taux",
  name: "Comment est fixé votre taux",
  description: "Une équation en grand (cours + marge = votre taux), le visuel du taux et trois précisions. Pour expliquer le prix en toute transparence.",
  category: "Éducation",
  swatch: ["#ffffff", K.forest],
  isNew: true,
  fields: [F.subject, F.preheader, F.headline, F.intro,
    { key: "formula", label: "Équation", kind: "lines", hint: "Trois lignes : valeur | légende (la dernière est le résultat)" }, IMG_FIELD("Visuel"),
    { key: "notes", label: "Précisions", kind: "lines", hint: "Une ligne : Titre | texte" }, F.cta, F.ctaUrl],
  copy: {
    fr: {
      subject: "Comment est fixé votre taux, sans détour",
      preheader: "Le cours du marché, une marge affichée, et c'est tout.",
      headline: "Votre taux,\nsans détour.",
      intro: "Pas de frais cachés, pas de commission ajoutée à la fin. Voici tout le calcul.",
      formula: ["Cours du marché | USDC/CAD, relu toutes les 10 secondes", "+ marge | affichée avant l'ordre", "= votre taux | garanti 15 minutes"].join("\n"),
      image: "vis:rate",
      notes: [
        "D'où vient le cours ? | De Kraken, une grande plateforme d'échange, avec CoinGecko en secours.",
        "Et les frais ? | Tout est affiché avant de confirmer : le taux, le montant exact que vous recevez et les frais éventuels.",
        "Et si le marché bouge ? | Pendant 15 minutes, votre taux ne bouge pas.",
      ].join("\n"),
      cta: "Voir le taux du moment",
      ctaUrl: "/app",
    },
    en: {
      subject: "How your rate is set, plainly",
      preheader: "The market rate, a margin shown upfront, and that's it.",
      headline: "Your rate,\nplainly.",
      intro: "No hidden fees, no commission added at the end. Here's the whole calculation.",
      formula: ["Market rate | USDC/CAD, refreshed every 10 seconds", "+ margin | shown before you order", "= your rate | locked for 15 minutes"].join("\n"),
      image: "vis:rate",
      notes: [
        "Where does the rate come from? | Kraken, a major exchange, with CoinGecko as a backup.",
        "What about fees? | Everything is shown before you confirm: the rate, the exact amount you receive and any fees.",
        "What if the market moves? | For 15 minutes, your rate doesn't.",
      ].join("\n"),
      cta: "See the current rate",
      ctaUrl: "/app",
    },
  },
  body: (v, ctx) => {
    const f = lines(v.formula).slice(0, 3);
    const notes = lines(v.notes);
    return [
      `<tr><td class="px" style="padding:26px 36px 0;">${brand(K.ink)}</td></tr>`,
      P("40px 36px 0", `${h1(rich(v.headline, ctx), K.ink, 44, 700)}${para(rich(v.intro, ctx), K.body, 16.5, "14px 0 0")}`),
      P("30px 36px 0", `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${f.map(([val, cap], i) => {
        const last = i === f.length - 1;
        return `<tr><td style="padding:${i ? 14 : 0}px 0 14px;${last ? "" : `border-bottom:1px solid ${K.line};`}"><p style="margin:0;font-family:${FONT};font-size:${last ? 34 : 26}px;line-height:1.1;font-weight:${last ? 700 : 600};letter-spacing:-0.03em;color:${last ? K.forest : K.ink};">${rich(val, ctx)}</p><p style="margin:4px 0 0;font-family:${FONT};font-size:13.5px;color:${K.mute};">${rich(cap, ctx)}</p></td></tr>`;
      }).join("")}</table>`),
      P("10px 36px 0", visual(image(v.image), 380)),
      P("8px 36px 0", `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${notes.map(([t, x], i) => ledgerRow(rich(t, ctx), rich(x, ctx), { last: i === notes.length - 1, titleW: 42 })).join("")}</table>`),
      `<tr><td class="px" style="padding:26px 36px 44px;">${btn(v.cta, v.ctaUrl, K.forest, "#ffffff", { radius: 99 })}</td></tr>`,
      footer(ctx, { bg: "#ffffff", color: K.mute, link: K.forest, top: K.line }),
    ].join("");
  },
};

const SERIE_5: CampaignTemplate[] = [
  editorial, usdcExplained, bigNumber, minuteByMinute, promises, addressCheck,
  sevenDays, supplierPay, monthInNumbers, trueOrFalse, youAsked, rateFormula,
];

const SERIE_4: CampaignTemplate[] = [parrainage, codePromo, sixReseaux, reactivation, anniversaire, venteEnvoi];

const SERIE_3: CampaignTemplate[] = [
  notifications, portefeuille, pourquoi, virement, merci, support, relanceCourte, reseau,
  nouvelAn, compteSecurise, annonceCourte, pointDuMois, mobile, entreprisesVille, enLigne,
];

// Retiré des modèles : Ooble ne mentionne plus l'USDT.
export const usdcUsdtRetire: CampaignTemplate = {
  id: "usdc-usdt",
  name: "USDC ou USDT ?",
  description: "Les deux pièces côte à côte et un tableau simple : même valeur, même usage, et pourquoi Ooble propose l'USDC.",
  category: "Éducation",
  swatch: [K.forest, K.mint],
  isNew: true,
  fields: [
    F.subject, F.preheader,
    { key: "badge", label: "Pastille", kind: "text" },
    F.headline, F.intro,
    { key: "rows", label: "Tableau", kind: "lines", hint: "Une ligne par critère : Critère | USDC | USDT" },
    { key: "whyTitle", label: "Titre de l'explication", kind: "text" },
    { key: "why", label: "Explication", kind: "textarea" },
    { key: "tip", label: "Encadré", kind: "textarea" },
    F.cta, F.ctaUrl,
  ],
  copy: {
    fr: {
      subject: "USDC ou USDT : quelle différence ?",
      preheader: "La même valeur, le même usage. Et une bonne raison de choisir l'USDC au Canada.",
      badge: "Bon à savoir",
      headline: "USDC ou USDT ?\nPour vous, ça ne\nchange presque rien.",
      intro: "{{prenom}}, l'USDC et l'USDT sont deux dollars numériques. **1 USDC vaut 1 dollar américain**, exactement comme 1 USDT. Vous les envoyez, les gardez et les dépensez de la même façon.",
      rows: "Valeur | 1 $ US | 1 $ US\nUsage | Envoyer, payer, épargner | Envoyer, payer, épargner\nÉmetteur | Circle (États-Unis) | Tether\nRéserves | Publiées chaque mois, vérifiées par un auditeur | Rapports trimestriels\nAu Canada | Autorisé sur les plateformes réglementées | Retiré des plateformes réglementées",
      whyTitle: "Pourquoi Ooble propose l'USDC",
      why: "Ooble est inscrite auprès du CANAFE. Au Canada, les plateformes réglementées ne peuvent plus offrir l'USDT : c'est la raison pour laquelle nous proposons l'USDC. Vous gardez un dollar numérique stable, acheté en dollars canadiens par Interac, auprès d'une entreprise québécoise en règle.",
      tip: "Votre destinataire demande de l'USDT ? La plupart des portefeuilles (Trust Wallet, MetaMask, Phantom…) permettent d'échanger l'USDC contre de l'USDT en quelques secondes, sur le même réseau. Des frais d'échange peuvent s'appliquer.",
      cta: "Acheter des USDC",
      ctaUrl: "/app/acheter",
    },
    en: {
      subject: "USDC or USDT: what's the difference?",
      preheader: "Same value, same use. And a good reason to choose USDC in Canada.",
      badge: "Good to know",
      headline: "USDC or USDT?\nFor you, almost\nnothing changes.",
      intro: "{{prenom}}, USDC and USDT are two digital dollars. **1 USDC is worth 1 US dollar**, just like 1 USDT. You send, hold and spend them the same way.",
      rows: "Value | US$1 | US$1\nUse | Send, pay, save | Send, pay, save\nIssuer | Circle (United States) | Tether\nReserves | Published monthly, checked by an auditor | Quarterly reports\nIn Canada | Allowed on regulated platforms | Removed from regulated platforms",
      whyTitle: "Why Ooble offers USDC",
      why: "Ooble is registered with FINTRAC. In Canada, regulated platforms can no longer offer USDT: that's why we offer USDC. You keep a stable digital dollar, bought in Canadian dollars by Interac, from a Quebec company in good standing.",
      tip: "Does your recipient ask for USDT? Most wallets (Trust Wallet, MetaMask, Phantom…) let you swap USDC for USDT in seconds, on the same network. Swap fees may apply.",
      cta: "Buy USDC",
      ctaUrl: "/app/acheter",
    },
  },
  variants: [
    {
      id: "etranger",
      label: "Pour envoyer à l'étranger",
      copy: {
        fr: {
          subject: "Envoyer des dollars numériques à vos proches : l'USDC fait pareil",
          preheader: "Même valeur que l'USDT, acheté en toute règle au Canada.",
          badge: "Envoyer à l'étranger",
          headline: "Vos proches attendent\nde l'USDT ? L'USDC\nfait le même travail.",
          intro: "{{prenom}}, pour envoyer de l'argent à l'étranger, l'USDC fonctionne comme l'USDT : **1 USDC = 1 dollar américain**, reçu en quelques minutes dans le portefeuille de votre proche.",
          whyTitle: "Pourquoi l'USDC chez Ooble",
          why: "Au Canada, les plateformes réglementées ne peuvent plus offrir l'USDT. Ooble est inscrite auprès du CANAFE et vous vend l'USDC en dollars canadiens par Interac : simple, rapide et en règle.",
        },
        en: {
          subject: "Sending digital dollars to family: USDC does the same job",
          preheader: "Same value as USDT, bought the regulated way in Canada.",
          badge: "Send abroad",
          headline: "Family expecting\nUSDT? USDC does\nthe same job.",
          intro: "{{prenom}}, to send money abroad, USDC works like USDT: **1 USDC = 1 US dollar**, received within minutes in your family member's wallet.",
          whyTitle: "Why USDC at Ooble",
          why: "In Canada, regulated platforms can no longer offer USDT. Ooble is registered with FINTRAC and sells you USDC in Canadian dollars by Interac: simple, fast and by the rules.",
        },
      },
    },
  ],
  body: (v, ctx) => {
    const coin = (src: string, label: string) =>
      `<td align="center" valign="top" width="50%"><img src="${src}" width="84" height="84" alt="${label}" style="display:block;width:84px;height:84px;border:0;margin:0 auto;"><p style="margin:10px 0 0;font-family:${FONT};font-size:15px;font-weight:700;color:#ffffff;">${label}</p><p style="margin:2px 0 0;font-family:${FONT};font-size:13px;color:${K.mint};">= 1 $ US</p></td>`;
    const rows = (v.rows ?? "").split("\n").map((l) => l.split("|").map((x) => x.trim())).filter((r) => r.length >= 3 && r[0]);
    const table = rows.map((r, i) => `<tr>
      <td style="padding:12px 10px 12px 0;${i < rows.length - 1 ? `border-bottom:1px solid ${K.line};` : ""}font-family:${FONT};font-size:13px;font-weight:600;color:${K.mute};" width="28%">${esc(r[0])}</td>
      <td style="padding:12px 10px;${i < rows.length - 1 ? `border-bottom:1px solid ${K.line};` : ""}font-family:${FONT};font-size:14px;color:${K.ink};" width="36%">${esc(r[1])}</td>
      <td style="padding:12px 0 12px 10px;${i < rows.length - 1 ? `border-bottom:1px solid ${K.line};` : ""}font-family:${FONT};font-size:14px;color:${K.body};" width="36%">${esc(r[2])}</td>
    </tr>`).join("");
    const head = `<tr>
      <td width="28%"></td>
      <td width="36%" style="padding:0 10px 8px;font-family:${FONT};font-size:12px;font-weight:700;letter-spacing:0.08em;color:${K.forest};">USDC</td>
      <td width="36%" style="padding:0 0 8px 10px;font-family:${FONT};font-size:12px;font-weight:700;letter-spacing:0.08em;color:#8a8379;">USDT</td>
    </tr>`;
    return [
      `<tr><td class="px" bgcolor="${K.forest}" style="background:${K.forest};padding:26px 32px 32px;">
        ${brand("#ffffff", pill(esc(v.badge), K.mint, K.forest))}
        ${gap(22)}
        ${h1(rich(v.headline, ctx), "#ffffff", 40, 800)}
        ${gap(26)}
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
          ${coin(`${SITE}/email-assets/coin-usdc.png`, "USDC")}
          ${coin(`${SITE}/email-assets/coin-usdt.png`, "USDT")}
        </tr></table>
      </td></tr>`,
      P("28px 32px 0", para(rich(v.intro, ctx), K.body, 16)),
      table ? P("22px 32px 0", `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${head}${table}</table>`) : "",
      v.why ? P("26px 32px 0", `<p style="margin:0 0 8px;font-family:${FONT};font-size:18px;font-weight:700;color:${K.ink};">${esc(v.whyTitle ?? "")}</p>${para(rich(v.why, ctx), K.body, 15)}`) : "",
      v.tip ? P("18px 32px 0", box(para(rich(v.tip, ctx), K.ink, 14), "#e4f4ec", { pad: "18px 22px" })) : "",
      `<tr><td class="px" style="padding:28px 32px 32px;">${btn(v.cta, v.ctaUrl, K.forest, "#ffffff")}</td></tr>`,
      footer(ctx, { bg: K.ink, color: "#b5aea4", link: K.mint, note: tr("Ooble est inscrite auprès du CANAFE.", "Ooble is registered with FINTRAC.") }),
    ].join("");
  },
};


// ─── Séquence d'accueil : trois courriels pour un nouveau client ───
// Jour 1 : ce qu'il faut savoir. Jour 3 : payer par Interac. Jour 6 : les bons réflexes.
// Même gabarit pour les trois (bandeau de couleur, « 1 sur 3 », visuel arrondi, étapes numérotées).

interface AccueilLook { n: 1 | 2 | 3; bg: string; fg: string; dotBg: string; dotFg: string; btnBg: string; btnFg: string }

function accueilBody(look: AccueilLook) {
  return (v: TemplateValues, ctx: RenderCtx) => {
    const img = image(v.image);
    const bars = [1, 2, 3].map((k) => `<td width="33%" style="padding:0 ${k < 3 ? 4 : 0}px 0 0;"><div style="height:4px;line-height:4px;font-size:1px;border-radius:9px;background:${k <= look.n ? look.fg : "rgba(20,17,15,.15)"};">&nbsp;</div></td>`).join("");
    const steps = lines(v.steps).map(([t, d], i, arr) =>
      `<tr><td style="padding:16px 0;${i < arr.length - 1 ? `border-bottom:1px solid ${K.line};` : ""}">${numbered(String(i + 1), esc(t ?? ""), rich(d, ctx), { dotBg: look.dotBg, dotFg: look.dotFg })}</td></tr>`,
    ).join("");
    return [
      `<tr><td class="px" bgcolor="${look.bg}" style="background:${look.bg};padding:26px 32px 30px;">
        ${brand(look.fg, `${tr("Accueil", "Welcome")} · ${look.n} ${tr("sur", "of")} 3`, look.fg, "font-size:13px;font-weight:600;")}
        ${gap(14)}
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${bars}</tr></table>
        ${gap(28)}
        ${h1(rich(v.headline, ctx), look.fg, 38, 700)}
        ${para(rich(v.intro, ctx), look.fg, 16, "16px 0 24px")}
        ${picture(img, guideUrlFor(v.image), 536, { radius: 20 })}
      </td></tr>`,
      v.stepsTitle ? P("30px 32px 0", h2(esc(v.stepsTitle))) : "",
      P("6px 32px 0", `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${steps}</table>`),
      v.tip ? P("14px 32px 0", box(para(rich(v.tip, ctx), K.ink, 14), K.cream, { pad: "16px 18px", radius: 14 })) : "",
      `<tr><td class="px" style="padding:26px 32px 34px;">${btn(v.cta, v.ctaUrl, look.btnBg, look.btnFg)}</td></tr>`,
      v.next ? P("0 32px 30px", para(rich(v.next, ctx), K.mute, 13)) : "",
      footer(ctx, { bg: K.cream, color: K.mute, link: K.ink }),
    ].join("");
  };
}

const ACCUEIL_FIELDS: TemplateField[] = [
  F.subject, F.preheader, F.headline, F.intro,
  { key: "image", label: "Visuel", kind: "image" },
  { key: "stepsTitle", label: "Titre des étapes", kind: "text" },
  { key: "steps", label: "Étapes", kind: "lines", hint: STEPS_HINT },
  { key: "tip", label: "Encadré", kind: "textarea" },
  F.cta, F.ctaUrl,
  { key: "next", label: "Mot de la fin (prochain courriel)", kind: "textarea" },
];

const accueil1: CampaignTemplate = {
  id: "accueil-1",
  name: "Accueil 1 sur 3 · L'essentiel",
  description: "Jour 1 après l'inscription. Ce qu'il faut savoir en trois points : l'USDC, Interac, votre portefeuille.",
  category: "Accueil",
  swatch: [K.coral, K.ink],
  isNew: true,
  fields: ACCUEIL_FIELDS,
  copy: {
    fr: {
      subject: "{{prenom}}, l'essentiel d'Ooble en trois points",
      preheader: "L'USDC, Interac et votre portefeuille : tout ce qu'il faut savoir pour commencer.",
      headline: "Ravi de vous compter\nparmi nous, {{prenom}}.",
      intro: "Avant votre premier ordre, voici l'essentiel en trois points. Deux minutes de lecture.",
      image: "vis:welcome",
      stepsTitle: "Ce qu'il faut savoir",
      steps: [
        "L'USDC, un dollar numérique | **1 USDC vaut 1 dollar américain.** Il sert à garder une valeur stable, à envoyer et à payer.",
        "Vous payez en dollars canadiens | Par virement Interac, depuis un compte bancaire à votre nom. Le prix est affiché avant de payer.",
        "Vos USDC restent à vous | Ils arrivent directement dans votre portefeuille. Ooble ne garde aucun solde.",
      ].join("\n"),
      tip: "Pour acheter ou vendre, une vérification d'identité est demandée une seule fois : une pièce d'identité et un selfie.",
      cta: "Vérifier mon identité",
      ctaUrl: "/app/verification",
      next: "Dans deux jours : comment payer par Interac, en trois gestes.",
    },
    en: {
      subject: "{{prenom}}, Ooble in three points",
      preheader: "USDC, Interac and your wallet: everything you need to get started.",
      headline: "Glad to have you\nwith us, {{prenom}}.",
      intro: "Before your first order, here's what matters in three points. A two-minute read.",
      image: "vis:welcome",
      stepsTitle: "What to know",
      steps: [
        "USDC, a digital dollar | **1 USDC is worth 1 US dollar.** It's for holding a stable value, sending and paying.",
        "You pay in Canadian dollars | By Interac e-Transfer, from a bank account in your name. The price is shown before you pay.",
        "Your USDC stay yours | They land directly in your wallet. Ooble keeps no balance.",
      ].join("\n"),
      tip: "To buy or sell, we ask you to verify your identity just once: a photo ID and a selfie.",
      cta: "Verify my identity",
      ctaUrl: "/app/verification",
      next: "In two days: how to pay with Interac, in three steps.",
    },
  },
  body: accueilBody({ n: 1, bg: K.coral, fg: K.ink, dotBg: K.peach, dotFg: K.ink, btnBg: K.ink, btnFg: "#ffffff" }),
};

const accueil2: CampaignTemplate = {
  id: "accueil-2",
  name: "Accueil 2 sur 3 · Payer par Interac",
  description: "Jour 3. Le paiement Interac en trois gestes : banque, montant exact, référence.",
  category: "Accueil",
  swatch: [K.sun, K.ink],
  isNew: true,
  fields: ACCUEIL_FIELDS,
  copy: {
    fr: {
      subject: "Payer par Interac, en trois gestes",
      preheader: "Votre banque, le montant exact, la référence. C'est tout.",
      headline: "Payer par Interac,\nen trois gestes.",
      intro: "{{prenom}}, quand vous achetez des USDC, vous payez par virement Interac depuis l'app de votre banque. Voici comment faire du premier coup.",
      image: "vis:interac",
      stepsTitle: "Pas à pas",
      steps: [
        "Ouvrez l'app de votre banque | Choisissez « Virement Interac », depuis un compte à votre nom.",
        "Envoyez le montant exact | À **interac@ooble.ca**, au cent près : celui affiché dans votre ordre.",
        "Ajoutez la référence | Dans le message du virement, par exemple **OOB-7C3E91A2**. Votre achat est ainsi reconnu.",
      ].join("\n"),
      tip: "Le montant et la référence se copient d'un geste depuis votre ordre, dans l'app Ooble.",
      cta: "Acheter des USDC",
      ctaUrl: "/app/acheter",
      next: "Dans trois jours : les bons réflexes pour garder vos USDC en sécurité.",
    },
    en: {
      subject: "Paying with Interac, in three steps",
      preheader: "Your bank, the exact amount, the reference. That's it.",
      headline: "Paying with Interac,\nin three steps.",
      intro: "{{prenom}}, when you buy USDC, you pay by Interac e-Transfer from your bank's app. Here's how to get it right the first time.",
      image: "vis:interac",
      stepsTitle: "Step by step",
      steps: [
        "Open your bank's app | Choose “Interac e-Transfer”, from an account in your name.",
        "Send the exact amount | To **interac@ooble.ca**, to the cent: the amount shown in your order.",
        "Add the reference | In the transfer message, for example **OOB-7C3E91A2**. That's how your order is matched.",
      ].join("\n"),
      tip: "You can copy the amount and the reference in one tap from your order, in the Ooble app.",
      cta: "Buy USDC",
      ctaUrl: "/app/acheter",
      next: "In three days: good habits to keep your USDC safe.",
    },
  },
  body: accueilBody({ n: 2, bg: K.sun, fg: K.ink, dotBg: K.sun, dotFg: K.ink, btnBg: K.ink, btnFg: K.sun }),
};

const accueil3: CampaignTemplate = {
  id: "accueil-3",
  name: "Accueil 3 sur 3 · Les bons réflexes",
  description: "Jour 6. Trois réflexes de sécurité : le bon réseau, la phrase secrète, les faux courriels.",
  category: "Accueil",
  swatch: [K.forest, K.mint],
  isNew: true,
  fields: ACCUEIL_FIELDS,
  copy: {
    fr: {
      subject: "Trois réflexes pour garder vos USDC en sécurité",
      preheader: "Le bon réseau, votre phrase secrète, et les faux courriels.",
      headline: "Trois bons réflexes,\npour toujours.",
      intro: "{{prenom}}, vos USDC sont dans votre portefeuille, donc sous votre contrôle. Ces trois réflexes suffisent à éviter l'essentiel des erreurs.",
      image: "vis:lock",
      stepsTitle: "À garder en tête",
      steps: [
        "Vérifiez le réseau et l'adresse | Avant chaque envoi. Une transaction sur la blockchain ne peut pas être annulée.",
        "Gardez votre phrase secrète pour vous | Personne n'en a besoin, pas même Ooble. Ne la tapez jamais sur un site.",
        "Méfiez-vous des faux courriels | Ooble ne vous demandera jamais votre mot de passe ni votre phrase secrète. Payez seulement selon les consignes affichées dans l'app.",
      ].join("\n"),
      tip: "Un doute sur un message ? Écrivez-nous depuis la page Contact du site : on vous répond.",
      cta: "Voir les guides vidéo",
      ctaUrl: "/guide",
      next: "C'était le dernier courriel de bienvenue. Bonne suite avec Ooble.",
    },
    en: {
      subject: "Three habits to keep your USDC safe",
      preheader: "The right network, your secret phrase, and fake emails.",
      headline: "Three good habits,\nfor good.",
      intro: "{{prenom}}, your USDC are in your wallet, so under your control. These three habits are enough to avoid most mistakes.",
      image: "vis:lock",
      stepsTitle: "Keep in mind",
      steps: [
        "Check the network and address | Before every transfer. A blockchain transaction can't be reversed.",
        "Keep your secret phrase to yourself | Nobody needs it, not even Ooble. Never type it on a website.",
        "Watch out for fake emails | Ooble will never ask for your password or your secret phrase. Only pay as instructed in the app.",
      ].join("\n"),
      tip: "Unsure about a message? Write to us from the Contact page on the site: we'll answer.",
      cta: "Watch the video guides",
      ctaUrl: "/guide",
      next: "That was the last welcome email. Enjoy Ooble.",
    },
  },
  body: accueilBody({ n: 3, bg: K.mint, fg: K.ink, dotBg: K.forest, dotFg: "#ffffff", btnBg: K.forest, btnFg: "#ffffff" }),
};

// ─── Collection « Signature » ───────────────────────────────
// Les illustrations isométriques en grand, des titres légers, beaucoup d'air, un seul lien souligné
// avec une flèche. Même principe que la collection Signature de Terex, aux couleurs d'Ooble.

const SG = { ink: "#14110f", text: "#46413b", mute: "#8a8379", line: "#ece7dc", soft: "#f7f5f0", dot: K.coral, accent: K.sun };

const sgKicker = (t: string | undefined) => t?.trim()
  ? `<p style="margin:0 0 16px;font-family:${FONT};font-size:12px;font-weight:500;letter-spacing:0.12em;text-transform:uppercase;color:${SG.mute};"><span style="color:${SG.dot};">&#9679;</span>&nbsp;&nbsp;${esc(t.trim())}</p>`
  : "";

const sgTitle = (html: string, size = 36) =>
  `<h1 class="h1" style="margin:0;font-family:${FONT};font-size:${size}px;line-height:1.15;font-weight:300;letter-spacing:-0.025em;color:${SG.ink};">${html}</h1>`;

const sgText = (html: string, margin = "0", size = 15.5) =>
  `<p style="margin:${margin};font-family:${FONT};font-size:${size}px;line-height:1.75;font-weight:400;color:${SG.text};">${html}</p>`;

function sgProse(s: string | undefined, ctx: RenderCtx, first = "18px 0 0"): string {
  return paragraphs(s).map((p, i) => sgText(rich(p, ctx), i === 0 ? first : "14px 0 0")).join("");
}

/** Le seul appel à l'action : un lien souligné de jaune, avec une flèche. */
function sgLink(label: string | undefined, url: string | undefined): string {
  if (!label?.trim()) return "";
  return `<a href="${href(url)}" style="font-family:${FONT};font-size:16px;font-weight:500;line-height:1.4;color:${SG.ink};text-decoration:none;border-bottom:3px solid ${SG.accent};padding-bottom:3px;white-space:nowrap;">${esc(label.trim())}&nbsp;&rarr;</a>`;
}

function sgHeader(right = ""): string {
  return P("30px 40px 0", brand(SG.ink, right, SG.mute, "font-weight:400;font-size:12px;"));
}

/** Illustration centrée, sur un aplat très doux. */
function sgArt(id: string | undefined, width = 280, bg = SG.soft): string {
  if (!id) return "";
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td class="sg-art" align="center" bgcolor="${bg}" style="background:${bg};border-radius:24px;padding:34px 20px;">${art(image(id), width)}</td></tr></table>`;
}

/** Une ligne illustration + texte (l'illustration alterne de côté ; empilées sur téléphone). */
function sgRow(id: string, title: string, body: string, ctx: RenderCtx, flip: boolean): string {
  const im = `<td width="36%" valign="middle" align="center" style="padding:0 ${flip ? "0 0 14px" : "14px 0 0"};">${art(image(id), 170, 100, "iso-s")}</td>`;
  const tx = `<td width="64%" valign="middle" style="padding:0;">
<p class="sg-t" style="margin:0;font-family:${FONT};font-size:21px;line-height:1.25;font-weight:400;letter-spacing:-0.015em;color:${SG.ink};">${rich(title, ctx)}</p>
<p class="sg-p" style="margin:8px 0 0;font-family:${FONT};font-size:14.5px;line-height:1.7;font-weight:400;color:${SG.text};">${rich(body, ctx)}</p></td>`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${flip ? tx + im : im + tx}</tr></table>`;
}

function sgFoot(ctx: RenderCtx): string {
  return footer(ctx, { bg: "#ffffff", color: SG.mute, link: SG.ink, top: SG.line });
}

const SG_FIELDS = (extra: TemplateField[] = []): TemplateField[] => [
  F.subject, F.preheader,
  { key: "kicker", label: "Chapeau", kind: "text" },
  F.headline, F.intro,
  { key: "image", label: "Illustration", kind: "image" },
  ...extra,
  F.cta, F.ctaUrl,
];

/** Modèle « une scène » : chapeau, titre, grande illustration, texte, lien. */
function sgSimple(v: TemplateValues, ctx: RenderCtx): string {
  return [
    sgHeader(),
    P("34px 40px 0", `${sgKicker(v.kicker)}${sgTitle(rich(v.headline, ctx))}`),
    P("28px 40px 0", sgArt(v.image)),
    P("6px 40px 0", sgProse(v.intro, ctx, "22px 0 0")),
    P("26px 40px 40px", sgLink(v.cta, v.ctaUrl)),
    sgFoot(ctx),
  ].join("");
}

/** Modèle « guide » : titre, puis trois lignes illustrées. */
function sgGuide(v: TemplateValues, ctx: RenderCtx): string {
  const imgs = [v.image, v.image2, v.image3];
  const rows = lines(v.steps).slice(0, 3).map(([t, d], i) =>
    `${i ? gap(26) : ""}${sgRow(imgs[i] || "iso:phone", t ?? "", d ?? "", ctx, i % 2 === 1)}`).join("");
  return [
    sgHeader(),
    P("34px 40px 0", `${sgKicker(v.kicker)}${sgTitle(rich(v.headline, ctx), 34)}${sgProse(v.intro, ctx)}`),
    P("34px 40px 0", rows),
    P("34px 40px 40px", sgLink(v.cta, v.ctaUrl)),
    sgFoot(ctx),
  ].join("");
}

/** Modèle « duo » : titre, puis deux illustrations côte à côte, chacune avec sa légende. */
function sgDuo(v: TemplateValues, ctx: RenderCtx): string {
  const items = lines(v.steps).slice(0, 2);
  const imgs = [v.image, v.image2];
  const cell = (i: number) => {
    const [t, d] = items[i] ?? ["", ""];
    return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td class="sg-art" align="center" bgcolor="${SG.soft}" style="background:${SG.soft};border-radius:22px;padding:28px 14px;">${art(image(imgs[i] || "iso:phone"), 170, 100, "iso-s")}</td></tr></table>
<p class="sg-t" style="margin:16px 0 0;font-family:${FONT};font-size:19px;line-height:1.3;font-weight:400;letter-spacing:-0.015em;color:${SG.ink};">${rich(t, ctx)}</p>
<p class="sg-p" style="margin:6px 0 0;font-family:${FONT};font-size:14.5px;line-height:1.7;color:${SG.text};">${rich(d ?? "", ctx)}</p>`;
  };
  return [
    sgHeader(),
    P("34px 40px 0", `${sgKicker(v.kicker)}${sgTitle(rich(v.headline, ctx), 34)}${sgProse(v.intro, ctx)}`),
    // Côte à côte, aussi sur téléphone (pas d'empilement).
    P("30px 40px 0", `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td width="50%" valign="top" style="padding:0 8px 0 0;">${cell(0)}</td><td width="50%" valign="top" style="padding:0 0 0 8px;">${cell(1)}</td></tr></table>`),
    P("20px 40px 40px", sgLink(v.cta, v.ctaUrl)),
    sgFoot(ctx),
  ].join("");
}

/** Modèle « lettre » : un mot personnel, signé, avec une petite illustration en tête. */
function sgLetter(v: TemplateValues, ctx: RenderCtx): string {
  return [
    sgHeader(),
    P("34px 40px 0", `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td valign="middle">${sgKicker(v.kicker)}${sgTitle(rich(v.headline, ctx), 32)}</td>
<td class="hide-m" width="150" valign="middle" align="right">${art(image(v.image || "iso:envelope"), 140)}</td></tr></table>`),
    P("8px 40px 0", sgProse(v.intro, ctx, "22px 0 0")),
    P("26px 40px 0", `<p style="margin:0;font-family:${FONT};font-size:15.5px;line-height:1.6;color:${SG.ink};">${rich(v.signature || "", ctx)}</p>`),
    P("26px 40px 40px", sgLink(v.cta, v.ctaUrl)),
    sgFoot(ctx),
  ].join("");
}

const sgDuoFields = SG_FIELDS([
  { key: "steps", label: "Deux légendes", kind: "lines", hint: "Deux lignes : Titre | texte" },
  { key: "image2", label: "Illustration 2", kind: "image" },
]);
const sgLetterFields = SG_FIELDS([{ key: "signature", label: "Signature", kind: "textarea" }]);

const sgGuideFields = SG_FIELDS([
  { key: "steps", label: "Trois lignes", kind: "lines", hint: STEPS_HINT },
  { key: "image2", label: "Illustration 2", kind: "image" },
  { key: "image3", label: "Illustration 3", kind: "image" },
]);

const sigBienvenue: CampaignTemplate = {
  id: "sig-bienvenue", name: "Signature · Bienvenue", isNew: true, category: "Signature",
  description: "Une grande illustration, quelques lignes chaleureuses, un lien. Pour accueillir un nouvel inscrit.",
  swatch: ["#ffffff", K.sun], fields: SG_FIELDS(),
  copy: {
    fr: { subject: "Bienvenue chez Ooble, {{prenom}}", preheader: "Vos USDC en dollars canadiens, simplement.", kicker: "Bienvenue",
      headline: "Bienvenue, {{prenom}}. Vos USDC, en dollars canadiens.", image: "iso:profile",
      intro: "Ooble vous permet d'acheter et de vendre des USDC par virement Interac, en quelques minutes. Les USDC arrivent directement dans votre portefeuille : nous ne gardons jamais votre argent.\n\nPremière étape : vérifier votre identité, une seule fois. C'est rapide, et c'est ce qui protège votre compte.",
      cta: "Vérifier mon identité", ctaUrl: "/app/verification" },
    en: { subject: "Welcome to Ooble, {{prenom}}", preheader: "Your USDC in Canadian dollars, simply.", kicker: "Welcome",
      headline: "Welcome, {{prenom}}. Your USDC, in Canadian dollars.", image: "iso:profile",
      intro: "Ooble lets you buy and sell USDC by Interac e-Transfer, in minutes. Your USDC go straight to your wallet: we never hold your money.\n\nFirst step: verify your identity, just once. It's quick, and it's what keeps your account safe.",
      cta: "Verify my identity", ctaUrl: "/app/verification" },
  },
  body: sgSimple,
};

const sigVerification: CampaignTemplate = {
  id: "sig-verification", name: "Signature · Vérification", isNew: true, category: "Signature",
  description: "Rappel doux pour vérifier son identité, avec la pièce d'identité en illustration.",
  swatch: ["#ffffff", K.coral], fields: SG_FIELDS(),
  copy: {
    fr: { subject: "{{prenom}}, une dernière étape", preheader: "Vérifiez votre identité en deux minutes.", kicker: "Votre compte",
      headline: "Il ne manque plus que votre pièce d'identité.", image: "iso:idcard",
      intro: "Pour acheter ou vendre des USDC, la loi canadienne nous demande de vérifier votre identité une seule fois. Ayez votre pièce d'identité avec photo à portée de main : il suffit de la photographier, puis de prendre un égoportrait.\n\nVos documents sont chiffrés et conservés selon les règles du CANAFE.",
      cta: "Vérifier maintenant", ctaUrl: "/app/verification" },
    en: { subject: "{{prenom}}, one last step", preheader: "Verify your identity in two minutes.", kicker: "Your account",
      headline: "All we need now is your photo ID.", image: "iso:idcard",
      intro: "To buy or sell USDC, Canadian law requires us to verify your identity, just once. Have your photo ID handy: just take a picture of it, then a selfie.\n\nYour documents are encrypted and kept according to FINTRAC rules.",
      cta: "Verify now", ctaUrl: "/app/verification" },
  },
  body: sgSimple,
};

const sigAcheter: CampaignTemplate = {
  id: "sig-acheter", name: "Signature · Acheter en trois temps", isNew: true, category: "Signature",
  description: "Trois lignes illustrées : le montant, le virement Interac, les USDC dans le portefeuille.",
  swatch: ["#ffffff", K.forest], fields: sgGuideFields,
  copy: {
    fr: { subject: "Acheter des USDC, en trois temps", preheader: "Le montant, le virement, vos USDC.", kicker: "Guide",
      headline: "Acheter des USDC prend trois minutes.", intro: "Voici exactement ce qui se passe, du montant à la réception.",
      steps: ["Choisissez le montant | En dollars canadiens. Le taux est affiché et bloqué pendant quelques minutes.", "Envoyez le virement Interac | Depuis un compte bancaire à votre nom, à l'adresse indiquée.", "Recevez vos USDC | Ils arrivent directement dans votre portefeuille, sur le réseau choisi."].join("\n"),
      image: "iso:exchange", image2: "iso:transfer", image3: "iso:wallet", cta: "Faire mon premier achat", ctaUrl: "/app/acheter" },
    en: { subject: "Buying USDC, in three steps", preheader: "The amount, the transfer, your USDC.", kicker: "Guide",
      headline: "Buying USDC takes three minutes.", intro: "Here's exactly what happens, from the amount to delivery.",
      steps: ["Choose the amount | In Canadian dollars. The rate is shown and locked for a few minutes.", "Send the Interac e-Transfer | From a bank account in your name, to the address shown.", "Receive your USDC | They go straight to your wallet, on the network you chose."].join("\n"),
      image: "iso:exchange", image2: "iso:transfer", image3: "iso:wallet", cta: "Make my first purchase", ctaUrl: "/app/acheter" },
  },
  body: sgGuide,
};

const sigVendre: CampaignTemplate = {
  id: "sig-vendre", name: "Signature · Vendre ses USDC", isNew: true, category: "Signature",
  description: "L'échange USDC contre dollars canadiens en grand. Pour faire connaître la vente.",
  swatch: ["#ffffff", K.sage], fields: SG_FIELDS(),
  copy: {
    fr: { subject: "Vos USDC, en dollars canadiens dans votre compte", preheader: "Vendez vos USDC, recevez un virement Interac.", kicker: "Vendre",
      headline: "Vos USDC redeviennent des dollars canadiens.", image: "iso:exchange",
      intro: "Envoyez vos USDC à l'adresse indiquée dans l'app : dès leur réception, nous vous versons les dollars canadiens par virement Interac, à votre nom.\n\nLe montant est connu à l'avance, au taux affiché au moment de la demande.",
      cta: "Vendre des USDC", ctaUrl: "/app/vendre" },
    en: { subject: "Your USDC, as Canadian dollars in your account", preheader: "Sell your USDC, get an Interac e-Transfer.", kicker: "Sell",
      headline: "Turn your USDC back into Canadian dollars.", image: "iso:exchange",
      intro: "Send your USDC to the address shown in the app: as soon as they arrive, we send you the Canadian dollars by Interac e-Transfer, in your name.\n\nYou know the amount in advance, at the rate shown when you place the request.",
      cta: "Sell USDC", ctaUrl: "/app/vendre" },
  },
  body: sgSimple,
};

const sigReseaux: CampaignTemplate = {
  id: "sig-reseaux", name: "Signature · Les réseaux", isNew: true, category: "Signature",
  description: "Les quatre réseaux ouverts, avec l'illustration des blocs reliés.",
  swatch: ["#ffffff", K.forest], fields: SG_FIELDS(),
  copy: {
    fr: { subject: "Quatre réseaux pour recevoir vos USDC", preheader: "BNB Chain, Polygon, Solana et Avalanche.", kicker: "Réseaux",
      headline: "BNB Chain, Polygon, Solana, Avalanche : à vous de choisir.", image: "iso:networks",
      intro: "Vos USDC peuvent arriver sur quatre réseaux. Choisissez celui que votre portefeuille ou votre plateforme accepte, et vérifiez toujours que l'adresse correspond à ce réseau.\n\n**Polygon** et **Solana** ont les frais les plus bas ; **BNB Chain** est le plus répandu.",
      cta: "Choisir mon réseau", ctaUrl: "/app/acheter" },
    en: { subject: "Four networks to receive your USDC", preheader: "BNB Chain, Polygon, Solana and Avalanche.", kicker: "Networks",
      headline: "BNB Chain, Polygon, Solana, Avalanche: your choice.", image: "iso:networks",
      intro: "Your USDC can arrive on four networks. Pick the one your wallet or exchange accepts, and always check that the address matches that network.\n\n**Polygon** and **Solana** have the lowest fees; **BNB Chain** is the most widely used.",
      cta: "Choose my network", ctaUrl: "/app/acheter" },
  },
  body: sgSimple,
};

const sigAdresse: CampaignTemplate = {
  id: "sig-adresse", name: "Signature · La bonne adresse", isNew: true, category: "Signature",
  description: "Bien vérifier l'adresse de son portefeuille : la carte au code QR validée.",
  swatch: ["#ffffff", K.coral], fields: SG_FIELDS(),
  copy: {
    fr: { subject: "Avant d'envoyer : la bonne adresse", preheader: "Un envoi de cryptomonnaie ne se reprend pas.", kicker: "Bon réflexe",
      headline: "Une adresse vérifiée, c'est un envoi réussi.", image: "iso:address",
      intro: "Un envoi de cryptomonnaie est définitif. Avant chaque achat, comparez le début et la fin de l'adresse de votre portefeuille, et assurez-vous qu'elle correspond au réseau choisi.\n\nAstuce : enregistrez vos adresses dans l'app, Ooble les remplit pour vous.",
      cta: "Gérer mes adresses", ctaUrl: "/app" },
    en: { subject: "Before you send: the right address", preheader: "A crypto transfer can't be reversed.", kicker: "Good habit",
      headline: "A checked address means a successful transfer.", image: "iso:address",
      intro: "A crypto transfer is final. Before every purchase, compare the start and end of your wallet address, and make sure it matches the network you chose.\n\nTip: save your addresses in the app, and Ooble fills them in for you.",
      cta: "Manage my addresses", ctaUrl: "/app" },
  },
  body: sgSimple,
};

const sigSecurite: CampaignTemplate = {
  id: "sig-securite", name: "Signature · Arnaques", isNew: true, category: "Signature",
  description: "Prévention des arnaques : trois lignes illustrées (bouclier, cadenas, conversation).",
  swatch: ["#ffffff", K.coralDeep], fields: sgGuideFields,
  copy: {
    fr: { subject: "Trois règles pour ne jamais vous faire avoir", preheader: "Personne de chez Ooble ne vous demandera de codes.", kicker: "Sécurité",
      headline: "Trois règles qui vous protègent des arnaques.", intro: "Les fraudeurs poussent parfois leurs victimes à acheter de la cryptomonnaie pour la leur envoyer. Voici ce qu'Ooble ne fera jamais.",
      steps: ["Personne ne vous demandera vos codes | Ni mot de passe, ni code reçu par texto, ni phrase de récupération de votre portefeuille.", "N'achetez jamais pour quelqu'un d'autre | Si une personne rencontrée en ligne vous demande d'acheter des USDC pour elle, c'est une arnaque.", "Un doute ? Écrivez-nous | Notre équipe vous répond dans l'app, avant que vous envoyiez quoi que ce soit."].join("\n"),
      image: "iso:security", image2: "iso:lock", image3: "iso:chat", cta: "Lire nos conseils de sécurité", ctaUrl: "/faq" },
    en: { subject: "Three rules to never get scammed", preheader: "No one at Ooble will ever ask for your codes.", kicker: "Security",
      headline: "Three rules that protect you from scams.", intro: "Fraudsters sometimes push victims to buy crypto and send it to them. Here's what Ooble will never do.",
      steps: ["No one will ask for your codes | Not your password, a text-message code, or your wallet recovery phrase.", "Never buy for someone else | If someone you met online asks you to buy USDC for them, it's a scam.", "In doubt? Write to us | Our team answers in the app, before you send anything."].join("\n"),
      image: "iso:security", image2: "iso:lock", image3: "iso:chat", cta: "Read our safety tips", ctaUrl: "/faq" },
  },
  body: sgGuide,
};

const sigOtc: CampaignTemplate = {
  id: "sig-otc", name: "Signature · Desk OTC", isNew: true, category: "Signature",
  description: "Les gros montants : la mallette du desk OTC, la banque et le virement bancaire.",
  swatch: ["#ffffff", K.ink], fields: sgGuideFields,
  copy: {
    fr: { subject: "Plus de 10 000 $ ? Notre desk OTC s'en occupe", preheader: "Un accompagnement personnel pour les gros montants.", kicker: "Desk OTC",
      headline: "Pour les gros montants, une personne s'occupe de vous.", intro: "À partir de 10 000 $, passez par notre desk OTC : un taux dédié, un virement bancaire, et un suivi pas à pas.",
      steps: ["Faites votre demande | Le montant, le réseau et l'adresse de réception, depuis l'app.", "Virement bancaire | Une fois la demande validée, vous recevez les coordonnées bancaires d'Ooble.", "Vos USDC envoyés | Dès la réception du virement, au taux convenu."].join("\n"),
      image: "iso:otc", image2: "iso:bank", image3: "iso:stack", cta: "Faire une demande OTC", ctaUrl: "/app/otc" },
    en: { subject: "Over $10,000? Our OTC desk handles it", preheader: "Personal service for large amounts.", kicker: "OTC desk",
      headline: "For large amounts, a real person takes care of you.", intro: "From $10,000, use our OTC desk: a dedicated rate, a bank wire, and step-by-step follow-up.",
      steps: ["Make your request | The amount, network and receiving address, from the app.", "Bank wire | Once your request is approved, you receive Ooble's banking details.", "Your USDC sent | As soon as the wire arrives, at the agreed rate."].join("\n"),
      image: "iso:otc", image2: "iso:bank", image3: "iso:stack", cta: "Make an OTC request", ctaUrl: "/app/otc" },
  },
  body: sgGuide,
};

const sigConfiance: CampaignTemplate = {
  id: "sig-confiance", name: "Signature · Une entreprise d'ici", isNew: true, category: "Signature",
  description: "La confiance : entreprise québécoise, inscrite auprès du CANAFE, permis de Revenu Québec.",
  swatch: ["#ffffff", K.coral], fields: SG_FIELDS(),
  copy: {
    fr: { subject: "Ooble, une entreprise d'ici", preheader: "Inscrite auprès du CANAFE, titulaire du permis de Revenu Québec.", kicker: "Qui nous sommes",
      headline: "Une entreprise d'ici, encadrée comme il se doit.", image: "iso:canada",
      intro: `Ooble Technologies inc. est une entreprise de Québec. Ooble est inscrite auprès du CANAFE (n° ${FINTRAC_MSB_NUMBER}) et titulaire du permis d'entreprise de services monétaires de Revenu Québec (n° ${ESM_PERMIT_NUMBER}).\n\nConcrètement : votre identité est vérifiée, vos opérations sont tracées, et vos USDC arrivent directement dans votre portefeuille.`,
      cta: "En savoir plus", ctaUrl: "/faq" },
    en: { subject: "Ooble, a local company", preheader: "Registered with FINTRAC, licensed by Revenu Québec.", kicker: "Who we are",
      headline: "A local company, properly regulated.", image: "iso:canada",
      intro: `Ooble Technologies Inc. is a Quebec City company. Ooble is registered with FINTRAC (no. ${FINTRAC_MSB_NUMBER}) and holds Revenu Québec money services business licence no. ${ESM_PERMIT_NUMBER}.\n\nIn practice: your identity is verified, your transactions are recorded, and your USDC go straight to your wallet.`,
      cta: "Learn more", ctaUrl: "/faq" },
  },
  body: sgSimple,
};

const sigNouvelles: CampaignTemplate = {
  id: "sig-nouvelles", name: "Signature · Nouvelles", isNew: true, category: "Signature",
  description: "L'infolettre : le mégaphone en grand, puis trois nouvelles illustrées.",
  swatch: ["#ffffff", K.sun], fields: sgGuideFields,
  copy: {
    fr: { subject: "Du nouveau chez Ooble", preheader: "Ce qui change ce mois-ci.", kicker: "Nouvelles", image: "iso:megaphone",
      headline: "Ce qui change chez Ooble ce mois-ci.", intro: "Trois nouveautés, en bref.",
      steps: ["Un taux encore plus clair | Le taux est affiché avant chaque achat et bloqué pendant quelques minutes.", "Le desk OTC | Pour les montants de 10 000 $ et plus, avec un accompagnement personnel.", "Des notifications utiles | Vous êtes prévenu à chaque étape de votre commande."].join("\n"),
      image2: "iso:otc", image3: "iso:bell", cta: "Ouvrir l'app", ctaUrl: "/app" },
    en: { subject: "What's new at Ooble", preheader: "What's changing this month.", kicker: "News", image: "iso:megaphone",
      headline: "What's changing at Ooble this month.", intro: "Three updates, in short.",
      steps: ["An even clearer rate | The rate is shown before each purchase and locked for a few minutes.", "The OTC desk | For amounts of $10,000 and more, with personal service.", "Helpful notifications | You're notified at every step of your order."].join("\n"),
      image2: "iso:otc", image3: "iso:bell", cta: "Open the app", ctaUrl: "/app" },
  },
  body: sgGuide,
};


const sigMerci: CampaignTemplate = {
  id: "sig-merci", name: "Signature · Merci pour votre achat", isNew: true, category: "Signature",
  description: "Après le premier achat : le téléphone validé, un mot de remerciement, la suite.",
  swatch: ["#ffffff", K.sage], fields: SG_FIELDS(),
  copy: {
    fr: { subject: "Merci, {{prenom}} : c'est fait", preheader: "Votre premier achat d'USDC est réglé.", kicker: "Merci",
      headline: "Votre premier achat est réglé. Merci de votre confiance.", image: "iso:phone",
      intro: "Vos USDC sont dans votre portefeuille. Le reçu de la commande reste disponible dans l'app, à tout moment, dans votre Activité.\n\nLa prochaine fois, ce sera encore plus rapide : vos adresses et votre réseau préféré sont déjà enregistrés.",
      cta: "Voir mon activité", ctaUrl: "/app/activite" },
    en: { subject: "Thank you, {{prenom}}: it's done", preheader: "Your first USDC purchase is settled.", kicker: "Thank you",
      headline: "Your first purchase is settled. Thank you for your trust.", image: "iso:phone",
      intro: "Your USDC are in your wallet. The order receipt stays available in the app, anytime, under Activity.\n\nNext time will be even faster: your addresses and favourite network are already saved.",
      cta: "See my activity", ctaUrl: "/app/activite" },
  },
  body: sgSimple,
};

const sigRetour: CampaignTemplate = {
  id: "sig-retour", name: "Signature · On ne vous a pas vu", isNew: true, category: "Signature",
  description: "Relance douce pour un client inactif, avec le sablier.",
  swatch: ["#ffffff", K.sun], fields: SG_FIELDS(),
  copy: {
    fr: { subject: "{{prenom}}, ça fait un moment", preheader: "Vos USDC en dollars canadiens, quand vous voulez.", kicker: "De retour ?",
      headline: "Ça fait un moment, {{prenom}}. Tout est prêt quand vous l'êtes.", image: "iso:hourglass",
      intro: "Votre compte est vérifié et vos adresses sont enregistrées. Un achat ou une vente ne prend que quelques minutes, au taux affiché avant de confirmer.",
      cta: "Ouvrir Ooble", ctaUrl: "/app" },
    en: { subject: "{{prenom}}, it's been a while", preheader: "Your USDC in Canadian dollars, whenever you like.", kicker: "Back?",
      headline: "It's been a while, {{prenom}}. Everything's ready when you are.", image: "iso:hourglass",
      intro: "Your account is verified and your addresses are saved. A purchase or sale takes just a few minutes, at the rate shown before you confirm.",
      cta: "Open Ooble", ctaUrl: "/app" },
  },
  body: sgSimple,
};

const sigRapide: CampaignTemplate = {
  id: "sig-rapide", name: "Signature · Rapide et ouvert 7 j/7", isNew: true, category: "Signature",
  description: "Duo d'illustrations : le chronomètre et le calendrier 7 j/7.",
  swatch: ["#ffffff", K.forest], fields: sgDuoFields,
  copy: {
    fr: { subject: "Vos USDC en quelques minutes, 7 jours sur 7", preheader: "Rapide, et ouvert tous les jours.", kicker: "Pourquoi Ooble",
      headline: "Rapide, et ouvert tous les jours.", intro: "Deux raisons de passer par Ooble pour vos USDC.",
      steps: "Réglé en quelques minutes | Dès que votre virement Interac arrive, vos USDC partent.\nOuvert 7 jours sur 7 | Achetez ou vendez le soir et la fin de semaine aussi.",
      image: "iso:speed", image2: "iso:calendar", cta: "Acheter des USDC", ctaUrl: "/app/acheter" },
    en: { subject: "Your USDC in minutes, 7 days a week", preheader: "Fast, and open every day.", kicker: "Why Ooble",
      headline: "Fast, and open every day.", intro: "Two reasons to use Ooble for your USDC.",
      steps: "Settled in minutes | As soon as your Interac e-Transfer arrives, your USDC go out.\nOpen 7 days a week | Buy or sell in the evening and on weekends too.",
      image: "iso:speed", image2: "iso:calendar", cta: "Buy USDC", ctaUrl: "/app/acheter" },
  },
  body: sgDuo,
};

const sigSupport: CampaignTemplate = {
  id: "sig-support", name: "Signature · Une vraie équipe", isNew: true, category: "Signature",
  description: "Le service client : la conversation en grand, une équipe qui répond dans l'app.",
  swatch: ["#ffffff", K.coral], fields: SG_FIELDS(),
  copy: {
    fr: { subject: "Une question ? Une vraie personne vous répond", preheader: "Notre équipe répond dans l'app.", kicker: "Support",
      headline: "Une question ? Une vraie personne vous répond.", image: "iso:chat",
      intro: "Écrivez-nous directement dans l'app, depuis Support : une personne de l'équipe Ooble vous répond, en français ou en anglais.\n\nPour une commande en cours, gardez la référence à portée de main : nous la retrouvons tout de suite.",
      cta: "Écrire à l'équipe", ctaUrl: "/app/support" },
    en: { subject: "A question? A real person answers", preheader: "Our team answers in the app.", kicker: "Support",
      headline: "A question? A real person answers.", image: "iso:chat",
      intro: "Write to us right in the app, under Support: someone from the Ooble team answers, in English or French.\n\nFor an order in progress, keep the reference handy: we find it right away.",
      cta: "Write to the team", ctaUrl: "/app/support" },
  },
  body: sgSimple,
};

const sigNotifs: CampaignTemplate = {
  id: "sig-notifications", name: "Signature · Notifications", isNew: true, category: "Signature",
  description: "Inviter à activer les notifications : la cloche en grand.",
  swatch: ["#ffffff", K.sun], fields: SG_FIELDS(),
  copy: {
    fr: { subject: "Suivez vos commandes en temps réel", preheader: "Activez les notifications de l'app.", kicker: "Astuce",
      headline: "Soyez prévenu à chaque étape de votre commande.", image: "iso:bell",
      intro: "Activez les notifications de l'app Ooble : vous savez tout de suite quand votre virement est reçu et quand vos USDC sont envoyés.",
      cta: "Activer les notifications", ctaUrl: "/app/compte" },
    en: { subject: "Track your orders in real time", preheader: "Turn on app notifications.", kicker: "Tip",
      headline: "Get notified at every step of your order.", image: "iso:bell",
      intro: "Turn on Ooble app notifications: you know right away when your transfer is received and when your USDC are sent.",
      cta: "Turn on notifications", ctaUrl: "/app/compte" },
  },
  body: sgSimple,
};

const sigEntreprises: CampaignTemplate = {
  id: "sig-entreprises", name: "Signature · Comptes entreprises", isNew: true, category: "Signature",
  description: "Pour les sociétés : la banque, la mallette et la vérification de l'entreprise.",
  swatch: ["#ffffff", K.ink], fields: sgGuideFields,
  copy: {
    fr: { subject: "Ooble pour votre entreprise", preheader: "Un compte au nom de votre société.", kicker: "Entreprises",
      headline: "Des USDC au nom de votre entreprise.", intro: "Ouvrez un compte entreprise : les opérations se font au nom de votre société, avec les mêmes garanties.",
      steps: ["Un compte au nom de la société | Nous vérifions l'entreprise et les personnes qui la détiennent à 25 % ou plus.", "Les gros montants au desk OTC | À partir de 10 000 $, par virement bancaire, avec un suivi personnel.", "Des reçus pour votre comptable | Chaque opération a son reçu, à télécharger à tout moment."].join("\n"),
      image: "iso:bank", image2: "iso:otc", image3: "iso:envelope", cta: "Ouvrir un compte entreprise", ctaUrl: "/entreprises" },
    en: { subject: "Ooble for your business", preheader: "An account in your company's name.", kicker: "Business",
      headline: "USDC in your company's name.", intro: "Open a business account: transactions are made in your company's name, with the same safeguards.",
      steps: ["An account in the company's name | We verify the business and the people who own 25% or more.", "Large amounts at the OTC desk | From $10,000, by bank wire, with personal follow-up.", "Receipts for your accountant | Every transaction has a receipt, downloadable anytime."].join("\n"),
      image: "iso:bank", image2: "iso:otc", image3: "iso:envelope", cta: "Open a business account", ctaUrl: "/entreprises" },
  },
  body: sgGuide,
};

const sigDonnees: CampaignTemplate = {
  id: "sig-donnees", name: "Signature · Vos données", isNew: true, category: "Signature",
  description: "Confidentialité : le cadenas en grand, ce que nous faisons de vos renseignements.",
  swatch: ["#ffffff", K.forest], fields: SG_FIELDS(),
  copy: {
    fr: { subject: "Vos renseignements sont protégés", preheader: "Chiffrés, gardés au Canada, jamais vendus.", kicker: "Confidentialité",
      headline: "Vos renseignements sont chiffrés, gardés au Canada, et jamais vendus.", image: "iso:lock",
      intro: "Nous recueillons seulement ce que la loi exige pour vérifier votre identité et tenir le registre de vos opérations. Ces renseignements sont chiffrés, hébergés au Canada, et ne sont jamais vendus ni utilisés à des fins publicitaires.",
      cta: "Lire la politique de confidentialité", ctaUrl: "/politique-confidentialite" },
    en: { subject: "Your information is protected", preheader: "Encrypted, kept in Canada, never sold.", kicker: "Privacy",
      headline: "Your information is encrypted, kept in Canada, and never sold.", image: "iso:lock",
      intro: "We only collect what the law requires to verify your identity and keep a record of your transactions. This information is encrypted, hosted in Canada, and never sold or used for advertising.",
      cta: "Read the privacy policy", ctaUrl: "/politique-confidentialite" },
  },
  body: sgSimple,
};

const sigTaux: CampaignTemplate = {
  id: "sig-taux", name: "Signature · Le taux, en clair", isNew: true, category: "Signature",
  description: "La courbe du taux : comment Ooble fixe le prix, sans frais cachés.",
  swatch: ["#ffffff", K.coral], fields: SG_FIELDS(),
  copy: {
    fr: { subject: "Le taux, en clair", preheader: "Affiché avant de confirmer, bloqué quelques minutes.", kicker: "Transparence",
      headline: "Le taux est affiché avant de confirmer. Aucun frais caché.", image: "iso:chart",
      intro: "Le taux d'Ooble suit le cours du marché. Il est affiché avant chaque achat ou vente, puis bloqué pendant quelques minutes, le temps de faire votre virement.\n\nLe montant que vous voyez est celui que vous recevez.",
      cta: "Voir le taux du moment", ctaUrl: "/app/acheter" },
    en: { subject: "The rate, made clear", preheader: "Shown before you confirm, locked for a few minutes.", kicker: "Transparency",
      headline: "The rate is shown before you confirm. No hidden fees.", image: "iso:chart",
      intro: "Ooble's rate follows the market price. It's shown before each purchase or sale, then locked for a few minutes, while you make your transfer.\n\nThe amount you see is the amount you get.",
      cta: "See the current rate", ctaUrl: "/app/acheter" },
  },
  body: sgSimple,
};

const sigMot: CampaignTemplate = {
  id: "sig-mot-fondateur", name: "Signature · Le mot du fondateur", isNew: true, category: "Signature",
  description: "Lettre personnelle signée, petite illustration en tête. Pour le lancement ou un moment important.",
  swatch: ["#ffffff", K.ink], fields: sgLetterFields,
  copy: {
    fr: { subject: "Un mot de Mouhamadou, fondateur d'Ooble", preheader: "Pourquoi nous avons créé Ooble.", kicker: "Un mot personnel",
      headline: "Pourquoi nous avons créé Ooble.", image: "iso:envelope",
      intro: "Bonjour {{prenom}},\n\nNous avons créé Ooble pour une raison simple : acheter et vendre des dollars numériques au Canada devrait être simple, clair et bien encadré.\n\nOoble est une entreprise d'ici, inscrite auprès du CANAFE et titulaire du permis de Revenu Québec. Vous achetez et vendez des USDC par virement Interac, en quelques minutes, et nous ne gardons jamais votre argent.\n\nMerci d'en faire partie.",
      signature: "Mouhamadou\nFondateur d'Ooble", cta: "Ouvrir Ooble", ctaUrl: "/app" },
    en: { subject: "A note from Mouhamadou, Ooble's founder", preheader: "Why we built Ooble.", kicker: "A personal note",
      headline: "Why we built Ooble.", image: "iso:envelope",
      intro: "Hi {{prenom}},\n\nWe built Ooble for a simple reason: buying and selling digital dollars in Canada should be simple, clear and properly regulated.\n\nOoble is a local company, registered with FINTRAC and licensed by Revenu Québec. You buy and sell USDC by Interac e-Transfer, in minutes, and we never hold your money.\n\nThank you for being part of it.",
      signature: "Mouhamadou\nFounder of Ooble", cta: "Open Ooble", ctaUrl: "/app" },
  },
  body: sgLetter,
};

const sigInterac: CampaignTemplate = {
  id: "sig-interac", name: "Signature · Le virement Interac", isNew: true, category: "Signature",
  description: "Duo : le virement et la banque. Comment bien envoyer son virement Interac.",
  swatch: ["#ffffff", K.sun], fields: sgDuoFields,
  copy: {
    fr: { subject: "Votre virement Interac, bien fait du premier coup", preheader: "Deux règles simples.", kicker: "Guide",
      headline: "Votre virement Interac, bien fait du premier coup.", intro: "Deux règles pour que votre commande soit réglée sans attendre.",
      steps: "Depuis un compte à votre nom | Un virement envoyé par une autre personne est refusé et retourné.\nLe montant exact | Envoyez exactement le montant affiché, à l'adresse indiquée dans la commande.",
      image: "iso:transfer", image2: "iso:bank", cta: "Voir le guide Interac", ctaUrl: "/interac" },
    en: { subject: "Your Interac e-Transfer, right the first time", preheader: "Two simple rules.", kicker: "Guide",
      headline: "Your Interac e-Transfer, right the first time.", intro: "Two rules so your order is settled without delay.",
      steps: "From an account in your name | A transfer sent by someone else is declined and returned.\nThe exact amount | Send exactly the amount shown, to the address given in the order.",
      image: "iso:transfer", image2: "iso:bank", cta: "See the Interac guide", ctaUrl: "/interac" },
  },
  body: sgDuo,
};

const sigFetes: CampaignTemplate = {
  id: "sig-fetes", name: "Signature · Joyeuses fêtes", isNew: true, category: "Signature",
  description: "Vœux de fin d'année : le cadeau en grand, quelques mots, un lien.",
  swatch: ["#ffffff", K.coral], fields: SG_FIELDS(),
  copy: {
    fr: { subject: "Joyeuses fêtes, {{prenom}}", preheader: "Merci d'avoir été avec nous cette année.", kicker: "Joyeuses fêtes",
      headline: "Merci d'avoir été avec nous cette année.", image: "iso:gift",
      intro: "Toute l'équipe d'Ooble vous souhaite de joyeuses fêtes et une belle nouvelle année.\n\nPendant les fêtes, Ooble reste ouvert : achats et ventes, 7 jours sur 7.",
      cta: "Ouvrir Ooble", ctaUrl: "/app" },
    en: { subject: "Happy holidays, {{prenom}}", preheader: "Thank you for being with us this year.", kicker: "Happy holidays",
      headline: "Thank you for being with us this year.", image: "iso:gift",
      intro: "The whole Ooble team wishes you happy holidays and a wonderful new year.\n\nOver the holidays, Ooble stays open: buying and selling, 7 days a week.",
      cta: "Open Ooble", ctaUrl: "/app" },
  },
  body: sgSimple,
};

const sigOuverture: CampaignTemplate = {
  id: "sig-ouverture", name: "Signature · Ooble est ouvert", isNew: true, category: "Signature",
  description: "L'annonce du lancement : le mégaphone, puis trois raisons illustrées.",
  swatch: ["#ffffff", K.sun], fields: sgGuideFields,
  copy: {
    fr: { subject: "Ooble est ouvert, {{prenom}}", preheader: "Achetez et vendez des USDC en dollars canadiens.", kicker: "C'est parti",
      headline: "Ooble est ouvert. Vos USDC, en dollars canadiens.", intro: "Achetez et vendez des USDC par virement Interac, en quelques minutes.",
      steps: ["Une entreprise d'ici | Inscrite auprès du CANAFE et titulaire du permis de Revenu Québec.", "Vos USDC chez vous | Envoyés directement dans votre portefeuille : nous ne gardons jamais votre argent.", "Quatre réseaux | BNB Chain, Polygon, Solana et Avalanche."].join("\n"),
      image: "iso:canada", image2: "iso:wallet", image3: "iso:networks", cta: "Faire mon premier achat", ctaUrl: "/app/acheter" },
    en: { subject: "Ooble is open, {{prenom}}", preheader: "Buy and sell USDC in Canadian dollars.", kicker: "We're live",
      headline: "Ooble is open. Your USDC, in Canadian dollars.", intro: "Buy and sell USDC by Interac e-Transfer, in minutes.",
      steps: ["A local company | Registered with FINTRAC and licensed by Revenu Québec.", "Your USDC, with you | Sent straight to your wallet: we never hold your money.", "Four networks | BNB Chain, Polygon, Solana and Avalanche."].join("\n"),
      image: "iso:canada", image2: "iso:wallet", image3: "iso:networks", cta: "Make my first purchase", ctaUrl: "/app/acheter" },
  },
  body: sgGuide,
};

const SIGNATURE: CampaignTemplate[] = [
  sigOuverture, sigMot, sigBienvenue, sigVerification, sigAcheter, sigVendre, sigReseaux, sigAdresse, sigSecurite, sigOtc, sigConfiance, sigNouvelles,
  sigMerci, sigRetour, sigRapide, sigSupport, sigNotifs, sigEntreprises, sigDonnees, sigTaux, sigInterac, sigFetes,
];


// ─── Série 6 : courriels longs en sections ──────────────────
// Chaque modèle suit une maquette différente ; même disposition sur téléphone, tablette et ordinateur
// (rien ne s'empile, seules les tailles diminuent : classes s6-*).

const S6 = { ink: "#141414", ink2: "#1f1f1f", ink3: "#2a2a2a", yel: "#ffc94d", soft: "#fff3cf", paper: "#ffffff", grey: "#f3f1ec", mute: "#6b655d", cream: "#e8e2cf" };

function s6Arrow(bg: string, fg: string, size = 30): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr><td width="${size}" height="${size}" align="center" valign="middle" bgcolor="${bg}" style="width:${size}px;height:${size}px;border-radius:99px;background:${bg};color:${fg};font-family:Arial,sans-serif;font-size:${Math.round(size / 2)}px;font-weight:700;line-height:1;">&#8599;</td></tr></table>`;
}

/** Bouton rectangulaire (plein ou contour), flèche au bout. */
function s6Btn(label: string, url: string, bg: string, fg: string, opts: { border?: string; radius?: number; size?: number } = {}): string {
  const r = opts.radius ?? 8;
  const b = opts.border ? `border:1.5px solid ${opts.border};` : "";
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;margin:0 auto;"><tr><td bgcolor="${bg === "transparent" ? "" : bg}" style="background:${bg};${b}border-radius:${r}px;">
<a class="s6-b" href="${href(url)}" style="display:inline-block;padding:13px 24px;font-family:${FONT};font-size:${opts.size ?? 15}px;font-weight:600;color:${fg};text-decoration:none;">${esc(label)}&nbsp;&rarr;</a></td></tr></table>`;
}

/** Pied de page sombre : 4 liens en 2 × 2, adresse, CANAFE, désabonnement. */
function s6Foot(ctx: RenderCtx, bg: string, tile: string, fg: string, mute: string, withLogo = true): string {
  const t = (label: string, url: string) =>
    `<td width="50%" style="padding:5px;"><a href="${href(url)}" style="display:block;background:${tile};border-radius:10px;padding:14px 14px;font-family:${FONT};font-size:13.5px;font-weight:600;color:${fg};text-decoration:none;"><span style="float:right;opacity:.6;">&rarr;</span>${esc(label)}</a></td>`;
  const logo = withLogo ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 auto 22px;"><tr><td valign="middle"><img src="${LOGO}" width="28" height="28" alt="" style="display:block;border-radius:8px;"></td><td valign="middle" style="padding-left:9px;font-family:${FONT};font-size:18px;font-weight:600;color:${fg};">Ooble</td></tr></table>` : "";
  return `<tr><td class="px" bgcolor="${bg}" style="background:${bg};padding:34px 27px 8px;">${logo}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${t(tr("Centre d'aide", "Help centre"), "/faq")}${t(tr("Guides vidéo", "Video guides"), "/guide")}</tr><tr>${t(tr("Desk OTC", "OTC desk"), "/otc")}${t(tr("Nous joindre", "Contact us"), "/contact")}</tr></table></td></tr>
<tr><td class="px" align="center" bgcolor="${bg}" style="background:${bg};padding:18px 32px 32px;text-align:center;font-family:${FONT};font-size:12px;line-height:1.7;color:${mute};">
<p style="margin:0;">${COMPANY_LEGAL_NAME} · ${tr(COMPANY_ADDRESS.fr, COMPANY_ADDRESS.en)}</p>
<p style="margin:2px 0 0;">${tr("Inscrite auprès du CANAFE", "Registered with FINTRAC")} ${FINTRAC_MSB_NUMBER}</p>
<p style="margin:10px 0 0;">${tr("Vous recevez ce courriel parce que vous êtes inscrit sur ooble.ca.", "You're receiving this email because you signed up at ooble.ca.")} <a href="${esc(ctx.unsubscribeUrl)}" style="color:${fg};text-decoration:underline;">${tr("Se désabonner", "Unsubscribe")}</a></p>
</td></tr>`;
}

const s6Check = (bg: string, fg: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr><td width="24" height="24" align="center" valign="middle" bgcolor="${bg}" style="width:24px;height:24px;border-radius:99px;background:${bg};color:${fg};font-family:Arial,sans-serif;font-size:13px;font-weight:700;line-height:1;">&#10003;</td></tr></table>`;

// 1. Coupon ─ bandeau, en-tête sombre, encadré découpé, grande image, points forts autour d'une illustration.
const coupon: CampaignTemplate = {
  id: "coupon",
  name: "Coupon",
  description: "Bandeau du haut, titre jaune sur fond noir, un encadré façon coupon, une grande image, puis quatre points forts autour d'une illustration et un appel final.",
  category: "Offre",
  swatch: ["#141414", "#ffc94d"],
  isNew: true,
  cardBg: S6.paper,
  fields: [
    F.subject, F.preheader,
    { key: "bar", label: "Bandeau du haut", kind: "text" },
    { key: "headline", label: "Titre", kind: "text" },
    { key: "couponLabel", label: "Coupon : petit texte", kind: "text" },
    { key: "couponValue", label: "Coupon : valeur", kind: "text" },
    { key: "sub", label: "Sous le coupon", kind: "text" },
    F.cta, F.ctaUrl,
    { key: "image", label: "Grande image", kind: "image" },
    { key: "strip", label: "Bande sous l'image", kind: "text" },
    { key: "title2", label: "Titre de la section blanche", kind: "text" },
    F.intro,
    { key: "sign", label: "Signature", kind: "text" },
    { key: "whyTitle", label: "Titre des points forts", kind: "text" },
    { key: "points", label: "Points forts", kind: "lines", hint: "Quatre lignes : Titre | texte" },
    { key: "art", label: "Illustration centrale", kind: "image" },
    { key: "closingTitle", label: "Titre final", kind: "text" },
  ],
  copy: {
    fr: {
      subject: "Votre taux est bloqué 15 minutes",
      preheader: "Le prix affiché est le prix payé, même si le marché bouge.",
      bar: "Paiement Interac · 4 blockchains · Inscrite auprès du CANAFE",
      headline: "Le prix que vous voyez est le prix que vous payez.",
      couponLabel: "Votre taux est bloqué pendant",
      couponValue: "15 MINUTES",
      sub: "Même si le marché bouge, rien ne change pour vous.",
      cta: "Acheter des USDC", ctaUrl: "/app/acheter",
      image: "vis:rate",
      strip: "Payez par Interac, recevez vos USDC en quelques minutes.",
      title2: "Simple, rapide et clair",
      intro: "Chez **Ooble**, vous choisissez un montant, vous payez par Interac et vos USDC partent directement dans votre wallet. Vous voyez ce que vous recevez avant de payer.",
      sign: "L'équipe Ooble",
      whyTitle: "Pourquoi choisir Ooble",
      points: ["Taux garanti | Bloqué 15 minutes.", "Interac | Depuis votre banque.", "4 blockchains | BNB Chain, Polygon, Solana, Avalanche.", "Entreprise d'ici | Inscrite auprès du CANAFE."].join("\n"),
      art: "iso:exchange",
      closingTitle: "Vos USDC sont à un clic.",
    },
    en: {
      subject: "Your rate is locked for 15 minutes",
      preheader: "The price you see is the price you pay, even if the market moves.",
      bar: "Interac payment · 4 blockchains · Registered with FINTRAC",
      headline: "The price you see is the price you pay.",
      couponLabel: "Your rate is locked for",
      couponValue: "15 MINUTES",
      sub: "Even if the market moves, nothing changes for you.",
      cta: "Buy USDC", ctaUrl: "/app/acheter",
      image: "vis:rate",
      strip: "Pay by Interac, receive your USDC within minutes.",
      title2: "Simple, fast and clear",
      intro: "At **Ooble**, you pick an amount, pay by Interac and your USDC go straight to your wallet. You see what you receive before you pay.",
      sign: "The Ooble team",
      whyTitle: "Why choose Ooble",
      points: ["Locked rate | Held for 15 minutes.", "Interac | From your own bank.", "4 blockchains | BNB Chain, Polygon, Solana, Avalanche.", "Local company | Registered with FINTRAC."].join("\n"),
      art: "iso:exchange",
      closingTitle: "Your USDC are one click away.",
    },
  },
  body: (v, ctx) => {
    const img = image(v.image), art = image(v.art);
    const pts = lines(v.points).slice(0, 4);
    const pt = (p: string[] | undefined) => p ? `<td width="50%" valign="top" style="padding:0 8px;">${s6Check(S6.ink, S6.yel)}<p class="s6-t" style="margin:12px 0 4px;font-family:${FONT};font-size:17px;font-weight:600;color:${S6.ink};">${esc(p[0] ?? "")}</p><p class="s6-p" style="margin:0;font-family:${FONT};font-size:14px;line-height:1.5;color:${S6.mute};">${esc(p[1] ?? "")}</p></td>` : `<td width="50%"></td>`;
    return [
      `<tr><td align="center" bgcolor="${S6.ink2}" style="background:${S6.ink2};padding:12px 24px;font-family:${FONT};font-size:13px;color:${S6.cream};text-align:center;">${esc(v.bar)}</td></tr>`,
      `<tr><td class="px" bgcolor="${S6.paper}" style="background:${S6.paper};padding:20px 32px;">${brand(S6.ink, "ooble.ca", S6.mute, "font-size:13px;")}</td></tr>`,
      `<tr><td class="px" align="center" bgcolor="${S6.ink}" style="background:${S6.ink};padding:46px 40px 44px;text-align:center;">
        <h1 class="s6-h" style="margin:0;font-family:${FONT};font-size:40px;line-height:1.15;font-weight:700;letter-spacing:-0.03em;color:${S6.yel};">${rich(v.headline, ctx)}</h1>${gap(32)}
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;margin:0 auto;"><tr><td bgcolor="${S6.yel}" style="background:${S6.yel};padding:7px;border-radius:6px;"><table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr><td class="s6-cp" align="center" bgcolor="${S6.paper}" style="background:${S6.paper};border:3px dashed ${S6.ink};border-radius:4px;padding:20px 46px;text-align:center;">
          <p style="margin:0;font-family:${FONT};font-size:13px;font-weight:600;color:${S6.ink};">${esc(v.couponLabel)}</p>
          <p class="s6-cv" style="margin:4px 0 0;font-family:${FONT};font-size:34px;font-weight:800;letter-spacing:-0.02em;color:${S6.ink};white-space:nowrap;">${esc(v.couponValue)}</p>
        </td></tr></table></td></tr></table>${gap(30)}
        <p class="s6-p" style="margin:0 auto 26px;max-width:420px;font-family:${FONT};font-size:18px;line-height:1.5;color:${S6.cream};">${rich(v.sub, ctx)}</p>
        ${s6Btn(v.cta, v.ctaUrl, "transparent", S6.yel, { border: S6.yel })}
      </td></tr>`,
      `<tr><td bgcolor="${S6.ink}" style="background:${S6.ink};padding:0;line-height:0;"><img class="fluid" src="${img.url}" width="600" alt="${esc(img.alt)}" style="display:block;width:600px;max-width:100%;height:auto;border:0;"></td></tr>`,
      `<tr><td class="px" align="center" bgcolor="${S6.yel}" style="background:${S6.yel};padding:15px 24px;font-family:${FONT};font-size:15px;font-weight:600;color:${S6.ink};text-align:center;">${rich(v.strip, ctx)}</td></tr>`,
      `<tr><td class="px" align="center" bgcolor="${S6.paper}" style="background:${S6.paper};padding:48px 44px 46px;text-align:center;">
        <h2 class="s6-h2" style="margin:0;font-family:${FONT};font-size:34px;line-height:1.2;font-weight:700;letter-spacing:-0.03em;color:${S6.ink};">${rich(v.title2, ctx)}</h2>
        <p class="s6-p" style="margin:18px auto 26px;font-family:${FONT};font-size:16px;line-height:1.7;color:#3d3934;">${rich(v.intro, ctx)}</p>
        ${s6Btn(v.cta, v.ctaUrl, S6.ink, S6.paper)}${gap(26)}
        <p style="margin:0;font-family:${FONT};font-size:14px;color:${S6.mute};">— <strong style="color:${S6.ink};">${esc(v.sign)}</strong></p>
      </td></tr>`,
      `<tr><td class="px" bgcolor="${S6.grey}" style="background:${S6.grey};padding:46px 36px 44px;">
        <h2 class="s6-h2" style="margin:0 0 30px;padding:0 8px;font-family:${FONT};font-size:32px;line-height:1.2;font-weight:700;letter-spacing:-0.03em;color:${S6.ink};">${rich(v.whyTitle, ctx)}</h2>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${pt(pts[0])}${pt(pts[1])}</tr>
        <tr><td colspan="2" align="center" style="padding:22px 0;"><img class="s6-art" src="${art.url}" width="210" alt="${esc(art.alt)}" style="display:block;width:210px;max-width:100%;height:auto;border:0;margin:0 auto;"></td></tr>
        <tr>${pt(pts[2])}${pt(pts[3])}</tr></table>
      </td></tr>`,
      `<tr><td class="px" align="center" bgcolor="${S6.ink}" style="background:${S6.ink};padding:54px 36px 50px;text-align:center;">
        <h2 class="s6-h2" style="margin:0 0 18px;font-family:${FONT};font-size:36px;line-height:1.15;font-weight:600;letter-spacing:-0.03em;color:${S6.paper};">${rich(v.closingTitle, ctx)}</h2>
        <a href="${href(v.ctaUrl)}" style="font-family:${FONT};font-size:16px;font-weight:600;color:${S6.yel};text-decoration:none;">${esc(v.cta)}&nbsp;&rarr;</a>
      </td></tr>`,
      s6Foot(ctx, S6.ink2, S6.ink3, S6.paper, "#a9a59b"),
    ].join("");
  },
};

// 2. Journal ─ en-tête crème, article à la une, rangées sombres alternées, cartes de guides, vignettes.
const journal: CampaignTemplate = {
  id: "journal",
  name: "Journal des guides",
  description: "Infolettre longue : titre sur fond crème, un article à la une, deux rangées sombres image et texte, deux cartes de guides, trois vignettes et un pied de page blanc.",
  category: "Infolettre",
  swatch: ["#fff3cf", "#141414"],
  isNew: true,
  cardBg: S6.paper,
  fields: [
    F.subject, F.preheader,
    { key: "headline", label: "Titre", kind: "text" },
    { key: "highlight", label: "Titre, suite surlignée", kind: "text" },
    F.cta, F.ctaUrl,
    { key: "image", label: "Image de l'en-tête", kind: "image" },
    { key: "tag", label: "Pastille de l'article", kind: "text" },
    { key: "featTitle", label: "Article à la une : titre", kind: "text" },
    { key: "featText", label: "Article à la une : texte", kind: "textarea" },
    { key: "featUrl", label: "Article à la une : lien", kind: "url" },
    { key: "rows", label: "Rangées sombres", kind: "lines", hint: "Deux lignes : Rubrique | Titre | Lien | image" },
    { key: "cardsTitle", label: "Titre des cartes", kind: "text" },
    { key: "cards", label: "Cartes", kind: "lines", hint: "Deux lignes : Titre | texte | Lien | image" },
    { key: "minis", label: "Vignettes", kind: "lines", hint: "Trois lignes : Titre | Lien | image" },
    { key: "readMore", label: "Texte des boutons", kind: "text" },
  ],
  copy: {
    fr: {
      subject: "Le journal Ooble : nos guides du mois",
      preheader: "Interac, sécurité, réseaux : tout pour acheter vos USDC sereinement.",
      headline: "Vos USDC, sans détour",
      highlight: "nos guides pratiques",
      cta: "Voir tous les guides", ctaUrl: "/guide",
      image: "vis:phone",
      tag: "À la une",
      featTitle: "Acheter des USDC par Interac, étape par étape",
      featText: "Montant, adresse du wallet, virement Interac : on vous montre chaque écran, en deux minutes de vidéo. Le plus simple pour un premier achat.",
      featUrl: "/guide/acheter-usdc",
      rows: ["Sécurité | Reconnaître une arnaque en 30 secondes | /guide/votre-securite | iso:security", "Paiement | Payer par Interac sans erreur | /guide/payer-par-interac | iso:transfer"].join("\n"),
      cardsTitle: "Derniers guides",
      cards: ["Vendre vos USDC | Envoyez vos USDC, recevez des dollars canadiens par Interac. | /guide/vendre-usdc | iso:wallet", "Vérifier votre identité | Une pièce d'identité et un selfie : c'est fait une seule fois. | /guide/verifier-identite | iso:idcard"].join("\n"),
      minis: ["Créer un compte | /guide/creer-un-compte | iso:profile", "Choisir son réseau | /faq | iso:networks", "Le desk OTC | /otc | iso:otc"].join("\n"),
      readMore: "Lire le guide",
    },
    en: {
      subject: "The Ooble journal: this month's guides",
      preheader: "Interac, safety, networks: everything to buy your USDC with peace of mind.",
      headline: "Your USDC, made simple",
      highlight: "our practical guides",
      cta: "See all guides", ctaUrl: "/guide",
      image: "vis:phone",
      tag: "Featured",
      featTitle: "Buying USDC by Interac, step by step",
      featText: "Amount, wallet address, Interac transfer: we show you every screen in a two-minute video. The easiest way to make a first purchase.",
      featUrl: "/guide/acheter-usdc",
      rows: ["Safety | Spot a scam in 30 seconds | /guide/votre-securite | iso:security", "Payment | Paying by Interac without mistakes | /guide/payer-par-interac | iso:transfer"].join("\n"),
      cardsTitle: "Latest guides",
      cards: ["Selling your USDC | Send your USDC, receive Canadian dollars by Interac. | /guide/vendre-usdc | iso:wallet", "Verifying your identity | A photo ID and a selfie: you only do it once. | /guide/verifier-identite | iso:idcard"].join("\n"),
      minis: ["Create an account | /guide/creer-un-compte | iso:profile", "Choosing a network | /faq | iso:networks", "The OTC desk | /otc | iso:otc"].join("\n"),
      readMore: "Read the guide",
    },
  },
  body: (v, ctx) => {
    const img = image(v.image);
    const rows = lines(v.rows).slice(0, 2).map(([cat, title, url, pic], i) => {
      const im = image(pic || "iso:security");
      const box = `<td width="46%" valign="middle"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr><td align="center" bgcolor="${S6.soft}" style="background:${S6.soft};border-radius:16px;padding:18px;"><img class="s6-img" src="${im.url}" width="150" alt="${esc(im.alt)}" style="display:block;width:150px;max-width:100%;height:auto;border:0;margin:0 auto;"></td></tr></table></td>`;
      const txt = `<td valign="middle" style="${i % 2 ? "padding-left:22px;" : "padding-right:22px;"}"><p class="s6-p" style="margin:0;font-family:${FONT};font-size:13px;color:${S6.cream};">Ooble&nbsp;|&nbsp;<span style="color:${S6.yel};">${esc(cat ?? "")}</span></p><p class="s6-t" style="margin:10px 0 18px;font-family:${FONT};font-size:21px;line-height:1.3;font-weight:700;color:${S6.paper};">${esc(title ?? "")}</p><table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr><td bgcolor="${S6.ink3}" style="background:${S6.ink3};border-radius:8px;"><a class="s6-b" href="${href(url)}" style="display:inline-block;padding:11px 20px;font-family:${FONT};font-size:14px;font-weight:600;color:${S6.paper};text-decoration:none;">${esc(v.readMore)}</a></td></tr></table></td>`;
      return `<tr><td style="padding:${i ? "28px" : "0"} 0 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${i % 2 ? box + txt : txt + box}</tr></table></td></tr>`;
    }).join("");
    const cards = lines(v.cards).slice(0, 2).map(([title, text, url, pic], i) => {
      const im = image(pic || "iso:wallet");
      return `<td width="50%" valign="top" style="padding:${i ? "0 0 0 10px" : "0 10px 0 0"};"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr><td align="center" bgcolor="${S6.soft}" style="background:${S6.soft};border-radius:16px;padding:22px 12px;"><img class="s6-img" src="${im.url}" width="140" alt="${esc(im.alt)}" style="display:block;width:140px;max-width:100%;height:auto;border:0;margin:0 auto;"></td></tr></table>
<p class="s6-t" style="margin:18px 0 8px;font-family:${FONT};font-size:19px;line-height:1.3;font-weight:700;color:${S6.ink};">${esc(title ?? "")}</p><p class="s6-p" style="margin:0 0 18px;font-family:${FONT};font-size:14px;line-height:1.55;color:#3d3934;">${esc(text ?? "")}</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr><td bgcolor="${S6.ink}" style="background:${S6.ink};border-radius:8px;"><a class="s6-b" href="${href(url)}" style="display:inline-block;padding:11px 18px;font-family:${FONT};font-size:14px;font-weight:600;color:${S6.paper};text-decoration:none;">${esc(v.readMore)}</a></td></tr></table></td>`;
    }).join("");
    const minis = lines(v.minis).slice(0, 3).map(([title, url, pic]) => {
      const im = image(pic || "iso:profile");
      return `<td width="33%" valign="top" align="center" style="padding:0 6px;text-align:center;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr><td align="center" bgcolor="${S6.paper}" style="background:${S6.paper};border-radius:14px;padding:14px 6px;"><img class="s6-mini" src="${im.url}" width="96" alt="${esc(im.alt)}" style="display:block;width:96px;max-width:100%;height:auto;border:0;margin:0 auto;"></td></tr></table>
<p class="s6-p" style="margin:14px 0 8px;font-family:${FONT};font-size:14px;line-height:1.4;color:${S6.paper};">${esc(title ?? "")}</p><a href="${href(url)}" style="font-family:${FONT};font-size:13px;font-weight:600;color:${S6.yel};text-decoration:underline;">${tr("Lire +", "Read +")}</a></td>`;
    }).join("");
    return [
      `<tr><td align="center" bgcolor="${S6.paper}" style="background:${S6.paper};padding:30px 32px;"><table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 auto;"><tr><td valign="middle"><img src="${LOGO}" width="34" height="34" alt="" style="display:block;border-radius:9px;"></td><td valign="middle" style="padding-left:10px;font-family:${FONT};font-size:22px;font-weight:700;letter-spacing:-0.02em;color:${S6.ink};">Ooble</td></tr></table><p style="margin:6px 0 0;font-family:${FONT};font-size:10.5px;font-weight:600;letter-spacing:0.3em;text-transform:uppercase;color:${S6.mute};">${tr("Le journal", "The journal")}</p></td></tr>`,
      `<tr><td class="px" align="center" bgcolor="${S6.soft}" style="background:${S6.soft};padding:46px 36px 0;text-align:center;">
        <h1 class="s6-h" style="margin:0;font-family:${FONT};font-size:42px;line-height:1.15;font-weight:700;letter-spacing:-0.035em;color:${S6.ink};">${rich(v.headline, ctx)}<br>&amp; <span style="background:${S6.yel};padding:0 8px;border-radius:6px;-webkit-box-decoration-break:clone;box-decoration-break:clone;">${rich(v.highlight, ctx)}</span></h1>${gap(28)}
        ${s6Btn(v.cta, v.ctaUrl, S6.ink, S6.paper)}${gap(30)}
        <img class="fluid" src="${img.url}" width="528" alt="${esc(img.alt)}" style="display:block;width:528px;max-width:100%;height:auto;border:0;margin:0 auto;border-radius:22px 22px 0 0;">
      </td></tr>`,
      `<tr><td class="px" align="center" bgcolor="${S6.paper}" style="background:${S6.paper};padding:44px 44px 46px;text-align:center;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;margin:0 auto;"><tr><td bgcolor="${S6.soft}" style="background:${S6.soft};border-radius:99px;padding:6px 16px;font-family:${FONT};font-size:12.5px;font-weight:600;color:#8a6400;">${esc(v.tag)}</td></tr></table>
        <h2 class="s6-h2" style="margin:16px 0 0;font-family:${FONT};font-size:30px;line-height:1.25;font-weight:700;letter-spacing:-0.03em;color:${S6.ink};">${rich(v.featTitle, ctx)}</h2>
        <p class="s6-p" style="margin:16px auto 24px;font-family:${FONT};font-size:15.5px;line-height:1.7;color:#3d3934;">${rich(v.featText, ctx)}</p>
        ${s6Btn(v.readMore, v.featUrl, S6.ink, S6.paper)}
      </td></tr>`,
      `<tr><td class="px" bgcolor="${S6.ink}" style="background:${S6.ink};padding:40px 32px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows}</table></td></tr>`,
      `<tr><td class="px" bgcolor="${S6.paper}" style="background:${S6.paper};padding:44px 32px 46px;">
        <h2 class="s6-h2" style="margin:0 0 28px;font-family:${FONT};font-size:32px;line-height:1.2;font-weight:700;letter-spacing:-0.03em;color:${S6.ink};text-align:center;">${rich(v.cardsTitle, ctx)}</h2>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${cards}</tr></table>
      </td></tr>`,
      `<tr><td class="px" bgcolor="${S6.ink}" style="background:${S6.ink};padding:40px 26px 42px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${minis}</tr></table></td></tr>`,
      s6Foot(ctx, S6.paper, S6.grey, S6.ink, S6.mute),
    ].join("");
  },
};

// 3. Desk ─ bandeau noir, grande image, liste des services à flèches, carte sombre à pastilles, étapes en cartes.
const desk: CampaignTemplate = {
  id: "desk",
  name: "Desk OTC · services",
  description: "Bandeau noir avec le logo, grande image, mot d'accueil, liste des services avec flèches, carte sombre à pastilles des réseaux et quatre étapes en cartes. Pour présenter le desk OTC.",
  category: "Offre",
  swatch: ["#141414", "#fff3cf"],
  isNew: true,
  cardBg: S6.grey,
  fields: [
    F.subject, F.preheader,
    { key: "image", label: "Grande image", kind: "image" },
    { key: "badge", label: "Pastille sur l'image", kind: "text" },
    F.headline, F.intro,
    { key: "listTitle", label: "Titre de la liste", kind: "text" },
    { key: "services", label: "Services", kind: "lines", hint: "Une ligne par service : Nom | Lien | image (iso:…)" },
    { key: "tags", label: "Pastilles de la carte sombre", kind: "text", hint: "Séparées par des virgules" },
    { key: "darkTitle", label: "Titre de la carte sombre", kind: "text" },
    F.cta, F.ctaUrl,
    { key: "stepsEyebrow", label: "Petit titre des étapes", kind: "text" },
    { key: "stepsTitle", label: "Titre des étapes", kind: "text" },
    { key: "steps", label: "Étapes", kind: "lines", hint: STEPS_HINT },
  ],
  copy: {
    fr: {
      subject: "Le desk OTC d'Ooble : vos gros montants, accompagnés",
      preheader: "À partir de 10 000 $, un conseiller s'occupe de tout.",
      image: "vis:invoice", badge: "À partir de 10 000 $",
      headline: "Bienvenue au desk OTC d'Ooble",
      intro: "Bonjour {{prenom}},\nPour les montants importants, un conseiller vous accompagne du devis jusqu'à la réception de vos USDC. Un seul interlocuteur, un taux confirmé avant le virement.",
      listTitle: "Ce que le desk fait pour vous",
      services: ["Acheter des USDC en gros volume | /otc | iso:exchange", "Vendre des USDC contre des dollars | /otc | iso:transfer", "Comptes d'entreprise | /otc | iso:bank", "Suivi de la transaction sur la blockchain | /otc | iso:chart"].join("\n"),
      tags: "USDC, BNB Chain, Polygon, Solana, Avalanche",
      darkTitle: "Parlez à un conseiller aujourd'hui",
      cta: "Faire une demande", ctaUrl: "/otc",
      stepsEyebrow: "Comment ça marche",
      stepsTitle: "Quatre étapes, un seul interlocuteur",
      steps: ["Votre demande | Le montant et le réseau, en une minute.", "Le taux | Un conseiller vous le confirme.", "Le virement | Vers nos coordonnées bancaires.", "Vos USDC | Envoyés, avec la preuve sur la blockchain."].join("\n"),
    },
    en: {
      subject: "Ooble's OTC desk: large amounts, handled for you",
      preheader: "From $10,000, an advisor handles everything.",
      image: "vis:invoice", badge: "From $10,000",
      headline: "Welcome to Ooble's OTC desk",
      intro: "Hi {{prenom}},\nFor larger amounts, an advisor guides you from the quote to the moment your USDC arrive. One contact, a rate confirmed before you send the transfer.",
      listTitle: "What the desk does for you",
      services: ["Buy USDC in large volumes | /otc | iso:exchange", "Sell USDC for dollars | /otc | iso:transfer", "Business accounts | /otc | iso:bank", "Blockchain tracking of your transaction | /otc | iso:chart"].join("\n"),
      tags: "USDC, BNB Chain, Polygon, Solana, Avalanche",
      darkTitle: "Talk to an advisor today",
      cta: "Make a request", ctaUrl: "/otc",
      stepsEyebrow: "How it works",
      stepsTitle: "Four steps, one contact",
      steps: ["Your request | Amount and network, in a minute.", "The rate | An advisor confirms it.", "The transfer | To our bank details.", "Your USDC | Sent, with proof on the blockchain."].join("\n"),
    },
  },
  body: (v, ctx) => {
    const img = image(v.image);
    const services = lines(v.services).slice(0, 5).map(([name, url, pic], i) => {
      const im = image(pic || "iso:exchange");
      return `<tr><td style="padding:0 14px;"><a href="${href(url)}" style="text-decoration:none;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="${i ? `border-top:1px solid ${S6.grey};` : ""}"><tr>
<td width="44" valign="middle" style="padding:14px 0;"><img src="${im.url}" width="36" alt="" style="display:block;width:36px;height:auto;border:0;"></td>
<td class="s6-p" valign="middle" style="padding:14px 10px;font-family:${FONT};font-size:15.5px;font-weight:500;color:${S6.ink};">${esc(name ?? "")}</td>
<td width="30" valign="middle" align="right">${s6Arrow(S6.paper, S6.ink, 28).replace("background:#ffffff;", `background:#ffffff;border:1.5px solid ${S6.ink};`)}</td></tr></table></a></td></tr>`;
    }).join("");
    const tags = (v.tags ?? "").split(",").map((t) => t.trim()).filter(Boolean).map((t) =>
      `<span style="display:inline-block;margin:0 6px 8px 0;padding:5px 12px;border:1px solid #4a4a4a;border-radius:99px;font-family:${FONT};font-size:12px;color:${S6.cream};">${esc(t)}</span>`).join("");
    const steps = lines(v.steps).slice(0, 4);
    const step = (s: string[] | undefined, n: number, left: boolean) => s ? `<td width="50%" valign="top" style="padding:${left ? "0 7px 14px 0" : "0 0 14px 7px"};"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr><td bgcolor="${S6.paper}" style="background:${S6.paper};border:1px solid #e6e1d6;border-radius:18px;padding:20px 18px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr><td width="38" height="38" align="center" valign="middle" bgcolor="${S6.soft}" style="width:38px;height:38px;border-radius:99px;background:${S6.soft};font-family:${FONT};font-size:16px;font-weight:700;color:${S6.ink};">${n}</td></tr></table>
<p class="s6-t" style="margin:16px 0 6px;font-family:${FONT};font-size:18px;font-weight:600;color:${S6.ink};">${esc(s[0] ?? "")}</p><p class="s6-p" style="margin:0;font-family:${FONT};font-size:14px;line-height:1.5;color:${S6.mute};">${esc(s[1] ?? "")}</p></td></tr></table></td>` : `<td width="50%"></td>`;
    const paras = (v.intro ?? "").split("\n").map((p) => p.trim()).filter(Boolean).map((p, i) => `<p class="s6-p" style="margin:${i ? "6px" : "0"} 0 0;font-family:${FONT};font-size:15px;line-height:1.7;color:${S6.mute};">${rich(p, ctx)}</p>`).join("");
    return [
      `<tr><td bgcolor="${S6.ink}" style="background:${S6.ink};padding:0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:22px 28px;">${brand(S6.paper)}</td><td width="150" bgcolor="${S6.ink2}" style="background:${S6.ink2};border-left:6px solid ${S6.yel};font-size:1px;">&nbsp;</td></tr></table></td></tr>`,
      `<tr><td class="px" bgcolor="${S6.paper}" style="background:${S6.paper};padding:22px 22px 0;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr><td bgcolor="${S6.ink}" style="background:${S6.ink};border-radius:18px;padding:14px 14px 0;text-align:center;">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;margin:0 auto 12px;"><tr><td bgcolor="${S6.ink3}" style="background:${S6.ink3};border-radius:99px;padding:6px 14px;font-family:${FONT};font-size:12.5px;color:${S6.paper};"><span style="color:${S6.yel};">&#9679;</span>&nbsp; ${esc(v.badge)}</td></tr></table>
          <img class="fluid" src="${img.url}" width="528" alt="${esc(img.alt)}" style="display:block;width:528px;max-width:100%;height:auto;border:0;border-radius:12px 12px 0 0;">
        </td></tr></table>
      </td></tr>`,
      `<tr><td class="px" bgcolor="${S6.paper}" style="background:${S6.paper};padding:28px 32px 10px;">
        <h1 class="s6-h" style="margin:0 0 14px;font-family:${FONT};font-size:30px;line-height:1.2;font-weight:600;letter-spacing:-0.03em;color:${S6.ink};">${rich(v.headline, ctx)}</h1>${paras}
      </td></tr>`,
      `<tr><td class="px" bgcolor="${S6.paper}" style="background:${S6.paper};padding:20px 22px 24px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr><td bgcolor="${S6.grey}" style="background:${S6.grey};border-radius:18px;padding:18px 8px 8px;">
        <p class="s6-t" style="margin:0 0 10px;padding:0 14px;font-family:${FONT};font-size:18px;font-weight:600;color:${S6.ink};">${rich(v.listTitle, ctx)}</p>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr><td bgcolor="${S6.paper}" style="background:${S6.paper};border-radius:14px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${services}</table></td></tr></table>
      </td></tr></table></td></tr>`,
      `<tr><td class="px" bgcolor="${S6.paper}" style="background:${S6.paper};padding:0 22px 30px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr><td bgcolor="${S6.ink}" style="background:${S6.ink};background-image:linear-gradient(135deg,#141414 55%,#3a3220);border-radius:18px;padding:26px 26px 28px;">
        <div>${tags}</div>
        <h2 class="s6-h2" style="margin:10px 0 20px;font-family:${FONT};font-size:28px;line-height:1.2;font-weight:600;letter-spacing:-0.02em;color:${S6.paper};">${rich(v.darkTitle, ctx)}</h2>
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr><td bgcolor="${S6.yel}" style="background:${S6.yel};border-radius:10px;"><a class="s6-b" href="${href(v.ctaUrl)}" style="display:inline-block;padding:12px 20px;font-family:${FONT};font-size:14.5px;font-weight:600;color:${S6.ink};text-decoration:none;">${esc(v.cta)}&nbsp;&#8599;</a></td></tr></table>
      </td></tr></table></td></tr>`,
      `<tr><td class="px" align="center" bgcolor="${S6.grey}" style="background:${S6.grey};padding:40px 24px 26px;text-align:center;">
        <p style="margin:0;font-family:${FONT};font-size:14px;color:${S6.ink};"><span style="display:inline-block;width:10px;height:10px;background:${S6.yel};border-radius:2px;"></span>&nbsp; ${esc(v.stepsEyebrow)}</p>
        <h2 class="s6-h2" style="margin:14px 0 26px;font-family:${FONT};font-size:24px;line-height:1.3;font-weight:600;color:${S6.ink};">${rich(v.stepsTitle, ctx)}</h2>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="text-align:left;"><tr>${step(steps[0], 1, true)}${step(steps[1], 2, false)}</tr><tr>${step(steps[2], 3, true)}${step(steps[3], 4, false)}</tr></table>${gap(10)}
        ${s6Btn(v.cta, v.ctaUrl, S6.ink, S6.paper, { radius: 10 })}
      </td></tr>`,
      s6Foot(ctx, S6.ink, S6.ink3, S6.paper, "#a9a59b"),
    ].join("");
  },
};

// 4. Suivi ─ bandeau dégradé, barre d'étapes, grand montant, résumé, carte produit, pied noir au grand logo.
const suivi: CampaignTemplate = {
  id: "suivi",
  name: "Suivi de commande",
  description: "Bandeau dégradé jaune, barre d'étapes, grand montant, résumé en lignes, une carte « à découvrir » avec illustration et un pied de page noir avec le nom Ooble en très grand.",
  category: "Annonce",
  swatch: ["#ffc94d", "#141414"],
  isNew: true,
  cardBg: S6.paper,
  fields: [
    F.subject, F.preheader,
    { key: "stepsList", label: "Étapes de la barre", kind: "text", hint: "Quatre noms séparés par des virgules" },
    { key: "current", label: "Étape en cours (1 à 4)", kind: "text" },
    { key: "amount", label: "Grand montant", kind: "text" },
    F.intro,
    { key: "summaryTitle", label: "Titre du résumé", kind: "text" },
    { key: "summary", label: "Résumé", kind: "lines", hint: "Une ligne par information : Libellé | valeur" },
    F.cta, F.ctaUrl,
    { key: "promoTitle", label: "Carte à découvrir : titre", kind: "text" },
    { key: "promoCta", label: "Carte à découvrir : lien (texte)", kind: "text" },
    { key: "promoUrl", label: "Carte à découvrir : lien", kind: "url" },
    { key: "promoArt", label: "Carte à découvrir : illustration", kind: "image" },
  ],
  copy: {
    fr: {
      subject: "Votre commande avance",
      preheader: "Paiement reçu : vos USDC sont en route.",
      stepsList: "Reçue, Paiement, Envoi, Terminé",
      current: "3",
      amount: "1 250 $",
      intro: "Merci {{prenom}} ! Votre paiement Interac est bien reçu. Vos USDC sont en route vers votre wallet.",
      summaryTitle: "Résumé de la commande",
      summary: ["Vous payez | 1 250,00 $", "Vous recevez | 912,40 USDC", "Réseau | Solana", "Taux | Garanti 15 min"].join("\n"),
      cta: "Suivre ma commande", ctaUrl: "/app/activite",
      promoTitle: "Revendre vos USDC, aussi simplement",
      promoCta: "Découvrir", promoUrl: "/app/vendre",
      promoArt: "iso:wallet",
    },
    en: {
      subject: "Your order is moving",
      preheader: "Payment received: your USDC are on their way.",
      stepsList: "Received, Payment, Sending, Done",
      current: "3",
      amount: "$1,250",
      intro: "Thank you {{prenom}}! Your Interac payment has been received. Your USDC are on their way to your wallet.",
      summaryTitle: "Order summary",
      summary: ["You pay | $1,250.00", "You receive | 912.40 USDC", "Network | Solana", "Rate | Locked 15 min"].join("\n"),
      cta: "Track my order", ctaUrl: "/app/activite",
      promoTitle: "Sell your USDC just as easily",
      promoCta: "Discover", promoUrl: "/app/vendre",
      promoArt: "iso:wallet",
    },
  },
  body: (v, ctx) => {
    const names = (v.stepsList ?? "").split(",").map((s) => s.trim()).filter(Boolean).slice(0, 4);
    const cur = Math.min(Math.max(parseInt(v.current ?? "1", 10) || 1, 1), names.length || 1);
    const GREEN = "#1f9d6b";
    const dots = names.map((n, i) => {
      const done = i + 1 < cur, now = i + 1 === cur;
      const bg = now ? GREEN : done ? "#cfcac0" : "#e6e2da";
      const line = (side: "l" | "r") => (side === "l" && i === 0) || (side === "r" && i === names.length - 1) ? "" : `background:${i + (side === "l" ? 0 : 1) < cur ? "#cfcac0" : "#e6e2da"};`;
      return `<td width="${Math.floor(100 / names.length)}%" align="center" valign="top" style="text-align:center;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="height:34px;"><tr><td valign="middle" style="font-size:1px;line-height:1px;"><div style="height:3px;font-size:1px;line-height:3px;${line("l")}">&nbsp;</div></td><td width="${now ? 34 : 26}" valign="middle" style="width:${now ? 34 : 26}px;padding:0;"><table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;margin:0 auto;"><tr><td width="${now ? 34 : 26}" height="${now ? 34 : 26}" align="center" valign="middle" bgcolor="${bg}" style="width:${now ? 34 : 26}px;height:${now ? 34 : 26}px;border-radius:99px;background:${bg};color:#ffffff;font-family:Arial,sans-serif;font-size:${now ? 16 : 13}px;font-weight:700;line-height:1;">&#10003;</td></tr></table></td><td valign="middle" style="font-size:1px;line-height:1px;"><div style="height:3px;font-size:1px;line-height:3px;${line("r")}">&nbsp;</div></td></tr></table>
<p class="s6-p" style="margin:10px 0 0;font-family:${FONT};font-size:13px;font-weight:${now ? 700 : 500};color:${now ? S6.ink : "#b3ada2"};">${esc(n)}</p></td>`;
    }).join("");
    const sum = lines(v.summary).slice(0, 6).map(([k, val], i, a) =>
      `<tr><td class="s6-p" style="padding:13px 0;${i < a.length - 1 ? `border-bottom:1px solid ${S6.grey};` : ""}font-family:${FONT};font-size:14.5px;color:${S6.mute};">${esc(k ?? "")}</td><td class="s6-p" align="right" style="padding:13px 0;${i < a.length - 1 ? `border-bottom:1px solid ${S6.grey};` : ""}font-family:${FONT};font-size:14.5px;font-weight:600;color:${S6.ink};text-align:right;">${esc(val ?? "")}</td></tr>`).join("");
    const art = image(v.promoArt);
    return [
      `<tr><td align="center" bgcolor="${S6.yel}" style="background:${S6.yel};background-image:linear-gradient(120deg,#ffc94d 0%,#ffe08a 45%,#fff3cf 100%);padding:38px 32px;text-align:center;"><table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 auto;"><tr><td valign="middle"><img src="${LOGO}" width="40" height="40" alt="" style="display:block;border-radius:10px;"></td><td valign="middle" style="padding-left:12px;font-family:${FONT};font-size:30px;font-weight:700;letter-spacing:-0.03em;color:${S6.ink};">Ooble</td></tr></table></td></tr>`,
      `<tr><td class="px" bgcolor="${S6.paper}" style="background:${S6.paper};padding:36px 30px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${dots}</tr></table></td></tr>`,
      `<tr><td class="px" align="center" bgcolor="${S6.paper}" style="background:${S6.paper};padding:40px 40px 10px;text-align:center;">
        <p class="s6-big" style="margin:0;font-family:${FONT};font-size:64px;line-height:1;font-weight:800;letter-spacing:-0.045em;color:${S6.ink};white-space:nowrap;">${esc(v.amount)}</p>
        <p class="s6-p" style="margin:20px auto 0;max-width:420px;font-family:${FONT};font-size:16px;line-height:1.6;color:${S6.mute};">${rich(v.intro, ctx)}</p>
      </td></tr>`,
      `<tr><td class="px" bgcolor="${S6.paper}" style="background:${S6.paper};padding:30px 42px 10px;">
        <p class="s6-t" style="margin:0 0 6px;font-family:${FONT};font-size:18px;font-weight:700;color:${S6.ink};">${rich(v.summaryTitle, ctx)}</p>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${sum}</table>${gap(24)}
        ${s6Btn(v.cta, v.ctaUrl, S6.ink, S6.paper, { radius: 10 })}
      </td></tr>`,
      `<tr><td class="px" bgcolor="${S6.paper}" style="background:${S6.paper};padding:30px 42px 42px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr><td bgcolor="${S6.grey}" style="background:${S6.grey};border-radius:18px;padding:24px 22px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td valign="middle" style="padding-right:10px;"><p class="s6-t" style="margin:0 0 16px;font-family:${FONT};font-size:22px;line-height:1.25;font-weight:700;letter-spacing:-0.02em;color:${S6.ink};">${rich(v.promoTitle, ctx)}</p><a href="${href(v.promoUrl)}" style="font-family:${FONT};font-size:15px;font-weight:700;color:${GREEN};text-decoration:none;">${esc(v.promoCta)}&nbsp;&rarr;</a></td>
        <td width="140" valign="middle" align="right" class="s6-ic"><img class="s6-img" src="${art.url}" width="130" alt="${esc(art.alt)}" style="display:block;width:130px;max-width:100%;height:auto;border:0;margin:0 0 0 auto;"></td>
      </tr></table></td></tr></table></td></tr>`,
      `<tr><td class="px" align="center" bgcolor="#000000" style="background:#000000;padding:36px 32px 0;text-align:center;font-family:${FONT};">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 auto 18px;"><tr><td valign="middle"><img src="${LOGO}" width="30" height="30" alt="" style="display:block;border-radius:8px;"></td><td valign="middle" style="padding-left:10px;font-size:20px;font-weight:700;color:#ffffff;">Ooble</td></tr></table>
        <p style="margin:0;font-size:12.5px;line-height:1.7;color:#c9c5bc;">${COMPANY_LEGAL_NAME} · ${tr(COMPANY_ADDRESS.fr, COMPANY_ADDRESS.en)}<br>${tr("Inscrite auprès du CANAFE", "Registered with FINTRAC")} ${FINTRAC_MSB_NUMBER}</p>
        <p style="margin:12px 0 0;font-size:12.5px;line-height:1.7;color:#c9c5bc;"><a href="${href("/faq")}" style="color:#ffffff;text-decoration:underline;">${tr("Centre d'aide", "Help centre")}</a> · <a href="${href("/contact")}" style="color:#ffffff;text-decoration:underline;">${tr("Nous joindre", "Contact us")}</a> · <a href="${esc(ctx.unsubscribeUrl)}" style="color:#ffffff;text-decoration:underline;">${tr("Se désabonner", "Unsubscribe")}</a></p>
        <p class="s6-wm" style="margin:18px 0 -18px;font-size:150px;line-height:1;font-weight:800;letter-spacing:-0.06em;color:#26262a;white-space:nowrap;overflow:hidden;">Ooble</p>
      </td></tr>`,
    ].join("");
  },
};

const SERIE_6: CampaignTemplate[] = [coupon, journal, desk, suivi];


export const CAMPAIGN_TEMPLATES: CampaignTemplate[] = [
  ...SIGNATURE,
  accueil1, accueil2, accueil3,
  ...SERIE_6,
  ...SERIE_5, ...SERIE_4, ...SERIE_3,
  lancement, bienvenue, verifie, relanceKyc, offreBienvenue, relanceKyb, retour, premierAchat, guideInterac, vendre,
  reseaux, otc, entreprises, affiche, quoiDeNeuf, nouveaute, lettre, fondateur,
  faq, appli, securite, alerte, avis, conditions, evenement, sondage, fetes,
];

// ─── Variantes ──────────────────────────────────────────────
// Autres angles d'écriture pour un même modèle : seuls les textes changent, la mise en page reste.

const VARIANTS: Record<string, TemplateVariant[]> = {
  lancement: [
    { id: "court", label: "Court et direct", copy: {
      fr: { subject: "Vos USDC par Interac, en quelques minutes", preheader: "Ouvrez votre compte gratuit en moins d'une minute.", headline: "USDC ⇄ dollars.", highlight: "Par Interac, en minutes.", intro: "Un compte gratuit, une vérification unique, et vos USDC arrivent directement dans votre wallet." },
      en: { subject: "Your USDC by Interac, in minutes", preheader: "Open your free account in under a minute.", headline: "USDC ⇄ dollars.", highlight: "By Interac, in minutes.", intro: "A free account, a one-time verification, and your USDC land directly in your wallet." } } },
    { id: "confiance", label: "Axé confiance", copy: {
      fr: { subject: "Acheter des USDC au Canada, en toute confiance", preheader: "Entreprise canadienne, Interac, et votre argent ne reste jamais chez nous.", headline: "Des USDC,", highlight: "en toute confiance.", intro: "Ooble est une entreprise canadienne. Vous payez par Interac depuis votre propre compte bancaire, et vos USDC partent directement dans **votre** wallet : nous ne gardons jamais votre argent." },
      en: { subject: "Buying USDC in Canada, with confidence", preheader: "A Canadian company, Interac, and your money never stays with us.", headline: "USDC,", highlight: "with confidence.", intro: "Ooble is a Canadian company. You pay by Interac from your own bank account, and your USDC go straight to **your** wallet: we never hold your money." } } },
  ],
  bienvenue: [
    { id: "chaleureux", label: "Plus chaleureux", copy: {
      fr: { subject: "{{prenom}}, bienvenue dans la famille Ooble", preheader: "On est contents de vous compter parmi nous.", headline: "Ravi de vous accueillir, {{prenom}} !", intro: "Merci d'avoir choisi Ooble. Votre compte est prêt : il ne reste qu'à vérifier votre identité, une seule fois, et vous pourrez acheter vos premiers USDC." },
      en: { subject: "{{prenom}}, welcome to the Ooble family", preheader: "We're glad to have you with us.", headline: "So glad you're here, {{prenom}}!", intro: "Thanks for choosing Ooble. Your account is ready: just verify your identity, once, and you can buy your first USDC." } } },
    { id: "pratique", label: "Pratique", copy: {
      fr: { subject: "Votre compte Ooble est prêt : la suite en 3 étapes", preheader: "Vérification, premier ordre, virement Interac.", headline: "Votre compte est prêt.", intro: "Trois étapes vous séparent de vos premiers USDC. Comptez environ dix minutes, vérification comprise." },
      en: { subject: "Your Ooble account is ready: next, 3 steps", preheader: "Verification, first order, Interac transfer.", headline: "Your account is ready.", intro: "Three steps stand between you and your first USDC. Allow about ten minutes, verification included." } } },
  ],
  "offre-bienvenue": [
    { id: "verifies", label: "Clients déjà vérifiés", copy: {
      fr: {
        subject: "{{prenom}}, vos 2 prochains achats d'USDC à 1 % de frais",
        preheader: "Au lieu de 2 %. Votre compte est vérifié : c'est déjà appliqué.",
        headline: "{{prenom}}, on divise vos frais par deux.",
        intro: "Votre compte est vérifié : vos **deux prochains achats d'USDC** n'ont que 1 % de frais. La réduction est déjà appliquée, et vous voyez le taux exact avant de confirmer.",
        cta: "Acheter mes USDC",
        ctaUrl: "/app/acheter",
        stubs: ["Achat n° 1 | 1 % | Votre prochain achat", "Achat n° 2 | 1 % | Le suivant aussi"].join("\n"),
        stepsTitle: "C'est déjà prêt",
        steps: [
          "Choisissez votre montant | Le taux réduit est déjà affiché. Rien à saisir.",
          "Payez par Interac | Le virement part de votre banque, à votre nom.",
          "Recevez vos USDC | Sur BNB Chain, Polygon, Solana ou Avalanche.",
        ].join("\n"),
        closing: "La réduction vaut sur vos deux prochains achats. Ooble est inscrite auprès du CANAFE.",
      },
      en: {
        subject: "{{prenom}}, your next 2 USDC purchases at 1% in fees",
        preheader: "Instead of 2%. Your account is verified: it's already applied.",
        headline: "{{prenom}}, we're cutting your fees in half.",
        intro: "Your account is verified: your **next two USDC purchases** carry only 1% in fees. The discount is already applied, and you see the exact rate before you confirm.",
        cta: "Buy my USDC",
        ctaUrl: "/app/acheter",
        stubs: ["Purchase #1 | 1% | Your next purchase", "Purchase #2 | 1% | The next one too"].join("\n"),
        stepsTitle: "It's all set",
        steps: [
          "Choose your amount | The discounted rate is already shown. Nothing to enter.",
          "Pay by Interac | The transfer comes from your bank, in your name.",
          "Receive your USDC | On BNB Chain, Polygon, Solana or Avalanche.",
        ].join("\n"),
        closing: "The discount applies to your next two purchases. Ooble is registered with FINTRAC.",
      },
    } },
  ],
  "relance-kyc": [
    { id: "court", label: "Très court", copy: {
      fr: { subject: "{{prenom}}, deux minutes et c'est fait", preheader: "Une pièce d'identité et un selfie.", headline: "Deux minutes, et c'est fait.", intro: "Une pièce d'identité, un selfie, et votre compte est prêt pour votre premier achat de USDC." },
      en: { subject: "{{prenom}}, two minutes and you're done", preheader: "A photo ID and a selfie.", headline: "Two minutes, and you're done.", intro: "A photo ID, a selfie, and your account is ready for your first USDC purchase." } } },
    { id: "rassurant", label: "Rassurant", copy: {
      fr: { subject: "Pourquoi nous vérifions votre identité", preheader: "Une exigence de la loi canadienne, une seule fois, données chiffrées.", headline: "Pourquoi cette vérification ?", intro: "La loi canadienne demande à toute entreprise de services monétaires de vérifier l'identité de ses clients. Elle se fait une seule fois, et vos documents sont chiffrés." },
      en: { subject: "Why we verify your identity", preheader: "Required by Canadian law, once, with encrypted data.", headline: "Why this verification?", intro: "Canadian law requires every money services business to verify its clients' identity. It happens only once, and your documents are encrypted." } } },
  ],
  "relance-courte": [
    { id: "dernier", label: "Dernier rappel", copy: {
      fr: { subject: "Dernier rappel, {{prenom}}", preheader: "Votre compte vous attend toujours.", headline: "Dernier rappel, {{prenom}}.", intro: "Votre compte vous attend toujours : terminez votre vérification pour acheter ou vendre des USDC quand vous le voudrez." },
      en: { subject: "Last reminder, {{prenom}}", preheader: "Your account is still waiting.", headline: "Last reminder, {{prenom}}.", intro: "Your account is still waiting: finish your verification to buy or sell USDC whenever you like." } } },
  ],
  verifie: [
    { id: "premier-ordre", label: "Vers le premier ordre", copy: {
      fr: { subject: "{{prenom}}, vous pouvez passer votre premier ordre", preheader: "Taux garanti 15 minutes, paiement par Interac.", headline: "À vous de jouer, {{prenom}}.", intro: "Votre identité est vérifiée. Choisissez un montant, un réseau, et payez par Interac : le taux affiché est garanti 15 minutes." },
      en: { subject: "{{prenom}}, you can place your first order", preheader: "Rate locked for 15 minutes, pay by Interac.", headline: "Over to you, {{prenom}}.", intro: "Your identity is verified. Pick an amount and a network, then pay by Interac: the rate shown is locked for 15 minutes." } } },
  ],
  "premier-achat": [
    { id: "rapide", label: "Rapide", copy: {
      fr: { subject: "Vos premiers USDC en quelques minutes", preheader: "Le pas à pas, en une minute de lecture.", headline: "Vos premiers USDC,\nen quelques minutes.", intro: "Une minute de lecture, et vous saurez tout : du montant à l'arrivée des USDC dans votre wallet." },
      en: { subject: "Your first USDC in minutes", preheader: "The step by step, in a one-minute read.", headline: "Your first USDC,\nin minutes.", intro: "A one-minute read, and you'll know it all: from the amount to your USDC landing in your wallet." } } },
  ],
  retour: [
    { id: "nouveautes", label: "Axé nouveautés", copy: {
      fr: { subject: "{{prenom}}, Ooble passe à l'USDC", preheader: "4 blockchains, parrainage, codes promo : les nouveautés d'Ooble.", headline: "Du nouveau sur Ooble, {{prenom}}.", intro: "Depuis votre dernière visite : 4 blockchains, le parrainage, les codes promo et des guides vidéo. L'essentiel en trente secondes." },
      en: { subject: "{{prenom}}, Ooble now runs on USDC", preheader: "4 blockchains, referral, promo codes: what's new on Ooble.", headline: "What's new on Ooble, {{prenom}}.", intro: "Since your last visit: 4 blockchains, referral, promo codes and video guides. The essentials in thirty seconds." } } },
  ],
  vendre: [
    { id: "interac", label: "Axé Interac", copy: {
      fr: { subject: "Vos USDC deviennent un virement Interac", preheader: "Sur le courriel de votre compte, au nom de votre compte vérifié.", headline: "Vos USDC deviennent un virement Interac.", intro: "Envoyez vos USDC, recevez des dollars canadiens par Interac sur le courriel de votre compte, à partir de 100 $ par vente." },
      en: { subject: "Your USDC become an Interac e-Transfer", preheader: "To your account email, in the name of your verified account.", headline: "Your USDC become an Interac e-Transfer.", intro: "Send your USDC, receive Canadian dollars by Interac to your account email, from $100 per sale." } } },
    { id: "court", label: "Court", copy: {
      fr: { subject: "Vendre vos USDC, c'est simple", preheader: "À partir de 100 $, taux garanti 15 minutes.", headline: "Vendre vos USDC, c'est simple.", intro: "Taux garanti 15 minutes, dollars par Interac, à partir de 100 $." },
      en: { subject: "Selling your USDC is simple", preheader: "From $100, rate locked for 15 minutes.", headline: "Selling your USDC is simple.", intro: "Rate locked for 15 minutes, dollars by Interac, from $100." } } },
  ],
  otc: [
    { id: "entreprises", label: "Pour les sociétés", copy: {
      fr: { subject: "Desk OTC : vos gros volumes de USDC, au nom de la société", preheader: "Prix ferme, un interlocuteur, à partir de 10 000 $.", headline: "Vos gros volumes de USDC, au nom de votre société, à un prix ferme." },
      en: { subject: "OTC desk: your large USDC volumes, in your company's name", preheader: "Firm price, one contact, from $10,000.", headline: "Your large USDC volumes, in your company's name, at a firm price." } } },
  ],
  entreprises: [
    { id: "tresorerie", label: "Axé trésorerie", copy: {
      fr: { subject: "Gérez la trésorerie en USDC de votre société", preheader: "Achetez et vendez des USDC au nom de l'entreprise, par Interac.", headline: "La trésorerie en USDC de votre société, simplement." },
      en: { subject: "Manage your company's USDC treasury", preheader: "Buy and sell USDC in your company's name, by Interac.", headline: "Your company's USDC treasury, made simple." } } },
    { id: "fournisseurs", label: "Fournisseurs à l'étranger", copy: {
      fr: { subject: "Payez vos fournisseurs à l'étranger en USDC", preheader: "Sans attendre un virement international : en USDC, sur 4 blockchains.", headline: "Payez vos fournisseurs à l'étranger, sans attendre." },
      en: { subject: "Pay your suppliers abroad in USDC", preheader: "No waiting for an international wire: in USDC, on 4 blockchains.", headline: "Pay your suppliers abroad, without waiting." } } },
  ],
  reseaux: [
    { id: "nouveaux", label: "Quatre réseaux", copy: {
      fr: { subject: "Vos USDC sur 4 blockchains", preheader: "4 blockchains au choix, au moment de l'ordre.", badge: "Nouveau", headline: "4 blockchains,\nau choix." },
      en: { subject: "Your USDC on 4 blockchains", preheader: "4 blockchains to choose from, when you order.", badge: "New", headline: "4 blockchains,\nyour choice." } } },
  ],
  pourquoi: [
    { id: "court", label: "Court", copy: {
      fr: { subject: "Pourquoi nos clients choisissent Ooble", preheader: "Interac, dollars canadiens, taux garanti, vraie équipe.", headline: "Pourquoi\nOoble ?", intro: "Quatre raisons, une minute de lecture." },
      en: { subject: "Why our clients choose Ooble", preheader: "Interac, Canadian dollars, locked rate, a real team.", headline: "Why\nOoble?", intro: "Four reasons, a one-minute read." } } },
  ],
  merci: [
    { id: "parrainage", label: "Avec parrainage", copy: {
      fr: { subject: "Merci, {{prenom}} ! Et un meilleur taux pour vos proches", preheader: "Invitez un proche : vous y gagnez tous les deux.", intro: "Votre premier achat est terminé. Merci ! Si Ooble vous plaît, invitez un proche depuis Mon compte : il profite d'un meilleur taux, et vous aussi." },
      en: { subject: "Thank you, {{prenom}}! And a better rate for people you know", preheader: "Invite someone close: you both win.", intro: "Your first purchase is complete. Thank you! If you like Ooble, invite someone from My account: they get a better rate, and so do you." } } },
  ],
  securite: [
    { id: "court", label: "Rappel court", copy: {
      fr: { subject: "Rappel : Ooble ne vous demandera jamais vos codes", preheader: "Nos courriels viennent seulement de @ooble.ca.", intro: "Ni mot de passe, ni code reçu par courriel ou texto. Nos courriels viennent seulement de **@ooble.ca**." },
      en: { subject: "Reminder: Ooble will never ask for your codes", preheader: "Our emails only come from @ooble.ca.", intro: "No password, no code received by email or text. Our emails only come from **@ooble.ca**." } } },
  ],
  mobile: [
    { id: "ecran", label: "Écran d'accueil", copy: {
      fr: { subject: "Ooble, toujours dans votre poche", preheader: "Ajoutez Ooble à votre écran d'accueil en 10 secondes.", headline: "Toujours\ndans votre poche.", intro: "Ajoutez Ooble à votre écran d'accueil : l'ordre, le virement Interac et le suivi, d'un geste." },
      en: { subject: "Ooble, always in your pocket", preheader: "Add Ooble to your home screen in 10 seconds.", headline: "Always\nin your pocket.", intro: "Add Ooble to your home screen: the order, the Interac transfer and the tracking, in one tap." } } },
  ],
  affiche: [
    { id: "vendre", label: "Côté vente", copy: {
      fr: { subject: "Vendez vos USDC. Recevez des dollars.", preheader: "Par Interac, à partir de 100 $.", headline: "Vendez.\nRecevez\ndes dollars.", intro: "Vos USDC deviennent des dollars canadiens par Interac, à partir de 100 $.", cta: "Vendre des USDC", ctaUrl: "/app/vendre" },
      en: { subject: "Sell your USDC. Get dollars.", preheader: "By Interac, from $100.", headline: "Sell.\nGet\ndollars.", intro: "Your USDC become Canadian dollars by Interac, from $100.", cta: "Sell USDC", ctaUrl: "/app/vendre" } } },
  ],
  parrainage: [
    { id: "court", label: "Court", copy: {
      fr: { subject: "Votre lien d'invitation Ooble est prêt", preheader: "Un meilleur taux pour vous deux.", headline: "Votre lien d'invitation\nest prêt.", intro: "Partagez-le : un meilleur taux pour votre proche, puis pour vous." },
      en: { subject: "Your Ooble invite link is ready", preheader: "A better rate for you both.", headline: "Your invite link\nis ready.", intro: "Share it: a better rate for them, then for you." } } },
  ],
  "code-promo": [
    { id: "dernier-jour", label: "Dernier jour", copy: {
      fr: { subject: "Dernier jour pour votre code, {{prenom}}", preheader: "Votre taux amélioré expire ce soir.", headline: "Dernier jour\npour votre code." },
      en: { subject: "Last day for your code, {{prenom}}", preheader: "Your improved rate expires tonight.", headline: "Last day\nfor your code." } } },
  ],
  reactivation: [
    { id: "nouveautes", label: "Avec nouveautés", copy: {
      fr: { subject: "{{prenom}}, Ooble a changé depuis votre dernière visite", preheader: "4 blockchains, parrainage, codes promo.", message: "Ça fait un moment ! Depuis votre dernière visite, Ooble est passé à l'USDC, sur 4 blockchains (BNB Chain, Polygon, Solana et Avalanche), avec le parrainage et les codes promo.\n\nVotre compte est toujours actif : vous pouvez acheter ou vendre des USDC quand vous voulez, avec un taux garanti 15 minutes.\n\nUne question ou une suggestion ? Répondez simplement à ce courriel." },
      en: { subject: "{{prenom}}, Ooble has changed since your last visit", preheader: "4 blockchains, referral, promo codes.", message: "It's been a while! Since your last visit, Ooble moved to USDC, on 4 blockchains (BNB Chain, Polygon, Solana and Avalanche), with referral and promo codes.\n\nYour account is still active: you can buy or sell USDC whenever you like, with a rate locked for 15 minutes.\n\nA question or a suggestion? Just reply to this email." } } },
  ],
};
for (const t of CAMPAIGN_TEMPLATES) if (VARIANTS[t.id]) t.variants = VARIANTS[t.id];

// ─── Mises en page ─────────────────────────────────────────
// Huit façons de présenter le même texte. « modele » garde le dessin d'origine du modèle.
// Le choix voyage dans les textes du courriel (clé __layout), donc l'aperçu, le test et l'envoi
// utilisent toujours la même mise en page.

export type DesignId = "editorial" | "nuit" | "promo" | "etapes" | "lettre" | "recu" | "magazine" | "vitrine";
export type LayoutId = "modele" | DesignId;
export const LAYOUT_KEY = "__layout";

export const DESIGNS: { id: DesignId; name: string; desc: string; tint: string }[] = [
  { id: "editorial", name: "Éditorial", desc: "Grande image, chapeau et titre fort. Le plus passe-partout.", tint: "#e7f3ee" },
  { id: "nuit", name: "Nuit", desc: "En-tête sombre, titre en très grand, l'image dessous.", tint: "#14110f" },
  { id: "promo", name: "Promo", desc: "Bandeau vert, titre blanc, bouton au centre.", tint: "#0f5c45" },
  { id: "etapes", name: "Étapes", desc: "L'image, puis la liste en étapes numérotées.", tint: "#eef2f0" },
  { id: "lettre", name: "Lettre", desc: "Sans cadre, signée. Pour parler simplement.", tint: "#f6f1e7" },
  { id: "recu", name: "Reçu", desc: "L'image en tête, le titre en grand, la liste en lignes.", tint: "#f0f0ed" },
  { id: "magazine", name: "Magazine", desc: "Bandeau doré, titre immense, première phrase en exergue.", tint: "#ffc94d" },
  { id: "vitrine", name: "Vitrine", desc: "Une tuile de couleur qui annonce la nouveauté.", tint: "#ffd2c4" },
];

interface DesignVars {
  eyebrow: string;
  headline: string;
  paragraphs: string[];
  listTitle: string;
  items: string[][];
  cta?: { label: string; url: string };
  image?: ResolvedImage;
  imageLink: string;
  signature: string;
}

const TEXT_KEYS = ["intro", "message", "why", "note", "tip", "todo", "small"];
const EYEBROW_KEYS = ["badge", "eyebrow", "label", "kicker", "tagline"];
const CATEGORY_EN: Record<string, string> = { Lancement: "Launch", "Éducation": "Learn", Relance: "Reminder", Infolettre: "Newsletter", Offre: "Offer", Annonce: "News", "Sécurité": "Security", Saison: "Season" };

function designVars(t: CampaignTemplate, v: TemplateValues, ctx: RenderCtx): DesignVars {
  const val = (k: string) => (v[k] ?? "").trim();
  const keys = new Set(t.fields.map((x) => x.key));
  const eyebrowKey = EYEBROW_KEYS.find((k) => keys.has(k) && val(k));
  const listField = t.fields.find((x) => x.kind === "lines" && val(x.key));
  const imgField = t.fields.find((x) => x.kind === "image" && val(x.key));
  const head = rich(val("headline").replace(/\n+/g, " "), ctx);
  const accent = val("highlight") ? ` <span style="color:${K.forest};">${rich(val("highlight"), ctx)}</span>` : "";
  const titleKey = ["stepsTitle", "whyTitle"].find((k) => keys.has(k) && val(k));
  return {
    eyebrow: eyebrowKey ? esc(vars(val(eyebrowKey), ctx)) : esc(L === "en" ? CATEGORY_EN[t.category] ?? t.category : t.category),
    headline: (head || esc(t.name)) + accent,
    paragraphs: TEXT_KEYS.filter((k) => keys.has(k)).flatMap((k) => paragraphs(val(k))).map((p) => rich(p, ctx)),
    listTitle: titleKey ? esc(vars(val(titleKey), ctx)) : "",
    items: listField ? lines(val(listField.key)).map((cells) => cells.map((c) => rich(c, ctx))) : [],
    cta: val("cta") ? { label: vars(val("cta"), ctx), url: val("ctaUrl") } : undefined,
    image: imgField ? image(val(imgField.key)) : undefined,
    imageLink: imgField ? (val(imgField.key).startsWith("guide:") ? guideUrlFor(val(imgField.key)) : val("ctaUrl")) : val("ctaUrl"),
    signature: keys.has("signature") && val("signature") ? esc(vars(val("signature"), ctx)) : tr("L'équipe Ooble", "The Ooble team"),
  };
}

const dP = (html: string, color: string = K.body, size = 16) =>
  `<p style="margin:0 0 16px;font-family:${FONT};font-size:${size}px;line-height:1.7;color:${color};">${html}</p>`;
const dEyebrow = (text: string, color: string, align = "left") =>
  `<p style="margin:0;text-align:${align};font-family:${FONT};font-size:11.5px;font-weight:600;letter-spacing:0.18em;text-transform:uppercase;color:${color};">${text}</p>`;
const dTitle = (html: string, color: string, size: number, align = "left", weight = 700) =>
  `<h1 class="h1" style="margin:14px 0 0;text-align:${align};font-family:${FONT};font-size:${size}px;line-height:1.08;font-weight:${weight};letter-spacing:-0.04em;color:${color};">${html}</h1>`;
const dImg = (d: DesignVars, width: number, radius = 20) => (d.image ? picture(d.image, d.imageLink, width, { radius }) : "");
const dCta = (d: DesignVars, bg: string, fg: string, opts: { block?: boolean } = {}) =>
  d.cta ? btn(d.cta.label, d.cta.url, bg, fg, { radius: 12, ...opts }) : "";
const dCenter = (inner: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:0 auto;"><tr><td>${inner}</td></tr></table>`;

function dList(d: DesignVars, color: string): string {
  if (!d.items.length) return "";
  const rows = d.items.map(([title, ...rest]) => {
    const desc = rest.filter(Boolean).join(" · ");
    return `<tr><td width="22" valign="top" style="padding:0 0 12px;font-family:${FONT};font-size:16px;line-height:1.6;color:${color};font-weight:700;">&bull;</td>
<td valign="top" style="padding:0 0 12px 6px;font-family:${FONT};font-size:15.5px;line-height:1.6;color:${K.body};">${desc ? `<strong style="color:${K.ink};font-weight:600;">${title}</strong> — ${desc}` : title}</td></tr>`;
  }).join("");
  return `${d.listTitle ? `<p style="margin:6px 0 12px;font-family:${FONT};font-size:17px;font-weight:600;color:${K.ink};">${d.listTitle}</p>` : ""}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 8px;">${rows}</table>`;
}

const FOOT = (ctx: RenderCtx, dark = false) => footer(ctx, dark
  ? { bg: "#14110f", color: "rgba(255,255,255,0.55)", link: "#ffffff", top: "rgba(255,255,255,0.08)" }
  : { bg: "#ffffff", color: K.mute, link: K.ink, top: K.line });

const DESIGN_RENDER: Record<DesignId, (d: DesignVars, ctx: RenderCtx) => { rows: string; card: string }> = {
  // Grande image, chapeau vert, titre fort, corps posé.
  editorial: (d, ctx) => ({ card: "#ffffff", rows: [
    P("32px 40px 0", brand(K.ink)),
    d.image ? P("26px 40px 0", dImg(d, 520)) : "",
    P("34px 44px 0", dEyebrow(d.eyebrow, K.forest) + dTitle(d.headline, K.ink, 36) + gap(22) + d.paragraphs.map((p) => dP(p)).join("") + dList(d, K.forest)),
    P("16px 44px 44px", dCta(d, K.ink, "#ffffff")),
    FOOT(ctx),
  ].join("") }),
  // En-tête sombre, titre très grand, l'image posée dessous.
  nuit: (d, ctx) => ({ card: "#ffffff", rows: [
    P(`36px 40px ${d.image ? "32px" : "46px"}`, brand("#ffffff") + gap(34) + dEyebrow(d.eyebrow, K.sage) + dTitle(d.headline, "#ffffff", 42) + (d.image ? gap(30) + dImg(d, 520, 16) : ""), "background:#14110f;"),
    P("36px 44px 0", d.paragraphs.map((p) => dP(p)).join("") + dList(d, K.forest)),
    P("12px 44px 44px", dCta(d, K.forest, "#ffffff")),
    FOOT(ctx),
  ].join("") }),
  // Bandeau vert, titre blanc immense centré, l'image à cheval, bouton centré.
  promo: (d, ctx) => ({ card: "#ffffff", rows: [
    P(`46px 44px ${d.image ? "34px" : "48px"}`, dEyebrow(d.eyebrow, K.sun, "center") + dTitle(d.headline, "#ffffff", 40, "center"), `background:${K.forest};text-align:center;`),
    d.image ? P("0 28px", dImg(d, 544, 18), `background:${K.forest};background-image:linear-gradient(${K.forest} 50%,#ffffff 50%);`) : "",
    P("34px 44px 0", d.paragraphs.map((p) => dP(p)).join("") + dList(d, K.forest)),
    P("14px 44px 46px", d.cta ? dCenter(dCta(d, K.ink, "#ffffff")) : ""),
    FOOT(ctx),
  ].join("") }),
  // L'image, puis la liste en étapes numérotées dans des cartes.
  etapes: (d, ctx) => {
    const steps = d.items.length ? d.items : d.paragraphs.slice(1).map((p) => [p]);
    const intro = d.items.length ? d.paragraphs : d.paragraphs.slice(0, 1);
    const cards = steps.map(([title, ...rest], i) => {
      const desc = rest.filter(Boolean).join(" · ");
      return `<tr><td style="padding:0 0 10px;">${box(numbered(String(i + 1), title, desc, { dotBg: K.forest, dotFg: "#ffffff", square: true, size: 38 }), K.cream, { pad: "18px 18px", radius: 16 })}</td></tr>`;
    }).join("");
    return { card: "#ffffff", rows: [
      P("36px 40px 0", brand(K.ink) + dTitle(d.headline, K.ink, 34).replace("margin:14px 0 0", "margin:28px 0 0")),
      P("18px 40px 0", intro.map((p) => dP(p)).join("")),
      d.image ? P("4px 40px 26px", dImg(d, 520)) : "",
      steps.length ? P("0 40px 0", `${d.listTitle ? `<p style="margin:0 0 14px;font-family:${FONT};font-size:17px;font-weight:600;color:${K.ink};">${d.listTitle}</p>` : ""}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${cards}</table>`) : "",
      P("18px 40px 44px", dCta(d, K.forest, "#ffffff")),
      FOOT(ctx),
    ].join("") };
  },
  // Une lettre signée, sans cadre ; la photo au milieu, comme jointe au courrier.
  lettre: (d, ctx) => ({ card: K.cream, rows: [
    P("46px 44px 0", brand(K.ink)),
    P("30px 44px 0", `<h1 class="h1" style="margin:0;font-family:${FONT};font-size:28px;line-height:1.3;font-weight:500;letter-spacing:-0.02em;color:${K.ink};">${d.headline}</h1>`),
    P("24px 44px 0", dP(esc(tr("Bonjour", "Hi")) + (ctx.prenom.trim() ? ` ${esc(ctx.prenom.trim())}` : "") + ",") + d.paragraphs.slice(0, 1).map((p) => dP(p)).join("")),
    d.image ? P("8px 44px 26px", dImg(d, 512, 18)) : "",
    P("0 44px 0", d.paragraphs.slice(1).map((p) => dP(p)).join("") + dList(d, K.forest)
      + (d.cta ? `<p style="margin:20px 0 0;font-family:${FONT};font-size:16px;"><a href="${href(d.cta.url)}" style="color:${K.ink};text-decoration:underline;text-underline-offset:4px;">${esc(d.cta.label)} &rarr;</a></p>` : "")
      + `<p style="margin:30px 0 44px;font-family:${FONT};font-size:16px;line-height:1.7;color:${K.body};">${tr("À bientôt,", "Talk soon,")}<br><span style="color:${K.ink};font-weight:500;">${d.signature}</span></p>`),
    FOOT(ctx),
  ].join("") }),
  // Comme un reçu : l'image en tête, le titre centré, la liste en lignes.
  recu: (d, ctx) => ({ card: "#ffffff", rows: [
    d.image ? P("28px 28px 0", dImg(d, 544, 20)) : "",
    P("30px 44px 0", dCenter(brand(K.ink))),
    P("22px 44px 0", dEyebrow(d.eyebrow, K.mute, "center") + dTitle(d.headline, K.ink, 34, "center")),
    P("26px 44px 0", `<div style="border-top:1px dashed #d8d2c6;"></div>`),
    d.items.length ? P("4px 44px 0", `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${d.items.map(([a, ...rest]) => `<tr><td style="padding:13px 0;border-bottom:1px solid ${K.line};font-family:${FONT};font-size:14px;color:${K.mute};">${a}</td><td align="right" style="padding:13px 0 13px 12px;border-bottom:1px solid ${K.line};font-family:${FONT};font-size:14.5px;font-weight:500;color:${K.ink};">${rest.filter(Boolean).join(" · ")}</td></tr>`).join("")}</table>`) : "",
    P("24px 44px 0", d.paragraphs.map((p) => dP(p, K.body, 15)).join("")),
    P("10px 44px 44px", d.cta ? dCenter(dCta(d, K.ink, "#ffffff")) : ""),
    FOOT(ctx),
  ].join("") }),
  // Bandeau doré, titre immense, image pleine largeur, première phrase en exergue.
  magazine: (d, ctx) => ({ card: "#ffffff", rows: [
    P("36px 40px 42px", brand("#1a1408", d.eyebrow, "rgba(26,20,8,0.6)", "font-weight:600;letter-spacing:0.2em;text-transform:uppercase;font-size:10.5px;") + dTitle(d.headline, "#1a1408", 44, "left", 800).replace("margin:14px 0 0", "margin:28px 0 0"), `background:${K.sun};`),
    d.image ? P("28px 28px 0", dImg(d, 544, 20)) : "",
    P("36px 44px 0", d.paragraphs.slice(0, 1).map((p) => dP(p, K.ink, 19)).join("") + d.paragraphs.slice(1).map((p) => dP(p)).join("") + dList(d, "#c79a1e")),
    P("18px 44px 44px", dCta(d, K.ink, "#ffffff")),
    FOOT(ctx),
  ].join("") }),
  // Une grande tuile de couleur : l'image dedans, le message centré dessous.
  vitrine: (d, ctx) => ({ card: "#ffffff", rows: [
    P("32px 36px 0", brand(K.ink)),
    P("22px 36px 0", `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${K.peach}" style="background:${K.peach};border-radius:24px;">
${d.image ? `<tr><td style="padding:22px 22px 0;">${dImg(d, 484, 16)}</td></tr>` : ""}
<tr><td align="center" style="padding:${d.image ? "28px" : "48px"} 30px 42px;">${dEyebrow(d.eyebrow, K.coralDeep, "center")}${dTitle(d.headline, "#1a1408", 34, "center")}</td></tr></table>`),
    P("30px 44px 0", d.paragraphs.map((p) => dP(p)).join("") + dList(d, K.coralDeep)),
    P("16px 44px 44px", dCta(d, K.ink, "#ffffff")),
    FOOT(ctx),
  ].join("") }),
};

/** Le modèle choisi, rendu dans l'une des huit mises en page (ou null pour garder son dessin). */
function renderDesign(t: CampaignTemplate, v: TemplateValues, ctx: RenderCtx): { rows: string; card: string } | null {
  const id = (v[LAYOUT_KEY] ?? "").trim() as LayoutId;
  if (!id || id === "modele" || !DESIGN_RENDER[id as DesignId]) return null;
  return DESIGN_RENDER[id as DesignId](designVars(t, v, ctx), ctx);
}

export function getTemplate(id: string): CampaignTemplate {
  return CAMPAIGN_TEMPLATES.find((t) => t.id === id) ?? CAMPAIGN_TEMPLATES[0];
}

/** Textes par défaut d'un modèle dans une langue. */
export function defaultsFor(id: string, lang: EmailLang): TemplateValues {
  return { ...getTemplate(id).copy[lang] };
}

/** Textes d'une variante (les textes par défaut, remplacés par ceux de la variante). */
export function variantValues(id: string, variantId: string | null, lang: EmailLang): TemplateValues {
  const v = variantId ? getTemplate(id).variants?.find((x) => x.id === variantId) : undefined;
  return { ...getTemplate(id).copy[lang], ...(v?.copy[lang] ?? {}) };
}

/** Courriel complet prêt à envoyer. */
export function renderTemplate(id: string, values: TemplateValues, ctx: RenderCtx): { subject: string; html: string; text: string } {
  const t = getTemplate(id);
  const previous = L;
  L = ctx.lang;
  try {
    const v = { ...t.copy[ctx.lang], ...values };
    const design = renderDesign(t, v, ctx);
    const html = design
      ? documentHtml(plainText(v.preheader ?? "", ctx), design.card, design.rows)
      : documentHtml(plainText(v.preheader ?? "", ctx), t.cardBg ?? "#ffffff", t.body(v, ctx));
    return { subject: plainText(v.subject ?? "", ctx), html, text: htmlToText(html) };
  } finally {
    L = previous;
  }
}

/** Version texte (clients sans HTML, filtres anti-pourriel). */
export function htmlToText(html: string): string {
  return html
    .replace(/<head[\s\S]*?<\/head>/i, "")
    .replace(/<div style="display:none[\s\S]*?<\/div>/i, "")
    .replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_m, url: string, label: string) => {
      const l = label.replace(/<[^>]+>/g, "").trim();
      return l ? `${l} (${url.replace(/^mailto:/, "").replace(/&amp;/g, "&")})` : "";
    })
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|h1|h2|tr|table)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#\d+;|&\w+;/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n\s*(\n\s*)+/g, "\n\n")
    .split("\n").map((l) => l.trim()).join("\n")
    .trim();
}
