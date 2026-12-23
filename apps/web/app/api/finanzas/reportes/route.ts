import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";

export async function GET() {
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const { data: perfil } = await supabase.from("perfiles").select("rol").eq("id", user.id).maybeSingle();
  if (!perfil || !["administrador", "administrador_financiero", "super_administrador"].includes(perfil.rol)) return NextResponse.json({ error: "No tienes permisos para consultar reportes." }, { status: 403 });
  const [comisiones, oportunidades] = await Promise.all([
    supabase.from("comisiones").select("id,moneda,monto_total,porcentaje_total,estado,creado_en,pagada_en,propiedades(titulo,operacion)"),
    supabase.from("oportunidades").select("id,estado,valor_estimado,porcentaje_comision,creado_en,propiedades(titulo,operacion)")
  ]);
  if (comisiones.error || oportunidades.error) return NextResponse.json({ error: "No pudimos preparar el reporte financiero." }, { status: 500 });
  const filas = (comisiones.data || []) as Array<Record<string, unknown>>;
  const totalProyectado = filas.reduce((total, fila) => total + Number(fila.monto_total || 0), 0);
  const totalPagado = filas.filter((fila) => fila.estado === "pagada").reduce((total, fila) => total + Number(fila.monto_total || 0), 0);
  const oportunidadesData = (oportunidades.data || []) as Array<Record<string, unknown>>;
  const ganadas = oportunidadesData.filter((fila) => fila.estado === "ganada").length;
  return NextResponse.json({ resumen: { totalProyectado, totalPagado, pendientes: filas.filter((fila) => !["pagada", "cancelada"].includes(String(fila.estado))).length, oportunidades: oportunidadesData.length, ganadas }, comisiones: filas, oportunidades: oportunidadesData });
}
