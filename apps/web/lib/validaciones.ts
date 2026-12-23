import { z } from "zod";

export const esquemaConsulta = z.object({
  propiedadId: z.string().uuid(),
  nombre: z.string().trim().min(2).max(120),
  correo: z.string().email().max(180),
  telefono: z.string().trim().max(40).optional(),
  mensaje: z.string().trim().max(2000).optional(),
  website: z.string().max(0).optional(),
});

export const esquemaVisita = z.object({
  propiedadId: z.string().uuid(),
  fechaSolicitada: z.string().datetime(),
  notas: z.string().trim().max(1000).optional(),
});

export const esquemaPropiedad = z.object({
  titulo: z.string().trim().min(5).max(160),
  descripcion: z.string().trim().max(5000).optional(),
  operacion: z.enum(["venta", "alquiler"]),
  tipoPropiedad: z.string().trim().min(2).max(80),
  regionId: z.string().uuid(),
  departamentoSlug: z.string().trim().min(2).max(160).optional(),
  municipioSlug: z.string().trim().min(2).max(160).optional(),
  coloniaSlug: z.string().trim().min(2).max(160).optional(),
  precio: z.coerce.number().positive(),
  habitaciones: z.coerce.number().int().nonnegative().optional(),
  banos: z.coerce.number().nonnegative().optional(),
  estacionamientos: z.coerce.number().int().nonnegative().optional(),
  areaConstruccion: z.coerce.number().positive().optional(),
  direccion: z.string().trim().max(300).optional(),
  urlMapa: z.string().url().max(500).optional(),
  amenidades: z.array(z.string().trim().min(2).max(100)).max(30).default([]),
});

export const esquemaPropiedadOperacion = esquemaPropiedad.omit({ regionId: true }).extend({
  regionId: z.string().uuid().optional(),
  regionSlug: z.string().trim().min(2).max(160).optional(),
}).refine((datos) => Boolean(datos.regionId || datos.regionSlug || datos.coloniaSlug || datos.municipioSlug || datos.departamentoSlug), { path: ["regionSlug"], message: "Selecciona un departamento, municipio o zona." });

export const esquemaAfiliacionAsesor = z.object({
  biografiaProfesional: z.string().trim().max(2000).optional(),
  zonasDeTrabajo: z.array(z.string().trim().min(2).max(100)).max(20).default([]),
  documentoIdentidadUrl: z.string().url().optional(),
  puedeCaptar: z.boolean().default(true),
  puedeCerrar: z.boolean().default(true),
});

export const esquemaPropiedadAsesor = esquemaPropiedadOperacion.extend({
  propietarioId: z.string().uuid().optional(),
  tipoAutorizacion: z.enum(["exclusiva", "no_exclusiva"]).default("no_exclusiva"),
});

export const esquemaActualizacionConsulta = z.object({
  estado: z.enum(["nueva", "asignada", "contactada", "calificada", "cerrada", "descartada"]).optional(),
  asignar: z.boolean().optional(),
}).refine((datos) => Boolean(datos.estado || datos.asignar), { message: "Indica el estado o solicita la asignación." });

export const esquemaActualizacionVisita = z.object({
  estado: z.enum(["solicitada", "propuesta", "confirmada", "completada", "cancelada"]).optional(),
  fechaConfirmada: z.string().datetime().optional(),
  asignar: z.boolean().optional(),
  notas: z.string().trim().max(1000).optional(),
}).refine((datos) => Boolean(datos.estado || datos.fechaConfirmada || datos.asignar || datos.notas), { message: "Indica un cambio para la visita." });

export const esquemaOportunidad = z.object({
  propiedadId: z.string().uuid().optional(),
  consultaId: z.string().uuid().optional(),
  asesorId: z.string().uuid().optional(),
  valorEstimado: z.coerce.number().nonnegative().optional(),
  porcentajeComision: z.coerce.number().min(0).max(100).optional(),
  notas: z.string().trim().max(2000).optional(),
  estado: z.enum(["abierta", "negociacion", "ganada", "perdida"]).optional(),
}).refine((datos) => Boolean(datos.propiedadId || datos.consultaId), { message: "Relaciona la oportunidad con una propiedad o consulta." });

export const esquemaActualizacionOportunidad = z.object({
  estado: z.enum(["abierta", "negociacion", "ganada", "perdida"]).optional(),
  valorEstimado: z.coerce.number().nonnegative().optional(),
  porcentajeComision: z.coerce.number().min(0).max(100).optional(),
  notas: z.string().trim().max(2000).optional(),
}).refine((datos) => Object.values(datos).some((valor) => valor !== undefined), { message: "Indica un cambio para la oportunidad." });

export const esquemaComision = z.object({
  propiedadId: z.string().uuid().optional(),
  oportunidadId: z.string().uuid().optional(),
  porcentajeTotal: z.coerce.number().min(0).max(100),
  montoTotal: z.coerce.number().nonnegative(),
  moneda: z.string().length(3).default("HNL"),
  notas: z.string().trim().max(2000).optional(),
  porcentajeCasa: z.coerce.number().min(0).max(100).optional(),
  porcentajeCaptacion: z.coerce.number().min(0).max(100).optional(),
  porcentajeCierre: z.coerce.number().min(0).max(100).optional(),
  participantes: z.array(z.object({
    perfilId: z.string().uuid().optional(),
    concepto: z.string().trim().min(2).max(120),
    porcentaje: z.coerce.number().min(0).max(100),
    monto: z.coerce.number().nonnegative(),
  })).min(1).max(10),
}).refine((datos) => Boolean(datos.propiedadId || datos.oportunidadId), { message: "Relaciona la comisión con una propiedad u oportunidad." });

export const esquemaReglaFinanciera = z.object({
  porcentajeTotalOperacion: z.coerce.number().min(0).max(100),
  porcentajeCasa: z.coerce.number().min(0).max(100),
  porcentajeCaptacion: z.coerce.number().min(0).max(100),
  porcentajeCierre: z.coerce.number().min(0).max(100),
}).refine((datos) => datos.porcentajeCasa + datos.porcentajeCaptacion + datos.porcentajeCierre === 100, { message: "Casa Gavrion, captación y cierre deben sumar 100%." });
