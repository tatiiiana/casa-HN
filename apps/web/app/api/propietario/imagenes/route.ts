import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";
import { respuestaErrorInterno } from "@/lib/respuestas-api";

const tiposPermitidos = new Set(["image/jpeg", "image/png", "image/webp"]);
const maximoBytes = 8 * 1024 * 1024;

function hexadecimal(bytes: ArrayBuffer) {
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function obtenerAcceso(supabase: Awaited<ReturnType<typeof crearClienteSupabaseServidor>>, userId: string, propiedadId: string) {
  const { data: perfil } = await supabase.from("perfiles").select("rol").eq("id", userId).maybeSingle();
  const { data: propiedad, error } = await supabase.from("propiedades").select("id,propietario_id,asesor_id,estado").eq("id", propiedadId).maybeSingle();
  if (error || !propiedad) return { permitido: false, operador: false, propiedad: null };
  const operador = ["administrador", "administrador_operaciones", "super_administrador"].includes(String(perfil?.rol));
  const permitido = operador || propiedad.propietario_id === userId || propiedad.asesor_id === userId;
  return { permitido, operador, propiedad };
}

export async function POST(request: Request) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return NextResponse.json({ error: "Supabase aún no está configurado." }, { status: 503 });
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const formulario = await request.formData();
  const archivo = formulario.get("archivo");
  const propiedadId = String(formulario.get("propiedadId") || "");
  const orden = Number(formulario.get("orden") || 0);
  if (!(archivo instanceof File) || !propiedadId) return NextResponse.json({ error: "Archivo y propiedad son obligatorios." }, { status: 400 });
  const acceso = await obtenerAcceso(supabase, user.id, propiedadId);
  if (!acceso.permitido) return NextResponse.json({ error: "No tienes permiso para administrar las imágenes de esta propiedad." }, { status: 403 });
  if (!tiposPermitidos.has(archivo.type) || archivo.size > maximoBytes) return NextResponse.json({ error: "Solo se aceptan JPG, PNG o WebP de hasta 8 MB después de comprimir." }, { status: 400 });
  const contenido = await archivo.arrayBuffer();
  const hash = hexadecimal(await crypto.subtle.digest("SHA-256", contenido));
  const { data: duplicado } = await supabase.from("medios_propiedad").select("id").eq("propiedad_id", propiedadId).eq("hash_sha256", hash).maybeSingle();
  if (duplicado) return NextResponse.json({ error: "Esta imagen ya está asociada a la propiedad.", duplicado: true }, { status: 409 });
  const ruta = `${user.id}/${propiedadId}/${crypto.randomUUID()}-${archivo.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
  const { error } = await supabase.storage.from("propiedades").upload(ruta, archivo, { contentType: archivo.type, upsert: false });
  if (error) return respuestaErrorInterno(error, "subir imagen de propiedad", "No pudimos guardar la imagen.");
  const { data: urlData } = supabase.storage.from("propiedades").getPublicUrl(ruta);
  const { count } = await supabase.from("medios_propiedad").select("id", { count: "exact", head: true }).eq("propiedad_id", propiedadId);
  const ancho = Number(formulario.get("ancho") || 0);
  const alto = Number(formulario.get("alto") || 0);
  const { data: medio, error: medioError } = await supabase.from("medios_propiedad").insert({ propiedad_id: propiedadId, ruta_almacenamiento: ruta, url_publica: urlData.publicUrl, tipo_medio: "imagen", orden: Number.isFinite(orden) ? orden : 0, es_portada: !count, hash_sha256: hash, ancho: Number.isFinite(ancho) && ancho > 0 ? ancho : null, alto: Number.isFinite(alto) && alto > 0 ? alto : null, tamano_bytes: archivo.size, mime_type: archivo.type, actualizado_en: new Date().toISOString() }).select("id").single();
  if (medioError) {
    await supabase.storage.from("propiedades").remove([ruta]);
    return respuestaErrorInterno(medioError, "relacionar imagen con propiedad", "La imagen se subió, pero no pudimos relacionarla con la propiedad.");
  }
  return NextResponse.json({ id: medio?.id, ruta, url: urlData.publicUrl }, { status: 201 });
}

export async function PATCH(request: Request) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return NextResponse.json({ error: "Supabase aún no está configurado." }, { status: 503 });
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const cuerpo = await request.json().catch(() => ({})) as { propiedadId?: string; ordenes?: Array<{ id?: string; orden?: number }> };
  const propiedadId = String(cuerpo.propiedadId || "");
  const ordenes = Array.isArray(cuerpo.ordenes) ? cuerpo.ordenes.filter((item) => item?.id && Number.isInteger(item.orden) && Number(item.orden) >= 0).map((item) => ({ id: String(item.id), orden: Number(item.orden) })) : [];
  if (!propiedadId || !ordenes.length) return NextResponse.json({ error: "La propiedad y el orden de las imágenes son obligatorios." }, { status: 400 });
  const acceso = await obtenerAcceso(supabase, user.id, propiedadId);
  if (!acceso.permitido) return NextResponse.json({ error: "No tienes permiso para reordenar esta galería." }, { status: 403 });
  const { error } = await supabase.rpc("reordenar_medios_propiedad", { p_propiedad_id: propiedadId, p_ordenes: ordenes });
  if (error) return respuestaErrorInterno(error, "reordenar galería de propiedad", "No pudimos guardar el nuevo orden.");
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return NextResponse.json({ error: "Supabase aún no está configurado." }, { status: 503 });
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const propiedadId = new URL(request.url).searchParams.get("propiedadId") || "";
  if (!propiedadId) return NextResponse.json({ error: "La propiedad es obligatoria." }, { status: 400 });
  const acceso = await obtenerAcceso(supabase, user.id, propiedadId);
  if (!acceso.permitido) return NextResponse.json({ error: "No tienes permiso para limpiar las imágenes de esta propiedad." }, { status: 403 });
  const { data: medios } = await supabase.from("medios_propiedad").select("id,ruta_almacenamiento").eq("propiedad_id", propiedadId);
  const rutas = (medios || []).map((medio: { ruta_almacenamiento: string | null }) => String(medio.ruta_almacenamiento)).filter(Boolean);
  const { error } = await supabase.from("medios_propiedad").delete().eq("propiedad_id", propiedadId);
  if (error) return respuestaErrorInterno(error, "limpiar imágenes de propiedad", "No pudimos limpiar las imágenes asociadas.");
  const limpieza = rutas.length ? await supabase.storage.from("propiedades").remove(rutas) : { error: null };
  return NextResponse.json({ eliminadas: rutas.length, limpiezaPendiente: Boolean(limpieza.error) });
}
