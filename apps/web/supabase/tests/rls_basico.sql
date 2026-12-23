-- Pruebas de seguridad para ejecutar con supabase test db después de enlazar el proyecto.
begin;

select plan(10);

set local role anon;
select ok(has_table_privilege('anon', 'public.propiedades', 'select'), 'anon puede consultar el catálogo');
select ok(not has_table_privilege('anon', 'public.propiedades', 'insert'), 'anon no puede crear propiedades');
select ok(has_table_privilege('anon', 'public.consultas', 'insert'), 'anon puede enviar consultas públicas');
select ok(not has_table_privilege('anon', 'public.oportunidades', 'select'), 'anon no puede consultar oportunidades');
select ok(not has_table_privilege('anon', 'public.comisiones', 'insert'), 'anon no puede crear comisiones');
select ok(not has_table_privilege('anon', 'public.comprobantes_pago', 'select'), 'anon no puede consultar comprobantes');
select ok(not has_table_privilege('anon', 'public.intentos_api', 'select'), 'anon no puede leer el contador anti abuso');
select ok(has_function_privilege('anon', 'public.registrar_intento_api(text,integer,integer)', 'execute'), 'anon solo puede ejecutar el contador anti abuso');

set local role authenticated;
select ok(has_table_privilege('authenticated', 'public.reglas_financieras', 'select'), 'usuarios autenticados pueden leer la regla financiera');
select ok(has_table_privilege('authenticated', 'public.comprobantes_pago', 'insert'), 'finanzas tiene privilegio base para registrar comprobantes');
select ok(has_function_privilege('authenticated', 'public.reordenar_medios_propiedad(uuid,jsonb)', 'execute'), 'usuarios autenticados pueden solicitar reordenamiento controlado');

select * from finish();
rollback;
