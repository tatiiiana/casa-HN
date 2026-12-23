import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";
import { esquemaActualizacionConsulta } from "@/lib/validaciones";

type Contexto = { params: Promise<{ id: string }> };
const rolesPermitidos = ["asesor", "administrador", "administrador_operaciones", "super_administrador"];

export async function PATCH(request: Request, contexto: Contexto) {
  const { id } = await contexto.params;
  const resultado = esquemaActualizacionConsulta.safeParse(await request.json().catch(() => ({})));
  if (!resultado.success) return NextResponse.json({ error: "El cambio de consulta no es válido.", detalles: resultado.error.flatten() }, { status: 400 });
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return NextResponse.json({ error: "Supabase aún no está configurado." }, { status: 503 });
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const { data: perfil } = await supabase.from("perfiles").select("rol").eq("id", user.id).maybeSingle();
  if (!perfil || !rolesPermitidos.includes(perfil.rol)) return NextResponse.json({ error: "No tienes permisos para actualizar consultas." }, { status: 403 });
  const cambios: Record<string, unknown> = { actualizado_en: new Date().toISOString() };
  if (resultado.data.asignar) { cambios.asesor_asignado_id = user.id; cambios.estado = resultado.data.estado || "asignada"; }
  if (resultado.data.estado) cambios.estado = resultado.data.estado;
  const { data, error } = await supabase.from("consultas").update(cambios).eq("id", id).select("id,estado,asesor_asignado_id,actualizado_en").single();
  if (error || !data) return NextResponse.json({ error: "No pudimos actualizar la consulta. Puede que todavía no esté asignada a tu perfil." }, { status: 500 });
  return NextResponse.json({ consulta: data });
}
