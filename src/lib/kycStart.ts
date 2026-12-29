/** Page Vérifications : l'onglet à ouvrir en arrivant (par exemple « Entreprises » depuis Mon espace). */
let next: "person" | "business" | null = null;
export const openKycOn = (kind: "person" | "business") => { next = kind; };
export const takeKycStart = (): "person" | "business" => { const k = next ?? "person"; next = null; return k; };
