import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";
import { z } from "zod";

const esquema = z.object({ propiedadId: z.string().uuid(), perfilId: z.string().uuid(), rol: z.enum(["captador", "cerrador"]), porcentajeComision: z.coerce.number().min(0).max(100).optional() });

async function obtenerOperador() {
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, autorizado: false };
  const { data: perfil } = await supabase.from("perfiles").select("rol").eq("id", user.id).maybeSingle();
  return { supabase, user, autorizado: ["administrador", "administrador_operaciones", "super_administrador"].includes(String(perfil?.rol)) };
}

export async function GET() {
  const actual = await obtenerOperador();
  if (!actual.user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  if (!actual.autorizado) return NextResponse.json({ error: "No tienes permisos para asignar participantes." }, { status: 403 });
  const [propiedades, afiliaciones] = await Promise.all([
    actual.supabase.from("propiedades").select("id,titulo,estado,precio,moneda,propietario:perfiles!propiedades_propietario_id_fkey(nombre_publico),propiedad_participantes(id,perfil_id,rol,porcentaje_comision,perfiles(nombre_publico))").in("estado", ["en_revision", "verificada", "publicada"]).order("creado_en", { ascending: false }),
    actual.supabase.from("afiliaciones_asesor").select("perfil_id,puede_captar,puede_cerrar,perfiles(id,nombre_publico)").eq("estado", "aprobada"),
  ]);
  if (propiedades.error || afiliaciones.error) return NextResponse.json({ error: "No pudimos cargar las asignaciones." }, { status: 500 });
  return NextResponse.json({ propiedades: propiedades.data || [], asesores: afiliaciones.data || [] });
}

export async function POST(request: Request) {
  const resultado = esquema.safeParse(await request.json().catch(() => ({})));
  if (!resultado.success) return NextResponse.json({ error: "La asignación no es válida." }, { status: 400 });
  const actual = await obtenerOperador();
  if (!actual.user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  if (!actual.autorizado) return NextResponse.json({ error: "No tienes permisos para asignar participantes." }, { status: 403 });
  const { propiedadId, perfilId, rol, porcentajeComision } = resultado.data;
  const { data: afiliacion } = await actual.supabase.from("afiliaciones_asesor").select("id,puede_captar,puede_cerrar").eq("perfil_id", perfilId).eq("estado", "aprobada").maybeSingle();
  const capacidadValida = rol === "captador" ? afiliacion?.puede_captar : afiliacion?.puede_cerrar;
  if (!capacidadValida) return NextResponse.json({ error: "El asesor no tiene habilitada esa capacidad." }, { status: 400 });
  const { data, error } = await actual.supabase.from("propiedad_participantes").upsert({ propiedad_id: propiedadId, perfil_id: perfilId, rol, porcentaje_comision: porcentajeComision ?? null }, { onConflict: "propiedad_id,perfil_id,rol" }).select("id,propiedad_id,perfil_id,rol,porcentaje_comision").single();
  if (error) return NextResponse.json({ error: "No pudimos guardar la asignación." }, { status: 500 });
  return NextResponse.json({ asignacion: data }, { status: 201 });
}
