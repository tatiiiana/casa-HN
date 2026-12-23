import { NextResponse } from "next/server";
import { crearClienteSupabaseServidor } from "@/lib/supabase/servidor";
import { z } from "zod";

type Contexto = { params: Promise<{ id: string }> };
const esquemaCambio = z.object({ estado: z.enum(["cancelada"]), fechaSolicitada: z.string().datetime().optional(), notas: z.string().trim().max(1000).optional() }).superRefine((datos, contexto) => {
  if (datos.fechaSolicitada && new Date(datos.fechaSolicitada).getTime() <= Date.now()) contexto.addIssue({ code: "custom", path: ["fechaSolicitada"], message: "La nueva fecha debe estar en el futuro." });
});

export async function PATCH(request: Request, contexto: Contexto) {
  const { id } = await contexto.params;
  const resultado = esquemaCambio.safeParse(await request.json().catch(() => ({})));
  if (!resultado.success) return NextResponse.json({ error: "Solo puedes cancelar o reprogramar una visita con datos válidos." }, { status: 400 });
  const supabase = await crearClienteSupabaseServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  const cambios: Record<string, unknown> = { estado: resultado.data.estado, actualizado_en: new Date().toISOString() };
  if (resultado.data.fechaSolicitada) { cambios.fecha_solicitada = resultado.data.fechaSolicitada; cambios.estado = "solicitada"; cambios.fecha_confirmada = null; }
  if (resultado.data.notas !== undefined) cambios.notas = resultado.data.notas;
  const { data, error } = await supabase.from("visitas").update(cambios).eq("id", id).eq("solicitante_id", user.id).in("estado", ["solicitada", "propuesta", "confirmada"]).select("id,estado,fecha_solicitada,fecha_confirmada,notas,actualizado_en").single();
  if (error || !data) return NextResponse.json({ error: "No pudimos actualizar la visita." }, { status: 500 });
  return NextResponse.json({ visita: data });
}
