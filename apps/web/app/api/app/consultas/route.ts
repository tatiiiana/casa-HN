import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";

export async function GET() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return NextResponse.json({ consultas: [] });
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const { data, error } = await supabase.from("consultas").select("id,propiedad_id,solicitante_id,nombre,correo,telefono,mensaje,estado,creado_en,actualizado_en,asesor_asignado_id,propiedades(titulo,slug,operacion,precio,moneda)").eq("solicitante_id", user.id).order("creado_en", { ascending: false });
  if (error) return NextResponse.json({ error: "No pudimos cargar tu historial de consultas." }, { status: 500 });
  return NextResponse.json({ consultas: data || [] });
}
