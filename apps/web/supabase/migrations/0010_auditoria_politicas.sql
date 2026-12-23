-- Auditoría transversal para decisiones y cambios sensibles.

create or replace function public.registrar_auditoria_cambio()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  entidad uuid;
  antes jsonb := '{}'::jsonb;
  despues jsonb := '{}'::jsonb;
begin
  if tg_op = 'DELETE' then
    entidad := old.id;
    antes := to_jsonb(old);
  elsif tg_op = 'INSERT' then
    entidad := new.id;
    despues := to_jsonb(new);
  else
    entidad := new.id;
    antes := to_jsonb(old);
    despues := to_jsonb(new);
  end if;
  insert into public.eventos_auditoria(actor_id, tipo_entidad, entidad_id, accion, metadatos)
  values (auth.uid(), tg_table_name, entidad, lower(tg_op), jsonb_build_object('antes', antes, 'despues', despues));
  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;

drop trigger if exists auditar_perfiles on public.perfiles;
create trigger auditar_perfiles after insert or update or delete on public.perfiles for each row execute procedure public.registrar_auditoria_cambio();
drop trigger if exists auditar_afiliaciones on public.afiliaciones_asesor;
create trigger auditar_afiliaciones after insert or update or delete on public.afiliaciones_asesor for each row execute procedure public.registrar_auditoria_cambio();
drop trigger if exists auditar_participantes on public.propiedad_participantes;
create trigger auditar_participantes after insert or update or delete on public.propiedad_participantes for each row execute procedure public.registrar_auditoria_cambio();
drop trigger if exists auditar_autorizaciones on public.autorizaciones_propiedad;
create trigger auditar_autorizaciones after insert or update or delete on public.autorizaciones_propiedad for each row execute procedure public.registrar_auditoria_cambio();
drop trigger if exists auditar_comisiones on public.comisiones;
create trigger auditar_comisiones after insert or update or delete on public.comisiones for each row execute procedure public.registrar_auditoria_cambio();
drop trigger if exists auditar_participantes_comision on public.comision_participantes;
create trigger auditar_participantes_comision after insert or update or delete on public.comision_participantes for each row execute procedure public.registrar_auditoria_cambio();
drop trigger if exists auditar_comprobantes on public.comprobantes_pago;
create trigger auditar_comprobantes after insert or update or delete on public.comprobantes_pago for each row execute procedure public.registrar_auditoria_cambio();
drop trigger if exists auditar_consultas on public.consultas;
create trigger auditar_consultas after insert or update or delete on public.consultas for each row execute procedure public.registrar_auditoria_cambio();
drop trigger if exists auditar_visitas on public.visitas;
create trigger auditar_visitas after insert or update or delete on public.visitas for each row execute procedure public.registrar_auditoria_cambio();

revoke execute on function public.registrar_auditoria_cambio() from public, anon, authenticated;
