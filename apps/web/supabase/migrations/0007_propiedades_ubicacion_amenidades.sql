-- Datos editables por propiedad: ubicación detallada, mapa y amenidades.
-- La publicación continúa siendo moderada: el asesor nunca escribe directamente
-- el estado "publicada"; esa transición queda reservada a operaciones/superadmin.

alter table public.propiedades
  add column if not exists departamento_id uuid references public.regiones(id),
  add column if not exists municipio_id uuid references public.regiones(id),
  add column if not exists colonia_id uuid references public.regiones(id),
  add column if not exists url_mapa text,
  add column if not exists amenidades text[] not null default '{}'::text[];

alter table public.propiedades
  add constraint propiedades_url_mapa_valida
  check (url_mapa is null or url_mapa ~* '^https://(www\.)?google\.[a-z.]+/');

create index if not exists propiedades_territorio_idx
  on public.propiedades(departamento_id, municipio_id, colonia_id);

comment on column public.propiedades.amenidades is 'Amenidades declaradas y editables de forma independiente para cada inmueble.';
comment on column public.propiedades.url_mapa is 'Enlace de ubicación de Google Maps validado por el asesor u operador.';
