import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";

export async function GET() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return NextResponse.json({ visitas: [] });
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const { data, error } = await supabase.from("visitas").select("id,propiedad_id,asesor_id,fecha_solicitada,fecha_confirmada,estado,notas,creado_en,actualizado_en,propiedades(titulo,slug,operacion,precio,moneda)").eq("solicitante_id", user.id).order("fecha_solicitada", { ascending: true });
  if (error) return NextResponse.json({ error: "No pudimos cargar tus visitas." }, { status: 500 });
  return NextResponse.json({ visitas: data || [] });
}
