import { useEffect, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { getDocumentUrl } from "@/lib/adminKyc";
import { logAdminAction } from "@/lib/audit";
import type { BusinessOwner } from "@/lib/kyb";
import { C } from "./adminTheme";
import { Button } from "./ui";
import { KeyValues, Pill, type Tone } from "./layout";
import { DocViewer, type DossierDoc } from "./Dossier";

/**
 * Fiche client › « Identité et documents » : le dernier dossier d'identité (particulier) ou d'entreprise,
 * ses renseignements et les pièces soumises, sans passer par la page Vérifications.
 * Les pièces ne s'affichent qu'à la demande ; chaque ouverture est inscrite au journal (consultation de dossier).
 */

const STATUS: Record<string, [string, Tone]> = {
  not_started: ["Non commencée", "neutral"], pending: ["À examiner", "warn"], approved: ["Vérifiée", "ok"], rejected: ["Refusée", "danger"],
};
const DOC_TYPE: Record<string, string> = { passport: "Passeport", drivers_license: "Permis de conduire", national_id: "Carte d'identité" };
const KYC_DOCS: [string, string][] = [["selfie", "Selfie"], ["id_front", "Recto"], ["id_back", "Verso"], ["address_proof", "Preuve d'adresse"]];
const KYB_DOCS: [string, string][] = [["incorporation", "Acte constitutif"], ["registry", "Registre des administrateurs"], ["address_proof", "Preuve d'adresse"]];
const ROLE: Record<string, string> = { director: "Administrateur", owner: "Propriétaire", both: "Administrateur et propriétaire" };
const ENTITY: Record<string, string> = { corporation: "Société par actions", partnership: "Société de personnes", sole: "Entreprise individuelle", nonprofit: "OBNL", other: "Autre" };
const date = (iso: string | null | undefined) => (iso ? new Date(iso).toLocaleDateString("fr-CA", { day: "numeric", month: "long", year: "numeric" }) : "—");
const first = (n: string | null | undefined) => (n ?? "").trim().split(/\s+/)[0] || null;

/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any>;

export default function ClientIdentity({ userId, business }: { userId: string; business: boolean }) {
  const [kyc, setKyc] = useState<{ last: Row | null; count: number } | null>(null);
  const [kyb, setKyb] = useState<{ last: Row | null; count: number } | null>(null);
  const [show, setShow] = useState<"kyc" | "kyb" | null>(null);

  useEffect(() => {
    let on = true;
    setShow(null);
    (supabase.from as any)("kyc_verifications").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(20)
      .then(({ data }: { data: Row[] | null }) => { if (on) setKyc({ last: data?.[0] ?? null, count: data?.length ?? 0 }); });
    if (business) {
      (supabase.from as any)("business_verifications").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(20)
        .then(({ data }: { data: Row[] | null }) => { if (on) setKyb({ last: data?.[0] ?? null, count: data?.length ?? 0 }); });
    } else setKyb(null);
    return () => { on = false; };
  }, [userId, business]);

  const open = (kind: "kyc" | "kyb", id: string) => {
    if (show === kind) { setShow(null); return; }
    setShow(kind);
    void logAdminAction({ action: kind === "kyc" ? "kyc.documents_view" : "kyb.documents_view", entityKind: kind, entityId: id, metadata: { client_user_id: userId, from: "client_profile" } });
  };
  const docs = (paths: Row | null | undefined, list: [string, string][]): DossierDoc[] => list.map(([key, label]) => ({ key, label, path: paths?.[key] ?? null }));
  const viewer = (d: DossierDoc[]) => (
    <div style={{ height: 440, marginTop: 14, padding: 12, borderRadius: 16, background: C.hover2 }}>
      <DocViewer docs={d} load={getDocumentUrl} empty={<p style={{ margin: 0, padding: 20, fontSize: 13.5, color: C.t3 }}>Aucune pièce dans ce dossier.</p>} />
    </div>
  );
  const toggle = (kind: "kyc" | "kyb", id: string, n: number) => (
    <Button size="sm" variant={show === kind ? "ghost" : undefined} onClick={() => open(kind, id)}
      icon={show === kind ? <EyeOff style={{ width: 14, height: 14 }} /> : <Eye style={{ width: 14, height: 14 }} />}>
      {show === kind ? "Masquer les pièces" : `Voir les pièces (${n})`}
    </Button>
  );
  const status = (s: string) => { const [l, t] = STATUS[s] ?? [s, "neutral" as Tone]; return <Pill tone={t} dot>{l}</Pill>; };
  const more = (n: number) => (n > 1 ? <p style={{ margin: "8px 0 0", fontSize: 12.5, color: C.t3 }}>{n} dossiers envoyés en tout ; le plus récent est affiché. Les autres restent dans Vérifications et au registre.</p> : null);

  if (!kyc || (business && !kyb)) return <p style={{ margin: 0, fontSize: 13.5, color: C.t3 }}>Chargement…</p>;

  const k = kyc.last;
  const kycDocs = docs(k?.document_paths, KYC_DOCS);
  const b = kyb?.last ?? null;
  const kybDocs = docs(b?.documents, KYB_DOCS);
  const owners = ((b?.owners ?? []) as BusinessOwner[]);
  const d = (b?.details ?? {}) as Row;

  return (
    <div style={{ display: "grid", gap: 26 }}>
      {business && (
        <div>
          <p style={{ margin: "0 0 8px", fontSize: 12.5, color: C.t3 }}>Dossier d'entreprise</p>
          {!b ? <p style={{ margin: 0, fontSize: 13.5, color: C.t3 }}>Aucun dossier d'entreprise envoyé.</p> : (
            <>
              <KeyValues items={[
                ["Statut", status(b.status)],
                ["Raison sociale", b.legal_name || "—"],
                ...(d.entityType ? [["Type", ENTITY[d.entityType] ?? d.entityType] as [string, React.ReactNode]] : []),
                ["Immatriculation", [b.business_number, b.jurisdiction].filter(Boolean).join(" · ") || "—"],
                ...(d.bn ? [["NE de l'ARC", d.bn] as [string, React.ReactNode]] : []),
                ["Siège", b.address || "—"],
                ["Activité", b.activity || "—"],
                ["Envoyé le", date(b.created_at)],
                ...(b.reviewed_at ? [["Décidé le", `${date(b.reviewed_at)}${first(b.reviewed_by_name) ? ` · ${first(b.reviewed_by_name)}` : ""}`] as [string, React.ReactNode]] : []),
                ...(b.review_note ? [["Note", b.review_note] as [string, React.ReactNode]] : []),
              ]} />
              {owners.length > 0 && (
                <div style={{ marginTop: 12 }}>
                  <p style={{ margin: "0 0 4px", fontSize: 12.5, color: C.t3 }}>Administrateurs et propriétaires</p>
                  {owners.map((o, i) => (
                    <p key={i} style={{ margin: "6px 0 0", fontSize: 13.5, lineHeight: 1.5, color: C.t1, overflowWrap: "anywhere" }}>
                      <b style={{ fontWeight: 600 }}>{o.name || "—"}</b>
                      <span style={{ color: C.t2 }}> · {ROLE[o.role] ?? o.role}{o.role !== "director" ? ` · ${o.ownership ?? 0} %` : ""}{o.birthDate ? ` · né(e) le ${o.birthDate}` : ""}{o.pep === "yes" ? " · PPE ou proche" : ""}</span>
                      {o.address && <span style={{ display: "block", fontSize: 12.5, color: C.t3 }}>{o.address}{o.country ? `, ${o.country}` : ""}</span>}
                    </p>
                  ))}
                </div>
              )}
              <div style={{ marginTop: 14 }}>{toggle("kyb", b.id, kybDocs.filter((x) => x.path).length)}</div>
              {show === "kyb" && viewer(kybDocs)}
              {more(kyb!.count)}
            </>
          )}
        </div>
      )}

      <div>
        <p style={{ margin: "0 0 8px", fontSize: 12.5, color: C.t3 }}>{business ? "Identité de la personne qui a ouvert le compte" : "Pièce d'identité"}</p>
        {!k ? <p style={{ margin: 0, fontSize: 13.5, color: C.t3 }}>{business ? "Aucune pièce d'identité sur ce compte. L'identité du responsable se trouve sur sa propre fiche (bloc Représentant)." : "Aucune vérification d'identité envoyée."}</p> : (
          <>
            <KeyValues items={[
              ["Statut", status(k.status)],
              ["Pièce", k.doc_type ? DOC_TYPE[k.doc_type] ?? k.doc_type : "Pièce d'identité"],
              ...(k.birth_date ? [["Date de naissance", k.birth_date] as [string, React.ReactNode]] : []),
              ...([k.address_line, k.city, k.province, k.postal_code].some(Boolean) ? [["Adresse", [k.address_line, k.city, k.province, k.postal_code].filter(Boolean).join(", ")] as [string, React.ReactNode]] : []),
              ...(k.occupation ? [["Profession", k.occupation] as [string, React.ReactNode]] : []),
              ["Envoyée le", date(k.created_at)],
              ...(k.reviewed_at ? [["Décidée le", `${date(k.reviewed_at)}${first(k.reviewed_by_name) ? ` · ${first(k.reviewed_by_name)}` : ""}`] as [string, React.ReactNode]] : []),
              ...(k.review_note ? [["Motif", k.review_note] as [string, React.ReactNode]] : []),
            ]} />
            <div style={{ marginTop: 14 }}>{toggle("kyc", k.id, kycDocs.filter((x) => x.path).length)}</div>
            {show === "kyc" && viewer(kycDocs)}
            {more(kyc.count)}
          </>
        )}
      </div>
    </div>
  );
}
