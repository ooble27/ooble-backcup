import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, Pause, Play, Repeat, Square } from "lucide-react";
import AppShell from "@/components/app/AppShell";
import { VerifyFirst } from "@/components/app/VerifyFirst";
import RecipientBook from "@/components/app/RecipientBook";
import { Action, Actions, ClosedPage, Facts, NetworkPick, NumberedCopy, StepHeader } from "@/components/app/Flat";
import { NET_DB, NETWORKS, openNetworks, type NetId } from "@/components/app/networks";
import { useAppSettings } from "@/lib/settings";
import { useAuth } from "@/lib/auth";
import { useNoMinOrder, useTestAccount } from "@/lib/profile";
import { useUsdtRate } from "@/hooks/useUsdtRate";
import { STAFF_TEST_MIN_CAD } from "@/lib/config";
import { getLang } from "@/lib/i18n";
import {
  loadAutobuy, nextExpected, peekAutobuy, savePlan, setPlanStatus,
  type AutobuyFrequency, type AutobuyPlan, type AutobuyRun,
} from "@/lib/autobuy";

/*
 * Achat automatique : le client programme un achat d'USDC qui revient (chaque semaine, toutes les deux
 * semaines ou chaque mois). Il crée un plan ici, puis programme dans sa banque un virement Interac
 * récurrent du même montant avec la référence AUTO- du plan. Chaque virement reçu ouvre un achat au
 * taux du moment, envoyé au wallet du plan. Rien n'est prélevé sans son virement.
 */

const FR = {
  title: "Achat automatique",
  sub: "Achetez des USDC chaque semaine ou chaque mois, sans y penser.",
  empty: "Programmez un achat qui revient : vous choisissez le montant et le wallet une seule fois, votre banque envoie le virement, Ooble envoie les USDC.",
  how1: "Vous créez un plan : montant, fréquence, wallet.",
  how2: "Dans votre banque, vous programmez un virement Interac récurrent avec la référence du plan.",
  how3: "À chaque virement reçu, les USDC partent vers votre wallet, au taux du moment.",
  newPlan: "Créer un plan",
  plans: "Mes plans",
  amountQ: "Combien à chaque achat ?",
  amount: "Montant en dollars canadiens",
  freq: "Fréquence",
  weekly: "Chaque semaine", biweekly: "Toutes les deux semaines", monthly: "Chaque mois",
  weeklyS: "/ semaine", biweeklyS: "/ 2 semaines", monthlyS: "/ mois",
  approx: "Environ {usdc} USDC à chaque achat, au taux d'aujourd'hui. Le taux appliqué est celui du jour du virement.",
  minMax: "Entre {min} $ et {max} $ par achat.",
  dest: "Vers quel réseau ?",
  destSub: "Les USDC de chaque achat arrivent sur ce réseau.",
  addr: "Votre adresse USDC",
  recap: "Vérifiez votre plan",
  recapSub: "Vous pourrez le modifier, le mettre en pause ou l'arrêter à tout moment.",
  create: "Créer le plan",
  saveEdit: "Enregistrer",
  cont: "Continuer",
  setup: "Programmez le virement dans votre banque",
  setupSub: "Une seule fois : ensuite, tout se fait tout seul.",
  recipient: "Destinataire Interac",
  exact: "Montant exact, à chaque virement",
  reference: "Référence (dans le message)",
  repeat: "Fréquence du virement",
  bankHelp: "Dans l'application de votre banque : Virement Interac, choisissez « Récurrent » ou « Programmer », indiquez la fréquence, puis mettez la référence dans le message. Le virement doit venir d'un compte à votre nom.",
  bankWarn: "Si le montant ou la référence est différent, l'achat ne s'ouvre pas tout seul : l'équipe vous contacte.",
  status: { active: "Actif", paused: "En pause", stopped: "Arrêté" },
  next: "Prochain virement attendu vers le {date}",
  nextShort: "Prochain : vers le {date}",
  pausedNote: "En pause : un virement reçu pendant la pause n'ouvre pas d'achat. Pensez à suspendre aussi le virement dans votre banque.",
  stoppedNote: "Plan arrêté : annulez aussi le virement récurrent dans votre banque.",
  pause: "Mettre en pause", resume: "Reprendre", edit: "Modifier", stop: "Arrêter le plan",
  stopQ: "Arrêter ce plan pour de bon ? Les achats passés restent dans votre historique.",
  stopYes: "Oui, arrêter", cancel: "Annuler",
  history: "Achats de ce plan",
  noRuns: "Aucun achat pour l'instant : le premier s'ouvrira à la réception de votre premier virement.",
  opened: "Achat ouvert", refused: "Non ouvert",
  see: "Voir",
  runsN: "{n} achat(s)",
  network: "Réseau", address: "Wallet", each: "À chaque achat", freqL: "Fréquence", ref: "Référence",
  closed: "L'achat automatique ouvrira en même temps que les achats.",
};
const EN: typeof FR = {
  title: "Recurring buy",
  sub: "Buy USDC every week or every month, without thinking about it.",
  empty: "Set up a purchase that repeats: you pick the amount and the wallet once, your bank sends the transfer, Ooble sends the USDC.",
  how1: "You create a plan: amount, frequency, wallet.",
  how2: "In your bank, you schedule a recurring Interac e-Transfer with the plan's reference.",
  how3: "Each time a transfer arrives, the USDC go to your wallet at the current rate.",
  newPlan: "Create a plan",
  plans: "My plans",
  amountQ: "How much each time?",
  amount: "Amount in Canadian dollars",
  freq: "Frequency",
  weekly: "Every week", biweekly: "Every two weeks", monthly: "Every month",
  weeklyS: "/ week", biweeklyS: "/ 2 weeks", monthlyS: "/ month",
  approx: "About {usdc} USDC each time at today's rate. The rate applied is the one on the day of the transfer.",
  minMax: "Between ${min} and ${max} per purchase.",
  dest: "Which network?",
  destSub: "The USDC of each purchase arrive on this network.",
  addr: "Your USDC address",
  recap: "Check your plan",
  recapSub: "You can change it, pause it or stop it at any time.",
  create: "Create the plan",
  saveEdit: "Save",
  cont: "Continue",
  setup: "Schedule the transfer in your bank",
  setupSub: "Just once: after that, everything happens on its own.",
  recipient: "Interac recipient",
  exact: "Exact amount, every transfer",
  reference: "Reference (in the message)",
  repeat: "Transfer frequency",
  bankHelp: "In your banking app: Interac e-Transfer, choose “Recurring” or “Schedule”, set the frequency, then put the reference in the message. The transfer must come from an account in your name.",
  bankWarn: "If the amount or the reference is different, the purchase won't open on its own: the team will contact you.",
  status: { active: "Active", paused: "Paused", stopped: "Stopped" },
  next: "Next transfer expected around {date}",
  nextShort: "Next: around {date}",
  pausedNote: "Paused: a transfer received during the pause doesn't open a purchase. Remember to pause the transfer in your bank too.",
  stoppedNote: "Plan stopped: also cancel the recurring transfer in your bank.",
  pause: "Pause", resume: "Resume", edit: "Edit", stop: "Stop the plan",
  stopQ: "Stop this plan for good? Past purchases stay in your history.",
  stopYes: "Yes, stop", cancel: "Cancel",
  history: "Purchases from this plan",
  noRuns: "No purchases yet: the first one opens when your first transfer arrives.",
  opened: "Purchase opened", refused: "Not opened",
  see: "View",
  runsN: "{n} purchase(s)",
  network: "Network", address: "Wallet", each: "Each purchase", freqL: "Frequency", ref: "Reference",
  closed: "Recurring buys will open at the same time as purchases.",
};

const DB_TO_NET = Object.fromEntries(Object.entries(NET_DB).map(([k, v]) => [v, k])) as Record<string, NetId>;
const short = (a: string) => (a.length > 16 ? `${a.slice(0, 8)}…${a.slice(-6)}` : a);

const AchatAuto = () => {
  const { user, isStaff, rolesLoading } = useAuth();
  const { tradingEnabled } = useAppSettings();
  const L = getLang() === "en" ? EN : FR;
  const test = useTestAccount(user?.id);
  if (!tradingEnabled && !isStaff && !test) {
    if (rolesLoading || test === null) return null;
    return <ClosedPage title={L.title} message={L.closed} />;
  }
  return <VerifyFirst title={L.title}><AchatAutoInner /></VerifyFirst>;
};

type View = { k: "list" } | { k: "plan"; id: string } | { k: "form"; step: 1 | 2 | 3 | 4; edit?: AutobuyPlan };

export const AchatAutoInner = () => {
  const en = getLang() === "en";
  const L = en ? EN : FR;
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { user, isStaff } = useAuth();
  const settings = useAppSettings();
  const { tradeMinCad, tradeDailyMaxCad, networks, interacEmail } = settings;
  const rate = useUsdtRate({ asset: "usdc" });
  const test = !!useTestAccount(user?.id);
  const noMin = useNoMinOrder(user?.id);
  const minCad = isStaff || test || noMin ? STAFF_TEST_MIN_CAD : tradeMinCad;
  const maxCad = Math.floor(test ? 200 : tradeDailyMaxCad);

  const nfCad = useMemo(() => new Intl.NumberFormat(en ? "en-CA" : "fr-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 }), [en]);
  const nfUsdc = useMemo(() => new Intl.NumberFormat(en ? "en-CA" : "fr-CA", { maximumFractionDigits: 2 }), [en]);
  const money = (n: number) => (en ? `$${nfCad.format(n)}` : `${nfCad.format(n)} $`);
  const dateText = (d: Date) => d.toLocaleDateString(en ? "en-CA" : "fr-CA", { day: "numeric", month: "long" });

  // Affichage immédiat depuis la mémoire (lue en avance au tableau de bord), puis relecture.
  const [plans, setPlans] = useState<AutobuyPlan[] | null>(() => peekAutobuy(user?.id)?.plans ?? null);
  const [runs, setRuns] = useState<AutobuyRun[]>(() => peekAutobuy(user?.id)?.runs ?? []);
  const reload = async () => {
    if (!user?.id) return;
    const r = await loadAutobuy(user.id);
    setPlans(r.plans);
    setRuns(r.runs);
  };
  useEffect(() => { void reload(); }, [user?.id]);

  // La vue est dans l'adresse (?plan=… ou ?nouveau=1) : le bouton Retour du navigateur fonctionne.
  const view: View = params.get("plan")
    ? { k: "plan", id: params.get("plan")! }
    : params.get("nouveau")
      ? { k: "form", step: (Number(params.get("nouveau")) || 1) as 1 | 2 | 3 | 4 }
      : { k: "list" };
  const go = (next: Record<string, string> | null) => { setParams(next ?? {}); window.scrollTo(0, 0); };

  // Formulaire (création ou modification).
  const [editing, setEditing] = useState<AutobuyPlan | null>(null);
  const [amount, setAmount] = useState("");
  const [freq, setFreq] = useState<AutobuyFrequency>("monthly");
  const [net, setNet] = useState<NetId | null>(null);
  const [address, setAddress] = useState("");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [confirmStop, setConfirmStop] = useState(false);

  const value = Number(amount.replace(/\s/g, "").replace(",", ".")) || 0;
  const amountOk = value >= minCad && value <= maxCad;
  const network = NETWORKS.find((n) => n.id === net) ?? null;
  const nets = openNetworks(networks, "buy", "usdc");
  const freqLabel = (f: AutobuyFrequency) => L[f];
  const freqShort = (f: AutobuyFrequency) => L[`${f}S` as "weeklyS"];

  const startNew = () => {
    setEditing(null); setAmount(""); setFreq("monthly"); setNet(null); setAddress(""); setErr(null);
    go({ nouveau: "1" });
  };
  const startEdit = (p: AutobuyPlan) => {
    setEditing(p); setAmount(String(p.amountCad)); setFreq(p.frequency); setNet(DB_TO_NET[p.network] ?? null);
    setAddress(p.walletAddress); setErr(null);
    go({ nouveau: "1" });
  };

  const submit = async () => {
    if (saving || !net) return;
    setSaving(true); setErr(null);
    const res = await savePlan({ id: editing?.id, amountCad: value, frequency: freq, network: NET_DB[net], address });
    setSaving(false);
    if ("error" in res) { setErr(res.error); return; }
    await reload();
    setEditing(null);
    go({ plan: res.id });
  };

  const changeStatus = async (p: AutobuyPlan, s: AutobuyPlan["status"]) => {
    setSaving(true); setErr(null);
    const res = await setPlanStatus(p.id, s);
    setSaving(false); setConfirmStop(false);
    if ("error" in res) { setErr(res.error); return; }
    await reload();
  };

  // ── Formulaire ────────────────────────────────────────────────────────────────────────────
  if (view.k === "form") {
    const back = (s: number) => () => (s <= 1 ? go(editing ? { plan: editing.id } : null) : go({ nouveau: String(s - 1) }));
    if (view.step === 1) {
      return (
        <AppShell center lead={<StepHeader title={L.amountQ} onBack={back(1)} step={1} total={4} />}>
          <p className="ac-k">{L.amount}</p>
          <div className="ab-amount">
            <input inputMode="decimal" aria-label={L.amount} className="ab-num" placeholder="0" value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/[^\d.,]/g, ""))} />
            <span className="ab-cur">$ CAD</span>
          </div>
          <p className="ac-help" style={{ textAlign: "left" }}>
            {value > 0 && rate.buy > 0 ? L.approx.replace("{usdc}", nfUsdc.format(value / rate.buy)) : L.minMax.replace("{min}", String(minCad)).replace("{max}", String(maxCad))}
          </p>
          {value > 0 && !amountOk && <p className="ac-note">{L.minMax.replace("{min}", String(minCad)).replace("{max}", String(maxCad))}</p>}

          <p className="ac-k mt-8">{L.freq}</p>
          <div className="ac-opts mt-3 flex-wrap" role="group" aria-label={L.freq}>
            {(["weekly", "biweekly", "monthly"] as AutobuyFrequency[]).map((f) => (
              <button key={f} type="button" aria-pressed={freq === f} onClick={() => setFreq(f)}>{freqLabel(f)}</button>
            ))}
          </div>
          <Actions><Action disabled={!amountOk} onClick={() => go({ nouveau: "2" })}>{L.cont}</Action></Actions>
        </AppShell>
      );
    }
    if (view.step === 2) {
      return (
        <AppShell center lead={<StepHeader title={L.dest} sub={L.destSub} onBack={back(2)} step={2} total={4} />}>
          <NetworkPick list={nets} value={net} onPick={(id) => { if (id !== net) setAddress(""); setNet(id); }} />
          <Actions><Action disabled={!net || !amountOk} onClick={() => go({ nouveau: "3" })}>{L.cont}</Action></Actions>
        </AppShell>
      );
    }
    if (view.step === 3) {
      return (
        <AppShell center lead={<StepHeader title={L.addr} sub={network ? `${network.name} · ${network.tag}` : undefined} onBack={back(3)} step={3} total={4} />}>
          <input type="text" spellCheck={false} autoCapitalize="none" aria-label={L.addr} placeholder={`${L.addr} ${network?.tag ?? ""}`}
            value={address} onChange={(e) => setAddress(e.target.value.trim())} className="ac-in mono mt-2" />
          <RecipientBook kind="wallet" network={net} value={address} onPick={setAddress} />
          <Actions><Action disabled={address.length < 12 || !net} onClick={() => go({ nouveau: "4" })}>{L.cont}</Action></Actions>
        </AppShell>
      );
    }
    return (
      <AppShell center lead={<StepHeader title={L.recap} sub={L.recapSub} onBack={back(4)} step={4} total={4} />}>
        <Facts rows={[
          { label: L.each, value: `${money(value)} CAD` },
          { label: L.freqL, value: freqLabel(freq) },
          { label: L.network, value: network ? `${network.name} · ${network.tag}` : "—" },
          { label: L.address, value: short(address), mono: true },
        ]} />
        {err && <p className="ac-note">{err}</p>}
        <Actions><Action disabled={saving || !amountOk || !net} onClick={submit}>{editing ? L.saveEdit : L.create}</Action></Actions>
      </AppShell>
    );
  }

  // ── Fiche d'un plan ───────────────────────────────────────────────────────────────────────
  if (view.k === "plan") {
    const p = plans?.find((x) => x.id === view.id);
    if (!plans) return <AppShell bare>{null}</AppShell>;
    if (!p) return <AppShell center><Actions><Action onClick={() => go(null)}>{L.plans}</Action></Actions></AppShell>;
    const n = NETWORKS.find((x) => x.id === DB_TO_NET[p.network]);
    const mine = runs.filter((r) => r.planId === p.id);
    return (
      <AppShell header={<StepHeader title={`${money(p.amountCad)} ${freqShort(p.frequency)}`} sub={`USDC · ${n?.name ?? p.network} · ${L.status[p.status]}`} onBack={() => go(null)} />}>
        {p.status !== "stopped" && (
          <>
            <p className="ac-k">{L.setup}</p>
            <p className="ac-help" style={{ textAlign: "left", marginTop: 4 }}>{L.setupSub}</p>
            <div className="mt-3">
              <NumberedCopy n={1} label={L.recipient} value={interacEmail} mono />
              <NumberedCopy n={2} label={L.exact} value={money(p.amountCad)} />
              <NumberedCopy n={3} label={L.reference} value={p.ref} mono mark />
              <NumberedCopy n={4} label={L.repeat} value={freqLabel(p.frequency)} />
            </div>
            <p className="ac-help" style={{ textAlign: "left" }}>{L.bankHelp}</p>
            <p className="ac-help" style={{ textAlign: "left" }}>{L.bankWarn}</p>
          </>
        )}

        <div className="mt-6">
          {p.status === "active" && <p className="ab-next"><Repeat className="h-4 w-4" strokeWidth={2.2} />{L.next.replace("{date}", dateText(nextExpected(p)))}</p>}
          {p.status === "paused" && <p className="ac-note">{L.pausedNote}</p>}
          {p.status === "stopped" && <p className="ac-note">{L.stoppedNote}</p>}
          <Facts rows={[
            { label: L.ref, value: p.ref, mono: true },
            { label: L.network, value: n ? `${n.name} · ${n.tag}` : p.network },
            { label: L.address, value: short(p.walletAddress), mono: true },
          ]} />
        </div>

        {err && <p className="ac-note">{err}</p>}
        {p.status !== "stopped" && !confirmStop && (
          <Actions>
            {p.status === "active"
              ? <Action quiet disabled={saving} onClick={() => changeStatus(p, "paused")}><Pause className="h-4 w-4" />{L.pause}</Action>
              : <Action disabled={saving} onClick={() => changeStatus(p, "active")}><Play className="h-4 w-4" />{L.resume}</Action>}
            <Action quiet onClick={() => startEdit(p)}>{L.edit}</Action>
            <Action quiet onClick={() => setConfirmStop(true)}><Square className="h-4 w-4" />{L.stop}</Action>
          </Actions>
        )}
        {confirmStop && (
          <div className="ab-confirm">
            <p>{L.stopQ}</p>
            <Actions>
              <Action disabled={saving} onClick={() => changeStatus(p, "stopped")}>{L.stopYes}</Action>
              <Action quiet onClick={() => setConfirmStop(false)}>{L.cancel}</Action>
            </Actions>
          </div>
        )}

        <p className="ac-k mt-10">{L.history}</p>
        {mine.length === 0 ? (
          <p className="ac-help" style={{ textAlign: "left" }}>{L.noRuns}</p>
        ) : (
          <div className="ac-lines mt-2">
            {mine.map((r) => (
              <div key={r.id} className="ac-kv">
                <span>{new Date(r.createdAt).toLocaleDateString(en ? "en-CA" : "fr-CA", { day: "numeric", month: "short", year: "numeric" })} · {r.status === "opened" ? L.opened : L.refused}</span>
                {r.orderId ? <Link to={`/app/activite/${r.orderId}`} className="font-medium underline underline-offset-2">{money(r.amountCad)} · {L.see}</Link> : <span>{money(r.amountCad)}</span>}
              </div>
            ))}
          </div>
        )}
      </AppShell>
    );
  }

  // ── Liste ─────────────────────────────────────────────────────────────────────────────────
  const live = (plans ?? []).filter((p) => p.status !== "stopped");
  const stopped = (plans ?? []).filter((p) => p.status === "stopped");
  return (
    // Première lecture (sans mémoire) : le titre seul, sans carte vide qui se remplirait ensuite.
    <AppShell bare={!plans} header={<StepHeader title={L.title} sub={L.sub} onBack={() => navigate("/app")} />}>
      {plans && plans.length === 0 && (
        <div className="ab-intro">
          <p className="ab-lead">{L.empty}</p>
          <ol className="ab-how">
            <li><span>1</span>{L.how1}</li>
            <li><span>2</span>{L.how2}</li>
            <li><span>3</span>{L.how3}</li>
          </ol>
        </div>
      )}

      {live.length > 0 && (
        <>
          <p className="ac-k">{L.plans}</p>
          <div className="ab-list">
            {live.map((p) => <PlanRow key={p.id} p={p} L={L} money={money} label={freqShort(p.frequency)} onOpen={() => go({ plan: p.id })} next={p.status === "active" ? L.nextShort.replace("{date}", dateText(nextExpected(p))) : undefined} />)}
          </div>
        </>
      )}

      {plans && live.length < 3 && (
        <Actions><Action onClick={startNew}>{L.newPlan}</Action></Actions>
      )}

      {stopped.length > 0 && (
        <div className="mt-10 ab-list ab-old">
          {stopped.map((p) => <PlanRow key={p.id} p={p} L={L} money={money} label={freqShort(p.frequency)} onOpen={() => go({ plan: p.id })} />)}
        </div>
      )}
    </AppShell>
  );
};

const PlanRow = ({ p, L, money, label, onOpen, next }: { p: AutobuyPlan; L: typeof FR; money: (n: number) => string; label: string; onOpen: () => void; next?: string }) => {
  const n = NETWORKS.find((x) => x.id === DB_TO_NET[p.network]);
  return (
    <button type="button" className="ab-row" onClick={onOpen}>
      <img src="/coins/usdc.svg" alt="" className="h-9 w-9 shrink-0" />
      <span className="min-w-0 flex-1 text-left">
        <span className="ab-amt">{money(p.amountCad)} <small>{label}</small></span>
        <span className="ab-meta">{n?.name ?? p.network}{p.runsCount ? ` · ${L.runsN.replace("{n}", String(p.runsCount))}` : ""}</span>
        {next && <span className="ab-meta">{next}</span>}
      </span>
      <span className={`ab-pill ${p.status}`}>{L.status[p.status]}</span>
      <ArrowRight className="h-[18px] w-[18px] shrink-0" strokeWidth={2} />
    </button>
  );
};

const AB_CSS = `
.ab-intro { padding: 2px 0 4px; }
.ab-lead { font-size: 16px; line-height: 1.5; color: var(--ink); }
.ab-how { margin: 18px 0 0; padding: 0; list-style: none; display: grid; gap: 12px; }
.ab-how li { display: flex; gap: 12px; align-items: flex-start; font-size: 14px; line-height: 1.45; color: var(--ink); }
.ab-how li span { flex-shrink: 0; width: 24px; height: 24px; border-radius: 999px; border: 2px solid var(--ink); display: grid; place-items: center; font-size: 12px; font-weight: 600; }
.ab-list { display: grid; gap: 10px; margin-top: 10px; }
.ab-row { display: flex; align-items: center; gap: 12px; width: 100%; box-sizing: border-box; min-width: 0; padding: 14px 14px; border: 2px solid var(--ink); border-radius: 18px; background: var(--paper); cursor: pointer; font: inherit; color: var(--ink); text-align: left; }
.ab-row:focus-visible { outline: 2px solid var(--ink); outline-offset: 3px; }
.ab-amt { display: block; font-size: 18px; font-weight: 600; font-variant-numeric: tabular-nums; }
.ab-amt small { font-size: 13px; font-weight: 500; color: var(--t3); }
.ab-meta { display: block; font-size: 12.5px; color: var(--t3); margin-top: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ab-pill { flex-shrink: 0; font-size: 12px; font-weight: 600; padding: 3px 10px; border-radius: 999px; border: 1.5px solid var(--ink); }
.ab-pill.active { background: var(--ink); color: var(--paper); }
.ab-pill.stopped { opacity: .6; }
.ab-old .ab-row { opacity: .7; }
.ab-confirm { margin-top: 24px; padding: 16px 18px; border: 2px solid var(--ink); border-radius: 18px; }
.ab-confirm p { font-size: 15px; color: var(--ink); }
.ab-confirm > div { margin-top: 14px; }
`;

/* Styles de la page, chargés une fois pour toutes les vues. */
const AB_FORM_CSS = `
.ab-amount { display: flex; align-items: baseline; gap: 10px; margin-top: 6px; border-bottom: 2px solid var(--ink); padding-bottom: 6px; }
.ab-num { flex: 1; min-width: 0; border: none; background: none; outline: none; font: inherit; font-size: 44px; font-weight: 600; color: var(--ink); font-variant-numeric: tabular-nums; padding: 0; }
.ab-cur { font-size: 16px; font-weight: 500; color: var(--t3); }
.ab-next { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 500; color: var(--ink); margin-bottom: 10px; }
`;
if (typeof document !== "undefined" && !document.getElementById("ab-form-css")) {
  const s = document.createElement("style");
  s.id = "ab-form-css";
  s.textContent = AB_FORM_CSS + AB_CSS;
  document.head.appendChild(s);
}

export default AchatAuto;
