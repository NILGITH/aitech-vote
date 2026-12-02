-- Partenaires de démonstration (marques fictives, liens vers example.com). Rejouable.
delete from public.partners where logo_url like '/demo/partners/%';
insert into public.partners (event_id, kind, name, logo_url, website_url, position)
select e.id, case when p.slug in ('lagune-telecom', 'banque-atlantis', 'ivoire-energie') then 'sponsor' else 'partner' end, p.name, '/demo/partners/' || p.slug || '.svg', 'https://example.com/' || p.slug, p.pos
from (values
  (null, 'lagune-telecom', 'Lagune Telecom', 0), (null, 'ivoire-energie', 'Ivoire Énergie+', 1),
  (null, 'banque-atlantis', 'Banque Atlantis', 2), (null, 'radio-baobab', 'Radio Baobab FM', 3), (null, 'assur-lagune', 'Assur''Lagune', 4),
  ('MEC', 'akwaba-cafe', 'Akwaba Café', 0), ('MEC', 'assur-lagune', 'Assur''Lagune', 1), ('MEC', 'lagune-telecom', 'Lagune Telecom', 2),
  ('IMA', 'radio-baobab', 'Radio Baobab FM', 0), ('IMA', 'studio-plateau', 'Studio Plateau', 1), ('IMA', 'lagune-telecom', 'Lagune Telecom', 2), ('IMA', 'banque-atlantis', 'Banque Atlantis', 3),
  ('ATS', 'koro-transport', 'Kôrô Transport', 0), ('ATS', 'akwaba-cafe', 'Akwaba Café', 1), ('ATS', 'ivoire-energie', 'Ivoire Énergie+', 2)
) as p(code, slug, name, pos)
left join public.events e on e.short_code = p.code
where p.code is null or e.id is not null;
