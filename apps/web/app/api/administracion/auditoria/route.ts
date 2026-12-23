import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";

export async function GET() {
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const { data: perfil } = await supabase.from("perfiles").select("rol").eq("id", user.id).maybeSingle();
  if (!perfil || !["administrador", "administrador_operaciones", "administrador_financiero", "super_administrador"].includes(perfil.rol)) return NextResponse.json({ error: "No tienes permisos para consultar la auditoría." }, { status: 403 });
  const { data, error } = await supabase.from("eventos_auditoria").select("id,actor_id,tipo_entidad,entidad_id,accion,metadatos,creado_en,perfiles(nombre_publico)").order("creado_en", { ascending: false }).limit(100);
  if (error) return NextResponse.json({ error: "No pudimos cargar la auditoría." }, { status: 500 });
  return NextResponse.json({ eventos: data || [] });
}
