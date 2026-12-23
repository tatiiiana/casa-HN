-- Catálogo territorial de Honduras: 18 departamentos, 298 municipios y niveles locales.
-- Las colonias, barrios, aldeas y zonas se registran como hijos del municipio.

create type public.tipo_region as enum ('departamento', 'municipio', 'colonia', 'barrio', 'aldea', 'caserio', 'zona');

alter table public.regiones add column if not exists tipo_region public.tipo_region not null default 'municipio';
alter table public.regiones add column if not exists parent_id uuid references public.regiones(id);
alter table public.regiones add column if not exists codigo_geografico text;
alter table public.regiones add column if not exists nivel integer not null default 2;
alter table public.propiedades alter column moneda set default 'HNL';

create index if not exists regiones_parent_idx on public.regiones(parent_id, tipo_region, esta_activa);
create index if not exists regiones_honduras_busqueda_idx on public.regiones using gin (to_tsvector('simple', coalesce(nombre, '') || ' ' || coalesce(nombre_estado, '') || ' ' || coalesce(nombre_ciudad, '')));

create or replace function public.slugificar_region(valor text) returns text language sql immutable as $$
  select trim(both '-' from regexp_replace(translate(lower(valor), 'áéíóúüñ', 'aeiouun'), '[^a-z0-9]+', '-', 'g'));
$$;

with departamentos(nombre, codigo, cabecera, municipios_total) as (
  values
    ('Atlántida', '01', 'La Ceiba', 8),
    ('Colón', '02', 'Trujillo', 10),
    ('Comayagua', '03', 'Comayagua', 21),
    ('Copán', '04', 'Santa Rosa de Copán', 23),
    ('Cortés', '05', 'San Pedro Sula', 12),
    ('Choluteca', '06', 'Choluteca', 16),
    ('El Paraíso', '07', 'Yuscarán', 19),
    ('Francisco Morazán', '08', 'Distrito Central', 28),
    ('Gracias a Dios', '09', 'Puerto Lempira', 6),
    ('Intibucá', '10', 'La Esperanza', 17),
    ('Islas de la Bahía', '11', 'Roatán', 4),
    ('La Paz', '12', 'La Paz', 19),
    ('Lempira', '13', 'Gracias', 28),
    ('Ocotepeque', '14', 'Ocotepeque', 16),
    ('Olancho', '15', 'Juticalpa', 23),
    ('Santa Bárbara', '16', 'Santa Bárbara', 28),
    ('Valle', '17', 'Nacaome', 9),
    ('Yoro', '18', 'Yoro', 11)
)
insert into public.regiones (nombre, slug, codigo_pais, nombre_estado, nombre_ciudad, codigo_geografico, tipo_region, nivel, esta_activa)
select nombre, 'hn-' || public.slugificar_region(nombre), 'HN', nombre, cabecera, codigo, 'departamento', 1, true from departamentos
on conflict (slug) do update set nombre = excluded.nombre, codigo_geografico = excluded.codigo_geografico, tipo_region = excluded.tipo_region, nivel = excluded.nivel, esta_activa = true;

with datos(departamento, municipios) as (
  values
    ('Atlántida', array['La Ceiba','El Porvenir','Esparta','Jutiapa','La Masica','San Francisco','Tela','Arizona']),
    ('Colón', array['Trujillo','Balfate','Iriona','Limón','Santa Fe','Santa Rosa de Aguán','Sonaguera','Sabá','Tocoa','Bonito Oriental']),
    ('Comayagua', array['Comayagua','Ajuterique','El Rosario','Esquías','Humuya','La Libertad','Lamaní','La Trinidad','Lejamaní','Meámbar','Minas de Oro','Ojos de Agua','San Jerónimo','San José de Comayagua','San José del Potrero','San Luis','San Sebastián','Siguatepeque','Villa de San Antonio','Las Lajas','Taulabé']),
    ('Copán', array['Santa Rosa de Copán','Cabañas','Concepción','Copán Ruinas','Corquín','Cucuyagua','Dolores','Dulce Nombre','El Paraíso','Florida','La Jigua','La Unión','Nueva Arcadia','San Agustín','San Antonio','San Jerónimo','San José','San Juan de Opoa','San Nicolás','San Pedro','Santa Rita','Trinidad de Copán','Veracruz']),
    ('Cortés', array['San Pedro Sula','Choloma','Omoa','Pimienta','Potrerillos','Puerto Cortés','San Antonio de Cortés','San Francisco de Yojoa','San Manuel','Santa Cruz de Yojoa','Villanueva','La Lima']),
    ('Choluteca', array['Choluteca','Apacilagua','Concepción de María','Duyure','El Corpus','El Triunfo','Marcovia','Morolica','Namasigüe','Orocuina','Pespire','San Antonio de Flores','San Isidro','San José','San Marcos de Colón','Santa Ana de Yusguare']),
    ('El Paraíso', array['Yuscarán','Alauca','Danlí','El Paraíso','Güinope','Jacaleapa','Liure','Morocelí','Oropolí','Potrerillos','San Antonio de Flores','San Lucas','San Matías','Soledad','Teupasenti','Texiguat','Vado Ancho','Yauyupe','Trojes']),
    ('Francisco Morazán', array['Distrito Central','Alubarén','Cedros','Curarén','El Porvenir','Guaimaca','La Libertad','La Venta','Lepaterique','Maraita','Marale','Nueva Armenia','Ojojona','Orica','Reitoca','Sabanagrande','San Antonio de Oriente','San Buenaventura','San Ignacio','San Juan de Flores','San Miguelito','Santa Ana','Santa Lucía','Talanga','Tatumbla','Valle de Ángeles','Villa de San Francisco','Vallecillo']),
    ('Gracias a Dios', array['Puerto Lempira','Brus Laguna','Juan Francisco Bulnes','Ahuas','Wampusirpi','Villeda Morales']),
    ('Intibucá', array['La Esperanza','Camasca','Colomoncagua','Concepción','Dolores','Intibucá','Jesús de Otoro','Magdalena','Masaguara','San Antonio','San Isidro','San Juan','San Marcos de la Sierra','San Miguelito','Santa Lucía','Yamaranguila','San Francisco de Opalaca']),
    ('Islas de la Bahía', array['Roatán','Guanaja','José Santos Guardiola','Utila']),
    ('La Paz', array['La Paz','Aguanqueterique','Cabañas','Cane','Chinacla','Guajiquiro','Lauterique','Marcala','Mercedes de Oriente','Opatoro','San Antonio del Norte','San José','San Juan','San Pedro de Tutule','Santa Ana','Santa Elena','Santa María','Santiago de Puringla','Yarula']),
    ('Lempira', array['Gracias','Belén','Candelaria','Cololaca','Erandique','Gualcince','Guarita','La Campa','La Iguala','Las Flores','La Unión','La Virtud','Lepaera','Mapulaca','Piraera','San Andrés','San Francisco','San Juan Guarita','San Manuel Colohete','San Rafael','San Sebastián','Santa Cruz','Talgua','Tambla','Tomalá','Valladolid','Virginia','San Marcos de Caiquín']),
    ('Ocotepeque', array['Ocotepeque','Belén Gualcho','Concepción','Dolores Merendón','Fraternidad','La Encarnación','La Labor','Lucerna','Mercedes','San Fernando','San Francisco del Valle','San Jorge','San Marcos','Santa Fe','Sensenti','Sinuapa']),
    ('Olancho', array['Juticalpa','Campamento','Catacamas','Concordia','Dulce Nombre de Culmí','El Rosario','Esquipulas del Norte','Gualaco','Guarizama','Guata','Guayape','Jano','La Unión','Mangulile','Manto','Salamá','San Esteban','San Francisco de Becerra','San Francisco de la Paz','Santa María del Real','Silca','Yocón','Patuca']),
    ('Santa Bárbara', array['Santa Bárbara','Arada','Atima','Azacualpa','Ceguaca','San José de Colinas','Concepción del Norte','Concepción del Sur','Chinda','El Níspero','Gualala','Ilama','Macuelizo','Naranjito','Nuevo Celilac','Petoa','Protección','Quimistán','San Francisco de Ojuera','San Luis','San Marcos','San Nicolás','San Pedro Zacapa','Santa Rita','San Vicente Centenario','Trinidad','Las Vegas','Nueva Frontera']),
    ('Valle', array['Nacaome','Alianza','Amapala','Aramecina','Caridad','Goascorán','Langue','San Francisco de Coray','San Lorenzo']),
    ('Yoro', array['Yoro','Arenal','El Negrito','El Progreso','Jocón','Morazán','Olanchito','Santa Rita','Sulaco','Victoria','Yorito'])
), filas as (
  select d.nombre as nombre_departamento, d.municipios, dep.id as parent_id, dep.codigo_geografico as codigo_departamento
  from datos d join public.regiones dep on dep.slug = 'hn-' || public.slugificar_region(d.departamento)
), municipios as (
  select nombre_departamento, parent_id, codigo_departamento, unnest(municipios) as nombre_municipio from filas
)
insert into public.regiones (nombre, slug, codigo_pais, nombre_estado, nombre_ciudad, parent_id, codigo_geografico, tipo_region, nivel, esta_activa)
select nombre_municipio, 'hn-' || public.slugificar_region(nombre_departamento) || '-' || public.slugificar_region(nombre_municipio), 'HN', nombre_departamento, nombre_municipio, parent_id, codigo_departamento || '-' || lpad(row_number() over (partition by nombre_departamento order by nombre_municipio)::text, 3, '0'), 'municipio', 2, true from municipios
on conflict (slug) do update set parent_id = excluded.parent_id, nombre_estado = excluded.nombre_estado, nombre_ciudad = excluded.nombre_ciudad, codigo_geografico = excluded.codigo_geografico, tipo_region = excluded.tipo_region, nivel = excluded.nivel, esta_activa = true;

-- Localidades iniciales para el catálogo de demostración. El panel de operaciones
-- puede agregar después colonias, barrios, aldeas, caseríos y zonas adicionales.
with localidades(municipio_slug, nombre, tipo) as (
  values
    ('hn-francisco-morazan-distrito-central', 'Lomas del Guijarro', 'colonia'::public.tipo_region),
    ('hn-francisco-morazan-distrito-central', 'Palmira', 'zona'::public.tipo_region),
    ('hn-francisco-morazan-distrito-central', 'Centro Histórico', 'barrio'::public.tipo_region),
    ('hn-cortes-san-pedro-sula', 'Río de Piedras', 'colonia'::public.tipo_region),
    ('hn-atlantida-la-ceiba', 'Barrio El Centro', 'barrio'::public.tipo_region)
)
insert into public.regiones (nombre, slug, codigo_pais, nombre_estado, nombre_ciudad, parent_id, codigo_geografico, tipo_region, nivel, esta_activa)
select l.nombre, m.slug || '-' || public.slugificar_region(l.nombre), 'HN', m.nombre_estado, m.nombre_ciudad, m.id, m.codigo_geografico || '-L' || lpad(row_number() over (partition by m.id order by l.nombre)::text, 2, '0'), l.tipo, 3, true
from localidades l
join public.regiones m on m.slug = l.municipio_slug
on conflict (slug) do update set parent_id = excluded.parent_id, nombre_estado = excluded.nombre_estado, nombre_ciudad = excluded.nombre_ciudad, codigo_geografico = excluded.codigo_geografico, tipo_region = excluded.tipo_region, nivel = excluded.nivel, esta_activa = true;

drop policy if exists "regiones activas son publicas" on public.regiones;
create policy "regiones activas son publicas" on public.regiones for select using (esta_activa = true);
create policy "operaciones administran regiones" on public.regiones for all to authenticated using (public.es_operaciones()) with check (public.es_operaciones());
