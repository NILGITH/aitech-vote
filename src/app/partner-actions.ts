"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth";
import { safeImageUrl } from "@/lib/media";
import type { ActionState } from "@/components/ui/Field";

// Les droits sont vérifiés par la base (RLS) : super admin pour tout, organisateur pour ses propres événements.
const s = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

function website(v: string): string | null {
  if (!v) return null;
  const withScheme = /^https?:\/\//i.test(v) ? v : `https://${v}`;
  try {
    const u = new URL(withScheme);
    return ["http:", "https:"].includes(u.protocol) && u.hostname.includes(".") ? u.toString() : null;
  } catch {
    return null;
  }
}

function refresh(eventId: string | null) {
  revalidatePath("/", "layout");
  revalidatePath("/admin/partenaires");
  if (eventId) revalidatePath(`/organisateur/evenements/${eventId}/partenaires`);
}

/** fixedEventId : null depuis le backoffice (l'événement vient du formulaire), sinon l'événement de l'organisateur. */
export async function savePartner(fixedEventId: string | null, id: string | null, _: ActionState, f: FormData): Promise<ActionState> {
  const me = await getCurrentProfile();
  if (!me || me.status !== "active") return { error: "Connexion requise." };
  const eventId = fixedEventId ?? (s(f, "event_id") || null);
  if (!fixedEventId && me.role !== "super_admin") return { error: "Réservé à l'administrateur." };
  const name = s(f, "name").slice(0, 80);
  if (!name) return { error: "Indiquez le nom du partenaire." };
  const raw = s(f, "website_url");
  const site = website(raw);
  if (raw && !site) return { error: "Le lien du site n'est pas valide (ex. https://www.partenaire.ci)." };
  const row = {
    event_id: eventId,
    kind: s(f, "kind") === "sponsor" ? "sponsor" : "partner",
    name,
    logo_url: safeImageUrl(s(f, "logo_url")),
    website_url: site,
    position: Math.max(0, Math.min(999, Math.round(Number(s(f, "position")) || 0))),
    is_active: f.get("is_active") === "on",
  };
  const db = await createClient();
  const { error } = id ? await db.from("partners").update(row).eq("id", id) : await db.from("partners").insert(row);
  if (error) return { error: error.code === "42501" ? "Vous ne pouvez pas gérer les partenaires de cet événement." : "Enregistrement impossible." };
  refresh(eventId);
  return { ok: true, message: id ? "Partenaire mis à jour." : "Partenaire ajouté." };
}

export async function deletePartner(id: string, eventId: string | null, _: ActionState): Promise<ActionState> {
  const db = await createClient();
  const { error } = await db.from("partners").delete().eq("id", id);
  if (error) return { error: "Suppression impossible." };
  refresh(eventId);
  return { ok: true, message: "Partenaire supprimé." };
}
