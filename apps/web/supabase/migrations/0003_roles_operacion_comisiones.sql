-- Roles y relaciones comerciales de Casa Gavrion para Honduras.
-- Un asesor mantiene un rol base y sus capacidades (captar/cerrar) se gestionan en su afiliación.

alter type public.rol_usuario add value if not exists 'administrador_operaciones';
alter type public.rol_usuario add value if not exists 'administrador_financiero';

create type public.estado_afiliacion_asesor as enum ('solicitud', 'en_revision', 'aprobada', 'rechazada', 'suspendida');
create type public.rol_participante_propiedad as enum ('captador', 'cerrador');
create type public.estado_autorizacion_propiedad as enum ('pendiente', 'autorizada', 'rechazada', 'vencida');
create type public.tipo_autorizacion_propiedad as enum ('exclusiva', 'no_exclusiva');
create type public.estado_comision as enum ('proyectada', 'generada', 'aprobada', 'pagada', 'cancelada');

create table public.afiliaciones_asesor (
  id uuid primary key default gen_random_uuid(),
  perfil_id uuid not null unique references public.perfiles(id) on delete cascade,
  estado public.estado_afiliacion_asesor not null default 'solicitud',
  puede_captar boolean not null default false,
  puede_cerrar boolean not null default false,
  documento_identidad_url text,
  biografia_profesional text,
  zonas_de_trabajo text[] not null default '{}',
  revisado_por uuid references public.perfiles(id),
  notas_revision text,
  solicitado_en timestamptz not null default now(),
  revisado_en timestamptz,
  actualizado_en timestamptz not null default now()
);

create table public.propiedad_participantes (
  id uuid primary key default gen_random_uuid(),
  propiedad_id uuid not null references public.propiedades(id) on delete cascade,
  perfil_id uuid not null references public.perfiles(id) on delete cascade,
  rol public.rol_participante_propiedad not null,
  porcentaje_comision numeric(5,2) check (porcentaje_comision >= 0 and porcentaje_comision <= 100),
  aceptado_en timestamptz,
  creado_en timestamptz not null default now(),
  unique (propiedad_id, perfil_id, rol)
);

create table public.autorizaciones_propiedad (
  id uuid primary key default gen_random_uuid(),
  propiedad_id uuid not null references public.propiedades(id) on delete cascade,
  propietario_id uuid not null references public.perfiles(id),
  asesor_id uuid not null references public.perfiles(id),
  tipo public.tipo_autorizacion_propiedad not null default 'no_exclusiva',
  estado public.estado_autorizacion_propiedad not null default 'pendiente',
  documento_url text,
  notas text,
  solicitada_en timestamptz not null default now(),
  autorizada_en timestamptz,
  expira_en timestamptz,
  unique (propiedad_id, propietario_id, asesor_id)
);

create table public.comisiones (
  id uuid primary key default gen_random_uuid(),
  propiedad_id uuid references public.propiedades(id),
  oportunidad_id uuid references public.oportunidades(id),
  moneda char(3) not null default 'HNL',
  porcentaje_total numeric(5,2) check (porcentaje_total >= 0 and porcentaje_total <= 100),
  monto_total numeric(14,2) check (monto_total >= 0),
  estado public.estado_comision not null default 'proyectada',
  aprobada_por uuid references public.perfiles(id),
  aprobada_en timestamptz,
  pagada_en timestamptz,
  notas text,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create table public.comision_participantes (
  id uuid primary key default gen_random_uuid(),
  comision_id uuid not null references public.comisiones(id) on delete cascade,
  perfil_id uuid references public.perfiles(id),
  concepto text not null,
  porcentaje numeric(5,2) check (porcentaje >= 0 and porcentaje <= 100),
  monto numeric(14,2) check (monto >= 0),
  estado public.estado_comision not null default 'proyectada',
  pagada_en timestamptz,
  unique (comision_id, perfil_id, concepto)
);

create index afiliaciones_asesor_estado_idx on public.afiliaciones_asesor(estado);
create index propiedad_participantes_perfil_idx on public.propiedad_participantes(perfil_id, rol);
create index autorizaciones_propiedad_estado_idx on public.autorizaciones_propiedad(estado, propietario_id, asesor_id);
create index comisiones_estado_idx on public.comisiones(estado, creado_en desc);
create index comision_participantes_perfil_idx on public.comision_participantes(perfil_id, estado);

alter table public.afiliaciones_asesor enable row level security;
alter table public.propiedad_participantes enable row level security;
alter table public.autorizaciones_propiedad enable row level security;
alter table public.comisiones enable row level security;
alter table public.comision_participantes enable row level security;

revoke all on public.afiliaciones_asesor, public.propiedad_participantes, public.autorizaciones_propiedad, public.comisiones, public.comision_participantes from anon, authenticated;
grant select, insert, update on public.afiliaciones_asesor to authenticated;
grant select, insert, update on public.propiedad_participantes to authenticated;
grant select, insert, update on public.autorizaciones_propiedad to authenticated;
grant select, insert, update on public.comisiones to authenticated;
grant select, insert, update on public.comision_participantes to authenticated;

create or replace function public.es_operador() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.perfiles where id = auth.uid() and rol::text in ('administrador', 'administrador_operaciones', 'administrador_financiero', 'super_administrador'));
$$;

create or replace function public.es_finanzas() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.perfiles where id = auth.uid() and rol::text in ('administrador', 'administrador_financiero', 'super_administrador'));
$$;

create or replace function public.es_operaciones() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.perfiles where id = auth.uid() and rol::text in ('administrador', 'administrador_operaciones', 'super_administrador'));
$$;

create or replace function public.es_asesor_aprobado() returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.perfiles p
    join public.afiliaciones_asesor a on a.perfil_id = p.id
    where p.id = auth.uid() and p.rol = 'asesor' and p.esta_activo = true and a.estado = 'aprobada'
  );
$$;

drop policy if exists "propietarios crean sus propiedades" on public.propiedades;
drop policy if exists "responsables actualizan propiedades" on public.propiedades;
create policy "propietarios y asesores crean propiedades" on public.propiedades for insert to authenticated
  with check (propietario_id = auth.uid() or (asesor_id = auth.uid() and public.es_asesor_aprobado()) or public.es_operador());
create policy "responsables autorizados actualizan propiedades" on public.propiedades for update to authenticated
  using (propietario_id = auth.uid() or (asesor_id = auth.uid() and public.es_asesor_aprobado()) or public.es_operador())
  with check (propietario_id = auth.uid() or (asesor_id = auth.uid() and public.es_asesor_aprobado()) or public.es_operador());

create policy "asesores y operaciones ven afiliaciones" on public.afiliaciones_asesor for select to authenticated
  using (perfil_id = auth.uid() or public.es_operador());
create policy "usuarios solicitan afiliacion" on public.afiliaciones_asesor for insert to authenticated
  with check (perfil_id = auth.uid());
create policy "usuarios actualizan solicitud pendiente" on public.afiliaciones_asesor for update to authenticated
  using ((perfil_id = auth.uid() and estado = 'solicitud') or public.es_operador())
  with check (perfil_id = auth.uid() or public.es_operador());

create policy "participantes ven su propiedad" on public.propiedad_participantes for select to authenticated
  using (perfil_id = auth.uid() or exists (select 1 from public.propiedades p where p.id = propiedad_id and p.propietario_id = auth.uid()) or public.es_operador());
create policy "asesores solicitan participacion" on public.propiedad_participantes for insert to authenticated
  with check ((perfil_id = auth.uid() and public.es_asesor_aprobado()) or public.es_operador());
create policy "operaciones actualizan participacion" on public.propiedad_participantes for update to authenticated
  using (public.es_operador()) with check (public.es_operador());

create policy "participantes ven autorizaciones" on public.autorizaciones_propiedad for select to authenticated
  using (propietario_id = auth.uid() or asesor_id = auth.uid() or public.es_operador());
create policy "propietarios y asesores solicitan autorizacion" on public.autorizaciones_propiedad for insert to authenticated
  with check (propietario_id = auth.uid() or (asesor_id = auth.uid() and public.es_asesor_aprobado()) or public.es_operador());
create policy "propietarios autorizan promociones" on public.autorizaciones_propiedad for update to authenticated
  using (propietario_id = auth.uid() or public.es_operador())
  with check (propietario_id = auth.uid() or public.es_operador());

create policy "participantes ven comisiones" on public.comisiones for select to authenticated
  using (public.es_finanzas() or exists (select 1 from public.comision_participantes cp where cp.comision_id = id and cp.perfil_id = auth.uid()) or exists (select 1 from public.propiedades p where p.id = propiedad_id and (p.propietario_id = auth.uid() or p.asesor_id = auth.uid())));
create policy "finanzas crean comisiones" on public.comisiones for insert to authenticated
  with check (public.es_finanzas() or public.es_operaciones());
create policy "finanzas actualizan comisiones" on public.comisiones for update to authenticated
  using (public.es_finanzas() or public.es_operaciones()) with check (public.es_finanzas() or public.es_operaciones());

create policy "participantes ven sus pagos" on public.comision_participantes for select to authenticated
  using (perfil_id = auth.uid() or public.es_finanzas() or public.es_operaciones());
create policy "finanzas gestionan pagos" on public.comision_participantes for insert to authenticated
  with check (public.es_finanzas() or public.es_operaciones());
create policy "finanzas actualizan pagos" on public.comision_participantes for update to authenticated
  using (public.es_finanzas() or public.es_operaciones()) with check (public.es_finanzas() or public.es_operaciones());

drop policy if exists "usuarios actualizan su perfil" on public.perfiles;
create policy "usuarios actualizan su perfil" on public.perfiles for update to authenticated using (id = auth.uid() or public.es_operador()) with check (id = auth.uid() or public.es_operador());

create or replace function public.crear_perfil_nuevo_usuario() returns trigger language plpgsql security definer set search_path = public as $$
declare
  rol_solicitado text := new.raw_user_meta_data ->> 'rol_solicitado';
  rol_inicial text := case when rol_solicitado in ('propietario', 'asesor', 'arrendatario') then rol_solicitado else 'comprador' end;
begin
  insert into public.perfiles (id, rol, nombre_publico)
  values (new.id, rol_inicial::public.rol_usuario, coalesce(new.raw_user_meta_data ->> 'nombre_publico', split_part(new.email, '@', 1)));
  return new;
end;
$$;
