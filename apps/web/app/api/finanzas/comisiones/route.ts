import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";
import { esquemaComision } from "@/lib/validaciones";
import { obtenerReglaFinanciera } from "@/lib/reglas-financieras";

const rolesFinanzas = ["administrador", "administrador_financiero", "super_administrador"];

async function contexto() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return { error: "Supabase aún no está configurado.", status: 503 as const };
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Debes iniciar sesión.", status: 401 as const };
  const { data: perfil } = await supabase.from("perfiles").select("rol").eq("id", user.id).maybeSingle();
  if (!perfil || !rolesFinanzas.includes(perfil.rol)) return { error: "No tienes permisos para gestionar comisiones.", status: 403 as const };
  return { supabase, user, perfil };
}

export async function GET() {
  const actual = await contexto();
  if ("error" in actual) return NextResponse.json({ error: actual.error }, { status: actual.status });
  const { data, error } = await actual.supabase.from("comisiones").select("id,propiedad_id,oportunidad_id,moneda,porcentaje_total,monto_total,porcentaje_casa,monto_casa,porcentaje_captacion,monto_captacion,porcentaje_cierre,monto_cierre,cierre_validado,validado_en,estado,notas,creado_en,aprobada_en,pagada_en,propiedades(titulo,slug),oportunidades(estado,asesor_id),comision_participantes(id,perfil_id,concepto,porcentaje,monto,estado,pagada_en,perfiles(nombre_publico))").order("creado_en", { ascending: false });
  if (error) return NextResponse.json({ error: "No pudimos consultar las comisiones." }, { status: 500 });
  return NextResponse.json({ comisiones: data || [] });
}

export async function POST(request: Request) {
  const actual = await contexto();
  if ("error" in actual) return NextResponse.json({ error: actual.error }, { status: actual.status });
  const resultado = esquemaComision.safeParse(await request.json().catch(() => ({})));
  if (!resultado.success) return NextResponse.json({ error: "Revisa los datos de la comisión.", detalles: resultado.error.flatten() }, { status: 400 });
  const datos = resultado.data;
  const regla = await obtenerReglaFinanciera(actual.supabase);
  const porcentajeCasa = datos.porcentajeCasa ?? Number(regla.porcentaje_casa);
  const porcentajeCaptacion = datos.porcentajeCaptacion ?? Number(regla.porcentaje_captacion);
  const porcentajeCierre = datos.porcentajeCierre ?? Number(regla.porcentaje_cierre);
  if (Math.abs(porcentajeCasa + porcentajeCaptacion + porcentajeCierre - 100) > 0.01) return NextResponse.json({ error: "La distribución entre Casa Gavrion, captación y cierre debe sumar 100%." }, { status: 400 });
  const sumaPorcentajes = datos.participantes.reduce((total, participante) => total + participante.porcentaje, 0);
  if (sumaPorcentajes > 100.01) return NextResponse.json({ error: "La distribución de participantes no puede superar el 100%." }, { status: 400 });
  const montoCasa = datos.montoTotal * porcentajeCasa / 100;
  const montoCaptacion = datos.montoTotal * porcentajeCaptacion / 100;
  const montoCierre = datos.montoTotal * porcentajeCierre / 100;
  const { data: comision, error } = await actual.supabase.from("comisiones").insert({ propiedad_id: datos.propiedadId, oportunidad_id: datos.oportunidadId, moneda: datos.moneda.toUpperCase(), porcentaje_total: datos.porcentajeTotal, monto_total: datos.montoTotal, porcentaje_casa: porcentajeCasa, monto_casa: montoCasa, porcentaje_captacion: porcentajeCaptacion, monto_captacion: montoCaptacion, porcentaje_cierre: porcentajeCierre, monto_cierre: montoCierre, estado: "proyectada", notas: datos.notas }).select("id,estado,monto_total,moneda,porcentaje_casa,monto_casa,porcentaje_captacion,monto_captacion,porcentaje_cierre,monto_cierre,cierre_validado").single();
  if (error || !comision) return NextResponse.json({ error: "No pudimos crear la comisión." }, { status: 500 });
  const { error: participantesError } = await actual.supabase.from("comision_participantes").insert(datos.participantes.map((participante) => ({ comision_id: comision.id, perfil_id: participante.perfilId || null, concepto: participante.concepto, porcentaje: participante.porcentaje, monto: participante.monto, estado: "proyectada" })));
  if (participantesError) return NextResponse.json({ error: "La comisión se creó, pero no pudimos guardar todos sus participantes.", comision }, { status: 500 });
  return NextResponse.json({ comision }, { status: 201 });
}
