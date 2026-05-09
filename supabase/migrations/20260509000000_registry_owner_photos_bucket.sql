-- Public bucket for registry owner ID photos (readable via getPublicUrl)
insert into storage.buckets (id, name, public)
values ('registry-owner-photos', 'registry-owner-photos', true)
on conflict (id) do nothing;
