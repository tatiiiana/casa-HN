import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";
import { esquemaConsulta } from "@/lib/validaciones";
import { permitirSolicitud } from "@/lib/limites-api";

export async function POST(request: Request) {
  const cuerpo = await request.json().catch(() => ({}));
  if (String(cuerpo.website || "").trim()) return NextResponse.json({ error: "No pudimos validar la solicitud." }, { status: 400 });
  const resultado = esquemaConsulta.safeParse(cuerpo);
  if (!resultado.success) return NextResponse.json({ error: "Los datos de la consulta no son válidos.", detalles: resultado.error.flatten() }, { status: 400 });
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return NextResponse.json({ error: "Supabase aún no está configurado." }, { status: 503 });
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Crea una cuenta o inicia sesión para enviar consultas y conservar tu historial." }, { status: 401 });
  if (!await permitirSolicitud(supabase, `consulta:${user.id}`, 5, 300)) return NextResponse.json({ error: "Has enviado varias consultas recientemente. Espera unos minutos antes de intentarlo de nuevo." }, { status: 429 });
  const { propiedadId, website: _website, ...datos } = resultado.data;
  const { error } = await supabase.from("consultas").insert({ ...datos, propiedad_id: propiedadId, solicitante_id: user.id });
  if (error) return NextResponse.json({ error: "No pudimos guardar la consulta." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
