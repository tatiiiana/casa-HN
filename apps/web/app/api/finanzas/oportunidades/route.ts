import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";

export async function GET() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return NextResponse.json({ error: "Supabase aún no está configurado." }, { status: 503 });
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const { data: perfil } = await supabase.from("perfiles").select("rol").eq("id", user.id).maybeSingle();
  if (!perfil || !["administrador", "administrador_financiero", "super_administrador"].includes(perfil.rol)) return NextResponse.json({ error: "No tienes permisos financieros." }, { status: 403 });
  const { data, error } = await supabase.from("oportunidades").select("id,propiedad_id,consulta_id,asesor_id,estado,valor_estimado,porcentaje_comision,notas,propiedades(titulo,slug,precio,moneda),asesor:perfiles!oportunidades_asesor_id_fkey(nombre_publico)").order("actualizado_en", { ascending: false });
  if (error) return NextResponse.json({ error: "No pudimos consultar las oportunidades." }, { status: 500 });
  return NextResponse.json({ oportunidades: data || [] });
}
