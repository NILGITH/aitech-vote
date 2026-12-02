import { createAdminClient } from "@/lib/supabase/admin";
import { PageTitle } from "@/components/admin/Shell";
import { PartnersManager } from "@/components/partners/PartnersManager";
import type { Partner } from "@/lib/types";

export default async function PartnersAdmin({ searchParams }: { searchParams: Promise<{ modifier?: string }> }) {
  const editId = (await searchParams).modifier;
  const db = createAdminClient();
  const [{ data: partners }, { data: events }] = await Promise.all([
    db.from("partners").select("*").order("event_id", { nullsFirst: true }).order("position"),
    db.from("events").select("id, title").order("created_at", { ascending: false }),
  ]);
  return (
    <>
      <PageTitle title="Partenaires" sub="Logos qui défilent sur l'accueil et sur la page de chaque événement, avec un lien vers le site du partenaire." />
      <PartnersManager partners={(partners ?? []) as Partner[]} events={events ?? []} editId={editId} />
    </>
  );
}
