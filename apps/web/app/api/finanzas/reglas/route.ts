import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";
import { esquemaReglaFinanciera } from "@/lib/validaciones";

const roles = ["administrador", "administrador_financiero", "super_administrador"];
const rolesLectura = ["asesor", "administrador_operaciones", ...roles];

async function contexto() {
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, autorizado: false };
  const { data: perfil } = await supabase.from("perfiles").select("rol").eq("id", user.id).maybeSingle();
  const rol = String(perfil?.rol);
  return { supabase, user, autorizado: roles.includes(rol), puedeConsultar: rolesLectura.includes(rol) };
}

export async function GET() {
  const actual = await contexto();
  if (!actual.user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  if (!actual.puedeConsultar) return NextResponse.json({ error: "No tienes permiso para consultar esta política." }, { status: 403 });
  const { data, error } = await actual.supabase.from("reglas_financieras").select("id,nombre,porcentaje_total_operacion,porcentaje_casa,porcentaje_captacion,porcentaje_cierre,actualizado_en").eq("id", true).single();
  if (error) return NextResponse.json({ error: "No pudimos cargar la regla de comisión." }, { status: 500 });
  return NextResponse.json({ regla: data });
}

export async function PATCH(request: Request) {
  const actual = await contexto();
  if (!actual.user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  if (!actual.autorizado) return NextResponse.json({ error: "No tienes permisos financieros." }, { status: 403 });
  const resultado = esquemaReglaFinanciera.safeParse(await request.json().catch(() => ({})));
  if (!resultado.success) return NextResponse.json({ error: "La regla debe sumar 100% entre Casa Gavrion, captación y cierre." }, { status: 400 });
  const d = resultado.data;
  const { data, error } = await actual.supabase.from("reglas_financieras").update({ nombre: "Regla actual de Casa Gavrion", porcentaje_total_operacion: d.porcentajeTotalOperacion, porcentaje_casa: d.porcentajeCasa, porcentaje_captacion: d.porcentajeCaptacion, porcentaje_cierre: d.porcentajeCierre, actualizado_por: actual.user.id, actualizado_en: new Date().toISOString() }).eq("id", true).select("id,nombre,porcentaje_total_operacion,porcentaje_casa,porcentaje_captacion,porcentaje_cierre,actualizado_en").single();
  if (error) return NextResponse.json({ error: "No pudimos guardar la regla financiera." }, { status: 500 });
  return NextResponse.json({ regla: data });
}
