-- Images envoyées, diaporamas et galerie des candidats

-- 1. Galerie : jusqu'à 3 images par candidat
alter table public.candidates add column if not exists gallery text[] not null default '{}';
alter table public.candidates drop constraint if exists candidates_gallery_max3;
alter table public.candidates add constraint candidates_gallery_max3 check (cardinality(gallery) <= 3);

-- Modifier la galerie d'un profil accepté redemande le consentement, comme pour la photo
create or replace function public.guard_candidate()
returns trigger language plpgsql security definer set search_path = public as $$
declare privileged boolean := public.is_super_admin() or auth.role() = 'service_role';
begin
  if not privileged then
    if new.is_published is distinct from old.is_published
       or new.consent_status is distinct from old.consent_status then
      raise exception 'La publication dépend du consentement du candidat';
    end if;
    if (new.display_name, new.bio, new.photo_url, new.gallery, new.video_url, new.social, new.category_id)
       is distinct from (old.display_name, old.bio, old.photo_url, old.gallery, old.video_url, old.social, old.category_id)
       and old.consent_status = 'accepted' then
      new.is_published := false;
      new.consent_status := 'not_sent';
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;
revoke execute on function public.guard_candidate() from public, anon, authenticated;

-- 2. Diaporamas gérés depuis le backoffice
alter table public.site_settings add column if not exists slides jsonb not null default '[]'::jsonb;

-- 3. Stockage des images (lecture publique, écriture uniquement par le serveur)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
