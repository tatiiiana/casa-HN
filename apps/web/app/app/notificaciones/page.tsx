import { exigirRol } from "@/lib/autorizacion";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";
import NotificacionesComprador from "@/components/comprador/NotificacionesComprador";

export default async function NotificacionesPage() {
  const acceso = await exigirRol(["comprador", "arrendatario", "propietario", "asesor"]);
  let notificaciones: Record<string, unknown>[] = [];
  if (acceso) {
    const supabase = await crearClienteSupabaseServidor();
    const { data } = await supabase.from("notificaciones").select("id,tipo,titulo,mensaje,enlace,leida,creada_en,leida_en").eq("perfil_id", acceso.usuario.id).order("creada_en", { ascending: false }).limit(50);
    notificaciones = (data || []) as Record<string, unknown>[];
  }
  return <NotificacionesComprador iniciales={notificaciones} />;
}
