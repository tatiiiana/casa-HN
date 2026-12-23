-- La cuenta se crea primero; el usuario elige después uno de los tres perfiles públicos.
alter table public.perfiles
  add column if not exists perfil_configurado boolean not null default false;

-- Las cuentas existentes conservan su acceso actual.
update public.perfiles
set perfil_configurado = true
where perfil_configurado = false;

create index if not exists perfiles_rol_configurado_idx
  on public.perfiles(rol, perfil_configurado);

-- Un usuario público solo puede elegirse como comprador, propietario o asesor.
create or replace function public.proteger_rol_publico()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() = new.id and new.rol::text not in ('comprador', 'propietario', 'asesor') then
    raise exception 'El perfil administrativo solo puede ser asignado por operaciones';
  end if;
  return new;
end;
$$;

drop trigger if exists proteger_rol_publico_al_actualizar on public.perfiles;
create trigger proteger_rol_publico_al_actualizar
before update of rol on public.perfiles
for each row execute procedure public.proteger_rol_publico();

-- Las cuentas nuevas comienzan como comprador sin perfil configurado.
create or replace function public.crear_perfil_nuevo_usuario()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.perfiles (id, rol, nombre_publico, perfil_configurado)
  values (
    new.id,
    'comprador'::public.rol_usuario,
    coalesce(new.raw_user_meta_data ->> 'nombre_publico', split_part(new.email, '@', 1)),
    false
  );
  return new;
end;
$$;
