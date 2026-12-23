import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";

export async function GET() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return NextResponse.json({ error: "Supabase aún no está configurado." }, { status: 503 });
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const { data: perfil } = await supabase.from("perfiles").select("rol").eq("id", user.id).maybeSingle();
  if (!perfil || !["asesor", "administrador", "administrador_operaciones", "super_administrador"].includes(perfil.rol)) return NextResponse.json({ error: "No tienes permisos para ver tus comisiones." }, { status: 403 });
  const { data, error } = await supabase.from("comision_participantes").select("id,comision_id,perfil_id,concepto,porcentaje,monto,estado,pagada_en,comisiones(id,propiedad_id,oportunidad_id,moneda,monto_total,estado,notas,propiedades(titulo,slug))").eq("perfil_id", user.id).order("id", { ascending: false });
  if (error) return NextResponse.json({ error: "No pudimos consultar tus comisiones." }, { status: 500 });
  return NextResponse.json({ comisiones: data || [] });
}
