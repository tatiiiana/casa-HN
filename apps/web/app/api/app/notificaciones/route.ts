import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";

export async function GET() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return NextResponse.json({ notificaciones: [] });
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const { data, error } = await supabase.from("notificaciones").select("id,tipo,titulo,mensaje,enlace,leida,creada_en,leida_en").eq("perfil_id", user.id).order("creada_en", { ascending: false }).limit(50);
  if (error) return NextResponse.json({ error: "No pudimos cargar tus notificaciones." }, { status: 500 });
  return NextResponse.json({ notificaciones: data || [] });
}

export async function PATCH(request: Request) {
  const cuerpo = await request.json().catch(() => ({}));
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const ahora = new Date().toISOString();
  let consulta = supabase.from("notificaciones").update({ leida: true, leida_en: ahora }).eq("perfil_id", user.id);
  if (cuerpo.id) consulta = consulta.eq("id", cuerpo.id);
  else consulta = consulta.eq("leida", false);
  const { error } = await consulta;
  if (error) return NextResponse.json({ error: "No pudimos actualizar tus notificaciones." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
