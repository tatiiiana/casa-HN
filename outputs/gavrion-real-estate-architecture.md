# Gavrion Real Estate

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

Gavrion Real Estate será un producto separado del SaaS actual de Gavrion.

- Repositorio independiente.
- Proyecto de despliegue independiente.
- Proyecto de base de datos independiente.
- Usuarios, roles, permisos, navegación y auditoría propios.
- Sin dependencia directa de CRM, creación de sitios, empresas, plantillas ni tablas del producto actual.
- Si en el futuro se necesita interoperabilidad, será mediante una API explícita y versionada.

## 2. Objetivo del producto

Crear un marketplace inmobiliario que conecte compradores o inquilinos, propietarios y asesores mediante:

- Inventario de propiedades verificadas.
- Búsqueda pública rápida y orientada a intención.
- Fichas de propiedad con galería, ubicación, características y contacto.
- Gestión de leads, visitas y oportunidades.
- Portal para propietarios.
- Portal para asesores.
- Consola administrativa para verificación, moderación y métricas.

## 3. Alcance de la primera versión (MVP)

### Experiencia pública

- Inicio con propuesta de valor, buscador y propiedades destacadas.
- Catálogo con filtros por operación, tipo, ubicación, precio, habitaciones y características.
- Detalle de propiedad con galería, datos, mapa, asesor responsable y formulario de contacto.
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

## 4. Fuera del MVP

- Integración automática con el CRM actual.
- Constructor de sitios web.
- Multiempresa heredado del SaaS actual.
- Marketplace de terceros o sindicación externa.
- Pagos, contratos digitales y firma electrónica.
- Recomendaciones basadas en IA.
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

### Stack inicial

- Frontend y backend web: TypeScript con Next.js/Vinext.
- UI: Tailwind CSS y componentes propios del producto.
- Base de datos: PostgreSQL administrado en un proyecto separado.
- Autenticación: proveedor de identidad ligado exclusivamente a este proyecto.
- Archivos: storage separado por entorno.
- Mapas: proveedor desacoplado detrás de una interfaz `MapProvider`.
- Validación: esquemas compartidos en TypeScript.
- Tests: unitarios para dominio y pruebas de flujo para las rutas críticas.

La elección concreta de proveedor puede cerrarse al iniciar el repositorio; lo importante es que ninguna variable, tabla o credencial provenga del SaaS actual.

## 6. Módulos de dominio

- `identidad`: cuentas, perfiles, sesiones y roles.
- `catalogo`: propiedades, tipos, características, regiones y medios.
- `publicacion`: revisión, verificación, publicación, pausa y archivo.
- `busqueda`: filtros, ordenamiento y propiedades destacadas.
- `consultas`: consultas de interesados y asignación.
- `visitas`: solicitudes, disponibilidad y estados de visita.
- `oportunidades`: seguimiento comercial y etapas.
- `comisiones`: reglas, estimaciones y liquidación futura.
- `moderacion`: revisión administrativa, reportes y auditoría.
- `notificaciones`: correo y notificaciones internas desacopladas.

## 7. Roles y permisos

| Rol | Responsabilidad principal |
|---|---|
| `comprador` | Buscar, guardar, consultar y solicitar visitas |
| `arrendatario` | Buscar, guardar, consultar y solicitar visitas de alquiler |
| `propietario` | Administrar propiedades propias y atender solicitudes |
| `asesor` | Gestionar inventario asignado, consultas, visitas y oportunidades |
| `administrador` | Moderar, verificar, configurar catálogos y consultar métricas |
| `super_administrador` | Administrar configuración sensible y operadores |

Los permisos se aplicarán en el servidor por recurso y acción. Ocultar una pantalla en el frontend nunca será la única protección.

## 8. Estados principales

### Propiedad

`draft` → `in_review` → `verified` → `published` → `paused` → `archived`

Una propiedad puede volver de `published` a `in_review` si cambia información sensible como precio, ubicación o disponibilidad.

### Consulta

`new` → `assigned` → `contacted` → `qualified` → `closed` o `discarded`

### Visita

`requested` → `proposed` → `confirmed` → `completed` o `cancelled`

### Oportunidad

`open` → `negotiation` → `won` o `lost`

## 9. Rutas iniciales

### Públicas

- `/`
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
- `/asesor/propiedades`
- `/asesor/consultas`
- `/asesor/visitas`
- `/asesor/oportunidades`
- `/asesor/comisiones`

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
