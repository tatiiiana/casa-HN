import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";

const roles = ["comprador", "propietario", "asesor", "administrador", "administrador_operaciones", "administrador_financiero", "super_administrador"];

async function operador() {
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, autorizado: false };
  const { data: perfil } = await supabase.from("perfiles").select("rol").eq("id", user.id).maybeSingle();
  return { supabase, user, autorizado: ["administrador", "super_administrador"].includes(String(perfil?.rol)) };
}

export async function GET() {
  const actual = await operador();
  if (!actual.user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  if (!actual.autorizado) return NextResponse.json({ error: "No tienes permisos para gestionar usuarios." }, { status: 403 });
  const { data, error } = await actual.supabase.from("perfiles").select("id,rol,nombre_publico,telefono,url_avatar,biografia,esta_activo,perfil_configurado,creado_en,actualizado_en").order("creado_en", { ascending: false });
  if (error) return NextResponse.json({ error: "No pudimos cargar los usuarios." }, { status: 500 });
  return NextResponse.json({ usuarios: data || [] });
}

export { roles };
