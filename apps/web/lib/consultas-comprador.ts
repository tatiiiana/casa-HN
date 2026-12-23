import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";
import type { PropiedadCatalogo } from "@/lib/datos-demostracion";

type Registro = Record<string, unknown>;

function relacion(valor: unknown): Registro {
  if (Array.isArray(valor)) return (valor[0] as Registro) || {};
  return (valor as Registro) || {};
}

function convertirPropiedad(valor: unknown): PropiedadCatalogo | null {
  const propiedad = relacion(valor);
  if (!propiedad.id) return null;
  const region = relacion(propiedad.regiones);
  const medios = (Array.isArray(propiedad.medios_propiedad) ? propiedad.medios_propiedad : []) as Registro[];
  const portada = medios.find((medio) => Boolean(medio.es_portada)) || medios[0];
  const precio = Number(propiedad.precio || 0);
  const operacion = propiedad.operacion === "alquiler" ? "Alquiler" : "Venta";
  return {
    id: String(propiedad.id),
    slug: String(propiedad.slug || propiedad.id),
    titulo: String(propiedad.titulo || "Propiedad"),
    operacion,
    zona: String(region.nombre || "Honduras"),
    precio: `${String(propiedad.moneda || "HNL")} ${precio.toLocaleString("es-HN")}`,
    precioNumerico: precio,
    tipoPropiedad: String(propiedad.tipo_propiedad || "Propiedad"),
    detalle: `${propiedad.habitaciones || 0} habitaciones · ${propiedad.banos || 0} baños · ${propiedad.area_construccion || 0} m²`,
    imagen: String(portada?.url_publica || "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=85"),
    imagenes: medios.map((medio) => String(medio.url_publica || "")).filter(Boolean),
    estacionamientos: Number(propiedad.espacios_estacionamiento || 0),
    amenidades: Array.isArray(propiedad.amenidades) ? propiedad.amenidades.map(String) : [],
    urlMapa: String(propiedad.url_mapa || ""),
  };
}

const seleccionPropiedad = "id,slug,titulo,operacion,precio,moneda,habitaciones,banos,espacios_estacionamiento,area_construccion,tipo_propiedad,amenidades,url_mapa,regiones(nombre),medios_propiedad(url_publica,es_portada,orden)";

export async function obtenerPropiedadesGuardadas(perfilId: string) {
  const supabase = await crearClienteSupabaseServidor();
  const { data, error } = await supabase
    .from("propiedades_guardadas")
    .select(`propiedad_id,creado_en,propiedades(${seleccionPropiedad})`)
    .eq("perfil_id", perfilId)
    .order("creado_en", { ascending: false });
  if (error || !data) return [];
  const filas = (data || []) as Array<Record<string, unknown>>;
  return filas.map((fila) => ({
    creadoEn: String(fila.creado_en),
    propiedadId: String(fila.propiedad_id),
    propiedad: convertirPropiedad(fila.propiedades),
  })).filter((fila): fila is { creadoEn: string; propiedadId: string; propiedad: PropiedadCatalogo } => Boolean(fila.propiedad));
}

export async function obtenerConsultasComprador(perfilId: string) {
  const supabase = await crearClienteSupabaseServidor();
  const { data, error } = await supabase
    .from("consultas")
    .select("id,propiedad_id,solicitante_id,nombre,correo,telefono,mensaje,estado,creado_en,actualizado_en,asesor_asignado_id,propiedades(titulo,slug,operacion,precio,moneda)")
    .eq("solicitante_id", perfilId)
    .order("creado_en", { ascending: false });
  return error || !data ? [] : data;
}

export async function obtenerVisitasComprador(perfilId: string) {
  const supabase = await crearClienteSupabaseServidor();
  const { data, error } = await supabase
    .from("visitas")
    .select("id,propiedad_id,asesor_id,fecha_solicitada,fecha_confirmada,estado,notas,creado_en,actualizado_en,propiedades(titulo,slug,operacion,precio,moneda)")
    .eq("solicitante_id", perfilId)
    .order("fecha_solicitada", { ascending: true });
  return error || !data ? [] : data;
}
