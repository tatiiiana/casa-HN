import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";
import { esquemaActualizacionOportunidad } from "@/lib/validaciones";

type Contexto = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, contexto: Contexto) {
  const { id } = await contexto.params;
  const resultado = esquemaActualizacionOportunidad.safeParse(await request.json().catch(() => ({})));
  if (!resultado.success) return NextResponse.json({ error: "Los cambios de la oportunidad no son válidos.", detalles: resultado.error.flatten() }, { status: 400 });
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return NextResponse.json({ error: "Supabase aún no está configurado." }, { status: 503 });
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const { data: perfil } = await supabase.from("perfiles").select("rol").eq("id", user.id).maybeSingle();
  if (!perfil || !["asesor", "administrador", "administrador_operaciones", "super_administrador"].includes(perfil.rol)) return NextResponse.json({ error: "No tienes permisos para actualizar oportunidades." }, { status: 403 });
  const datos = resultado.data;
  const cambios = { estado: datos.estado, valor_estimado: datos.valorEstimado, porcentaje_comision: datos.porcentajeComision, notas: datos.notas, actualizado_en: new Date().toISOString() };
  const { data, error } = await supabase.from("oportunidades").update(cambios).eq("id", id).select("id,estado,valor_estimado,porcentaje_comision,notas,actualizado_en").single();
  if (error || !data) return NextResponse.json({ error: "No pudimos actualizar la oportunidad." }, { status: 500 });
  return NextResponse.json({ oportunidad: data });
}
