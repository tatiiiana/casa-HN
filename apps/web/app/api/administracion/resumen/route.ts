import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";

const rolesPermitidos = ["administrador", "super_administrador"];

export async function GET() {
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const { data: perfil } = await supabase.from("perfiles").select("rol,nombre_publico").eq("id", user.id).maybeSingle();
  if (!perfil || !rolesPermitidos.includes(String(perfil.rol))) return NextResponse.json({ error: "No tienes permisos para consultar el tablero general." }, { status: 403 });

  const [usuarios, usuariosActivos, asesores, propiedades, publicadas, propiedadesRevision, afiliaciones, consultas, visitas, oportunidades, comisiones, regiones, auditoria] = await Promise.all([
    supabase.from("perfiles").select("id", { count: "exact", head: true }),
    supabase.from("perfiles").select("id", { count: "exact", head: true }).eq("esta_activo", true),
    supabase.from("perfiles").select("id", { count: "exact", head: true }).eq("rol", "asesor"),
    supabase.from("propiedades").select("id", { count: "exact", head: true }),
    supabase.from("propiedades").select("id", { count: "exact", head: true }).eq("estado", "publicada"),
    supabase.from("propiedades").select("id", { count: "exact", head: true }).eq("estado", "en_revision"),
    supabase.from("afiliaciones_asesor").select("id", { count: "exact", head: true }).in("estado", ["solicitud", "en_revision"]),
    supabase.from("consultas").select("id", { count: "exact", head: true }).in("estado", ["nueva", "asignada", "contactada", "calificada"]),
    supabase.from("visitas").select("id", { count: "exact", head: true }).in("estado", ["solicitada", "propuesta", "confirmada"]),
    supabase.from("oportunidades").select("id", { count: "exact", head: true }).in("estado", ["abierta", "negociacion"]),
    supabase.from("comisiones").select("id,monto_total,estado"),
    supabase.from("regiones").select("id", { count: "exact", head: true }),
    supabase.from("eventos_auditoria").select("id,tipo_entidad,accion,creado_en,perfiles(nombre_publico)").order("creado_en", { ascending: false }).limit(8),
  ]);

  const error = [usuarios, usuariosActivos, asesores, propiedades, publicadas, propiedadesRevision, afiliaciones, consultas, visitas, oportunidades, comisiones, regiones, auditoria].find((resultado) => resultado.error);
  if (error?.error) return NextResponse.json({ error: "No pudimos preparar el tablero general." }, { status: 500 });
  const filasComisiones = (comisiones.data || []) as Array<{ monto_total?: number | string; estado?: string }>;
  const pendientesFinancieros = filasComisiones.filter((fila) => ["proyectada", "generada", "aprobada"].includes(String(fila.estado)));
  const totalPagado = filasComisiones.filter((fila) => fila.estado === "pagada").reduce((total, fila) => total + Number(fila.monto_total || 0), 0);
  const totalPendiente = pendientesFinancieros.reduce((total, fila) => total + Number(fila.monto_total || 0), 0);
  return NextResponse.json({
    usuario: { nombre: perfil.nombre_publico || "Administrador general", rol: perfil.rol },
    resumen: {
      usuarios: usuarios.count || 0,
      usuariosActivos: usuariosActivos.count || 0,
      asesores: asesores.count || 0,
      propiedades: propiedades.count || 0,
      publicadas: publicadas.count || 0,
      propiedadesRevision: propiedadesRevision.count || 0,
      afiliacionesPendientes: afiliaciones.count || 0,
      consultasPendientes: consultas.count || 0,
      visitasPendientes: visitas.count || 0,
      oportunidadesActivas: oportunidades.count || 0,
      comisionesPendientes: pendientesFinancieros.length,
      totalPendiente,
      totalPagado,
      regiones: regiones.count || 0,
    },
    auditoria: auditoria.data || [],
  });
}
