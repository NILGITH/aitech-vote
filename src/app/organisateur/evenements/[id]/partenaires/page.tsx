import { createClient } from "@/lib/supabase/server";
import { PartnersManager } from "@/components/partners/PartnersManager";
import type { Partner } from "@/lib/types";

export default async function EventPartners({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ modifier?: string }> }) {
  const { id } = await params;
  const editId = (await searchParams).modifier;
  const db = await createClient();
  const { data } = await db.from("partners").select("*").eq("event_id", id).order("position");
  return (
    <>
      <p className="m-0 mb-4 text-sm text-muted">Les logos de vos partenaires défilent sur la page publique de l&apos;événement, avec un lien vers leur site.</p>
      <PartnersManager partners={(data ?? []) as Partner[]} fixedEventId={id} editId={editId} />
    </>
  );
}
