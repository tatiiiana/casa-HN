import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";

export async function GET() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return NextResponse.json({ guardadas: [] });
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión para ver tus propiedades guardadas." }, { status: 401 });
  const { data, error } = await supabase.from("propiedades_guardadas").select("propiedad_id,creado_en").eq("perfil_id", user.id).order("creado_en", { ascending: false });
  if (error) return NextResponse.json({ error: "No pudimos cargar tus propiedades guardadas." }, { status: 500 });
  return NextResponse.json({ guardadas: data || [] });
}

export async function POST(request: Request) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return NextResponse.json({ error: "Supabase aún no está configurado." }, { status: 503 });
  const cuerpo = await request.json().catch(() => ({}));
  if (!cuerpo.propiedadId) return NextResponse.json({ error: "La propiedad es obligatoria." }, { status: 400 });
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión para guardar propiedades." }, { status: 401 });
  const { error } = await supabase.from("propiedades_guardadas").upsert({ perfil_id: user.id, propiedad_id: cuerpo.propiedadId }, { onConflict: "perfil_id,propiedad_id" });
  if (error) return NextResponse.json({ error: "No pudimos guardar la propiedad." }, { status: 500 });
  return NextResponse.json({ ok: true }, { status: 201 });
}
