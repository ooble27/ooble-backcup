/**
 * Desk OTC (achat d'USDC à partir de 10 000 $, payé par virement bancaire).
 * Lecture des demandes (RLS : le client voit les siennes, le desk toutes) ; toutes les actions
 * passent par la fonction serveur otc-desk. Le PDF « Coordonnées bancaires » est bilingue.
 */
import { supabase } from "@/integrations/supabase/client";

export type OtcStatus = "submitted" | "approved" | "client_paid" | "received" | "sending" | "completed" | "refused" | "cancelled";
export type OtcNet = "bep20" | "polygon" | "avalanche" | "spl";

export interface OtcRequest {
  id: string; ref: string; userId: string; network: OtcNet; walletAddress: string; cadAmount: number; status: OtcStatus;
  usage: string | null; fundsSource: string | null; note: string | null;
  approvedAt: string | null; clientPaidAt: string | null; receivedAt: string | null; receivedCad: number | null;
  marketRate: number | null; marginPct: number | null; rate: number | null; usdcAmount: number | null;
  sentAt: string | null; txHash: string | null; txFoundBy: "oli" | "staff" | null; completedAt: string | null;
  closedReason: string | null; orderId: string | null; createdAt: string;
  /** Vente : le client envoie ses USDC, Ooble le paie par virement à son compte. */
  side: "buy" | "sell"; usdcRequested: number | null; depositAddress: string | null;
  payoutHolder: string | null; payoutInstitution: string | null; payoutTransit: string | null; payoutAccount: string | null;
  hasProof: boolean; clientTxHash: string | null; usdcFound: number | null; payoutRef: string | null;
}

export interface BankDetails {
  beneficiary: string; beneficiary_address: string; bank_name: string; bank_address: string; bank_phone: string;
  institution: string; transit: string; account: string;
}
export interface CompanyIds { legal_name: string | null; trade_name: string | null; neq: string | null; fintrac_number: string | null }

export const OTC_NET_NAME: Record<OtcNet, string> = { bep20: "BNB Chain", polygon: "Polygon", avalanche: "Avalanche", spl: "Solana" };
export const OTC_EXPLORER: Record<OtcNet, string> = {
  bep20: "https://bscscan.com/tx/", polygon: "https://polygonscan.com/tx/", avalanche: "https://snowtrace.io/tx/", spl: "https://solscan.io/tx/",
};
/** Le desk ne gère que l'achat d'USDC sur ces réseaux. */
export const OTC_NETWORKS: OtcNet[] = ["bep20", "polygon", "avalanche", "spl"];
export const OTC_OPEN: OtcStatus[] = ["submitted", "approved", "client_paid", "received", "sending"];

// otc_requests n'est pas encore dans les types générés.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const table = () => (supabase.from as any)("otc_requests");

type Raw = Record<string, unknown>;
const num = (v: unknown) => (v == null ? null : Number(v));
export function mapOtc(r: Raw): OtcRequest {
  return {
    id: String(r.id), ref: String(r.ref), userId: String(r.user_id), network: r.network as OtcNet, walletAddress: String(r.wallet_address),
    cadAmount: Number(r.cad_amount), status: r.status as OtcStatus, usage: (r.usage as string) ?? null, fundsSource: (r.funds_source as string) ?? null,
    note: (r.note as string) ?? null, approvedAt: (r.approved_at as string) ?? null, clientPaidAt: (r.client_paid_at as string) ?? null,
    receivedAt: (r.received_at as string) ?? null, receivedCad: num(r.received_cad), marketRate: num(r.market_rate), marginPct: num(r.margin_pct),
    rate: num(r.rate), usdcAmount: num(r.usdc_amount), sentAt: (r.sent_at as string) ?? null, txHash: (r.tx_hash as string) ?? null,
    txFoundBy: (r.tx_found_by as "oli" | "staff") ?? null, completedAt: (r.completed_at as string) ?? null,
    closedReason: (r.closed_reason as string) ?? null, orderId: (r.order_id as string) ?? null, createdAt: String(r.created_at),
    side: r.side === "sell" ? "sell" : "buy", usdcRequested: num(r.usdc_requested), depositAddress: (r.deposit_address as string) ?? null,
    payoutHolder: (r.payout_holder as string) ?? null, payoutInstitution: (r.payout_institution as string) ?? null,
    payoutTransit: (r.payout_transit as string) ?? null, payoutAccount: (r.payout_account as string) ?? null,
    hasProof: !!r.proof_path, clientTxHash: (r.client_tx_hash as string) ?? null, usdcFound: num(r.usdc_found), payoutRef: (r.payout_ref as string) ?? null,
  };
}

export async function fetchMyOtc(): Promise<OtcRequest[]> {
  const { data: s } = await supabase.auth.getSession();
  const uid = s.session?.user?.id;
  if (!uid) return [];
  const { data, error } = await table().select("*").eq("user_id", uid).order("created_at", { ascending: false }).limit(50);
  if (error) throw new Error(error.message);
  return ((data ?? []) as Raw[]).map(mapOtc);
}

export async function fetchOtc(id: string): Promise<OtcRequest | null> {
  const { data, error } = await table().select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapOtc(data as Raw) : null;
}

/** Toutes les demandes (desk OTC du back-office). */
export async function fetchAllOtc(): Promise<OtcRequest[]> {
  const { data, error } = await table().select("*").order("created_at", { ascending: false }).limit(500);
  if (error) throw new Error(error.message);
  return ((data ?? []) as Raw[]).map(mapOtc);
}

/** Appel de la fonction serveur otc-desk ; le message d'erreur du serveur est renvoyé tel quel. */
export async function otcCall<T = Record<string, unknown>>(action: string, body: Record<string, unknown> = {}): Promise<T> {
  const { data, error } = await supabase.functions.invoke("otc-desk", { body: { action, ...body } });
  if (error) {
    let msg = "";
    try { msg = (await (error as { context?: Response }).context?.json())?.error ?? ""; } catch { /* corps illisible */ }
    throw new Error(msg || "Le desk OTC ne répond pas pour le moment. Réessayez.");
  }
  if ((data as { error?: string })?.error) throw new Error((data as { error: string }).error);
  return data as T;
}

/** Fichier choisi → base64 (sans l'en-tête data:) pour l'envoyer à la fonction otc-desk. */
export function fileToBase64(f: File): Promise<string> {
  return new Promise((res, rej) => {
    const rd = new FileReader();
    rd.onload = () => res(String(rd.result).replace(/^data:[^,]*,/, ""));
    rd.onerror = () => rej(new Error("Lecture du fichier impossible."));
    rd.readAsDataURL(f);
  });
}

export const fetchBank = (id: string) => otcCall<{ bank: BankDetails; company: CompanyIds | null }>("bank", { id });

/* ─── PDF « Coordonnées bancaires / Banking details » ─── */

async function b64(url: string): Promise<string> {
  const buf = new Uint8Array(await (await fetch(url)).arrayBuffer());
  let bin = "";
  for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  return btoa(bin);
}

type RGB = [number, number, number];
const INK: RGB = [20, 38, 43], MUTED: RGB = [108, 123, 127], SOFT: RGB = [163, 176, 179], LINE: RGB = [228, 233, 234], DEEP: RGB = [14, 60, 71], TEAL: RGB = [41, 154, 140];

export async function downloadBankPdf(ref: string, bank: BankDetails, company: CompanyIds | null): Promise<void> {
  const [{ jsPDF }, regular, medium, semibold, logo] = await Promise.all([
    import("jspdf"), b64("/fonts/Poppins-Regular.ttf"), b64("/fonts/Poppins-Medium.ttf"), b64("/fonts/Poppins-SemiBold.ttf"), b64("/icons/icon-192.png"),
  ]);
  const doc = new jsPDF({ orientation: "portrait", unit: "pt", format: "letter", compress: true });
  for (const [file, data, name] of [["Poppins-Regular.ttf", regular, "Pop"], ["Poppins-Medium.ttf", medium, "PopMd"], ["Poppins-SemiBold.ttf", semibold, "PopSb"]] as const) {
    doc.addFileToVFS(file, data); doc.addFont(file, name, "normal");
  }
  const W = 612, M = 54;
  const font = (n: "Pop" | "PopMd" | "PopSb", size: number, color: RGB = INK) => { doc.setFont(n, "normal"); doc.setFontSize(size); doc.setTextColor(...color); };
  const mono = (size: number, color: RGB = INK) => { doc.setFont("courier", "bold"); doc.setFontSize(size); doc.setTextColor(...color); };
  const today = new Date();
  const fr = new Intl.DateTimeFormat("fr-CA", { day: "numeric", month: "long", year: "numeric" }).format(today);
  const en = new Intl.DateTimeFormat("en-CA", { day: "numeric", month: "long", year: "numeric" }).format(today);

  // En-tête : logo et nom, date et référence.
  doc.addImage(logo, "PNG", M, 50, 38, 38);
  font("PopSb", 20); doc.text("Ooble", M + 48, 70);
  font("Pop", 9, MUTED); doc.text(company?.legal_name || bank.beneficiary || "Ooble Technologies inc.", M + 48, 84);
  font("Pop", 8.5, MUTED); doc.text(`Émis le ${fr} · Issued ${en}`, W - M, 64, { align: "right" });
  font("Pop", 8.5, MUTED); doc.text("Référence · Reference", W - M - 92, 78, { align: "right" });
  mono(10); doc.text(ref, W - M, 78, { align: "right" });

  // Titre et consigne.
  font("PopSb", 24); doc.text("Coordonnées bancaires", M, 138);
  font("PopMd", 24, TEAL); doc.text("Banking details", M, 166);
  font("Pop", 9.5, [63, 81, 86]);
  doc.text(doc.splitTextToSize("Pour payer une commande du desk OTC par virement bancaire. Faites le virement depuis un compte à votre nom et indiquez toujours la référence de votre demande.", W - 2 * M), M, 190);
  font("Pop", 9.5, MUTED);
  doc.text(doc.splitTextToSize("To pay an OTC desk order by bank transfer. Send it from an account in your name and always include your request reference.", W - 2 * M), M, 216);

  // Bandeau du compte.
  const y0 = 240;
  doc.setFillColor(...DEEP); doc.roundedRect(M, y0, W - 2 * M, 72, 10, 10, "F");
  const cell = (x: number, k: string, v: string) => { font("Pop", 7, [143, 196, 191]); doc.text(k.toUpperCase(), x, y0 + 24); mono(17, [255, 255, 255]); doc.text(v, x, y0 + 50); };
  cell(M + 20, "Institution", bank.institution); cell(M + 120, "Transit", bank.transit); cell(M + 220, "Compte · Account", bank.account);
  font("Pop", 7, [143, 196, 191]); doc.text("DEVISE · CURRENCY", W - M - 20, y0 + 24, { align: "right" });
  font("PopMd", 15, [255, 255, 255]); doc.text("CAD", W - M - 20, y0 + 50, { align: "right" });

  // Rubriques bilingues.
  let y = y0 + 106;
  const section = (frT: string, enT: string) => {
    font("PopSb", 8.5); doc.text(frT.toUpperCase(), M, y);
    const w = doc.getTextWidth(frT.toUpperCase());
    font("PopMd", 8.5, MUTED); doc.text(`  ·  ${enT.toUpperCase()}`, M + w, y);
    y += 8;
  };
  const field = (x: number, width: number, frL: string, enL: string, v: string, isMono = false) => {
    doc.setDrawColor(...LINE); doc.setLineWidth(0.6); doc.line(x, y, x + width, y);
    font("Pop", 7, MUTED); const lab = frL.toUpperCase(); doc.text(lab, x, y + 15);
    font("Pop", 7, SOFT); doc.text(`  ·  ${enL.toUpperCase()}`, x + doc.getTextWidth(lab), y + 15);
    if (isMono) mono(11); else font("Pop", 11);
    doc.text(doc.splitTextToSize(v || "—", width), x, y + 32);
  };
  const half = (W - 2 * M - 28) / 2, x2 = M + half + 28;
  section("Bénéficiaire", "Beneficiary");
  field(M, half, "Nom légal", "Legal name", company?.legal_name || bank.beneficiary); field(x2, half, "Nom commercial", "Trade name", company?.trade_name || "Ooble"); y += 46;
  field(M, W - 2 * M, "Adresse", "Address", bank.beneficiary_address); y += 46;
  field(M, half, "NEQ", "Quebec enterprise number", company?.neq ?? "", true); field(x2, half, "CANAFE", "FINTRAC registration", company?.fintrac_number ?? "", true); y += 62;
  section("Institution financière", "Bank");
  field(M, half, "Nom", "Name", bank.bank_name); field(x2, half, "Téléphone", "Phone", bank.bank_phone); y += 46;
  field(M, W - 2 * M, "Adresse", "Address", bank.bank_address); y += 62;
  section("Pour que votre virement soit reconnu", "For your transfer to be matched");
  y += 10;
  const rules: [string, string][] = [
    ["Indiquez la référence de votre demande dans le message du virement.", "Include your request reference in the transfer message."],
    ["Envoyez le montant exact affiché dans l'app.", "Send the exact amount shown in the app."],
    ["Le virement doit venir d'un compte à votre nom (ou de votre entreprise vérifiée) ; un paiement par un tiers est retourné.", "The transfer must come from an account in your name (or your verified business); third-party payments are returned."],
  ];
  rules.forEach(([a, b], i) => {
    font("PopMd", 9); doc.text(`${i + 1}.`, M, y + 6);
    font("Pop", 9); const la = doc.splitTextToSize(a, W - 2 * M - 16); doc.text(la, M + 14, y + 6);
    font("Pop", 9, MUTED); const lb = doc.splitTextToSize(b, W - 2 * M - 16); doc.text(lb, M + 14, y + 6 + la.length * 12);
    y += (la.length + lb.length) * 12 + 6;
  });

  // Pied de page.
  const fy = 742;
  doc.setDrawColor(...LINE); doc.line(M, fy - 14, W - M, fy - 14);
  font("Pop", 7.5, MUTED);
  doc.text(`Ooble est inscrite auprès du CANAFE${company?.fintrac_number ? ` (${company.fintrac_number})` : ""}. Ooble is registered with FINTRAC.`, M, fy);
  doc.text("Ooble ne change jamais ses coordonnées par courriel. Ooble never changes its banking details by email.", M, fy + 11);
  doc.text("otc@ooble.ca", W - M, fy, { align: "right" }); doc.text("ooble.ca", W - M, fy + 11, { align: "right" });

  doc.save(`Ooble-coordonnees-bancaires-${ref}.pdf`);
}

/** Où en est une demande OTC, en une ligne, pour le client (achat ou vente). */
export const otcLabel = (s: OtcRequest["status"], en: boolean, sell = false) => (sell ? {
  submitted: en ? "Sale · waiting for approval" : "Vente · en attente de validation",
  approved: en ? "Sale · send your USDC" : "Vente · USDC à envoyer",
  client_paid: en ? "Sale · USDC announced" : "Vente · USDC annoncés",
  received: en ? "Sale · USDC received, transfer coming" : "Vente · USDC reçus, virement à venir",
  sending: en ? "Sale · USDC received, transfer coming" : "Vente · USDC reçus, virement à venir",
  completed: en ? "Sale · transfer sent" : "Vente · virement envoyé",
  refused: en ? "Sale · not accepted" : "Vente · non retenue",
  cancelled: en ? "Sale · cancelled" : "Vente · annulée",
} : {
  submitted: en ? "Waiting for approval" : "En attente de validation",
  approved: en ? "Send your bank transfer" : "Virement à faire",
  client_paid: en ? "Transfer announced" : "Virement annoncé",
  received: en ? "Transfer received, USDC on the way" : "Virement reçu, envoi en cours",
  sending: en ? "Transfer received, USDC on the way" : "Virement reçu, envoi en cours",
  completed: en ? "USDC sent" : "USDC envoyés",
  refused: en ? "Not accepted" : "Non retenue",
  cancelled: en ? "Cancelled" : "Annulée",
})[s];
