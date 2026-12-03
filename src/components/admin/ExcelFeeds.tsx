/**
 * Conformité › Registre › Branchement Excel : des accès en lecture seule pour brancher un classeur Excel
 * sur les registres (Données › À partir du Web). Le classeur s'actualise d'un clic, rien ne peut être
 * modifié par ce chemin. La clé s'affiche une seule fois ; un accès se révoque, il ne s'efface pas.
 */
import { useCallback, useEffect, useState } from "react";
import { Check, Copy, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { logAdminAction } from "@/lib/audit";
import { C, FONT } from "./adminTheme";
import { Button, Field, SidePanel, TextInput } from "./ui";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any;
const BASE = `${(import.meta.env.VITE_SUPABASE_URL as string | undefined) || "https://uukxacjjviiktmbikdwp.supabase.co"}/functions/v1/registres-excel`;

/** Les registres servis par la fonction registres-excel (même ordre). */
const FEED_REGISTERS: { id: string; label: string }[] = [
  { id: "operations", label: "Opérations" }, { id: "clients", label: "Clients (identités)" }, { id: "entreprises", label: "Entreprises" },
  { id: "interac", label: "Interac reçus" }, { id: "envois", label: "Envois de crypto" }, { id: "grosses", label: "Opérations de 10 000 $ et plus" },
  { id: "alertes", label: "Alertes" }, { id: "declarations", label: "Déclarations au CANAFE" }, { id: "personnel", label: "Personnel et dirigeants" },
  { id: "cocontractants", label: "Cocontractants" }, { id: "documents", label: "Documents transmis" }, { id: "modifications", label: "Modifications à déclarer" },
  { id: "banque", label: "Conciliation bancaire" }, { id: "journal", label: "Journal de l'équipe" },
];

interface Feed { id: string; label: string; token_hint: string; created_by_name: string | null; created_at: string; revoked_at: string | null; last_used_at: string | null; uses: number }

const when = (v: string | null) => (v ? new Date(v).toLocaleString("fr-CA", { dateStyle: "medium", timeStyle: "short" }) : "jamais");
const link: React.CSSProperties = { all: "unset", cursor: "pointer", fontSize: 13, color: C.t1, textDecoration: "underline", textUnderlineOffset: 4 };

function CopyLink({ url, label }: { url: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "9px 0", borderBottom: `1px solid ${C.bds}` }}>
      <span style={{ flex: 1, minWidth: 0, fontSize: 13, color: C.t1 }}>{label}</span>
      <button type="button" style={{ ...link, display: "inline-flex", alignItems: "center", gap: 6 }}
        onClick={() => { void navigator.clipboard.writeText(url).then(() => { setDone(true); setTimeout(() => setDone(false), 1800); }); }}>
        {done ? <Check style={{ width: 14, height: 14 }} /> : <Copy style={{ width: 14, height: 14 }} />}{done ? "Copié" : "Copier le lien"}
      </button>
    </div>
  );
}

export default function ExcelFeeds() {
  const [feeds, setFeeds] = useState<Feed[] | null>(null);
  const [creating, setCreating] = useState(false);
  const [label, setLabel] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data } = await db.from("register_feeds").select("id, label, token_hint, created_by_name, created_at, revoked_at, last_used_at, uses").order("created_at", { ascending: false });
    setFeeds((data ?? []) as Feed[]);
  }, []);
  useEffect(() => { void load(); }, [load]);

  const create = async () => {
    if (label.trim().length < 2) { setMsg("Indiquez à qui est destiné cet accès (prénom et poste)."); return; }
    setBusy(true); setMsg(null);
    const { data, error } = await db.rpc("create_register_feed", { _label: label.trim() });
    setBusy(false);
    if (error) { setMsg(error.message); return; }
    setToken(String(data));
    void logAdminAction({ action: "registres.excel_access_create", entityKind: "register", entityId: null, metadata: { acces: label.trim() } });
    void load();
  };
  const revoke = async (f: Feed) => {
    if (!confirm(`Révoquer l'accès « ${f.label} » ? Le classeur branché avec cette clé ne s'actualisera plus.`)) return;
    const { data: u } = await supabase.auth.getUser();
    const { error } = await db.from("register_feeds").update({ revoked_at: new Date().toISOString(), revoked_by: u.user?.id ?? null }).eq("id", f.id);
    if (error) { setMsg(error.message); return; }
    void logAdminAction({ action: "registres.excel_access_revoke", entityKind: "register", entityId: f.id, metadata: { acces: f.label } });
    void load();
  };
  const close = () => { setCreating(false); setToken(null); setLabel(""); setMsg(null); };
  const active = (feeds ?? []).filter((f) => !f.revoked_at);

  return (
    <section style={{ marginTop: 34, fontFamily: FONT }}>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 14, flexWrap: "wrap", paddingBottom: 12, borderBottom: `1px solid ${C.bds}` }}>
        <div style={{ flex: "1 1 320px", minWidth: 0 }}>
          <p style={{ margin: 0, fontSize: 14.5, color: C.t1, fontWeight: 600 }}>Branchement Excel (lecture seule)</p>
          <p style={{ margin: "3px 0 0", fontSize: 12.5, lineHeight: 1.55, color: C.t3, maxWidth: 780 }}>
            Un classeur Excel branché sur la plateforme : chaque registre dans son onglet, à jour d'un clic sur « Actualiser tout ».
            Personne ne peut rien modifier par ce chemin. Un accès par personne ; chaque lecture est inscrite au journal ; un accès se révoque à tout moment.
          </p>
        </div>
        <Button size="sm" onClick={() => setCreating(true)} icon={<Plus style={{ width: 14, height: 14 }} />}>Créer un accès</Button>
      </div>

      {feeds === null ? <p style={{ fontSize: 13, color: C.t3 }}>…</p> : feeds.length === 0 ? (
        <p style={{ margin: 0, padding: "14px 4px", fontSize: 13, color: C.t3 }}>Aucun accès. Créez-en un pour la personne qui tiendra le classeur.</p>
      ) : feeds.map((f) => (
        <div key={f.id} style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", padding: "12px 4px", borderBottom: `1px solid ${C.bds}`, opacity: f.revoked_at ? 0.5 : 1 }}>
          <div style={{ flex: "1 1 320px", minWidth: 0 }}>
            <p style={{ margin: 0, fontSize: 13.5, color: C.t1 }}>{f.label} <span style={{ color: C.t3 }}>· clé …{f.token_hint}</span></p>
            <p style={{ margin: "2px 0 0", fontSize: 12.5, color: C.t3 }}>
              Créé le {when(f.created_at)}{f.created_by_name ? ` par ${f.created_by_name}` : ""} · dernière lecture : {when(f.last_used_at)} · {f.uses} lecture{f.uses > 1 ? "s" : ""}
              {f.revoked_at ? ` · révoqué le ${when(f.revoked_at)}` : ""}
            </p>
          </div>
          {!f.revoked_at && <button type="button" style={{ ...link, color: C.t3 }} onClick={() => void revoke(f)}>Révoquer</button>}
        </div>
      ))}
      {active.length > 0 && <p style={{ margin: "10px 0 0", fontSize: 12.5, color: C.t3 }}>La clé n'est affichée qu'à la création. Clé perdue : révoquez l'accès et créez-en un nouveau.</p>}

      {creating && (
        <SidePanel title={token ? "Accès créé : branchez Excel" : "Créer un accès Excel"} subtitle="Lecture seule des registres" onClose={close} width={560}
          footer={token ? <Button variant="primary" onClick={close}>Terminé</Button> : <div style={{ display: "flex", gap: 10 }}><Button variant="primary" disabled={busy} onClick={() => void create()}>{busy ? "…" : "Créer l'accès"}</Button><Button variant="ghost" onClick={close}>Annuler</Button></div>}>
          {!token ? (
            <div style={{ display: "grid", gap: 14 }}>
              <Field label="Pour qui" hint="Ex. « Awa, ordinateur du bureau ». Un accès par personne et par poste."><TextInput value={label} onChange={(e) => setLabel(e.target.value)} autoFocus /></Field>
              {msg && <p role="alert" style={{ margin: 0, fontSize: 13, color: C.t1 }}>{msg}</p>}
            </div>
          ) : (
            <div style={{ display: "grid", gap: 16 }}>
              <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.6, color: C.t2 }}>
                Les liens ci-dessous contiennent la clé : ils ne s'afficheront plus. Copiez-les maintenant dans Excel, sur l'ordinateur de la personne, et ne les envoyez pas par courriel.
              </p>
              <ol style={{ margin: 0, paddingLeft: 20, listStyle: "decimal", fontSize: 13.5, lineHeight: 1.7, color: C.t1 }}>
                <li>Ouvrez un nouveau classeur Excel (Microsoft 365, sur Windows ou Mac).</li>
                <li>Onglet <b>Données</b> › <b>À partir du Web</b> (ou Obtenir des données › À partir d'autres sources › À partir du Web).</li>
                <li>Collez le lien d'un registre, puis <b>OK</b> › <b>Charger</b>. Le registre arrive dans un nouvel onglet.</li>
                <li>Recommencez pour chaque registre utile. Renommez les onglets si besoin.</li>
                <li>Pour mettre à jour : <b>Données</b> › <b>Actualiser tout</b>. Pour choisir des dates : flèche de la colonne « Date » › filtrer par année, mois ou jour.</li>
              </ol>
              <div>
                {FEED_REGISTERS.map((r) => <CopyLink key={r.id} label={r.label} url={`${BASE}?cle=${token}&registre=${r.id}`} />)}
              </div>
              <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.6, color: C.t3 }}>
                Une seule période : ajoutez à la fin du lien <code>&du=2026-01-01&au=2026-12-31</code>. Sans dates, le registre est complet depuis le début. Excel en anglais : ajoutez <code>&nombres=point</code>.
                Le classeur contient des renseignements personnels : gardez-le sur un poste protégé par mot de passe.
              </p>
            </div>
          )}
        </SidePanel>
      )}
    </section>
  );
}
