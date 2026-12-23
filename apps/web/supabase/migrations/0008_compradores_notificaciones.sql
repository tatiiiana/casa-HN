-- Flujos persistentes del comprador: notificaciones, mensajes y control de visitas.
-- Todo queda separado por usuario y protegido por RLS.

create table if not exists public.notificaciones (
  id uuid primary key default gen_random_uuid(),
  perfil_id uuid not null references public.perfiles(id) on delete cascade,
  tipo text not null,
  titulo text not null,
  mensaje text not null,
  enlace text,
  leida boolean not null default false,
  creada_en timestamptz not null default now(),
  leida_en timestamptz
);

create index if not exists notificaciones_perfil_idx
  on public.notificaciones(perfil_id, leida, creada_en desc);

create table if not exists public.mensajes_consulta (
  id uuid primary key default gen_random_uuid(),
  consulta_id uuid not null references public.consultas(id) on delete cascade,
  autor_id uuid not null references public.perfiles(id) on delete cascade,
  mensaje text not null check (char_length(trim(mensaje)) between 1 and 4000),
  creado_en timestamptz not null default now()
);

create index if not exists mensajes_consulta_idx
  on public.mensajes_consulta(consulta_id, creado_en);

alter table public.notificaciones enable row level security;
alter table public.mensajes_consulta enable row level security;

revoke all on public.notificaciones, public.mensajes_consulta from anon, authenticated;
grant select, update on public.notificaciones to authenticated;
grant select, insert on public.mensajes_consulta to authenticated;

create policy "usuarios ven sus notificaciones"
  on public.notificaciones for select to authenticated
  using (perfil_id = auth.uid());

create policy "usuarios marcan sus notificaciones"
  on public.notificaciones for update to authenticated
  using (perfil_id = auth.uid())
  with check (perfil_id = auth.uid());

create policy "participantes ven mensajes de sus consultas"
  on public.mensajes_consulta for select to authenticated
  using (exists (
    select 1
    from public.consultas c
    join public.propiedades p on p.id = c.propiedad_id
    where c.id = consulta_id
      and (c.solicitante_id = auth.uid() or c.asesor_asignado_id = auth.uid() or p.propietario_id = auth.uid() or public.es_operador())
  ));

create policy "participantes envian mensajes de sus consultas"
  on public.mensajes_consulta for insert to authenticated
  with check (
    autor_id = auth.uid()
    and exists (
      select 1
      from public.consultas c
      join public.propiedades p on p.id = c.propiedad_id
      where c.id = consulta_id
        and (c.solicitante_id = auth.uid() or c.asesor_asignado_id = auth.uid() or p.propietario_id = auth.uid() or public.es_operador())
    )
  );

-- El comprador autenticado puede cancelar o reprogramar sus propias visitas.
drop policy if exists "cualquiera puede solicitar una visita" on public.visitas;
create policy "usuarios autenticados solicitan visitas"
  on public.visitas for insert to authenticated
  with check (
    solicitante_id = auth.uid()
    and exists (select 1 from public.propiedades p where p.id = propiedad_id and p.estado = 'publicada')
  );

create policy "solicitantes gestionan sus visitas"
  on public.visitas for update to authenticated
  using (solicitante_id = auth.uid())
  with check (solicitante_id = auth.uid());

drop policy if exists "cualquiera puede crear una consulta" on public.consultas;
create policy "usuarios autenticados crean consultas"
  on public.consultas for insert to authenticated
  with check (
    solicitante_id = auth.uid()
    and exists (select 1 from public.propiedades p where p.id = propiedad_id and p.estado = 'publicada')
  );

grant select on public.eventos_auditoria to authenticated;
create policy "operaciones consultan auditoria"
  on public.eventos_auditoria for select to authenticated
  using (public.es_operador());

create or replace function public.insertar_notificacion(
  destinatario uuid,
  tipo_evento text,
  titulo_evento text,
  mensaje_evento text,
  enlace_evento text default null
) returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if destinatario is not null then
    insert into public.notificaciones(perfil_id, tipo, titulo, mensaje, enlace)
    values (destinatario, tipo_evento, titulo_evento, mensaje_evento, enlace_evento);
  end if;
end;
$$;

create or replace function public.notificar_consulta_nueva()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  propietario uuid;
begin
  select p.propietario_id into propietario from public.propiedades p where p.id = new.propiedad_id;
  if propietario is not null and propietario <> new.solicitante_id then
    perform public.insertar_notificacion(propietario, 'consulta_nueva', 'Nueva consulta sobre tu propiedad', 'Una persona está interesada en tu inmueble.', '/propietario/consultas');
  end if;
  if new.asesor_asignado_id is not null and new.asesor_asignado_id <> new.solicitante_id then
    perform public.insertar_notificacion(new.asesor_asignado_id, 'consulta_nueva', 'Nueva consulta asignada', 'Tienes una consulta pendiente de seguimiento.', '/asesor/consultas');
  end if;
  return new;
end;
$$;

drop trigger if exists notificar_consulta_nueva on public.consultas;
create trigger notificar_consulta_nueva
after insert on public.consultas
for each row execute procedure public.notificar_consulta_nueva();

create or replace function public.notificar_visita_evento()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  propietario uuid;
begin
  select p.propietario_id into propietario from public.propiedades p where p.id = new.propiedad_id;
  if propietario is not null and propietario <> new.solicitante_id then
    perform public.insertar_notificacion(propietario, 'visita', 'Actualización de visita', 'Hay una solicitud o cambio de visita para tu propiedad.', '/propietario/consultas');
  end if;
  if new.asesor_id is not null and new.asesor_id <> new.solicitante_id then
    perform public.insertar_notificacion(new.asesor_id, 'visita', 'Actualización de visita', 'Una visita requiere tu seguimiento.', '/asesor/visitas');
  end if;
  if new.solicitante_id is not null and new.solicitante_id <> auth.uid() then
    perform public.insertar_notificacion(new.solicitante_id, 'visita', 'Tu visita fue actualizada', 'Revisa el estado y la fecha de tu visita.', '/app/visitas');
  end if;
  return new;
end;
$$;

drop trigger if exists notificar_visita_nueva on public.visitas;
create trigger notificar_visita_nueva
after insert or update of estado, fecha_confirmada on public.visitas
for each row execute procedure public.notificar_visita_evento();

create or replace function public.notificar_mensaje_consulta()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  consulta public.consultas;
  propiedad public.propiedades;
  destinatario uuid;
begin
  select * into consulta from public.consultas where id = new.consulta_id;
  select * into propiedad from public.propiedades where id = consulta.propiedad_id;
  for destinatario in
    select distinct valor
    from unnest(array[consulta.solicitante_id, consulta.asesor_asignado_id, propiedad.propietario_id]) as valores(valor)
    where valor is not null and valor <> new.autor_id
  loop
    perform public.insertar_notificacion(destinatario, 'mensaje', 'Nuevo mensaje de una consulta', 'Tienes un mensaje pendiente de respuesta.', '/app/consultas');
  end loop;
  return new;
end;
$$;

drop trigger if exists notificar_mensaje_consulta on public.mensajes_consulta;
create trigger notificar_mensaje_consulta
after insert on public.mensajes_consulta
for each row execute procedure public.notificar_mensaje_consulta();

create or replace function public.registrar_cambio_propiedad()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.estado is distinct from old.estado or new.es_destacada is distinct from old.es_destacada then
    insert into public.eventos_auditoria(actor_id, tipo_entidad, entidad_id, accion, metadatos)
    values (auth.uid(), 'propiedad', new.id, 'actualizacion_estado', jsonb_build_object('estado_anterior', old.estado, 'estado_nuevo', new.estado, 'destacada', new.es_destacada));
  end if;
  return new;
end;
$$;

drop trigger if exists registrar_cambio_propiedad on public.propiedades;
create trigger registrar_cambio_propiedad
after update on public.propiedades
for each row execute procedure public.registrar_cambio_propiedad();

-- Estas funciones solo deben ejecutarse desde sus triggers, nunca desde el cliente.
revoke execute on function public.insertar_notificacion(uuid, text, text, text, text) from public, anon, authenticated;
revoke execute on function public.notificar_consulta_nueva() from public, anon, authenticated;
revoke execute on function public.notificar_visita_evento() from public, anon, authenticated;
revoke execute on function public.notificar_mensaje_consulta() from public, anon, authenticated;
revoke execute on function public.registrar_cambio_propiedad() from public, anon, authenticated;
