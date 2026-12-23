# Casa Gavrion

Marketplace inmobiliario independiente de Gavrion.

## Desarrollo local

```bash
pnpm install
pnpm dev
```

La aplicación queda disponible en `http://localhost:3000`.

## Estructura

```text
apps/web/                 Aplicación Next.js
apps/web/app/             Rutas y API
apps/web/components/      Componentes de interfaz
apps/web/lib/             Configuración, datos y Supabase
apps/web/supabase/        Migraciones y pruebas de base de datos
apps/web/tests/           Pruebas de aplicación
```

## Supabase

1. Crear un proyecto Supabase exclusivo para Casa Gavrion.
2. Copiar `apps/web/.env.example` a `apps/web/.env.local`.
3. Completar las variables del nuevo proyecto.
4. Aplicar las migraciones desde `apps/web/supabase/migrations`.

```bash
pnpm db:push
pnpm db:types
pnpm db:test
```

Nunca reutilizar las claves, tablas, usuarios, buckets o políticas del CRM.

## Vercel

Configurar el repositorio de GitHub con `apps/web` como Root Directory. Vercel ejecutará `pnpm build` y usará `apps/web/.env.example` como referencia para las variables de producción.

## Orden recomendado de puesta en marcha

```bash
pnpm install
pnpm dev
pnpm typecheck
pnpm build
pnpm start
```

La primera instalación generará `pnpm-lock.yaml`; ese archivo debe versionarse antes de conectar el repositorio a producción.

El proyecto incluye workflows de GitHub para validar el código y aplicar migraciones en producción usando secretos del repositorio. Nunca subir `.env.local`, claves secretas ni contraseñas.
