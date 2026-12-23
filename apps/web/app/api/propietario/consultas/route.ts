import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";

export async function GET() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return NextResponse.json({ error: "Supabase aún no está configurado." }, { status: 503 });
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const { data: perfil } = await supabase.from("perfiles").select("rol").eq("id", user.id).maybeSingle();
  if (!perfil || !["propietario", "administrador", "super_administrador"].includes(perfil.rol)) return NextResponse.json({ error: "No tienes permisos para ver estas consultas." }, { status: 403 });
  const { data, error } = await supabase.from("consultas").select("id,propiedad_id,nombre,correo,telefono,mensaje,estado,creado_en,propiedades!inner(titulo,slug,propietario_id)").eq("propiedades.propietario_id", user.id).order("creado_en", { ascending: false });
  if (error) return NextResponse.json({ error: "No pudimos cargar las consultas de tus propiedades." }, { status: 500 });
  return NextResponse.json({ consultas: data || [] });
}
