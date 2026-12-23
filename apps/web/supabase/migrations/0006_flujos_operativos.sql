-- Reglas para que consultas y visitas puedan ser tomadas por un asesor aprobado.
drop policy if exists "participantes actualizan consultas" on public.consultas;
create policy "asesores gestionan consultas asignadas" on public.consultas for update to authenticated
  using (asesor_asignado_id = auth.uid() or public.es_operador() or (asesor_asignado_id is null and public.es_asesor_aprobado()))
  with check (asesor_asignado_id = auth.uid() or public.es_operador());

create policy "asesores aprobados ven consultas disponibles" on public.consultas for select to authenticated
  using (asesor_asignado_id is null and public.es_asesor_aprobado());

create policy "asesores gestionan visitas asignadas" on public.visitas for update to authenticated
  using (asesor_id = auth.uid() or public.es_operador() or (asesor_id is null and public.es_asesor_aprobado()))
  with check (asesor_id = auth.uid() or public.es_operador());

create policy "asesores aprobados ven visitas disponibles" on public.visitas for select to authenticated
  using (asesor_id is null and public.es_asesor_aprobado());

drop policy if exists "asesores gestionan oportunidades" on public.oportunidades;
create policy "asesores aprobados gestionan oportunidades" on public.oportunidades for all to authenticated
  using (asesor_id = auth.uid() or public.es_operador())
  with check ((asesor_id = auth.uid() and public.es_asesor_aprobado()) or public.es_operador());
