create extension if not exists pgcrypto;

create type public.rol_usuario as enum ('comprador', 'arrendatario', 'propietario', 'asesor', 'administrador', 'super_administrador');
create type public.estado_propiedad as enum ('borrador', 'en_revision', 'verificada', 'publicada', 'pausada', 'archivada');
create type public.estado_consulta as enum ('nueva', 'asignada', 'contactada', 'calificada', 'cerrada', 'descartada');
create type public.estado_visita as enum ('solicitada', 'propuesta', 'confirmada', 'completada', 'cancelada');
create type public.estado_oportunidad as enum ('abierta', 'negociacion', 'ganada', 'perdida');

create table public.perfiles (
  id uuid primary key references auth.users(id) on delete cascade,
  rol public.rol_usuario not null default 'comprador',
  nombre_publico text not null,
  telefono text,
  url_avatar text,
  biografia text,
  esta_activo boolean not null default true,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create table public.regiones (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  slug text not null unique,
  codigo_pais char(2) not null,
  nombre_estado text,
  nombre_ciudad text,
  latitud numeric(9,6),
  longitud numeric(9,6),
  esta_activa boolean not null default true,
  creado_en timestamptz not null default now()
);

create table public.propiedades (
  id uuid primary key default gen_random_uuid(),
  propietario_id uuid references public.perfiles(id),
  asesor_id uuid references public.perfiles(id),
  region_id uuid not null references public.regiones(id),
  slug text not null unique,
  titulo text not null,
  descripcion text,
  operacion text not null check (operacion in ('venta', 'alquiler')),
  tipo_propiedad text not null,
  estado public.estado_propiedad not null default 'borrador',
  precio numeric(14,2) not null check (precio >= 0),
  moneda char(3) not null default 'USD',
  habitaciones integer check (habitaciones >= 0),
  banos numeric(4,1) check (banos >= 0),
  espacios_estacionamiento integer check (espacios_estacionamiento >= 0),
  area_construccion numeric(12,2),
  area_terreno numeric(12,2),
  direccion text,
  latitud numeric(9,6),
  longitud numeric(9,6),
  es_destacada boolean not null default false,
  publicada_en timestamptz,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create table public.medios_propiedad (
  id uuid primary key default gen_random_uuid(),
  propiedad_id uuid not null references public.propiedades(id) on delete cascade,
  ruta_almacenamiento text not null,
  url_publica text,
  tipo_medio text not null default 'imagen',
  orden integer not null default 0,
  es_portada boolean not null default false,
  creado_en timestamptz not null default now()
);

create table public.propiedades_guardadas (
  perfil_id uuid not null references public.perfiles(id) on delete cascade,
  propiedad_id uuid not null references public.propiedades(id) on delete cascade,
  creado_en timestamptz not null default now(),
  primary key (perfil_id, propiedad_id)
);

create table public.consultas (
  id uuid primary key default gen_random_uuid(),
  propiedad_id uuid not null references public.propiedades(id),
  solicitante_id uuid references public.perfiles(id),
  asesor_asignado_id uuid references public.perfiles(id),
  nombre text not null,
  correo text not null,
  telefono text,
  mensaje text,
  estado public.estado_consulta not null default 'nueva',
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create table public.visitas (
  id uuid primary key default gen_random_uuid(),
  propiedad_id uuid not null references public.propiedades(id),
  solicitante_id uuid references public.perfiles(id),
  asesor_id uuid references public.perfiles(id),
  fecha_solicitada timestamptz,
  fecha_confirmada timestamptz,
  estado public.estado_visita not null default 'solicitada',
  notas text,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create table public.oportunidades (
  id uuid primary key default gen_random_uuid(),
  propiedad_id uuid references public.propiedades(id),
  consulta_id uuid references public.consultas(id),
  asesor_id uuid not null references public.perfiles(id),
  estado public.estado_oportunidad not null default 'abierta',
  valor_estimado numeric(14,2),
  porcentaje_comision numeric(5,2),
  notas text,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create table public.eventos_auditoria (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.perfiles(id),
  tipo_entidad text not null,
  entidad_id uuid not null,
  accion text not null,
  metadatos jsonb not null default '{}'::jsonb,
  creado_en timestamptz not null default now()
);

create index propiedades_catalogo_idx on public.propiedades(estado, operacion, region_id, precio);
create index consultas_asignadas_idx on public.consultas(asesor_asignado_id, estado);
create index visitas_asesor_idx on public.visitas(asesor_id, estado, fecha_solicitada);
create index auditoria_entidad_idx on public.eventos_auditoria(tipo_entidad, entidad_id, creado_en desc);

alter table public.perfiles enable row level security;
alter table public.regiones enable row level security;
alter table public.propiedades enable row level security;
alter table public.medios_propiedad enable row level security;
alter table public.propiedades_guardadas enable row level security;
alter table public.consultas enable row level security;
alter table public.visitas enable row level security;
alter table public.oportunidades enable row level security;
alter table public.eventos_auditoria enable row level security;

revoke all on public.perfiles, public.regiones, public.propiedades, public.medios_propiedad, public.propiedades_guardadas, public.consultas, public.visitas, public.oportunidades, public.eventos_auditoria from anon, authenticated;
grant select on public.regiones, public.propiedades, public.medios_propiedad to anon, authenticated;
grant select, insert, update, delete on public.propiedades_guardadas to authenticated;
grant insert on public.consultas, public.visitas to anon, authenticated;
grant select, update on public.consultas, public.visitas to authenticated;
grant select, insert, update on public.perfiles to authenticated;
grant insert, update, select on public.propiedades, public.medios_propiedad to authenticated;
grant select, insert, update, delete on public.oportunidades to authenticated;

create or replace function public.es_operador() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.perfiles where id = auth.uid() and rol in ('administrador', 'super_administrador'));
$$;

create policy "regiones activas son publicas" on public.regiones for select using (esta_activa = true);
create policy "propiedades publicadas son visibles" on public.propiedades for select using (estado = 'publicada' or propietario_id = auth.uid() or asesor_id = auth.uid() or public.es_operador());
create policy "propietarios crean sus propiedades" on public.propiedades for insert to authenticated with check (propietario_id = auth.uid() or asesor_id = auth.uid());
create policy "responsables actualizan propiedades" on public.propiedades for update to authenticated using (propietario_id = auth.uid() or asesor_id = auth.uid() or public.es_operador()) with check (propietario_id = auth.uid() or asesor_id = auth.uid() or public.es_operador());
create policy "medios de propiedades publicadas son visibles" on public.medios_propiedad for select using (exists (select 1 from public.propiedades p where p.id = propiedad_id and (p.estado = 'publicada' or p.propietario_id = auth.uid() or p.asesor_id = auth.uid() or public.es_operador())));
create policy "responsables agregan medios" on public.medios_propiedad for insert to authenticated with check (exists (select 1 from public.propiedades p where p.id = propiedad_id and (p.propietario_id = auth.uid() or p.asesor_id = auth.uid() or public.es_operador())));
create policy "responsables actualizan medios" on public.medios_propiedad for update to authenticated using (exists (select 1 from public.propiedades p where p.id = propiedad_id and (p.propietario_id = auth.uid() or p.asesor_id = auth.uid() or public.es_operador()))) with check (exists (select 1 from public.propiedades p where p.id = propiedad_id and (p.propietario_id = auth.uid() or p.asesor_id = auth.uid() or public.es_operador())));
create policy "responsables eliminan medios" on public.medios_propiedad for delete to authenticated using (exists (select 1 from public.propiedades p where p.id = propiedad_id and (p.propietario_id = auth.uid() or p.asesor_id = auth.uid() or public.es_operador())));
create policy "usuarios gestionan sus guardadas" on public.propiedades_guardadas for all to authenticated using (perfil_id = auth.uid()) with check (perfil_id = auth.uid());
create policy "cualquiera puede crear una consulta" on public.consultas for insert with check (exists (select 1 from public.propiedades p where p.id = propiedad_id and p.estado = 'publicada'));
create policy "participantes ven consultas" on public.consultas for select to authenticated using (solicitante_id = auth.uid() or asesor_asignado_id = auth.uid() or exists (select 1 from public.propiedades p where p.id = propiedad_id and p.propietario_id = auth.uid()) or public.es_operador());
create policy "participantes actualizan consultas" on public.consultas for update to authenticated using (asesor_asignado_id = auth.uid() or public.es_operador()) with check (asesor_asignado_id = auth.uid() or public.es_operador());
create policy "cualquiera puede solicitar una visita" on public.visitas for insert with check (exists (select 1 from public.propiedades p where p.id = propiedad_id and p.estado = 'publicada'));
create policy "participantes ven visitas" on public.visitas for select to authenticated using (solicitante_id = auth.uid() or asesor_id = auth.uid() or exists (select 1 from public.propiedades p where p.id = propiedad_id and p.propietario_id = auth.uid()) or public.es_operador());
create policy "asesores gestionan oportunidades" on public.oportunidades for all to authenticated using (asesor_id = auth.uid() or public.es_operador()) with check (asesor_id = auth.uid() or public.es_operador());
create policy "usuarios ven su perfil" on public.perfiles for select to authenticated using (id = auth.uid() or public.es_operador());
create policy "usuarios actualizan su perfil" on public.perfiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create or replace function public.crear_perfil_nuevo_usuario() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.perfiles (id, nombre_publico) values (new.id, coalesce(new.raw_user_meta_data ->> 'nombre_publico', split_part(new.email, '@', 1)));
  return new;
end;
$$;

create trigger al_crear_usuario_crear_perfil after insert on auth.users for each row execute procedure public.crear_perfil_nuevo_usuario();
