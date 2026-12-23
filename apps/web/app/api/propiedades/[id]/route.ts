import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";
import { esquemaPropiedadOperacion } from "@/lib/validaciones";

type Contexto = { params: Promise<{ id: string }> };
const rolesOperativos = ["administrador", "administrador_operaciones", "super_administrador"];

async function accesoPropiedad(supabase: Awaited<ReturnType<typeof crearClienteSupabaseServidor>>, userId: string, id: string) {
  const [{ data: perfil }, { data: propiedad, error }] = await Promise.all([
    supabase.from("perfiles").select("rol").eq("id", userId).maybeSingle(),
    supabase.from("propiedades").select("id,propietario_id,asesor_id,estado").eq("id", id).maybeSingle(),
  ]);
  if (error || !propiedad) return { permitido: false, propiedad: null };
  const permitido = rolesOperativos.includes(String(perfil?.rol)) || propiedad.propietario_id === userId || propiedad.asesor_id === userId;
  return { permitido, propiedad };
}

export async function GET(_request: Request, contexto: Contexto) {
  const { id } = await contexto.params;
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const acceso = await accesoPropiedad(supabase, user.id, id);
  if (!acceso.permitido) return NextResponse.json({ error: "No tienes permiso para editar esta propiedad." }, { status: 403 });
  const { data, error } = await supabase.from("propiedades").select("id,slug,titulo,descripcion,operacion,tipo_propiedad,estado,precio,moneda,habitaciones,banos,espacios_estacionamiento,area_construccion,area_terreno,direccion,url_mapa,amenidades,region_id,regiones(nombre,slug),medios_propiedad(id,url_publica,ruta_almacenamiento,orden,es_portada,hash_sha256,ancho,alto,tamano_bytes,mime_type)").eq("id", id).single();
  if (error || !data) return NextResponse.json({ error: "No pudimos cargar la propiedad." }, { status: 500 });
  return NextResponse.json({ propiedad: data });
}

export async function PATCH(request: Request, contexto: Contexto) {
  const { id } = await contexto.params;
  const resultado = esquemaPropiedadOperacion.partial().safeParse(await request.json().catch(() => ({})));
  if (!resultado.success) return NextResponse.json({ error: "Revisa los datos de la propiedad.", detalles: resultado.error.flatten() }, { status: 400 });
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const acceso = await accesoPropiedad(supabase, user.id, id);
  if (!acceso.permitido) return NextResponse.json({ error: "No tienes permiso para editar esta propiedad." }, { status: 403 });
  const datos = resultado.data;
  const cambios: Record<string, unknown> = { actualizado_en: new Date().toISOString() };
  const mapa: Record<string, string> = { titulo: "titulo", descripcion: "descripcion", operacion: "operacion", tipoPropiedad: "tipo_propiedad", precio: "precio", habitaciones: "habitaciones", banos: "banos", estacionamientos: "espacios_estacionamiento", areaConstruccion: "area_construccion", direccion: "direccion", urlMapa: "url_mapa", amenidades: "amenidades" };
  for (const [campo, columna] of Object.entries(mapa)) if (datos[campo as keyof typeof datos] !== undefined) cambios[columna] = datos[campo as keyof typeof datos];
  if (datos.regionId) cambios.region_id = datos.regionId;
  if (datos.regionSlug) {
    const { data: region } = await supabase.from("regiones").select("id").eq("slug", datos.regionSlug).eq("esta_activa", true).maybeSingle();
    if (!region) return NextResponse.json({ error: "No encontramos la región indicada." }, { status: 400 });
    cambios.region_id = region.id;
  }
  if (!rolesOperativos.includes(String((await supabase.from("perfiles").select("rol").eq("id", user.id).maybeSingle()).data?.rol)) && ["publicada", "verificada"].includes(String(acceso.propiedad?.estado))) {
    cambios.estado = "en_revision";
    cambios.publicada_en = null;
    cambios.es_destacada = false;
  }
  const { data, error } = await supabase.from("propiedades").update(cambios).eq("id", id).select("id,slug,estado,actualizado_en").single();
  if (error || !data) return NextResponse.json({ error: "No pudimos guardar los cambios de la propiedad." }, { status: 500 });
  return NextResponse.json({ propiedad: data });
}
