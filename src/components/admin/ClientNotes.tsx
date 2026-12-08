/**
 * Notes internes sur un client, partagées par toute l'équipe (lib/clientNotes.ts).
 * On ajoute, on ne modifie pas ; chaque note garde son auteur et sa date. Un administrateur peut la retirer
 * de la fiche (« Supprimer ») : elle reste conservée en base.
 */
import { useEffect, useState } from "react";
import { StickyNote } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { addNote, loadNotes, peekNotes, removeNote, type ClientNote } from "@/lib/clientNotes";
import { C, FONT } from "./adminTheme";
import { Button, Notice, TextArea } from "./ui";

const dateFmt = new Intl.DateTimeFormat("fr-CA", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

const ClientNotes = ({ userId, onAdded }: { userId: string; onAdded?: (n: ClientNote) => void }) => {
  const { user, isAdmin } = useAuth();
  const [confirm, setConfirm] = useState<string | null>(null);
  const [removing, setRemoving] = useState(false);
  const [notes, setNotes] = useState<ClientNote[] | null>(() => peekNotes(userId));
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let on = true;
    setNotes(peekNotes(userId));
    loadNotes(userId).then((n) => { if (on) setNotes(n); }).catch((e: Error) => { if (on) setErr(e.message); });
    return () => { on = false; };
  }, [userId]);

  const save = async () => {
    if (!draft.trim() || busy) return;
    setBusy(true); setErr(null);
    const res = await addNote(userId, draft, user?.name || user?.email || "Équipe");
    setBusy(false);
    if (res.error || !res.note) { setErr(res.error ?? "La note n'a pas été enregistrée."); return; }
    setNotes((prev) => [res.note!, ...(prev ?? [])]);
    setDraft("");
    onAdded?.(res.note);
  };

  const remove = async (id: string) => {
    if (removing) return;
    setRemoving(true); setErr(null);
    const res = await removeNote(userId, id);
    setRemoving(false); setConfirm(null);
    if (res.error) { setErr(res.error); return; }
    setNotes((prev) => (prev ?? []).filter((n) => n.id !== id));
  };

  return (
    <div style={{ fontFamily: FONT }}>
      <p style={{ margin: "0 0 10px", fontSize: 12.5, lineHeight: 1.55, color: C.t3 }}>Visibles par toute l'équipe. Une note ne se modifie pas{isAdmin ? " ; « Supprimer » la retire de la fiche (elle reste conservée en base)." : "."}</p>
      <style>{`.cn-act{all:unset;cursor:pointer;font-family:${FONT};font-size:12px;color:var(--a-t3);transition:color .15s}.cn-act:hover{color:var(--a-t1)}.cn-act:focus-visible{outline:2px solid var(--a-accent);outline-offset:2px;border-radius:4px}.cn-act:disabled{opacity:.5;cursor:default}`}</style>
      <TextArea rows={draft ? 3 : 2} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Ajouter une note pour l'équipe…"
        onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); void save(); } }} style={{ resize: "none" }} />
      {draft.trim() && (
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 10 }}>
          <Button size="sm" variant="ghost" onClick={() => setDraft("")} disabled={busy}>Annuler</Button>
          <Button size="sm" variant="primary" onClick={save} disabled={busy}>{busy ? "Enregistrement…" : "Ajouter la note"}</Button>
        </div>
      )}
      {err && <div style={{ marginTop: 12 }}><Notice tone="err">{err}</Notice></div>}

      {notes && notes.length === 0 && !draft && (
        <p style={{ margin: "18px 0 0", fontSize: 12.5, color: C.t3, display: "flex", alignItems: "center", gap: 8 }}>
          <StickyNote style={{ width: 15, height: 15, opacity: 0.6 }} strokeWidth={1.7} /> Aucune note pour ce client.
        </p>
      )}
      <div style={{ display: "grid", gap: 8, marginTop: notes?.length ? 16 : 0 }}>
        {(notes ?? []).map((n) => (
          <div key={n.id} style={{ padding: "12px 14px", borderRadius: 12, background: C.hover2 }}>
            <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.55, color: C.t1, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{n.body}</p>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 6, flexWrap: "wrap" }}>
              <p style={{ margin: 0, flex: 1, fontSize: 11.5, color: C.t3, fontVariantNumeric: "tabular-nums" }}>{n.author} · {dateFmt.format(new Date(n.createdAt))}</p>
              {isAdmin && (confirm === n.id ? (
                <span style={{ display: "inline-flex", gap: 10, fontSize: 12 }}>
                  <button type="button" className="cn-act" onClick={() => remove(n.id)} disabled={removing} style={{ color: C.t1 }}>{removing ? "Suppression…" : "Confirmer"}</button>
                  <button type="button" className="cn-act" onClick={() => setConfirm(null)} disabled={removing}>Annuler</button>
                </span>
              ) : (
                <button type="button" className="cn-act" onClick={() => setConfirm(n.id)} aria-label="Supprimer cette note">Supprimer</button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ClientNotes;
