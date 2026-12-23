-- Reordenamiento transaccional de la galería para no guardar estados parciales.

create or replace function public.reordenar_medios_propiedad(
  p_propiedad_id uuid,
  p_ordenes jsonb
) returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  item jsonb;
  orden_nuevo integer;
begin
  if not exists (
    select 1 from public.propiedades p
    where p.id = p_propiedad_id
      and (p.propietario_id = auth.uid() or p.asesor_id = auth.uid() or public.es_operador())
  ) then
    raise exception 'No tienes permiso para reordenar esta galería';
  end if;

  if jsonb_array_length(p_ordenes) <> (select count(*) from public.medios_propiedad where propiedad_id = p_propiedad_id) then
    raise exception 'La galería cambió. Recarga las imágenes antes de reordenar';
  end if;

  if exists (
    select 1
    from jsonb_array_elements(p_ordenes) elementos
    group by (elementos->>'orden')::integer
    having count(*) > 1
  ) then
    raise exception 'No se permiten posiciones duplicadas';
  end if;

  update public.medios_propiedad
  set orden = orden + 10000,
      actualizado_en = now()
  where propiedad_id = p_propiedad_id;

  for item in select * from jsonb_array_elements(p_ordenes) loop
    orden_nuevo := (item->>'orden')::integer;
    update public.medios_propiedad
    set orden = orden_nuevo,
        actualizado_en = now()
    where id = (item->>'id')::uuid
      and propiedad_id = p_propiedad_id;
    if not found then
      raise exception 'Una imagen no pertenece a esta propiedad';
    end if;
  end loop;
end;
$$;

revoke all on function public.reordenar_medios_propiedad(uuid, jsonb) from public, anon;
grant execute on function public.reordenar_medios_propiedad(uuid, jsonb) to authenticated;
