import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";

export async function GET() {
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const { data: perfil } = await supabase.from("perfiles").select("rol").eq("id", user.id).maybeSingle();
  if (!perfil || !["administrador", "administrador_operaciones", "super_administrador"].includes(perfil.rol)) return NextResponse.json({ error: "No tienes permisos para revisar afiliaciones." }, { status: 403 });
  const { data, error } = await supabase.from("afiliaciones_asesor").select("id,perfil_id,estado,puede_captar,puede_cerrar,documento_identidad_url,biografia_profesional,zonas_de_trabajo,notas_revision,solicitado_en,revisado_en,perfiles(nombre_publico,telefono)").order("solicitado_en", { ascending: false });
  if (error) return NextResponse.json({ error: "No pudimos cargar las afiliaciones." }, { status: 500 });
  return NextResponse.json({ afiliaciones: data || [] });
}
