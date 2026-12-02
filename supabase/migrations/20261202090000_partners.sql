-- Partenaires affichés dans le bandeau défilant (globaux ou propres à un événement)
create table if not exists public.partners (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references public.events(id) on delete cascade,
  kind text not null default 'partner' check (kind in ('partner', 'sponsor')),
  name text not null check (char_length(name) between 1 and 80),
  logo_url text,
  website_url text check (website_url is null or website_url ~ '^https?://'),
  position int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists partners_event_idx on public.partners (event_id, position);
alter table public.partners enable row level security;

drop policy if exists partners_read on public.partners;
create policy partners_read on public.partners for select
  using ((is_active and (event_id is null or public.event_is_public(event_id)))
         or public.is_super_admin() or (event_id is not null and public.owns_event(event_id)));

drop policy if exists partners_write on public.partners;
create policy partners_write on public.partners for all
  using (public.is_super_admin() or (event_id is not null and public.owns_event(event_id)))
  with check (public.is_super_admin() or (event_id is not null and public.owns_event(event_id)));
