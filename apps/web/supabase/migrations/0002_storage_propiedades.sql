insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('propiedades', 'propiedades', true, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy "imagenes publicadas se pueden leer" on storage.objects for select using (bucket_id = 'propiedades');
create policy "usuarios suben imagenes propias" on storage.objects for insert to authenticated with check (bucket_id = 'propiedades' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "usuarios actualizan imagenes propias" on storage.objects for update to authenticated using (bucket_id = 'propiedades' and (storage.foldername(name))[1] = auth.uid()::text) with check (bucket_id = 'propiedades' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "usuarios eliminan imagenes propias" on storage.objects for delete to authenticated using (bucket_id = 'propiedades' and (storage.foldername(name))[1] = auth.uid()::text);
