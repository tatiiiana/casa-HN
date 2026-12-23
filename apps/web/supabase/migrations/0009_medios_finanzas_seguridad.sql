-- Gestión profesional de medios, reglas de comisión, comprobantes y controles de abuso.

alter table public.medios_propiedad
  add column if not exists hash_sha256 text,
  add column if not exists ancho integer,
  add column if not exists alto integer,
  add column if not exists tamano_bytes bigint,
  add column if not exists mime_type text,
  add column if not exists actualizado_en timestamptz not null default now();

create index if not exists medios_propiedad_hash_idx
  on public.medios_propiedad(propiedad_id, hash_sha256);

create unique index if not exists medios_propiedad_hash_unico_idx
  on public.medios_propiedad(propiedad_id, hash_sha256)
  where hash_sha256 is not null;

alter table public.comisiones
  add column if not exists porcentaje_casa numeric(5,2) not null default 40,
  add column if not exists monto_casa numeric(14,2) not null default 0,
  add column if not exists porcentaje_captacion numeric(5,2) not null default 30,
  add column if not exists monto_captacion numeric(14,2) not null default 0,
  add column if not exists porcentaje_cierre numeric(5,2) not null default 30,
  add column if not exists monto_cierre numeric(14,2) not null default 0,
  add column if not exists cierre_validado boolean not null default false,
  add column if not exists validado_por uuid references public.perfiles(id),
  add column if not exists validado_en timestamptz;

create table if not exists public.reglas_financieras (
  id boolean primary key default true check (id = true),
  nombre text not null default 'Regla base Casa Gavrion',
  porcentaje_total_operacion numeric(5,2) not null default 5 check (porcentaje_total_operacion between 0 and 100),
  porcentaje_casa numeric(5,2) not null default 40 check (porcentaje_casa between 0 and 100),
  porcentaje_captacion numeric(5,2) not null default 30 check (porcentaje_captacion between 0 and 100),
  porcentaje_cierre numeric(5,2) not null default 30 check (porcentaje_cierre between 0 and 100),
  actualizado_por uuid references public.perfiles(id),
  actualizado_en timestamptz not null default now(),
  constraint reglas_financieras_distribucion_valida check (porcentaje_casa + porcentaje_captacion + porcentaje_cierre = 100)
);

insert into public.reglas_financieras(id)
values (true)
on conflict (id) do nothing;

alter table public.reglas_financieras enable row level security;
revoke all on public.reglas_financieras from anon, authenticated;
grant select on public.reglas_financieras to authenticated;
grant update on public.reglas_financieras to authenticated;
create policy "usuarios autenticados consultan regla financiera"
  on public.reglas_financieras for select to authenticated using (true);
create policy "finanzas actualizan regla financiera"
  on public.reglas_financieras for update to authenticated using (public.es_finanzas()) with check (public.es_finanzas());

create table if not exists public.comprobantes_pago (
  id uuid primary key default gen_random_uuid(),
  comision_id uuid not null references public.comisiones(id) on delete cascade,
  participante_id uuid references public.comision_participantes(id) on delete set null,
  nombre_archivo text not null,
  ruta_almacenamiento text not null unique,
  url_publica text,
  mime_type text not null,
  tamano_bytes bigint not null,
  subido_por uuid not null references public.perfiles(id),
  creado_en timestamptz not null default now()
);

alter table public.comprobantes_pago enable row level security;
revoke all on public.comprobantes_pago from anon, authenticated;
grant select, insert on public.comprobantes_pago to authenticated;
create policy "finanzas consultan comprobantes"
  on public.comprobantes_pago for select to authenticated using (public.es_finanzas());
create policy "participantes consultan sus comprobantes"
  on public.comprobantes_pago for select to authenticated
  using (exists (select 1 from public.comision_participantes cp where cp.id = participante_id and cp.perfil_id = auth.uid()));
create policy "finanzas registran comprobantes"
  on public.comprobantes_pago for insert to authenticated
  with check (public.es_finanzas() and subido_por = auth.uid());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('comprobantes', 'comprobantes', false, 10485760, array['application/pdf', 'image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy "finanzas suben comprobantes"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'comprobantes' and public.es_finanzas() and (storage.foldername(name))[1] = auth.uid()::text);
create policy "finanzas leen comprobantes"
  on storage.objects for select to authenticated
  using (bucket_id = 'comprobantes' and public.es_finanzas());

create table if not exists public.intentos_api (
  clave text primary key,
  ventana_inicio timestamptz not null default now(),
  contador integer not null default 0,
  actualizado_en timestamptz not null default now()
);

revoke all on public.intentos_api from anon, authenticated;

create or replace function public.registrar_intento_api(
  clave_evento text,
  limite integer default 10,
  segundos integer default 60
) returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  fila public.intentos_api;
begin
  insert into public.intentos_api(clave, ventana_inicio, contador, actualizado_en)
  values (clave_evento, now(), 1, now())
  on conflict (clave) do update set
    ventana_inicio = case when now() - intentos_api.ventana_inicio >= (segundos * interval '1 second') then now() else intentos_api.ventana_inicio end,
    contador = case when now() - intentos_api.ventana_inicio >= (segundos * interval '1 second') then 1 else intentos_api.contador + 1 end,
    actualizado_en = now()
  returning * into fila;
  return fila.contador <= limite;
end;
$$;

grant execute on function public.registrar_intento_api(text, integer, integer) to anon, authenticated;

create or replace function public.bloquear_pago_sin_cierre_validado()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.estado = 'pagada' and not coalesce(new.cierre_validado, false) then
    raise exception 'No se puede marcar como pagada una comisión sin cierre validado';
  end if;
  return new;
end;
$$;

drop trigger if exists bloquear_pago_sin_cierre_validado on public.comisiones;
create trigger bloquear_pago_sin_cierre_validado
before insert or update on public.comisiones
for each row execute procedure public.bloquear_pago_sin_cierre_validado();

-- La política de Storage anterior solo permitía borrar si la carpeta coincidía con el usuario.
-- Esta regla también permite al propietario/asesor retirar medios de su inmueble.
create policy "responsables eliminan imagenes de sus propiedades"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'propiedades'
    and exists (
      select 1 from public.medios_propiedad m
      join public.propiedades p on p.id = m.propiedad_id
      where m.ruta_almacenamiento = name
        and (p.propietario_id = auth.uid() or p.asesor_id = auth.uid() or public.es_operador())
    )
  );

-- El auditor puede consultar eventos, pero ningún cliente inserta eventos directamente.
revoke insert, update, delete on public.eventos_auditoria from anon, authenticated;
