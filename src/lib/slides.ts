import type { SlideItem } from "@/components/ui/Slider";
import type { PublicEvent } from "@/lib/queries";
import { EVENT_TYPE_LABELS, num } from "@/lib/format";

const days = (iso: string | null) => (iso ? Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000)) : null);

/** Diapositives construites automatiquement à partir des événements publiés. */
export function eventSlides(events: PublicEvent[], max = 5): SlideItem[] {
  return events
    .filter((e) => e.cover_url)
    .sort((a, b) => Number(a.status === "closed") - Number(b.status === "closed") || b.total_votes - a.total_votes)
    .slice(0, max)
    .map((e) => {
      const election = e.modes.includes("election");
      const closed = e.status === "closed" || (e.vote_closes_at && new Date(e.vote_closes_at) < new Date());
      const d = days(e.vote_closes_at);
      return {
        image: e.cover_url!,
        badge: `${EVENT_TYPE_LABELS[e.event_type].toUpperCase()}${closed ? " · RÉSULTATS" : " · VOTES OUVERTS"}`,
        title: e.title,
        text: e.description ?? undefined,
        meta: [e.location, e.candidates_count ? `${e.candidates_count} candidats` : null, e.total_votes ? `${num(e.total_votes)} votes` : null, !closed && d != null ? `clôture dans ${d} j` : null].filter(Boolean).join(" · "),
        cta_label: closed ? "Voir les résultats" : election ? "Accéder au bulletin" : "Voter maintenant",
        cta_href: election ? `/election/${e.slug}` : `/e/${e.slug}`,
      };
    });
}
