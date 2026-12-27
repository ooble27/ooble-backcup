// Fonction edge Ooble : desk OTC (achat et vente d'USDC à partir de 10 000 $, par virement bancaire).
//
// Vente : le client annonce ses USDC, l'adresse d'où il les enverra et le compte bancaire à son nom
// (preuve jointe) ; l'équipe valide (adresse de dépôt d'Ooble donnée) ; le client envoie ; Oli retrouve
// le dépôt (relevé par sell-watch dans chain_deposits) ; l'équipe confirme « USDC reçus » (taux = marché
// − marge de vente OTC) puis fait le virement et clique « Virement envoyé » : la vente va au registre.
//
// Parcours (tout est fait à la main par l'équipe, sauf la recherche du hash) :
//   1. le client envoie sa demande (montant en dollars, réseau, adresse, usage, origine des fonds) ;
//   2. l'équipe la valide (identité vérifiée obligatoire) : le client reçoit les coordonnées bancaires ;
//   3. le client fait son virement (il peut le signaler : « J'ai fait le virement ») ;
//   4. le virement arrive (1 à 3 jours) : l'équipe saisit le montant reçu ; le taux est le cours du
//      marché à ce moment + la marge OTC (Réglages), d'où le nombre d'USDC ; le client est prévenu ;
//   5. l'équipe envoie les USDC depuis son portefeuille et clique « USDC envoyés » ;
//   6. Oli retrouve la transaction sur la blockchain (action « scan », toutes les 2 minutes) et la
//      colle ; l'équipe peut aussi coller le hash elle-même. La demande devient une commande terminée
//      (registre des opérations, comptabilité, contrôles de conformité).
//
// POST JSON avec le jeton de la personne connectée :
//   client : submit, client_paid, cancel, bank
//   équipe (admin, opérateur) : approve, refuse, received, sent, set_hash, paid_out (vente), proof (vente, + conformité)
//   planifié (x-ooble-cron) ou équipe : scan

import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
import { wrapCustomBody } from "../send-email/layout.ts";
import { teamMail } from "../_shared/mailStudio.ts";
import { caller } from "../_shared/guard.ts";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-ooble-cron",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const SB_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const SITE = Deno.env.get("SITE_URL") ?? "https://ooble.ca";
const BOX = "otc@ooble.ca";
const MIN_CAD = 10_000;
const DESK_ROLES = ["admin", "operator"];

type Net = "bep20" | "polygon" | "avalanche" | "spl";
const NET_NAME: Record<Net, string> = { bep20: "BNB Chain", polygon: "Polygon", avalanche: "Avalanche", spl: "Solana" };
const EXPLORER: Record<Net, string> = {
  bep20: "https://bscscan.com/tx/", polygon: "https://polygonscan.com/tx/", avalanche: "https://snowtrace.io/tx/", spl: "https://solscan.io/tx/",
};

type Row = {
  id: string; ref: string; user_id: string; network: Net; wallet_address: string; cad_amount: number; status: string;
  usage: string | null; funds_source: string | null; note: string | null;
  received_cad: number | null; rate: number | null; usdc_amount: number | null; sent_at: string | null; sent_by: string | null;
  received_at: string | null; scan_cursor: number | null; tx_hash: string | null; order_id: string | null;
  side: "buy" | "sell"; usdc_requested: number | null; deposit_address: string | null; approved_at: string | null;
  payout_holder: string | null; payout_institution: string | null; payout_transit: string | null; payout_account: string | null;
  proof_path: string | null; client_tx_hash: string | null; usdc_found: number | null; payout_ref: string | null; tx_found_by: string | null;
};

/** Hash de transaction (ou lien d'explorateur) valide pour ce réseau, sinon null. */
function cleanHash(net: Net, v: unknown): string | null {
  const h = String(v ?? "").trim().replace(/^.*\/tx\//, "");
  if (!h) return null;
  return (net === "spl" ? /^[1-9A-HJ-NP-Za-km-z]{60,100}$/.test(h) : /^0x[0-9a-fA-F]{64}$/.test(h)) ? h : null;
}
const last4 = (a: string | null) => (a ? `•••${a.slice(-4)}` : "");

async function marketUsdc(db: SupabaseClient): Promise<number> {
  const { data: m } = await db.from("exchange_rates").select("market_rate").eq("asset", "usdc").not("market_rate", "is", null).order("fetched_at", { ascending: false }).limit(1).maybeSingle();
  return Number((m as { market_rate?: number } | null)?.market_rate ?? 0);
}

const cad = (n: number) => new Intl.NumberFormat("fr-CA", { style: "currency", currency: "CAD" }).format(n);
const usdc = (n: number) => `${new Intl.NumberFormat("fr-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)} USDC`;
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

function newRef(): string {
  const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const b = crypto.getRandomValues(new Uint8Array(6));
  return "OTC-" + [...b].map((x) => A[x % A.length]).join("");
}

function validAddress(net: Net, a: string): boolean {
  return net === "spl" ? /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(a) : /^0x[0-9a-fA-F]{40}$/.test(a);
}

// ───────────────────────── Prévenir le client et l'équipe ─────────────────────────

/**
 * Prévient le client : notification (titre et phrase de `msg`) et courriel du Studio des courriels
 * (Réglages › Courriels › Desk OTC), dans sa langue et le style choisi. Les valeurs du courriel sont
 * tirées de la demande ; `extra` complète ou remplace (coordonnées bancaires, motif…).
 */
async function notifyClient(db: SupabaseClient, r: Row, msg: { fr: [string, string, ...string[]]; en: [string, string, ...string[]] }, kind?: string, extra: Record<string, string> = {}) {
  const { data: p } = await db.from("profiles").select("email, full_name, preferred_lang").eq("id", r.user_id).maybeSingle();
  const prof = p as { email?: string; full_name?: string; preferred_lang?: string } | null;
  const lang = prof?.preferred_lang === "en" ? "en" : "fr";
  const url = `/app/otc/${r.id}`;
  await fetch(`${SB_URL}/functions/v1/push-notify`, {
    method: "POST", headers: { Authorization: `Bearer ${SERVICE}`, "Content-Type": "application/json" },
    body: JSON.stringify({ user_id: r.user_id, url, i18n: { fr: { title: msg.fr[0], body: msg.fr[1] }, en: { title: msg.en[0], body: msg.en[1] } } }),
  }).catch((e) => console.warn("otc-desk: notification", e));
  if (!kind || !prof?.email) return;
  // Nombres au format français : send-email les passe au format anglais pour un client anglophone.
  const n2 = (v: number | null | undefined) => (v == null ? "" : new Intl.NumberFormat("fr-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(v)));
  const link = r.tx_hash
    ? `<a href="${EXPLORER[r.network] + r.tx_hash}" style="color:inherit;text-decoration:underline;">${esc(r.tx_hash.slice(0, 10))}…${esc(r.tx_hash.slice(-6))}</a>`
    : "";
  const vars: Record<string, string> = {
    firstName: (prof.full_name ?? "").trim().split(/\s+/)[0] ?? "",
    ref: r.ref, network: NET_NAME[r.network], address: r.wallet_address, orderUrl: `${SITE}${url}`,
    cadAmount: n2(r.received_cad ?? r.cad_amount), usdtAmount: n2(r.usdc_amount ?? r.usdc_requested),
    rate: r.rate != null ? new Intl.NumberFormat("fr-CA", { minimumFractionDigits: 4, maximumFractionDigits: 4 }).format(Number(r.rate)) : "",
    depositAddress: r.deposit_address ?? "", payoutRef: r.payout_ref ?? (lang === "en" ? "N/A" : "N/D"),
    payoutAccount: r.payout_account ? `${r.payout_holder ?? ""} · ${last4(r.payout_account)}` : "",
    txLinkHtml: link,
    ...extra,
  };
  await fetch(`${SB_URL}/functions/v1/send-email`, {
    method: "POST", headers: { Authorization: `Bearer ${SERVICE}`, "Content-Type": "application/json" },
    body: JSON.stringify({ to: prof.email, template: kind, lang, vars, replyTo: BOX }),
  }).then(async (res) => { if (!res.ok) console.warn("otc-desk: courriel", kind, res.status, await res.text()); })
    .catch((e) => console.warn("otc-desk: courriel", e));
}

async function notifyStaff(db: SupabaseClient, subject: string, text: string) {
  const key = Deno.env.get("RESEND_API_KEY");
  if (!key) return;
  const { data } = await db.from("app_private_settings").select("staff_alert_emails").eq("id", 1).maybeSingle();
  const to = (((data as { staff_alert_emails?: string[] } | null)?.staff_alert_emails) ?? []).filter((e) => /@/.test(e));
  if (!to.length) return;
  await fetch("https://api.resend.com/emails", {
    method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: Deno.env.get("EMAIL_FROM") ?? "Ooble <onboarding@resend.dev>", to, subject: `Desk OTC · ${subject}`,
      html: teamMail({ art: "otc", eyebrow: "Desk OTC", phrase: `*${esc(subject)}*`, lead: esc(text), button: "Ouvrir le desk OTC", url: `${SITE}/admin?tab=otc` }), text,
    }),
  }).catch((e) => console.warn("otc-desk: alerte équipe", e));
}

// ───────────────────────── Fin du parcours : commande au registre ─────────────────────────

async function complete(db: SupabaseClient, r: Row, hash: string, by: "oli" | "staff") {
  if (!r.received_cad || !r.rate || !r.usdc_amount) throw new Error("Le virement reçu n'est pas encore saisi.");
  const at = new Date().toISOString();
  let orderId = r.order_id;
  if (!orderId) {
    const { data: o, error } = await db.from("orders").insert({
      user_id: r.user_id, side: "buy", asset: "usdc", network: r.network, wallet_address: r.wallet_address,
      cad_amount: r.received_cad, usdt_amount: r.usdc_amount, locked_rate: r.rate, fee_cad: 0,
      status: "completed", rate_locked_until: r.received_at ?? at, interac_email: null,
    }).select("id").single();
    if (error) throw new Error(`Commande : ${error.message}`);
    orderId = (o as { id: string }).id;
    const { error: pe } = await db.from("usdt_payouts").insert({
      order_id: orderId, network: r.network, to_address: r.wallet_address, usdt_amount: r.usdc_amount, asset: "usdc",
      status: "confirmed", tx_hash: hash, trigger: "staff", requested_by: r.sent_by,
    });
    if (pe) throw new Error(`Envoi : ${pe.message}`);
  }
  const { error: ue } = await db.from("otc_requests").update({
    status: "completed", tx_hash: hash, tx_found_by: by, completed_at: at, order_id: orderId,
  }).eq("id", r.id);
  if (ue) throw new Error(ue.message);
  const link = EXPLORER[r.network] + hash;
  await notifyClient(db, { ...r, tx_hash: hash }, {
    fr: ["Vos USDC sont envoyés", `${usdc(r.usdc_amount)} envoyés sur ${NET_NAME[r.network]}.`,
      `<p>Vos <b>${usdc(r.usdc_amount)}</b> ont été envoyés sur ${NET_NAME[r.network]} à l'adresse ${esc(r.wallet_address)}.</p><p><a href="${link}">Voir la transaction</a></p>`],
    en: ["Your USDC has been sent", `${usdc(r.usdc_amount)} sent on ${NET_NAME[r.network]}.`,
      `<p>Your <b>${usdc(r.usdc_amount)}</b> has been sent on ${NET_NAME[r.network]} to ${esc(r.wallet_address)}.</p><p><a href="${link}">View the transaction</a></p>`],
  }, "otc-buy-completed");
}

/** Coordonnées bancaires d'Ooble pour le courriel « virement à faire ». */
async function bankVars(db: SupabaseClient): Promise<Record<string, string>> {
  const { data: b } = await db.from("bank_accounts").select("beneficiary, institution, transit, account").eq("id", 1).maybeSingle();
  const { data: c } = await db.from("company_profile").select("legal_name").eq("id", 1).maybeSingle();
  const bank = b as { beneficiary?: string; institution?: string; transit?: string; account?: string } | null;
  return {
    beneficiary: (c as { legal_name?: string } | null)?.legal_name || bank?.beneficiary || "Ooble Technologies inc.",
    institution: bank?.institution ?? "", transit: bank?.transit ?? "", account: bank?.account ?? "",
  };
}

/** Vente : le virement au client est fait. La vente devient une commande terminée (registre). */
async function completeSell(db: SupabaseClient, r: Row, by: string, payoutRef: string | null) {
  if (!r.received_cad || !r.rate || !r.usdc_amount) throw new Error("Confirmez d'abord les USDC reçus.");
  const at = new Date().toISOString();
  let orderId = r.order_id;
  if (!orderId) {
    const { data: o, error } = await db.from("orders").insert({
      user_id: r.user_id, side: "sell", asset: "usdc", network: r.network, wallet_address: r.deposit_address ?? r.wallet_address,
      cad_amount: r.received_cad, usdt_amount: r.usdc_amount, locked_rate: r.rate, fee_cad: 0,
      status: "completed", rate_locked_until: r.received_at ?? at, interac_email: "Virement bancaire (desk OTC)",
    }).select("id").single();
    if (error) throw new Error(`Commande : ${error.message}`);
    orderId = (o as { id: string }).id;
  }
  const { error: ue } = await db.from("otc_requests").update({
    status: "completed", completed_at: at, order_id: orderId, sent_at: at, sent_by: by, payout_ref: payoutRef,
  }).eq("id", r.id);
  if (ue) throw new Error(ue.message);
  await notifyClient(db, r, {
    fr: ["Votre virement est envoyé", `${cad(r.received_cad)} envoyés au compte ${last4(r.payout_account)}.`,
      `<p>Nous avons envoyé un virement de <b>${cad(r.received_cad)}</b> au compte ${last4(r.payout_account)} (${esc(r.payout_holder ?? "")}).</p><p>Selon votre banque, il apparaît sur votre compte d'ici 1 à 3 jours ouvrables.</p>`],
    en: ["Your transfer has been sent", `${cad(r.received_cad)} sent to account ${last4(r.payout_account)}.`,
      `<p>We sent a transfer of <b>${cad(r.received_cad)}</b> to account ${last4(r.payout_account)} (${esc(r.payout_holder ?? "")}).</p><p>Depending on your bank, it shows up within 1 to 3 business days.</p>`],
  }, "otc-sell-completed", payoutRef ? { payoutRef } : {});
}

/** Vente : Oli cherche le dépôt du client parmi ceux relevés par sell-watch sur les adresses d'Ooble. */
async function findSellDeposit(db: SupabaseClient, r: Row): Promise<{ hash: string; amount: number; id: string } | null> {
  if (!r.deposit_address || !r.usdc_requested) return null;
  const since = new Date(new Date(r.approved_at ?? Date.now()).getTime() - 10 * 60_000).toISOString();
  const { data } = await db.from("chain_deposits").select("id, tx_hash, from_address, to_address, usdt_amount, status")
    .eq("network", r.network).eq("asset", "usdc").gte("block_time", since).in("status", ["new", "unmatched", "review"]).limit(100);
  const evm = r.network !== "spl";
  const same = (a: string | null, b: string) => !!a && (evm ? a.toLowerCase() === b.toLowerCase() : a === b);
  for (const d of (data ?? []) as { id: string; tx_hash: string; from_address: string | null; to_address: string | null; usdt_amount: number }[]) {
    if (!same(d.to_address, r.deposit_address)) continue;
    const fromOk = same(d.from_address, r.wallet_address) || (r.client_tx_hash != null && d.tx_hash === r.client_tx_hash);
    if (fromOk && close(Number(d.usdt_amount), r.usdc_requested)) return { hash: d.tx_hash, amount: Number(d.usdt_amount), id: d.id };
  }
  return null;
}

// ───────────────────────── Oli : retrouver l'envoi sur la blockchain ─────────────────────────

const TRANSFER = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
const EVM: Record<Exclude<Net, "spl">, { rpc: string; env: string; usdc: string; decimals: number; chunk: number; back: number }> = {
  bep20: { rpc: "https://bsc-rpc.publicnode.com", env: "SCAN_RPC_BEP20", usdc: "0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d", decimals: 18, chunk: 1000, back: 6000 },
  polygon: { rpc: "https://polygon-bor-rpc.publicnode.com", env: "SCAN_RPC_POLYGON", usdc: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359", decimals: 6, chunk: 1000, back: 3600 },
  avalanche: { rpc: "https://avalanche-c-chain-rpc.publicnode.com", env: "SCAN_RPC_AVALANCHE", usdc: "0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E", decimals: 6, chunk: 1000, back: 3600 },
};
const SOL_USDC = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
const MAX_CHUNKS = 12;

async function rpc<T>(url: string, method: string, params: unknown[]): Promise<T> {
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }) });
  if (!r.ok) throw new Error(`${method} ${r.status}`);
  const b = await r.json() as { result?: T; error?: { message: string } };
  if (b.error) throw new Error(`${method} : ${b.error.message}`);
  return b.result as T;
}

/** Montant reçu proche de celui attendu (à 0,5 % ou 1 USDC près). */
const close = (got: number, want: number) => Math.abs(got - want) <= Math.max(1, want * 0.005);

async function findEvm(db: SupabaseClient, r: Row): Promise<string | null> {
  const c = EVM[r.network as Exclude<Net, "spl">];
  const url = Deno.env.get(c.env) || c.rpc;
  const head = Number(BigInt(await rpc<string>(url, "eth_blockNumber", [])));
  let from = r.scan_cursor ?? head - c.back;
  const topicTo = "0x" + r.wallet_address.slice(2).toLowerCase().padStart(64, "0");
  for (let k = 0; k < MAX_CHUNKS && from <= head; k++) {
    const to = Math.min(head, from + c.chunk - 1);
    const logs = await rpc<{ transactionHash: string; data: string }[]>(url, "eth_getLogs", [{
      fromBlock: "0x" + from.toString(16), toBlock: "0x" + to.toString(16), address: c.usdc, topics: [TRANSFER, null, topicTo],
    }]);
    for (const l of logs) {
      const amount = Number(BigInt(l.data)) / 10 ** c.decimals;
      if (close(amount, r.usdc_amount!)) return l.transactionHash;
    }
    from = to + 1;
  }
  await db.from("otc_requests").update({ scan_cursor: from }).eq("id", r.id);
  return null;
}

type SolBal = { accountIndex: number; mint: string; owner?: string; uiTokenAmount: { amount: string } };
async function findSolana(r: Row): Promise<string | null> {
  const url = Deno.env.get("SCAN_RPC_SOLANA") || "https://api.mainnet-beta.solana.com";
  const since = new Date(r.sent_at ?? Date.now()).getTime() - 30 * 60_000;
  const accounts = await rpc<{ value: { pubkey: string }[] }>(url, "getTokenAccountsByOwner", [r.wallet_address, { mint: SOL_USDC }, { encoding: "jsonParsed", commitment: "finalized" }]);
  const watched = [r.wallet_address, ...accounts.value.map((a) => a.pubkey)];
  const sigs = new Set<string>();
  for (const a of watched) {
    const list = await rpc<{ signature: string; blockTime: number | null; err: unknown }[]>(url, "getSignaturesForAddress", [a, { limit: 50, commitment: "finalized" }]);
    for (const x of list) if (!x.err && x.blockTime && x.blockTime * 1000 >= since) sigs.add(x.signature);
  }
  for (const sig of sigs) {
    const tx = await rpc<{ meta: { err: unknown; preTokenBalances?: SolBal[]; postTokenBalances?: SolBal[] } | null } | null>(
      url, "getTransaction", [sig, { encoding: "jsonParsed", commitment: "finalized", maxSupportedTransactionVersion: 0 }]);
    if (!tx?.meta || tx.meta.err) continue;
    const pre = (tx.meta.preTokenBalances ?? []).filter((b) => b.mint === SOL_USDC);
    const post = (tx.meta.postTokenBalances ?? []).filter((b) => b.mint === SOL_USDC);
    let got = 0n;
    for (const b of post) if (b.owner === r.wallet_address) got += BigInt(b.uiTokenAmount.amount) - BigInt(pre.find((p) => p.accountIndex === b.accountIndex)?.uiTokenAmount.amount ?? "0");
    if (got > 0n && close(Number(got) / 1e6, r.usdc_amount!)) return sig;
  }
  return null;
}

async function scan(db: SupabaseClient) {
  const { data } = await db.from("otc_requests").select("*").eq("side", "buy").eq("status", "sending").limit(20);
  const found: string[] = [];
  for (const r of (data ?? []) as Row[]) {
    try {
      const hash = r.network === "spl" ? await findSolana(r) : await findEvm(db, r);
      if (hash) { await complete(db, r, hash, "oli"); found.push(r.ref); }
    } catch (e) { console.warn("otc-desk scan", r.ref, (e as Error).message); }
  }
  // Ventes : dépôt du client reçu sur l'adresse d'Ooble.
  const { data: sells } = await db.from("otc_requests").select("*").eq("side", "sell").in("status", ["approved", "client_paid"]).is("tx_hash", null).limit(30);
  for (const r of (sells ?? []) as Row[]) {
    try {
      const d = await findSellDeposit(db, r);
      if (!d) continue;
      await db.from("otc_requests").update({ tx_hash: d.hash, tx_found_by: "oli", usdc_found: d.amount }).eq("id", r.id);
      await db.from("chain_deposits").update({ status: "ignored", reason: `Vente OTC ${r.ref}`, match_method: "known_wallet" }).eq("id", d.id);
      await notifyStaff(db, `USDC reçus ${r.ref}`, `Oli a trouvé le dépôt de ${usdc(d.amount)} pour la vente ${r.ref}. Confirmez « USDC reçus » dans le desk OTC pour fixer le taux.`);
      found.push(r.ref);
    } catch (e) { console.warn("otc-desk scan vente", r.ref, (e as Error).message); }
  }
  return { checked: (data ?? []).length + (sells ?? []).length, found };
}

// ───────────────────────── Requêtes ─────────────────────────

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "POST uniquement" }, 405);
  const db = createClient(SB_URL, SERVICE, { auth: { persistSession: false } });

  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { /* corps vide */ }
  const action = String(body.action ?? "");

  // Tâche planifiée : Oli cherche les envois.
  if (action === "scan") {
    const who = await caller(req, db, SERVICE, DESK_ROLES);
    if (!who) return json({ error: "Accès refusé." }, 401);
    return json({ ok: true, ...(await scan(db)) });
  }

  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  const { data: auth } = token ? await db.auth.getUser(token) : { data: { user: null } };
  const me = auth?.user;
  if (!me) return json({ error: "Connectez-vous pour continuer." }, 401);
  const { data: roleRows } = await db.from("user_roles").select("role").eq("user_id", me.id);
  const roles = (roleRows ?? []).map((r) => r.role as string);
  const desk = roles.some((r) => DESK_ROLES.includes(r));
  const audit = (name: string, r: Row, metadata: Record<string, unknown> = {}) =>
    db.from("admin_audit_log").insert({ actor_user_id: me.id, actor_email: me.email ?? null, actor_role: roles.join(","), action: name, entity_kind: "otc_request", entity_id: r.id, metadata: { ref: r.ref, ...metadata } });

  const load = async (): Promise<Row | null> => {
    const id = String(body.id ?? "");
    if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
    const { data } = await db.from("otc_requests").select("*").eq("id", id).maybeSingle();
    return (data as Row | null) ?? null;
  };

  /** Vente : demande avec compte bancaire du client et preuve (spécimen de chèque ou relevé). */
  const submitSell = async (sellMargin: number): Promise<Response> => {
    const ALIAS: Record<string, Net> = { bnb: "bep20", matic: "polygon", sol: "spl", avax: "avalanche" };
    const raw = String(body.network ?? "").toLowerCase();
    const network = (ALIAS[raw] ?? raw) as Net;
    const address = String(body.address ?? "").trim();
    const amountUsdc = Math.round(Number(body.usdcAmount) * 100) / 100;
    const holder = String(body.holder ?? "").trim().slice(0, 120);
    const inst = String(body.institution ?? "").replace(/\D/g, "");
    const transit = String(body.transit ?? "").replace(/\D/g, "");
    const account = String(body.account ?? "").replace(/\D/g, "");
    if (!(network in NET_NAME)) return json({ error: "Réseau non disponible." }, 400);
    if (!validAddress(network, address)) return json({ error: "Adresse d'envoi invalide pour ce réseau." }, 400);
    if (!(amountUsdc > 0)) return json({ error: "Montant invalide." }, 400);
    if (holder.length < 3) return json({ error: "Indiquez le titulaire du compte." }, 400);
    if (!/^\d{3}$/.test(inst) || !/^\d{5}$/.test(transit) || !/^\d{5,12}$/.test(account)) return json({ error: "Numéros du compte invalides (institution 3 chiffres, transit 5, compte 5 à 12)." }, 400);
    const market = await marketUsdc(db);
    if (!(market > 0)) return json({ error: "Cours du marché indisponible pour le moment : réessayez dans une minute." }, 503);
    const estimate = Math.round(amountUsdc * market * (1 - sellMargin / 100) * 100) / 100;
    if (!(estimate >= MIN_CAD)) return json({ error: "Le desk OTC commence à 10 000 $." }, 400);
    const { count } = await db.from("otc_requests").select("id", { count: "exact", head: true }).eq("user_id", me.id).in("status", ["submitted", "approved", "client_paid", "received", "sending"]);
    if ((count ?? 0) >= 3) return json({ error: "Vous avez déjà trois demandes en cours. Attendez qu'elles soient terminées." }, 409);
    // Preuve : PDF ou image, 4 Mo au plus.
    const proof = body.proof as { type?: string; data?: string } | undefined;
    const EXT: Record<string, string> = { "application/pdf": "pdf", "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/heic": "heic" };
    const ext = proof?.type ? EXT[proof.type] : undefined;
    if (!ext || typeof proof?.data !== "string") return json({ error: "Joignez un spécimen de chèque ou un relevé bancaire (PDF ou photo)." }, 400);
    let bytes: Uint8Array;
    try { bytes = Uint8Array.from(atob(proof.data.replace(/^data:[^,]*,/, "")), (c) => c.charCodeAt(0)); } catch { return json({ error: "Document illisible." }, 400); }
    if (bytes.length < 1000 || bytes.length > 4 * 1024 * 1024) return json({ error: "Le document doit faire au plus 4 Mo." }, 400);
    const path = `${me.id}/${crypto.randomUUID()}.${ext}`;
    const { error: upErr } = await db.storage.from("otc").upload(path, bytes, { contentType: proof.type, upsert: false });
    if (upErr) throw new Error(`Document : ${upErr.message}`);
    const clip = (v: unknown, n: number) => (typeof v === "string" && v.trim() ? v.trim().slice(0, n) : null);
    let row: Row | null = null;
    for (let i = 0; i < 3 && !row; i++) {
      const { data, error } = await db.from("otc_requests").insert({
        ref: newRef(), user_id: me.id, side: "sell", network, wallet_address: address, cad_amount: estimate, usdc_requested: amountUsdc,
        payout_holder: holder, payout_institution: inst, payout_transit: transit, payout_account: account, proof_path: path,
        usage: clip(body.usage, 120), funds_source: clip(body.source, 120), note: clip(body.note, 2000),
      }).select("*").single();
      if (!error) row = data as Row; else if (!/duplicate|unique/i.test(error.message)) throw new Error(error.message);
    }
    if (!row) throw new Error("Référence indisponible, réessayez.");
    await notifyClient(db, row, {
      fr: ["Demande OTC reçue", `Votre demande de vente ${row.ref} est entre les mains du desk.`],
      en: ["OTC request received", `Your sell request ${row.ref} is with the desk.`],
    }, "otc-sell-request");
    await notifyStaff(db, `nouvelle vente ${row.ref}`, `Nouvelle demande de vente ${row.ref} : ${usdc(amountUsdc)} sur ${NET_NAME[network]} (≈ ${cad(estimate)}), par ${me.email}. Compte à payer : ${holder}, ${inst}-${transit}-${last4(account)}. À valider dans le desk OTC.`);
    return json({ ok: true, id: row.id, ref: row.ref });
  };

  try {
    // ── Client ──
    if (action === "submit") {
      const { data: s } = await db.from("app_settings").select("otc_enabled, otc_sell_margin_pct").eq("id", 1).maybeSingle();
      const st = s as { otc_enabled?: boolean; otc_sell_margin_pct?: number } | null;
      if (!st?.otc_enabled && !roles.length) return json({ error: "Le desk OTC n'est pas encore ouvert." }, 403);
      // Identité (ou entreprise) vérifiée avant toute demande, comme pour les commandes ; l'équipe passe.
      if (!roles.length) {
        const { data: me2 } = await db.from("profiles").select("kyc_status, account_type, business_status").eq("id", me.id).maybeSingle();
        const pf = me2 as { kyc_status?: string; account_type?: string; business_status?: string } | null;
        const verified = pf?.account_type === "business" ? pf.business_status === "approved" : pf?.kyc_status === "approved";
        if (!verified) return json({ error: pf?.account_type === "business" ? "Votre entreprise doit être vérifiée avant de faire une demande." : "Votre identité doit être vérifiée avant de faire une demande." }, 403);
      }
      if (body.side === "sell") return await submitSell(Number(st?.otc_sell_margin_pct ?? 1.2));
      // Accepte aussi les noms internes de l'app (bnb, matic, sol, avax).
      const ALIAS: Record<string, Net> = { bnb: "bep20", matic: "polygon", sol: "spl", avax: "avalanche" };
      const raw = String(body.network ?? "").toLowerCase();
      const network = (ALIAS[raw] ?? raw) as Net;
      const address = String(body.address ?? "").trim();
      const amount = Math.round(Number(body.cadAmount) * 100) / 100;
      if (!(network in NET_NAME)) return json({ error: "Réseau non disponible." }, 400);
      if (!validAddress(network, address)) return json({ error: "Adresse de portefeuille invalide pour ce réseau." }, 400);
      if (!(amount >= MIN_CAD)) return json({ error: "Le desk OTC commence à 10 000 $." }, 400);
      const { count } = await db.from("otc_requests").select("id", { count: "exact", head: true }).eq("user_id", me.id).in("status", ["submitted", "approved", "client_paid", "received", "sending"]);
      if ((count ?? 0) >= 3) return json({ error: "Vous avez déjà trois demandes en cours. Attendez qu'elles soient terminées." }, 409);
      const clip = (v: unknown, n: number) => (typeof v === "string" && v.trim() ? v.trim().slice(0, n) : null);
      let row: Row | null = null;
      for (let i = 0; i < 3 && !row; i++) {
        const { data, error } = await db.from("otc_requests").insert({
          ref: newRef(), user_id: me.id, network, wallet_address: address, cad_amount: amount,
          usage: clip(body.usage, 120), funds_source: clip(body.source, 120), note: clip(body.note, 2000),
        }).select("*").single();
        if (!error) row = data as Row; else if (!/duplicate|unique/i.test(error.message)) throw new Error(error.message);
      }
      if (!row) throw new Error("Référence indisponible, réessayez.");
      await notifyClient(db, row, {
        fr: ["Demande OTC reçue", `Votre demande d'achat ${row.ref} est entre les mains du desk.`],
        en: ["OTC request received", `Your buy request ${row.ref} is with the desk.`],
      }, "otc-buy-request");
      await notifyStaff(db, `nouvelle demande ${row.ref}`, `Nouvelle demande d'achat ${row.ref} : ${cad(amount)} en USDC sur ${NET_NAME[network]}, par ${me.email}. À valider dans le desk OTC.`);
      return json({ ok: true, id: row.id, ref: row.ref });
    }

    const r = await load();
    if (!r) return json({ error: "Demande introuvable." }, 404);
    const mine = r.user_id === me.id;
    const sell = r.side === "sell";

    if (action === "proof") {
      if (!desk && !roles.includes("compliance")) return json({ error: "Réservé au desk OTC." }, 403);
      if (!r.proof_path) return json({ error: "Aucune preuve jointe." }, 404);
      const { data: u, error } = await db.storage.from("otc").createSignedUrl(r.proof_path, 300);
      if (error || !u) return json({ error: "Document introuvable." }, 404);
      await audit("otc.proof_view", r);
      return json({ ok: true, url: u.signedUrl });
    }

    if (action === "bank") {
      if (!mine && !desk) return json({ error: "Demande introuvable." }, 404);
      if (sell) return json({ error: "Pas de coordonnées bancaires pour une vente." }, 409);
      if (["submitted", "refused", "cancelled"].includes(r.status)) return json({ error: "Les coordonnées s'affichent une fois la demande validée." }, 409);
      const { data: b } = await db.from("bank_accounts").select("beneficiary, beneficiary_address, bank_name, bank_address, bank_phone, institution, transit, account").eq("id", 1).maybeSingle();
      const { data: c } = await db.from("company_profile").select("legal_name, trade_name, neq, fintrac_number").eq("id", 1).maybeSingle();
      return json({ ok: true, bank: b, company: c });
    }

    if (action === "client_paid") {
      if (!mine) return json({ error: "Demande introuvable." }, 404);
      if (r.status !== "approved") return json({ ok: true });
      if (sell) {
        const h = cleanHash(r.network, body.hash);
        if (body.hash && !h) return json({ error: "Hash de transaction invalide pour ce réseau." }, 400);
        await db.from("otc_requests").update({ status: "client_paid", client_paid_at: new Date().toISOString(), client_tx_hash: h }).eq("id", r.id);
        await notifyStaff(db, `USDC annoncés ${r.ref}`, `Le client annonce avoir envoyé ${usdc(r.usdc_requested ?? 0)} pour la vente ${r.ref}${h ? ` (hash ${h})` : ""}. Oli cherche le dépôt toutes les 2 minutes.`);
        return json({ ok: true });
      }
      await db.from("otc_requests").update({ status: "client_paid", client_paid_at: new Date().toISOString() }).eq("id", r.id);
      await notifyStaff(db, `virement annoncé ${r.ref}`, `Le client annonce avoir fait le virement de ${cad(r.cad_amount)} pour ${r.ref}. Vérifiez le compte Desjardins à sa réception.`);
      return json({ ok: true });
    }

    if (action === "cancel") {
      if (!mine) return json({ error: "Demande introuvable." }, 404);
      if (!["submitted", "approved"].includes(r.status)) return json({ error: "Cette demande ne peut plus être annulée : écrivez à otc@ooble.ca." }, 409);
      await db.from("otc_requests").update({ status: "cancelled", closed_reason: "Annulée par le client" }).eq("id", r.id);
      return json({ ok: true });
    }

    // ── Équipe ──
    if (!desk) return json({ error: "Réservé au desk OTC." }, 403);

    if (action === "approve") {
      if (r.status !== "submitted") return json({ error: "Demande déjà traitée." }, 409);
      const { data: p } = await db.from("profiles").select("kyc_status, account_type, business_status").eq("id", r.user_id).maybeSingle();
      const prof = p as { kyc_status?: string; account_type?: string; business_status?: string } | null;
      // Un membre de l'équipe qui fait une demande (essai, opération d'Ooble) n'a pas à vérifier son identité.
      const { count: staffRoles } = await db.from("user_roles").select("role", { count: "exact", head: true }).eq("user_id", r.user_id);
      const ok = (staffRoles ?? 0) > 0 || (prof?.account_type === "business" ? prof.business_status === "approved" : prof?.kyc_status === "approved");
      if (!ok) return json({ error: "L'identité du client (ou de son entreprise) doit être vérifiée avant de valider." }, 409);
      if (sell) {
        const family = r.network === "spl" ? "solana" : "evm";
        const { data: d } = await db.from("deposit_addresses").select("address").eq("family", family).eq("active", true).maybeSingle();
        const dep = (d as { address?: string } | null)?.address;
        if (!dep) return json({ error: "Aucune adresse de dépôt active pour ce réseau (Réglages › Adresses de dépôt)." }, 409);
        await db.from("otc_requests").update({ status: "approved", approved_at: new Date().toISOString(), approved_by: me.id, deposit_address: dep }).eq("id", r.id);
        await audit("otc.approve", r, { deposit: dep });
        const amt = usdc(r.usdc_requested ?? 0);
        await notifyClient(db, r, {
          fr: ["Votre vente OTC est validée", `Envoyez ${amt} sur ${NET_NAME[r.network]} à l'adresse indiquée dans l'app.`,
            `<p>Votre vente de <b>${amt}</b> est validée.</p><p>Envoyez-les sur <b>${NET_NAME[r.network]}</b>, depuis l'adresse ${esc(r.wallet_address)}, à l'adresse d'Ooble :</p><p style="font-family:monospace;word-break:break-all">${esc(dep)}</p><p>Le taux est celui du marché au moment où vos USDC arrivent ; nous vous écrivons alors avec le montant exact en dollars, puis nous faisons le virement à votre compte ${last4(r.payout_account)}.</p>`],
          en: ["Your OTC sale is approved", `Send ${amt} on ${NET_NAME[r.network]} to the address shown in the app.`,
            `<p>Your sale of <b>${amt}</b> is approved.</p><p>Send it on <b>${NET_NAME[r.network]}</b>, from ${esc(r.wallet_address)}, to Ooble's address:</p><p style="font-family:monospace;word-break:break-all">${esc(dep)}</p><p>The rate is the market rate when your USDC arrives; we will then write to you with the exact dollar amount and send the transfer to your account ${last4(r.payout_account)}.</p>`],
        }, "otc-sell-approved", { depositAddress: dep });
        return json({ ok: true });
      }
      await db.from("otc_requests").update({ status: "approved", approved_at: new Date().toISOString(), approved_by: me.id }).eq("id", r.id);
      await audit("otc.approve", r);
      await notifyClient(db, r, {
        fr: ["Votre demande OTC est validée", `Faites votre virement de ${cad(r.cad_amount)} avec la référence ${r.ref}.`,
          `<p>Votre demande d'achat de <b>${cad(r.cad_amount)}</b> en USDC est validée.</p><p>Faites un virement bancaire depuis un compte à votre nom vers le compte d'Ooble, en indiquant la référence <b>${r.ref}</b>. Les coordonnées et le document à télécharger sont dans l'app.</p><p>Le taux est celui du moment où votre virement est reçu (1 à 3 jours ouvrables) ; nous vous écrivons alors avec le montant exact d'USDC.</p>`],
        en: ["Your OTC request is approved", `Send your ${cad(r.cad_amount)} transfer with reference ${r.ref}.`,
          `<p>Your request to buy <b>${cad(r.cad_amount)}</b> of USDC is approved.</p><p>Send a bank transfer from an account in your name to Ooble's account, with the reference <b>${r.ref}</b>. The banking details and the document to download are in the app.</p><p>The rate is the one at the moment your transfer arrives (1 to 3 business days); we will then write to you with the exact USDC amount.</p>`],
      }, "otc-buy-approved", await bankVars(db));
      return json({ ok: true });
    }

    if (action === "refuse") {
      if (!["submitted", "approved", "client_paid"].includes(r.status)) return json({ error: "Demande déjà traitée." }, 409);
      const reason = typeof body.reason === "string" && body.reason.trim() ? body.reason.trim().slice(0, 500) : null;
      await db.from("otc_requests").update({ status: "refused", closed_reason: reason }).eq("id", r.id);
      await audit("otc.refuse", r, { reason });
      await notifyClient(db, r, {
        fr: ["Votre demande OTC n'a pas été retenue", reason ?? "Écrivez à otc@ooble.ca pour en savoir plus.", `<p>Votre demande ${r.ref} n'a pas été retenue.</p>${reason ? `<p>${esc(reason)}</p>` : ""}<p>Pour toute question, répondez à ce courriel.</p>`],
        en: ["Your OTC request was not accepted", reason ?? "Write to otc@ooble.ca to learn more.", `<p>Your request ${r.ref} was not accepted.</p>${reason ? `<p>${esc(reason)}</p>` : ""}<p>Any question? Just reply to this email.</p>`],
      }, "otc-refused", { reason: reason ?? "—" });
      return json({ ok: true });
    }

    if (action === "received" && sell) {
      if (!["approved", "client_paid"].includes(r.status)) return json({ error: "La vente doit être validée avant de confirmer les USDC reçus." }, 409);
      const hash = cleanHash(r.network, body.hash) ?? r.tx_hash ?? r.client_tx_hash;
      if (!hash) return json({ error: "Collez le hash du dépôt (ou attendez qu'Oli le trouve)." }, 400);
      const amountUsdc = Math.round(Number(body.usdc ?? r.usdc_found ?? r.usdc_requested) * 100) / 100;
      if (!(amountUsdc > 0)) return json({ error: "Montant d'USDC reçu invalide." }, 400);
      const market = await marketUsdc(db);
      if (!(market > 0)) return json({ error: "Cours du marché indisponible pour le moment : réessayez dans une minute." }, 503);
      const { data: s } = await db.from("app_settings").select("otc_sell_margin_pct").eq("id", 1).maybeSingle();
      const margin = Number((s as { otc_sell_margin_pct?: number } | null)?.otc_sell_margin_pct ?? 1.2);
      const manual = Number(body.rate);
      const rate = manual > 0 ? Math.round(manual * 10000) / 10000 : Math.round(market * (1 - margin / 100) * 10000) / 10000;
      const due = Math.floor(amountUsdc * rate * 100) / 100;
      const at = new Date().toISOString();
      const patch = {
        status: "received", received_at: at, received_by: me.id, usdc_amount: amountUsdc, received_cad: due, market_rate: market, margin_pct: margin, rate,
        tx_hash: hash, tx_found_by: r.tx_hash === hash ? (r.tx_found_by ?? "oli") : "staff",
      };
      await db.from("otc_requests").update(patch).eq("id", r.id);
      await audit("otc.sell_received", r, { usdc: amountUsdc, market, margin, rate, cad: due, hash, manualRate: manual > 0 });
      const next = { ...r, ...patch } as Row;
      await notifyClient(db, next, {
        fr: ["USDC reçus", `${usdc(amountUsdc)} reçus : ${cad(due)} au taux de ${rate.toFixed(4)} $.`,
          `<p>Nous avons reçu vos <b>${usdc(amountUsdc)}</b>.</p><p>Taux du moment : <b>1 USDC = ${rate.toFixed(4)} $</b>, soit <b>${cad(due)}</b> que nous virons à votre compte ${last4(r.payout_account)}. Vous recevrez un message dès l'envoi du virement.</p>`],
        en: ["USDC received", `${usdc(amountUsdc)} received: ${cad(due)} at ${rate.toFixed(4)} $.`,
          `<p>We received your <b>${usdc(amountUsdc)}</b>.</p><p>Current rate: <b>1 USDC = ${rate.toFixed(4)} $</b>, so <b>${cad(due)}</b> will be transferred to your account ${last4(r.payout_account)}. You will get a message as soon as the transfer is sent.</p>`],
      }, "otc-sell-received");
      return json({ ok: true, rate, cad: due, market, margin });
    }

    if (action === "paid_out") {
      if (!sell) return json({ error: "Réservé aux ventes." }, 400);
      if (r.status !== "received") return json({ error: "Confirmez d'abord les USDC reçus." }, 409);
      const ref = typeof body.ref === "string" && body.ref.trim() ? body.ref.trim().slice(0, 80) : null;
      await completeSell(db, r, me.id, ref);
      await audit("otc.sell_paid_out", r, { ref, cad: r.received_cad });
      return json({ ok: true });
    }

    if (action === "received") {
      if (!["approved", "client_paid"].includes(r.status)) return json({ error: "La demande doit être validée avant de saisir le virement." }, 409);
      const amount = Math.round(Number(body.amount) * 100) / 100;
      if (!(amount > 0)) return json({ error: "Montant reçu invalide." }, 400);
      const { data: m } = await db.from("exchange_rates").select("market_rate, fetched_at").eq("asset", "usdc").not("market_rate", "is", null).order("fetched_at", { ascending: false }).limit(1).maybeSingle();
      const market = Number((m as { market_rate?: number } | null)?.market_rate ?? 0);
      if (!(market > 0)) return json({ error: "Cours du marché indisponible pour le moment : réessayez dans une minute." }, 503);
      const { data: s } = await db.from("app_settings").select("otc_margin_pct").eq("id", 1).maybeSingle();
      const margin = Number((s as { otc_margin_pct?: number } | null)?.otc_margin_pct ?? 1.2);
      const manual = Number(body.rate);
      const rate = manual > 0 ? Math.round(manual * 10000) / 10000 : Math.round(market * (1 + margin / 100) * 10000) / 10000;
      const amountUsdc = Math.floor((amount / rate) * 100) / 100;
      const at = new Date().toISOString();
      const patch = { status: "received", received_at: at, received_by: me.id, received_cad: amount, market_rate: market, margin_pct: margin, rate, usdc_amount: amountUsdc };
      await db.from("otc_requests").update(patch).eq("id", r.id);
      await audit("otc.received", r, { amount, market, margin, rate, usdc: amountUsdc, manualRate: manual > 0 });
      const next = { ...r, ...patch } as Row;
      await notifyClient(db, next, {
        fr: ["Virement reçu", `${cad(amount)} reçus : ${usdc(amountUsdc)} au taux de ${rate.toFixed(4)} $.`,
          `<p>Nous avons reçu votre virement de <b>${cad(amount)}</b>.</p><p>Taux du moment : <b>1 USDC = ${rate.toFixed(4)} $</b>, soit <b>${usdc(amountUsdc)}</b> envoyés sur ${NET_NAME[r.network]} à l'adresse ${esc(r.wallet_address)}. Vous recevrez un message dès leur envoi.</p>`],
        en: ["Transfer received", `${cad(amount)} received: ${usdc(amountUsdc)} at ${rate.toFixed(4)} $.`,
          `<p>We received your transfer of <b>${cad(amount)}</b>.</p><p>Current rate: <b>1 USDC = ${rate.toFixed(4)} $</b>, so <b>${usdc(amountUsdc)}</b> will be sent on ${NET_NAME[r.network]} to ${esc(r.wallet_address)}. You will get a message as soon as they are sent.</p>`],
      }, "otc-buy-received");
      return json({ ok: true, rate, usdc: amountUsdc, market, margin });
    }

    if (action === "sent") {
      if (sell) return json({ error: "Pour une vente, utilisez « Virement envoyé »." }, 400);
      if (r.status !== "received") return json({ error: "Saisissez d'abord le virement reçu." }, 409);
      await db.from("otc_requests").update({ status: "sending", sent_at: new Date().toISOString(), sent_by: me.id, scan_cursor: null }).eq("id", r.id);
      await audit("otc.sent", r);
      return json({ ok: true });
    }

    if (action === "set_hash") {
      if (sell) return json({ error: "Pour une vente, collez le hash dans « USDC reçus »." }, 400);
      if (!["received", "sending"].includes(r.status)) return json({ error: "Rien à confirmer pour cette demande." }, 409);
      const hash = String(body.hash ?? "").trim().replace(/^.*\/tx\//, "");
      const okHash = r.network === "spl" ? /^[1-9A-HJ-NP-Za-km-z]{60,100}$/.test(hash) : /^0x[0-9a-fA-F]{64}$/.test(hash);
      if (!okHash) return json({ error: "Hash de transaction invalide pour ce réseau." }, 400);
      const fresh = { ...r, sent_by: r.sent_by ?? me.id } as Row;
      await complete(db, fresh, hash, "staff");
      await audit("otc.complete", r, { hash });
      return json({ ok: true });
    }

    return json({ error: "Action inconnue." }, 400);
  } catch (e) {
    console.error("otc-desk", action, e);
    return json({ error: (e as Error).message }, 500);
  }
});
