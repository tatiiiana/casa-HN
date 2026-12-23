import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";

const estadosPermitidos = new Set(["en_revision", "verificada", "publicada", "pausada", "archivada"]);
type Contexto = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, contexto: Contexto) {
  const { id } = await contexto.params;
  const cuerpo = await request.json() as { estado?: string; esDestacada?: boolean };
  if (!cuerpo.estado || !estadosPermitidos.has(cuerpo.estado)) return NextResponse.json({ error: "Estado de propiedad no válido." }, { status: 400 });
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return NextResponse.json({ error: "Supabase aún no está configurado." }, { status: 503 });
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const { data: operador } = await supabase.from("perfiles").select("rol").eq("id", user.id).maybeSingle();
  if (!operador || !["administrador", "administrador_operaciones", "super_administrador"].includes(operador.rol)) return NextResponse.json({ error: "No tienes permisos de operaciones." }, { status: 403 });
  const { data: propiedad, error } = await supabase.from("propiedades").update({ estado: cuerpo.estado, es_destacada: cuerpo.esDestacada ?? false, publicada_en: cuerpo.estado === "publicada" ? new Date().toISOString() : null }).eq("id", id).select("id,slug,estado,es_destacada,publicada_en").single();
  if (error || !propiedad) return NextResponse.json({ error: "No pudimos actualizar la propiedad." }, { status: 500 });
  return NextResponse.json({ propiedad });
}
