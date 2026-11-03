-- Modelo inicial independiente para la plataforma inmobiliaria Gavrion.
-- Nombres de tablas, columnas, estados y roles en español.

create type rol_usuario_inmobiliario as enum ('comprador', 'arrendatario', 'propietario', 'asesor', 'administrador', 'super_administrador');
create type estado_propiedad as enum ('borrador', 'en_revision', 'verificada', 'publicada', 'pausada', 'archivada');
create type estado_consulta as enum ('nueva', 'asignada', 'contactada', 'calificada', 'cerrada', 'descartada');
create type estado_visita as enum ('solicitada', 'propuesta', 'confirmada', 'completada', 'cancelada');
create type estado_oportunidad as enum ('abierta', 'negociacion', 'ganada', 'perdida');

create table perfiles_inmobiliarios (
  id uuid primary key,
  rol rol_usuario_inmobiliario not null,
  nombre_publico text not null,
  telefono text,
  url_avatar text,
  biografia text,
  esta_activo boolean not null default true,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create table regiones (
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

create table propiedades (
  id uuid primary key default gen_random_uuid(),
  propietario_id uuid references perfiles_inmobiliarios(id),
  asesor_id uuid references perfiles_inmobiliarios(id),
  region_id uuid not null references regiones(id),
  slug text not null unique,
  titulo text not null,
  descripcion text,
  operacion text not null check (operacion in ('venta', 'alquiler')),
  tipo_propiedad text not null,
  estado estado_propiedad not null default 'borrador',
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

create table medios_propiedad (
  id uuid primary key default gen_random_uuid(),
  propiedad_id uuid not null references propiedades(id) on delete cascade,
  ruta_almacenamiento text not null,
  url_publica text,
  tipo_medio text not null default 'imagen',
  orden integer not null default 0,
  es_portada boolean not null default false,
  creado_en timestamptz not null default now()
);

create table propiedades_guardadas (
  perfil_id uuid not null references perfiles_inmobiliarios(id) on delete cascade,
  propiedad_id uuid not null references propiedades(id) on delete cascade,
  creado_en timestamptz not null default now(),
  primary key (perfil_id, propiedad_id)
);

create table consultas (
  id uuid primary key default gen_random_uuid(),
  propiedad_id uuid not null references propiedades(id),
  solicitante_id uuid references perfiles_inmobiliarios(id),
  asesor_asignado_id uuid references perfiles_inmobiliarios(id),
  nombre text not null,
  correo text not null,
  telefono text,
  mensaje text,
  estado estado_consulta not null default 'nueva',
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create table visitas (
  id uuid primary key default gen_random_uuid(),
  propiedad_id uuid not null references propiedades(id),
  solicitante_id uuid references perfiles_inmobiliarios(id),
  asesor_id uuid references perfiles_inmobiliarios(id),
  fecha_solicitada timestamptz,
  fecha_confirmada timestamptz,
  estado estado_visita not null default 'solicitada',
  notas text,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create table oportunidades (
  id uuid primary key default gen_random_uuid(),
  propiedad_id uuid references propiedades(id),
  consulta_id uuid references consultas(id),
  asesor_id uuid not null references perfiles_inmobiliarios(id),
  estado estado_oportunidad not null default 'abierta',
  valor_estimado numeric(14,2),
  porcentaje_comision numeric(5,2),
  notas text,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create table eventos_auditoria (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references perfiles_inmobiliarios(id),
  tipo_entidad text not null,
  entidad_id uuid not null,
  accion text not null,
  metadatos jsonb not null default '{}'::jsonb,
  creado_en timestamptz not null default now()
);

create index propiedades_catalogo_idx on propiedades(estado, operacion, region_id, precio);
create index consultas_asignadas_idx on consultas(asesor_asignado_id, estado);
create index visitas_asesor_idx on visitas(asesor_id, estado, fecha_solicitada);
create index auditoria_entidad_idx on eventos_auditoria(tipo_entidad, entidad_id, creado_en desc);
