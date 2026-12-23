import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";
import { z } from "zod";

type Contexto = { params: Promise<{ id: string }> };
const roles = ["comprador", "propietario", "asesor", "administrador", "administrador_operaciones", "administrador_financiero", "super_administrador"] as const;
const esquema = z.object({ rol: z.enum(roles).optional(), estaActivo: z.boolean().optional() }).refine((datos) => datos.rol !== undefined || datos.estaActivo !== undefined);

export async function PATCH(request: Request, contexto: Contexto) {
  const { id } = await contexto.params;
  const resultado = esquema.safeParse(await request.json().catch(() => ({})));
  if (!resultado.success) return NextResponse.json({ error: "Indica un cambio válido." }, { status: 400 });
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const { data: operador } = await supabase.from("perfiles").select("rol").eq("id", user.id).maybeSingle();
  if (!operador || !["administrador", "super_administrador"].includes(operador.rol)) return NextResponse.json({ error: "No tienes permisos para gestionar usuarios." }, { status: 403 });
  if (id === user.id && resultado.data.estaActivo === false) return NextResponse.json({ error: "No puedes desactivar tu propia cuenta administrativa." }, { status: 400 });
  const cambios: Record<string, unknown> = { actualizado_en: new Date().toISOString() };
  if (resultado.data.rol !== undefined) cambios.rol = resultado.data.rol;
  if (resultado.data.estaActivo !== undefined) cambios.esta_activo = resultado.data.estaActivo;
  const { data, error } = await supabase.from("perfiles").update(cambios).eq("id", id).select("id,rol,nombre_publico,esta_activo,actualizado_en").single();
  if (error || !data) return NextResponse.json({ error: "No pudimos actualizar el usuario." }, { status: 500 });
  return NextResponse.json({ usuario: data });
}
