import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";
import { esquemaOportunidad } from "@/lib/validaciones";

const rolesPermitidos = ["asesor", "administrador", "administrador_operaciones", "super_administrador"];

async function contexto() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return { error: "Supabase aún no está configurado.", status: 503 as const };
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Debes iniciar sesión.", status: 401 as const };
  const { data: perfil } = await supabase.from("perfiles").select("rol").eq("id", user.id).maybeSingle();
  if (!perfil || !rolesPermitidos.includes(perfil.rol)) return { error: "No tienes permisos para gestionar oportunidades.", status: 403 as const };
  return { supabase, user, perfil };
}

export async function GET() {
  const actual = await contexto();
  if ("error" in actual) return NextResponse.json({ error: actual.error }, { status: actual.status });
  const { data, error } = await actual.supabase.from("oportunidades").select("id,propiedad_id,consulta_id,asesor_id,estado,valor_estimado,porcentaje_comision,notas,creado_en,actualizado_en,propiedades(titulo,slug,operacion,precio,moneda),consultas(nombre,correo,mensaje)").order("actualizado_en", { ascending: false });
  if (error) return NextResponse.json({ error: "No pudimos consultar las oportunidades." }, { status: 500 });
  return NextResponse.json({ oportunidades: data || [] });
}

export async function POST(request: Request) {
  const actual = await contexto();
  if ("error" in actual) return NextResponse.json({ error: actual.error }, { status: actual.status });
  const resultado = esquemaOportunidad.safeParse(await request.json().catch(() => ({})));
  if (!resultado.success) return NextResponse.json({ error: "Revisa la oportunidad.", detalles: resultado.error.flatten() }, { status: 400 });
  const datos = resultado.data;
  const esInterno = ["administrador", "administrador_operaciones", "super_administrador"].includes(actual.perfil.rol);
  const asesorId = esInterno && datos.asesorId ? datos.asesorId : actual.user.id;
  const { data, error } = await actual.supabase.from("oportunidades").insert({ propiedad_id: datos.propiedadId, consulta_id: datos.consultaId, asesor_id: asesorId, estado: datos.estado || "abierta", valor_estimado: datos.valorEstimado, porcentaje_comision: datos.porcentajeComision, notas: datos.notas }).select("id,estado,asesor_id,propiedad_id,consulta_id").single();
  if (error || !data) return NextResponse.json({ error: "No pudimos crear la oportunidad. Verifica que la consulta esté asignada al asesor." }, { status: 500 });
  return NextResponse.json({ oportunidad: data }, { status: 201 });
}
