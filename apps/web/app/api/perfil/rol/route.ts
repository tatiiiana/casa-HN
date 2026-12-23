import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";

const rolesPublicos = ["comprador", "propietario", "asesor"] as const;

export async function POST(request: Request) {
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión para elegir un perfil." }, { status: 401 });

  const cuerpo = await request.json().catch(() => ({}));
  const rol = cuerpo?.rol;
  if (!rolesPublicos.includes(rol)) return NextResponse.json({ error: "Elige un perfil público válido." }, { status: 400 });

  const { data: perfil, error } = await supabase
    .from("perfiles")
    .update({ rol, perfil_configurado: true })
    .eq("id", user.id)
    .select("rol, perfil_configurado")
    .single();

  if (error || !perfil) return NextResponse.json({ error: "No pudimos guardar tu perfil." }, { status: 500 });
  return NextResponse.json({ perfil });
}
