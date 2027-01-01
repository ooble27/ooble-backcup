/**
 * Export d'une campagne pour un envoi depuis Gmail (publipostage : Mailmeteor, YAMM, publipostage Gmail…).
 *
 * Le zip contient, pour chaque langue présente dans l'audience :
 *   - le courriel en HTML, avec deux champs à remplir : {{Prenom}} et {{Desabonnement}} ;
 *   - la liste des destinataires (CSV pour Google Sheets) : Email, Prenom, Desabonnement ;
 * plus l'objet de chaque langue et un mode d'emploi.
 *
 * Le lien de désabonnement de chaque client est son lien personnel d'Ooble : un désabonnement fait
 * depuis un courriel envoyé par Gmail est donc enregistré chez nous, comme pour nos propres envois.
 */
import { strToU8, zipSync } from "fflate";
import { renderTemplate, type EmailLang, type TemplateValues } from "@/lib/campaignTemplates";

export interface GmailRecipient { email: string; firstName: string; lang: EmailLang; unsubscribeUrl: string }

const PRENOM = "{{Prenom}}";
const DESABO = "{{Desabonnement}}";

/** Cellule CSV (guillemets doublés ; jamais de formule interprétée par le tableur). */
function cell(v: string): string {
  const s = /^[=+\-@]/.test(v) ? `'${v}` : v;
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

const slug = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "campagne";

export function buildGmailExport(input: {
  name: string;
  templateId: string;
  byLang: Record<EmailLang, TemplateValues>;
  recipients: GmailRecipient[];
}): { zip: Uint8Array; filename: string; counts: Record<EmailLang, number> } {
  const root = `Ooble-${slug(input.name)}-Gmail`;
  const files: Record<string, Uint8Array> = {};
  const counts: Record<EmailLang, number> = { fr: 0, en: 0 };
  const subjects: string[] = [];

  for (const lang of ["fr", "en"] as EmailLang[]) {
    const list = input.recipients.filter((r) => r.lang === lang);
    if (!list.length) continue;
    counts[lang] = list.length;
    const out = renderTemplate(input.templateId, input.byLang[lang], { prenom: PRENOM, entreprise: "", email: "", unsubscribeUrl: DESABO, lang });
    const label = lang === "fr" ? "francais" : "anglais";
    files[`${root}/courriel-${label}.html`] = strToU8(out.html);
    subjects.push(`${lang === "fr" ? "Français" : "Anglais"} : ${out.subject}`);
    // Prénom inconnu : une salutation, pour que « {{Prenom}}, … » reste une phrase correcte.
    const hello = lang === "fr" ? "Bonjour" : "Hi";
    const rows = ["Email,Prenom,Desabonnement", ...list.map((r) => [r.email, r.firstName.trim() || hello, r.unsubscribeUrl].map(cell).join(","))];
    files[`${root}/destinataires-${label}.csv`] = strToU8("\ufeff" + rows.join("\r\n") + "\r\n");
  }

  files[`${root}/objets.txt`] = strToU8(subjects.join("\r\n") + "\r\n");
  files[`${root}/LISEZ-MOI.txt`] = strToU8([
    `Campagne Ooble : ${input.name}`,
    `${counts.fr} destinataire(s) en français, ${counts.en} en anglais. Les personnes désabonnées sont déjà retirées.`,
    "",
    "Pour chaque langue :",
    "1. Importez destinataires-….csv dans une feuille Google Sheets (Fichier > Importer).",
    "2. Ouvrez courriel-….html dans Chrome, sélectionnez tout (Ctrl+A ou Cmd+A), copiez,",
    "   puis collez dans un nouveau brouillon Gmail. Mettez l'objet qui se trouve dans objets.txt.",
    "3. Lancez le publipostage avec votre outil (Mailmeteor, YAMM…) en choisissant la feuille et le brouillon.",
    "   {{Prenom}} et {{Desabonnement}} sont remplacés pour chaque personne par les colonnes du même nom.",
    "   Avec le publipostage intégré à Gmail, remplacez-les par @Prenom et @Desabonnement.",
    "4. Envoyez-vous d'abord un essai, et vérifiez que le bouton « Se désabonner » ouvre bien la page d'Ooble.",
    "",
    "Important :",
    "- Envoyez depuis une adresse @ooble.ca, jamais depuis une adresse personnelle.",
    "- Gardez toujours le lien de désabonnement (loi canadienne anti-pourriel). Chaque lien est personnel :",
    "  le désabonnement est enregistré directement chez Ooble.",
    "- Gmail limite les envois par jour (environ 2 000 avec Google Workspace, 500 avec un compte gratuit),",
    "  et les outils de publipostage ont leurs propres limites.",
    "- Ce fichier contient des adresses de clients : ne le partagez pas et supprimez-le après l'envoi.",
    "",
  ].join("\r\n"));

  const stamp = new Date().toISOString().slice(0, 10);
  return { zip: zipSync(files, { level: 6 }), filename: `${root}-${stamp}.zip`, counts };
}
