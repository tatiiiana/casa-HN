import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";
import { z } from "zod";

const esquemaPerfil = z.object({ nombrePublico: z.string().trim().min(2).max(120), telefono: z.string().trim().max(40).optional(), biografia: z.string().trim().max(2000).optional() });

export async function GET() {
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const { data, error } = await supabase.from("perfiles").select("id,rol,nombre_publico,telefono,url_avatar,biografia,esta_activo,perfil_configurado").eq("id", user.id).single();
  if (error) return NextResponse.json({ error: "No pudimos cargar tu perfil." }, { status: 500 });
  return NextResponse.json({ perfil: { ...data, correo: user.email || "" } });
}

export async function PATCH(request: Request) {
  const resultado = esquemaPerfil.safeParse(await request.json().catch(() => ({})));
  if (!resultado.success) return NextResponse.json({ error: "Revisa los datos de tu perfil." }, { status: 400 });
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const { data, error } = await supabase.from("perfiles").update({ nombre_publico: resultado.data.nombrePublico, telefono: resultado.data.telefono || null, biografia: resultado.data.biografia || null, actualizado_en: new Date().toISOString() }).eq("id", user.id).select("id,rol,nombre_publico,telefono,biografia,perfil_configurado").single();
  if (error) return NextResponse.json({ error: "No pudimos guardar tu perfil." }, { status: 500 });
  return NextResponse.json({ perfil: data });
}
