/* eslint-disable @next/next/no-img-element */
import { ActionForm, Input, Toggle } from "@/components/ui/Field";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { deletePartner, savePartner } from "@/app/partner-actions";
import type { Partner } from "@/lib/types";

type Ev = { id: string; title: string };

/**
 * Gestion des partenaires du bandeau défilant.
 * - Backoffice : `events` est fourni, le partenaire peut être global ou lié à un événement.
 * - Organisateur : `fixedEventId` est fourni, le partenaire appartient à cet événement.
 */
export function PartnersManager({ partners, events, fixedEventId, editId }: { partners: Partner[]; events?: Ev[]; fixedEventId?: string; editId?: string }) {
  const editing = partners.find((p) => p.id === editId);
  const evName = (id: string | null) => (id ? events?.find((e) => e.id === id)?.title ?? "Événement" : "Tous les événements (accueil)");
  const scope = fixedEventId ? "event" : "site";
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
      <section className="av-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="m-0 text-[17px] font-bold">Partenaires et sponsors ({partners.length})</h2>
          <span className="text-xs text-muted">Affichés dans l&apos;ordre croissant de position</span>
        </div>
        {partners.length ? (
          <ul className="m-0 list-none p-0">
            {partners.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-3 border-b border-[#EEF1F6] px-5 py-3 last:border-b-0">
                <span className="flex h-12 w-24 flex-none items-center justify-center overflow-hidden rounded-lg border border-line bg-white p-1.5">
                  {p.logo_url ? <img src={p.logo_url} alt="" className="max-h-full max-w-full object-contain" /> : <span className="text-xs font-bold text-muted">{p.name.slice(0, 12)}</span>}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 font-semibold">
                    {p.name}
                    <span className={`rounded-md px-1.5 py-0.5 text-xs font-bold ${p.kind === "sponsor" ? "bg-[#FEF3C7] text-[#92400E]" : "bg-[#E8F0FD] text-primary"}`}>{p.kind === "sponsor" ? "Sponsor" : "Partenaire"}</span>
                    {!p.is_active && <span className="rounded-md bg-[#EEF1F6] px-1.5 py-0.5 text-xs font-bold text-muted">Masqué</span>}
                  </div>
                  <div className="truncate text-xs text-muted">
                    {!fixedEventId && <>{evName(p.event_id)} · </>}position {p.position}
                    {p.website_url && <> · <a href={p.website_url} target="_blank" rel="noopener noreferrer" className="text-primary">{new URL(p.website_url).hostname}</a></>}
                  </div>
                </div>
                <a href={`?modifier=${p.id}`} className="rounded-lg border border-line px-3 py-2 text-sm font-semibold">Modifier</a>
                <ActionForm action={deletePartner.bind(null, p.id, p.event_id)} submit="Supprimer" danger confirmText={`Supprimer le partenaire « ${p.name} » ?`} className="!gap-0" />
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0 p-8 text-center text-muted">Aucun partenaire pour le moment. Ajoutez-en un avec le formulaire.</p>
        )}
      </section>

      <section className="av-card self-start p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="m-0 text-[17px] font-bold">{editing ? "Modifier" : "Ajouter un partenaire ou un sponsor"}</h2>
          {editing && <a href="?" className="text-sm font-semibold text-primary">Annuler</a>}
        </div>
        <ActionForm key={editing?.id ?? "new"} action={savePartner.bind(null, fixedEventId ?? null, editing?.id ?? null)} submit={editing ? "Enregistrer" : "Ajouter"}>
          <Input label="Nom" name="name" required maxLength={80} defaultValue={editing?.name} />
          <div>
            <label htmlFor="kind" className="av-label">Type</label>
            <select id="kind" name="kind" defaultValue={editing?.kind ?? "partner"} className="av-input h-11">
              <option value="partner">Partenaire</option>
              <option value="sponsor">Sponsor</option>
            </select>
          </div>
          <ImageUpload label="Logo" name="logo_url" defaultValue={editing?.logo_url} scope={scope} eventId={fixedEventId} aspect="3/1" hint="PNG transparent conseillé." />
          <Input label="Site web" name="website_url" placeholder="https://www.partenaire.ci" defaultValue={editing?.website_url ?? ""} />
          {events && (
            <div>
              <label htmlFor="event_id" className="av-label">Afficher sur</label>
              <select id="event_id" name="event_id" defaultValue={editing?.event_id ?? ""} className="av-input h-11">
                <option value="">Tous les événements (accueil)</option>
                {events.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}
              </select>
            </div>
          )}
          <Input label="Position" name="position" type="number" min={0} max={999} defaultValue={editing?.position ?? partners.length} hint="0 = en premier" />
          <Toggle name="is_active" label="Visible dans le bandeau" defaultChecked={editing?.is_active ?? true} />
        </ActionForm>
      </section>
    </div>
  );
}
