import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";

type Contexto = { params: Promise<{ id: string }> };

export async function DELETE(_request: Request, contexto: Contexto) {
  const { id } = await contexto.params;
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return NextResponse.json({ ok: true });
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const { error } = await supabase.from("propiedades_guardadas").delete().eq("perfil_id", user.id).eq("propiedad_id", id);
  if (error) return NextResponse.json({ error: "No pudimos quitar la propiedad." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
