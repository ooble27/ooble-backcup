/**
 * Vérification d'entreprise (KYB) côté client : lecture du dernier dossier
 * et dépôt d'un nouveau dossier (infos, personnes, documents).
 *
 * Les documents vont dans le bucket privé « kyc », sous {uid}/kyb/…, que
 * seuls le client et l'équipe KYC peuvent lire.
 */
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { peekCache, putCache } from "@/lib/cache";

export type KybStatus = Database["public"]["Enums"]["kyc_status"];

export type OwnerRole = "director" | "owner" | "both";

export interface BusinessOwner {
  name: string;
  role: OwnerRole;
  /** Pourcentage détenu (0 pour un administrateur sans participation). */
  ownership: number;
  birthDate: string;
  country: string;
  /** Adresse de résidence (exigée pour les administrateurs et propriétaires). */
  address: string;
  /** Personne politiquement exposée, ou membre de sa famille ou proche associé : à répondre. */
  pep: "" | "no" | "yes";
}

export type EntityType = "" | "corporation" | "partnership" | "sole" | "nonprofit" | "other";
export type Volume = "" | "lt10k" | "10to50k" | "50to250k" | "gt250k";
export type Funds = "" | "operations" | "investment" | "loan" | "other";

export interface BusinessInfo {
  legalName: string;
  businessNumber: string;
  jurisdiction: string;
  address: string;
  phone: string;
  activity: string;
  website: string;
  entityType: EntityType;
  /** Numéro d'entreprise de l'ARC (NE, 9 chiffres), facultatif. */
  bn: string;
}

/** Utilisation prévue du compte et tiers éventuel (section « Utilisation du compte »). */
export interface BusinessUsage {
  volume: Volume;
  funds: Funds;
  fundsDetail: string;
  thirdParty: "" | "no" | "yes";
  thirdPartyName: string;
  thirdPartyRelation: string;
}

export const emptyUsage = (): BusinessUsage => ({ volume: "", funds: "", fundsDetail: "", thirdParty: "", thirdPartyName: "", thirdPartyRelation: "" });

/** Chiffres seulement (le client peut taper des espaces ou des tirets). */
export const digits = (s: string) => s.replace(/\D/g, "");

export type KybDocKey = "incorporation" | "registry" | "address_proof";

export const KYB_DOCS: { key: KybDocKey; required: boolean }[] = [
  { key: "incorporation", required: true },
  { key: "registry", required: true },
  { key: "address_proof", required: false },
];

export const KYB_MAX_FILE = 10 * 1024 * 1024;
export const KYB_ACCEPT = "application/pdf,image/jpeg,image/png,image/webp,image/heic";

export interface MyKyb {
  id: string;
  status: KybStatus;
  submittedAt: string;
  reviewNote: string | null;
  info: BusinessInfo;
  owners: BusinessOwner[];
  usage: BusinessUsage;
  noMajorOwner: boolean;
}

/** Dernière vérification d'entreprise connue, sans appel réseau (undefined : pas encore lue). */
export const peekMyKyb = (uid: string | null | undefined) => peekCache<MyKyb | null>(uid ? `kyb:${uid}` : null);

export async function getMyKyb(): Promise<MyKyb | null> {
  const { data: sess } = await supabase.auth.getSession();
  const uid = sess.session?.user?.id;
  if (!uid) return null;
  return putCache(`kyb:${uid}`, await fetchMyKyb(uid));
}

async function fetchMyKyb(uid: string): Promise<MyKyb | null> {
  const { data: r } = await supabase
    .from("business_verifications")
    .select("*")
    .eq("user_id", uid)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!r) return null;
  const d = ((r as { details?: unknown }).details ?? {}) as Partial<BusinessUsage> & { entityType?: EntityType; bn?: string; noMajorOwner?: boolean };
  return {
    id: r.id,
    status: r.status,
    submittedAt: r.created_at,
    reviewNote: r.review_note,
    info: {
      legalName: r.legal_name,
      businessNumber: r.business_number ?? "",
      jurisdiction: r.jurisdiction ?? "",
      address: r.address,
      phone: r.phone ?? "",
      activity: r.activity,
      website: r.website ?? "",
      entityType: d.entityType ?? "",
      bn: d.bn ?? "",
    },
    owners: ((r.owners as unknown as Partial<BusinessOwner>[]) ?? []).map((o) => ({
      name: o.name ?? "", role: o.role ?? "both", ownership: o.ownership ?? 0, birthDate: o.birthDate ?? "",
      country: o.country ?? "", address: o.address ?? "", pep: o.pep ?? "",
    })),
    usage: { ...emptyUsage(), ...d },
    noMajorOwner: !!d.noMajorOwner,
  };
}

async function upload(uid: string, key: string, file: File): Promise<string> {
  const ext = (file.name.split(".").pop() ?? "pdf").toLowerCase().replace(/[^a-z0-9]/g, "") || "pdf";
  const path = `${uid}/kyb/${key}_${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from("kyc").upload(path, file, { cacheControl: "3600", upsert: false });
  if (error) throw new Error(error.message);
  return path;
}

const clean = (s: string) => s.trim() || null;

export async function submitKyb(
  info: BusinessInfo,
  owners: BusinessOwner[],
  files: Partial<Record<KybDocKey, File>>,
  usage: BusinessUsage,
  noMajorOwner: boolean,
): Promise<{ error?: string }> {
  const { data: sess } = await supabase.auth.getSession();
  const uid = sess.session?.user?.id;
  if (!uid) return { error: "Not authenticated" };

  try {
    const documents: Partial<Record<KybDocKey, string>> = {};
    for (const d of KYB_DOCS) {
      const f = files[d.key];
      if (f) documents[d.key] = await upload(uid, d.key, f);
    }
    const { error } = await supabase.from("business_verifications").insert({
      user_id: uid,
      status: "pending",
      legal_name: info.legalName.trim(),
      business_number: clean(info.businessNumber),
      jurisdiction: clean(info.jurisdiction),
      address: info.address.trim(),
      phone: clean(info.phone),
      activity: info.activity.trim(),
      website: clean(info.website),
      documents,
      owners: owners.map((o) => ({
        name: o.name.trim(),
        role: o.role,
        ownership: Math.max(0, Math.min(100, Number(o.ownership) || 0)),
        birthDate: o.birthDate,
        country: o.country.trim(),
        address: o.address.trim(),
        pep: o.pep,
      })),
      details: {
        entityType: info.entityType,
        bn: clean(info.bn),
        volume: usage.volume,
        funds: usage.funds,
        fundsDetail: usage.funds === "other" ? usage.fundsDetail.trim() : null,
        thirdParty: usage.thirdParty,
        thirdPartyName: usage.thirdParty === "yes" ? usage.thirdPartyName.trim() : null,
        thirdPartyRelation: usage.thirdParty === "yes" ? usage.thirdPartyRelation.trim() : null,
        noMajorOwner: noMajorOwner && !owners.some((o) => o.role !== "director"),
      },
      attestation: true,
    } as never);
    if (error) return { error: error.message };
    return {};
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Upload failed" };
  }
}
