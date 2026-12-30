/**
 * Vidéos prêtes pour les réseaux (TikTok, Instagram, Facebook) : 15 secondes, avec leur miniature.
 * Fichiers dans public/marketing/videos/ : <nom>.mp4, <nom>.png (miniature) et <nom>-apercu.jpg (aperçu léger).
 * Seules les vidéos qui ont une miniature sont listées.
 */

export type VideoFormat = "9x16" | "16x9";
export type VideoLang = "fr" | "en";

export interface MarketingVideoFile {
  lang: VideoLang;
  format: VideoFormat;
  name: string;
  /** Taille de la vidéo, en octets. */
  size: number;
  seconds: number;
}

export interface MarketingVideo {
  /** 0 : le teaser. */
  ep: number;
  serie: "Lancement" | "Série 2" | "Série 3";
  title: string;
  files: MarketingVideoFile[];
}

export const VIDEO_BASE = "/marketing/videos";
export const videoUrl = (f: MarketingVideoFile) => `${VIDEO_BASE}/${f.name}.mp4`;
export const thumbUrl = (f: MarketingVideoFile) => `${VIDEO_BASE}/${f.name}.png`;
export const previewUrl = (f: MarketingVideoFile) => `${VIDEO_BASE}/${f.name}-apercu.jpg`;

export const MARKETING_VIDEOS: MarketingVideo[] = [
  { ep: 0, serie: "Lancement", title: "C'est ouvert", files: [
      { lang: "fr", format: "16x9", name: "teaser-fr-16x9", size: 1790122, seconds: 19.5 },
      { lang: "fr", format: "9x16", name: "teaser-fr-9x16", size: 1983247, seconds: 19.5 },
      { lang: "en", format: "16x9", name: "teaser-en-16x9", size: 1778039, seconds: 19.5 },
      { lang: "en", format: "9x16", name: "teaser-en-9x16", size: 1925636, seconds: 19.5 },
    ] },
  { ep: 1, serie: "Lancement", title: "Ton argent dort ?", files: [
      { lang: "fr", format: "9x16", name: "ep01-fr-9x16", size: 1542155, seconds: 15.0 },
      { lang: "en", format: "9x16", name: "ep01-en-9x16", size: 1541483, seconds: 15.0 },
    ] },
  { ep: 2, serie: "Lancement", title: "Des USDC en 3 étapes", files: [
      { lang: "fr", format: "9x16", name: "ep02-fr-9x16", size: 1604835, seconds: 15.0 },
      { lang: "en", format: "9x16", name: "ep02-en-9x16", size: 1546950, seconds: 15.0 },
    ] },
  { ep: 3, serie: "Lancement", title: "Quel réseau ?", files: [
      { lang: "fr", format: "9x16", name: "ep03-fr-9x16", size: 1631716, seconds: 15.0 },
      { lang: "en", format: "9x16", name: "ep03-en-9x16", size: 1641930, seconds: 15.0 },
    ] },
  { ep: 4, serie: "Lancement", title: "USDC → dollars", files: [
      { lang: "fr", format: "9x16", name: "ep04-fr-9x16", size: 1409443, seconds: 15.0 },
      { lang: "en", format: "9x16", name: "ep04-en-9x16", size: 1374108, seconds: 15.0 },
    ] },
  { ep: 5, serie: "Lancement", title: "L'erreur qui coûte cher", files: [
      { lang: "fr", format: "9x16", name: "ep05-fr-9x16", size: 1518218, seconds: 15.0 },
      { lang: "en", format: "9x16", name: "ep05-en-9x16", size: 1536597, seconds: 15.0 },
    ] },
  { ep: 6, serie: "Série 2", title: "C'est quoi l'USDC ?", files: [
      { lang: "fr", format: "9x16", name: "ep06-fr-9x16", size: 1354103, seconds: 15.0 },
      { lang: "en", format: "9x16", name: "ep06-en-9x16", size: 1330031, seconds: 15.0 },
    ] },
  { ep: 7, serie: "Série 2", title: "Vérifié en 5 min", files: [
      { lang: "fr", format: "9x16", name: "ep07-fr-9x16", size: 1383127, seconds: 15.0 },
      { lang: "en", format: "9x16", name: "ep07-en-9x16", size: 1330349, seconds: 15.0 },
    ] },
  { ep: 8, serie: "Série 2", title: "Ooble, c'est sérieux ?", files: [
      { lang: "fr", format: "9x16", name: "ep08-fr-9x16", size: 1462747, seconds: 15.0 },
      { lang: "en", format: "9x16", name: "ep08-en-9x16", size: 1423772, seconds: 15.0 },
    ] },
  { ep: 9, serie: "Série 2", title: "Ta phrase secrète", files: [
      { lang: "fr", format: "9x16", name: "ep09-fr-9x16", size: 1259618, seconds: 15.0 },
      { lang: "en", format: "9x16", name: "ep09-en-9x16", size: 1246506, seconds: 15.0 },
    ] },
  { ep: 10, serie: "Série 2", title: "Arnaque : 3 signes", files: [
      { lang: "fr", format: "9x16", name: "ep10-fr-9x16", size: 1278219, seconds: 15.0 },
      { lang: "en", format: "9x16", name: "ep10-en-9x16", size: 1262709, seconds: 15.0 },
    ] },
  { ep: 11, serie: "Série 2", title: "Combien je reçois ?", files: [
      { lang: "fr", format: "9x16", name: "ep11-fr-9x16", size: 1200850, seconds: 15.0 },
      { lang: "en", format: "9x16", name: "ep11-en-9x16", size: 1171473, seconds: 15.0 },
    ] },
  { ep: 12, serie: "Série 2", title: "Où est ma commande ?", files: [
      { lang: "fr", format: "9x16", name: "ep12-fr-9x16", size: 1289743, seconds: 15.0 },
      { lang: "en", format: "9x16", name: "ep12-en-9x16", size: 1268264, seconds: 15.0 },
    ] },
  { ep: 13, serie: "Série 2", title: "Un gros montant ?", files: [
      { lang: "fr", format: "9x16", name: "ep13-fr-9x16", size: 1220322, seconds: 15.0 },
      { lang: "en", format: "9x16", name: "ep13-en-9x16", size: 1168834, seconds: 15.0 },
    ] },
  { ep: 14, serie: "Série 2", title: "Une lettre de travers ?", files: [
      { lang: "fr", format: "9x16", name: "ep14-fr-9x16", size: 1304682, seconds: 15.0 },
      { lang: "en", format: "9x16", name: "ep14-en-9x16", size: 1310840, seconds: 15.0 },
    ] },
  { ep: 15, serie: "Série 2", title: "Une question ?", files: [
      { lang: "fr", format: "9x16", name: "ep15-fr-9x16", size: 1167411, seconds: 15.0 },
      { lang: "en", format: "9x16", name: "ep15-en-9x16", size: 1151324, seconds: 15.0 },
    ] },
  { ep: 16, serie: "Série 3", title: "Acheter des USDC au Canada", files: [
      { lang: "fr", format: "16x9", name: "ep16-fr-16x9", size: 1295491, seconds: 15.0 },
      { lang: "fr", format: "9x16", name: "ep16-fr-9x16", size: 1270735, seconds: 15.0 },
      { lang: "en", format: "16x9", name: "ep16-en-16x9", size: 1281521, seconds: 15.0 },
      { lang: "en", format: "9x16", name: "ep16-en-9x16", size: 1274659, seconds: 15.0 },
    ] },
  { ep: 17, serie: "Série 3", title: "Payer par Interac", files: [
      { lang: "fr", format: "16x9", name: "ep17-fr-16x9", size: 1079607, seconds: 15.0 },
      { lang: "fr", format: "9x16", name: "ep17-fr-9x16", size: 1092055, seconds: 15.0 },
      { lang: "en", format: "16x9", name: "ep17-en-16x9", size: 1069643, seconds: 15.0 },
      { lang: "en", format: "9x16", name: "ep17-en-9x16", size: 1071260, seconds: 15.0 },
    ] },
  { ep: 18, serie: "Série 3", title: "Acheter au Québec", files: [
      { lang: "fr", format: "16x9", name: "ep18-fr-16x9", size: 1073106, seconds: 15.0 },
      { lang: "fr", format: "9x16", name: "ep18-fr-9x16", size: 1137177, seconds: 15.0 },
      { lang: "en", format: "16x9", name: "ep18-en-16x9", size: 1075915, seconds: 15.0 },
      { lang: "en", format: "9x16", name: "ep18-en-9x16", size: 1126790, seconds: 15.0 },
    ] },
  { ep: 19, serie: "Série 3", title: "1000 USDC, combien ?", files: [
      { lang: "fr", format: "16x9", name: "ep19-fr-16x9", size: 1099475, seconds: 15.0 },
      { lang: "fr", format: "9x16", name: "ep19-fr-9x16", size: 1139320, seconds: 15.0 },
      { lang: "en", format: "16x9", name: "ep19-en-16x9", size: 1115109, seconds: 15.0 },
      { lang: "en", format: "9x16", name: "ep19-en-9x16", size: 1143557, seconds: 15.0 },
    ] },
  { ep: 20, serie: "Série 3", title: "USDC ou USDT ?", files: [
      { lang: "fr", format: "16x9", name: "ep20-fr-16x9", size: 1001115, seconds: 15.0 },
      { lang: "fr", format: "9x16", name: "ep20-fr-9x16", size: 999645, seconds: 15.0 },
      { lang: "en", format: "16x9", name: "ep20-en-16x9", size: 993169, seconds: 15.0 },
      { lang: "en", format: "9x16", name: "ep20-en-9x16", size: 993445, seconds: 15.0 },
    ] },
  { ep: 21, serie: "Série 3", title: "Quel réseau ?", files: [
      { lang: "fr", format: "16x9", name: "ep21-fr-16x9", size: 1129127, seconds: 15.0 },
      { lang: "fr", format: "9x16", name: "ep21-fr-9x16", size: 1139873, seconds: 15.0 },
      { lang: "en", format: "16x9", name: "ep21-en-16x9", size: 1141718, seconds: 15.0 },
      { lang: "en", format: "9x16", name: "ep21-en-9x16", size: 1148772, seconds: 15.0 },
    ] },
  { ep: 22, serie: "Série 3", title: "USDC sur Solana", files: [
      { lang: "fr", format: "16x9", name: "ep22-fr-16x9", size: 1154295, seconds: 15.0 },
      { lang: "fr", format: "9x16", name: "ep22-fr-9x16", size: 1156583, seconds: 15.0 },
      { lang: "en", format: "16x9", name: "ep22-en-16x9", size: 1153219, seconds: 15.0 },
      { lang: "en", format: "9x16", name: "ep22-en-9x16", size: 1146718, seconds: 15.0 },
    ] },
  { ep: 23, serie: "Série 3", title: "USDC sur Polygon", files: [
      { lang: "fr", format: "16x9", name: "ep23-fr-16x9", size: 1060678, seconds: 15.0 },
      { lang: "fr", format: "9x16", name: "ep23-fr-9x16", size: 1068331, seconds: 15.0 },
      { lang: "en", format: "16x9", name: "ep23-en-16x9", size: 1065616, seconds: 15.0 },
      { lang: "en", format: "9x16", name: "ep23-en-9x16", size: 1061548, seconds: 15.0 },
    ] },
  { ep: 24, serie: "Série 3", title: "USDC BEP20 (BNB Chain)", files: [
      { lang: "fr", format: "16x9", name: "ep24-fr-16x9", size: 1080005, seconds: 15.0 },
      { lang: "fr", format: "9x16", name: "ep24-fr-9x16", size: 1062625, seconds: 15.0 },
      { lang: "en", format: "16x9", name: "ep24-en-16x9", size: 1067663, seconds: 15.0 },
      { lang: "en", format: "9x16", name: "ep24-en-9x16", size: 1051985, seconds: 15.0 },
    ] },
  { ep: 25, serie: "Série 3", title: "USDC sur Avalanche", files: [
      { lang: "fr", format: "16x9", name: "ep25-fr-16x9", size: 1040030, seconds: 15.0 },
      { lang: "fr", format: "9x16", name: "ep25-fr-9x16", size: 1040182, seconds: 15.0 },
      { lang: "en", format: "16x9", name: "ep25-en-16x9", size: 1045053, seconds: 15.0 },
      { lang: "en", format: "9x16", name: "ep25-en-9x16", size: 1052592, seconds: 15.0 },
    ] },
  { ep: 26, serie: "Série 3", title: "USDC → dollars", files: [
      { lang: "fr", format: "16x9", name: "ep26-fr-16x9", size: 1162910, seconds: 15.0 },
      { lang: "fr", format: "9x16", name: "ep26-fr-9x16", size: 1154272, seconds: 15.0 },
      { lang: "en", format: "16x9", name: "ep26-en-16x9", size: 1137740, seconds: 15.0 },
      { lang: "en", format: "9x16", name: "ep26-en-9x16", size: 1145453, seconds: 15.0 },
    ] },
  { ep: 27, serie: "Série 3", title: "C'est légal ?", files: [
      { lang: "fr", format: "16x9", name: "ep27-fr-16x9", size: 1133660, seconds: 15.0 },
      { lang: "fr", format: "9x16", name: "ep27-fr-9x16", size: 1162338, seconds: 15.0 },
      { lang: "en", format: "16x9", name: "ep27-en-16x9", size: 1101329, seconds: 15.0 },
      { lang: "en", format: "9x16", name: "ep27-en-9x16", size: 1130309, seconds: 15.0 },
    ] },
  { ep: 28, serie: "Série 3", title: "Les 5 arnaques", files: [
      { lang: "fr", format: "16x9", name: "ep28-fr-16x9", size: 1048287, seconds: 15.0 },
      { lang: "fr", format: "9x16", name: "ep28-fr-9x16", size: 1061861, seconds: 15.0 },
      { lang: "en", format: "16x9", name: "ep28-en-16x9", size: 1047499, seconds: 15.0 },
      { lang: "en", format: "9x16", name: "ep28-en-9x16", size: 1037045, seconds: 15.0 },
    ] },
  { ep: 29, serie: "Série 3", title: "Adresse piégée ?", files: [
      { lang: "fr", format: "16x9", name: "ep29-fr-16x9", size: 1080523, seconds: 15.0 },
      { lang: "fr", format: "9x16", name: "ep29-fr-9x16", size: 1081666, seconds: 15.0 },
      { lang: "en", format: "16x9", name: "ep29-en-16x9", size: 1080762, seconds: 15.0 },
      { lang: "en", format: "9x16", name: "ep29-en-9x16", size: 1081554, seconds: 15.0 },
    ] },
];
