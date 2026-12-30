/**
 * Achat automatique : plans d'achat récurrents d'USDC.
 *
 * Le client crée un plan (montant, fréquence, réseau, wallet) et reçoit une référence AUTO-XXXXXXXX.
 * Il programme dans sa banque un virement Interac récurrent du même montant avec cette référence.
 * À chaque virement reçu, la fonction serveur interac-ingest ouvre l'achat au taux du moment
 * (autobuy_open_order) puis le rapproche et l'envoie comme un achat ordinaire.
 * Les écritures passent par des fonctions de la base qui refont tous les contrôles.
 */
import { supabase } from "@/integrations/supabase/client";
import type { DbNet } from "@/lib/settings";

export type AutobuyFrequency = "weekly" | "biweekly" | "monthly";
export type AutobuyStatus = "active" | "paused" | "stopped";

export interface AutobuyPlan {
  id: string;
  userId: string;
  ref: string;
  amountCad: number;
  frequency: AutobuyFrequency;
  network: DbNet;
  walletAddress: string;
  status: AutobuyStatus;
  runsCount: number;
  lastRunAt: string | null;
  createdAt: string;
}

export interface AutobuyRun {
  id: string;
  planId: string;
  orderId: string | null;
  amountCad: number;
  status: "opened" | "refused";
  reason: string | null;
  createdAt: string;
}

type PlanRow = {
  id: string; user_id: string; ref: string; amount_cad: number | string; frequency: AutobuyFrequency; network: DbNet;
  wallet_address: string; status: AutobuyStatus; runs_count: number; last_run_at: string | null; created_at: string;
};
type RunRow = { id: string; plan_id: string; order_id: string | null; amount_cad: number | string; status: "opened" | "refused"; reason: string | null; created_at: string };

export const planFromRow = (r: PlanRow): AutobuyPlan => ({
  id: r.id, userId: r.user_id, ref: r.ref, amountCad: Number(r.amount_cad), frequency: r.frequency, network: r.network,
  walletAddress: r.wallet_address, status: r.status, runsCount: r.runs_count, lastRunAt: r.last_run_at, createdAt: r.created_at,
});
const runFromRow = (r: RunRow): AutobuyRun => ({
  id: r.id, planId: r.plan_id, orderId: r.order_id, amountCad: Number(r.amount_cad), status: r.status, reason: r.reason, createdAt: r.created_at,
});

// Tables récentes : pas encore dans les types générés.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any;

// Dernière lecture gardée en mémoire : la page s'affiche aussitôt, sans carte vide qui se remplit
// ensuite. Lue en avance depuis le tableau de bord (warmAutobuy), puis relue à l'ouverture.
let cache: { uid: string; plans: AutobuyPlan[]; runs: AutobuyRun[] } | null = null;
let warming: Promise<unknown> | null = null;

/** Ce qui a déjà été lu pour ce client (ou null). */
export const peekAutobuy = (uid?: string) => (uid && cache?.uid === uid ? cache : null);

/** Mes plans (RLS : seulement les miens), les plus récents d'abord. */
export async function myPlans(): Promise<AutobuyPlan[]> {
  const { data } = await db.from("autobuy_plans").select("*").order("created_at", { ascending: false });
  return ((data ?? []) as PlanRow[]).map(planFromRow);
}

/** Plans et achats du client, lus ensemble et gardés en mémoire. */
export async function loadAutobuy(uid: string): Promise<{ plans: AutobuyPlan[]; runs: AutobuyRun[] }> {
  const plans = await myPlans();
  const runs = await planRuns(plans.map((x) => x.id));
  cache = { uid, plans, runs };
  return cache;
}

/** Lecture en avance (tableau de bord), une seule à la fois. */
export function warmAutobuy(uid?: string) {
  if (!uid || peekAutobuy(uid) || warming) return;
  warming = loadAutobuy(uid).catch(() => null).finally(() => { warming = null; });
}

/** Les achats ouverts (ou refusés) par un ou plusieurs plans. */
export async function planRuns(planIds: string[], limit = 50): Promise<AutobuyRun[]> {
  if (!planIds.length) return [];
  const { data } = await db.from("autobuy_runs").select("*").in("plan_id", planIds).order("created_at", { ascending: false }).limit(limit);
  return ((data ?? []) as RunRow[]).map(runFromRow);
}

const errText = (e: { message?: string } | null) => (e?.message ?? "").replace(/^.*?ERROR:\s*/, "") || "Erreur inconnue.";

export async function savePlan(input: { id?: string; amountCad: number; frequency: AutobuyFrequency; network: DbNet; address: string }): Promise<AutobuyPlan | { error: string }> {
  const { data, error } = await db.rpc("autobuy_save", {
    _id: input.id ?? null, _amount: input.amountCad, _frequency: input.frequency, _network: input.network, _address: input.address.trim(),
  });
  if (error) return { error: errText(error) };
  return planFromRow(data as PlanRow);
}

export async function setPlanStatus(id: string, status: AutobuyStatus): Promise<AutobuyPlan | { error: string }> {
  const { data, error } = await db.rpc("autobuy_set_status", { _id: id, _status: status });
  if (error) return { error: errText(error) };
  return planFromRow(data as PlanRow);
}

/** Le prochain virement attendu, d'après le dernier achat (ou la création du plan). Indicatif. */
export function nextExpected(p: AutobuyPlan): Date {
  const d = new Date(p.lastRunAt ?? p.createdAt);
  if (p.frequency === "monthly") d.setMonth(d.getMonth() + 1);
  else d.setDate(d.getDate() + (p.frequency === "weekly" ? 7 : 14));
  return d;
}
