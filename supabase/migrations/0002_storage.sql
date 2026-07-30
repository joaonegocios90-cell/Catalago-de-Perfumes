-- =========================================================
-- Storage: bucket público para imagens de produtos e banners
-- =========================================================

insert into storage.buckets (id, name, public)
values ('perfumes', 'perfumes', true)
on conflict (id) do nothing;

-- Leitura pública das imagens
create policy "public read perfumes bucket"
on storage.objects for select
using (bucket_id = 'perfumes');

-- Upload/edição/exclusão apenas para usuários autenticados (painel)
create policy "auth write perfumes bucket"
on storage.objects for insert
with check (bucket_id = 'perfumes' and auth.role() = 'authenticated');

create policy "auth update perfumes bucket"
on storage.objects for update
using (bucket_id = 'perfumes' and auth.role() = 'authenticated');

create policy "auth delete perfumes bucket"
on storage.objects for delete
using (bucket_id = 'perfumes' and auth.role() = 'authenticated');
