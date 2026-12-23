type ClienteSupabase = Awaited<ReturnType<typeof import("@/lib/supabase/servidor").crearClienteSupabaseServidor>>;

export const reglaFinancieraDefecto = { porcentaje_total_operacion: 5, porcentaje_casa: 40, porcentaje_captacion: 30, porcentaje_cierre: 30 };

export async function obtenerReglaFinanciera(supabase: ClienteSupabase) {
  const { data } = await supabase.from("reglas_financieras").select("porcentaje_total_operacion,porcentaje_casa,porcentaje_captacion,porcentaje_cierre").eq("id", true).maybeSingle();
  return data || reglaFinancieraDefecto;
}
