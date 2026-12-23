import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";
import { esquemaActualizacionVisita } from "@/lib/validaciones";

type Contexto = { params: Promise<{ id: string }> };
const rolesPermitidos = ["asesor", "administrador", "administrador_operaciones", "super_administrador"];

export async function PATCH(request: Request, contexto: Contexto) {
  const { id } = await contexto.params;
  const resultado = esquemaActualizacionVisita.safeParse(await request.json().catch(() => ({})));
  if (!resultado.success) return NextResponse.json({ error: "El cambio de visita no es válido.", detalles: resultado.error.flatten() }, { status: 400 });
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return NextResponse.json({ error: "Supabase aún no está configurado." }, { status: 503 });
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const { data: perfil } = await supabase.from("perfiles").select("rol").eq("id", user.id).maybeSingle();
  if (!perfil || !rolesPermitidos.includes(perfil.rol)) return NextResponse.json({ error: "No tienes permisos para actualizar visitas." }, { status: 403 });
  const cambios: Record<string, unknown> = { actualizado_en: new Date().toISOString() };
  if (resultado.data.asignar) { cambios.asesor_id = user.id; cambios.estado = resultado.data.estado || "propuesta"; }
  if (resultado.data.estado) cambios.estado = resultado.data.estado;
  if (resultado.data.fechaConfirmada) cambios.fecha_confirmada = resultado.data.fechaConfirmada;
  if (resultado.data.notas !== undefined) cambios.notas = resultado.data.notas;
  const { data, error } = await supabase.from("visitas").update(cambios).eq("id", id).select("id,estado,asesor_id,fecha_confirmada,notas,actualizado_en").single();
  if (error || !data) return NextResponse.json({ error: "No pudimos actualizar la visita. Puede que todavía no esté asignada a tu perfil." }, { status: 500 });
  return NextResponse.json({ visita: data });
}
