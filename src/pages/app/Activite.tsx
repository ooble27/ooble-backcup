import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppShell from "@/components/app/AppShell";
import { ActivityRow } from "@/components/app/ActivityList";
import { StepHeader } from "@/components/app/Flat";
import { listMyOrders, peekMyOrders, type OrderRow } from "@/lib/orders";
import { useAuth } from "@/lib/auth";
import { useLang, useT } from "@/lib/i18n";
import { fetchMyOtc, OTC_NET_NAME, type OtcRequest } from "@/lib/otcDesk";
import type { TKey } from "@/lib/translations";

type TabFilter = "all" | "buy" | "sell";

const otcLabel = (s: OtcRequest["status"], en: boolean, sell = false) => (sell ? {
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

const Activite = () => {
  const navigate = useNavigate();
  const t = useT();
  const { user } = useAuth();
  const [orders, setOrders] = useState<OrderRow[] | null>(() => peekMyOrders(user?.id, 100));
  const [tab, setTab] = useState<TabFilter>("all");
  const [otc, setOtc] = useState<OtcRequest[]>([]);
  const [lang] = useLang();
  const en = lang === "en";

  useEffect(() => {
    let active = true;
    listMyOrders(100).then((rows) => { if (active) setOrders(rows); });
    // Demandes OTC pas encore livrées (une demande livrée devient une transaction de la liste).
    fetchMyOtc().then((rows) => { if (active) setOtc(rows.filter((r) => r.status !== "completed")); }).catch(() => undefined);
    return () => { active = false; };
  }, []);

  const filtered = orders?.filter((o) => tab === "all" || o.side === tab) ?? null;

  const handleClick = (o: OrderRow) => {
    navigate(`/app/activite/${o.id}`, { state: { order: o } });
  };

  const tabs: { key: TabFilter; labelKey: TKey }[] = [
    { key: "all", labelKey: "act.all" },
    { key: "buy", labelKey: "act.buys" },
    { key: "sell", labelKey: "act.sells" },
  ];

  return (
    <AppShell wide header={<StepHeader title={t("act.title")} sub={t("act.sub")} onBack={() => navigate("/app")} />}>
      <div className="ac-opts mb-4" role="group" aria-label={t("act.title")}>
        {tabs.map(({ key, labelKey }) => (
          <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)} style={{ fontSize: 15 }}>{t(labelKey)}</button>
        ))}
      </div>

      {otc.some((r) => tab === "all" || r.side === tab) && (
        <section className="mb-8" aria-label={en ? "OTC requests" : "Demandes OTC"}>
          <p className="ac-k mb-1">{en ? "OTC requests" : "Demandes OTC"}</p>
          <div className="ac-lines">
            {otc.filter((r) => tab === "all" || r.side === tab).map((r) => (
              <button key={r.id} type="button" onClick={() => navigate(`/app/otc/${r.id}`)} className="ac-kv w-full text-left">
                <span className="min-w-0">
                  <span className="block text-[15px] text-foreground">{r.ref} · {OTC_NET_NAME[r.network]}</span>
                  <span className="block text-[13px] text-muted-foreground">{otcLabel(r.status, en, r.side === "sell")}</span>
                </span>
                <span className="text-[15px] tabular-nums text-foreground">{r.side === "sell" && r.receivedCad == null ? "≈ " : ""}{new Intl.NumberFormat("fr-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 }).format(r.receivedCad ?? r.cadAmount)}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {filtered && filtered.length === 0 && (
        <div className="mt-8">
          <p className="text-[16px] font-medium text-foreground">{t("act.noTx")}</p>
          <p className="mt-1 text-[14px] text-muted-foreground">
            {tab === "all" ? t("act.noTxAll") : tab === "buy" ? t("act.noTxBuy") : t("act.noTxSell")}
          </p>
        </div>
      )}
      {filtered && filtered.length > 0 && (
        <>
          <div className="ac-lines">
            {filtered.map((o) => (
              <ActivityRow key={o.id} o={o} onClick={() => handleClick(o)} />
            ))}
          </div>
          <p className="mt-6 text-[12.5px] text-muted-foreground">
            {filtered.length} {filtered.length > 1 ? t("act.transactions") : t("act.transaction")}
          </p>
        </>
      )}
    </AppShell>
  );
};

export default Activite;
