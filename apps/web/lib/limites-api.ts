type ClienteSupabase = Awaited<ReturnType<typeof import("@/lib/supabase/servidor").crearClienteSupabaseServidor>>;

export async function permitirSolicitud(supabase: ClienteSupabase, clave: string, limite = 5, segundos = 60) {
  const { data, error } = await supabase.rpc("registrar_intento_api", { clave_evento: clave, limite, segundos });
  return !error && data !== false;
}
