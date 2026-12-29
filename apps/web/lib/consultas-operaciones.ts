import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";
import { propiedadesDemostracion, type PropiedadCatalogo } from "@/lib/datos-demostracion";

export type PropiedadOperacion = PropiedadCatalogo & { estado: string; esDestacada: boolean; propietario: string; asesor: string };

export async function obtenerInventarioOperacion(): Promise<PropiedadOperacion[]> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    return propiedadesDemostracion.map((propiedad, indice) => ({ ...propiedad, estado: indice === 0 ? "publicada" : "en_revision", esDestacada: Boolean(propiedad.destacada), propietario: indice === 0 ? "Propietario verificado" : "Pendiente de asignar", asesor: indice === 0 ? "Casa HN" : "Sin asesor" }));
  }
  const supabase = await crearClienteSupabaseServidor();
  const { data, error } = await supabase.from("propiedades").select("id,slug,titulo,operacion,precio,moneda,habitaciones,banos,espacios_estacionamiento,area_construccion,tipo_propiedad,amenidades,url_mapa,estado,es_destacada,regiones(nombre),medios_propiedad(url_publica,es_portada,orden),propietario:perfiles!propiedades_propietario_id_fkey(nombre_publico),asesor:perfiles!propiedades_asesor_id_fkey(nombre_publico)").order("creado_en", { ascending: false });
  if (error || !data) return [];
  return data.map((fila: Record<string, unknown>) => {
    const region = Array.isArray(fila.regiones) ? fila.regiones[0] : fila.regiones;
    const medios = (Array.isArray(fila.medios_propiedad) ? fila.medios_propiedad : []) as Array<Record<string, unknown>>;
    const portada = medios.find((medio: Record<string, unknown>) => Boolean(medio.es_portada)) || medios[0];
    const propietario = Array.isArray(fila.propietario) ? fila.propietario[0] : fila.propietario;
    const asesor = Array.isArray(fila.asesor) ? fila.asesor[0] : fila.asesor;
    const precio = Number(fila.precio || 0);
    return { id: String(fila.id), slug: String(fila.slug), titulo: String(fila.titulo), operacion: fila.operacion === "alquiler" ? "Alquiler" : "Venta", zona: String((region as Record<string, unknown> | null)?.nombre || "Honduras"), precio: `${String(fila.moneda || "HNL")} ${precio.toLocaleString("es-HN")}`, precioNumerico: precio, detalle: `${fila.habitaciones || 0} habitaciones · ${fila.banos || 0} baños · ${fila.area_construccion || 0} m²`, imagen: String((portada as Record<string, unknown> | undefined)?.url_publica || "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=85"), tipoPropiedad: String(fila.tipo_propiedad || "Propiedad"), estacionamientos: Number(fila.espacios_estacionamiento || 0), amenidades: Array.isArray(fila.amenidades) ? fila.amenidades.map(String) : [], urlMapa: String(fila.url_mapa || ""), estado: String(fila.estado), esDestacada: Boolean(fila.es_destacada), propietario: String((propietario as Record<string, unknown> | null)?.nombre_publico || "Sin asignar"), asesor: String((asesor as Record<string, unknown> | null)?.nombre_publico || "Sin asignar") };
  });
}
