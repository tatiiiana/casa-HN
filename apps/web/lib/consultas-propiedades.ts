import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";
import { propiedadesDemostracion, type PropiedadCatalogo } from "@/lib/datos-demostracion";

type FiltrosPropiedades = {
  busqueda?: string;
  operacion?: "venta" | "alquiler";
  tipoPropiedad?: string;
  regionId?: string;
  precioMaximo?: number;
};

function tieneSupabaseConfigurado() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
}

function convertirFila(fila: Record<string, unknown>): PropiedadCatalogo {
  const region = Array.isArray(fila.regiones) ? fila.regiones[0] : fila.regiones;
  const medios = Array.isArray(fila.medios_propiedad) ? fila.medios_propiedad : [];
  const portada = medios.find((medio) => Boolean((medio as Record<string, unknown>).es_portada)) || medios[0];
  const precio = Number(fila.precio || 0);
  const operacion = fila.operacion === "alquiler" ? "Alquiler" : "Venta";
  return {
    id: String(fila.id),
    slug: String(fila.slug),
    titulo: String(fila.titulo),
    operacion,
    zona: String((region as Record<string, unknown> | null)?.nombre || "Honduras"),
    precio: `${String(fila.moneda || "HNL")} ${precio.toLocaleString("es-HN")}`,
    precioNumerico: precio,
    detalle: `${fila.habitaciones || 0} habitaciones · ${fila.banos || 0} baños · ${fila.area_construccion || 0} m²`,
    imagen: String((portada as Record<string, unknown> | undefined)?.url_publica || "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85"),
    destacada: Boolean(fila.es_destacada),
    tipoPropiedad: String(fila.tipo_propiedad || "Propiedad"),
    descripcion: String(fila.descripcion || ""),
    estacionamientos: Number(fila.espacios_estacionamiento || 0),
    amenidades: Array.isArray(fila.amenidades) ? fila.amenidades.map(String) : [],
    urlMapa: String(fila.url_mapa || ""),
    imagenes: medios
      .sort((a, b) => Number((a as Record<string, unknown>).orden || 0) - Number((b as Record<string, unknown>).orden || 0))
      .map((medio) => String((medio as Record<string, unknown>).url_publica || ""))
      .filter(Boolean),
    regionId: String(fila.region_id || ""),
  };
}

export async function obtenerPropiedadesPublicas(filtros: FiltrosPropiedades = {}): Promise<PropiedadCatalogo[]> {
  if (!tieneSupabaseConfigurado()) return filtrarDemostracion(filtros);
  const supabase = await crearClienteSupabaseServidor();
  let consulta = supabase
    .from("propiedades")
    .select("id,slug,titulo,operacion,precio,moneda,habitaciones,banos,espacios_estacionamiento,area_construccion,tipo_propiedad,amenidades,url_mapa,es_destacada,regiones(nombre),medios_propiedad(url_publica,ruta_almacenamiento,es_portada,orden)")
    .eq("estado", "publicada")
    .order("es_destacada", { ascending: false })
    .order("publicada_en", { ascending: false });
  if (filtros.operacion) consulta = consulta.eq("operacion", filtros.operacion);
  if (filtros.tipoPropiedad) consulta = consulta.eq("tipo_propiedad", filtros.tipoPropiedad);
  if (filtros.regionId) consulta = consulta.eq("region_id", filtros.regionId);
  if (filtros.precioMaximo) consulta = consulta.lte("precio", filtros.precioMaximo);
  if (filtros.busqueda) {
    const busquedaSegura = filtros.busqueda.replace(/[%,()]/g, " ").trim();
    if (busquedaSegura) consulta = consulta.or(`titulo.ilike.%${busquedaSegura}%,descripcion.ilike.%${busquedaSegura}%`);
  }
  const { data, error } = await consulta;
  if (error || !data) return [];
  return data.map((fila: Record<string, unknown>) => convertirFila(fila));
}

export async function obtenerPropiedadPorSlug(slug: string): Promise<PropiedadCatalogo | null> {
  if (!tieneSupabaseConfigurado()) return propiedadesDemostracion.find((propiedad) => propiedad.slug === slug) || null;
  const supabase = await crearClienteSupabaseServidor();
  const { data, error } = await supabase.from("propiedades").select("id,slug,titulo,operacion,precio,moneda,habitaciones,banos,espacios_estacionamiento,area_construccion,tipo_propiedad,amenidades,url_mapa,es_destacada,descripcion,region_id,regiones(nombre),medios_propiedad(url_publica,ruta_almacenamiento,es_portada,orden)").eq("slug", slug).eq("estado", "publicada").maybeSingle();
  if (error || !data) return null;
  return convertirFila(data as Record<string, unknown>);
}

function filtrarDemostracion(filtros: FiltrosPropiedades) {
  return propiedadesDemostracion.filter((propiedad) => {
    const texto = `${propiedad.titulo} ${propiedad.zona}`.toLowerCase();
    const operacion = filtros.operacion ? propiedad.operacion.toLowerCase() === filtros.operacion : true;
    const tipo = filtros.tipoPropiedad ? propiedad.tipoPropiedad?.toLowerCase() === filtros.tipoPropiedad.toLowerCase() : true;
    const precio = filtros.precioMaximo ? (propiedad.precioNumerico || 0) <= filtros.precioMaximo : true;
    const busqueda = filtros.busqueda ? texto.includes(filtros.busqueda.toLowerCase()) : true;
    return operacion && tipo && precio && busqueda;
  });
}
