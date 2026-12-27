import { useEffect, useState } from "react";
import { prefetchOrder } from "@/lib/orderDetailCache";
import { ArrowRight, Hand, Inbox, Loader2 } from "lucide-react";
import { CURRENT_OPERATOR, nfCad, nfUsdt, type AdminOrder } from "@/lib/adminOrders";
import { C } from "./adminTheme";
import { Button } from "./ui";
import { EmptyState, Tabs } from "./layout";
import { NETWORKS, type NetId } from "@/components/app/networks";
import { QueueWait } from "./viz";
import { OrderChannel, OrderStatusPill, ageShort, typeLabel } from "./orderBits";
import { assetSymbol } from "@/lib/assets";

interface Props {
  orders: AdminOrder[];
  onOpen: (order: AdminOrder) => void;
  onPatch: (id: string, changes: Partial<AdminOrder>) => void;
}

type SubTab = "queue" | "mine" | "others";

/**
 * File d'attente : les commandes actives (en attente de paiement, payées,
 * en cours). On en prend une avant de la traiter : elle se verrouille pour le
 * reste de l'équipe.
 */
const OrdersQueue = ({ orders, onOpen, onPatch }: Props) => {
  const [tab, setTab] = useState<SubTab>("queue");
  const [sellsOnly, setSellsOnly] = useState(false);

  const active = orders.filter((o) => o.status === "attente" || o.status === "recu" || o.status === "cours");
  const unassigned = active.filter((o) => !o.assignedTo);
  const mine = active.filter((o) => o.assignedTo === CURRENT_OPERATOR);
  const others = active.filter((o) => o.assignedTo && o.assignedTo !== CURRENT_OPERATOR);

  const base = tab === "queue" ? unassigned : tab === "mine" ? mine : others;
  const list = sellsOnly ? base.filter((o) => o.type === "sell") : base;
  // Les commandes actives sont peu nombreuses : leurs fiches sont préparées d'avance.
  useEffect(() => { active.slice(0, 15).forEach((o) => prefetchOrder(o.id, o.userId)); }, [active.map((o) => o.id).join()]); // eslint-disable-line react-hooks/exhaustive-deps
  // On ne prend qu'une commande payée que le système n'est pas déjà en train d'envoyer.
  const claimable = (o: AdminOrder) => o.status === "recu" && !o.autoSending;
  const empty = {
    queue: "Aucune commande à prendre pour le moment.",
    mine: "Vous n'avez aucune commande en charge. Prenez-en une dans la file.",
    others: "Aucune commande n'est traitée par un autre membre.",
  }[tab];

  const action = (o: AdminOrder) => (
    <span style={{ display: "inline-flex", gap: 6 }} onClick={(e) => e.stopPropagation()}>
      {tab === "queue" && (claimable(o)
        ? <Button size="sm" variant="primary" icon={<Hand style={{ width: 14, height: 14 }} />} onClick={() => onPatch(o.id, { assignedTo: CURRENT_OPERATOR })}>Prendre</Button>
        : <span style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 12.5, color: C.t3, whiteSpace: "nowrap" }}>
            {o.autoSending || o.status === "cours" ? <><Loader2 style={{ width: 13, height: 13, animation: "spin 1.2s linear infinite" }} />Oli envoie</> : "Attend le paiement"}
          </span>)}
      {tab === "mine" && <>
        <Button size="sm" variant="ghost" onClick={() => onPatch(o.id, { assignedTo: null })}>Libérer</Button>
        <Button size="sm" variant="primary" onClick={() => onOpen(o)}>Traiter</Button>
      </>}
      {tab === "others" && <>
        <span style={{ display: "inline-flex", alignItems: "center", fontSize: 12.5, color: C.t2, whiteSpace: "nowrap" }}>Prise par {o.assignedTo}</span>
        <Button size="sm" onClick={() => onOpen(o)}>Ouvrir</Button>
      </>}
    </span>
  );


  return (
    <div>
      <style>{QUEUE_CSS}</style>
      <QueueWait orders={active} onOpen={onOpen} mine={mine.length} unassigned={unassigned.length} />

      <MyDay orders={orders} active={active} claimable={claimable}
        onTake={(o) => { onPatch(o.id, { assignedTo: CURRENT_OPERATOR }); onOpen({ ...o, assignedTo: CURRENT_OPERATOR }); }}
        onSells={() => { setSellsOnly(true); setTab("queue"); }} />

      {sellsOnly && (
        <p style={{ margin: "22px 0 0", fontSize: 13, color: C.t2 }}>
          Ventes seulement · <button type="button" onClick={() => setSellsOnly(false)} style={{ all: "unset", cursor: "pointer", color: C.t1, textDecoration: "underline", textUnderlineOffset: 3 }}>tout afficher</button>
        </p>
      )}

      <Tabs style={{ marginTop: 28 }} value={tab} onChange={setTab} items={[
        { id: "queue", label: "À prendre", count: unassigned.length },
        { id: "mine", label: "Mes commandes", count: mine.length },
        { id: "others", label: "Par l'équipe", count: others.length },
      ]} />

      {list.length === 0 ? (
        <div style={{ marginTop: 18 }}><EmptyState icon={Inbox} title="Rien ici" text={empty} /></div>
      ) : (
        <div className="oq-grid">
          {[...list].sort((a, b) => b.createdMinsAgo - a.createdMinsAgo).map((o) => {
            const hot = o.status === "recu" && !o.autoSending;
            const sell = o.type === "sell";
            const sym = assetSymbol(o.asset);
            const net = NETWORKS.find((n) => n.id === o.network);
            return (
              <div key={o.id} role="button" tabIndex={0} className={`oq-card oq-item${hot ? " hot" : ""}`}
                onClick={() => onOpen(o)} onMouseEnter={() => prefetchOrder(o.id, o.userId)}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(o); } }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <QAvatar name={o.clientName} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14.5, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{o.clientName}</div>
                    <div style={{ fontSize: 12, color: C.t3 }}>{typeLabel(o)} · {o.ref}{o.isTest ? " · test" : ""}</div>
                  </div>
                  <QRing step={STEP[o.status] ?? 0} hot={hot} />
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 18 }}>
                  <QCoin asset={o.asset} net={net?.id} />
                  <div style={{ minWidth: 0 }}>
                    <QMoney v={sell ? o.usdt : o.cad} cur={sell ? sym : "$"} />
                    <div style={{ fontSize: 12, color: C.t3 }}>
                      {sell ? `${nfCad.format(o.cad)} $ par Interac` : `${nfUsdt.format(o.usdt)} ${sym}${net ? ` · ${net.name}` : ""}`}
                    </div>
                  </div>
                </div>
                <div className="oq-foot">
                  <OrderStatusPill status={o.status} />
                  <span style={{ marginLeft: "auto", fontSize: 12, color: o.status === "recu" && o.createdMinsAgo > 30 ? C.warnText : C.t3 }}>{ageShort(o.createdMinsAgo)}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 12 }}>{action(o)}</div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

/**
 * « Ma journée » : ce qu'un opérateur doit savoir en arrivant, en trois repères.
 * À traiter maintenant (et prendre la plus ancienne d'un geste), les ventes à verser par Interac,
 * et ce qui est terminé aujourd'hui.
 */
const dayFmt = new Intl.DateTimeFormat("fr-CA", { weekday: "long", day: "numeric", month: "long" });

function MyDay({ orders, active, claimable, onTake, onSells }: {
  orders: AdminOrder[]; active: AdminOrder[]; claimable: (o: AdminOrder) => boolean;
  onTake: (o: AdminOrder) => void; onSells: () => void;
}) {
  const toTake = active.filter((o) => !o.assignedTo && claimable(o)).sort((a, b) => b.createdMinsAgo - a.createdMinsAgo);
  const oldest = toTake[0];
  const sells = active.filter((o) => o.type === "sell" && o.status === "recu" && (!o.assignedTo || o.assignedTo === CURRENT_OPERATOR));
  const sellsCad = sells.reduce((n, o) => n + o.cad, 0);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const doneToday = orders.filter((o) => o.status === "termine" && o.updatedAt && new Date(o.updatedAt) >= today);
  const mineToday = doneToday.filter((o) => o.assignedTo === CURRENT_OPERATOR);

  const cell = (label: string, value: React.ReactNode, sub: React.ReactNode, action?: React.ReactNode, hot?: boolean) => (
    <div className={`oq-card${hot ? " hot" : ""}`}>
      <p style={{ margin: 0, fontSize: 11, letterSpacing: ".14em", textTransform: "uppercase", fontWeight: 500, color: C.t3 }}>{label}</p>
      <p style={{ margin: "4px 0 0", fontSize: 30, fontWeight: 600, letterSpacing: "-0.035em", fontVariantNumeric: "tabular-nums", lineHeight: 1.15 }}>{value}</p>
      <p style={{ margin: "2px 0 0", fontSize: 12.5, color: C.t3, lineHeight: 1.5 }}>{sub}</p>
      {action && <div style={{ marginTop: "auto", paddingTop: 14 }}>{action}</div>}
    </div>
  );

  return (
    <section aria-label="Ma journée" style={{ marginTop: 26 }}>
      <p style={{ margin: "0 0 12px", fontSize: 13, color: C.t2 }}>
        Ma journée <span style={{ color: C.t3 }}>· {dayFmt.format(new Date())}</span>
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14 }}>
        {cell("À traiter maintenant",
          <span style={{ color: toTake.length ? C.coral : C.t1 }}>{toTake.length}</span>,
          oldest ? <>La plus ancienne attend depuis {ageShort(oldest.createdMinsAgo)}.</> : "Rien en attente : tout est pris en charge.",
          oldest && <Button size="sm" variant="primary" icon={<Hand style={{ width: 14, height: 14 }} />} onClick={() => onTake(oldest)}>Prendre la plus ancienne</Button>, toTake.length > 0)}
        {cell("Ventes à verser par Interac",
          sells.length,
          sells.length ? <>{nfCad.format(sellsCad)} $ à envoyer aux clients.</> : "Aucun virement à envoyer.",
          sells.length > 0 && <Button size="sm" variant="ghost" icon={<ArrowRight style={{ width: 14, height: 14 }} />} onClick={onSells}>Voir les ventes</Button>)}
        {cell("Terminées aujourd'hui",
          <span style={{ color: doneToday.length ? C.sage : C.t1 }}>{doneToday.length}</span>,
          doneToday.length ? <>Dont {mineToday.length} par vous · {nfCad.format(doneToday.reduce((n, o) => n + o.cad, 0))} $ échangés.</> : "Aucune commande terminée pour l'instant.")}
      </div>
    </section>
  );
}

/** Étapes franchies sur 4 : créée, payée, envoi, terminée. */
const STEP: Partial<Record<AdminOrder["status"], number>> = { attente: 1, recu: 2, cours: 3, termine: 4 };
const nf2 = new Intl.NumberFormat("fr-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const hue = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);

const QUEUE_CSS = `
.oq-card { background: var(--a-l1); border-radius: 22px; padding: 20px 22px; min-width: 0; display: flex; flex-direction: column; }
.dark .oq-card.hot { box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--a-coral) 45%, transparent); }
.oq-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 14px; margin-top: 18px; }
.oq-item { padding: 18px; cursor: pointer; transition: transform .3s cubic-bezier(.22,1,.36,1), box-shadow .3s; }
.oq-item:hover { transform: translateY(-3px); box-shadow: ${C.shadowHeavy}; }
.dark .oq-item.hot:hover { box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--a-coral) 60%, transparent), ${C.shadowHeavy}; }
.oq-item:focus-visible { outline: 2px solid ${C.accent}; outline-offset: 3px; }
.oq-foot { display: flex; align-items: center; gap: 8px; margin-top: 16px; padding-top: 13px; border-top: 1px solid ${C.bds}; font-size: 13px; }
.oq-av { border-radius: 99px; flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center; font-weight: 600;
  background: hsl(var(--h) 55% 92%); color: hsl(var(--h) 45% 30%); }
.dark .oq-av { background: hsl(var(--h) 30% 24%); color: hsl(var(--h) 45% 80%); }
@media (prefers-reduced-motion: reduce) { .oq-item { transition: none; } }
`;

function QAvatar({ name, size = 36 }: { name: string; size?: number }) {
  const ini = name.split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "?";
  return <span aria-hidden className="oq-av" style={{ width: size, height: size, fontSize: size * 0.36, ["--h" as string]: hue(name) }}>{ini}</span>;
}

/** Montant : partie entière en gras, décimales et devise plus discrètes. */
function QMoney({ v, cur, size = 24 }: { v: number; cur: string; size?: number }) {
  const [a, b] = nf2.format(v).split(",");
  return (
    <span style={{ whiteSpace: "nowrap", letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums" }}>
      <span style={{ fontSize: size, fontWeight: 600 }}>{a}</span>
      <span style={{ fontSize: size * 0.68, opacity: 0.45, fontWeight: 500 }}>,{b}</span>
      <span style={{ fontSize: size * 0.68, fontWeight: 500, opacity: 0.8, marginLeft: 5 }}>{cur}</span>
    </span>
  );
}

/** Icône de la cryptomonnaie avec le logo du réseau posé dessus. */
function QCoin({ asset, net, size = 34 }: { asset?: string; net?: NetId; size?: number }) {
  return (
    <span style={{ position: "relative", width: size, height: size, flexShrink: 0, display: "inline-block" }}>
      <img src={`/coins/${asset === "usdt" ? "usdt" : "usdc"}.svg`} alt="" width={size} height={size} style={{ display: "block", borderRadius: 99 }} draggable={false} />
      {net && <img src={`/coins/${net}.svg`} alt="" width={size * 0.5} height={size * 0.5} draggable={false}
        style={{ position: "absolute", right: -4, bottom: -3, borderRadius: 99, boxShadow: `0 0 0 2px ${C.l1}` }} />}
    </span>
  );
}

/** Anneau en 4 segments : étapes franchies, étape en cours (corail si l'équipe doit agir). */
function QRing({ step, hot, size = 40 }: { step: number; hot: boolean; size?: number }) {
  const r = size / 2 - 3, c = 2 * Math.PI * r, seg = c / 4;
  return (
    <span style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)", display: "block" }} aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <circle key={i} cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={3} strokeLinecap="round"
            stroke={i < step ? C.brand : i === step && step < 4 ? (hot ? C.coral : C.t3) : C.l3}
            strokeDasharray={`${seg - 5} ${c - seg + 5}`} strokeDashoffset={-i * seg - 2.5} />
        ))}
      </svg>
      <span style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: C.t2, fontVariantNumeric: "tabular-nums" }}>{step}/4</span>
    </span>
  );
}

export default OrdersQueue;
