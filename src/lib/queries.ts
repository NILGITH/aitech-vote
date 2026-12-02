import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Candidate, CandidateStat, Category, EventRow } from "@/lib/types";

export type EventBundle = {
  event: EventRow;
  categories: Category[];
  candidates: Candidate[];
  stats: Record<string, CandidateStat>;
};

export type PublicEvent = EventRow & { candidates_count: number; total_votes: number; faces: { name: string; src: string | null }[] };

export async function getPublicEvents(limit = 24): Promise<PublicEvent[]> {
  const db = await createClient();
  const { data: events } = await db
    .from("events")
    .select("*")
    .in("status", ["published", "closed"])
    .order("status", { ascending: false })
    .order("vote_closes_at", { ascending: true, nullsFirst: false })
    .limit(limit);
  if (!events?.length) return [];
  const ids = events.map((e) => e.id);
  const { data: stats } = await db.from("candidate_stats").select("event_id, total_votes").in("event_id", ids);
  const { data: cands } = await db.from("candidates").select("event_id, display_name, photo_url").in("event_id", ids).eq("is_published", true).order("position");
  return (events as EventRow[]).map((e) => ({
    ...e,
    total_votes: (stats ?? []).filter((s) => s.event_id === e.id).reduce((a, s) => a + Number(s.total_votes), 0),
    candidates_count: (cands ?? []).filter((c) => c.event_id === e.id).length,
    faces: (cands ?? []).filter((c) => c.event_id === e.id).slice(0, 4).map((c) => ({ name: c.display_name as string, src: (c.photo_url as string | null) ?? null })),
  }));
}

/** Chiffres globaux affichés sur l'accueil (votes, événements, candidats). */
export async function getPlatformCounters() {
  const db = await createClient();
  const [{ data: stats }, { count: events }, { count: candidates }] = await Promise.all([
    db.from("candidate_stats").select("total_votes"),
    db.from("events").select("id", { count: "exact", head: true }).in("status", ["published", "closed"]),
    db.from("candidates").select("id", { count: "exact", head: true }).eq("is_published", true),
  ]);
  return {
    votes: (stats ?? []).reduce((a, s) => a + Number(s.total_votes), 0),
    events: events ?? 0,
    candidates: candidates ?? 0,
  };
}

export async function getEventBundle(slug: string): Promise<EventBundle | null> {
  const db = await createClient();
  const { data: event } = await db.from("events").select("*").eq("slug", slug).maybeSingle();
  if (!event) return null;
  const [{ data: categories }, { data: candidates }, { data: stats }] = await Promise.all([
    db.from("categories").select("*").eq("event_id", event.id).order("position"),
    db.from("candidates").select("*").eq("event_id", event.id).eq("is_published", true).order("position"),
    db.from("candidate_stats").select("*").eq("event_id", event.id),
  ]);
  return {
    event: event as EventRow,
    categories: (categories ?? []) as Category[],
    candidates: (candidates ?? []) as Candidate[],
    stats: Object.fromEntries((stats ?? []).map((s) => [s.candidate_id, { ...s, total_votes: Number(s.total_votes) } as CandidateStat])),
  };
}

export function isVotingOpen(e: EventRow) {
  const now = Date.now();
  return (
    e.status === "published" &&
    (!e.vote_opens_at || new Date(e.vote_opens_at).getTime() <= now) &&
    (!e.vote_closes_at || new Date(e.vote_closes_at).getTime() > now)
  );
}

/** Partenaires visibles : ceux d'un événement, ou pour l'accueil les partenaires globaux et ceux des événements publics. */
export async function getPartners(eventId?: string) {
  const db = await createClient();
  let q = db.from("partners").select("id, event_id, kind, name, logo_url, website_url, position").eq("is_active", true).order("position");
  if (eventId) q = q.eq("event_id", eventId);
  const { data } = await q;
  const rows = (data ?? []) as { id: string; event_id: string | null; kind: "partner" | "sponsor"; name: string; logo_url: string | null; website_url: string | null; position: number }[];
  if (eventId) return rows;
  // Accueil : globaux d'abord, un même partenaire présent sur plusieurs événements n'apparaît qu'une fois
  const seen = new Set<string>();
  return [...rows.filter((r) => !r.event_id), ...rows.filter((r) => r.event_id)].filter((r) => {
    const k = r.name.toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}
