import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

/**
 * Vérifications d'identité en attente d'une décision : particuliers et entreprises.
 * Sert à la pastille du menu « Vérifications » et au chiffre de Mon espace. Mis à jour en direct.
 */
export interface KycTodo { person: number; business: number; total: number }
const EMPTY: KycTodo = { person: 0, business: 0, total: 0 };

export function useKycTodo(on: boolean): KycTodo {
  const [n, setN] = useState<KycTodo>(EMPTY);
  useEffect(() => {
    if (!on) { setN(EMPTY); return; }
    // `supabase.from` doit être appelé sur le client (le détacher perd `this` et fait planter la page).
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const count = (table: string) => (supabase as any).from(table).select("id", { count: "exact", head: true }).eq("status", "pending")
      .then(({ count: c }: { count: number | null }) => c ?? 0, () => 0);
    const get = () => Promise.all([count("kyc_verifications"), count("business_verifications")])
      .then(([person, business]) => setN({ person, business, total: person + business }));
    void get();
    const ch = supabase.channel(`kyc-todo-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "kyc_verifications" }, () => void get())
      .on("postgres_changes", { event: "*", schema: "public", table: "business_verifications" }, () => void get())
      .subscribe();
    const t = window.setInterval(() => void get(), 120_000);
    return () => { void supabase.removeChannel(ch); window.clearInterval(t); };
  }, [on]);
  return n;
}
