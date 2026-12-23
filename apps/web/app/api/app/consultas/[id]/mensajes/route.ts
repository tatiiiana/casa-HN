import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";
import { z } from "zod";

type Contexto = { params: Promise<{ id: string }> };
const esquemaMensaje = z.object({ mensaje: z.string().trim().min(1).max(4000) });

async function contextoUsuario() {
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  return { supabase, user };
}

export async function GET(_request: Request, contexto: Contexto) {
  const { id } = await contexto.params;
  const { supabase, user } = await contextoUsuario();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const { data, error } = await supabase.from("mensajes_consulta").select("id,consulta_id,autor_id,mensaje,creado_en,perfiles(nombre_publico)").eq("consulta_id", id).order("creado_en", { ascending: true });
  if (error) return NextResponse.json({ error: "No pudimos cargar la conversación." }, { status: 500 });
  return NextResponse.json({ mensajes: data || [] });
}

export async function POST(request: Request, contexto: Contexto) {
  const { id } = await contexto.params;
  const resultado = esquemaMensaje.safeParse(await request.json().catch(() => ({})));
  if (!resultado.success) return NextResponse.json({ error: "Escribe un mensaje válido." }, { status: 400 });
  const { supabase, user } = await contextoUsuario();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const { data, error } = await supabase.from("mensajes_consulta").insert({ consulta_id: id, autor_id: user.id, mensaje: resultado.data.mensaje }).select("id,consulta_id,autor_id,mensaje,creado_en,perfiles(nombre_publico)").single();
  if (error) return NextResponse.json({ error: "No pudimos enviar el mensaje." }, { status: 500 });
  return NextResponse.json({ mensaje: data }, { status: 201 });
}
