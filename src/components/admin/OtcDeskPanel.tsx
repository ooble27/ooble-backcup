import { useCallback, useEffect, useMemo, useState } from "react";
import { ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { fetchAllOtc, otcCall, OTC_EXPLORER, OTC_NET_NAME, type OtcRequest, type OtcStatus } from "@/lib/otcDesk";
import { useAppSettings } from "@/lib/settings";
import { C, FONT } from "./adminTheme";
import { Button, Field, Notice, SidePanel, TextArea, TextInput } from "./ui";
import { DataTable, EmptyState, KeyValues, Pill, Tabs, TwoLine, type Column, type Tone } from "./layout";
import { NI } from "./navIcons";

/**
 * Desk OTC : achats et ventes d'USDC de 10 000 $ et plus, par virement bancaire. Tout est fait à la main.
 * Achat : valider (identité vérifiée) → le client fait son virement → saisir le montant reçu (taux = marché + marge)
 *   → envoyer les USDC → coller le hash (ou Oli le retrouve).
 * Vente : valider (identité et compte bancaire du client) → le client envoie ses USDC à l'adresse de dépôt
 *   → Oli retrouve le dépôt → « USDC reçus » (taux = marché − marge de vente) → virement → « Virement envoyé ».
 */

type View = "new" | "wire" | "send" | "done" | "closed";
const VIEW_OF: Record<OtcStatus, View> = {
  submitted: "new", approved: "wire", client_paid: "wire", received: "send", sending: "send", completed: "done", refused: "closed", cancelled: "closed",
};
const BUY_STATUS: Record<OtcStatus, [string, Tone]> = {
  submitted: ["Nouvelle", "warn"], approved: ["Virement attendu", "neutral"], client_paid: ["Virement annoncé", "warn"],
  received: ["USDC à envoyer", "warn"], sending: ["Hash à confirmer", "neutral"], completed: ["Terminée", "ok"],
  refused: ["Refusée", "neutral"], cancelled: ["Annulée", "neutral"],
};
const SELL_STATUS: Record<OtcStatus, [string, Tone]> = {
  submitted: ["Nouvelle", "warn"], approved: ["USDC attendus", "neutral"], client_paid: ["USDC annoncés", "neutral"],
  received: ["Virement à faire", "warn"], sending: ["Virement à faire", "warn"], completed: ["Terminée", "ok"],
  refused: ["Refusée", "neutral"], cancelled: ["Annulée", "neutral"],
};
const statusOf = (r: OtcRequest): [string, Tone] =>
  r.side === "sell" && r.status === "client_paid" && r.txHash ? ["Dépôt trouvé", "warn"] : (r.side === "sell" ? SELL_STATUS : BUY_STATUS)[r.status];
const STATUS = BUY_STATUS;

const cad = (n: number) => n.toLocaleString("fr-CA", { style: "currency", currency: "CAD" });
const usdc = (n: number) => `${n.toLocaleString("fr-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDC`;
const day = (s: string | null) => (s ? new Date(s).toLocaleString("fr-CA", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "–");
const short = (a: string) => (a.length > 20 ? `${a.slice(0, 10)}…${a.slice(-8)}` : a);

interface Client { name: string; email: string; kyc: string | null; type: string | null; biz: string | null; staff: boolean }

const OtcDeskPanel = () => {
  const [rows, setRows] = useState<OtcRequest[] | null>(null);
  const [clients, setClients] = useState<Map<string, Client>>(new Map());
  const [view, setView] = useState<View>("new");
  const [openId, setOpenId] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const list = await fetchAllOtc();
      setRows(list);
      const ids = [...new Set(list.map((r) => r.userId))];
      if (ids.length) {
        const { data } = await supabase.from("profiles").select("id, full_name, email, kyc_status, account_type, business_status" as never).in("id", ids);
        const { data: rr } = await supabase.from("user_roles").select("user_id").in("user_id", ids);
        const staffIds = new Set(((rr ?? []) as { user_id: string }[]).map((x) => x.user_id));
        const m = new Map<string, Client>();
        for (const p of (data ?? []) as unknown as { id: string; full_name: string | null; email: string | null; kyc_status: string | null; account_type: string | null; business_status: string | null }[]) {
          m.set(p.id, { name: p.full_name || p.email || "Client", email: p.email ?? "", kyc: p.kyc_status, type: p.account_type, biz: p.business_status, staff: staffIds.has(p.id) });
        }
        setClients(m);
      }
      setErr(null);
    } catch (e) { setErr((e as Error).message); }
  }, []);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    const ch = supabase.channel("otc-desk").on("postgres_changes", { event: "*", schema: "public", table: "otc_requests" }, () => void load()).subscribe();
    const t = window.setInterval(() => void load(), 60_000);
    return () => { void supabase.removeChannel(ch); window.clearInterval(t); };
  }, [load]);

  const count = (v: View) => (rows ?? []).filter((r) => VIEW_OF[r.status] === v).length;
  const shown = useMemo(() => (rows ?? []).filter((r) => VIEW_OF[r.status] === view), [rows, view]);
  const open = rows?.find((r) => r.id === openId) ?? null;
  const who = (r: OtcRequest) => clients.get(r.userId);

  const cols: Column<OtcRequest>[] = [
    { key: "c", header: "Client", render: (r) => <TwoLine primary={who(r)?.name ?? "…"} secondary={`${r.ref} · ${r.side === "sell" ? "Vente" : "Achat"}`} /> },
    { key: "a", header: "Montant", align: "right", sort: (r) => r.receivedCad ?? r.cadAmount, render: (r) => (
      <span style={{ fontVariantNumeric: "tabular-nums" }}>{r.side === "sell" && r.receivedCad == null ? "≈ " : ""}{cad(r.receivedCad ?? r.cadAmount)}{(r.usdcAmount ?? r.usdcRequested) != null && <span style={{ color: C.t3 }}> · {usdc((r.usdcAmount ?? r.usdcRequested)!)}</span>}</span>
    ) },
    { key: "n", header: "Réseau", hideBelow: 700, render: (r) => <span style={{ color: C.t2 }}>{OTC_NET_NAME[r.network]}</span> },
    { key: "s", header: "État", render: (r) => <Pill tone={statusOf(r)[1]}>{statusOf(r)[0]}</Pill> },
    { key: "d", header: "Reçue le", align: "right", hideBelow: 820, sort: (r) => r.createdAt, render: (r) => <span style={{ color: C.t2 }}>{day(r.createdAt)}</span> },
  ];

  const empty: Record<View, string> = {
    new: "Aucune nouvelle demande.", wire: "Aucune demande en attente du client.", send: "Rien à envoyer.", done: "Aucune demande terminée.", closed: "Aucune demande refusée ou annulée.",
  };

  return (
    <div style={{ fontFamily: FONT }}>
      <Tabs value={view} onChange={setView} items={[
        { id: "new", label: "Nouvelles", count: count("new"), tone: count("new") ? "warn" : undefined },
        { id: "wire", label: "En attente du client", count: count("wire") },
        { id: "send", label: "À envoyer", count: count("send"), tone: count("send") ? "warn" : undefined },
        { id: "done", label: "Terminées", count: count("done") },
        { id: "closed", label: "Refusées", count: count("closed") },
      ]} />
      {err && <div style={{ marginTop: 16 }}><Notice tone="err">{err}</Notice></div>}
      <div style={{ marginTop: 16 }}>
        {rows === null ? <p style={{ margin: 0, padding: "24px 0", fontSize: 13, color: C.t3 }}>Chargement…</p>
          : shown.length === 0 ? <EmptyState icon={NI.orders} title={empty[view]} text="Les demandes du formulaire OTC de l'app arrivent ici. L'équipe reçoit un courriel à chaque nouvelle demande." />
          : (
            <DataTable rows={shown} columns={cols} rowKey={(r) => r.id} onRowClick={(r) => setOpenId(r.id)} selectedKey={openId ?? undefined}
              initialSort={{ key: "d", dir: "desc" }}
              mobile={(r) => (
                <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, color: C.t1 }}>{who(r)?.name ?? "…"}</div>
                    <div style={{ fontSize: 12.5, color: C.t3, marginTop: 2 }}>{r.ref} · {r.side === "sell" ? "Vente" : "Achat"} · {statusOf(r)[0]}</div>
                  </div>
                  <span style={{ fontSize: 14, color: C.t1, fontVariantNumeric: "tabular-nums" }}>{cad(r.receivedCad ?? r.cadAmount)}</span>
                </div>
              )} />
          )}
      </div>
      <p style={{ margin: "22px 0 0", fontSize: 12.5, lineHeight: 1.6, color: C.t3, maxWidth: 760 }}>
        À partir de 10 000 $, par virement bancaire, toujours avec un compte au nom du client. Achat : le taux est fixé quand le virement est reçu (marché + marge OTC) ; une fois les USDC envoyés, collez le hash ou laissez Oli le retrouver.
        Vente : le taux est fixé quand les USDC sont reçus (marché − marge de vente OTC) ; Oli repère le dépôt du client toutes les 2 minutes. Marges dans Réglages › Taux.
      </p>
      {open && (open.side === "sell"
        ? <SellDetail r={open} client={who(open)} onClose={() => setOpenId(null)} onChanged={load} />
        : <OtcDetail r={open} client={who(open)} onClose={() => setOpenId(null)} onChanged={load} />)}
    </div>
  );
};

function OtcDetail({ r, client, onClose, onChanged }: { r: OtcRequest; client?: Client; onClose: () => void; onChanged: () => Promise<void> }) {
  const settings = useAppSettings();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [mode, setMode] = useState<"refuse" | null>(null);
  const [reason, setReason] = useState("");
  const [amount, setAmount] = useState(String(r.cadAmount));
  const [rateIn, setRateIn] = useState("");
  const [hash, setHash] = useState("");
  const [market, setMarket] = useState<number | null>(null);

  const wire = r.status === "approved" || r.status === "client_paid";
  useEffect(() => {
    if (!wire) return;
    let on = true;
    const get = () => supabase.from("exchange_rates").select("market_rate").eq("asset" as never, "usdc" as never).not("market_rate", "is", null)
      .order("fetched_at", { ascending: false }).limit(1).maybeSingle()
      .then(({ data }) => { if (on) setMarket(Number((data as { market_rate?: number } | null)?.market_rate ?? 0) || null); });
    void get();
    const t = window.setInterval(get, 30_000);
    return () => { on = false; window.clearInterval(t); };
  }, [wire]);

  const amt = Number(amount.replace(/\s/g, "").replace(",", "."));
  const manual = Number(rateIn.replace(",", "."));
  const margin = settings.otcMarginPct;
  const rate = manual > 0 ? Math.round(manual * 10000) / 10000 : market ? Math.round(market * (1 + margin / 100) * 10000) / 10000 : null;
  const preview = rate && amt > 0 ? Math.floor((amt / rate) * 100) / 100 : null;
  // Membre de l'équipe : pas de vérification d'identité exigée pour une demande OTC.
  const verified = client ? (client.staff || (client.type === "business" ? client.biz === "approved" : client.kyc === "approved")) : false;

  const run = async (action: string, body: Record<string, unknown> = {}) => {
    setBusy(true); setErr(null);
    try { await otcCall(action, { id: r.id, ...body }); setMode(null); await onChanged(); } catch (e) { setErr((e as Error).message); }
    setBusy(false);
  };

  const facts: [React.ReactNode, React.ReactNode][] = [
    ["Client", client ? <>{client.name}<span style={{ color: C.t3 }}> · {client.email}</span></> : "…"],
    ["Identité", client ? (client.staff ? "Membre de l'équipe (vérification non requise)" : verified ? "Vérifiée" : <span style={{ color: C.coral }}>{client.type === "business" ? "Entreprise non vérifiée" : "Non vérifiée"}</span>) : "…"],
    ["Montant annoncé", cad(r.cadAmount)],
    ["Réseau", OTC_NET_NAME[r.network]],
    ["Adresse", <span key="a" style={{ fontFamily: "ui-monospace, monospace", fontSize: 12.5 }}>{r.walletAddress}</span>],
    ["Usage", r.usage ?? "–"],
    ["Provenance des fonds", r.fundsSource ?? "–"],
    ...(r.note ? [["Note du client", r.note] as [string, string]] : []),
    ["Reçue le", day(r.createdAt)],
    ...(r.approvedAt ? [["Validée le", day(r.approvedAt)] as [string, string]] : []),
    ...(r.clientPaidAt ? [["Virement annoncé le", day(r.clientPaidAt)] as [string, string]] : []),
    ...(r.receivedCad != null ? [["Virement reçu", `${cad(r.receivedCad)} · ${day(r.receivedAt)}`] as [string, string]] : []),
    ...(r.rate != null ? [["Taux", `1 USDC = ${r.rate.toFixed(4)} $${r.marketRate ? ` (marché ${r.marketRate.toFixed(4)} $, marge ${r.marginPct ?? margin} %)` : ""}`] as [string, string]] : []),
    ...(r.usdcAmount != null ? [["USDC dus", usdc(r.usdcAmount)] as [string, string]] : []),
    ...(r.txHash ? [["Transaction", <a key="t" href={OTC_EXPLORER[r.network] + r.txHash} target="_blank" rel="noopener noreferrer" style={{ color: C.t1, display: "inline-flex", gap: 6, alignItems: "center" }}>{short(r.txHash)}<ExternalLink style={{ width: 13, height: 13 }} /></a>] as [string, React.ReactNode]] : []),
    ...(r.txFoundBy ? [["Hash trouvé par", r.txFoundBy === "oli" ? "Oli" : "L'équipe"] as [string, string]] : []),
    ...(r.closedReason ? [["Motif", r.closedReason] as [string, string]] : []),
  ];

  let footer: React.ReactNode = null;
  if (mode === "refuse") {
    footer = <><Button variant="ghost" onClick={() => setMode(null)} disabled={busy}>Retour</Button><Button variant="primary" onClick={() => run("refuse", { reason })} disabled={busy}>Refuser la demande</Button></>;
  } else if (r.status === "submitted") {
    footer = <><Button variant="ghost" onClick={() => setMode("refuse")} disabled={busy}>Refuser</Button><Button variant="primary" onClick={() => run("approve")} disabled={busy || !verified}>Valider et envoyer les coordonnées</Button></>;
  } else if (wire) {
    footer = <><Button variant="ghost" onClick={() => setMode("refuse")} disabled={busy}>Refuser</Button><Button variant="primary" onClick={() => run("received", { amount: amt, ...(manual > 0 ? { rate: manual } : {}) })} disabled={busy || !(amt > 0) || !rate}>Virement reçu</Button></>;
  } else if (r.status === "received") {
    footer = <><Button variant="ghost" onClick={() => run("set_hash", { hash })} disabled={busy || !hash.trim()}>Confirmer avec ce hash</Button><Button variant="primary" onClick={() => run("sent")} disabled={busy}>USDC envoyés</Button></>;
  } else if (r.status === "sending") {
    footer = <Button variant="primary" onClick={() => run("set_hash", { hash })} disabled={busy || !hash.trim()}>Confirmer avec ce hash</Button>;
  }

  return (
    <SidePanel title={`${r.ref} · ${STATUS[r.status][0]}`} subtitle={client?.name} onClose={onClose} width={540} footer={footer}>
      <KeyValues items={facts} />

      {r.status === "submitted" && !verified && client && (
        <p style={{ margin: "18px 0 0", fontSize: 13, color: C.t2, lineHeight: 1.6 }}>L'identité doit être vérifiée (Clients › Vérifications) avant de valider la demande.</p>
      )}

      {mode === "refuse" && (
        <div style={{ marginTop: 22 }}>
          <Field label="Motif envoyé au client (facultatif)">
            <TextArea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Ex. : le virement doit venir d'un compte à votre nom." />
          </Field>
        </div>
      )}

      {wire && mode !== "refuse" && (
        <div style={{ marginTop: 22, display: "grid", gap: 16 }}>
          <Field label="Montant reçu sur le compte (CAD)" hint="Le montant exact du virement, tel qu'il apparaît sur le relevé.">
            <TextInput inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d.,\s]/g, ""))} />
          </Field>
          <Field label="Taux (facultatif)" hint={market ? `Laissé vide : marché ${market.toFixed(4)} $ + marge ${margin} %.` : "Lecture du cours du marché…"}>
            <TextInput inputMode="decimal" value={rateIn} onChange={(e) => setRateIn(e.target.value.replace(/[^\d.,]/g, ""))} placeholder={rate && !(manual > 0) ? rate.toFixed(4) : ""} />
          </Field>
          {preview != null && rate && (
            <p style={{ margin: 0, fontSize: 14, color: C.t2 }}>
              Le client recevra <b style={{ color: C.t1, fontWeight: 600 }}>{usdc(preview)}</b> à 1 USDC = {rate.toFixed(4)} $. Il est prévenu par courriel et notification.
            </p>
          )}
        </div>
      )}

      {(r.status === "received" || r.status === "sending") && (
        <div style={{ marginTop: 22, display: "grid", gap: 12 }}>
          <p style={{ margin: 0, fontSize: 14, color: C.t2, lineHeight: 1.6 }}>
            Envoyez <b style={{ color: C.t1, fontWeight: 600 }}>{usdc(r.usdcAmount ?? 0)}</b> sur {OTC_NET_NAME[r.network]} à l'adresse ci-dessus.
            {r.status === "sending" ? " Oli cherche la transaction toutes les 2 minutes ; vous pouvez aussi coller le hash." : " Ensuite, cliquez « USDC envoyés » : Oli retrouvera la transaction, ou collez le hash."}
          </p>
          <Field label="Hash de la transaction (ou lien de l'explorateur)">
            <TextInput value={hash} onChange={(e) => setHash(e.target.value)} placeholder={r.network === "spl" ? "5h3K…" : "0x…"} style={{ fontFamily: "ui-monospace, monospace", fontSize: 12.5 }} />
          </Field>
        </div>
      )}

      {err && <div style={{ marginTop: 16 }}><Notice tone="err">{err}</Notice></div>}
    </SidePanel>
  );
}

/** Taux USDC du marché (dernier relevé), rafraîchi toutes les 30 secondes tant que `on`. */
function useMarket(on: boolean) {
  const [market, setMarket] = useState<number | null>(null);
  useEffect(() => {
    if (!on) return;
    let live = true;
    const get = () => supabase.from("exchange_rates").select("market_rate").eq("asset" as never, "usdc" as never).not("market_rate", "is", null)
      .order("fetched_at", { ascending: false }).limit(1).maybeSingle()
      .then(({ data }) => { if (live) setMarket(Number((data as { market_rate?: number } | null)?.market_rate ?? 0) || null); });
    void get();
    const t = window.setInterval(get, 30_000);
    return () => { live = false; window.clearInterval(t); };
  }, [on]);
  return market;
}

function SellDetail({ r, client, onClose, onChanged }: { r: OtcRequest; client?: Client; onClose: () => void; onChanged: () => Promise<void> }) {
  const settings = useAppSettings();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [mode, setMode] = useState<"refuse" | null>(null);
  const [reason, setReason] = useState("");
  const [amount, setAmount] = useState(String(r.usdcFound ?? r.usdcRequested ?? ""));
  const [hash, setHash] = useState(r.txHash ?? r.clientTxHash ?? "");
  const [rateIn, setRateIn] = useState("");
  const [payRef, setPayRef] = useState("");
  const waiting = r.status === "approved" || r.status === "client_paid";
  const market = useMarket(waiting);

  const amt = Number(amount.replace(/\s/g, "").replace(",", "."));
  const manual = Number(rateIn.replace(",", "."));
  const margin = settings.otcSellMarginPct;
  const rate = manual > 0 ? Math.round(manual * 10000) / 10000 : market ? Math.round(market * (1 - margin / 100) * 10000) / 10000 : null;
  const preview = rate && amt > 0 ? Math.floor(amt * rate * 100) / 100 : null;
  // Membre de l'équipe : pas de vérification d'identité exigée pour une demande OTC.
  const verified = client ? (client.staff || (client.type === "business" ? client.biz === "approved" : client.kyc === "approved")) : false;
  const mono = { fontFamily: "ui-monospace, monospace", fontSize: 12.5 } as const;

  const run = async (action: string, body: Record<string, unknown> = {}) => {
    setBusy(true); setErr(null);
    try { await otcCall(action, { id: r.id, ...body }); setMode(null); await onChanged(); } catch (e) { setErr((e as Error).message); }
    setBusy(false);
  };
  const openProof = async () => {
    setErr(null);
    try { const { url } = await otcCall<{ url: string }>("proof", { id: r.id }); window.open(url, "_blank", "noopener"); } catch (e) { setErr((e as Error).message); }
  };

  const facts: [React.ReactNode, React.ReactNode][] = [
    ["Client", client ? <>{client.name}<span style={{ color: C.t3 }}> · {client.email}</span></> : "…"],
    ["Identité", client ? (client.staff ? "Membre de l'équipe (vérification non requise)" : verified ? "Vérifiée" : <span style={{ color: C.coral }}>{client.type === "business" ? "Entreprise non vérifiée" : "Non vérifiée"}</span>) : "…"],
    ["USDC annoncés", usdc(r.usdcRequested ?? 0)],
    ["Estimation à la demande", `≈ ${cad(r.cadAmount)}`],
    ["Réseau", OTC_NET_NAME[r.network]],
    ["Envoyés depuis", <span key="w" style={mono}>{r.walletAddress}</span>],
    ...(r.depositAddress ? [["Adresse de dépôt d'Ooble", <span key="d" style={mono}>{r.depositAddress}</span>] as [string, React.ReactNode]] : []),
    ["Compte à payer", <>{r.payoutHolder}<br /><span style={mono}>{r.payoutInstitution} · {r.payoutTransit} · {r.payoutAccount}</span></>],
    ["Preuve du compte", r.hasProof ? <button key="p" type="button" onClick={openProof} style={{ all: "unset", cursor: "pointer", textDecoration: "underline", textUnderlineOffset: 3 }}>Voir le document</button> : "Aucune"],
    ["Usage", r.usage ?? "–"],
    ["Provenance des fonds", r.fundsSource ?? "–"],
    ...(r.note ? [["Note du client", r.note] as [string, string]] : []),
    ["Reçue le", day(r.createdAt)],
    ...(r.approvedAt ? [["Validée le", day(r.approvedAt)] as [string, string]] : []),
    ...(r.clientPaidAt ? [["Envoi annoncé le", day(r.clientPaidAt)] as [string, string]] : []),
    ...(r.clientTxHash && r.clientTxHash !== r.txHash ? [["Hash donné par le client", <span key="c" style={mono}>{short(r.clientTxHash)}</span>] as [string, React.ReactNode]] : []),
    ...(r.txHash ? [["Dépôt", <a key="t" href={OTC_EXPLORER[r.network] + r.txHash} target="_blank" rel="noopener noreferrer" style={{ color: C.t1, display: "inline-flex", gap: 6, alignItems: "center" }}>{short(r.txHash)}<ExternalLink style={{ width: 13, height: 13 }} /></a>] as [string, React.ReactNode]] : []),
    ...(r.usdcFound != null && r.receivedAt == null ? [["Montant trouvé par Oli", usdc(r.usdcFound)] as [string, string]] : []),
    ...(r.usdcAmount != null && r.receivedAt ? [["USDC reçus", `${usdc(r.usdcAmount)} · ${day(r.receivedAt)}`] as [string, string]] : []),
    ...(r.rate != null ? [["Taux", `1 USDC = ${r.rate.toFixed(4)} $${r.marketRate ? ` (marché ${r.marketRate.toFixed(4)} $, marge ${r.marginPct ?? margin} %)` : ""}`] as [string, string]] : []),
    ...(r.receivedCad != null ? [["À virer au client", cad(r.receivedCad)] as [string, string]] : []),
    ...(r.payoutRef ? [["Référence du virement", r.payoutRef] as [string, string]] : []),
    ...(r.closedReason ? [["Motif", r.closedReason] as [string, string]] : []),
  ];

  let footer: React.ReactNode = null;
  if (mode === "refuse") {
    footer = <><Button variant="ghost" onClick={() => setMode(null)} disabled={busy}>Retour</Button><Button variant="primary" onClick={() => run("refuse", { reason })} disabled={busy}>Refuser la demande</Button></>;
  } else if (r.status === "submitted") {
    footer = <><Button variant="ghost" onClick={() => setMode("refuse")} disabled={busy}>Refuser</Button><Button variant="primary" onClick={() => run("approve")} disabled={busy || !verified}>Valider et envoyer l'adresse de dépôt</Button></>;
  } else if (waiting) {
    footer = <><Button variant="ghost" onClick={() => setMode("refuse")} disabled={busy}>Refuser</Button><Button variant="primary" onClick={() => run("received", { usdc: amt, hash: hash.trim() || undefined, ...(manual > 0 ? { rate: manual } : {}) })} disabled={busy || !(amt > 0) || !rate || !hash.trim()}>USDC reçus</Button></>;
  } else if (r.status === "received" || r.status === "sending") {
    footer = <Button variant="primary" onClick={() => run("paid_out", { ref: payRef.trim() || undefined })} disabled={busy}>Virement envoyé</Button>;
  }

  return (
    <SidePanel title={`${r.ref} · Vente · ${statusOf(r)[0]}`} subtitle={client?.name} onClose={onClose} width={560} footer={footer}>
      <KeyValues items={facts} />

      {r.status === "submitted" && (
        <p style={{ margin: "18px 0 0", fontSize: 13, color: C.t2, lineHeight: 1.6 }}>
          Avant de valider : identité vérifiée, et le nom sur la preuve du compte doit être celui du client{client?.type === "business" ? " (ou de son entreprise)" : ""}. À la validation, le client reçoit l'adresse de dépôt active du réseau.
        </p>
      )}

      {mode === "refuse" && (
        <div style={{ marginTop: 22 }}>
          <Field label="Motif envoyé au client (facultatif)" hint={waiting ? "Si des USDC sont déjà arrivés, renvoyez-les au client depuis le portefeuille d'Ooble." : undefined}>
            <TextArea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Ex. : le compte bancaire doit être à votre nom." />
          </Field>
        </div>
      )}

      {waiting && mode !== "refuse" && (
        <div style={{ marginTop: 22, display: "grid", gap: 16 }}>
          <p style={{ margin: 0, fontSize: 14, color: C.t2, lineHeight: 1.6 }}>
            {r.txHash ? "Oli a trouvé le dépôt. Vérifiez-le, puis confirmez : le taux est fixé à ce moment." : "Oli cherche le dépôt toutes les 2 minutes. Vous pouvez aussi coller le hash vous-même."}
          </p>
          <Field label="Hash du dépôt (ou lien de l'explorateur)">
            <TextInput value={hash} onChange={(e) => setHash(e.target.value)} placeholder={r.network === "spl" ? "5h3K…" : "0x…"} style={mono} />
          </Field>
          <Field label="USDC reçus" hint="Le montant exact arrivé sur l'adresse de dépôt.">
            <TextInput inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d.,\s]/g, ""))} />
          </Field>
          <Field label="Taux (facultatif)" hint={market ? `Laissé vide : marché ${market.toFixed(4)} $ − marge ${margin} %.` : "Lecture du cours du marché…"}>
            <TextInput inputMode="decimal" value={rateIn} onChange={(e) => setRateIn(e.target.value.replace(/[^\d.,]/g, ""))} placeholder={rate && !(manual > 0) ? rate.toFixed(4) : ""} />
          </Field>
          {preview != null && rate && (
            <p style={{ margin: 0, fontSize: 14, color: C.t2 }}>
              Le client recevra <b style={{ color: C.t1, fontWeight: 600 }}>{cad(preview)}</b> à 1 USDC = {rate.toFixed(4)} $. Il est prévenu par courriel et notification.
            </p>
          )}
        </div>
      )}

      {(r.status === "received" || r.status === "sending") && r.receivedCad != null && (
        <div style={{ marginTop: 22, display: "grid", gap: 14 }}>
          <p style={{ margin: 0, fontSize: 14, color: C.t2, lineHeight: 1.6 }}>
            Faites un virement de <b style={{ color: C.t1, fontWeight: 600 }}>{cad(r.receivedCad)}</b> à {r.payoutHolder} (institution {r.payoutInstitution}, transit {r.payoutTransit}, compte {r.payoutAccount}), puis cliquez « Virement envoyé » : la vente est inscrite au registre et le client est prévenu.
          </p>
          <Field label="Référence du virement (facultatif)">
            <TextInput value={payRef} onChange={(e) => setPayRef(e.target.value)} placeholder="Numéro de confirmation de la caisse" />
          </Field>
        </div>
      )}

      {err && <div style={{ marginTop: 16 }}><Notice tone="err">{err}</Notice></div>}
    </SidePanel>
  );
}

export default OtcDeskPanel;
