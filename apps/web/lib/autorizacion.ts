import { redirect } from "next/navigation";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";

export type RolCasaGavrion = "comprador" | "arrendatario" | "propietario" | "asesor" | "administrador" | "administrador_operaciones" | "administrador_financiero" | "super_administrador";

export const etiquetasRol: Record<RolCasaGavrion, string> = {
  comprador: "Visitante / comprador",
  arrendatario: "Arrendatario",
  propietario: "Propietario",
  asesor: "Asesor inmobiliario",
  administrador: "Administrador general",
  administrador_operaciones: "Administrador de operaciones",
  administrador_financiero: "Administrador financiero",
  super_administrador: "Superadministrador",
};

export const rolesAsesor = ["asesor"] as const;
export const rolesOperaciones = ["administrador", "administrador_operaciones", "super_administrador"] as const;
export const rolesFinanzas = ["administrador", "administrador_financiero", "super_administrador"] as const;

export async function exigirRol(roles: RolCasaGavrion[]) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return null;
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/iniciar-sesion");
  const { data: perfil } = await supabase.from("perfiles").select("rol,nombre_publico").eq("id", user.id).maybeSingle();
  if (!perfil || !roles.includes(perfil.rol as RolCasaGavrion)) redirect("/app");
  return { usuario: user, perfil };
}
