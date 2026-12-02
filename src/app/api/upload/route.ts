import { randomUUID } from "node:crypto";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentProfile } from "@/lib/auth";
import { fail, ok } from "@/lib/http";

export const runtime = "nodejs";

const MAX = 5 * 1024 * 1024;

/** Reconnaît le format réel du fichier à partir de ses premiers octets (le type annoncé ne suffit pas). */
function sniff(b: Uint8Array): { ext: string; mime: string } | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: "jpg", mime: "image/jpeg" };
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { ext: "png", mime: "image/png" };
  if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46) return { ext: "gif", mime: "image/gif" };
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return { ext: "webp", mime: "image/webp" };
  return null;
}

/**
 * Envoi d'une image.
 * scope = "site" (super admin), "event" ou "candidate" (organisateur propriétaire de l'événement),
 * "draft" (organisateur actif, avant la création de l'événement).
 */
export async function POST(req: Request) {
  const me = await getCurrentProfile();
  if (!me || me.status !== "active") return fail("Connexion requise.", 401);

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  const scope = String(form?.get("scope") ?? "");
  const eventId = String(form?.get("eventId") ?? "");
  if (!(file instanceof File)) return fail("Aucun fichier reçu.");
  if (file.size > MAX) return fail("Image trop lourde (5 Mo maximum).");

  let folder: string;
  if (scope === "site") {
    if (me.role !== "super_admin") return fail("Réservé à l'administrateur.", 403);
    folder = "site";
  } else if (scope === "event" || scope === "candidate") {
    if (!/^[0-9a-f-]{36}$/i.test(eventId)) return fail("Événement invalide.");
    const db = await createClient();
    const { data: allowed } = await db.rpc("owns_event", { e: eventId });
    if (!allowed) return fail("Vous ne gérez pas cet événement.", 403);
    folder = `events/${eventId}/${scope}`;
  } else if (scope === "draft") {
    if (!["organizer", "super_admin"].includes(me.role)) return fail("Accès refusé.", 403);
    folder = `drafts/${me.id}`;
  } else {
    return fail("Destination inconnue.");
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = sniff(bytes);
  if (!kind) return fail("Format non pris en charge : utilisez JPG, PNG, WebP ou GIF.");

  const path = `${folder}/${randomUUID()}.${kind.ext}`;
  const storage = createAdminClient().storage.from("media");
  const { error } = await storage.upload(path, bytes, { contentType: kind.mime, cacheControl: "31536000", upsert: false });
  if (error) return fail("L'envoi a échoué, réessayez.", 500);
  return ok({ url: storage.getPublicUrl(path).data.publicUrl });
}
