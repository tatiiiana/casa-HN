# Casa Gavrion

Arquitectura inicial del producto inmobiliario independiente inspirado en la experiencia de Huho, con identidad y diseño propios. Toda la interfaz, documentación, rutas, módulos y nombres de datos se manejarán en español.

## 0. Nombres candidatos

Recomiendo no usar `Habita`, `Morada`, `Raíza`, `Lúmina`, `Nuvora`, `Nidara`, `Vistara`, `Terravia` ni `CasaVia`, ya que tienen usos comerciales o inmobiliarios visibles en distintos mercados. Por ejemplo, existen Habita, MoradaUno, Raiza Propiedades y Lúmina Inmobiliaria en el ecosistema regional. Esto no sustituye una búsqueda legal de marca.

Opciones preliminares para explorar:

| Nombre | Sensación | Posible descriptor |
|---|---|---|
| **Narea** | Moderno, cálido y fácil de pronunciar | Narea, encuentra tu lugar |
| **Aurea** | Patrimonio, confianza y valor | Aurea, decisiones para vivir mejor |
| **Almara** | Premium, corto y memorable | Almara, propiedades con propósito |
| **Vívora** | Dinámico y digital | Vívora, descubre dónde vivir |
| **Casa Nexo** | Conexión entre personas y propiedades | Casa Nexo, conecta con tu próximo espacio |

Mi recomendación creativa inicial es **Narea**, pero no debe adoptarse todavía: primero hay que validar dominio, redes sociales y registro de marca en el país objetivo. Mientras tanto, el nombre técnico seguirá siendo `plataforma-inmobiliaria-gavrion`.

### Convención de idioma

- Interfaz y textos: español.
- Documentación: español.
- Rutas: español, en minúsculas y con guiones.
- Carpetas y módulos: español.
- Tablas y columnas: español, `snake_case`.
- Estados y valores internos: español, estables y documentados.
- Variables: español claro; evitar abreviaturas.

## 1. Decisión principal

Casa Gavrion será un producto separado del SaaS actual de Gavrion.

- Repositorio independiente.
- Proyecto de despliegue independiente.
- Proyecto de base de datos independiente.
- Usuarios, roles, permisos, navegación y auditoría propios.
- Sin dependencia directa de CRM, creación de sitios, empresas, plantillas ni tablas del producto actual.
- Si en el futuro se necesita interoperabilidad, será mediante una API explícita y versionada.

### Dominio y publicación

- La dirección oficial no será `chatgpt.site` ni ningún subdominio de la plataforma de desarrollo.
- `chatgpt.site` solo podrá utilizarse como vista técnica temporal o preview privado.
- La producción deberá utilizar un dominio propio, preferentemente `casa.gavrion.app` o un dominio raíz que se defina después.
- La marca visible, enlaces, correos, SEO y materiales comerciales usarán únicamente el dominio propio.
- El cambio a dominio propio se hará mediante DNS y certificado HTTPS antes de presentar el producto públicamente.

## 2. Objetivo del producto

Crear un marketplace inmobiliario que conecte compradores o inquilinos, propietarios y asesores mediante:

- Inventario de propiedades verificadas.
- Búsqueda pública rápida y orientada a intención.
- Fichas de propiedad con galería, ubicación, características y contacto.
- Gestión de leads, visitas y oportunidades.
- Portal para propietarios.
- Portal para asesores.
- Consola administrativa para verificación, moderación y métricas.
- Operación territorial para Honduras: departamentos, municipios, colonias, barrios, aldeas, caseríos y zonas.
- Publicación de inmuebles para compra y alquiler, además de captación de propietarios y asesores afiliados.

## 3. Alcance de la primera versión (MVP)

### Experiencia pública

- Inicio con propuesta de valor, buscador y propiedades destacadas.
- Catálogo con filtros por operación, tipo, ubicación, precio, habitaciones y características.
- Detalle de propiedad con galería, datos, mapa, asesor responsable y formulario de contacto.
- Visor de fotografías en alta resolución con navegación y pantalla completa.
- Preguntas sobre la propiedad preparadas para conectarse a un asistente de IA con datos verificados del inmueble.
- Formulario de solicitud de información y solicitud de visita.
- Páginas de acceso, registro y recuperación de cuenta.

### Portal de usuario

- Perfil básico.
- Propiedades guardadas.
- Consultas realizadas.
- Visitas solicitadas y estado de cada una.

### Portal de propietario

- Alta y edición de propiedades.
- Carga de fotografías.
- Estado de publicación y revisión.
- Recepción de consultas y solicitudes de visita.

### Portal de asesor

- Perfil profesional.
- Propiedades asignadas.
- Leads y seguimiento.
- Gestión de visitas.
- Registro de oportunidades y comisiones estimadas.

### Consola de administración

- Moderación de usuarios y propiedades.
- Flujo de verificación.
- Gestión de regiones, tipos y características.
- Revisión de consultas y visitas.
- Auditoría de cambios.
- Panel básico de métricas.
- Alimentador de inventario: crear, revisar, publicar, pausar y destacar propiedades.
- Administración territorial de departamentos, municipios, colonias, barrios y zonas.

## 4. Fuera del MVP

- Integración automática con el CRM actual.
- Constructor de sitios web.
- Multiempresa heredado del SaaS actual.
- Marketplace de terceros o sindicación externa.
- Pagos, contratos digitales y firma electrónica.
- Conexión productiva con proveedor de IA para responder preguntas; el módulo visual y su contrato de datos quedan preparados desde el MVP.
- App móvil nativa.

## 5. Arquitectura técnica recomendada

### Enfoque

Monolito modular independiente para acelerar el MVP sin crear microservicios prematuros.

### Capas

1. **Web pública y portales**: interfaz web responsive.
2. **Aplicación**: rutas, acciones, validaciones y políticas de autorización.
3. **Dominio**: reglas inmobiliarias, estados, transiciones y cálculo de comisiones.
4. **Persistencia**: repositorios sobre la base de datos propia.
5. **Archivos**: almacenamiento privado de imágenes originales y versiones públicas optimizadas.
6. **Observabilidad**: errores, auditoría, métricas de negocio y actividad administrativa.

### Stack recomendado

- **Aplicación web:** Next.js con App Router y TypeScript.
- **Runtime local:** Node.js 20.9 o superior.
- **Interfaz:** Tailwind CSS, componentes accesibles propios y un sistema visual Casa Gavrion.
- **Componentes reutilizables:** shadcn/ui, solo como base de componentes, sin convertirlo en la identidad visual.
- **Validación:** Zod para contratos de formularios, acciones y API.
- **Formularios:** React Hook Form para flujos de registro, publicación y consultas.
- **Base de datos:** Supabase, usando PostgreSQL en un proyecto completamente separado del CRM.
- **Autenticación:** Supabase Auth del mismo proyecto independiente, con roles propios de Casa Gavrion.
- **Autorización:** Row Level Security en PostgreSQL más comprobaciones de servidor.
- **Imágenes:** Supabase Storage del proyecto de Casa Gavrion, separado por entorno, con políticas RLS y rutas por propiedad.
- **Búsqueda inicial:** PostgreSQL con índices, búsqueda de texto y filtros; se evaluará Meilisearch solo cuando el catálogo lo necesite.
- **Mapas:** Mapbox detrás de una interfaz `ProveedorDeMapas`, para poder cambiar de proveedor sin reescribir el dominio.
- **Correo:** proveedor transaccional desacoplado mediante `ServicioDeCorreo`.
- **Pruebas:** Vitest para dominio y Playwright para flujos críticos del navegador.
- **Despliegue:** Vercel para la aplicación web y un dominio propio como `casa.gavrion.app`.
- **Repositorio:** Git independiente: `casa-gavrion`.
- **CI/CD:** validaciones automáticas de tipos, lint, pruebas y build antes de cada despliegue.

Este será el stack oficial de desarrollo. La plantilla estática actual es únicamente un prototipo visual; la aplicación real se construirá con este stack. Se creará un proyecto Supabase nuevo para Casa Gavrion: no se reutilizarán el proyecto, las tablas, las claves, los usuarios, los buckets ni las políticas del CRM actual.

## 6. Módulos de dominio

- `identidad`: cuentas, perfiles, sesiones y roles.
- `catalogo`: propiedades, tipos, características, regiones y medios.
- `territorio`: 18 departamentos, 298 municipios y ubicaciones locales jerárquicas de Honduras.
- `publicacion`: revisión, verificación, publicación, pausa y archivo.
- `busqueda`: filtros, ordenamiento y propiedades destacadas.
- `consultas`: consultas de interesados y asignación.
- `visitas`: solicitudes, disponibilidad y estados de visita.
- `oportunidades`: seguimiento comercial y etapas.
- `afiliaciones`: registro, revisión y aprobación de asesores.
- `autorizaciones`: permisos del propietario para promocionar un inmueble.
- `comisiones`: reglas, distribución, aprobación y liquidación entre participantes.
- `moderacion`: revisión administrativa, reportes y auditoría.
- `notificaciones`: correo y notificaciones internas desacopladas.

## 7. Roles y permisos

| Rol | Responsabilidad principal |
|---|---|
| `comprador` / `arrendatario` | Buscar, guardar, consultar y solicitar visitas |
| `propietario` | Registrar inmuebles, autorizar su promoción y atender solicitudes |
| `asesor` | Afiliarse, captar propiedades autorizadas, promover inventario y cerrar operaciones |
| Capacidad `captador` | Conseguir el inmueble, documentar la autorización y registrarlo |
| Capacidad `cerrador` | Atender al comprador, coordinar visitas y acompañar el cierre |
| `administrador_operaciones` | Verificar documentos, aprobar asesores, autorizar publicaciones y asignar participantes |
| `administrador_financiero` | Calcular, aprobar y registrar comisiones y pagos |
| `administrador` | Acceso operativo general y moderación transversal |
| `super_administrador` | Administrar configuración sensible, permisos y operadores |

Los permisos se aplicarán en el servidor por recurso y acción. Ocultar una pantalla en el frontend nunca será la única protección.

El acceso público funciona en dos pasos: primero se crea una cuenta con correo y contraseña o con Google; después la persona elige un único perfil público: `comprador`, `propietario` o `asesor`. Los perfiles de operaciones, finanzas y superadministración nunca se ofrecen en el registro y solo pueden ser asignados internamente.

Un asesor no se divide en dos cuentas: mantiene el rol `asesor` y sus capacidades `captador` y `cerrador` se habilitan por separado después de la afiliación. Cada propiedad puede tener un captador y un cerrador distintos, con porcentajes de comisión independientes.

### Flujo de afiliación y publicación

1. La persona crea una cuenta o inicia sesión con Google.
2. Elige `comprador`, `propietario` o `asesor`.
3. Si elige asesor, envía sus datos y documentación a `afiliaciones_asesor`.
4. Operaciones revisa la solicitud y habilita `puede_captar` y/o `puede_cerrar`.
5. El asesor registra la propiedad y solicita autorización al propietario.
6. Operaciones verifica información, documentos e imágenes.
7. La propiedad pasa a `publicada` y queda disponible para compradores y asesores.
8. Al avanzar una oportunidad, Finanzas crea la comisión, la distribuye y registra el pago.

## 8. Estados principales

### Propiedad

`draft` → `in_review` → `verified` → `published` → `paused` → `archived`

Una propiedad puede volver de `published` a `in_review` si cambia información sensible como precio, ubicación o disponibilidad.

### Territorio de Honduras

La base de datos usa una jerarquía de ubicaciones: `departamento` → `municipio` → `colonia`, `barrio`, `aldea`, `caserio` o `zona`. Se cargan los 18 departamentos y los 298 municipios; las ubicaciones locales se administran como hijos del municipio para evitar guardar zonas como texto libre.

El catálogo territorial se basa en la división política reportada por el Instituto Nacional de Estadística de Honduras. [INE Honduras](https://ine.gob.hn/wp-content/uploads/2026/01/Publicacion-del-Directorio-DEE-Honduras-2024.pdf)

### Consulta

`new` → `assigned` → `contacted` → `qualified` → `closed` o `discarded`

### Visita

`requested` → `proposed` → `confirmed` → `completed` o `cancelled`

### Oportunidad

`open` → `negotiation` → `won` o `lost`

## 9. Rutas iniciales

### Públicas

- `/`
- `/perfiles` (selector de vistas para revisión local y documentación del producto)
- `/propiedades`
- `/propiedades/[slug]`
- `/asesores/[slug]`
- `/regiones/[slug]`
- `/iniciar-sesion`
- `/registrarse`

### Usuario autenticado

- `/app`
- `/app/guardadas`
- `/app/consultas`
- `/app/visitas`
- `/app/perfil`

### Propietario

- `/propietario`
- `/propietario/propiedades`
- `/propietario/propiedades/nueva`
- `/propietario/consultas`
- `/propietario/visitas`

### Asesor

- `/asesor`
- `/asesor/afiliacion`
- `/asesor/propiedades`
- `/asesor/propiedades/nueva`
- `/asesor/consultas`
- `/asesor/visitas`
- `/asesor/oportunidades`
- `/asesor/cierres`
- `/asesor/comisiones`

### Operaciones y finanzas

- `/operaciones`
- `/operaciones/afiliaciones`
- `/operaciones/autorizaciones`
- `/operaciones/asignaciones`
- `/finanzas`
- `/finanzas/comisiones`
- `/finanzas/pagos`
- `/finanzas/reportes`

### Administración

- `/administracion`
- `/administracion/propiedades`
- `/administracion/usuarios`
- `/administracion/consultas`
- `/administracion/visitas`
- `/administracion/catalogos`
- `/administracion/auditoria`

## 10. Reglas de aislamiento

- No importar paquetes internos del CRM actual.
- No compartir tablas, esquemas, buckets ni claves.
- No reutilizar `tenant_id` del SaaS actual como mecanismo de pertenencia.
- No enviar consultas al CRM automáticamente.
- No permitir que un usuario del SaaS actual obtenga acceso por coincidencia de correo.
- Todas las integraciones futuras deberán tener contrato, scopes, logs y activación explícita.
- Los entornos `development`, `staging` y `production` tendrán credenciales separadas.

## 11. Estructura propuesta del repositorio

```text
plataforma-inmobiliaria-gavrion/
├─ app/
│  ├─ (publico)/
│  ├─ (autenticacion)/
│  ├─ app/
│  ├─ propietario/
│  ├─ asesor/
│  ├─ administracion/
│  └─ api/
├─ src/
│  ├─ modulos/
│  │  ├─ identidad/
│  │  ├─ catalogo/
│  │  ├─ busqueda/
│  │  ├─ consultas/
│  │  ├─ visitas/
│  │  ├─ oportunidades/
│  │  └─ moderacion/
│  ├─ componentes/
│  ├─ utilidades/
│  ├─ politicas/
│  └─ tipos/
├─ base-de-datos/
│  ├─ migraciones/
│  ├─ semillas/
│  └─ politicas/
├─ public/
├─ tests/
├─ docs/
├─ .env.example
└─ README.md
```

## 12. Fases de construcción

### Fase 0 — Fundaciones

- Crear repositorio y entornos independientes.
- Definir identidad visual propia.
- Configurar autenticación, base de datos, storage y variables.
- Ejecutar migraciones y seed de catálogos.

### Fase 1 — Marketplace público

- Inicio, catálogo, filtros y detalle.
- Alta de usuarios.
- Guardados, consultas y solicitud de visitas.

### Fase 2 — Operación inmobiliaria

- Portal de propietario.
- Portal de asesor.
- Asignación de leads.
- Estados de visitas y oportunidades.

### Fase 3 — Control y monetización

- Verificación avanzada.
- Comisiones.
- Métricas y reportes.
- Notificaciones.

### Fase 4 — Integraciones opcionales

- API pública o privada.
- Integración explícita con Gavrion CRM si se justifica.
- Aplicación móvil o PWA avanzada.

## 13. Decisiones pendientes para la siguiente sesión

1. País y ciudades iniciales del catálogo.
2. Si el MVP manejará venta, alquiler o ambos.
3. Modelo de comisión y quién la paga.
4. Proveedor de mapas y geocodificación.
5. Proveedor de autenticación y base de datos.
6. Identidad visual: nombre final, paleta, tipografías y tono.
7. Si se desea iniciar con datos demo o con inventario real.

## 14. Criterio de aceptación de la base

La primera entrega técnica estará lista cuando un usuario pueda registrarse, explorar propiedades publicadas, guardar una propiedad, enviar una consulta y solicitar una visita, mientras un propietario, un asesor y un administrador pueden operar sus respectivos flujos sin acceder a datos de otro rol.
