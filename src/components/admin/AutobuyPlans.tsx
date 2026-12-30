import { useEffect, useMemo, useState } from "react";
import { Repeat } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { planFromRow, planRuns, nextExpected, type AutobuyPlan, type AutobuyRun } from "@/lib/autobuy";
import { NET_DB, NETWORKS } from "@/components/app/networks";
import { C } from "./adminTheme";
import { Avatar, DataTable, EmptyState, FilterChips, Pill, StatStrip, TwoLine, type Column } from "./layout";

/*
 * Commandes › Automatiques : les plans d'achat récurrents des clients (lecture seule).
 * Chaque virement Interac portant une référence AUTO- ouvre un achat qui suit le parcours normal
 * (file À traiter, envoi automatique). Un virement qui n'a pas pu ouvrir d'achat (plan en pause,
 * montant différent, limite) apparaît ici et dans les avis Interac à traiter.
 */

type Row = AutobuyPlan & { clientName: string; clientEmail: string };
type Filter = "live" | "paused" | "stopped" | "refused";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any;
const nf = new Intl.NumberFormat("fr-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const FREQ = { weekly: "chaque semaine", biweekly: "toutes les 2 semaines", monthly: "chaque mois" } as const;
// Montant équivalent par mois (52 semaines / 12 mois).
const PER_MONTH = { weekly: 52 / 12, biweekly: 26 / 12, monthly: 1 } as const;
const netName = (n: string) => NETWORKS.find((x) => NET_DB[x.id] === n)?.name ?? n;
const day = (s: string) => new Date(s).toLocaleDateString("fr-CA", { day: "numeric", month: "short" });

const AutobuyPlans = () => {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [runs, setRuns] = useState<AutobuyRun[]>([]);
  const [filter, setFilter] = useState<Filter>("live");

  useEffect(() => {
    (async () => {
      const { data } = await db.from("autobuy_plans").select("*").order("created_at", { ascending: false }).limit(1000);
      const plans = ((data ?? []) as Parameters<typeof planFromRow>[0][]).map(planFromRow);
      const ids = [...new Set(plans.map((p) => p.userId))];
      const { data: profs } = ids.length
        ? await supabase.from("profiles").select("id, full_name, business_name, account_type, email").in("id", ids)
        : { data: [] };
      const by = new Map((profs ?? []).map((p) => [p.id, p]));
      setRows(plans.map((p) => {
        const pr = by.get(p.userId);
        const name = (pr?.account_type === "business" ? pr?.business_name : pr?.full_name) || pr?.email || "Client";
        return { ...p, clientName: name, clientEmail: pr?.email ?? "" };
      }));
      setRuns(await planRuns(plans.map((p) => p.id), 500));
    })();
  }, []);

  const all = rows ?? [];
  const active = all.filter((p) => p.status === "active");
  const paused = all.filter((p) => p.status === "paused");
  const stopped = all.filter((p) => p.status === "stopped");
  const since = Date.now() - 30 * 86400_000;
  const refused = runs.filter((r) => r.status === "refused" && new Date(r.createdAt).getTime() > since);
  const monthly = active.reduce((s, p) => s + p.amountCad * PER_MONTH[p.frequency], 0);
  const lastRun = useMemo(() => {
    const m = new Map<string, AutobuyRun>();
    for (const r of runs) if (!m.has(r.planId)) m.set(r.planId, r);
    return m;
  }, [runs]);

  const columns: Column<Row>[] = [
    { key: "client", header: "Client", sort: (p) => p.clientName, render: (p) => <TwoLine lead={<Avatar name={p.clientName} />} primary={p.clientName} secondary={p.clientEmail} /> },
    { key: "plan", header: "Plan", sort: (p) => p.amountCad, render: (p) => <TwoLine primary={`${nf.format(p.amountCad)} $ ${FREQ[p.frequency]}`} secondary={`USDC · ${netName(p.network)}`} /> },
    { key: "ref", header: "Référence", sort: (p) => p.ref, hideBelow: 1000, render: (p) => <span style={{ color: C.t2, fontFamily: "ui-monospace, monospace", fontSize: 12.5 }}>{p.ref}</span> },
    { key: "runs", header: "Achats", align: "right", sort: (p) => p.runsCount, hideBelow: 820, render: (p) => <span style={{ color: C.t2 }}>{p.runsCount}</span> },
    {
      key: "next", header: "Dernier / prochain", align: "right", hideBelow: 760, sort: (p) => p.lastRunAt ?? "",
      render: (p) => {
        const r = lastRun.get(p.id);
        return <TwoLine primary={r ? `${day(r.createdAt)} · ${r.status === "opened" ? "ouvert" : "non ouvert"}` : "Aucun virement"} secondary={p.status === "active" ? `vers le ${day(nextExpected(p).toISOString())}` : undefined} />;
      },
    },
    { key: "status", header: "Statut", sort: (p) => p.status, render: (p) => <Pill tone={p.status === "active" ? "ok" : p.status === "paused" ? "warn" : "neutral"}>{p.status === "active" ? "Actif" : p.status === "paused" ? "En pause" : "Arrêté"}</Pill> },
  ];

  const list = filter === "live" ? active : filter === "paused" ? paused : stopped;
  const planOf = new Map(all.map((p) => [p.id, p]));

  return (
    <div>
      <StatStrip style={{ marginTop: 28 }} items={[
        { label: "Plans actifs", value: active.length },
        { label: "Par mois (équivalent)", value: `${nf.format(monthly)} $` },
        { label: "En pause", value: paused.length },
        { label: "Virements non ouverts (30 j)", value: refused.length, tone: refused.length ? "warn" : undefined },
      ]} />

      <div style={{ marginTop: 20 }}>
        <FilterChips value={filter} onChange={setFilter} options={[
          { id: "live", label: "Actifs", count: active.length },
          { id: "paused", label: "En pause", count: paused.length },
          { id: "stopped", label: "Arrêtés", count: stopped.length },
          { id: "refused", label: "Non ouverts", count: refused.length, alert: refused.length > 0 },
        ]} />
      </div>

      {filter === "refused" ? (
        refused.length === 0 ? (
          <EmptyState icon={Repeat} title="Rien à traiter" text="Tous les virements automatiques des 30 derniers jours ont ouvert un achat." />
        ) : (
          <div style={{ display: "grid", gap: 10, marginTop: 16 }}>
            {refused.map((r) => {
              const p = planOf.get(r.planId);
              return (
                <div key={r.id} style={{ background: C.l1, borderRadius: 14, padding: "14px 16px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 12, fontSize: 14, color: C.t1, fontWeight: 600 }}>
                    <span>{p?.clientName ?? "Client"} · {p?.ref}</span>
                    <span style={{ whiteSpace: "nowrap" }}>{nf.format(r.amountCad)} $ · {day(r.createdAt)}</span>
                  </div>
                  <p style={{ margin: "6px 0 0", fontSize: 13, color: C.t2, lineHeight: 1.45 }}>{r.reason}</p>
                </div>
              );
            })}
          </div>
        )
      ) : (
        <div style={{ marginTop: 16 }}>
          <DataTable
            rows={list}
            columns={columns}
            rowKey={(p) => p.id}
            initialSort={{ key: "client", dir: "asc" }}
            empty={<EmptyState icon={Repeat} title={rows ? "Aucun plan" : "Chargement…"} text={rows ? "Les clients créent leurs plans dans l'app, rubrique Achat automatique." : ""} />}
            mobile={(p) => (
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <Avatar name={p.clientName} size={34} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <TwoLine primary={p.clientName} secondary={`${nf.format(p.amountCad)} $ ${FREQ[p.frequency]} · ${netName(p.network)}`} />
                </div>
              </div>
            )}
          />
        </div>
      )}
    </div>
  );
};

export default AutobuyPlans;
