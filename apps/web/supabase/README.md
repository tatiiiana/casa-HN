# Supabase de Casa Gavrion

Esta carpeta contiene las migraciones del proyecto Supabase exclusivo de Casa Gavrion.

## Flujo inicial

```bash
supabase login
supabase link --project-ref TU_PROJECT_REF
supabase db push
```

Para generar tipos después de aplicar las migraciones:

```bash
pnpm db:types
```

No enlazar esta carpeta con el proyecto Supabase del CRM.
