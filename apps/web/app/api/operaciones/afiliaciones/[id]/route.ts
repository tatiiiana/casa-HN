import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";

const estadosPermitidos = new Set(["en_revision", "aprobada", "rechazada", "suspendida"]);
type Contexto = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, contexto: Contexto) {
  const { id } = await contexto.params;
  const cuerpo = await request.json() as { estado?: string; puedeCaptar?: boolean; puedeCerrar?: boolean; notasRevision?: string };
  if (!cuerpo.estado || !estadosPermitidos.has(cuerpo.estado)) return NextResponse.json({ error: "Estado de afiliación no válido." }, { status: 400 });
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return NextResponse.json({ error: "Supabase aún no está configurado." }, { status: 503 });
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const { data: operador } = await supabase.from("perfiles").select("rol").eq("id", user.id).maybeSingle();
  if (!operador || !["administrador", "administrador_operaciones", "super_administrador"].includes(operador.rol)) return NextResponse.json({ error: "No tienes permisos de operaciones." }, { status: 403 });
  const { data: afiliacion, error } = await supabase.from("afiliaciones_asesor").update({ estado: cuerpo.estado, puede_captar: cuerpo.puedeCaptar ?? false, puede_cerrar: cuerpo.puedeCerrar ?? false, notas_revision: cuerpo.notasRevision, revisado_por: user.id, revisado_en: new Date().toISOString() }).eq("id", id).select("id,perfil_id,estado").single();
  if (error || !afiliacion) return NextResponse.json({ error: "No pudimos actualizar la afiliación." }, { status: 500 });
  if (cuerpo.estado === "aprobada") await supabase.from("perfiles").update({ rol: "asesor" }).eq("id", afiliacion.perfil_id);
  return NextResponse.json({ afiliacion });
}
