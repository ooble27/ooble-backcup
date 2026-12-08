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
 * Desk OTC : achats d'USDC de 10 000 $ et plus, payés par virement bancaire. Tout est fait à la main :
 * valider la demande (identité vérifiée) → le client fait son virement → saisir le montant reçu (le taux est
 * celui du marché à ce moment, plus la marge OTC) → envoyer les USDC → coller le hash (ou Oli le retrouve).
 */

type View = "new" | "wire" | "send" | "done" | "closed";
const VIEW_OF: Record<OtcStatus, View> = {
  submitted: "new", approved: "wire", client_paid: "wire", received: "send", sending: "send", completed: "done", refused: "closed", cancelled: "closed",
};
const STATUS: Record<OtcStatus, [string, Tone]> = {
  submitted: ["Nouvelle", "warn"], approved: ["Virement attendu", "neutral"], client_paid: ["Virement annoncé", "warn"],
  received: ["USDC à envoyer", "warn"], sending: ["Hash à confirmer", "neutral"], completed: ["Terminée", "ok"],
  refused: ["Refusée", "neutral"], cancelled: ["Annulée", "neutral"],
};

const cad = (n: number) => n.toLocaleString("fr-CA", { style: "currency", currency: "CAD" });
const usdc = (n: number) => `${n.toLocaleString("fr-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDC`;
const day = (s: string | null) => (s ? new Date(s).toLocaleString("fr-CA", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "–");
const short = (a: string) => (a.length > 20 ? `${a.slice(0, 10)}…${a.slice(-8)}` : a);

interface Client { name: string; email: string; kyc: string | null; type: string | null; biz: string | null }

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
        const m = new Map<string, Client>();
        for (const p of (data ?? []) as unknown as { id: string; full_name: string | null; email: string | null; kyc_status: string | null; account_type: string | null; business_status: string | null }[]) {
          m.set(p.id, { name: p.full_name || p.email || "Client", email: p.email ?? "", kyc: p.kyc_status, type: p.account_type, biz: p.business_status });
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
    { key: "c", header: "Client", render: (r) => <TwoLine primary={who(r)?.name ?? "…"} secondary={r.ref} /> },
    { key: "a", header: "Montant", align: "right", sort: (r) => r.receivedCad ?? r.cadAmount, render: (r) => (
      <span style={{ fontVariantNumeric: "tabular-nums" }}>{cad(r.receivedCad ?? r.cadAmount)}{r.usdcAmount != null && <span style={{ color: C.t3 }}> · {usdc(r.usdcAmount)}</span>}</span>
    ) },
    { key: "n", header: "Réseau", hideBelow: 700, render: (r) => <span style={{ color: C.t2 }}>{OTC_NET_NAME[r.network]}</span> },
    { key: "s", header: "État", render: (r) => <Pill tone={STATUS[r.status][1]}>{STATUS[r.status][0]}</Pill> },
    { key: "d", header: "Reçue le", align: "right", hideBelow: 820, sort: (r) => r.createdAt, render: (r) => <span style={{ color: C.t2 }}>{day(r.createdAt)}</span> },
  ];

  const empty: Record<View, string> = {
    new: "Aucune nouvelle demande.", wire: "Aucun virement attendu.", send: "Rien à envoyer.", done: "Aucune demande terminée.", closed: "Aucune demande refusée ou annulée.",
  };

  return (
    <div style={{ fontFamily: FONT }}>
      <Tabs value={view} onChange={setView} items={[
        { id: "new", label: "Nouvelles", count: count("new"), tone: count("new") ? "warn" : undefined },
        { id: "wire", label: "Virement attendu", count: count("wire") },
        { id: "send", label: "Envoi", count: count("send"), tone: count("send") ? "warn" : undefined },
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
                    <div style={{ fontSize: 12.5, color: C.t3, marginTop: 2 }}>{r.ref} · {STATUS[r.status][0]}</div>
                  </div>
                  <span style={{ fontSize: 14, color: C.t1, fontVariantNumeric: "tabular-nums" }}>{cad(r.receivedCad ?? r.cadAmount)}</span>
                </div>
              )} />
          )}
      </div>
      <p style={{ margin: "22px 0 0", fontSize: 12.5, lineHeight: 1.6, color: C.t3, maxWidth: 760 }}>
        Achat seulement, à partir de 10 000 $, payé par virement bancaire depuis un compte au nom du client. Le taux est fixé quand le virement est reçu : cours du marché plus la marge OTC (Réglages › Taux).
        Une fois les USDC envoyés, collez le hash ; sinon Oli le retrouve sur la blockchain toutes les 2 minutes.
      </p>
      {open && <OtcDetail r={open} client={who(open)} onClose={() => setOpenId(null)} onChanged={load} />}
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
  const verified = client ? (client.type === "business" ? client.biz === "approved" : client.kyc === "approved") : false;

  const run = async (action: string, body: Record<string, unknown> = {}) => {
    setBusy(true); setErr(null);
    try { await otcCall(action, { id: r.id, ...body }); setMode(null); await onChanged(); } catch (e) { setErr((e as Error).message); }
    setBusy(false);
  };

  const facts: [React.ReactNode, React.ReactNode][] = [
    ["Client", client ? <>{client.name}<span style={{ color: C.t3 }}> · {client.email}</span></> : "…"],
    ["Identité", client ? (verified ? "Vérifiée" : <span style={{ color: C.coral }}>{client.type === "business" ? "Entreprise non vérifiée" : "Non vérifiée"}</span>) : "…"],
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

export default OtcDeskPanel;
