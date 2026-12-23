import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";
import { esquemaActualizacionConsulta } from "@/lib/validaciones";

const rolesPermitidos = ["asesor", "administrador", "administrador_operaciones", "super_administrador"];

async function contexto() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return { error: "Supabase aún no está configurado.", status: 503 as const };
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Debes iniciar sesión.", status: 401 as const };
  const { data: perfil } = await supabase.from("perfiles").select("rol").eq("id", user.id).maybeSingle();
  if (!perfil || !rolesPermitidos.includes(perfil.rol)) return { error: "No tienes permisos para ver consultas.", status: 403 as const };
  return { supabase, user };
}

export async function GET() {
  const actual = await contexto();
  if ("error" in actual) return NextResponse.json({ error: actual.error }, { status: actual.status });
  const { data, error } = await actual.supabase.from("consultas").select("id,propiedad_id,asesor_asignado_id,nombre,correo,telefono,mensaje,estado,creado_en,actualizado_en,propiedades(titulo,slug,operacion,precio,moneda)").order("creado_en", { ascending: false });
  if (error) return NextResponse.json({ error: "No pudimos consultar tus oportunidades de contacto." }, { status: 500 });
  return NextResponse.json({ consultas: data || [] });
}

export async function PATCH(request: Request) {
  const actual = await contexto();
  if ("error" in actual) return NextResponse.json({ error: actual.error }, { status: actual.status });
  const cuerpo = await request.json().catch(() => ({}));
  const resultado = esquemaActualizacionConsulta.safeParse(cuerpo);
  if (!resultado.success) return NextResponse.json({ error: "El cambio de consulta no es válido.", detalles: resultado.error.flatten() }, { status: 400 });
  return NextResponse.json({ error: "Usa la ruta de una consulta para actualizarla." }, { status: 400 });
}
