import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";

const rolesPermitidos = ["asesor", "administrador", "administrador_operaciones", "super_administrador"];

export async function GET() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return NextResponse.json({ error: "Supabase aún no está configurado." }, { status: 503 });
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const { data: perfil } = await supabase.from("perfiles").select("rol").eq("id", user.id).maybeSingle();
  if (!perfil || !rolesPermitidos.includes(perfil.rol)) return NextResponse.json({ error: "No tienes permisos para ver visitas." }, { status: 403 });
  const { data, error } = await supabase.from("visitas").select("id,propiedad_id,solicitante_id,asesor_id,fecha_solicitada,fecha_confirmada,estado,notas,creado_en,propiedades(titulo,slug,operacion,precio,moneda)").order("fecha_solicitada", { ascending: true });
  if (error) return NextResponse.json({ error: "No pudimos consultar las visitas." }, { status: 500 });
  return NextResponse.json({ visitas: data || [] });
}
