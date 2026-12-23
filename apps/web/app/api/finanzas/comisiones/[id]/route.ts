import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";

type Contexto = { params: Promise<{ id: string }> };
const estados = new Set(["proyectada", "generada", "aprobada", "pagada", "cancelada"]);
const rolesFinanzas = ["administrador", "administrador_financiero", "super_administrador"];

export async function PATCH(request: Request, contexto: Contexto) {
  const { id } = await contexto.params;
  const cuerpo = await request.json().catch(() => ({})) as { estado?: string; notas?: string; participanteId?: string; estadoParticipante?: string; validarCierre?: boolean };
  if (cuerpo.estado && !estados.has(cuerpo.estado)) return NextResponse.json({ error: "Estado de comisión no válido." }, { status: 400 });
  if (cuerpo.estadoParticipante && !estados.has(cuerpo.estadoParticipante)) return NextResponse.json({ error: "Estado de participante no válido." }, { status: 400 });
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return NextResponse.json({ error: "Supabase aún no está configurado." }, { status: 503 });
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const { data: perfil } = await supabase.from("perfiles").select("rol").eq("id", user.id).maybeSingle();
  if (!perfil || !rolesFinanzas.includes(perfil.rol)) return NextResponse.json({ error: "No tienes permisos financieros." }, { status: 403 });
  const { data: existente } = await supabase.from("comisiones").select("id,cierre_validado,estado").eq("id", id).maybeSingle();
  if (!existente) return NextResponse.json({ error: "No encontramos la comisión." }, { status: 404 });
  if (cuerpo.participanteId && cuerpo.estadoParticipante) {
    const { data, error } = await supabase.from("comision_participantes").update({ estado: cuerpo.estadoParticipante, pagada_en: cuerpo.estadoParticipante === "pagada" ? new Date().toISOString() : null }).eq("id", cuerpo.participanteId).eq("comision_id", id).select("id,estado,pagada_en").single();
    if (error || !data) return NextResponse.json({ error: "No pudimos actualizar el pago del participante." }, { status: 500 });
    return NextResponse.json({ participante: data });
  }
  const cambios: Record<string, unknown> = { actualizado_en: new Date().toISOString() };
  if (cuerpo.validarCierre === true) { cambios.cierre_validado = true; cambios.validado_por = user.id; cambios.validado_en = new Date().toISOString(); }
  if (cuerpo.estado === "pagada" && !existente.cierre_validado && cuerpo.validarCierre !== true) return NextResponse.json({ error: "Valida el cierre antes de registrar el pago." }, { status: 400 });
  if (cuerpo.estado) { cambios.estado = cuerpo.estado; cambios.aprobada_en = cuerpo.estado === "aprobada" ? new Date().toISOString() : null; cambios.pagada_en = cuerpo.estado === "pagada" ? new Date().toISOString() : null; }
  if (cuerpo.notas !== undefined) cambios.notas = cuerpo.notas;
  const { data, error } = await supabase.from("comisiones").update(cambios).eq("id", id).select("id,estado,monto_total,moneda,aprobada_en,pagada_en,notas,cierre_validado,validado_en").single();
  if (error || !data) return NextResponse.json({ error: "No pudimos actualizar la comisión." }, { status: 500 });
  return NextResponse.json({ comision: data });
}
