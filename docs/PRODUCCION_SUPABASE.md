# Casa Gavrion · operación en producción

## Migraciones

Aplicar en orden las migraciones de `apps/web/supabase/migrations/0001` a `0011`. No editar migraciones aplicadas; cualquier cambio posterior debe crear una nueva migración.

## Variables de Vercel

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_URL`

En Supabase Auth, agregar los dominios de producción y el callback `/auth/callback` como URL permitida.

## Backups y recuperación

1. Activar el plan de Supabase con backups automáticos y conservar el periodo de recuperación adecuado para el negocio.
2. Antes de cada migración, crear un backup/manual snapshot y registrar la versión desplegada.
3. Probar una restauración en un proyecto Supabase de staging, nunca directamente en producción.
4. Mantener una copia cifrada de los documentos y comprobantes solo si la política legal y de retención lo permite.
5. Revisar mensualmente que Storage, RLS, Auth y las migraciones puedan restaurarse juntos.

## Seguridad antes de publicar

- Crear usuarios reales de comprador, propietario, asesor, operaciones y finanzas en staging.
- Ejecutar `apps/web/supabase/tests/rls_basico.sql` y pruebas equivalentes por rol.
- Validar con cuentas de staging de comprador, propietario, asesor aprobado, operaciones, finanzas y superadministrador; confirmar que cada cuenta solo puede leer y modificar lo que le corresponde.
- Probar una carga duplicada por hash, una eliminación parcial, un reordenamiento concurrente y un pago sin cierre validado.
- Confirmar que no existan claves `service_role` en el cliente ni en variables `NEXT_PUBLIC_*`.
- Aprobar legalmente [`/privacidad`](../apps/web/app/privacidad/page.tsx) y [`/terminos`](../apps/web/app/terminos/page.tsx) antes de activarlos como textos definitivos.
