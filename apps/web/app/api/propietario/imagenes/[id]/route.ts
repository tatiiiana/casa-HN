import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";

type Contexto = { params: Promise<{ id: string }> };

async function obtenerMedio(supabase: Awaited<ReturnType<typeof crearClienteSupabaseServidor>>, userId: string, id: string) {
  const { data: medio } = await supabase.from("medios_propiedad").select("id,propiedad_id,ruta_almacenamiento,es_portada,orden,propiedades(propietario_id,asesor_id)").eq("id", id).maybeSingle();
  if (!medio) return null;
  const propiedad = Array.isArray(medio.propiedades) ? medio.propiedades[0] : medio.propiedades;
  const { data: perfil } = await supabase.from("perfiles").select("rol").eq("id", userId).maybeSingle();
  const operador = ["administrador", "administrador_operaciones", "super_administrador"].includes(String(perfil?.rol));
  if (!operador && propiedad?.propietario_id !== userId && propiedad?.asesor_id !== userId) return null;
  return { medio, operador };
}

export async function PATCH(request: Request, contexto: Contexto) {
  const { id } = await contexto.params;
  const cuerpo = await request.json().catch(() => ({})) as { orden?: number; portada?: boolean };
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const acceso = await obtenerMedio(supabase, user.id, id);
  if (!acceso) return NextResponse.json({ error: "No tienes permiso para editar esta imagen." }, { status: 403 });
  if (cuerpo.portada) {
    await supabase.from("medios_propiedad").update({ es_portada: false, actualizado_en: new Date().toISOString() }).eq("propiedad_id", acceso.medio.propiedad_id);
  }
  const cambios: Record<string, unknown> = { actualizado_en: new Date().toISOString() };
  if (typeof cuerpo.orden === "number" && Number.isFinite(cuerpo.orden) && cuerpo.orden >= 0) cambios.orden = Math.floor(cuerpo.orden);
  if (typeof cuerpo.portada === "boolean") cambios.es_portada = cuerpo.portada;
  const { data, error } = await supabase.from("medios_propiedad").update(cambios).eq("id", id).select("id,propiedad_id,orden,es_portada,url_publica").single();
  if (error || !data) return NextResponse.json({ error: "No pudimos actualizar la imagen." }, { status: 500 });
  return NextResponse.json({ medio: data });
}

export async function DELETE(_request: Request, contexto: Contexto) {
  const { id } = await contexto.params;
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const acceso = await obtenerMedio(supabase, user.id, id);
  if (!acceso) return NextResponse.json({ error: "No tienes permiso para eliminar esta imagen." }, { status: 403 });
  const ruta = String(acceso.medio.ruta_almacenamiento);
  const { error } = await supabase.from("medios_propiedad").delete().eq("id", id);
  if (error) return NextResponse.json({ error: "El archivo fue retirado, pero no pudimos actualizar el catálogo." }, { status: 500 });
  const { error: storageError } = await supabase.storage.from("propiedades").remove([ruta]);
  if (storageError) {
    console.error("[Casa Gavrion] limpieza pendiente de imagen", { ruta, storageError });
    return NextResponse.json({ ok: true, advertencia: "La imagen salió del catálogo, pero el archivo físico quedó pendiente de limpieza." });
  }
  return NextResponse.json({ ok: true, advertencia: null });
}
