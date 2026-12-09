// Fonction edge Ooble : desk OTC (achat d'USDC à partir de 10 000 $, payé par virement bancaire).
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
//   équipe (admin, opérateur) : approve, refuse, received, sent, set_hash
//   planifié (x-ooble-cron) ou équipe : scan

import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
import { wrapCustomBody } from "../send-email/layout.ts";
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
};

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

async function notifyClient(db: SupabaseClient, r: Row, msg: { fr: [string, string, string]; en: [string, string, string] }) {
  const { data: p } = await db.from("profiles").select("email, full_name, preferred_lang").eq("id", r.user_id).maybeSingle();
  const prof = p as { email?: string; full_name?: string; preferred_lang?: string } | null;
  const lang = prof?.preferred_lang === "en" ? "en" : "fr";
  const [title, body, html] = msg[lang];
  const url = `/app/otc/${r.id}`;
  await fetch(`${SB_URL}/functions/v1/push-notify`, {
    method: "POST", headers: { Authorization: `Bearer ${SERVICE}`, "Content-Type": "application/json" },
    body: JSON.stringify({ user_id: r.user_id, url, i18n: { fr: { title: msg.fr[0], body: msg.fr[1] }, en: { title: msg.en[0], body: msg.en[1] } } }),
  }).catch((e) => console.warn("otc-desk: notification", e));
  const key = Deno.env.get("RESEND_API_KEY");
  if (!key || !prof?.email) return;
  const first = (prof.full_name ?? "").trim().split(/\s+/)[0];
  const hi = lang === "en" ? (first ? `Hi ${esc(first)},` : "Hi,") : (first ? `Bonjour ${esc(first)},` : "Bonjour,");
  const btn = lang === "en" ? "Open my request" : "Ouvrir ma demande";
  const bodyHtml = `<p>${hi}</p>${html}<p><a class="btn" href="${SITE}${url}">${btn}</a></p><p style="color:#6f6f6b;font-size:13px">${lang === "en" ? "Ooble OTC desk" : "Desk OTC d'Ooble"} · ${r.ref}</p>`;
  await fetch("https://api.resend.com/emails", {
    method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: Deno.env.get("EMAIL_FROM") ?? "Ooble <onboarding@resend.dev>", to: prof.email, reply_to: BOX,
      subject: `${title} · ${r.ref}`, html: wrapCustomBody({ bodyHtml, assetBase: SITE }), text: `${body}\n\n${SITE}${url}`,
    }),
  }).catch((e) => console.warn("otc-desk: courriel", e));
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
      html: wrapCustomBody({ bodyHtml: `<p>${esc(text)}</p><p><a class="btn" href="${SITE}/admin?tab=otc">Ouvrir le desk OTC</a></p>`, assetBase: SITE }), text,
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
  await notifyClient(db, r, {
    fr: ["Vos USDC sont envoyés", `${usdc(r.usdc_amount)} envoyés sur ${NET_NAME[r.network]}.`,
      `<p>Vos <b>${usdc(r.usdc_amount)}</b> ont été envoyés sur ${NET_NAME[r.network]} à l'adresse ${esc(r.wallet_address)}.</p><p><a href="${link}">Voir la transaction</a></p>`],
    en: ["Your USDC has been sent", `${usdc(r.usdc_amount)} sent on ${NET_NAME[r.network]}.`,
      `<p>Your <b>${usdc(r.usdc_amount)}</b> has been sent on ${NET_NAME[r.network]} to ${esc(r.wallet_address)}.</p><p><a href="${link}">View the transaction</a></p>`],
  });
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
  const { data } = await db.from("otc_requests").select("*").eq("status", "sending").limit(20);
  const found: string[] = [];
  for (const r of (data ?? []) as Row[]) {
    try {
      const hash = r.network === "spl" ? await findSolana(r) : await findEvm(db, r);
      if (hash) { await complete(db, r, hash, "oli"); found.push(r.ref); }
    } catch (e) { console.warn("otc-desk scan", r.ref, (e as Error).message); }
  }
  return { checked: (data ?? []).length, found };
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

  try {
    // ── Client ──
    if (action === "submit") {
      const { data: s } = await db.from("app_settings").select("otc_enabled").eq("id", 1).maybeSingle();
      if (!(s as { otc_enabled?: boolean } | null)?.otc_enabled && !roles.length) return json({ error: "Le desk OTC n'est pas encore ouvert." }, 403);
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
      await notifyStaff(db, `nouvelle demande ${row.ref}`, `Nouvelle demande d'achat ${row.ref} : ${cad(amount)} en USDC sur ${NET_NAME[network]}, par ${me.email}. À valider dans le desk OTC.`);
      return json({ ok: true, id: row.id, ref: row.ref });
    }

    const r = await load();
    if (!r) return json({ error: "Demande introuvable." }, 404);
    const mine = r.user_id === me.id;

    if (action === "bank") {
      if (!mine && !desk) return json({ error: "Demande introuvable." }, 404);
      if (["submitted", "refused", "cancelled"].includes(r.status)) return json({ error: "Les coordonnées s'affichent une fois la demande validée." }, 409);
      const { data: b } = await db.from("bank_accounts").select("beneficiary, beneficiary_address, bank_name, bank_address, bank_phone, institution, transit, account").eq("id", 1).maybeSingle();
      const { data: c } = await db.from("company_profile").select("legal_name, trade_name, neq, fintrac_number").eq("id", 1).maybeSingle();
      return json({ ok: true, bank: b, company: c });
    }

    if (action === "client_paid") {
      if (!mine) return json({ error: "Demande introuvable." }, 404);
      if (r.status !== "approved") return json({ ok: true });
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
      const ok = prof?.account_type === "business" ? prof.business_status === "approved" : prof?.kyc_status === "approved";
      if (!ok) return json({ error: "L'identité du client (ou de son entreprise) doit être vérifiée avant de valider." }, 409);
      await db.from("otc_requests").update({ status: "approved", approved_at: new Date().toISOString(), approved_by: me.id }).eq("id", r.id);
      await audit("otc.approve", r);
      await notifyClient(db, r, {
        fr: ["Votre demande OTC est validée", `Faites votre virement de ${cad(r.cad_amount)} avec la référence ${r.ref}.`,
          `<p>Votre demande d'achat de <b>${cad(r.cad_amount)}</b> en USDC est validée.</p><p>Faites un virement bancaire depuis un compte à votre nom vers le compte d'Ooble, en indiquant la référence <b>${r.ref}</b>. Les coordonnées et le document à télécharger sont dans l'app.</p><p>Le taux est celui du moment où votre virement est reçu (1 à 3 jours ouvrables) ; nous vous écrivons alors avec le montant exact d'USDC.</p>`],
        en: ["Your OTC request is approved", `Send your ${cad(r.cad_amount)} transfer with reference ${r.ref}.`,
          `<p>Your request to buy <b>${cad(r.cad_amount)}</b> of USDC is approved.</p><p>Send a bank transfer from an account in your name to Ooble's account, with the reference <b>${r.ref}</b>. The banking details and the document to download are in the app.</p><p>The rate is the one at the moment your transfer arrives (1 to 3 business days); we will then write to you with the exact USDC amount.</p>`],
      });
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
      });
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
      });
      return json({ ok: true, rate, usdc: amountUsdc, market, margin });
    }

    if (action === "sent") {
      if (r.status !== "received") return json({ error: "Saisissez d'abord le virement reçu." }, 409);
      await db.from("otc_requests").update({ status: "sending", sent_at: new Date().toISOString(), sent_by: me.id, scan_cursor: null }).eq("id", r.id);
      await audit("otc.sent", r);
      return json({ ok: true });
    }

    if (action === "set_hash") {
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
