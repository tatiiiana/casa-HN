import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";
import { esquemaVisita } from "@/lib/validaciones";
import { permitirSolicitud } from "@/lib/limites-api";

export async function POST(request: Request) {
  const cuerpo = await request.json().catch(() => ({}));
  if (String(cuerpo.website || "").trim()) return NextResponse.json({ error: "No pudimos validar la solicitud." }, { status: 400 });
  const resultado = esquemaVisita.safeParse(cuerpo);
  if (!resultado.success) return NextResponse.json({ error: "Los datos de la visita no son válidos.", detalles: resultado.error.flatten() }, { status: 400 });
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return NextResponse.json({ error: "Supabase aún no está configurado." }, { status: 503 });
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Crea una cuenta o inicia sesión para solicitar una visita y conservar tu agenda." }, { status: 401 });
  if (!await permitirSolicitud(supabase, `visita:${user.id}`, 4, 300)) return NextResponse.json({ error: "Has solicitado varias visitas recientemente. Espera unos minutos antes de intentarlo de nuevo." }, { status: 429 });
  const { error } = await supabase.from("visitas").insert({ propiedad_id: resultado.data.propiedadId, solicitante_id: user.id, fecha_solicitada: resultado.data.fechaSolicitada, notas: resultado.data.notas });
  if (error) return NextResponse.json({ error: "No pudimos solicitar la visita." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
