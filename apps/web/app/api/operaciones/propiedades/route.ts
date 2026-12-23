import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";
import { esquemaPropiedadOperacion } from "@/lib/validaciones";

const rolesOperaciones = ["administrador", "administrador_operaciones", "super_administrador"];

export async function POST(request: Request) {
  const resultado = esquemaPropiedadOperacion.safeParse(await request.json());
  if (!resultado.success) return NextResponse.json({ error: "Revisa los datos de la propiedad.", detalles: resultado.error.flatten() }, { status: 400 });
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return NextResponse.json({ error: "Supabase aún no está configurado." }, { status: 503 });
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const { data: perfil } = await supabase.from("perfiles").select("rol").eq("id", user.id).maybeSingle();
  if (!perfil || !rolesOperaciones.includes(perfil.rol)) return NextResponse.json({ error: "No tienes permisos para alimentar el catálogo." }, { status: 403 });
  const datos = resultado.data;
  let regionId = datos.regionId;
  const ubicacionSlug = datos.coloniaSlug || datos.municipioSlug || datos.departamentoSlug || datos.regionSlug;
  if (!regionId && ubicacionSlug) {
    const { data: region } = await supabase.from("regiones").select("id").eq("slug", ubicacionSlug).eq("esta_activa", true).maybeSingle();
    regionId = region?.id;
  }
  if (!regionId) return NextResponse.json({ error: "No encontramos esa ubicación en el catálogo territorial de Honduras." }, { status: 400 });
  const slug = `${datos.titulo.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}-${crypto.randomUUID().slice(0, 8)}`;
  const { data, error } = await supabase.from("propiedades").insert({ region_id: regionId, slug, titulo: datos.titulo, descripcion: datos.descripcion, operacion: datos.operacion, tipo_propiedad: datos.tipoPropiedad, estado: "en_revision", precio: datos.precio, moneda: "HNL", habitaciones: datos.habitaciones, banos: datos.banos, espacios_estacionamiento: datos.estacionamientos, area_construccion: datos.areaConstruccion, direccion: datos.direccion, url_mapa: datos.urlMapa, amenidades: datos.amenidades }).select("id,slug,estado").single();
  if (error || !data) return NextResponse.json({ error: "No pudimos crear la propiedad." }, { status: 500 });
  return NextResponse.json({ propiedad: data }, { status: 201 });
}
